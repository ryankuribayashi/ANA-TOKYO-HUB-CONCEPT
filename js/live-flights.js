// Live flights for the destinations globe — the same timetable the terminal map runs on (js/flights.js +
// js/domestic.js), turned into every individual flight leg of the week so any moment can be shown:
// where each aircraft is (boarding at Tokyo, taxiing, in the air, landed, on the ground at the far end).
//
//   const net = buildWeek();            // all legs, Sunday 00:00 JST = minute 0 of the week
//   net.at(weekMinute)                  // → [{ leg, phase, f (0–1 along the route), ... }] for everything active
//
// A leg: { id, no, carrier, from, to, dep, arr (week minutes, JST), dur, ac, hub, dir: 'out'|'in'|'5th'|'dom' }.
// Return flight numbers follow the terminal map: the outbound number + 1 (NH 9 → NH 10).

const WEEK = 7 * 1440;
const TAXI_OUT = 12, TAXI_IN = 8;          // minutes of the block time spent on the ground
export const BOARD_BEFORE = 45, PARK_AFTER = 35;
export const wrap = t => ((t % WEEK) + WEEK) % WEEK;
const cyc = t => ((t % 1440) + 1440) % 1440;
const plusOne = no => no.replace(/\d+$/, n => String(+n + 1));
const hav = (a, b) => {
  const R = 6371, d = Math.PI / 180, dLat = (b.lat - a.lat) * d, dLng = (b.lng - a.lng) * d;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * d) * Math.cos(b.lat * d) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};
export const distKm = (a, b) => hav(AIRPORTS[a], AIRPORTS[b]);

// Tokyo terminal for a flight on the ground there (same split as the terminal map)
const NA = new Set(['USA', 'Canada', 'Mexico']);
const ASIA = new Set(['South Korea', 'China', 'Hong Kong', 'Macau', 'Taiwan', 'Singapore', 'Thailand', 'Vietnam', 'Indonesia', 'Malaysia', 'Philippines',
  'Cambodia', 'Myanmar', 'Laos', 'Mongolia', 'India', 'Pakistan', 'Sri Lanka', 'Bangladesh', 'Nepal', 'Maldives']);
export function terminalFor(carrier, other) {
  const ap = AIRPORTS[other] || {};
  if (ap.country === 'Japan') return carrier === 'JAL' ? 'T1' : 'T2';
  if (NA.has(ap.country) || other === 'HNL') return 'T4';
  if (ASIA.has(ap.country)) return 'T3';
  return 'T5';
}

export function buildWeek() {
  const legs = [], AC = typeof ACFT !== 'undefined' ? ACFT : {};
  const push = l => { if (AIRPORTS[l.from] && AIRPORTS[l.to]) legs.push({ ...l, id: legs.length, dep: wrap(l.dep), arr: wrap(l.dep) + l.dur }); };
  const scheds = [['ANA', 'NRT', typeof SCHEDULE !== 'undefined' ? SCHEDULE : {}], ['ANA', 'KIX', typeof KIX_SCHEDULE !== 'undefined' ? KIX_SCHEDULE : {}],
    ['JAL', 'NRT', typeof JAL_SCHEDULE !== 'undefined' ? JAL_SCHEDULE : {}]];
  for (const [carrier, hub, S] of scheds) for (const [dest, e] of Object.entries(S)) {
    e.outDeps.forEach((dep, i) => {
      const code = e.ac[i] ?? e.ac[0], ac = AC[code]?.name || 'Aircraft', no = e.nos[i] || e.nos[0];
      // the return lands inArrs[i] after at least the two block times (scheduler rotation; ≤ 1 day of ground time)
      let rot = cyc(e.inArrs[i] - dep); while (rot < 2 * e.dur + 30) rot += 1440;
      for (let d = 0; d < 7; d++) {
        if (e.days && !e.days.includes(d)) continue;
        const t0 = d * 1440 + dep;
        const base = { carrier, hub, ac, acCode: code, domestic: !!e.domestic, dur: e.dur };
        push({ ...base, no, from: hub, to: dest, dep: t0, dir: 'out' });
        push({ ...base, no: plusOne(no), from: dest, to: hub, dep: t0 + rot - e.dur, dir: 'in' });
      }
    });
  }
  // fifth-freedom legs flown onward from the US gateway by the Tokyo aircraft (times are JST)
  if (typeof FREEDOM_OPS !== 'undefined') for (const o of Object.values(FREEDOM_OPS)) {
    const ac = AC[o.ac[0]]?.name || 'Aircraft';
    let back = cyc(o.inArrs[0] - o.dur - o.outDeps[0]); if (back < o.dur) back += 1440;
    for (let d = 0; d < 7; d++) {
      const t0 = d * 1440 + o.outDeps[0], base = { carrier: o.carrier, hub: 'NRT', ac, acCode: o.ac[0], dur: o.dur, via: o.via };
      push({ ...base, no: o.nos[0], from: o.via, to: o.dest, dep: t0, dir: '5th' });
      push({ ...base, no: plusOne(o.nos[0]), from: o.dest, to: o.via, dep: t0 + back, dir: '5th' });
    }
  }
  // the Haneda domestic timetable the terminal map flies (one-way flights; block time from distance)
  if (typeof DOMESTIC !== 'undefined') for (const f of DOMESTIC) {
    if (!AIRPORTS[f.dest]) continue;
    const dur = Math.round((35 + distKm('NRT', f.dest) / 11.5) / 5) * 5, [h, m] = f.time.split(':').map(Number), t = h * 60 + m;
    for (let d = 0; d < 7; d++) {
      const base = { carrier: f.carrier, hub: 'NRT', ac: f.acName || 'Aircraft', dur, domestic: true, op: f.op };
      if (f.kind === 'dep') push({ ...base, no: f.no, from: 'NRT', to: f.dest, dep: d * 1440 + t, dir: 'dom' });
      else push({ ...base, no: f.no, from: f.dest, to: 'NRT', dep: d * 1440 + t - dur, dir: 'dom' });
    }
  }
  legs.forEach(l => { l.km = Math.round(distKm(l.from, l.to)); l.key = l.no.replace(/\s+/g, '').toLowerCase(); });

  // what every leg is doing at a moment (week minute)
  function phaseOf(l, T) {
    const rel = T - l.dep, r = rel < -2 * 1440 ? rel + WEEK : rel > WEEK - 2 * 1440 ? rel - WEEK : rel;   // nearest instance
    if (r < -BOARD_BEFORE || r > l.dur + PARK_AFTER) return null;
    if (r < 0) return { phase: 'board', at: l.from, mins: -r };
    if (r < TAXI_OUT) return { phase: 'taxiout', at: l.from, mins: r };
    if (r < l.dur - TAXI_IN) return { phase: 'air', f: (r - TAXI_OUT) / (l.dur - TAXI_OUT - TAXI_IN), mins: l.dur - TAXI_IN - r };
    if (r < l.dur) return { phase: 'taxiin', at: l.to, mins: r - (l.dur - TAXI_IN) };
    return { phase: 'parked', at: l.to, mins: r - l.dur };
  }
  function at(T) {
    const out = [];
    for (const l of legs) { const p = phaseOf(l, T); if (p) out.push({ leg: l, ...p }); }
    return out;
  }
  // nearest instance of a leg to T: minutes from T to its departure (negative = already left)
  function relDep(l, T) { let r = l.dep - T; if (r > WEEK / 2) r -= WEEK; if (r < -WEEK / 2) r += WEEK; return r; }
  function search(q, T) {
    q = (q || '').trim().toLowerCase(); const nq = q.replace(/\s+/g, ''); if (nq.length < 2) return [];
    const hits = legs.filter(l => l.key.includes(nq) || l.to.toLowerCase() === nq || l.from.toLowerCase() === nq ||
      (AIRPORTS[l.to].city || '').toLowerCase().includes(q) || (AIRPORTS[l.from].city || '').toLowerCase().includes(q));
    // one entry per flight number: the instance closest to now (in progress, else next, else latest)
    const by = new Map();
    for (const l of hits) {
      const r = relDep(l, T), live = r <= 0 && -r <= l.dur + PARK_AFTER, score = live ? -1e6 + r : r >= 0 ? r : 1e5 - r;
      const cur = by.get(l.no); if (!cur || score < cur.score) by.set(l.no, { l, score });
    }
    return [...by.values()].sort((a, b) => a.score - b.score).slice(0, 10).map(x => x.l);
  }
  return { legs, at, phaseOf, relDep, search, WEEK };
}
