// ── Journey search — one engine for every booking page ──────────────────────
// Builds every flight leg of the week from the same timetable the terminal map and the live globe run on:
//   • ANA / JAL own metal: SCHEDULE (NRT), KIX_SCHEDULE (KIX), JAL_SCHEDULE (NRT), FREEDOM_OPS (fifth freedom)
//   • the Haneda domestic network: DOMESTIC (js/domestic.js)
//   • alliance partners' own Tokyo flights: PARTNERS (+ partners-concept.js), PARTNERS_ASIA, KIX_PARTNER_OPS
// and searches any city pair on a real date: up to two connections, alliance-scoped (ANA + Star Alliance,
// JAL + oneworld), with real minimum connection times, date-correct local times (daylight saving included),
// per-aircraft cabins (mixed-cabin where a leg doesn't have the cabin asked for) and through-fares.
// Terminal names only — gates change on the day, so the booking pages don't show them.
//
//   JOURNEYS.search(from, to, { date: 'YYYY-MM-DD', scope: 'ANA'|'JAL', partners: true })
//     → { cards: [...], near: ['YYYY-MM-DD', ...] }        cards use the segments/layovers model of flights.js
//   JOURNEYS.find(from, to, opts, sig)                       → the card with that signature (checkout)
//   JOURNEYS.stats('ANA'|'JAL')                              → network numbers for the home pages
//
// Load after airports.js, flights.js and (when present) jp-airports.js, domestic.js, partners*.js, fleet-config.js.
(function () {
  'use strict';
    const G = n => { try { return eval(n); } catch (e) { return undefined; } };   // top-level consts of classic scripts
  const SCHED = G('SCHEDULE') || {}, KIX = G('KIX_SCHEDULE') || {}, JALS = G('JAL_SCHEDULE') || {};
  const FREE = G('FREEDOM_OPS') || {}, DOM = G('DOMESTIC') || [], KPO = G('KIX_PARTNER_OPS') || {};
  const PART = [...(G('PARTNERS') || []), ...(G('PARTNERS_ASIA') || [])];
  const AC = G('ACFT') || {}, FC = G('FLEET_CONFIG'), AP = AIRPORTS;
  const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6];

  // ── airports the partner timetables reach that airports.js doesn't list ──
  const EXTRA_AP = {
    CHC: ['Christchurch', 'Christchurch Intl', 'New Zealand', -43.4894, 172.5320], SPN: ['Saipan', 'Saipan Intl', 'Northern Mariana Islands', 15.1190, 145.7290],
    ROR: ['Koror', 'Roman Tmetuchl Intl', 'Palau', 7.3673, 134.5440], PKX: ['Beijing', 'Beijing Daxing Intl', 'China', 39.5098, 116.4105],
    SHA: ['Shanghai', 'Shanghai Hongqiao Intl', 'China', 31.1979, 121.3363], SHE: ['Shenyang', 'Shenyang Taoxian Intl', 'China', 41.6398, 123.4834],
    XMN: ['Xiamen', 'Xiamen Gaoqi Intl', 'China', 24.5440, 118.1277], TFU: ['Chengdu', 'Chengdu Tianfu Intl', 'China', 30.3125, 104.4410],
    HAK: ['Haikou', 'Haikou Meilan Intl', 'China', 19.9349, 110.4589], NGB: ['Ningbo', 'Ningbo Lishe Intl', 'China', 29.8267, 121.4619],
    HRB: ['Harbin', 'Harbin Taiping Intl', 'China', 45.6234, 126.2503], BWN: ['Bandar Seri Begawan', 'Brunei Intl', 'Brunei', 4.9442, 114.9283],
    TAS: ['Tashkent', 'Tashkent Intl', 'Uzbekistan', 41.2579, 69.2812], ALA: ['Almaty', 'Almaty Intl', 'Kazakhstan', 43.3521, 77.0405],
    CJJ: ['Cheongju', 'Cheongju Intl', 'South Korea', 36.7166, 127.4990], TLV: ['Tel Aviv', 'Ben Gurion Intl', 'Israel', 32.0114, 34.8867],
    NOU: ['Noumea', 'La Tontouta Intl', 'New Caledonia', -22.0146, 166.2130], POM: ['Port Moresby', 'Jacksons Intl', 'Papua New Guinea', -9.4434, 147.2200],
    UBN: ['Ulaanbaatar', 'Chinggis Khaan Intl', 'Mongolia', 47.6467, 106.8197], DMK: ['Bangkok', 'Don Mueang Intl', 'Thailand', 13.9126, 100.6068],
    CRK: ['Clark', 'Clark Intl', 'Philippines', 15.1860, 120.5600],
  };
  Object.entries(EXTRA_AP).forEach(([c, [city, name, country, lat, lng]]) => { if (!AP[c]) AP[c] = { city, name, country, lat, lng }; });

  // ── time zones (IANA, so daylight saving is right on the travel date) ──
  const ZONE_BY_COUNTRY = {
    Japan: 'Asia/Tokyo', 'South Korea': 'Asia/Seoul', China: 'Asia/Shanghai', 'Hong Kong': 'Asia/Hong_Kong', Macau: 'Asia/Macau', Taiwan: 'Asia/Taipei',
    Singapore: 'Asia/Singapore', Thailand: 'Asia/Bangkok', Vietnam: 'Asia/Ho_Chi_Minh', Malaysia: 'Asia/Kuala_Lumpur', Philippines: 'Asia/Manila',
    Cambodia: 'Asia/Phnom_Penh', Laos: 'Asia/Vientiane', Myanmar: 'Asia/Yangon', Mongolia: 'Asia/Ulaanbaatar', India: 'Asia/Kolkata',
    Pakistan: 'Asia/Karachi', 'Sri Lanka': 'Asia/Colombo', Bangladesh: 'Asia/Dhaka', Nepal: 'Asia/Kathmandu', Maldives: 'Indian/Maldives',
    Brunei: 'Asia/Brunei', Uzbekistan: 'Asia/Tashkent', Kazakhstan: 'Asia/Almaty', Qatar: 'Asia/Qatar', UAE: 'Asia/Dubai', Israel: 'Asia/Jerusalem',
    Turkey: 'Europe/Istanbul', UK: 'Europe/London', Ireland: 'Europe/Dublin', Portugal: 'Europe/Lisbon', Spain: 'Europe/Madrid', France: 'Europe/Paris',
    Belgium: 'Europe/Brussels', Netherlands: 'Europe/Amsterdam', Germany: 'Europe/Berlin', Switzerland: 'Europe/Zurich', Italy: 'Europe/Rome',
    Austria: 'Europe/Vienna', 'Czech Republic': 'Europe/Prague', Poland: 'Europe/Warsaw', Hungary: 'Europe/Budapest', Croatia: 'Europe/Zagreb',
    Denmark: 'Europe/Copenhagen', Sweden: 'Europe/Stockholm', Norway: 'Europe/Oslo', Finland: 'Europe/Helsinki', Greece: 'Europe/Athens',
    Egypt: 'Africa/Cairo', Ethiopia: 'Africa/Addis_Ababa', Kenya: 'Africa/Nairobi', Nigeria: 'Africa/Lagos', Morocco: 'Africa/Casablanca',
    'South Africa': 'Africa/Johannesburg', 'New Zealand': 'Pacific/Auckland', Fiji: 'Pacific/Fiji', 'French Polynesia': 'Pacific/Tahiti',
    Guam: 'Pacific/Guam', 'Northern Mariana Islands': 'Pacific/Saipan', Palau: 'Pacific/Palau', 'New Caledonia': 'Pacific/Noumea',
    'Papua New Guinea': 'Pacific/Port_Moresby', Argentina: 'America/Argentina/Buenos_Aires', Brazil: 'America/Sao_Paulo', Chile: 'America/Santiago',
    Colombia: 'America/Bogota', Peru: 'America/Lima', Panama: 'America/Panama', Mexico: 'America/Mexico_City',
  };
  const ZONE_BY_CODE = {
    // USA
    JFK: 'America/New_York', LGA: 'America/New_York', EWR: 'America/New_York', BOS: 'America/New_York', IAD: 'America/New_York', PHL: 'America/New_York',
    CLT: 'America/New_York', MIA: 'America/New_York', MCO: 'America/New_York', ATL: 'America/New_York', DTW: 'America/Detroit', IND: 'America/Indiana/Indianapolis',
    ORD: 'America/Chicago', IAH: 'America/Chicago', DFW: 'America/Chicago', MSP: 'America/Chicago', AUS: 'America/Chicago', STL: 'America/Chicago', MCI: 'America/Chicago',
    DEN: 'America/Denver', SLC: 'America/Denver', PHX: 'America/Phoenix',
    LAX: 'America/Los_Angeles', SFO: 'America/Los_Angeles', SEA: 'America/Los_Angeles', SAN: 'America/Los_Angeles', LAS: 'America/Los_Angeles',
    PDX: 'America/Los_Angeles', SJC: 'America/Los_Angeles', HNL: 'Pacific/Honolulu', ANC: 'America/Anchorage',
    // Canada, Australia, Indonesia, Mexico
    YVR: 'America/Vancouver', YYZ: 'America/Toronto', YUL: 'America/Toronto', YYC: 'America/Edmonton',
    SYD: 'Australia/Sydney', MEL: 'Australia/Melbourne', BNE: 'Australia/Brisbane', CNS: 'Australia/Brisbane', PER: 'Australia/Perth', DRW: 'Australia/Darwin',
    CGK: 'Asia/Jakarta', SUB: 'Asia/Jakarta', DPS: 'Asia/Makassar', MTY: 'America/Monterrey',
  };
  const zoneOf = code => ZONE_BY_CODE[code] || ZONE_BY_COUNTRY[AP[code]?.country] || null;
  const fmtCache = {}, offCache = {};
  // UTC offset (minutes) at `code` for UTC minute u
  function offsetAt(code, u) {
    const z = zoneOf(code);
    if (!z) return ((G('TZ') || {})[code] ?? 9) * 60;
    const key = z + '|' + Math.floor(u / 720);
    if (offCache[key] != null) return offCache[key];
    try {
      const f = fmtCache[z] || (fmtCache[z] = new Intl.DateTimeFormat('en-US', { timeZone: z, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }));
      const p = {}; f.formatToParts(new Date(u * 60000)).forEach(x => { p[x.type] = +x.value; });
      return (offCache[key] = Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) / 60000 - u);
    } catch (e) { return (offCache[key] = ((G('TZ') || {})[code] ?? 9) * 60); }
  }
  const local = (code, u) => u + offsetAt(code, u);
  const hhmm = m => { const n = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); };
  const dur = m => `${Math.floor(m / 60)}h ${String(Math.round(m) % 60).padStart(2, '0')}m`;
  const dayNum = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
  const dayStr = n => new Date(n * 864e5).toISOString().slice(0, 10);
  const wd = n => ((n + 4) % 7 + 7) % 7;                 // weekday of a day number (0 = Sun)
  const cyc = t => ((t % 1440) + 1440) % 1440;
  const plusOne = no => no.replace(/\d+$/, n => String(+n + 1));
  const km = (a, b) => {
    const A = AP[a], B = AP[b]; if (!A || !B) return 0;
    const R = 6371, d = Math.PI / 180, x = Math.sin((B.lat - A.lat) * d / 2) ** 2 + Math.cos(A.lat * d) * Math.cos(B.lat * d) * Math.sin((B.lng - A.lng) * d / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(x));
  };
  const city = c => AP[c]?.city || c;
  const isJP = c => AP[c]?.country === 'Japan';

  // ── cabins ──
  const CABIN_ORDER = ['fc', 'bc', 'pe', 'e'];
  const CABIN_LABEL = { fc: 'First', bc: 'Business', pe: 'Premium Economy', e: 'Economy' };
  // own aircraft: the Studio design (fleet-config.js) decides which cabins exist; ACFT flags as fallback
  const studioCabins = {};
  if (FC && FC.types) FC.types.forEach(t => {
    if (!t.classes) return;
    const k = t.carrier + '|' + t.code, s = studioCabins[k] || (studioCabins[k] = new Set());
    t.classes.forEach(c => s.add({ first: 'fc', business: 'bc', premium: 'pe', economy: 'e' }[c.cls]));
  });
  function ownCabins(carrier, code) {
    const s = studioCabins[carrier + '|' + code] || studioCabins['ANA|' + code] || studioCabins['JAL|' + code];
    if (s && s.size) return { fc: s.has('fc'), bc: s.has('bc'), pe: s.has('pe'), e: true };
    const a = AC[code] || {};
    return { fc: !!a.hasFc, bc: true, pe: !!a.hasPe, e: true };
  }
  // what a cabin is called on a given leg
  function cabinName(leg, k) {
    if (leg.domestic) {
      if (leg.carrier === 'JAL') return { bc: 'First Class (domestic)', pe: 'Class J', e: 'Economy', fc: 'First Class (domestic)' }[k];
      return { bc: 'ANA Premium Class', pe: 'Premium Economy', e: 'Economy', fc: 'ANA Premium Class' }[k];
    }
    return CABIN_LABEL[k];
  }
  const cabinList = leg => CABIN_ORDER.filter(k => leg.cabins[k]).map(k => cabinName(leg, k)).join(' · ');

  // ── fares ──
  // own routes: the schedule's one-way fares, completed for every cabin the aircraft actually has
  function completeFares(p, cab) {
    const f = { ...(p || {}) };
    if (!f.e && f.bc) f.e = Math.round(f.bc / 5.1 / 1000) * 1000;
    if (cab.pe && !f.pe && f.e) f.pe = Math.round(f.e * 1.97 / 1000) * 1000;
    if (cab.bc && !f.bc && f.e) f.bc = Math.round(f.e * 5.1 / 1000) * 1000;
    if (cab.fc && !f.fc && f.bc) f.fc = Math.round(f.bc * 2.42 / 1000) * 1000;
    if (f.fc && f.bc && f.fc > f.bc * 3.2) f.fc = Math.round(f.bc * 2.45 / 1000) * 1000;   // e.g. a stray First fare
    CABIN_ORDER.forEach(k => { if (!cab[k]) f[k] = null; });
    return f;
  }
  // trunk domestic: economy and the premium cabin as published; Class J / domestic Premium Economy is a small step up
  function domTrunkFares(p, cab) {
    const e = p.e || 10000;
    return { e, pe: cab.pe ? (p.pe && p.pe < e * 1.6 ? p.pe : Math.round(e * 1.2 / 100) * 100) : null, bc: cab.bc ? (p.bc || Math.round(e * 1.9 / 100) * 100) : null, fc: null };
  }
  // distance model for legs without a published fare (partner flights to cities ANA/JAL don't fly)
  const farePts = [];
  [SCHED, JALS].forEach(S => Object.entries(S).forEach(([c, s]) => { if (!s.domestic && s.prices?.e && AP[c]) farePts.push([km('NRT', c), s.prices.e]); }));
  farePts.sort((a, b) => a[0] - b[0]);
  function modelFare(k, cab, longHaul) {
    const near = farePts.filter(([d]) => Math.abs(d - k) < Math.max(600, k * 0.22));
    const pts = near.length >= 3 ? near : farePts.slice().sort((a, b) => Math.abs(a[0] - k) - Math.abs(b[0] - k)).slice(0, 5);
    const perKm = pts.reduce((s, [d, e]) => s + e / Math.max(300, d), 0) / Math.max(1, pts.length);
    const e = Math.round(perKm * Math.max(300, k) / 1000) * 1000;
    return completeFares({ e, bc: Math.round(e * (longHaul ? 5.05 : 5.4) / 1000) * 1000 }, cab);
  }
  // domestic fare guide (economy per km of the trunk routes), plus the premium cabins
  const domRate = (() => {
    const pts = Object.entries(SCHED).filter(([c, s]) => s.domestic && s.prices?.e && AP[c]).map(([c, s]) => [km('NRT', c), s.prices.e]);
    return { k: pts.length ? pts.reduce((t, [d, e]) => t + e / Math.max(250, d), 0) / pts.length : 20, lo: pts.length ? Math.min(...pts.map(p => p[1])) * 0.8 : 9000 };
  })();
  function domesticFare(a, b, cab) {
    const e = Math.round(Math.max(domRate.lo, domRate.k * Math.max(250, km(a, b))) / 100) * 100;
    return { e, pe: cab.pe ? Math.round(e * 1.18 / 100) * 100 : null, bc: cab.bc ? Math.round(e * 1.85 / 100) * 100 : null, fc: null };
  }

  // ── block time for partner legs: the own route's time if ANA/JAL fly it, else from distance ──
  const ownDur = c => SCHED[c]?.dur || JALS[c]?.dur || KIX[c]?.dur || null;
  const estDur = (a, b) => Math.round((32 + km(a, b) / 12.8) / 5) * 5;

  // ── partner cabins (approximate by type) ──
  const WIDE = /777|787|A330|A340|A350|A380|747|767/;
  const FIRST_ON = { 'British Airways': /777-300/, 'American Airlines': /777-300/, 'Lufthansa': /747-8|A380/, 'Singapore Airlines': /777-300|A380/,
    'Air China': /747-8|777-300/, 'Qantas': /A380/, 'Swiss International Air Lines': /777-300/, 'SWISS': /777-300/, 'Cathay Pacific': /777-300/, 'Thai Airways': /A380|747/ };
  const NO_PE = /Turkish|Thai|EVA Air|Air China|Shenzhen|Asiana|Ethiopian|EgyptAir|Air India|Malaysia|SriLankan|Royal Brunei|Fiji|Royal Jordanian|Qatar|Alaska|Hawaiian/;
  function partnerCabins(p) {
    const w = WIDE.test(p.acName || ''), fr = Object.entries(FIRST_ON).find(([n]) => (p.airline || '').startsWith(n));
    return { fc: !!(fr && fr[1].test(p.acName || '')), bc: true, pe: w && p.region !== 'asia' && !NO_PE.test(p.airline || ''), e: true };
  }

  // ── Tokyo terminals (same split as the terminal map): JAL domestic T1, ANA domestic T2, Asia T3, Americas T4, rest T5 ──
  const AMERICAS = new Set(['USA', 'Canada', 'Mexico', 'Panama', 'Brazil', 'Argentina', 'Chile', 'Peru', 'Colombia']);
  const ASIA = new Set(['South Korea', 'China', 'Hong Kong', 'Macau', 'Taiwan', 'Singapore', 'Thailand', 'Vietnam', 'Indonesia', 'Malaysia', 'Philippines',
    'Cambodia', 'Myanmar', 'Laos', 'Mongolia', 'India', 'Pakistan', 'Sri Lanka', 'Bangladesh', 'Nepal', 'Maldives', 'Brunei', 'Guam', 'Northern Mariana Islands', 'Palau',
    'Uzbekistan', 'Kazakhstan']);
  function tokyoTerminal(leg, other) {
    const c = AP[other]?.country;
    if (c === 'Japan') return leg.carrier === 'JAL' ? 'T1' : 'T2';
    if (AMERICAS.has(c) || other === 'HNL') return 'T4';
    if (ASIA.has(c)) return 'T3';
    return 'T5';
  }
  const T_NAME = { T1: 'Terminal 1 (JAL Domestic)', T2: 'Terminal 2 (ANA Domestic)', T3: 'Terminal 3 (Asia)', T4: 'Terminal 4 (Americas)', T5: 'Terminal 5 (Europe · Middle East · Africa · Oceania)' };
  // foreign airports: the terminal each alliance / carrier uses (gates are left off — they change on the day)
  const TERM_JAL = { LHR: 'Terminal 3', JFK: 'Terminal 8', ORD: 'Terminal 5', DFW: 'Terminal D', CDG: 'Terminal 2E', FRA: 'Terminal 2', SFO: 'International Terminal',
    LAX: 'Tom Bradley International Terminal', SEA: 'South Satellite', HEL: 'Terminal 2', SIN: 'Terminal 1', SYD: 'Terminal 1 (International)', MEL: 'Terminal 2 (International)',
    BOS: 'Terminal E', MAD: 'Terminal 4S', BCN: 'Terminal 1', DOH: 'Hamad International', HNL: 'Terminal 2', YVR: 'International Terminal', ICN: 'Terminal 2' };
  const JP_TERM_JAL = { ITM: 'North Building', OKA: 'Domestic Terminal', CTS: 'Domestic Terminal', FUK: 'Domestic Terminal', NGO: 'Terminal 1' };
  const TERM_ANA = { SEA: 'South Satellite', CDG: 'Terminal 1', SFO: 'International Terminal', HNL: 'Terminal 2' };
  const TERM_CARRIER = {
    'United Airlines': { ORD: 'Terminal 1', SFO: 'International Terminal', LAX: 'Terminal 7', IAH: 'Terminal E', DEN: 'Concourse B', IAD: 'Concourse C/D', EWR: 'Terminal C', GUM: 'Main Terminal' },
    'American Airlines': { DFW: 'Terminal D', LAX: 'Terminal 4', JFK: 'Terminal 8', ORD: 'Terminal 3', SFO: 'Terminal 1' },
    'British Airways': { LHR: 'Terminal 5' }, 'Lufthansa': { FRA: 'Terminal 1', MUC: 'Terminal 2' }, 'Air Canada': { YVR: 'Main Terminal', YYZ: 'Terminal 1', YUL: 'Main Terminal' },
    'Qantas': { SYD: 'Terminal 1 (International)', MEL: 'Terminal 2 (International)' }, 'Finnair': { HEL: 'Terminal 2' }, 'Iberia': { MAD: 'Terminal 4S' },
    'Singapore Airlines': { SIN: 'Terminal 2/3' }, 'Thai Airways': { BKK: 'Suvarnabhumi Main Terminal' }, 'Cathay Pacific': { HKG: 'Terminal 1' },
    'Alaska Airlines': { SEA: 'Main Terminal', ANC: 'South Terminal' }, 'Hawaiian Airlines': { HNL: 'Terminal 1' },
  };
  function terminalLabel(code, leg) {
    const nm = `${city(code)} (${code})`;
    if (code === 'NRT') { const t = tokyoTerminal(leg, leg.from === 'NRT' ? leg.to : leg.from); return { t, label: `Tokyo Mega Hub (NRT) · ${T_NAME[t]}` }; }
    if (code === 'KIX') return { t: 'KIX', label: `Osaka Kansai (KIX) · Terminal 1${leg.domestic ? ' (Domestic)' : ''}` };
    if (isJP(code)) return { t: 'DOM', label: `${nm} · ${(leg.carrier === 'JAL' ? JP_TERM_JAL[code] : null) || ((G('WORLD_TERMINAL') || {})[code]) || 'Domestic Terminal'}` };
    const wt = (TERM_CARRIER[leg.airline] || {})[code] || (leg.al === 'oneworld' ? TERM_JAL[code] : TERM_ANA[code]) || ((G('WORLD_TERMINAL') || {})[code]) || 'International Terminal';
    return { t: code, label: `${nm} · ${wt}` };
  }
  // people mover between Tokyo terminals (minutes)
  const MOVER = { 'T1|T2': 4, 'T1|T3': 8, 'T2|T3': 8, 'T3|T4': 10, 'T3|T5': 10, 'T4|T5': 7, 'T1|T4': 14, 'T1|T5': 14, 'T2|T4': 14, 'T2|T5': 14 };
  const moverMin = (a, b) => MOVER[[a, b].sort().join('|')] || 12;

  // ── minimum connection times ──
  function mct(prev, next, at) {
    if (at === 'NRT') {
      const a = tokyoTerminal(prev, prev.from), b = tokyoTerminal(next, next.to);
      const domA = prev.domestic, domB = next.domestic;
      let m = domA && domB ? (a === b ? 40 : 55) : domA !== domB ? 75 : a === b ? 60 : 75;
      if (prev.partner || next.partner) m += 15;
      return m;
    }
    if (at === 'KIX') return prev.domestic && next.domestic ? 40 : prev.domestic !== next.domestic ? 70 : 60;
    if (isJP(at)) return 40;
    return prev.carrier === next.carrier ? 75 : 90;
  }
  const MAX_CONN = 20 * 60;

  // ── every leg of the week (JST clock: depJ = minutes after JST midnight, days = JST weekdays it leaves) ──
  const LEGS = [];
  function addLeg(l) {
    if (!AP[l.from] || !AP[l.to] || !(l.dur > 0)) return;
    l.depJ = cyc(l.depJ); l.days = new Set(l.days); l.domestic = !!l.domestic; l.partner = !!l.partner; l.km = km(l.from, l.to); l.id = LEGS.length;
    LEGS.push(l);
  }
  const shiftDays = (days, by) => days.map(d => ((d + by) % 7 + 7) % 7);
  function addOwn(carrier, hub, S) {
    Object.entries(S).forEach(([dest, e]) => {
      e.outDeps.forEach((dep, i) => {
        const code = e.ac[i] ?? e.ac[0], acName = AC[code]?.name || 'Aircraft', no = e.nos[i] || e.nos[0];
        const cab = e.domestic ? (() => { const c = ownCabins(carrier, code); return { fc: false, bc: c.bc, pe: c.pe, e: true }; })() : ownCabins(carrier, code);
        const fares = e.domestic ? domTrunkFares(e.prices, cab) : completeFares(e.prices, cab);
        const days = e.days || WEEKDAYS;
        let rot = cyc(e.inArrs[i] - dep); while (rot < 2 * e.dur + 30) rot += 1440;      // same rotation rule as the live globe
        const base = { carrier, airline: carrier === 'JAL' ? 'Japan Airlines' : 'ANA', al: carrier === 'JAL' ? 'oneworld' : 'star', own: true, hub, acName, acCode: code,
          cabins: cab, fares, domestic: !!e.domestic, dur: e.dur, codeshare: e.partner && e.partnerNo ? `${e.partnerNo} (${e.partner})` : null };
        addLeg({ ...base, no, from: hub, to: dest, depJ: dep, days });
        const back = dep + rot - e.dur;
        addLeg({ ...base, no: plusOne(no), from: dest, to: hub, depJ: back, days: shiftDays(days, Math.floor(back / 1440)) });
      });
    });
  }
  addOwn('ANA', 'NRT', SCHED); addOwn('ANA', 'KIX', KIX); addOwn('JAL', 'NRT', JALS);
  Object.values(FREE).forEach(o => {
    const code = o.ac[0], cab = ownCabins(o.carrier, code), fares = completeFares(o.prices, cab);
    let back = cyc(o.inArrs[0] - o.dur - o.outDeps[0]); if (back < o.dur) back += 1440;
    const base = { carrier: o.carrier, airline: o.carrier === 'JAL' ? 'Japan Airlines' : 'ANA', al: o.carrier === 'JAL' ? 'oneworld' : 'star', own: true, hub: o.via,
      acName: AC[code]?.name || 'Aircraft', acCode: code, cabins: cab, fares, dur: o.dur, freedom: true };
    addLeg({ ...base, no: o.nos[0], from: o.via, to: o.dest, depJ: o.outDeps[0], days: WEEKDAYS });
    const bk = o.outDeps[0] + back;
    addLeg({ ...base, no: plusOne(o.nos[0]), from: o.dest, to: o.via, depJ: bk, days: shiftDays(WEEKDAYS, Math.floor(bk / 1440)) });
  });
  DOM.forEach(f => {
    if (!AP[f.dest]) return;
    const d = Math.round((35 + km('NRT', f.dest) / 11.5) / 5) * 5, [h, mi] = f.time.split(':').map(Number), t = h * 60 + mi;
    const n = f.acName || 'Aircraft', regional = /E190|E170|Q400|DHC|ATR|Dash/i.test(n);
    const cab = f.carrier === 'JAL' ? { fc: false, bc: /767|777|787|A350/.test(n), pe: true, e: true } : { fc: false, bc: !regional, pe: false, e: true };
    const fares = domesticFare('NRT', f.dest, cab);
    const base = { carrier: f.carrier, airline: f.carrier === 'JAL' ? 'Japan Airlines' : 'ANA', al: f.carrier === 'JAL' ? 'oneworld' : 'star', own: true, hub: 'NRT',
      acName: n, cabins: cab, fares, domestic: true, dur: d, op: f.op || null, no: f.no };
    if (f.kind === 'dep') addLeg({ ...base, from: 'NRT', to: f.dest, depJ: t, days: WEEKDAYS });
    else addLeg({ ...base, from: f.dest, to: 'NRT', depJ: t - d, days: shiftDays(WEEKDAYS, Math.floor((t - d) / 1440)) });
  });
  // alliance partners' own Tokyo rotations (low-cost carriers and SkyTeam/unaligned airlines aren't sold by ANA or JAL)
  const toMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
  PART.forEach(p => {
    if (p.lcc || p.domestic || (p.alliance !== 'star' && p.alliance !== 'oneworld')) return;
    if (/Asiana/.test(p.airline)) return;          // left Star Alliance with the Korean Air merger (concept assumption)
    if (!AP[p.from]) return;
    const d = ownDur(p.from) || estDur(p.from, 'NRT'), cab = partnerCabins(p);
    const own = SCHED[p.from]?.prices || JALS[p.from]?.prices;
    const fares = own ? completeFares({ e: own.e, bc: own.bc, pe: own.pe, fc: own.fc || (own.bc ? own.bc * 2.42 : null) }, cab)
      : modelFare(km('NRT', p.from), cab, p.region === 'long');
    const base = { carrier: p.airline, airline: p.airline, al: p.alliance, own: false, partner: true, hub: 'NRT', acName: p.acName || 'Aircraft', cabins: cab, fares, dur: d, conf: p.conf };
    const arr = toMin(p.arr), dep = toMin(p.dep) + (p.depNextDay ? 1440 : 0), days = p.arrDays || WEEKDAYS;
    addLeg({ ...base, no: p.inNo.replace(/^([A-Z0-9]{2})(\d)/, '$1 $2'), from: p.from, to: 'NRT', depJ: arr - d, days: shiftDays(days, Math.floor((arr - d) / 1440)) });
    addLeg({ ...base, no: p.outNo.replace(/^([A-Z0-9]{2})(\d)/, '$1 $2'), from: 'NRT', to: p.from, depJ: dep, days: shiftDays(days, Math.floor(dep / 1440)) });
  });
  Object.entries(KPO).forEach(([dest, o]) => {
    const cab = { fc: false, bc: true, pe: false, e: true };
    const fares = completeFares(o.prices, cab), al = 'star';
    o.outDeps.forEach((dep, i) => {
      const base = { carrier: o.name, airline: o.name, al, own: false, partner: true, hub: 'KIX', acName: o.acName, cabins: cab, fares, dur: o.dur };
      addLeg({ ...base, no: o.nos[i] || o.nos[0], from: 'KIX', to: dest, depJ: dep, days: WEEKDAYS });
      const back = o.inArrs[i] - o.dur;
      addLeg({ ...base, no: plusOne(o.nos[i] || o.nos[0]), from: dest, to: 'KIX', depJ: back, days: shiftDays(WEEKDAYS, Math.floor(back / 1440)) });
    });
  });
  const BY_FROM = {};
  LEGS.forEach(l => (BY_FROM[l.from] = BY_FROM[l.from] || []).push(l));
  // cities each airline serves itself, and cities its alliance partners serve from Tokyo/Osaka that it doesn't
  const OWN_SERVED = { ANA: new Set(), JAL: new Set() };
  LEGS.forEach(l => { if (l.own && OWN_SERVED[l.carrier]) { OWN_SERVED[l.carrier].add(l.from); OWN_SERVED[l.carrier].add(l.to); } });
  const HUB_SET = new Set(['NRT', 'KIX']);
  const partnerOnly = (scope, code) => !OWN_SERVED[scope].has(code);
  function partnerOnlyLegs(scope) {
    const al = scope === 'JAL' ? 'oneworld' : 'star';
    return LEGS.filter(l => l.partner && l.al === al && (HUB_SET.has(l.from) ? partnerOnly(scope, l.to) : HUB_SET.has(l.to) && partnerOnly(scope, l.from)));
  }

  // concrete departures of a leg in a UTC-minute window [u0, u1]
  function instances(leg, u0, u1) {
    const out = [];
    for (let N = Math.floor((u0 + 540) / 1440) - 1; N <= Math.floor((u1 + 540) / 1440); N++) {
      if (!leg.days.has(wd(N))) continue;
      const dep = N * 1440 + leg.depJ - 540;
      if (dep >= u0 && dep <= u1) out.push({ leg, dep, arr: dep + leg.dur });
    }
    return out;
  }

  // ── alliance scope ──
  function allowed(leg, scope, partners) {
    if (scope === 'JAL') return leg.carrier === 'JAL' || (partners && leg.partner && leg.al === 'oneworld');
    return leg.carrier === 'ANA' || (partners && leg.partner && leg.al === 'star');
  }
  const normCode = c => ({ HND: 'NRT', TYO: 'NRT', OSA: 'KIX' }[(c || '').toUpperCase()] || (c || '').toUpperCase());

  // ── search ──
  function rawSearch(F, T, dateStr, scope, partners, maxConn = MAX_CONN) {
    if (!AP[F] || !AP[T] || F === T) return [];
    const D = dayNum(dateStr), gc = km(F, T);
    // detour limit. A trip between a Japanese city and abroad always may go through the hub, even when that means
    // flying north first (Okinawa → Tokyo → Hong Kong): that's what a domestic connection is
    let budget = gc * 1.55 + 1300;
    if (isJP(F) !== isJP(T)) budget = Math.max(budget, km(F, 'NRT') + km('NRT', T) + 700);
    // first legs: leave F on the travel date (local)
    const firsts = [];
    (BY_FROM[F] || []).forEach(l => {
      if (!allowed(l, scope, partners)) return;
      instances(l, (D - 2) * 1440, (D + 2) * 1440).forEach(x => { if (Math.floor(local(F, x.dep) / 1440) === D) firsts.push([x]); });
    });
    const done = [];
    const grow = (path, cum) => {
      const last = path[path.length - 1], at = last.leg.to;
      // partner rule: every itinerary has at least one ANA/JAL flight and at most one partner flight
      // (a lone partner flight is sold only where ANA/JAL don't fly themselves: a partner-only city to/from the hub)
      if (at === T) {
        const lone = path.length === 1 && path[0].leg.partner && (HUB_SET.has(F) ? partnerOnly(scope, T) : HUB_SET.has(T) && partnerOnly(scope, F));
        if (path.some(x => !x.leg.partner) || lone) done.push(path);
        return;
      }
      if (path.length >= 3) return;
      (BY_FROM[at] || []).forEach(l => {
        if (!allowed(l, scope, partners)) return;
        if (l.partner && path.some(x => x.leg.partner)) return;
        if (path.some(x => x.leg.from === l.to) || l.to === F) return;
        const c2 = cum + l.km; if (c2 + km(l.to, T) > budget) return;
        if (l.to !== T && path.length === 2) return;
        // a domestic leg after an international one only to finish the trip (no domestic detours mid-journey)
        const m = mct(last.leg, l, at);
        instances(l, last.arr + m, last.arr + maxConn).forEach(x => grow([...path, x], c2));
      });
    };
    firsts.forEach(p => grow(p, p[0].leg.km));
    return done;
  }

  function buildCard(path, scope, F, T) {
    const legs = path.map(x => x.leg), n = path.length;
    const own = legs.filter(l => l.own).length;
    // fares: through-fare discount for connections; a domestic leg is a low add-on to an international ticket
    const intl = legs.some(l => !l.domestic);
    const factor = n === 1 ? 1 : n === 2 ? 0.84 : 0.78;
    const longest = legs.reduce((a, b) => (b.km > a.km ? b : a), legs[0]);
    const prices = {}, plans = {};
    CABIN_ORDER.forEach(k => {
      if (!longest.cabins[k]) { prices[k] = null; return; }
      let sum = 0; const plan = [];
      for (const l of legs) {
        const idx = CABIN_ORDER.indexOf(k);
        let got = CABIN_ORDER.slice(idx).find(c => l.cabins[c] && l.fares[c]);
        if (l.domestic && (k === 'fc' || k === 'bc') && l.cabins.bc) got = 'bc';
        if (!got) { sum = null; break; }
        plan.push(got);
        sum += l.fares[got] * (l.domestic && intl ? 0.3 : 1);
      }
      prices[k] = sum == null ? null : Math.round(sum * factor / 100) * 100;
      plans[k] = plan;
    });
    const dep = path[0].dep, arr = path[n - 1].arr, total = arr - dep;
    const depL = local(F, dep), arrL = local(T, arr), plus = Math.floor(arrL / 1440) - Math.floor(depL / 1440);
    const segments = path.map((x, i) => {
      const l = x.leg, dT = terminalLabel(l.from, l), aT = terminalLabel(l.to, l);
      const dl = local(l.from, x.dep), al = local(l.to, x.arr), dd = Math.floor(al / 1440) - Math.floor(dl / 1440);
      return {
        from: l.from, to: l.to, flightNo: l.no, operator: l.carrier, acCode: l.acCode || null, own: !!l.own, airline: l.airline, aircraft: l.acName, cabin: cabinList(l), cabins: l.cabins,
        cabinNames: Object.fromEntries(CABIN_ORDER.map(k => [k, l.cabins[k] ? cabinName(l, k) : null])),
        depTime: hhmm(dl), depDate: dayStr(Math.floor(dl / 1440)), depTerm: dT.label, arrTime: hhmm(al) + (dd > 0 ? ` (+${dd})` : dd < 0 ? ` (${dd})` : ''),
        arrDate: dayStr(Math.floor(al / 1440)), arrTerm: aT.label, duration: dur(l.dur), km: Math.round(l.km),
        codeshare: l.codeshare || null, operatedBy: l.op ? `${l.op} for ${l.carrier}` : null, partner: !!l.partner, domestic: !!l.domestic, conf: l.conf || null,
        _t: [dT.t, aT.t],
      };
    });
    const layovers = path.slice(1).map((x, i) => {
      const a = path[i], code = a.leg.to, wait = x.dep - a.arr, s1 = segments[i], s2 = segments[i + 1];
      let detail, note = null;
      if (code === 'NRT') {
        const t1 = s1._t[1], t2 = s2._t[0];
        const crossing = a.leg.domestic !== x.leg.domestic ? (a.leg.domestic ? ' · departure immigration in ' + t2 : ' · arrival immigration, then domestic transfer') : '';
        detail = t1 === t2 ? `Stay airside in ${T_NAME[t1]}${crossing}` : `${T_NAME[t1]} → ${T_NAME[t2]} by underground People Mover (~${moverMin(t1, t2)} min)${crossing}`;
        note = `Minimum connection time at the Tokyo Mega Hub: ${mct(a.leg, x.leg, code)} min · bags checked through`;
      } else if (code === 'KIX') {
        detail = a.leg.domestic !== x.leg.domestic ? 'Domestic ↔ international transfer inside Terminal 1' : 'Transfer inside Terminal 1';
        note = `Minimum connection time at Kansai: ${mct(a.leg, x.leg, code)} min`;
      } else {
        detail = a.leg.carrier === x.leg.carrier ? `Same-airline connection in ${city(code)} (${s1.arrTerm.split(' · ')[1] || 'terminal'})` : `Change airlines in ${city(code)}: ${s1.arrTerm.split(' · ')[1]} → ${s2.depTerm.split(' · ')[1]}`;
        note = `Minimum connection time: ${mct(a.leg, x.leg, code)} min${isJP(code) ? '' : ' · transit rules for ' + (AP[code]?.country || 'this country') + ' apply'}`;
      }
      const lA = local(code, a.arr), lD = local(code, x.dep);
      const overnight = wait >= 7 * 60 || Math.floor(lD / 1440) > Math.floor(lA / 1440) && wait >= 5 * 60;
      if (overnight) note += ' · long layover — airport hotel recommended';
      const ap = AP[code];
      return { code, label: ap ? `${ap.city} (${code})` : code, wait: dur(wait), hubLabel: code === 'NRT' ? 'TOKYO MEGA HUB' : code === 'KIX' ? 'OSAKA HUB' : city(code).toUpperCase(),
        detail, note, overnight, _wait: wait };
    });
    const carriers = [...new Set(legs.map(l => l.carrier))];
    const operator = carriers.length === 1 ? carriers[0] : carriers.slice(0, 2).join(' / ');
    const sig = path.map(x => x.leg.no.replace(/\s+/g, '') + '@' + dayStr(Math.floor(local(x.leg.from, x.dep) / 1440))).join('+');
    return {
      sig, scope, tag: null, direct: n === 1, operator, _partner: legs.find(l => l.partner)?.airline || null, partnerLegs: legs.filter(l => l.partner).length, ownLegs: own,
      flightOut: legs[0].no, flightIn: n === 1 ? '—' : legs.slice(1).map(l => l.no).join(' · '),
      depLocal: hhmm(depL), arrDest: hhmm(arrL), depDate: dayStr(Math.floor(depL / 1440)), arrDate: dayStr(Math.floor(arrL / 1440)),
      totalTime: dur(total), _total: total, _dep: dep, _arr: arr,
      note: plus > 0 ? `+${plus} day${plus > 1 ? 's' : ''}` : plus < 0 ? `${plus} day` : null,
      aircraft1: legs[0].acName, aircraft2: legs[n - 1].acName, legsAircraft: legs.map(l => l.acName),
      prices, cabinPlans: plans, segments, layovers,
      freedom: legs.some(l => l.freedom), viaKix: legs.some(l => l.from === 'KIX' || l.to === 'KIX') && F !== 'KIX' && T !== 'KIX',
    };
  }

  function search(from, to, opts = {}) {
    const F = normCode(from), T = normCode(to), scope = opts.scope === 'JAL' ? 'JAL' : 'ANA', partners = opts.partners !== false;
    const date = opts.date || dayStr(Math.floor(Date.now() / 864e5) + 7);
    let paths = rawSearch(F, T, date, scope, partners);
    // small domestic airports (one or two flights a day to Tokyo) can miss a long-haul by a few hours on every day
    // of the week: then the trip is an overnight stop at the hub, so allow up to 26 h rather than show nothing
    // (only when no day that week connects normally: otherwise the nearby dates below are the better answer)
    if (!paths.length && isJP(F) !== isJP(T)) {
      const D0 = dayNum(date), weekOk = [1, -1, 2, -2, 3, -3].some(k => rawSearch(F, T, dayStr(D0 + k), scope, partners).length);
      if (!weekOk) paths = rawSearch(F, T, date, scope, partners, 26 * 60);
    }
    const rawAll = paths;
    // drop dominated itineraries: another one leaves no earlier, arrives no later, with no more flights.
    // Compared only within the same partner airline (or none), so a partner connection, e.g. JAL into Tokyo then
    // Cathay to Hong Kong, isn't hidden just because an all-JAL trip is a little faster.
    const pkey = p => (p.find(x => x.leg.partner) || { leg: { airline: '' } }).leg.airline;
    paths = paths.filter(p => {
      const d = p[0].dep, a = p[p.length - 1].arr, k = pkey(p);
      return !paths.some(q => q !== p && pkey(q) === k && q[0].dep >= d && q[q.length - 1].arr <= a && q.length <= p.length &&
        (q[0].dep > d || q[q.length - 1].arr < a || q.length < p.length || q.filter(x => x.leg.partner).length < p.filter(x => x.leg.partner).length));
    });
    // domestic feeders: a long-haul flight keeps up to three ways to reach it from (or leave it to) a Japanese city,
    // not only the latest one, so a city with eight flights a day to Tokyo gets real choices
    const connWait = p => p.length < 2 ? 0 : Math.max(...p.slice(1).map((x, i) => x.dep - p[i].arr));
    const sig1 = x => x.leg.no + '@' + x.dep;
    const trunk = p => p.length < 2 ? null : p[0].leg.domestic && !p[1].leg.domestic ? 'F:' + p.slice(1).map(sig1).join('+')
      : p[p.length - 1].leg.domestic && !p[p.length - 2].leg.domestic ? 'L:' + p.slice(0, -1).map(sig1).join('+') : null;
    const kept = new Set(paths), allPaths = rawAll;
    const byTrunk = {};
    allPaths.forEach(p => { const t = trunk(p); if (t && kept.has(p) === false && pkey(p) === pkey(p)) (byTrunk[t] = byTrunk[t] || []).push(p); });
    paths.forEach(p => {
      const t = trunk(p); if (!t || !byTrunk[t]) return;
      byTrunk[t].filter(q => connWait(q) <= 6 * 60).sort((a, b) => connWait(a) - connWait(b)).slice(0, 2).forEach(q => kept.add(q));
    });
    paths = [...kept];
    let cards = paths.map(p => { const c = buildCard(p, scope, F, T); c._pk = pkey(p); return c; });
    // every partner airline flying this city to/from Tokyo or Osaka gets at least one option: when none connects
    // within the normal window (non-daily partner flights, late arrivals), allow a longer stopover in Tokyo
    const best0 = cards.length ? Math.min(...cards.map(c => c._total)) : Infinity;
    if (partners) {
      const al = scope === 'JAL' ? 'oneworld' : 'star';
      const servers = new Set(LEGS.filter(l => l.partner && l.al === al && ((HUB_SET.has(l.from) && l.to === T) || (HUB_SET.has(l.to) && l.from === F))).map(l => l.airline));
      const have = new Set(cards.filter(c => c._total <= best0 * 2.2 + 360).map(c => c._pk));
      const missing = [...servers].filter(a => !have.has(a));
      if (missing.length) {
        const P = rawSearch(F, T, date, scope, partners, 40 * 60);
        missing.forEach(a => {
          // at most an overnight in Tokyo (14 h); beyond that the better-dates hint below is the honest answer
          const cs = P.filter(p => pkey(p) === a && connWait(p) <= 14 * 60).map(p => { const c = buildCard(p, scope, F, T); c._pk = a; c._forced = true; return c; });
          if (cs.length) cards.push(cs.reduce((x, y) => (y._total < x._total ? y : x)));
        });
      }
    }
    if (cards.length) {
      const best = Math.min(...cards.map(c => c._total)), all = cards;
      cards = cards.filter(c => c._forced || c._total <= best * 1.6 + 240);
      const want = opts.cabinKey || 'e';
      // itineraries that sell the cabin searched come first; then time, connections, partner legs, overnights
      const score = c => (c.prices[want] ? 0 : 1e5) + c._total + 50 * (c.segments.length - 1) + 90 * c.partnerLegs + c.layovers.filter(l => l.overnight).length * 240;
      cards.forEach(c => { c._score = score(c); });
      cards.sort((a, b) => a._score - b._score || a._dep - b._dep);
      // every partner airline that can carry part of this trip keeps at least its best option in the list
      const sc = c => c._score ?? score(c), kept = cards.slice(0, 14);
      const extra = {};
      all.filter(c => c._pk && (c._forced || c._total <= best * 2.2 + 360)).forEach(c => { c._score = sc(c); if (!extra[c._pk] || c._score < extra[c._pk]._score) extra[c._pk] = c; });
      Object.values(extra).forEach(c => { if (!kept.some(k => k._pk === c._pk)) kept.push(c); });
      cards = kept.sort((a, b) => a._score - b._score || a._dep - b._dep);
      if (cards[0].prices[want]) cards[0].tag = 'recommended';
      const k = want;
      const priced = cards.filter(c => c.prices[k]);
      if (priced.length > 1) { const cheap = priced.reduce((a, b) => (b.prices[k] < a.prices[k] ? b : a)); if (!cheap.tag) cheap.tag = 'best value'; }
      cards.forEach(c => { if (!c.tag && c.ownLegs === 0) c.tag = 'partner'; if (!c.tag && c.freedom) c.tag = 'freedom'; });
    }
    // nearest dates with service when the chosen date has none
    let near = [];
    if (!cards.length && opts.findNear !== false) {
      const D = dayNum(date);
      for (let i = 1; i <= 7 && near.length < 4; i++) for (const s of [i, -i]) {
        if (D + s < Math.floor(Date.now() / 864e5)) continue;
        if (rawSearch(F, T, dayStr(D + s), scope, partners).length) near.push(dayStr(D + s));
      }
      near.sort();
    }
    // the chosen day only connects with a long wait: suggest nearby days that connect within 5 hours
    let better = [];
    const waitOf = c => Math.max(0, ...c.layovers.map(l => l._wait));
    if (cards.length && opts.findNear !== false && Math.min(...cards.map(waitOf)) > 8 * 60) {
      const D = dayNum(date);
      for (let i = 1; i <= 4 && better.length < 3; i++) for (const s of [i, -i]) {
        if (D + s < Math.floor(Date.now() / 864e5)) continue;
        if (rawSearch(F, T, dayStr(D + s), scope, partners).some(p => connWait(p) <= 5 * 60)) better.push(dayStr(D + s));
      }
      better.sort();
    }
    return { cards, near, better, from: F, to: T, date, scope };
  }
  function find(from, to, opts, sig) {
    const r = search(from, to, { ...opts, findNear: false });
    return r.cards.find(c => c.sig === sig) || null;
  }

  // ── network numbers for the home pages ──
  function stats(carrier) {
    const own = LEGS.filter(l => l.carrier === carrier && l.own);
    const hubs = new Set(['NRT', 'KIX']);
    const dests = new Set(), countries = new Set(), dom = new Set();
    own.forEach(l => [l.from, l.to].forEach(c => {
      if (c === 'NRT') return;
      if (c === 'KIX' && carrier === 'ANA' && l.from === 'KIX' && l.to !== 'NRT') return;   // KIX counts as a destination only via the NRT shuttle
      dests.add(c); if (isJP(c)) dom.add(c); else countries.add(AP[c]?.country);
    }));
    let depWeek = 0, domWeek = 0, intlWeek = 0;
    own.forEach(l => { const isDep = hubs.has(l.from) || l.freedom; if (!isDep) return; depWeek += l.days.size; if (l.domestic || (isJP(l.from) && isJP(l.to))) domWeek += l.days.size; else intlWeek += l.days.size; });
    // international departures by where they leave from (own flights only; domestic and the hub shuttle excluded)
    const intlFrom = { NRT: 0, KIX: 0, abroad: 0 };
    own.forEach(l => { if (l.domestic || (isJP(l.from) && isJP(l.to))) return; const k = l.from === 'NRT' ? 'NRT' : l.from === 'KIX' ? 'KIX' : l.freedom ? 'abroad' : null; if (k) intlFrom[k] += l.days.size; });
    let fleet = 0; const types = new Set();
    if (FC && FC.types) FC.types.filter(t => t.carrier === carrier).forEach(t => { fleet += t.recFleet || t.fleet || 0; types.add(AC[t.code]?.name || t.code); });
    return { destinations: dests.size, domestic: dom.size, international: dests.size - dom.size, countries: countries.size,
      intlDailyTokyo: Math.round(intlFrom.NRT / 7), intlDailyOsaka: Math.round(intlFrom.KIX / 7), intlDailyFreedom: Math.round(intlFrom.abroad / 7),
      intlDailyJapan: Math.round((intlFrom.NRT + intlFrom.KIX) / 7), intlWeeklyJapan: intlFrom.NRT + intlFrom.KIX,
      dailyDepartures: Math.round(depWeek / 7), dailyDomestic: Math.round(domWeek / 7), dailyInternational: Math.round(intlWeek / 7), weeklyDepartures: depWeek,
      fleet, aircraftTypes: types.size, typeNames: [...types],
      partnerAirlines: [...new Set(LEGS.filter(l => l.partner && l.al === (carrier === 'JAL' ? 'oneworld' : 'star')).map(l => l.airline))] };
  }
  // airports the booking search can reach for a scope (for autocomplete hints)
  function reachable(scope) {
    const s = new Set();
    LEGS.forEach(l => { if (allowed(l, scope, true)) { s.add(l.from); s.add(l.to); } });
    return s;
  }

  window.JOURNEYS = { search, find, _raw: rawSearch, stats, reachable, legs: LEGS, normCode, terminalLabel, offsetAt, km, partnerOnlyLegs, ownServed: OWN_SERVED };
})();
