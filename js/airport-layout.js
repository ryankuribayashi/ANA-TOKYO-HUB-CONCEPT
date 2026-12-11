// Tokyo Mega Hub — airport layout (single source of truth for the terminal maps).
//
// Plan coordinates: x grows east, y grows south, 1 unit ≈ 4 m. The 3D viewer
// (js/terminal3d.js) builds everything from this file, on both the ANA (terminal.html)
// and JAL (jal-terminal.html) sites.
//
// West → east:
//   T6 — semicircular hall, four radial piers · international LCCs
//   T4 (south) / T5 (north) — mirrored horseshoes facing each other across the mover line
//   N–S runway pair 16R/34L + 16L/34R with dual parallel taxiways each side
//   T3 — Asia satellite: long concourse + two mirrored curved piers reaching toward the runways
//   Domestic building — one H-shaped hall split in half: T2 (ANA, north) and T1 (JAL, south)
//   (the check-in hall at the east end is split too: north half T2, south half T1)
// E–W runway pairs sit beyond the ends of the N–S runways (no runway crossings).
// The people mover runs underground the whole way (beneath aprons and runways).
const AIRPORT_LAYOUT = (function () {
  const M_PER_UNIT = 4;
  const MIRROR_Y = 700;            // north half = south half reflected across y = 350
  const CENTER = [830, 425];       // world origin for the 3D scene
  const rad = d => d * Math.PI / 180;
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

  // ── Runways (60 m wide = 15 units; length in units × 4 m) ─────────────────
  const RUNWAYS = [
    { id: '16R/34L', x1: 755, y1: 788, x2: 755, y2: -88, len: '3,500 m' },
    { id: '16L/34R', x1: 855, y1: 850, x2: 855, y2: -150, len: '4,000 m' },
    { id: '09L/27R', x1: 1305, y1: 960, x2: 305, y2: 960, len: '4,000 m' },
    { id: '09R/27L', x1: 1305, y1: 1050, x2: 305, y2: 1050, len: '4,000 m' },
    { id: '09N/27N', x1: 1242, y1: -355, x2: 367, y2: -355, len: '3,500 m' },   // runway 5 (north), open for take-offs and landings
  ];
  // taxiways (23 m = 6 units): apron-edge parallels, the N–S runway strip, crossings, runway parallels
  const TAXIWAYS = [
    [[40, 720], [1625, 720]], [[40, 750], [1625, 750]],            // south apron edge (dual)
    [[30, -20], [1640, -20]], [[30, -50], [1640, -50]],            // north apron edge (dual)
    ...[660, 690, 920, 950].map(x => [[x, -300], [x, 1110]]),      // N–S strip: 2 parallels each side of the runway pair
    [[805, -200], [805, 1110]],                                    //   … and the centre taxiway between the runways
    ...[130, 350, 570].map(y => [[635, y], [970, y]]),             // midfield crossings
    [[150, 900], [1460, 900]], [[150, 1110], [1460, 1110]],        // 09L / 09R parallels
    [[30, -300], [1640, -300]],                                    // 09N parallel (north of the cargo area + hangars)
    ...[380, 620, 805, 1000, 1230].map(x => [[x, -300], [x, -355]]),   // 09N entry / exit links (ends + rapid exits)
    [[150, 750], [150, 1110]], [[1460, 750], [1460, 1110]], [[420, 750], [420, 900]], [[1190, 750], [1190, 900]],
    [[30, -50], [30, -300]], [[1295, -50], [1295, -300]], [[1640, -50], [1640, -300]],   // north links (cargo west · between the hangars · east)
    [[320, 900], [320, 1110]], [[1290, 900], [1290, 1110]],        // 09L / 09R end links (line-up at the thresholds)
  ];
  // apron taxilanes (painted yellow guidance lines on the apron, no separate pavement)
  const TAXILANES = [
    [[260, -5], [260, 705]],                 // between T6 and T4/T5
    [[290, 350], [635, 350]],                // between the T4 and T5 arm tips
    [[445, 140], [445, 560]],                // down through both horseshoe courtyards
    [[635, -5], [635, 705]],                 // west apron edge
    [[970, -5], [970, 705]],                 // east apron edge (T3 pier tips)
    [[1255, -5], [1255, 705]],               // T3 ↔ T1/T2 taxilane (under the people-mover tunnel)
    [[1470, -5], [1470, 292]], [[1470, 408], [1470, 705]],   // domestic courtyards
    [[975, 350], [1080, 350]],               // T3 west pocket
    [[540, 570], [635, 570]], [[540, 130], [635, 130]],       // T4 / T5 pocket between the east piers
    [[300, 672], [635, 672]], [[300, 28], [635, 28]],         // south of T4 / north of T5
    [[590, 360], [590, 520]], [[590, 180], [590, 340]],       // east of the horseshoe arms
    [[200, 350], [290, 350]],                                 // T6 centre lane
    [[40, 705], [1625, 705]], [[40, -5], [1625, -5]],         // apron service roads / stand fronts
  ];
  // apron (asphalt) areas — everything else is grass
  const APRONS = [
    { x1: 40, y1: -5, x2: 635, y2: 705 },
    { x1: 970, y1: -5, x2: 1625, y2: 705 },
  ];
  const LANDSIDE = {
    roads: [], parking: [],
    // West landside (beside T6): an elevated expressway loop (anticlockwise on the map) — in from the west along the
    // south side, north alongside T6, west along the top, back south and round; the outbound carriageway leaves
    // the west side. Inside: a packed block of car parks, hotels, station, bus terminal and services.
    loop: { x1: -400, x2: -95, y1: 140, y2: 560, r: 85 },
    deckH: 7.0, walkH: 4.5,                          // 3F (expressway + departures) height · skywalk floor height (over the 2F rail station)
    expressIn: { y: 612, fromX: -1500 }, expressOut: { y: 585, fromX: -1500 },
    kerb: { x: 18, pickX: 2, y1: 215, y2: 485, t6x: 49, r: 75 },   // departures (3F) + arrivals (1F) road centreline, pickup lane, T6 face, branch curve radius
    // express rail: double track (centres ±sep), 2F viaduct height h; west ground section along y, up between riseFromX/riseToX,
    // round the loop's SE corner (r1) north through the T6 station, down, right turn (r2) into the tunnel at portalW,
    // under the airfield, up east of the domestic hall, right turn (east.r) south into the terminus, tail track + sidings
    rail: { fromX: -1500, y: 645, riseFromX: -760, riseToX: -560, r1: 80, x: -40, sep: 4, gauge: 0.72, h: 2.6,
      stationY: [255, 445], dropFromY: 175, dropToY: 100, r2: 60, portalW: [20, 30], sets: 3, sidings: 6,
      east: { x: 1702, r: 50, portalX: 1651, upY: 175, stationY: [240, 460], dropFromY: 520, dropToY: 600, sidingY: 600, tailY: 740 } },
    streets: [[[-183, 140], [-183, 560]], [[-280, 140], [-280, 560]]],
    garages: [
      { x: -140, y: 266, w: 56, d: 68, floors: 6, bridge: [[-95, 266], [-112, 266]] },
      { x: -140, y: 434, w: 56, d: 68, floors: 7, bridge: [[-95, 434], [-112, 434]] },
      { x: -230, y: 438, w: 64, d: 76, floors: 5 },
    ],
    hotels: [
      { x: -230, y: 190, w: 64, d: 44, floors: 20, tint: '#7fa6c9' },
      { x: -230, y: 350, w: 64, d: 64, floors: 26, tint: '#b8a07a' },
      { x: -230, y: 512, w: 64, d: 44, floors: 16, tint: '#c9d3dc' },
    ],
    blocks: [
      { kind: 'station', x: -230, y: 266, w: 64, d: 58, h: 4.2 },                // ground transport centre
      { kind: 'office', x: -335, y: 262, w: 74, d: 56, h: 6.5 },                 // airport offices
      { kind: 'rental', x: -335, y: 330, w: 74, d: 30, h: 3.4, lot: { x: -335, y: 400, w: 74, d: 96 } },   // rental cars + lot
    ],
    bus: { x: -140, y: 350, w: 56, d: 84 },
    taxi: { x: -155, y: 512, w: 40, d: 34 },
    fuel: { x: -158, y: 192, w: 22, d: 14 },
    walks: [
      [[-335, 266], [48, 266]], [[-335, 350], [48, 350]], [[-335, 434], [48, 434]],   // east–west skywalks over the rail station into T6
      [[-183, 190], [-183, 512]], [[-280, 266], [-280, 434]],                         // north–south spines
    ],
    // the expressway's third way: slides right off the inbound at its first curve, on east, down to the ground,
    // into a tunnel beside the grass fields south of T4 (y yE eastbound / yW westbound), under the airfield, up east of the hall
    tunnelRoad: { from: -720, slideFrom: -700, slideTo: -480, y: 700, downX: -140, portalW: 30, portalE: 1660, yE: 820, yW: 850, yWest: 735,
      flyFrom: -800, gapTo: -960, gapY: 598, mergeFrom: -1150, mergeTo: -1260, flyH: 12.5 },   // westbound return: flyover → merges into the outbound
    // East landside beside the domestic hall: loop1 (elevated, customers) and loop2 (ground level, offices + airline HQs)
    east: {
      loop1: { x1: 1755, x2: 2045, y1: 10, y2: 720, r: 90 },
      loop2: { x1: 1755, x2: 2150, y1: -136, y2: -6, r: 60 },
      kerb: { x: 1641, pickX: 1657, y1: 200, y2: 500, face: 1611, sS: 100, sN: 70 },
      streets: [[[1845, 10], [1845, 720]], [[1943, 10], [1943, 720]], [[1755, 266], [2045, 266]], [[1755, 412], [2045, 412]]],
      garages: [
        { x: 1800, y: 210, w: 70, d: 80, floors: 7, signX: -1, bridge: [[1755, 210], [1765, 210]] },
        { x: 1800, y: 464, w: 70, d: 80, floors: 6, signX: -1, bridge: [[1755, 464], [1765, 464]] },
        { x: 1990, y: 340, w: 80, d: 96, floors: 5 },
      ],
      hotels: [
        { x: 1893, y: 210, w: 76, d: 60, floors: 22, tint: '#8fb3cf' },
        { x: 1893, y: 340, w: 70, d: 70, floors: 28, tint: '#c4ab84' },
        { x: 1990, y: 212, w: 80, d: 56, floors: 18, tint: '#d3dbe2' },
      ],
      blocks: [
        { kind: 'mall', x: 1893, y: 464, w: 80, d: 76, h: 5, face: -1 },
        { kind: 'rental', x: 1990, y: 445, w: 80, d: 24, h: 3.4, face: -1, lot: { x: 1990, y: 490, w: 80, d: 50 } },
      ],
      bus: { x: 1800, y: 340, w: 56, d: 110 },
      taxi: { x: 1800, y: 540, w: 56, d: 30 },
      fuel: { x: 1990, y: 560, w: 22, d: 14 },
      parks: [{ x1: 1765, x2: 2035, y1: 20, y2: 165 }, { x1: 1765, x2: 2035, y1: 580, y2: 710 }],
      walks: [
        [[1990, 238], [1612, 238]], [[1990, 340], [1612, 340]], [[1990, 448], [1612, 448]],   // skywalks over the rail station into the hall
        [[1845, 210], [1845, 464]], [[1943, 210], [1943, 464]],
      ],
      ramp: true,                                     // office loop (east side, by ANA HQ) → up onto the big loop's east side
      // office loop: JAL HQ (west) and ANA HQ (east) kept apart, offices between, and a few just outside the loops
      hq: [{ airline: 'JAL', x: 1830, y: -71, w: 60, d: 40, floors: 26 }, { airline: 'ANA', x: 2075, y: -71, w: 60, d: 40, floors: 26 }],
      offices: [
        { x: 1932, y: -71, w: 36, d: 70, floors: 12, tint: '#b7c3cf' }, { x: 1978, y: -71, w: 36, d: 70, floors: 16, tint: '#9fb0c2' },
        { x: 1872, y: -205, w: 66, d: 44, floors: 10 }, { x: 1975, y: -205, w: 80, d: 40, floors: 8, tint: '#c2ccd6' }, { x: 2080, y: -200, w: 70, d: 44, floors: 12 },
        { x: 2110, y: 250, w: 60, d: 80, floors: 9 }, { x: 2110, y: 470, w: 60, d: 80, floors: 7, tint: '#c2ccd6' },
      ],
    },
    // cargo / hangar service road: feeder north from the T6 loop's ground road (x feederX) to the truck yard, then east along y
    // behind the cargo terminal and the hangars, under the taxiway links (under: [x from, x to]), into the office loop
    service: {
      feederX: -240, y: -286,
      yard: { x1: -330, x2: -80, y1: -300, y2: -210 },
      forwarders: [{ x: -305, y: -275, w: 44, d: 44, h: 4.5 }, { x: -305, y: -228, w: 44, d: 30, h: 4 }],
      east: [[1700, -286], [1740, -280], [1770, -240], [1790, -180], [1810, -150], [1840, -138]],
      under: [[8, 52], [632, 978], [1273, 1317], [1618, 1662]],
      staffLots: [{ x1: 1000, x2: 1260, y: -272 }, { x1: 1335, x2: 1600, y: -272 }],
      fuelFarm: { x1: -430, x2: -120, y1: -445, y2: -325 },
      deice: [{ x1: 694, x2: 916, y1: -294, y2: -212, bays: 3 }, { x1: 1382, x2: 1456, y1: 906, y2: 1104, bays: 3 }, { x1: 154, x2: 240, y1: 906, y2: 1104, bays: 3 }],   // pads touch the taxiways beside them
    },
    // support facilities (satellite fire stations, flight kitchen, baggage centre, ground-equipment depots, run-up pen,
    // government offices + utilities north of the office loop, staff car parks + staff bus stops)
    support: {
      fire: [
        { x: -25, y: -252, face: 'e', apron: 38, covers: 'runway 5 (west end), the cargo terminal and the truck yard' },
        { x: 1680, y: -240, face: 'w', apron: 23, covers: 'runway 5 (east end), the hangars and the run-up pen' },
        { x: 1485, y: 872, face: 'w', apron: 13, covers: 'runways 09L / 09R (east ends) and the T3 / T1 south aprons' },
      ],
      eastRoad: [[1641, 525], [1641, 772], [1631, 782], [1475, 782]],
      kitchen: { x: 1540, y: 812, w: 62, d: 32 },
      baggage: { x: 1608, y: 818, w: 40, d: 46 },
      depots: [{ x: 85, y: 800, w: 70, d: 34, sx: 85, sy: 770, sw: 66, sd: 12 }, { x: 1548, y: 868, w: 72, d: 30, sx: 1607, sy: 868, sw: 34, sd: 24 }],
      runup: { x: 1470, y: -385, w: 70, d: 56, stubTo: -305 },
      northRoad: [[[1920, -136], [1920, -330]], [[1815, -330], [2265, -330]]],
      gov: [
        { name: 'Airport police', x: 1850, y: -268, w: 64, d: 36, floors: 6, tint: '#c9d1d9', rows: ['Police station for the airport, its roads and rail stations'] },
        { name: 'Customs', x: 2000, y: -268, w: 64, d: 36, floors: 7, tint: '#b9c6d2', rows: ['Customs offices and the cargo inspection unit'] },
        { name: 'Immigration & quarantine', x: 2120, y: -268, w: 60, d: 36, floors: 5, tint: '#d3d9df', rows: ['Immigration, animal / plant quarantine and the health office'] },
      ],
      utilities: { power: { x: 1880, y: -395, w: 90, d: 66 }, substation: { x: 2000, y: -392, w: 70, d: 60 }, water: { x: 2120, y: -392, w: 80, d: 60 }, waste: { x: 2232, y: -392, w: 56, d: 50 } },
      staffLots: [{ x: -300, y: -40, w: 100, d: 110 }, { x: -180, y: -40, w: 90, d: 110 }, { x: 2235, y: -268, w: 70, d: 36 }],
      // access roads to the buildings that sit off the main roads (all join a public road)
      drives: [
        [[1850, -286], [1850, -330]], [[2000, -286], [2000, -330]], [[2120, -286], [2120, -330]], [[2235, -286], [2235, -330]],     // government offices + staff lot
        [[1880, -362], [1880, -330]], [[1975, -362], [1975, -330]], [[2092, -384], [2092, -330]], [[2232, -367], [2232, -330]],     // power, substation, water, waste
        [[1540, 796], [1540, 782]], [[1608, 795], [1608, 782]],                                                                    // flight kitchen, baggage centre
        [[1512, 868], [1504, 868], [1504, 782]], [[1496, 880], [1504, 880]],                                                       // east GSE depot, fire station 3
        [[-25, -272], [-25, -286]], [[1680, -260], [1680, -286]],                                                                   // fire stations 1 + 2
      ],
      busStops: [[-232, -40], [-60, -277], [1280, -277], [1651, 640], [60, 828], [1928, -300], [1715, -276]],
    },
    // air traffic control: moved into the two grass fields south of T4 (between the 150 / 420 / 660 taxiway links,
    // the south apron-edge taxiway and the 09L parallel). Main compound (tower, fire & rescue, radar, met) in the east
    // field, support compound (power, workshop, antennas) + staff car park in the west field. One-lane access road off
    // the expressway's third way, through the median between its two carriageways, under the 150 and 420 taxiways.
    tower: [565, 812],
    atc: { main: { x1: 452, x2: 650, y1: 763, y2: 888 }, support: { x1: 162, x2: 408, y1: 763, y2: 822 }, roadY: 835, lot: { x: 290, y: 868, w: 100, d: 30 } },          // air traffic control tower, midfield north between the cargo area and the hangars
  };

  // ── Buildings ─────────────────────────────────────────────────────────────
  // ribbon = a centreline (polyline, arcs sampled) with a width; roof is a Kansai-style
  // curved wing over glass walls. halfdisc = T6's semicircular hall.
  const arc = (cx, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => {
    const a = rad(a0 + (a1 - a0) * i / n); return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  const mirrorPts = pts => pts.map(([x, y]) => [x, MIRROR_Y - y]);

  // T4 geometry (south). Horseshoe centreline: west arm down, bottom semicircle, east arm up.
  const T4 = { cx: 445, cy: 530, rc: 80, w: 22, armTop: 425 };
  T4.ro = T4.rc + T4.w / 2; T4.ri = T4.rc - T4.w / 2;
  const t4Shoe = [[T4.cx - T4.rc, T4.armTop], ...arc(T4.cx, T4.cy, T4.rc, 180, 0, 36), [T4.cx + T4.rc, T4.armTop]];
  // piers: angle on the ring (0 = east, 90 = south), heading, tip x
  const T4_PIERS = [
    { key: 'east1', ang: 0, dir: 1, tipX: T4.cx + 160 },
    { key: 'east2', ang: 85, dir: 1, tipX: T4.cx + 160 },
    { key: 'west',  ang: 135, dir: -1, tipX: T4.cx - 140 },
  ];
  T4_PIERS.forEach(p => {
    p.y = T4.cy + T4.rc * Math.sin(rad(p.ang));
    p.rootX = T4.cx + T4.rc * Math.cos(rad(p.ang));
    p.outX = T4.cx + p.dir * Math.sqrt(T4.ro * T4.ro - (p.y - T4.cy) ** 2);   // where the pier leaves the outer wall
  });

  // T6 (west) — semicircle centred on the mover line, radius 140, four radial piers
  const T6 = { cx: 50, cy: 350, r: 140, pierLen: 80, pierW: 16, pierAngles: [-75, -40, 40, 75] };

  // T3 (Asia satellite) — main concourse + two curved piers, mirrored across y = 350.
  // Each pier leaves the west face halfway along its half of the concourse and sweeps
  // 45° toward the runways, bending away from the centre.
  const T3 = { x0: 1110, x1: 1180, y0: 60, y1: 660, pierR: 160, pierW: 18, rootY: 505, sweep: 45 };
  T3.cx = (T3.x0 + T3.x1) / 2;
  T3.C = [T3.x0, T3.rootY + T3.pierR];            // south pier's centre of curvature
  const t3PierS = [[T3.x0 + 20, T3.rootY], ...arc(T3.C[0], T3.C[1], T3.pierR, -90, -90 - T3.sweep, 18)];

  // Domestic building (T1 JAL south · T2 ANA north) incl. its check-in hall
  const DOM = { x0: 1330, x1: 1400, hallX: 1575 };

  const BUILDINGS = [
    { zone: 't3', kind: 'ribbon', pts: [[T3.cx, T3.y0], [T3.cx, T3.y1]], w: T3.x1 - T3.x0, h: 4.2, crest: 3.2, label: 'T3', labelAt: [T3.cx, 350] },
    { zone: 't3', kind: 'ribbon', pts: t3PierS, w: T3.pierW, h: 3.4, crest: 1.8, pier: true },
    { zone: 't3', kind: 'ribbon', pts: mirrorPts(t3PierS), w: T3.pierW, h: 3.4, crest: 1.8, pier: true },
    { zone: 't2', kind: 'ribbon', pts: [[1365, 60], [1365, 310]], w: 70, h: 3.8, crest: 2.6, label: 'T2 · ANA' },
    { zone: 't1', kind: 'ribbon', pts: [[1365, 390], [1365, 660]], w: 70, h: 3.8, crest: 2.6, label: 'T1 · JAL' },
    // the connecting concourse and the landside hall are split down the middle: north half T2, south half T1
    { zone: 't2', kind: 'ribbon', pts: [[DOM.x0, 330], [DOM.hallX - 35, 330]], w: 40, h: 4.6, crest: 1.6, noTaper: true },
    { zone: 't1', kind: 'ribbon', pts: [[DOM.x0, 370], [DOM.hallX - 35, 370]], w: 40, h: 4.6, crest: 1.6, noTaper: true },
    { zone: 't2', kind: 'ribbon', pts: [[DOM.hallX, 150], [DOM.hallX, 350]], w: 70, h: 6.0, crest: 4.4, noTaper: true, landside: true },
    { zone: 't1', kind: 'ribbon', pts: [[DOM.hallX, 350], [DOM.hallX, 550]], w: 70, h: 6.0, crest: 4.4, noTaper: true, landside: true },
    // T4 — horseshoe + piers
    { zone: 't4', kind: 'ribbon', pts: t4Shoe, w: T4.w, h: 4.4, crest: 3.0, label: 'T4', labelAt: [T4.cx, T4.cy + T4.rc] },
    ...T4_PIERS.map(p => ({ zone: 't4', kind: 'ribbon', pts: [[p.rootX, p.y], [p.tipX, p.y]], w: 11, h: 3.0, crest: 1.4, pier: true })),
    // T5 — mirror of T4
    { zone: 't5', kind: 'ribbon', pts: mirrorPts(t4Shoe), w: T4.w, h: 4.4, crest: 3.0, label: 'T5', labelAt: [T4.cx, MIRROR_Y - T4.cy - T4.rc] },
    ...T4_PIERS.map(p => ({ zone: 't5', kind: 'ribbon', pts: mirrorPts([[p.rootX, p.y], [p.tipX, p.y]]), w: 11, h: 3.0, crest: 1.4, pier: true })),
    // Cargo terminal (north of T5) and the ANA / JAL maintenance hangars (north of T3 / T2)
    { zone: 'cargo', kind: 'box', x1: 70, y1: -272, x2: 620, y2: -236, h: 6, label: 'Cargo Terminal', sign: 'CARGO TERMINAL' },
    { zone: 'hgjal', kind: 'hangar', x1: 990, y1: -264, x2: 1270, y2: -208, h: 10, label: 'JAL Hangar', airline: 'JAL' },
    { zone: 'hgana', kind: 'hangar', x1: 1325, y1: -264, x2: 1610, y2: -208, h: 10, label: 'ANA Hangar', airline: 'ANA' },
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
  const line = (zone, x1, y1, x2, y2, count, start, nx, ny) => {
    for (let i = 0; i < count; i++) { const t = (i + 0.5) / count; add(zone, start + i, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, nx, ny); }
    return start + count;
  };
  const ring = (zone, cx, cy, r, angles, start, inward) => {
    angles.forEach((a, i) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); add(zone, start + i, cx + r * c, cy + r * s, inward ? -c : c, inward ? -s : s); });
    return start + angles.length;
  };

  // T1 (JAL, south half) — gates 1–37
  line('t1', 1606, 550, 1544, 550, 3, 1, 0, 1);     // check-in hall south cap
  line('t1', 1540, 540, 1540, 395, 6, 4, -1, 0);    // check-in hall west face
  line('t1', 1535, 390, 1405, 390, 4, 10, 0, 1);    // spine south face
  line('t1', 1330, 390, 1330, 660, 11, 14, -1, 0);  // west face
  line('t1', 1400, 660, 1330, 660, 3, 25, 0, 1);    // south cap
  line('t1', 1400, 660, 1400, 390, 10, 28, 1, 0);   // east face
  // T2 (ANA, north half) — gates 38–73
  line('t2', 1606, 150, 1544, 150, 3, 38, 0, -1);
  line('t2', 1540, 160, 1540, 305, 6, 41, -1, 0);
  line('t2', 1535, 310, 1405, 310, 4, 47, 0, -1);
  line('t2', 1330, 310, 1330, 60, 10, 51, -1, 0);
  line('t2', 1400, 60, 1330, 60, 3, 61, 0, -1);
  line('t2', 1400, 60, 1400, 310, 10, 64, 1, 0);

  // T3 — 56 gates (74–129): north half 74–101 (ANA's home side), south half 102–129 (JAL's).
  // The old connector's wall on the east face is now gates, leaving only the gap above the people mover.
  (function () {
    const { x0, x1, y0, y1, pierR, pierW, sweep } = T3, hw = pierW / 2;
    let n = 74;
    // gates along one curved pier: side = +1 convex (away from the centre of curvature), -1 concave
    const pierSide = (C, side, angs, flip) => angs.forEach(t => {
      const c = Math.cos(rad(t)), s = Math.sin(rad(t)), r = pierR + side * hw;
      let x = C[0] + r * c, y = C[1] + r * s, nx = side * c, ny = side * s;
      if (flip) { y = MIRROR_Y - y; ny = -ny; }
      add('t3', n++, x, y, nx, ny);
    });
    const tip = (C, flip) => {
      const t = rad(-90 - sweep); let x = C[0] + pierR * Math.cos(t), y = C[1] + pierR * Math.sin(t), nx = Math.sin(t), ny = -Math.cos(t);
      if (flip) { y = MIRROR_Y - y; ny = -ny; }
      add('t3', n++, x, y, nx, ny);
    };
    const span = (a, b, k) => Array.from({ length: k }, (_, i) => a + (b - a) * (i + 0.5) / k);
    const CONVEX = span(-98, -133, 6), CONCAVE = span(-103, -131, 3);
    // north half (ANA home side, 74–101): west face middle → north pier → west face north → north cap → east face north
    n = line('t3', x0, 350, x0, 222, 4, n, -1, 0);
    pierSide(T3.C, 1, CONVEX, true); tip(T3.C, true); pierSide(T3.C, -1, [...CONCAVE].reverse(), true);
    n = line('t3', x0, 172, x0, y0 + 5, 4, n, -1, 0);
    n = line('t3', x0, y0, x1, y0, 2, n, 0, -1);
    n = line('t3', x1, 65, x1, 328, 8, n, 1, 0);
    // south half (JAL home side, 102–129): east face south → south cap → west face south → south pier → west face middle
    n = line('t3', x1, 372, x1, 655, 9, n, 1, 0);
    n = line('t3', x1, y1, x0, y1, 2, n, 0, 1);
    n = line('t3', x0, 655, x0, 562, 3, n, -1, 0);
    pierSide(T3.C, -1, CONCAVE, false); tip(T3.C, false); pierSide(T3.C, 1, [...CONVEX].reverse(), false);
    n = line('t3', x0, 478, x0, 350, 4, n, -1, 0);
  })();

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
    n = line(zone, cx + 51, e2.y + hw, e2.tipX, e2.y + hw, 4, n, 0, 1);         // east pier 2, south side
    add(zone, n++, e2.tipX, e2.y, 1, 0);                                    //   tip
    n = line(zone, e2.tipX, e2.y - hw, cx + 81, e2.y - hw, 3, n, 0, -1);        //   north side (into the pocket)
    n = line(zone, cx + 91, e1.y + hw, e1.tipX, e1.y + hw, 3, n, 0, 1);         // east pier 1, south side (into the pocket)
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
    n = ring('t6', cx, cy, r, [-22, -10, 10, 22], n);   // clear of the mover line at 0°
    pier(40); n = ring('t6', cx, cy, r, [57.5], n); pier(75);
  })();

  // Cargo terminal — freighter stands along the building's south face (301–319, nose-in, no jet bridges)
  const CARGO_X = [];
  for (let x = 90; x <= 600; x += 26) if (Math.abs(x - 340) > 16) CARGO_X.push(x);
  CARGO_X.forEach((x, i) => { add('cargo', 301 + i, x, -236, 0, 1); GATES[GATES.length - 1].noBridge = true; });

  // Remote stands. West (R1–…): beside T6 plus a remote apron south of T4 — serves T4, T5, T6.
  // East (…): a remote apron south of T3 and T1/T2 — serves T3 and domestic. Towed aircraft
  // waiting between flights and any overflow park on the apron nearest their terminal.
  const REMOTE = [];
  let rn = 1;
  const stand = (area, x, y, ny) => REMOTE.push({ num: 'R' + rn++, zone: 'remote', area, x, y, nx: 0, ny, remote: true });
  for (let row = 0; row < 2; row++) for (let i = 1; i < 8; i++) stand('t56', 48 + i * 24, row ? 653 : 615, 1);   // beside T6 — shared by T5 + T6 (outermost pair removed)
  // T3: a common-use row between the two curved piers, noses toward the satellite, entered from the apron-edge lane
  for (let y = 250; y <= 450; y += 25) if (Math.abs(y - 350) > 15) stand('satellite', 1040, y, 0); // n set below
  REMOTE.filter(r => r.area === 'satellite').forEach(r => { r.nx = -1; r.ny = 0; });
  // T3: outside the curved piers — north of the north pier (ANA side), south of the south pier (JAL side).
  // Two rows each, noses toward a shared lane / the apron-edge lane.
  for (let x = 990; x <= 1086; x += 24) { stand('t3n', x, 0, 1); stand('t3s', x, 700, -1); }
  for (let x = 990; x <= 1062; x += 24) { stand('t3n', x, 80, -1); stand('t3s', x, 620, 1); }
  // T1 / T2: the empty concrete north and south of the check-in hall — two rows tail-to-tail each side
  [[8, 1], [88, -1]].forEach(([y, ny]) => { for (let x = 1495; x <= 1615; x += 24) stand('dom', x, y, ny); });
  [[692, -1], [612, 1]].forEach(([y, ny]) => { for (let x = 1495; x <= 1615; x += 24) stand('dom', x, y, ny); });
  // Cargo apron: one row of remote freighter stands facing the terminal
  [[-159, 1]].forEach(([y, ny]) => CARGO_X.forEach(x => stand('cargo', x, y, ny)));
  // Hangar aprons: one row of parked ANA / JAL (and group) aircraft facing each hangar
  const HG_X = { hgjal: [], hgana: [] };
  for (let x = 1000; x <= 1262; x += 26) HG_X.hgjal.push(x);
  for (let x = 1335; x <= 1600; x += 26) HG_X.hgana.push(x);
  Object.entries(HG_X).forEach(([area, xs]) => [[-159, 1]].forEach(([y, ny]) => xs.forEach(x => stand(area, x, y, ny))));
  // hangar bays: aircraft in for maintenance sit nose-in through the open doors, tail out on the apron
  [['bayjal', 990, 1270], ['bayana', 1325, 1610]].forEach(([area, x1, x2]) => {
    const bays = 6, bw = (x2 - x1) / bays;
    for (let i = 0; i < bays; i++) stand(area, x1 + bw * (i + 0.5), -222, 1);
  });
  // aprons run straight down to the north apron-edge taxiways (no grass strip between them and the terminals' aprons)
  APRONS.push({ x1: 40, y1: -279, x2: 650, y2: -56 }, { x1: 962, y1: -269, x2: 1290, y2: -56 }, { x1: 1300, y1: -269, x2: 1632, y2: -56 });
  TAXILANES.push(
    [[50, -204], [640, -204]], [[50, -74], [640, -74]],                                      // cargo: in front of the building gates · in front of the stand row
    [[50, -274], [50, -50]], [[640, -274], [640, -50]], [[340, -219], [340, -50]],            // cargo cross lanes, down onto the north apron-edge taxiway
    [[970, -189], [1295, -189]], [[970, -74], [1295, -74]],                                   // JAL hangar lanes (join the taxiway between the hangars)
    [[1295, -189], [1625, -189]], [[1295, -74], [1625, -74]],                                 // ANA hangar lanes
    [[970, -204], [970, -50]], [[1625, -204], [1625, -50]]);                                  // hangar side lanes, down onto the north apron-edge taxiway
  const apronRows = (area, x0, x1, skip) => {
    for (let x = x0; x <= x1; x += 25) {
      if (skip.some(k => Math.abs(x - k) < 18)) continue;
      stand(area, x, 772, 1); stand(area, x, 853, -1);     // two rows tail-to-tail with a service road between
    }
  };
  apronRows('east', 990, 1435, [1190]);          // (the remote apron south of T4 was removed)
  APRONS.push({ x1: 975, y1: 755, x2: 1450, y2: 878 });
  TAXILANES.push([[975, 812], [1450, 812]],
    [[1062, 215], [1062, 485]],                          // T3 pocket: pushback lane in front of the west-face gates
    [[975, 88], [1100, 88]], [[975, 612], [1100, 612]],  // lanes for the stands outside the T3 piers
    [[1478, 48], [1625, 48]], [[1478, 652], [1625, 652]], // T1/T2 remote rows (shared tail lane)
    [[1478, 106], [1625, 106]], [[1478, 594], [1625, 594]]);   // in front of the hall cap gates
  // number the stands area by area: west (T6 + south of T4) → T3 pocket → T1/T2 → east apron
  const AREA_ORDER = ['t56', 'west', 'satellite', 't3n', 't3s', 'dom', 'east', 'cargo', 'hgjal', 'hgana', 'bayjal', 'bayana'];
  REMOTE.sort((p, q) => AREA_ORDER.indexOf(p.area) - AREA_ORDER.indexOf(q.area)).forEach((r, i) => { r.num = 'R' + (i + 1); });
  const remoteRange = area => { const r = REMOTE.filter(x => x.area === area); return r.length ? r[0].num + '–' + r[r.length - 1].num : '—'; };

  // ── People mover (underground the whole way; shown on the map as an overlay) ──
  const MOVER = {
    lines: [[[115, 350], [DOM.hallX, 350]], [[T4.cx - T4.rc, MIRROR_Y - T4.armTop], [T4.cx - T4.rc, T4.armTop]]],
    stations: [
      { name: 'T6', x: 115, y: 350, inBuilding: true }, { name: 'T4/T5', x: T4.cx - T4.rc, y: 350 },
      { name: 'T5', x: T4.cx - T4.rc, y: MIRROR_Y - T4.armTop }, { name: 'T4', x: T4.cx - T4.rc, y: T4.armTop },
      { name: 'T3', x: T3.cx, y: 350, inBuilding: true }, { name: 'T1 · T2 Piers', x: 1365, y: 350 }, { name: 'T1 · T2 Hall', x: DOM.hallX, y: 350, inBuilding: true },
    ],
  };

  // ── Gate pools (who parks where) ──────────────────────────────────────────
  const POOLS = {
    'JAL|dom': range(1, 37), 'ANA|dom': range(38, 73),
    'ANA|asia': range(74, 101), 'JAL|asia': range(102, 129), 'skyteam|asia': [], 'other|asia': [],
    'ANA|na': range(130, 147), 'JAL|na': range(148, 157), 'skyteam|na': range(158, 162), 'other|na': range(163, 167),
    'ANA|long': range(168, 185), 'JAL|long': range(186, 195), 'skyteam|long': range(196, 200), 'other|long': range(201, 205),
    'lcc': range(206, 239),
    'cargo': CARGO_X.map((_, i) => 301 + i),
  };
  // when the home gates are full, try the rest of the same terminal before going remote
  const TERMINAL_GATES = { asia: range(74, 129), na: range(130, 167), long: range(168, 205) };
  const SPILL = {};
  Object.keys(POOLS).forEach(k => { const reg = k.split('|')[1]; if (TERMINAL_GATES[reg]) SPILL[k] = TERMINAL_GATES[reg].filter(g => !POOLS[k].includes(g)); });

  // ── Zone info (shared by the ANA and JAL terminal pages) ──────────────────
  const ZONES = {
    t4: {
      name: 'T4 — North America', status: 'tight', short: 'T4',
      desc: 'Horseshoe-shaped gate terminal south of the people-mover line. Its open courtyard faces T5, with gates on the outer ring, both arms and inside the courtyard. Two piers reach east toward the north–south runways and one west toward T6. It handles all transpacific traffic, so the afternoon and evening North America banks land here.',
      gates: '130–167 · 38 contact gates', remote: 'Beside T6 (' + remoteRange('t56') + ')', region: 'North America & Hawaii',
      peak: '≈38 departures — evening bank', capacity: 'Near capacity: the busiest bank of the day still fills almost every contact gate, but there is no longer any need to park North America flights remotely.',
      airlines: { 'Star Alliance': ['ANA', 'United Airlines', 'Air Canada'], 'Oneworld': ['JAL', 'American Airlines', 'Alaska Airlines'], 'SkyTeam': ['Delta Air Lines', 'Aeroméxico'], 'Independent': ['Hawaiian Airlines', 'WestJet'] },
      gateSplit: { 'Star Alliance': '130–147 · 18 gates', 'Oneworld': '148–157 · 10 gates', 'SkyTeam': '158–162 · 5 gates', 'Independent': '163–167 · 5 gates' },
    },
    t5: {
      name: 'T5 — Europe, Middle East & Oceania', status: 'ok', short: 'T5',
      desc: 'Mirror image of T4 north of the people-mover line, with its horseshoe opening south toward T4. It handles Europe, the Middle East, Africa and Oceania. Two piers reach east and one west, plus courtyard gates for overnight widebodies.',
      gates: '168–205 · 38 contact gates', remote: 'Beside T6 (' + remoteRange('t56') + ')', region: 'Europe / Middle East / Africa / Oceania',
      peak: '≈23 departures — late-night bank', capacity: 'Comfortable: 38 contact gates against a peak of about 23 departures, leaving room for codeshare hubs (IST, FRA, DOH) to grow.',
      airlines: { 'Star Alliance': ['ANA', 'Lufthansa', 'Swiss', 'Austrian Airlines', 'LOT Polish Airlines', 'Turkish Airlines', 'Ethiopian Airlines', 'Air New Zealand'], 'Oneworld': ['JAL', 'British Airways', 'Iberia', 'Qantas', 'Finnair', 'Qatar Airways'], 'SkyTeam': ['Air France', 'KLM'], 'Independent': ['Emirates', 'Etihad Airways'] },
      gateSplit: { 'Star Alliance': '168–185 · 18 gates', 'Oneworld': '186–195 · 10 gates', 'SkyTeam': '196–200 · 5 gates', 'Independent': '201–205 · 5 gates' },
    },
    t6: {
      name: 'T6 — International Low-Cost', status: 'ok', short: 'T6',
      desc: 'The westernmost building: a semicircular glass hall with its flat landside edge facing west and the curved airside edge facing east. Four radial piers along the curve add gates without making the hall itself any bigger. It has its own check-in, security and customs, plus a people-mover station on the main line.',
      gates: '206–239 · 34 contact gates', remote: 'Beside T6, shared with T4 / T5 (' + remoteRange('t56') + ')', region: 'International LCC (Asia / Pacific)',
      peak: '—', capacity: 'LCC-only zone, outside the ANA/JAL banks. Its 34 gates are sized for quick narrowbody turns.',
      airlines: ['Zip Air', 'Peach', 'Scoot', 'AirAsia X', 'Cebu Pacific', 'VietJet', 'Jetstar', 'HK Express', 'IndiGo', 'flydubai', 'Batik Air Malaysia', 'Jin Air', 'Jeju Air', "T'way Air"],
    },
    t3: {
      name: 'T3 — Asia Satellite', status: 'ok', short: 'T3',
      desc: 'A free-standing satellite in the middle of the airfield, linked to T1/T2 and T4–T6 by the underground people mover. Its 2.4 km glass concourse keeps its old position. Two thinner curved piers leave the west face halfway along each half of the concourse and sweep toward the runways, mirrored north and south. The wall where the old connector to the domestic building used to join is now lined with gates.',
      gates: '74–129 · 56 contact gates', remote: 'Between the curved piers (' + remoteRange('satellite') + '), outside the piers (ANA side ' + remoteRange('t3n') + ', JAL side ' + remoteRange('t3s') + '), then the east apron (' + remoteRange('east') + ')', region: 'East & Southeast Asia, South Asia',
      peak: '≈45 ANA + JAL aircraft — JAL evening bank', capacity: 'Comfortable with towing. ANA (around 13:00) and JAL (around 19:00) peak at different times, so each airline has a home half and borrows the other half when it is free. Aircraft staying more than 3 hours are towed to the east remote apron.',
      airlines: { 'Star Alliance': ['ANA', 'Air China', 'Singapore Airlines', 'EVA Air', 'Thai Airways', 'Air India'], 'Oneworld': ['JAL', 'Cathay Pacific', 'Malaysia Airlines'], 'SkyTeam': ['China Eastern', 'China Southern', 'Korean Air', 'Vietnam Airlines', 'Garuda Indonesia'], 'Independent': ['China Airlines', 'Philippine Airlines'] },
      gateSplit: { 'Star Alliance': 'home side: north half 74–101', 'Oneworld': 'home side: south half 102–129', 'SkyTeam': 'common use, any free gate', 'Independent': 'common use, any free gate' },
    },
    t2: {
      name: 'T2 — ANA Domestic', status: 'ok', short: 'T2',
      desc: 'The north half of the shared domestic building: ANA\'s domestic pier, its half of the connecting concourse, and its half of the landside check-in hall at the east end. T1 (JAL) is the mirror-image south half. ANA\'s international check-in for T3–T5 is in this hall too, with the people mover running airside to every gate.',
      gates: '38–73 · 36 gates', remote: 'Beside the check-in hall (' + remoteRange('dom') + ') + east remote apron', region: 'Domestic Japan', peak: '14 aircraft — midday', capacity: 'Comfortable.', airlines: ['ANA'],
    },
    t1: {
      name: 'T1 — JAL Domestic', status: 'ok', short: 'T1',
      desc: 'The south half of the shared domestic building: JAL\'s domestic pier, its half of the connecting concourse, and its half of the landside check-in hall at the east end. T2 (ANA) is the mirror-image north half. JAL\'s international check-in for T3–T5 is in this hall too, with the people mover running airside to every gate.',
      gates: '1–37 · 37 gates', remote: 'Beside the check-in hall (' + remoteRange('dom') + ') + east remote apron', region: 'Domestic Japan', peak: 'No JAL domestic schedule yet', capacity: 'Comfortable.', airlines: ['JAL'],
    },
  };

  ZONES.cargo = {
    name: 'Cargo Terminal', status: 'ok', short: 'Cargo',
    desc: 'A single long cargo terminal north of T5, on the merged plot between the north apron-edge taxiways and the northern runway. Freighters park nose-in along its south face for loading, with a row of remote freighter stands facing it. Trucks reach the landside docks along the back of the building.',
    gates: '301–' + (300 + CARGO_X.length) + ' · ' + CARGO_X.length + ' freighter positions at the building', remote: 'Cargo apron (' + remoteRange('cargo') + ')', region: 'Freighters: integrators and all-cargo airlines',
    peak: '—', capacity: 'Freighters from ANA Cargo, NCA, JAL Cargo, FedEx, UPS, Kalitta, Atlas, Cathay and others.', airlines: [],
  };
  ZONES.hgjal = {
    name: 'JAL Hangar', status: 'ok', short: 'JAL Hangar',
    desc: 'JAL Engineering\'s maintenance hangar north of T3, a single long building with doors along its south face. Every day two JAL aircraft are inside for heavy maintenance and others are towed in overnight for routine checks, which is why the airline keeps spare aircraft in its fleet. JAL and group aircraft (J-Air, JTA) also park on the apron in front between flights.',
    gates: '6 maintenance bays (' + remoteRange('bayjal') + ')', remote: 'Hangar apron (' + remoteRange('hgjal') + ')', region: 'Maintenance & parking — JAL group', peak: '—', capacity: 'Parking for JAL group aircraft between flights.', airlines: ['JAL', 'J-Air', 'JTA'],
  };
  ZONES.hgana = {
    name: 'ANA Hangar', status: 'ok', short: 'ANA Hangar',
    desc: 'ANA\'s maintenance hangar north of T2, a single long building with doors along its south face. Every day two ANA aircraft are inside for heavy maintenance and others are towed in overnight for routine checks, which is why the airline keeps spare aircraft in its fleet. ANA and group aircraft (ANA Wings) also park on the apron in front between flights.',
    gates: '6 maintenance bays (' + remoteRange('bayana') + ')', remote: 'Hangar apron (' + remoteRange('hgana') + ')', region: 'Maintenance & parking — ANA group', peak: '—', capacity: 'Parking for ANA group aircraft between flights.', airlines: ['ANA', 'ANA Wings'],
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
  // any stand whose parked aircraft would come within 260 m of an active runway centreline is unusable
  const RUNWAY_CLEAR = 65;
  GATES.forEach(g => {
    const ex = g.x + g.nx * 25, ey = g.y + g.ny * 25;
    g.restricted = RUNWAYS.some(r => {
      if (r.proposed) return false;
      const vx = r.x2 - r.x1, vy = r.y2 - r.y1, l2 = vx * vx + vy * vy, t = Math.max(0, Math.min(1, ((ex - r.x1) * vx + (ey - r.y1) * vy) / l2));
      return Math.hypot(ex - r.x1 - vx * t, ey - r.y1 - vy * t) < RUNWAY_CLEAR;
    }) || undefined;
  });

  return { M_PER_UNIT, CENTER, SPILL, GATE_CONFLICTS, RUNWAYS, TAXIWAYS, TAXILANES, LANDSIDE, APRONS, BUILDINGS, GATES, REMOTE, MOVER, POOLS, ZONES, T3, T4, T6, MIRROR_Y };
})();
if (typeof module !== 'undefined') module.exports = AIRPORT_LAYOUT;
