#!/usr/bin/env node
// Build js/domestic.js — ANA / JAL's real Haneda domestic network (every route except the five trunk
// routes, which the concept flies with its own widebody schedule in js/flights.js) — from the research notes:
//   research_notes/ANA JAL domestic Tokyo schedules/{ana,jal}_hnd_domestic.md
//   node tools/build-domestic.js
'use strict';
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const dir = path.join(root, 'research_notes', 'ANA JAL domestic Tokyo schedules');
// the concept's own trunk routes (js/flights.js) and routes it already serves from the hub
const SKIP = new Set(['OKA', 'FUK', 'ITM', 'NGO', 'CTS', 'KIX']);
const TYPE = {
  '777-300': '773', '777-300ER': '773', '777-200': '772', '777-200ER': '772', '787-10': '78J', '787-9': '789', '787-8': '788',
  '767-300': '763', '767-300ER': '763', 'A350-900': '359', 'A350-1000': '35K', 'A321': '321', 'A321neo': '321', 'A320': '32N', 'A320neo': '32N',
  '737-800': '738', '737-8': '7M8', '737 MAX 8': '7M8', 'E190': 'E90', 'E170': 'E70', 'ERJ-190': 'E90', 'ERJ-170': 'E70',
  'Q400': 'DH4', 'DHC8-400': 'DH4', 'ATR42': 'AT4', 'ATR 42': 'AT4', 'ATR72': 'AT7', 'ATR 72': 'AT7',
};
const NAME = {
  '773': 'Boeing 777-300', '772': 'Boeing 777-200', '78J': 'Boeing 787-10', '789': 'Boeing 787-9', '788': 'Boeing 787-8',
  '763': 'Boeing 767-300', '359': 'Airbus A350-900', '35K': 'Airbus A350-1000', '321': 'Airbus A321', '32N': 'Airbus A320',
  '738': 'Boeing 737-800', '7M8': 'Boeing 737-8', 'E90': 'Embraer E190', 'E70': 'Embraer E170', 'DH4': 'De Havilland Dash 8-400',
  'AT4': 'ATR 42-600', 'AT7': 'ATR 72-600',
};
const out = [], unknown = new Set(), report = [];
for (const [file, carrier, pfx] of [['ana_hnd_domestic.md', 'ANA', 'NH']]) {
  const fp = path.join(dir, file);
  if (!fs.existsSync(fp)) { report.push(`${carrier}: ${file} not found — skipped`); continue; }
  const lines = fs.readFileSync(fp, 'utf8').split('\n');
  let dest = null, city = null, n = 0;
  for (const line of lines) {
    const h = line.match(/^###\s+HND[-–]([A-Z]{3})\s*\(([^)]*(?:\([^)]*\))?[^)]*)\)/);
    if (h) { dest = h[1]; city = h[2].replace(/\s*\(.*\)$/, '').trim(); continue; }
    if (/^##\s/.test(line) && !/^###/.test(line)) dest = null;
    if (!dest || SKIP.has(dest)) continue;
    const m = line.match(/^\s*-\s*\*\*(Departures from HND|Arrivals into HND)[^*]*\*\*\s*(.*)$/);
    if (!m) continue;
    const kind = m[1].startsWith('Dep') ? 'dep' : 'arr';
    for (const part of m[2].split(/;\s*/)) {
      const f = part.match(new RegExp(`(${pfx}\\s?\\d+)\\s+(\\d{1,2}:\\d{2})\\s*[-–]\\s*(\\d{1,2}:\\d{2})\\s+([^{;]+)`));
      if (!f) continue;
      const rawType = f[4].trim().split('/')[0].replace(/\(.*$/, '').trim();
      const spec = TYPE[rawType]; if (!spec) { unknown.add(rawType); continue; }
      const wings = /\((EH|ANA Wings)\)/.test(f[4].split('/')[0]);
      const sub = (f[4].match(/\((J-Air|JAR|XM|JTA|NU|HAC|JAC|JC|RAC)\)/) || [])[1];
      const time = kind === 'dep' ? f[2] : f[3];
      out.push({ carrier, no: f[1].replace(/\s/, ' ').replace(/^([A-Z]{2})(\d)/, '$1 $2'), kind, time: time.padStart(5, '0'), dest, city,
        ac: spec, acName: NAME[spec], op: wings ? 'ANA Wings' : sub ? ({ XM: 'J-Air', JAR: 'J-Air', NU: 'JTA', JC: 'JAC', JAC: 'JAC', RAC: 'RAC', HAC: 'HAC' }[sub] || sub) : undefined });
      n++;
    }
  }
  report.push(`${carrier}: ${n} flights on ${new Set(out.filter(x => x.carrier === carrier).map(x => x.dest)).size} routes`);
}
// JAL notes: "#### HND–XXX (n RT, …)" blocks; direction lines "HND → XXX:" / "XXX → HND:" with flights either
// inline ("JL573 07:45→09:15 763 22d/738 7d daily; …") or as bullets ("- JL501 06:25→08:00 — 763 — daily")
const JCITY = { OBO: 'Obihiro', KUH: 'Kushiro', MMB: 'Memanbetsu', AKJ: 'Asahikawa', HKD: 'Hakodate', AOJ: 'Aomori', MSJ: 'Misawa',
  AXT: 'Akita', GAJ: 'Yamagata', KMQ: 'Komatsu', SHM: 'Nanki-Shirahama', OKJ: 'Okayama', IZO: 'Izumo', HIJ: 'Hiroshima', UBJ: 'Yamaguchi Ube',
  TKS: 'Tokushima', TAK: 'Takamatsu', KCZ: 'Kochi', MYJ: 'Matsuyama', KKJ: 'Kitakyushu', NGS: 'Nagasaki', KMJ: 'Kumamoto', OIT: 'Oita',
  KMI: 'Miyazaki', KOJ: 'Kagoshima', ASJ: 'Amami', ISG: 'Ishigaki', MMY: 'Miyako' };
{
  const fp = path.join(dir, 'jal_hnd_domestic.md');
  if (fs.existsSync(fp)) {
    let dest = null, defType = null, defOp, kind = null, n = 0;
    const take = (txt) => {
      for (const part of txt.split(/;\s*/)) {
        const f = part.match(/(JL\s?\d+)\s+(\d{1,2}:\d{2})\s*→\s*(\d{1,2}:\d{2})(?:\s*\([^)]*\))?\s*(?:—\s*)?(.*)$/);
        if (!f) continue;
        const tm = f[4].match(/^(738-JTA|359|35K|788|789|78J|763|738|E90|E70|773|772)/);
        const raw = tm ? tm[1] : defType; if (!raw) { unknown.add(f[4].slice(0, 20)); continue; }
        const jta = raw === '738-JTA' || (!tm && defOp === 'JTA') || /\(JTA\)/.test(f[4].split('/')[0]);
        const spec = raw.replace('-JTA', '');
        const time = kind === 'dep' ? f[2] : f[3];
        out.push({ carrier: 'JAL', no: f[1].replace(/^JL\s?/, 'JL '), kind, time: time.padStart(5, '0'), dest, city: JCITY[dest] || dest,
          ac: spec, acName: NAME[spec], op: jta ? 'JTA' : spec === 'E90' || spec === 'E70' ? 'J-Air' : undefined });
        n++;
      }
    };
    for (const line of fs.readFileSync(fp, 'utf8').split('\n')) {
      const h = line.match(/^####\s+HND[-–]([A-Z]{3})\s*\(([^)]*)\)/);
      if (h) { dest = h[1]; kind = null; const d = h[2];
        defType = /E90/.test(d) ? 'E90' : /JTA 738/.test(d) ? '738' : /all 738/.test(d) || /^\d+ RT, 738$/.test(d) ? '738' : null;
        defOp = /JTA 738/.test(d) ? 'JTA' : undefined; continue; }
      if (/^#{1,3}\s/.test(line)) { dest = null; continue; }
      if (!dest || SKIP.has(dest)) continue;
      const dl = line.match(/^\s*(HND|[A-Z]{3})\s*→\s*(HND|[A-Z]{3})\s*:\s*(.*)$/);
      if (dl) { kind = dl[1] === 'HND' ? 'dep' : 'arr'; if (dl[3].trim()) take(dl[3]); continue; }
      const b = line.match(/^\s*-\s*(JL\s?\d+.*)$/);
      if (b && kind) take(b[1]);
    }
    report.push(`JAL: ${n} flights on ${new Set(out.filter(x => x.carrier === 'JAL').map(x => x.dest)).size} routes`);
  }
}
if (unknown.size) report.push('unmapped aircraft types (skipped): ' + [...unknown].join(', '));
const js = `// ANA / JAL's real Haneda domestic network, December 2026 (FlyTeam / OAG via the research notes in
// research_notes/ANA JAL domestic Tokyo schedules/). The five trunk routes (OKA FUK ITM NGO CTS) and KIX are
// flown by the concept's own schedule in js/flights.js and left out here.
// Generated by tools/build-domestic.js — don't hand-edit. Times are JST at Tokyo:
// kind 'dep' = departure from Tokyo, 'arr' = arrival into Tokyo. ANA → T2, JAL → T1.
const DOMESTIC = ${JSON.stringify(out).replace(/\},\{/g, '},\n{')};
if (typeof module !== 'undefined') module.exports = { DOMESTIC };
`;
fs.writeFileSync(path.join(root, 'js', 'domestic.js'), js);
console.log(report.join('\n'));
