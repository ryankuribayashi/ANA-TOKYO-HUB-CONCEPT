#!/usr/bin/env node
// Validate the network schedule and regenerate the Cabin Layout Studio's
// Fleet Plan data from it.
//
//   node tools/sync-studio.js            → validate + write tools/studio-sync/network-block.js
//
// Sources of truth:
//   • js/flights.js   SCHEDULE / KIX_SCHEDULE / JAL_SCHEDULE — routes, frequency, aircraft per slot
//   • fleet.html / jal-fleet.html cabin rows — seats per configuration
//   • ACFT comments in js/flights.js — seats for configs that have no fleet-page card (KIX 777-8 / 787-10)
//
// The Studio is a claude.ai artifact and can't fetch this site, so the
// generated block is pasted into it between the @@NETWORK-DATA markers.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

const ctx = vm.createContext({ console });
for (const f of ['js/airports.js', 'js/flights.js', 'js/network.js']) vm.runInContext(read(f), ctx, { filename: f });
const G = expr => vm.runInContext(expr, ctx);
const AIRPORTS = G('AIRPORTS'), ACFT = G('ACFT'), TZ = G('TZ'), NETWORK = G('NETWORK');
const SCHEDS = { 'ANA NRT': G('SCHEDULE'), 'ANA KIX': G('KIX_SCHEDULE'), 'JAL NRT': G('JAL_SCHEDULE') };

// ── 1. Validate ─────────────────────────────────────────────────────────────
const errors = [], warnings = [];
const flightNos = new Map();
for (const [label, s] of Object.entries(SCHEDS)) {
  for (const [code, e] of Object.entries(s)) {
    const at = `${label} ${code}`;
    const n = e.outDeps.length;
    if (!AIRPORTS[code]) errors.push(`${at}: no entry in js/airports.js (map, city name and search will break)`);
    if (TZ[code] === undefined) warnings.push(`${at}: no timezone in TZ (arrival times will assume JST)`);
    if (e.inArrs.length !== n) errors.push(`${at}: ${n} outDeps but ${e.inArrs.length} inArrs`);
    if (e.nos.length !== n) errors.push(`${at}: ${n} outDeps but ${e.nos.length} flight numbers`);
    if (e.ac.length !== n) errors.push(`${at}: ${n} daily slots but ${e.ac.length} aircraft in ac[] — fleet maths and search will disagree`);
    e.ac.forEach(a => { if (!ACFT[a]) errors.push(`${at}: unknown aircraft code ${a}`); });
    if (e.days) {
      if (!e.days.length || e.days.some(d => d < 0 || d > 6 || !Number.isInteger(d))) errors.push(`${at}: days must be 0–6 (0 = Sun)`);
      if (new Set(e.days).size !== e.days.length) errors.push(`${at}: duplicate day in days[]`);
      if (e.days.length === 7) warnings.push(`${at}: days[] lists all 7 days — just remove it`);
    }
    const sorted = [...e.outDeps].sort((a, b) => a - b);
    if (sorted.some((v, i) => v !== e.outDeps[i])) warnings.push(`${at}: outDeps not in time order (search lists them in array order)`);
    e.nos.forEach(no => {
      if (flightNos.has(no)) errors.push(`${at}: flight number ${no} already used by ${flightNos.get(no)}`);
      else flightNos.set(no, at);
    });
  }
}

// ── 2. Seat capacity per (carrier, code) ────────────────────────────────────
function cardCapacities(file, carrier, dataVar, rowClass) {
  const html = read(file);
  const out = {};
  const dataBlock = html.slice(html.indexOf(`const ${dataVar} = {`));
  const re = /codes:\[([\d,\s]+)\][^\n]*?detail:'([^']+)'/g;
  let m;
  while ((m = re.exec(dataBlock))) {
    const codes = m[1].split(',').map(Number);
    const id = m[2];
    const start = html.indexOf(`<div id="${id}">`);
    if (start < 0) { errors.push(`${file}: detail block #${id} missing`); continue; }
    const next = html.indexOf('<div id="', start + 10);
    const seg = html.slice(start, next < 0 ? undefined : next);
    const seats = [...seg.matchAll(new RegExp(`class="${rowClass}">(\\d+)<`, 'g'))].reduce((t, x) => t + Number(x[1]), 0);
    const stated = (seg.match(/<strong>(\d+) seats<\/strong>/) || [])[1];
    if (stated && Number(stated) !== seats) errors.push(`${file} #${id}: header says ${stated} seats but cabin rows add up to ${seats}`);
    const specSeats = (seg.match(/spec-val">(\d+)<\/span><span class="[a-z-]*spec-lbl">Total Seats/) || [])[1];
    if (specSeats && Number(specSeats) !== seats) errors.push(`${file} #${id}: "Total Seats" spec says ${specSeats} but cabin rows add up to ${seats}`);
    codes.forEach(c => { out[`${carrier}|${c}`] = seats; });
  }
  return out;
}
const capacity = Object.assign(
  cardCapacities('fleet.html', 'ANA', 'FLEET_DATA', 'cabin-row-seats'),
  cardCapacities('jal-fleet.html', 'JAL', 'JF_DATA', 'jf-cabin-seats'),
);
// seats chosen in the Studio (via js/fleet-config.js) take priority over the static page rows
if (fs.existsSync(path.join(root, 'js/fleet-config.js'))) {
  vm.runInContext(read('js/fleet-config.js'), ctx, { filename: 'js/fleet-config.js' });
  G('FLEET_CONFIG').types.forEach(t => { if (t.classes && t.classes.length) capacity[`${t.carrier}|${t.code}`] = t.seats; });
}
// configs without a fleet-page card: read "FC 3 / BC 46 / PE 32 / EC 244" from the ACFT comment
const acftSrc = read('js/flights.js').split('\n');
for (const carrier of ['ANA', 'JAL']) {
  const used = new Set(NETWORK.allRoutes(carrier).flatMap(r => r.ac));
  for (const code of used) {
    const key = `${carrier}|${code}`;
    if (capacity[key] !== undefined) continue;
    const line = acftSrc.find(l => new RegExp(`^\\s*${code}:\\s*\\{ name:`).test(l)) || '';
    const nums = [...(line.split('//')[1] || '').matchAll(/(?:FC|BC|PE|EC|Premium Class)\s+(\d+)/g)].map(x => Number(x[1]));
    if (nums.length) { capacity[key] = nums.reduce((a, b) => a + b, 0); warnings.push(`${key} (${ACFT[code].name}): no fleet-page card — seats ${capacity[key]} taken from the ACFT comment in flights.js`); }
    else errors.push(`${key} (${ACFT[code].name}) is scheduled but has no seat count anywhere`);
  }
}

// ── 3. Build the Studio block ───────────────────────────────────────────────
const q = s => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const rows = [...NETWORK.allRoutes('ANA'), ...NETWORK.allRoutes('JAL')].map(r =>
  `  {c:${q(r.dest)},n:${q(r.freedom ? r.city + ' (via ' + r.hub + ')' : r.city)},cr:${q(r.carrier)},h:${q(r.base || r.hub)},d:${r.domestic},ac:[${r.ac.join(',')}],dur:${r.dur},days:${r.days ? `[${r.days.join(',')}]` : 'null'}},`);
const timetableLines = (() => {
  try {
    if (G('typeof FLEET_CONFIG') === 'undefined') vm.runInContext(read('js/fleet-config.js'), ctx, { filename: 'js/fleet-config.js' });
    return G('FLEET_CONFIG').types.filter(x => x.timetableNeed).map(x => `  ${q(x.group + '|' + x.code)}:${x.timetableNeed},`).join('\n');
  } catch (e) { return ''; }
})();
const capKeys = Object.keys(capacity).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
const ana = NETWORK.summary('ANA'), jal = NETWORK.summary('JAL');
const stamp = new Date().toLocaleString('en-CA', { timeZone: 'Asia/Tokyo', hour12: false }).replace(',', '') + ' JST';
const block = `/* @@NETWORK-DATA-START — generated by tools/sync-studio.js from the website's js/flights.js
   and fleet pages. Don't hand-edit: change the website, re-run the script, re-sync. */
const NETWORK_SYNC = { at:${q(stamp)}, ana:{routes:${ana.routes}, weeklyDeps:${ana.weeklyDeps}}, jal:{routes:${jal.routes}, weeklyDeps:${jal.weeklyDeps}} };
const FLEET_ROUTES = [
${rows.join('\n')}
];
// seat capacity per (carrier, ACFT code) — read from the cabin rows on fleet.html / jal-fleet.html
const FLEET_CAPACITY = {
${capKeys.map(k => `  ${q(k)}:${capacity[k]},`).join('\n')}
};
// aircraft the real timetable needs per (fleet group, ACFT code) — built by tools/build-schedule.js
// from actual rotations (block time, turnarounds, curfews, banks); the Fleet Plan sizes from this
const FLEET_TIMETABLE = {
${timetableLines}
};
/* @@NETWORK-DATA-END */`;

const outDir = path.join(__dirname, 'studio-sync');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'network-block.js'), block + '\n');

// ── 4. Report ───────────────────────────────────────────────────────────────
const line = s => console.log(s);
line('── Network ─────────────────────────────────────────');
for (const [cr, s] of [['ANA', ana], ['JAL', jal]]) {
  line(`${cr}: ${s.routes} routes · ${s.destinations} destinations · ${s.weeklyDeps} departures/week`);
  Object.keys(s.byCode).sort((a, b) => a - b).forEach(c => {
    line(`   code ${String(c).padStart(2)} ${ACFT[c].name.padEnd(17)} ${String(s.byCode[c].routeCount).padStart(3)} routes ${String(s.byCode[c].weeklyDeps).padStart(4)} dep/wk  ${capacity[cr + '|' + c] ?? '?'} seats`);
  });
}
line('');
if (warnings.length) { line(`── ${warnings.length} warning(s) ──`); warnings.forEach(w => line('  ⚠ ' + w)); line(''); }
if (errors.length) { line(`── ${errors.length} error(s) — fix these before syncing ──`); errors.forEach(e => line('  ✗ ' + e)); process.exitCode = 1; }
else line(`✓ Schedule valid. Studio block written to tools/studio-sync/network-block.js (${rows.length} routes).`);
