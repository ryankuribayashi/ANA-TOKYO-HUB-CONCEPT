#!/usr/bin/env node
// Write js/fleet-config.js — the seat configuration + fleet size the fleet
// pages display for each aircraft.
//
//   node tools/import-studio.js studio-export.json
//       → use the JSON copied from Cabin Layout Studio › Fleet Plan › "Export to website"
//         (each type's seats/classes come from the design you picked as its capacity
//         source; fleet size uses your turnaround/utilization/spare settings)
//
//   node tools/import-studio.js
//       → no export yet: seats from the current fleet-page cabin rows, fleet size
//         computed with the Studio's default turnaround/utilization and 8% spares
//
// Afterwards run `node tools/sync-studio.js` so the Studio's default capacities match.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const ctx = vm.createContext({ console });
for (const f of ['js/airports.js', 'js/flights.js', 'js/network.js']) vm.runInContext(read(f), ctx, { filename: f });
const NETWORK = vm.runInContext('NETWORK', ctx);

const GROUPS = [
  { key: 'ANA_NRT', carrier: 'ANA', filter: r => !r.domestic && (r.base || r.hub) === 'NRT', types: [1, 8, 12, 13, 3, 5] },
  { key: 'ANA_KIX', carrier: 'ANA', filter: r => !r.domestic && (r.base || r.hub) === 'KIX', types: [9, 10, 3, 5] },
  { key: 'ANA_DOM', carrier: 'ANA', filter: r => r.domestic, types: [6, 7] },
  { key: 'JAL', carrier: 'JAL', filter: r => !r.domestic, types: [2, 3, 4, 5, 11] },
  { key: 'JAL_DOM', carrier: 'JAL', filter: r => r.domestic, types: [14, 15] },
];
// same defaults as the Studio's FLEET_DEFAULT_PROFILE
const PROFILE = {
  1: { turn: 150, util: 15.5 }, 8: { turn: 150, util: 15.5 }, 12: { turn: 150, util: 15.5 }, 9: { turn: 150, util: 15.5 },
  13: { turn: 90, util: 11.5 }, 10: { turn: 90, util: 11.5 }, 6: { turn: 40, util: 9 }, 7: { turn: 40, util: 9 }, 14: { turn: 40, util: 9 }, 15: { turn: 40, util: 9 },
  3: { turn: 110, util: 13 }, 5: { turn: 70, util: 11 },
  2: { turn: 150, util: 15.5 }, 4: { turn: 90, util: 11.5 }, 11: { turn: 60, util: 12.5 },
};
const SPARE = 8;

// seats per (carrier, code) from the fleet pages' cabin rows (fallback only)
function pageSeats() {
  const out = {};
  for (const [file, carrier, dataVar, rowClass] of [['fleet.html', 'ANA', 'FLEET_DATA', 'cabin-row-seats'], ['jal-fleet.html', 'JAL', 'JF_DATA', 'jf-cabin-seats']]) {
    const html = read(file);
    const block = html.slice(html.indexOf(`const ${dataVar} = {`));
    for (const m of block.matchAll(/codes:\[([\d,\s]+)\][^\n]*?detail:'([^']+)'/g)) {
      const start = html.indexOf(`<div id="${m[2]}">`);
      const next = html.indexOf('<div id="', start + 10);
      const seg = html.slice(start, next);
      const seats = [...seg.matchAll(new RegExp(`class="${rowClass}">(\\d+)<`, 'g'))].reduce((t, x) => t + Number(x[1]), 0);
      m[1].split(',').map(Number).forEach(c => { out[`${carrier}|${c}`] = seats; });
    }
  }
  return out;
}

function defaults(spare = SPARE) {
  const seats = pageSeats();
  const acft = read('js/flights.js').split('\n');
  const types = [];
  for (const g of GROUPS) {
    const routes = NETWORK.allRoutes(g.carrier).filter(g.filter);
    for (const code of g.types) {
      let hours = 0, deps = 0;
      routes.forEach(r => {
        const n = r.ac.filter(a => a === code).length;
        if (!n) return;
        const d = n * r.perWeek;
        hours += d * (2 * r.dur / 60 + 2 * PROFILE[code].turn / 60);
        deps += d;
      });
      if (!deps) continue;
      const need = hours / (PROFILE[code].util * 7);
      let s = seats[`${g.carrier}|${code}`];
      if (s === undefined) {
        const line = acft.find(l => new RegExp(`^\\s*${code}:\\s*\\{ name:`).test(l)) || '';
        s = [...(line.split('//')[1] || '').matchAll(/(?:FC|BC|PE|EC|Premium Class)\s+(\d+)/g)].reduce((t, x) => t + Number(x[1]), 0);
      }
      types.push({ group: g.key, carrier: g.carrier, code, seats: s, design: null, classes: null,
        minFleet: Math.ceil(need - 1e-9), recFleet: Math.ceil(need * (1 + spare / 100) - 1e-9), weeklyDeps: deps });
    }
  }
  return { studioExport: 0, exportedAt: null, spareRatio: spare, types };
}

const arg = process.argv.slice(2).find(a => !a.startsWith('--'));
let cfg;
if (arg) {
  cfg = JSON.parse(fs.readFileSync(path.resolve(arg), 'utf8'));
  if (!cfg.studioExport || !Array.isArray(cfg.types)) { console.error('Not a Cabin Layout Studio export.'); process.exit(1); }
  // Re-derive fleet sizes from today's schedule (Studio default turnaround/utilization,
  // the export's spare ratio) so a schedule change doesn't need a fresh export.
  if (process.argv.includes('--refleet')) {
    const fresh = defaults(cfg.spareRatio);
    for (const t of cfg.types) {
      const f = fresh.types.find(x => x.group === t.group && x.code === t.code);
      if (!f) { t.recFleet = 0; t.minFleet = 0; t.weeklyDeps = 0; continue; }
      if (f.weeklyDeps === t.weeklyDeps) continue; // unchanged flying: keep the Studio's own figure
      if (f.recFleet !== t.recFleet) console.log(`  refleet ${t.group} code ${t.code}: ${t.recFleet} → ${f.recFleet}`);
      Object.assign(t, { minFleet: f.minFleet, recFleet: f.recFleet, weeklyDeps: f.weeklyDeps });
    }
    for (const f of fresh.types) if (!cfg.types.some(t => t.group === f.group && t.code === f.code)) { cfg.types.push(f); console.log(`  new ${f.group} code ${f.code}`); }
    cfg.types = cfg.types.filter(t => t.weeklyDeps > 0);
  }
} else cfg = defaults();

const body = `// Generated by tools/import-studio.js — ${arg ? `from a Cabin Layout Studio export (${cfg.exportedAt})` : 'defaults: fleet-page seats, Studio default fleet sizing'}.
// Seats/classes per aircraft and fleet size (recFleet = with spares) shown on the fleet pages.
// Don't hand-edit: export from the Studio and re-run the script.
const FLEET_CONFIG = ${JSON.stringify(cfg, null, 1)};
if (typeof module !== 'undefined') module.exports = FLEET_CONFIG;
`;
fs.writeFileSync(path.join(root, 'js/fleet-config.js'), body);

console.log(`js/fleet-config.js written (${arg ? 'Studio export' : 'defaults'}).`);
for (const t of cfg.types) {
  console.log(`  ${t.group.padEnd(8)} code ${String(t.code).padStart(2)}  ${String(t.seats).padStart(3)} seats  ${String(t.recFleet).padStart(3)} aircraft${t.design ? '  ← ' + t.design : ''}`);
}
