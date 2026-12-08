// Tokyo Mega Hub — airport layout (single source of truth for the terminal maps).
//
// Plan coordinates are the old schematic's units: x grows east, y grows south,
// 1 unit ≈ 4 m. The 3D viewer (js/terminal3d.js) builds everything from this file,
// on both the ANA (terminal.html) and JAL (jal-terminal.html) sites.
//
// Terminals
//   T1 complex (east): T1 Main · connecting spine · ANA Domestic · JAL Domestic · T1 Asia — unchanged
//   T4 (south, was T2A) — horseshoe, opening north toward T5, two piers east + one west · North America
//   T5 (north, was T2B) — exact mirror of T4 across the people-mover line (y = 350) · Europe / ME / Oceania
//   T6 (west, was T2 Main) — semicircle, flat landside edge west, four radial piers · international LCCs
const AIRPORT_LAYOUT = (function () {
  const M_PER_UNIT = 4;
  const MIRROR_Y = 700;            // T5 = T4 reflected across y = 350
  const rad = d => d * Math.PI / 180;

  // ── Runways (60 m wide = 15 units) ────────────────────────────────────────
  const RUNWAYS = [
    { id: '16R/34L', x1: 595, y1: 600, x2: 595, y2: 45, len: '3,500 m' },
    { id: '16L/34R', x1: 650, y1: 600, x2: 650, y2: 45, len: '4,000 m' },
    { id: '09L/27R', x1: 1260, y1: 692, x2: 20, y2: 692, len: '4,000 m' },
    { id: '09R/27L', x1: 1260, y1: 738, x2: 20, y2: 738, len: '4,000 m' },
    { id: '09N/27N', x1: 1260, y1: 25, x2: 20, y2: 25, len: '3,500 m', proposed: true },
  ];
  // taxiways (23 m = 6 units) — full-length parallels plus the main crossings
  const TAXIWAYS = [
    [[20, 668], [1260, 668]], [[20, 715], [1260, 715]], [[20, 50], [1260, 50]],
    [[570, 50], [570, 668]], [[622, 50], [622, 668]], [[680, 50], [680, 668]],
    [[560, 350], [690, 350]], [[560, 220], [690, 220]], [[560, 480], [690, 480]],
    [[740, 668], [740, 50]], [[240, 668], [240, 620]], [[1245, 668], [1245, 50]],
  ];
  // apron (asphalt) areas — everything else is grass
  const APRONS = [
    { x1: 0, y1: 52, x2: 562, y2: 666 },
    { x1: 688, y1: 52, x2: 1262, y2: 666 },
  ];

  // ── Buildings ─────────────────────────────────────────────────────────────
  // ribbon = a centreline (polyline, arcs sampled) with a width; roof is a Kansai-style
  // curved wing over glass walls. halfdisc = T6's semicircular hall.
  const arc = (cx, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => {
    const a = rad(a0 + (a1 - a0) * i / n); return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  const mirrorPts = pts => pts.map(([x, y]) => [x, MIRROR_Y - y]);

  // T4 geometry (south). Horseshoe centreline: west arm down, bottom semicircle, east arm up.
  const T4 = { cx: 385, cy: 530, rc: 80, w: 22, armTop: 425 };
  T4.ro = T4.rc + T4.w / 2; T4.ri = T4.rc - T4.w / 2;
  const t4Shoe = [[T4.cx - T4.rc, T4.armTop], ...arc(T4.cx, T4.cy, T4.rc, 180, 0, 36), [T4.cx + T4.rc, T4.armTop]];
  // piers: [angle on the ring (0 = east, 90 = south), heading, tip x]
  // east1 leaves the foot of the east arm, east2 the bottom of the curve: ~80 units apart so
  // both can park widebodies into the pocket between them with a taxilane down the middle
  const T4_PIERS = [
    { key: 'east1', ang: 0, dir: 1, tipX: 545 },
    { key: 'east2', ang: 85, dir: 1, tipX: 545 },
    { key: 'west',  ang: 135, dir: -1, tipX: 245 },
  ];
  T4_PIERS.forEach(p => {
    p.y = T4.cy + T4.rc * Math.sin(rad(p.ang));
    p.rootX = T4.cx + T4.rc * Math.cos(rad(p.ang));
    // where the pier leaves the ring's outer wall (gates start there)
    p.outX = T4.cx + p.dir * Math.sqrt(T4.ro * T4.ro - (p.y - T4.cy) ** 2);
  });

  // T6 (west) — semicircle centred (50,340), radius 140, four radial piers
  const T6 = { cx: 50, cy: 340, r: 140, pierLen: 80, pierW: 16, pierAngles: [-75, -40, 40, 75] };

  const BUILDINGS = [
    // T1 complex — unchanged footprint
    { zone: 't1asia', kind: 'ribbon', pts: [[795, 60], [795, 660]], w: 70, h: 4.2, crest: 3.2, label: 'T1 ASIA' },
    { zone: 't1main', kind: 'ribbon', pts: [[830, 350], [1160, 350]], w: 80, h: 4.6, crest: 2.4, label: null, spine: true },
    { zone: 'anadomestic', kind: 'ribbon', pts: [[985, 60], [985, 310]], w: 70, h: 3.8, crest: 2.6, label: 'ANA DOMESTIC' },
    { zone: 'jaldomestic', kind: 'ribbon', pts: [[985, 390], [985, 660]], w: 70, h: 3.8, crest: 2.6, label: 'JAL DOMESTIC' },
    { zone: 't1main', kind: 'ribbon', pts: [[1195, 150], [1195, 550]], w: 70, h: 6.0, crest: 4.4, label: 'T1 MAIN', landside: true },
    // T4 — horseshoe + piers
    { zone: 't4', kind: 'ribbon', pts: t4Shoe, w: T4.w, h: 4.4, crest: 3.0, label: 'T4', labelAt: [T4.cx, T4.cy + T4.rc] },
    ...T4_PIERS.map(p => ({ zone: 't4', kind: 'ribbon', pts: [[p.rootX, p.y], [p.tipX, p.y]], w: 11, h: 3.0, crest: 1.4, pier: true })),
    // T5 — mirror of T4
    { zone: 't5', kind: 'ribbon', pts: mirrorPts(t4Shoe), w: T4.w, h: 4.4, crest: 3.0, label: 'T5', labelAt: [T4.cx, MIRROR_Y - T4.cy - T4.rc] },
    ...T4_PIERS.map(p => ({ zone: 't5', kind: 'ribbon', pts: mirrorPts([[p.rootX, p.y], [p.tipX, p.y]]), w: 11, h: 3.0, crest: 1.4, pier: true })),
    // T6 — semicircular hall + radial piers
    { zone: 't6', kind: 'halfdisc', cx: T6.cx, cy: T6.cy, r: T6.r, h: 5.0, crest: 4.0, label: 'T6', labelAt: [T6.cx + 70, T6.cy] },
    ...T6.pierAngles.map(a => ({ zone: 't6', kind: 'ribbon', w: T6.pierW, h: 3.0, crest: 1.4, pier: true,
      pts: [[T6.cx + (T6.r - 6) * Math.cos(rad(a)), T6.cy + (T6.r - 6) * Math.sin(rad(a))],
            [T6.cx + (T6.r + T6.pierLen) * Math.cos(rad(a)), T6.cy + (T6.r + T6.pierLen) * Math.sin(rad(a))]] })),
  ];

  // ── Gates ─────────────────────────────────────────────────────────────────
  // Each gate: { num, zone, x, y, nx, ny } — (x,y) on the building's wall, (nx,ny) the
  // outward direction the parked aircraft points away from (nose at the wall).
  const GATES = [];
  const add = (zone, num, x, y, nx, ny) => { const n = Math.hypot(nx, ny) || 1; GATES.push({ num, zone, x, y, nx: nx / n, ny: ny / n }); };
  // evenly spaced along a straight wall (same convention as the old diagram)
  const line = (zone, x1, y1, x2, y2, count, start, nx, ny) => {
    for (let i = 0; i < count; i++) { const t = (i + 0.5) / count; add(zone, start + i, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, nx, ny); }
    return start + count;
  };
  // on a circle at given angles (degrees), facing outward (or inward)
  const ring = (zone, cx, cy, r, angles, start, inward) => {
    angles.forEach((a, i) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); add(zone, start + i, cx + r * c, cy + r * s, inward ? -c : c, inward ? -s : s); });
    return start + angles.length;
  };

  // T1 complex — identical positions/numbers to the previous diagram
  line('anadomestic', 1226, 150, 1164, 150, 3, 1, 0, -1);
  line('anadomestic', 1160, 160, 1160, 305, 6, 4, -1, 0);
  line('anadomestic', 1155, 310, 1025, 310, 4, 10, 0, -1);
  line('anadomestic', 950, 310, 950, 60, 10, 14, -1, 0);
  line('anadomestic', 1020, 60, 950, 60, 3, 24, 0, -1);
  line('anadomestic', 1020, 60, 1020, 310, 10, 27, 1, 0);
  line('jaldomestic', 1226, 550, 1164, 550, 3, 37, 0, 1);
  line('jaldomestic', 1160, 540, 1160, 395, 6, 40, -1, 0);
  line('jaldomestic', 1155, 390, 1025, 390, 4, 46, 0, 1);
  line('jaldomestic', 950, 390, 950, 660, 11, 50, -1, 0);
  line('jaldomestic', 1020, 660, 950, 660, 3, 61, 0, 1);
  line('jaldomestic', 1020, 660, 1020, 390, 10, 64, 1, 0);
  line('t1asia', 946, 310, 834, 310, 3, 74, 0, -1);
  line('t1asia', 830, 300, 830, 60, 9, 77, 1, 0);
  line('t1asia', 830, 60, 760, 60, 2, 86, 0, -1);
  line('t1asia', 760, 60, 760, 660, 21, 88, -1, 0);
  line('t1asia', 760, 660, 830, 660, 2, 109, 0, 1);
  line('t1asia', 830, 660, 830, 400, 9, 111, 1, 0);
  line('t1asia', 834, 390, 946, 390, 3, 120, 0, 1);

  // T4 — 38 gates (130–167, the same range the old T2A used). Walk: west arm → west pier →
  // bottom of the ring → east pier 2 → east pier 1 → east arm → courtyard → arm-tip caps.
  // Every position is clearance-checked for a 777-9 (76 m long, 72 m span) — see GATE_CONFLICTS.
  function t4Gates(zone, start, flip) {
    const G0 = GATES.length;
    const { cx, cy, ro, ri, armTop } = T4;
    const [e1, e2, w] = T4_PIERS, hw = 5.5;
    let n = start;
    n = line(zone, cx - ro, armTop + 8, cx - ro, cy, 4, n, -1, 0);           // west arm, outer face
    n = line(zone, cx - ri, cy - 6, cx - ri, armTop + 10, 3, n, 1, 0);       // west arm, courtyard face
    n = line(zone, w.tipX, w.y - hw, w.outX - 4, w.y - hw, 2, n, 0, -1);     // west pier, north side
    add(zone, n++, w.tipX, w.y, -1, 0);                                     //   tip
    n = line(zone, w.outX - 4, w.y + hw, w.tipX, w.y + hw, 2, n, 0, 1);      //   south side
    n = ring(zone, cx, cy, ro, [118, 100], n);                              // bottom of the ring
    n = line(zone, 436, e2.y + hw, e2.tipX, e2.y + hw, 4, n, 0, 1);         // east pier 2, south side
    add(zone, n++, e2.tipX, e2.y, 1, 0);                                    //   tip
    n = line(zone, e2.tipX, e2.y - hw, 466, e2.y - hw, 3, n, 0, -1);        //   north side (into the pocket)
    n = line(zone, 476, e1.y + hw, e1.tipX, e1.y + hw, 3, n, 0, 1);         // east pier 1, south side (into the pocket)
    add(zone, n++, e1.tipX, e1.y, 1, 0);                                    //   tip
    n = line(zone, cx + ro, cy - 6, cx + ro, armTop + 8, 4, n, 1, 0);      // east arm, outer face
    n = line(zone, cx + ri, armTop + 10, cx + ri, cy - 6, 3, n, -1, 0);    // east arm, courtyard face
    n = ring(zone, cx, cy, ri, [45, 90, 135], n, true);                     // courtyard ring
    add(zone, n++, cx + ro - 11, armTop, 0, -1);                            // east arm tip (faces T5)
    add(zone, n++, cx - ro + 11, armTop, 0, -1);                            // west arm tip
    if (flip) for (let i = G0; i < GATES.length; i++) { GATES[i].y = MIRROR_Y - GATES[i].y; GATES[i].ny = -GATES[i].ny; }
    return n;
  }
  t4Gates('t4', 130, false);
  t4Gates('t5', 168, true);

  // T6 — 34 gates (206–239): four piers × 7 (3 per side + tip) and 6 on the hall's curve
  (function () {
    const { cx, cy, r, pierLen, pierW } = T6;
    let n = 206;
    const pier = a => {
      const c = Math.cos(rad(a)), s = Math.sin(rad(a)), px = -s, py = c, hw = pierW / 2;
      const p = d => [cx + d * c, cy + d * s];
      const d0 = r + 10, d1 = r + pierLen - 4;
      for (let i = 0; i < 3; i++) { const d = d0 + (d1 - d0) * (i + 0.5) / 3, [x, y] = p(d); add('t6', n++, x - px * hw, y - py * hw, -px, -py); }
      const [tx, ty] = p(r + pierLen); add('t6', n++, tx, ty, c, s);
      for (let i = 2; i >= 0; i--) { const d = d0 + (d1 - d0) * (i + 0.5) / 3, [x, y] = p(d); add('t6', n++, x + px * hw, y + py * hw, px, py); }
    };
    pier(-75); n = ring('t6', cx, cy, r, [-57.5], n); pier(-40);
    n = ring('t6', cx, cy, r, [-20, -7, 7, 20], n);
    pier(40); n = ring('t6', cx, cy, r, [57.5], n); pier(75);
  })();

  // Remote stands (R1–R16): two rows south-west of T6, nose north
  const REMOTE = [];
  for (let row = 0; row < 2; row++) for (let i = 0; i < 8; i++) {
    REMOTE.push({ num: 'R' + (row * 8 + i + 1), zone: 'remote', x: 48 + i * 24, y: row ? 641 : 603, nx: 0, ny: 1, remote: true });
  }

  // ── People mover (elevated; dips underground beneath the N–S runways) ──────
  const MOVER = {
    lines: [[[115, 350], [1195, 350]], [[T4.cx - T4.rc, MIRROR_Y - T4.armTop], [T4.cx - T4.rc, T4.armTop]]],
    tunnel: [560, 690],
    stations: [
      { name: 'T6', x: 115, y: 350 }, { name: 'T4/T5 Junction', x: T4.cx - T4.rc, y: 350 },
      { name: 'T5', x: T4.cx - T4.rc, y: MIRROR_Y - T4.armTop }, { name: 'T4', x: T4.cx - T4.rc, y: T4.armTop },
      { name: 'T1 Asia', x: 795, y: 350 }, { name: 'T1 Domestic', x: 995, y: 350 }, { name: 'T1 Main', x: 1195, y: 350 },
    ],
  };

  // ── Gate pools (who parks where) ──────────────────────────────────────────
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const POOLS = {
    'ANA|dom': range(1, 36), 'JAL|dom': range(37, 73),
    'ANA|asia': range(74, 99), 'JAL|asia': range(100, 111), 'skyteam|asia': range(112, 118), 'other|asia': range(119, 122),
    'ANA|na': range(130, 147), 'JAL|na': range(148, 157), 'skyteam|na': range(158, 162), 'other|na': range(163, 167),
    'ANA|long': range(168, 185), 'JAL|long': range(186, 195), 'skyteam|long': range(196, 200), 'other|long': range(201, 205),
    'lcc': range(206, 239),
  };

  // ── Zone info (shared by the ANA and JAL terminal pages) ──────────────────
  const ZONES = {
    t4: {
      name: 'T4 — North America', status: 'tight', short: 'T4',
      desc: 'Horseshoe-shaped gate terminal south of the people-mover line. Its open courtyard faces T5, with gates on the outer ring, both arms and inside the courtyard. Two piers reach east toward the north–south runways and one west toward T6. It handles all transpacific traffic, so the afternoon and evening North America banks land here.',
      gates: '130–167 · 38 contact gates', remote: 'R1–R8 (shared remote apron)', region: 'North America & Hawaii',
      peak: '≈38 departures — evening bank', capacity: 'Near capacity: the busiest bank of the day still fills almost every contact gate, but there is no longer any need to park North America flights remotely.',
      airlines: { 'Star Alliance': ['ANA', 'United Airlines', 'Air Canada'], 'Oneworld': ['JAL', 'American Airlines', 'Alaska Airlines'], 'SkyTeam': ['Delta Air Lines', 'Aeroméxico'], 'Independent': ['Hawaiian Airlines', 'WestJet'] },
      gateSplit: { 'Star Alliance': '130–147 · 18 gates', 'Oneworld': '148–157 · 10 gates', 'SkyTeam': '158–162 · 5 gates', 'Independent': '163–167 · 5 gates' },
    },
    t5: {
      name: 'T5 — Europe, Middle East & Oceania', status: 'ok', short: 'T5',
      desc: 'Mirror image of T4 north of the people-mover line, with its horseshoe opening south toward T4. It handles Europe, the Middle East, Africa and Oceania. Two piers reach east and one west, plus courtyard gates for overnight widebodies.',
      gates: '168–205 · 38 contact gates', remote: 'R9–R16 (shared remote apron)', region: 'Europe / Middle East / Africa / Oceania',
      peak: '≈23 departures — late-night bank', capacity: 'Comfortable: 38 contact gates against a peak of about 23 departures, leaving room for codeshare hubs (IST, FRA, DOH) to grow.',
      airlines: { 'Star Alliance': ['ANA', 'Lufthansa', 'Swiss', 'Austrian Airlines', 'LOT Polish Airlines', 'Turkish Airlines', 'Ethiopian Airlines', 'Air New Zealand'], 'Oneworld': ['JAL', 'British Airways', 'Iberia', 'Qantas', 'Finnair', 'Qatar Airways'], 'SkyTeam': ['Air France', 'KLM'], 'Independent': ['Emirates', 'Etihad Airways'] },
      gateSplit: { 'Star Alliance': '168–185 · 18 gates', 'Oneworld': '186–195 · 10 gates', 'SkyTeam': '196–200 · 5 gates', 'Independent': '201–205 · 5 gates' },
    },
    t6: {
      name: 'T6 — International Low-Cost', status: 'ok', short: 'T6',
      desc: 'The westernmost building: a semicircular glass hall with its flat landside edge facing west and the curved airside edge facing east. Four radial piers along the curve add gates without making the hall itself any bigger. It has its own check-in, security and customs, plus a people-mover station on the main line.',
      gates: '206–239 · 34 contact gates', remote: '—', region: 'International LCC (Asia / Pacific)',
      peak: '—', capacity: 'LCC-only zone, outside the ANA/JAL banks. Its 34 gates are sized for quick narrowbody turns.',
      airlines: ['Zip Air', 'Peach', 'Scoot', 'AirAsia X', 'Cebu Pacific', 'VietJet', 'Jetstar', 'HK Express', 'IndiGo', 'flydubai', 'Batik Air Malaysia', 'Jin Air', 'Jeju Air', "T'way Air"],
    },
    t1asia: {
      name: 'T1 Asia', status: 'tight', short: 'T1 Asia',
      desc: 'Long glass pier, about 2.4 km, at the west tip of the T1 complex. It is the full-service Asia gate pool shared by ANA, JAL and other full-service Asian carriers, and is linked to T1 Domestic and the T4/T5/T6 complex by people mover.',
      gates: '74–122 · 49 gates', remote: '—', region: 'East & Southeast Asia, South Asia',
      peak: '35 departures — morning bank', capacity: 'Getting tight: ANA and JAL both run their Asia banks from this one 49-gate pool.',
      airlines: { 'Star Alliance': ['ANA', 'Air China', 'Singapore Airlines', 'EVA Air', 'Thai Airways', 'Air India'], 'Oneworld': ['JAL', 'Cathay Pacific', 'Malaysia Airlines'], 'SkyTeam': ['China Eastern', 'China Southern', 'Korean Air', 'Vietnam Airlines', 'Garuda Indonesia'], 'Independent': ['China Airlines', 'Philippine Airlines'] },
      gateSplit: { 'Star Alliance': '74–99 · 26 gates', 'Oneworld': '100–111 · 12 gates', 'SkyTeam': '112–118 · 7 gates', 'Independent': '119–122 · 4 gates' },
    },
    anadomestic: {
      name: 'ANA Domestic', status: 'ok', short: 'ANA Domestic',
      desc: 'ANA\'s dedicated domestic pier on the north side of the T1 connecting spine, mirrored by JAL\'s to the south.',
      gates: '1–36 · 36 gates', remote: '—', region: 'Domestic Japan', peak: '17 departures — morning bank', capacity: 'Comfortable.', airlines: ['ANA'],
    },
    jaldomestic: {
      name: 'JAL Domestic', status: 'ok', short: 'JAL Domestic',
      desc: 'JAL\'s dedicated domestic pier on the south side of the T1 connecting spine. It mirrors ANA Domestic and shares T1\'s landside hall.',
      gates: '37–73 · 37 gates', remote: '—', region: 'Domestic Japan', peak: 'Morning bank', capacity: 'Comfortable.', airlines: ['JAL'],
    },
    t1main: {
      name: 'T1 Main Concourse', status: 'ok', short: 'T1 Main',
      desc: 'The easternmost building and the central check-in and arrivals hall, linked to every pier by the connecting spine. It has the tallest roof of the complex.',
      gates: '— (landside hall)', remote: '—', region: 'Central hub', peak: '—', capacity: 'Not a gate-constrained zone.', airlines: ['—'],
    },
  };

  // ── Parking rules ─────────────────────────────────────────────────────────
  // Neighbouring corner gates whose 777-sized aircraft would overlap can't both be used at
  // once; end-cap gates facing a runway 40 m away are towing/maintenance positions only.
  const GATE_CONFLICTS = {};
  (function () {
    const Lf = 19, S = 18;
    const fp = g => ({ cx: g.x + g.nx * (3 + Lf / 2), cy: g.y + g.ny * (3 + Lf / 2), ux: g.nx, uy: g.ny });
    const pts = f => { const P = []; for (let a = -Lf / 2; a <= Lf / 2; a++) P.push([f.cx + f.ux * a, f.cy + f.uy * a]);
      for (let b = -S / 2; b <= S / 2; b++) P.push([f.cx + f.ux - f.uy * b, f.cy + f.uy + f.ux * b]); return P; };
    const inside = (f, [x, y]) => { const dx = x - f.cx, dy = y - f.cy, a = dx * f.ux + dy * f.uy, b = -dx * f.uy + dy * f.ux;
      return Math.abs(a) <= Lf / 2 && (Math.abs(b) <= 0.8 || (Math.abs(a - 1) <= 2.5 && Math.abs(b) <= S / 2)); };
    const all = [...GATES, ...REMOTE].map(g => ({ g, f: fp(g) }));
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const A = all[i], B = all[j];
      if (Math.hypot(A.f.cx - B.f.cx, A.f.cy - B.f.cy) > Lf + S) continue;
      if (pts(A.f).some(p => inside(B.f, p)) || pts(B.f).some(p => inside(A.f, p))) {
        (GATE_CONFLICTS[A.g.num] = GATE_CONFLICTS[A.g.num] || []).push(B.g.num);
        (GATE_CONFLICTS[B.g.num] = GATE_CONFLICTS[B.g.num] || []).push(A.g.num);
      }
    }
  })();
  const RESTRICTED = new Set([61, 62, 63, 109, 110]);
  GATES.forEach(g => { if (RESTRICTED.has(g.num)) g.restricted = true; });

  return { M_PER_UNIT, GATE_CONFLICTS, RUNWAYS, TAXIWAYS, APRONS, BUILDINGS, GATES, REMOTE, MOVER, POOLS, ZONES, T4, T6, MIRROR_Y };
})();
if (typeof module !== 'undefined') module.exports = AIRPORT_LAYOUT;
