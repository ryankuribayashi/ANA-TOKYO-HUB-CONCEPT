#!/usr/bin/env node
// Re-time every ANA / JAL flight (hub departure + return arrival) so the timetable
// is something an airline could actually fly:
//
//   • every slot is a real rotation: hub dep → dest (block time) → turnaround at
//     dest → back (block time) → turnaround at hub before the aircraft flies again
//   • aircraft in the air/at outstations at any moment of the week ≤ the fleet the
//     Cabin Layout Studio sized for that type (js/fleet-config.js; spares kept free)
//   • destination curfews / sensible local times, hub operating hours
//   • hubs run connecting banks (arrival wave → departure wave, ≥ 90 min MCT);
//     JAL's banks are offset from ANA's at the shared Tokyo airport
//   • runway slots: a cap on departures/arrivals per 5 minutes per airline and
//     per airport, so routes don't all leave at the same minute
//   • frequencies on one route spread across the day
//
//   node tools/build-schedule.js            → optimise, rewrite js/flights.js, print report
//   node tools/build-schedule.js --dry      → optimise + report only
//
// Frequencies, aircraft per slot, block times, flight numbers and fares are not
// changed — only outDeps / inArrs (and slot order, so each route lists earliest
// first with the lowest flight number).
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const ctx = vm.createContext({ console });
for (const f of ['js/airports.js', 'js/flights.js', 'js/network.js', 'js/fleet-config.js'])
  vm.runInContext(read(f).replace(/^const (\w+) =/gm, 'var $1 ='), ctx, { filename: f });
const G = e => vm.runInContext(e, ctx);
const TZ = G('TZ'), ACFT = G('ACFT'), FLEET_CONFIG = G('FLEET_CONFIG'), NETWORK = G('NETWORK');
const SCHEDS = [
  { name: 'SCHEDULE', carrier: 'ANA', hub: 'NRT', s: G('SCHEDULE') },
  { name: 'KIX_SCHEDULE', carrier: 'ANA', hub: 'KIX', s: G('KIX_SCHEDULE') },
  { name: 'JAL_SCHEDULE', carrier: 'JAL', hub: 'NRT', s: G('JAL_SCHEDULE') },
];
const KIX_PARTNER_OPS = G('KIX_PARTNER_OPS');
const FREEDOM_OPS = G('typeof FREEDOM_OPS !== "undefined" ? FREEDOM_OPS : {}');
const SIZE_FLEET = process.argv.includes('--size-fleet');

// ── Rules ───────────────────────────────────────────────────────────────────
const STEP = 5;                       // timetable grid (minutes)
const N = 1440 / STEP;                // grid points per day
const HUB_OPEN = 5 * 60, HUB_CLOSE = 24 * 60;     // hub runway hours (dep & arr)
// turnaround before the aircraft's next departure from the hub
const HUB_TURN = { 1: 120, 8: 120, 12: 120, 9: 120, 2: 120, 13: 90, 10: 90, 4: 90, 3: 90, 5: 75, 11: 50, 6: 45, 7: 45, 14: 45, 15: 45 };
function destTurn(code, dur, domestic) {
  if (domestic) return 40;
  if (code === 11) return dur >= 240 ? 60 : 45;
  if (dur >= 480) return [1, 8, 12, 9, 2].includes(code) ? 150 : 120;
  if (dur >= 240) return 90;
  return 60;
}
// destination airport hours (local). Everything not listed: Asia / Middle East /
// South Asia airports run 24 h; others 05:00–24:00.
const CURFEW = {
  SYD: [360, 1380], FRA: [300, 1380], LHR: [360, 1410], MUC: [360, 1440], ZRH: [360, 1410], GVA: [360, 1440],
  ITM: [420, 1260], FUK: [420, 1320], CTS: [0, 1440], NGO: [0, 1440], OKA: [0, 1440], // Itami and Fukuoka have real night curfews; New Chitose, Chubu and Naha run 24 h
};
const H24_REGIONS = new Set(['asia', 'sa', 'me']);
const INTL_FIRST = 600;   // earliest international departure from a hub (JST minutes)
// banks (JST minutes). Arrival wave feeds the departure wave that follows it.
const BANKS = {
  // first departure wave from 10:00, so passengers on the first domestic flights (landing ~08:30–09:30) make it
  ANA: { arr: [[420, 540], [660, 780], [960, 1080]], dep: [[600, 720], [840, 960], [1140, 1320]] },
};
BANKS.JAL = { arr: BANKS.ANA.arr.map(([a, b]) => [a + 45, b + 45]), dep: BANKS.ANA.dep.map(([a, b]) => [a + 45, Math.min(b + 45, 1435)]) };
const JAL_NA_WAVES = [[720, 810], [975, 1065]]; // arrivals: midday 12:00–13:30, main 16:15–17:45 JST
const JAL_WAVE_W = Number(process.env.JAL_WAVE_W || 10);
const JAL_WAVE_DEP = [[900, 960], [1155, 1275]]; // departures: midday 15:00–16:00, main 19:15–21:15 JST
// runway slots per 5 minutes
const CAP = { carrier: 2, NRT: 5, KIX: 3 };

// ── Slots ───────────────────────────────────────────────────────────────────
const fleetRows = FLEET_CONFIG.types;
function fleetFor(carrier, group, code) {
  const t = fleetRows.find(r => r.carrier === carrier && r.group === group && r.code === code);
  if (!t) return null;
  const spare = FLEET_CONFIG.spareRatio || 0;
  const op = t.recFleet - Math.round(t.recFleet * spare / (100 + spare));
  return { rec: t.recFleet, op };
}
const routes = [], slots = [];
for (const sc of SCHEDS) {
  for (const [dest, e] of Object.entries(sc.s)) {
    const domestic = !!e.domestic;
    const region = NETWORK.regionOf(dest);
    const r = { sc, dest, e, domestic, region, tz: TZ[dest] ?? 9, slots: [], perWeek: e.days ? e.days.length : 7, days: e.days || [0, 1, 2, 3, 4, 5, 6] };
    r.curfew = CURFEW[dest] || (H24_REGIONS.has(region) || dest === 'KIX' || dest === 'NRT' ? [0, 1440] : [300, 1440]);
    routes.push(r);
    e.outDeps.forEach((dep, i) => {
      const code = e.ac[i] ?? e.ac[0];
      const group = sc.carrier === 'JAL' ? (domestic ? 'JAL_DOM' : 'JAL') : domestic ? 'ANA_DOM' : sc.hub === 'NRT' ? 'ANA_NRT' : 'ANA_KIX';
      const minTurn = destTurn(code, e.dur, domestic);
      const raw = ((e.inArrs[i] - dep - 2 * e.dur - minTurn) % 1440 + 1440) % 1440;
      const sl = { r, i, code, group, fleetKey: `${sc.carrier}|${group}|${code}|${group === 'ANA_DOM' ? sc.hub : ''}`,
        minTurn, hubTurn: HUB_TURN[code] ?? 60, dep: Math.round(dep / STEP) % N, extra: Math.min(Math.round(raw / STEP), 16 * 12) };
      r.slots.push(sl); slots.push(sl);
    });
  }
}
const mod = (x, m) => ((x % m) + m) % m;
// fifth-freedom legs ride on the NRT↔via rotation of the same carrier & aircraft
for (const [key, op] of Object.entries(FREEDOM_OPS).sort((a, b) => a[1].chainPos - b[1].chainPos)) {
  const sl = slots.find(x => x.r.sc.carrier === op.carrier && x.r.sc.hub === 'NRT' && x.r.dest === op.via && x.code === op.chainAc);
  if (!sl) throw new Error(`no ${op.carrier} NRT-${op.via} slot on aircraft ${op.chainAc} to carry ${key}`);
  const turn = destTurn(op.chainAc, op.dur, false);
  (sl.chain = sl.chain || []).push({ key, op, tz: TZ[op.dest] ?? 0, turnV: turn, turnD: turn, w: Math.ceil(turn / STEP), e: 0 });
  sl.extra = 0;
}
const chainTime = sl => (sl.chain || []).reduce((t, c) => t + c.w * STEP + 2 * c.op.dur + c.turnD + c.e * STEP, 0);
const arrOf = sl => sl.dep * STEP + 2 * sl.r.e.dur + sl.minTurn + sl.extra * STEP + chainTime(sl);     // absolute minutes from dep day 00:00
// leg k of a chain: departure from via (abs JST min) and return arrival at via
function chainLeg(sl, k) {
  let t = sl.dep * STEP + sl.r.e.dur;
  for (let j = 0; j < k; j++) { const c = sl.chain[j]; t += c.w * STEP + 2 * c.op.dur + c.turnD + c.e * STEP; }
  const c = sl.chain[k], dep = t + c.w * STEP;
  return { dep, arr: dep + 2 * c.op.dur + c.turnD + c.e * STEP };
}
const local = (jst, tz) => mod(jst + (tz - 9) * 60, 1440);

// ── Fleet (aircraft busy, weekly, 15-min resolution) ────────────────────────
const FB = 15, FN = 7 * 1440 / FB;
const fleets = {};
for (const sl of slots) {
  if (!fleets[sl.fleetKey]) {
    const [carrier, group, code] = sl.fleetKey.split('|');
    const f = fleetFor(carrier, group, Number(code));
    fleets[sl.fleetKey] = { busy: new Int16Array(FN), max: 0, f, carrier, group, code: Number(code), hub: sl.r.sc.hub };
  }
}
// ANA domestic fleet is split between the two hubs: share the Studio figure by departures
for (const key of Object.keys(fleets).filter(k => k.includes('ANA_DOM'))) {
  const fl = fleets[key];
  const all = slots.filter(s => s.group === 'ANA_DOM' && s.code === fl.code);
  const mine = all.filter(s => s.fleetKey === key);
  const share = mine.reduce((t, s) => t + s.r.perWeek, 0) / all.reduce((t, s) => t + s.r.perWeek, 0);
  fl.f = { rec: Math.round(fl.f.rec * share), op: Math.max(1, Math.round(fl.f.op * share)) };
}
function busyApply(sl, sign) {
  const fl = fleets[sl.fleetKey];
  const start = sl.dep * STEP, end = arrOf(sl) + sl.hubTurn;
  const b0 = Math.floor(start / FB), b1 = Math.ceil(end / FB);
  for (const d of sl.r.days) {
    const base = d * (1440 / FB);
    for (let b = b0; b < b1; b++) fl.busy[(base + b) % FN] += sign;
  }
}
function fleetMax(fl) { let m = 0; for (let i = 0; i < FN; i++) if (fl.busy[i] > m) m = fl.busy[i]; return m; }
function fleetCost(fl) {
  if (SIZE_FLEET) return fl.max * Number(process.env.AC_COST || 600);
  if (!fl.f) return 0;
  return Math.max(0, fl.max - fl.f.op) * 4000 + Math.max(0, fl.max - fl.f.rec) * 60000;
}

// ── Runway slots ────────────────────────────────────────────────────────────
const rw = {};    // key → Int16Array(N)
const rwArr = k => (rw[k] = rw[k] || new Int16Array(N));
function rwKeys(sl) {
  const h = sl.r.sc.hub, c = sl.r.sc.carrier;
  const a = mod(Math.round(arrOf(sl) / STEP), N);
  return [[`dep|${h}|${c}`, sl.dep, CAP.carrier], [`dep|${h}`, sl.dep, CAP[h]], [`arr|${h}|${c}`, a, CAP.carrier], [`arr|${h}`, a, CAP[h]]];
}
const over = (v, cap) => (v > cap ? (v - cap) * (v - cap) : 0);
function rwDelta(sl, sign) {
  let d = 0;
  for (const [k, b, cap] of rwKeys(sl)) {
    const A = rwArr(k);
    const before = over(A[b], cap); A[b] += sign; d += over(A[b], cap) - before;
  }
  return d * 3000;
}
// fixed partner traffic at KIX
for (const po of Object.values(KIX_PARTNER_OPS)) {
  po.outDeps.forEach(t => rwArr('dep|KIX')[mod(Math.round(t / STEP), N)]++);
  po.inArrs.forEach(t => rwArr('arr|KIX')[mod(Math.round(t / STEP), N)]++);
}

// ── Connectivity: good transfers (90–240 min) on the hub's key flows ───────
const REG = ['na', 'eu', 'me', 'asia', 'sa', 'oc', 'dom'];
const W = {};
function flow(a, b, w) { W[a + b] = Math.max(W[a + b] || 0, w); W[b + a] = Math.max(W[b + a] || 0, w); }
for (const x of ['asia', 'sa', 'oc']) flow('na', x, 1.0);
for (const x of ['asia', 'sa', 'oc']) flow('eu', x, 0.8);
for (const x of ['asia', 'sa', 'oc']) flow('me', x, 0.4);
flow('asia', 'oc', 0.5); flow('sa', 'oc', 0.5); flow('asia', 'sa', 0.3); flow('asia', 'asia', 0.25);
flow('na', 'eu', 0.15);
for (const x of ['na', 'eu', 'me', 'asia', 'sa', 'oc']) flow('dom', x, 0.6);
const CMIN = 90 / STEP, CMAX = 240 / STEP;
const cDep = {}, cArr = {};
const cKey = (sl, reg) => `${sl.r.sc.hub}|${sl.r.sc.carrier}|${reg}`;
const cA = (o, k) => (o[k] = o[k] || new Float32Array(N));
const regOf = sl => (sl.r.domestic ? 'dom' : sl.r.region);
function connApply(sl, sign) {
  const w = sign * sl.r.perWeek / 7, reg = regOf(sl);
  cA(cDep, cKey(sl, reg))[sl.dep] += w;
  cA(cArr, cKey(sl, reg))[mod(Math.round(arrOf(sl) / STEP), N)] += w;
}
function windowSum(A, from, to) { let t = 0; for (let b = from; b <= to; b++) t += A[mod(b, N)]; return t; }
// connections this slot takes part in (as the feeding arrival and as the onward departure)
function connOf(sl) {
  const reg = regOf(sl), wk = sl.r.perWeek / 7;
  const a = mod(Math.round(arrOf(sl) / STEP), N);
  let t = 0;
  for (const R of REG) {
    const wOut = W[reg + R]; // arrive from reg, leave to R
    if (wOut) { const A = cDep[`${sl.r.sc.hub}|${sl.r.sc.carrier}|${R}`]; if (A) t += wOut * windowSum(A, a + CMIN, a + CMAX); }
    const wIn = W[R + reg];  // arrive from R, leave to reg on this slot
    if (wIn) { const A = cArr[`${sl.r.sc.hub}|${sl.r.sc.carrier}|${R}`]; if (A) t += wIn * windowSum(A, sl.dep - CMAX, sl.dep - CMIN); }
  }
  return t * wk;
}
const CONN_W = Number(process.env.CONN_W || 30);

// ── Slot-local cost ─────────────────────────────────────────────────────────
function outside(t, [a, b]) { // distance (min) from window [a,b] on a 24h clock
  t = mod(t, 1440);
  if (a <= t && t <= b) return 0;
  return Math.min(mod(a - t, 1440), mod(t - b, 1440));
}
function bankDist(t, wins) { return Math.min(...wins.map(w => outside(t, w))); }
function nightPen(t, from, to) { t = mod(t, 1440); return t >= from && t < to ? Math.min(t - from, to - t) + 30 : 0; }
function slotCost(sl) {
  const r = sl.r, e = r.e, dep = sl.dep * STEP, arr = arrOf(sl);
  let c = 0;
  // hub hours
  const hubArr = mod(arr, 1440);
  c += (outside(dep, [HUB_OPEN, HUB_CLOSE - 1]) + outside(hubArr, [HUB_OPEN, HUB_CLOSE - 1])) * 400;
  if (outside(dep, [HUB_OPEN, HUB_CLOSE - 1]) || outside(hubArr, [HUB_OPEN, HUB_CLOSE - 1])) c += 1e5;
  // destination hours: arrival there, departure from there
  const dArr = local(dep + e.dur, r.tz), dDep = local(arr - e.dur, r.tz);
  const cv = outside(dArr, r.curfew) + outside(dDep, r.curfew);
  if (cv) c += 1e5 + cv * 400;
  // passenger-friendly local times (soft): no 00:00–05:30 at either end
  const w = H24_REGIONS.has(r.region) ? 0.6 : 2;
  c += (nightPen(dArr, 0, 330) + nightPen(dDep, 0, 360)) * w;
  // no international departure from the hub before 10:00 JST: nobody from a domestic city could connect to it
  if (!r.domestic && dep >= HUB_OPEN && dep < INTL_FIRST) c += 2e4 + (INTL_FIRST - dep) * 200;
  // banks at the hub
  const bw = r.domestic ? 0.5 : 1.5;
  const B = BANKS[r.sc.carrier];
  if (r.sc.carrier === 'JAL' && (r.region === 'na' || (r.region === 'asia' && r.slots.length <= 2)) && !r.domestic) {
    // JAL transpacific: two waves. North America arrives 11:45–13:45 / 16:45–18:45 and Asia
    // leaves 14:45–16:45 / 19:45–22:45 (and the reverse for Asia → North America);
    // a 2×-daily route puts one flight in each wave
    // single-daily cities all use the main (evening) wave so they meet each other;
    // a 2×-daily route adds its second flight in the midday wave
    const pick = W => r.slots.length >= 2 ? [W[sl.i % 2]] : [W[1]];
    c += Math.min(bankDist(dep, r.region === "asia" ? pick(JAL_WAVE_DEP) : JAL_WAVE_DEP), 300) * JAL_WAVE_W +
         Math.min(bankDist(hubArr, r.region === "na" ? pick(JAL_NA_WAVES) : JAL_NA_WAVES), 300) * JAL_WAVE_W;
  } else
  c += Math.min(bankDist(dep, B.dep), 240) * bw + Math.min(bankDist(hubArr, B.arr), 240) * bw;
  // idle time at the outstation
  c += sl.extra * STEP * 0.06;
  // fifth-freedom legs: passenger-friendly times at the via airport and the far end
  if (sl.chain) {
    const tzV = r.tz;
    sl.chain.forEach((cl, k) => {
      const { dep: fd, arr: fa } = chainLeg(sl, k);
      c += (nightPen(local(fd, tzV), 0, 390) + nightPen(local(fd + cl.op.dur, cl.tz), 0, 360)) * 10;
      c += (nightPen(local(fa - cl.op.dur, cl.tz), 0, 390) + nightPen(local(fa, tzV), 0, 360)) * 10;
      c += (cl.w * STEP - cl.turnV + cl.e * STEP) * 0.06;
      // hard: far end 06:00–24:00, via airport 05:00–24:00 (local)
      const hv = outside(local(fd, tzV), [300, 1439]) + outside(local(fa, tzV), [300, 1439]) +
                 outside(local(fd + cl.op.dur, cl.tz), [360, 1439]) + outside(local(fa - cl.op.dur, cl.tz), [360, 1439]);
      if (hv) c += 1e5 + hv * 400;
    });
  }
  return c;
}
function throughCost(r) { // NRT ↔ South America passengers connecting at the via airport
  let c = 0;
  for (const sl of r.slots) (sl.chain || []).forEach((cl, k) => {
    const { dep: fd, arr: fa } = chainLeg(sl, k);
    let bo = 1e9, bi = 1e9;
    for (const s2 of r.slots) {
      const t1 = mod(fd - (s2.dep * STEP + r.e.dur), 1440); if (t1 >= 90) bo = Math.min(bo, t1);
      const t2 = mod((arrOf(s2) - r.e.dur) - fa, 1440); if (t2 >= 90) bi = Math.min(bi, t2);
    }
    c += (Math.max(0, bo - 180) + Math.max(0, bi - 180)) * 4;
  });
  return c;
}
function routeCost(r) {
  const n = r.slots.length;
  const tc = r.slots.some(x => x.chain) ? throughCost(r) : 0;
  if (n < 2) return tc;
  const deps = r.slots.map(s => s.dep * STEP).sort((a, b) => a - b);
  const arrs = r.slots.map(s => mod(arrOf(s), 1440)).sort((a, b) => a - b);
  const ideal = (HUB_CLOSE - HUB_OPEN) / n;
  const hard = Math.min(r.domestic ? 40 : 90, ideal * 0.5);
  let c = 0;
  for (const list of [deps, arrs]) {
    for (let i = 0; i < n; i++) {
      const gap = i < n - 1 ? list[i + 1] - list[i] : list[0] + 1440 - list[i];
      if (i === n - 1) continue; // overnight gap
      if (gap < hard) c += 2e4 + (hard - gap) * 200;
      else if (gap < 0.65 * ideal) c += (0.65 * ideal - gap) * 3;
    }
  }
  if (r.domestic) c += domSpread(r, deps);
  return c + tc;
}
// Domestic shuttles: spread every route's departures evenly from the first bank (~06:00) to a last
// departure around 22:30 — or the last one that still lands before the destination's curfew.
const DOM_FIRST = 360, DOM_LAST = 1350, DOM_W = Number(process.env.DOM_W || 4);
function domLatest(r) { if (r.curfew[0] === 0 && r.curfew[1] === 1440) return DOM_LAST; return Math.min(DOM_LAST, r.curfew[1] - (r.tz - 9) * 60 - r.e.dur - 5); }
function domSpread(r, deps) {
  const n = deps.length, last = domLatest(r);
  let c = Math.max(0, last - deps[n - 1]) * 40 + Math.max(0, deps[n - 1] - last) * 40 + Math.abs(deps[0] - DOM_FIRST) * 20;
  if (n > 1) {
    const ideal = (last - DOM_FIRST) / (n - 1);
    for (let i = 0; i < n - 1; i++) { c += Math.abs(deps[i + 1] - deps[i] - ideal) * 15; }
  }
  return c * DOM_W;
}

// ── Optimise (simulated annealing) ──────────────────────────────────────────
let seed = 20261207;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));

for (const sl of slots) { busyApply(sl, 1); rwDelta(sl, 1); connApply(sl, 1); }
for (const fl of Object.values(fleets)) fl.max = fleetMax(fl);
const sc0 = slots.map(slotCost);
slots.forEach((s, i) => (s._c = sc0[i]));
routes.forEach(r => (r._c = routeCost(r)));
function rwTotal() { let t = 0; for (const k of Object.keys(rw)) { const cap = k.split('|').length === 3 ? CAP.carrier : CAP[k.split('|')[1]]; for (const v of rw[k]) t += over(v, cap); } return t * 3000; }
function connTotal() { return slots.reduce((t, s) => t + connOf(s), 0) / 2; }
function total() {
  return -CONN_W * connTotal() + slots.reduce((t, s) => t + s._c, 0) + routes.reduce((t, r) => t + r._c, 0) + rwTotal() + Object.values(fleets).reduce((t, f) => t + fleetCost(f), 0);
}
const start = total();
const ITER = Number(process.env.ITER || 6000000);
let T = 400, cur = start;
const T_END = 0.5, decay = Math.pow(T_END / T, 1 / ITER);
for (let it = 0; it < ITER; it++, T *= decay) {
  const sl = slots[Math.floor(rnd() * slots.length)];
  const fl = fleets[sl.fleetKey];
  const old = { dep: sl.dep, extra: sl.extra, ch: sl.chain ? sl.chain.map(c => [c.w, c.e]) : null };
  const mv = rnd();
  if (sl.chain && rnd() < 0.45) {
    const k = Math.floor(rnd() * sl.chain.length), cl = sl.chain[k], minW = Math.ceil(cl.turnV / STEP);
    const dlt = (rnd() < 0.5 ? -1 : 1) * ri(1, 24), field = rnd() < 0.5 ? 'w' : 'e';
    const lo = field === "w" ? minW : 0, hi = field === "w" ? minW + 432 : 144;
    const nv = Math.max(lo, Math.min(hi, cl[field] + dlt)), real = nv - cl[field];
    const how = rnd();
    if (how < 0.35) cl[field] = nv;                                   // shift everything after
    else if (how < 0.7) {                                             // keep the return to NRT fixed
      if (sl.extra - real < 0 || sl.extra - real > 192) continue;
      cl[field] = nv; sl.extra -= real;
    } else {                                                          // keep the next leg fixed
      const nx = sl.chain[k + 1];
      if (nx) { const nw = nx.w - real; if (nw < Math.ceil(nx.turnV / STEP) || nw > Math.ceil(nx.turnV / STEP) + 432) continue; cl[field] = nv; nx.w = nw; }
      else { if (sl.extra - real < 0 || sl.extra - real > 192) continue; cl[field] = nv; sl.extra -= real; }
    }
  }
  else if (mv < 0.4) sl.dep = mod(sl.dep + (rnd() < 0.5 ? -1 : 1) * ri(1, 24), N);
  else if (mv < 0.5) sl.dep = ri(0, N - 1);
  else if (mv < 0.75) sl.extra = Math.max(0, Math.min(192, sl.extra + (rnd() < 0.5 ? -1 : 1) * ri(1, 24)));
  else if (mv < 0.8) sl.extra = 0;
  else { // shift departure, keep return arrival
    const s = (rnd() < 0.5 ? -1 : 1) * ri(1, 18);
    const ne = sl.extra - s;
    if (ne < 0 || ne > 192) continue;
    sl.dep = mod(sl.dep + s, N); sl.extra = ne;
    if (old.dep + s < 0 || old.dep + s >= N) { sl.dep = old.dep; sl.extra = old.extra; continue; }
  }
  const snap = () => ({ dep: sl.dep, extra: sl.extra, ch: sl.chain ? sl.chain.map(c => [c.w, c.e]) : null });
  const restore = st => { sl.dep = st.dep; sl.extra = st.extra; if (st.ch) st.ch.forEach(([w, e], k) => { sl.chain[k].w = w; sl.chain[k].e = e; }); };
  const nsl = snap();
  if (JSON.stringify(nsl) === JSON.stringify(old)) continue;
  restore(old);
  const fBefore = fleetCost(fl), rBefore = sl.r._c, sBefore = sl._c;
  const c0 = connOf(sl); connApply(sl, -1);
  busyApply(sl, -1); let d = rwDelta(sl, -1);
  restore(nsl);
  busyApply(sl, 1); d += rwDelta(sl, 1);
  connApply(sl, 1); const c1 = connOf(sl);
  d -= CONN_W * (c1 - c0);
  const oldMax = fl.max; fl.max = fleetMax(fl);
  const sNew = slotCost(sl), rNew = routeCost(sl.r);
  d += (sNew - sBefore) + (rNew - rBefore) + (fleetCost(fl) - fBefore);
  if (d <= 0 || rnd() < Math.exp(-d / T)) { sl._c = sNew; sl.r._c = rNew; cur += d; }
  else { busyApply(sl, -1); rwDelta(sl, -1); connApply(sl, -1); restore(old); busyApply(sl, 1); rwDelta(sl, 1); connApply(sl, 1); fl.max = oldMax; }
}

// ── Polish chained (fifth-freedom) rotations: random restarts + coordinate search ──
function stateOf(sl) { return { dep: sl.dep, extra: sl.extra, ch: sl.chain ? sl.chain.map(c => [c.w, c.e]) : null }; }
function setState(sl, st) { sl.dep = st.dep; sl.extra = st.extra; if (st.ch) st.ch.forEach(([w, e], k) => { sl.chain[k].w = w; sl.chain[k].e = e; }); }
function tryState(sl, st) { // move sl to st if it lowers the total cost; returns delta (≤0 if kept)
  const fl = fleets[sl.fleetKey], old = stateOf(sl);
  const fBefore = fleetCost(fl), rBefore = sl.r._c, sBefore = sl._c, c0 = connOf(sl);
  connApply(sl, -1); busyApply(sl, -1); let d = rwDelta(sl, -1);
  setState(sl, st);
  busyApply(sl, 1); d += rwDelta(sl, 1); connApply(sl, 1);
  d -= CONN_W * (connOf(sl) - c0);
  const oldMax = fl.max; fl.max = fleetMax(fl);
  const sNew = slotCost(sl), rNew = routeCost(sl.r);
  d += (sNew - sBefore) + (rNew - rBefore) + (fleetCost(fl) - fBefore);
  if (d < 0) { sl._c = sNew; sl.r._c = rNew; return d; }
  busyApply(sl, -1); rwDelta(sl, -1); connApply(sl, -1); setState(sl, old); busyApply(sl, 1); rwDelta(sl, 1); connApply(sl, 1); fl.max = oldMax;
  return 0;
}
for (const sl of slots.filter(x => x.chain)) {
  const minW = sl.chain.map(c => Math.ceil(c.turnV / STEP));
  for (let i = 0; i < 30000; i++) {
    const st = stateOf(sl);
    if (rnd() < 0.5) st.dep = ri(0, N - 1);
    st.extra = ri(0, 192);
    st.ch = st.ch.map(([w, e], k) => [rnd() < 0.7 ? minW[k] + ri(0, 432) : w, rnd() < 0.7 ? ri(0, 144) : e]);
    tryState(sl, st);
  }
  for (let pass = 0; pass < 4; pass++) {
    const vars = [['dep', 0, N - 1], ['extra', 0, 192], ...sl.chain.flatMap((c, k) => [[`w${k}`, minW[k], minW[k] + 432], [`e${k}`, 0, 144]])];
    for (const [v, lo, hi] of vars) for (let x = lo; x <= hi; x++) {
      const st = stateOf(sl);
      if (v === 'dep') st.dep = x; else if (v === 'extra') st.extra = x;
      else { const k = Number(v.slice(1)); st.ch[k][v[0] === 'w' ? 0 : 1] = x; }
      tryState(sl, st);
    }
  }
}

// Domestic polish: a late-evening departure only works together with a night-stop at the
// outstation (back to Tokyo next morning), so try departure + ground time together
for (let pass = 0; pass < 3; pass++) for (const sl of slots.filter(x => x.r.domestic)) {
  for (let dep = 0; dep < N; dep++) {
    const base = dep * STEP + 2 * sl.r.e.dur + sl.minTurn;
    const extras = [0, sl.extra];
    for (let back = 6 * 60; back <= 9 * 60 + 30; back += 30) {      // next-morning return into the hub
      const x = Math.round((back + 1440 - base) / STEP);
      if (x >= 0 && x <= 192) extras.push(x);
    }
    for (const extra of extras) tryState(sl, { dep, extra, ch: null });
  }
}

// JAL transpacific waves: moving a day-return to an evening departure also needs a night-stop
// at the outstation, so try departure time + ground time together
for (let pass = 0; pass < 2; pass++)
  for (const sl of slots.filter(x => x.r.sc.carrier === 'JAL' && !x.chain && !x.r.domestic && (x.r.region === 'na' || x.r.region === 'asia')))
    for (let i = 0; i < 4000; i++) { const st = stateOf(sl); st.dep = ri(0, N - 1); st.extra = ri(0, 192); tryState(sl, st); }

// ── Report ──────────────────────────────────────────────────────────────────
const hhmm = t => `${String(Math.floor(mod(t, 1440) / 60)).padStart(2, '0')}:${String(mod(t, 1440) % 60).padStart(2, '0')}`;
const issues = [];
for (const sl of slots) {
  const r = sl.r, dep = sl.dep * STEP, arr = arrOf(sl);
  if (outside(dep, [HUB_OPEN, HUB_CLOSE - 1]) || outside(mod(arr, 1440), [HUB_OPEN, HUB_CLOSE - 1])) issues.push(`${r.sc.carrier} ${r.sc.hub}-${r.dest}: outside hub hours`);
  if (outside(local(dep + r.e.dur, r.tz), r.curfew) || outside(local(arr - r.e.dur, r.tz), r.curfew)) issues.push(`${r.sc.carrier} ${r.sc.hub}-${r.dest}: destination curfew`);
}
for (const r of routes) if (routeCost(r) - (r.domestic ? domSpread(r, r.slots.map(x => x.dep * STEP).sort((a, b) => a - b)) : 0) >= 2e4) issues.push(`${r.sc.carrier} ${r.sc.hub}-${r.dest}: frequencies too close together`);
let rwOver = 0; for (const k of Object.keys(rw)) { const cap = k.split('|').length === 3 ? CAP.carrier : CAP[k.split('|')[1]]; for (const v of rw[k]) if (v > cap) rwOver += v - cap; }
if (rwOver) issues.push(`${rwOver} runway-slot overflows`);

console.log(`cost ${Math.round(start)} → ${Math.round(total())} · weighted good connections/day ${Math.round(connTotal())}`);
console.log('\n── Fleet: aircraft needed by the timetable (peak, incl. outstation time) vs Studio fleet ──');
const fleetReport = [];
for (const fl of Object.values(fleets).sort((a, b) => a.carrier.localeCompare(b.carrier) || a.group.localeCompare(b.group) || a.code - b.code)) {
  const lb = slots.filter(x => x.fleetKey === Object.keys(fleets).find(k => fleets[k] === fl))
    .reduce((t, x) => t + x.r.perWeek / 7 * (2 * x.r.e.dur + x.minTurn + x.hubTurn + (x.chain || []).reduce((a, c) => a + c.turnV + 2 * c.op.dur + c.turnD, 0)), 0) / 1440;
  const ok = SIZE_FLEET ? `(sized; theoretical min ${lb.toFixed(1)})` : !fl.f ? '?' : fl.max <= fl.f.op ? '✓' : fl.max <= fl.f.rec ? '⚠ uses spares' : '✗ short';
  const line = `  ${fl.carrier} ${(fl.group + (fl.group === 'ANA_DOM' ? ' ' + fl.hub : '')).padEnd(12)} ${ACFT[fl.code].name.padEnd(17)} need ${String(fl.max).padStart(3)}  / ${fl.f ? `${fl.f.op} in service + ${fl.f.rec - fl.f.op} spare` : 'no Studio figure'}  ${ok}`;
  console.log(line); fleetReport.push(line);
  if (!SIZE_FLEET && fl.f && fl.max > fl.f.rec) issues.push(`${fl.carrier} ${fl.group} ${ACFT[fl.code].name}: timetable needs ${fl.max} aircraft, Studio fleet is ${fl.f.rec}`);
}
console.log('\n── Departures per hour (peak) ──');
for (const h of ['NRT', 'KIX']) {
  for (const c of ['ANA', 'JAL']) {
    const A = rw[`dep|${h}|${c}`]; if (!A) continue;
    const hours = Array.from({ length: 24 }, (_, i) => A.slice(i * 12, i * 12 + 12).reduce((a, b) => a + b, 0));
    console.log(`  ${h} ${c} deps/h: ${hours.map((v, i) => v ? `${i}h:${v}` : '').filter(Boolean).join(' ')}`);
  }
}
console.log('\n── Fifth-freedom aircraft rotations (local times; +n = days after leaving Tokyo) ──');
const tl = (abs, tz) => { const L = abs + (tz - 9) * 60; return `${String(Math.floor(mod(L, 1440) / 60)).padStart(2, '0')}:${String(mod(L, 60)).padStart(2, '0')}${Math.floor(L / 1440) ? ' +' + Math.floor(L / 1440) : ''}`; };
for (const sl of slots.filter(x => x.chain)) {
  const r = sl.r, d0 = sl.dep * STEP, tzV = r.tz;
  const steps = [`NRT ${tl(d0, 9)} → ${r.dest} ${tl(d0 + r.e.dur, tzV)}`];
  let prevArr = d0 + r.e.dur;
  sl.chain.forEach((cl, k) => {
    const { dep: fd, arr: fa } = chainLeg(sl, k), v = cl.op.via, ds = cl.op.dest;
    steps.push(`[${Math.round((fd - prevArr) / 6) / 10}h ground] ${v} ${tl(fd, tzV)} → ${ds} ${tl(fd + cl.op.dur, cl.tz)}`);
    steps.push(`[${Math.round((fa - cl.op.dur - fd - cl.op.dur) / 6) / 10}h] ${ds} ${tl(fa - cl.op.dur, cl.tz)} → ${v} ${tl(fa, tzV)}`);
    prevArr = fa;
  });
  const a = arrOf(sl);
  steps.push(`[${Math.round((a - r.e.dur - prevArr) / 6) / 10}h ground] ${r.dest} ${tl(a - r.e.dur, tzV)} → NRT ${tl(a, 9)}`);
  console.log(`  ${r.sc.carrier} ${ACFT[sl.code].name} (${r.e.nos[sl.i] || ''}):\n    ` + steps.join('\n    '));
}
console.log(issues.length ? `\n── ${issues.length} issue(s) ──\n  ` + issues.slice(0, 40).join('\n  ') : '\n✓ No curfew, hub-hours, spacing, runway or fleet violations.');

// ── Write back ──────────────────────────────────────────────────────────────
if (!process.argv.includes('--dry')) {
  let src = read('js/flights.js');
  const fm = t => `m(${Math.floor(t / 60)},${t % 60})`;
  for (const r of routes) {
    const ord = [...r.slots].sort((a, b) => a.dep - b.dep);
    const nos = [...r.e.nos].sort((a, b) => parseInt(a.replace(/\D/g, '')) - parseInt(b.replace(/\D/g, '')));
    const ac = ord.map(s => s.code), deps = ord.map(s => s.dep * STEP), arrs = ord.map(s => mod(arrOf(s), 1440));
    const blockStart = src.indexOf(`const ${r.sc.name} = {`);
    const blockEnd = src.indexOf('\n};', blockStart);
    const re = new RegExp(`(\\n\\s+${r.dest}: \\{ *)ac:\\[[^\\]]*\\],\\s*outDeps:\\[[^\\]]*\\],\\s*inArrs:\\[[^\\]]*\\],(\\s*dur:\\s*\\d+,\\s*)nos:\\[[^\\]]*\\]`);
    const block = src.slice(blockStart, blockEnd);
    const m = block.match(re);
    if (!m) throw new Error(`couldn't find ${r.sc.name}.${r.dest}`);
    const rep = `${m[1]}ac:[${ac.join(',')}], outDeps:[${deps.map(fm).join(',')}], inArrs:[${arrs.map(fm).join(',')}],${m[2]}nos:[${nos.map(n => `'${n}'`).join(',')}]`;
    src = src.slice(0, blockStart) + block.replace(re, rep) + src.slice(blockEnd);
  }
  for (const sl of slots) (sl.chain || []).forEach((cl, k) => {
    const { dep: fd, arr: fa } = chainLeg(sl, k);
    const re = new RegExp(`('${cl.key}': \\{[^\\n]*?)outDeps:\\[[^\\]]*\\],\\s*inArrs:\\[[^\\]]*\\]`);
    if (!re.test(src)) throw new Error('freedom entry ' + cl.key);
    src = src.replace(re, `$1outDeps:[${fm(mod(fd, 1440))}], inArrs:[${fm(mod(fa, 1440))}]`);
  });
  fs.writeFileSync(path.join(root, 'js/flights.js'), src);
  if (SIZE_FLEET) {
    // right-size js/fleet-config.js: aircraft the timetable needs + the Studio spare ratio
    const cfgSrc = read('js/fleet-config.js');
    const cfg = JSON.parse(cfgSrc.slice(cfgSrc.indexOf('{'), cfgSrc.lastIndexOf('};') + 1));
    const spare = cfg.spareRatio || 0, need = {};
    for (const fl of Object.values(fleets)) { const k = `${fl.carrier}|${fl.group}|${fl.code}`; need[k] = (need[k] || 0) + fl.max; }
    cfg.types = cfg.types.filter(t => need[`${t.carrier}|${t.group}|${t.code}`]);
    for (const [k, n] of Object.entries(need)) {
      const [carrier, group, code] = k.split('|');
      let t = cfg.types.find(x => x.carrier === carrier && x.group === group && x.code === Number(code));
      if (!t) { t = { group, carrier, code: Number(code), seats: null, design: null, classes: null }; cfg.types.push(t); }
      t.minFleet = n; t.recFleet = Math.ceil(n * (1 + spare / 100) - 1e-9); t.timetableNeed = n;
      t.weeklyDeps = slots.filter(s => `${s.r.sc.carrier}|${s.group}|${s.code}` === k).reduce((a, s) => a + s.r.perWeek * (1 + (s.chain ? s.chain.length : 0)), 0);
    }
    cfg.sizedFromTimetable = new Date().toISOString();
    fs.writeFileSync(path.join(root, 'js/fleet-config.js'), cfgSrc.slice(0, cfgSrc.indexOf('const FLEET_CONFIG')) +
      `const FLEET_CONFIG = ${JSON.stringify(cfg, null, 1)};\nif (typeof module !== 'undefined') module.exports = FLEET_CONFIG;\n`);
    fs.writeFileSync(path.join(__dirname, 'studio-sync', 'fleet-need.json'), JSON.stringify(need, null, 1));
    console.log('js/fleet-config.js right-sized to the timetable.');
  }
  fs.writeFileSync(path.join(__dirname, 'studio-sync', 'schedule-report.txt'), fleetReport.join('\n') + '\n' + (issues.length ? issues.join('\n') : 'no issues') + '\n');
  console.log('\njs/flights.js rewritten.');
}
