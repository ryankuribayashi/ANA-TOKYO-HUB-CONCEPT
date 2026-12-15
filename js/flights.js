// ── Aircraft ────────────────────────────────────────────────────────────────
// ANA flies an all-Boeing fleet (777-9, 777-8, 787-10, 787-9, 787-8);
// JAL flies the Airbus side (A350-1000, A350-900, A321XLR) plus the 787-9/787-8.
// Codes 3, 5 (787-9, 787-8) are the only types both carriers share.
const ACFT = {
  // ── ANA ───────────────────────────────────────────────────────────────────
  1: { name: 'Boeing 777-9',      hasFc: true,  hasPe: true  }, // B777-9 Premium Trunk: FC 8 / BC 48 / EC 300
  8: { name: 'Boeing 777-9',      hasFc: true,  hasPe: true  }, // B777-9 Main Trunk: FC 4 / BC 54 / EC 320
  12: { name: 'Boeing 777-8',     hasFc: true,  hasPe: true  }, // B777-8 Premium: FC 6 / BC 48 / PE 36 / EC 220
  9: { name: 'Boeing 777-8',      hasFc: true,  hasPe: true  }, // B777-8 Main Trunk (KIX): FC 3 / BC 46 / PE 32 / EC 244
  13: { name: 'Boeing 787-10',    hasFc: true,  hasPe: true  }, // B787-10 Flagship Asia: FC 3 / BC 44 / PE 36 / EC 207
  10: { name: 'Boeing 787-10',    hasFc: true,  hasPe: true  }, // B787-10 Main Trunk (KIX): FC 3 / BC 40 / PE 32 / EC 220
  6: { name: 'Boeing 787-10',     hasFc: false, hasPe: false }, // ANA Main Domestic — B787-10 Domestic: BC 20 / PE 28 / EC 414 (Studio design)
  7: { name: 'Boeing 787-8',      hasFc: false, hasPe: false }, // ANA Sub Domestic — B787-8 Domestic: BC 16 / PE 21 / EC 351 (Studio design)
  // ── Shared ANA + JAL ──────────────────────────────────────────────────────
  3: { name: 'Boeing 787-9',      hasFc: false, hasPe: true  },
  5: { name: 'Boeing 787-8',      hasFc: false, hasPe: true  },
  // ── JAL ───────────────────────────────────────────────────────────────────
  2: { name: 'Airbus A350-1000',  hasFc: true,  hasPe: true  }, // JAL flagship long-haul: FC 8 / BC 40 / PE 24 / EC 195
  4: { name: 'Airbus A350-900',   hasFc: true,  hasPe: true  }, // JAL flagship Asia: BC 40 / PE 24 / EC 186
  11: { name: 'Airbus A321XLR',   hasFc: false, hasPe: true  }, // JAL narrowbody tier — Turkish-style thin-route breadth, Business + Economy only
  // JAL domestic (Haneda trunk routes) — cabins to be designed in the Cabin Layout Studio (JAL — Domestic)
  14: { name: 'Airbus A350-900',  hasFc: false, hasPe: false }, // JAL Main Domestic — A350-900 Domestic: BC 20 / PE 28 / EC 387 (Studio design)
  15: { name: 'Boeing 787-8',     hasFc: false, hasPe: false }, // JAL Sub Domestic — B787-8 Domestic (JAL): BC 20 / PE 28 / EC 324 (Studio design)
};

function cabinStr(ac) {
  // ANA / JAL domestic aircraft name their premium cabins differently
  if (ac === 6 || ac === 7) return 'ANA Premium Class · Premium Economy · Economy';
  if (ac === 14 || ac === 15) return 'First Class (domestic) · Class J · Economy';
  const a = ACFT[ac] || {};
  return [a.hasFc && 'First Class', 'Business', a.hasPe && 'Premium Economy', 'Economy'].filter(Boolean).join(' · ');
}

// ── UTC offsets (standard, approx) ──────────────────────────────────────────
const TZ = {
  NRT:9,  KIX:9,  ICN:9,  GMP:9,  PUS:9,  TAE:9,  KWJ:9,  CJU:9,  GUM:10,
  OKA:9,  FUK:9,  ITM:9,  NGO:9,  CTS:9,
  JFK:-5, EWR:-5, LGA:-5, BOS:-5, IAD:-5, DTW:-5, ATL:-5, YYZ:-5, YUL:-5,
  PHL:-5, CLT:-5, MIA:-5, MCO:-5, IND:-5,
  ORD:-6, DFW:-6, MSP:-6, MEX:-6, MTY:-6, STL:-6, MCI:-6, AUS:-6,
  DEN:-7, YYC:-7, SLC:-7, PHX:-7, IAH:-6,
  LAX:-8, SFO:-8, SEA:-8, SAN:-8, YVR:-8, LAS:-8, PDX:-8, SJC:-8,
  HNL:-10, ANC:-9,
  PTY:-5,
  PEK:8,  PVG:8,  HKG:8,  SIN:8,  TPE:8,  MNL:8,  KUL:8,  PER:8,
  DAD:7,  ISB:5,  DVO:8,  DRW:9.5, DLC:8,  FOC:8,  CKG:8,  WUH:8,  CGO:8,
  CAN:8,  SZX:8,  MFM:8,  HGH:8,  TSN:8,  CTU:8,  XIY:8,
  KHH:8,  CEB:8,  TSA:8,
  BKK:7,  CGK:7,  SGN:7,  HAN:7,  PNH:7,  VTE:7,  HKT:7,
  DPS:8,
  DEL:5.5, BOM:5.5, BLR:5.5, HYD:5.5, CMB:5.5,
  KHI:5,  MLE:5,
  KTM:5.75,
  RGN:6.5, DAC:6,
  SUB:7,
  ULN:8,
  LHR:1,
  CDG:2, FRA:2, MUC:2, ZRH:2, VIE:2, FCO:2, MXP:2,
  ARN:2, WAW:2, GVA:2, HEL:2,
  AMS:2, BRU:2, DUB:0, LIS:0,
  BCN:1, MAD:1, CPH:1, OSL:1, PRG:1, BUD:1, ZAG:1, BER:1,
  IST:3, ATH:2,
  DOH:3, AUH:4, DXB:4,
  CAI:3, ADD:3, JNB:2,
  SYD:10, MEL:10, BNE:10, CNS:10, AKL:12,
  // ── Codeshare-only cities (not ANA destinations — see VIA_CONNECTIONS) ────
  CMN:1, LOS:1, NBO:3, GRU:-3, BSB:-3, SCL:-4, EZE:-3, GIG:-3, BOG:-5, LIM:-5, NAN:12, PPT:-10,
};

// ── Schedule ─────────────────────────────────────────────────────────────────
function m(h, min) { return h * 60 + (min || 0); }

// ── International network — rebuilt to match the Tokyo Mega Hub frequency
// table (51 ANA destinations / 89 flights / 596 departures·week, verified by
// script against those exact totals before this rewrite). No codeshare
// partners or freedom-flight connections in this model — every entry below
// is ANA's own non-stop metal. Domestic + KIX service (below) is untouched.
// ── International network — Emirates-style rebuild: fewer destinations than
// the previous build but much deeper frequency, all-widebody flagship doctrine,
// First Class presence across the premium-tier aircraft. Thin weekly leisure
// routes dropped in favor of depth on routes that matter.
const SCHEDULE = {
  ORD: { ac:[12,1,8], outDeps:[m(7,35),m(9,15),m(14,25)], inArrs:[m(23,35),m(12,45),m(17,55)], dur:750, nos:['NH 1','NH 3','NH 5'], partner:null, prices:{e:138000, pe:278000, bc:698000, fc:1680000} },
  SFO: { ac:[12,1,8], outDeps:[m(5,50),m(19,35),m(23,55)], inArrs:[m(11,50),m(18,5),m(23,25)], dur:600, nos:['NH 7','NH 9','NH 11'], partner:null, prices:{e:145000, pe:295000, bc:748000, fc:1820000} },
  LAX: { ac:[12,1,8], outDeps:[m(13,40),m(18,55),m(22,50)], inArrs:[m(12,40),m(17,25),m(21,20)], dur:600, nos:['NH 13','NH 15','NH 17'], partner:null, prices:{e:145000, pe:295000, bc:748000, fc:1820000} },
  JFK: { ac:[8,12,1], outDeps:[m(5,45),m(9,10),m(19,25)], inArrs:[m(11,20),m(14,40),m(16,55)], dur:810, nos:['NH 19','NH 21','NH 23'], partner:null, prices:{e:158000, pe:318000, bc:798000, fc:1980000} },
  IAH: { ac:[12,3], outDeps:[m(15,30),m(19,50)], inArrs:[m(11,0),m(23,30)], dur:845, nos:['NH 25','NH 27'], partner:null, prices:{e:138000, pe:278000, bc:698000, fc:1698000} },
  SEA: { ac:[12,3], outDeps:[m(14,35),m(20,40)], inArrs:[m(11,5),m(17,20)], dur:540, nos:['NH 29','NH 31'], partner:null, prices:{e:138000, pe:278000, bc:698000, fc:1520000} },
  YYZ: { ac:[3,12], outDeps:[m(5,35),m(20,15)], inArrs:[m(10,55),m(17,30)], dur:810, nos:['NH 33','NH 35'], partner:null, prices:{e:148000, pe:298000, bc:748000, fc:1820000} },
  YVR: { ac:[3,12], outDeps:[m(14,10),m(20,10)], inArrs:[m(11,10),m(17,40)], dur:570, nos:['NH 37','NH 39'], partner:null, prices:{e:135000, pe:272000, bc:678000, fc:1498000} },
  HNL: { ac:[12,12], outDeps:[m(5,5),m(10,40)], inArrs:[m(21,35),m(8,40)], dur:450, nos:['NH 41','NH 43'], partner:null, prices:{e:92000, pe:185000, bc:468000, fc:1198000} },
  YUL: { ac:[12], outDeps:[m(18,50)], inArrs:[m(18,10)], dur:870, nos:['NH 45'], partner:null, prices:{e:148000, pe:298000, bc:748000, fc:1820000} },
  IAD: { ac:[12], outDeps:[m(23,25)], inArrs:[m(16,20)], dur:840, nos:['NH 47'], partner:null, prices:{e:148000, pe:298000, bc:748000, fc:1820000} },
  EWR: { ac:[12], outDeps:[m(9,0)], inArrs:[m(16,35)], dur:810, nos:['NH 49'], partner:null, prices:{e:150000, pe:302000, bc:760000, fc:1860000} },
  DEN: { ac:[3], outDeps:[m(21,50)], inArrs:[m(10,40)], dur:660, nos:['NH 51'], partner:null, prices:{e:132000, pe:268000, bc:668000, fc:null} },
  MEX: { ac:[3], outDeps:[m(23,50)], inArrs:[m(11,55)], dur:900, nos:['NH 53'], partner:null, prices:{e:148000, pe:298000, bc:748000, fc:null} },
  ATL: { ac:[3], outDeps:[m(18,15)], inArrs:[m(23,15)], dur:810, nos:['NH 227'], partner:null, prices:{e:145000, pe:292000, bc:738000, fc:null} },
  DTW: { ac:[3], outDeps:[m(7,45)], inArrs:[m(11,45)], dur:780, nos:['NH 229'], partner:null, prices:{e:140000, pe:282000, bc:712000, fc:null} },
  MSP: { ac:[3], outDeps:[m(15,0)], inArrs:[m(17,0)], dur:720, nos:['NH 231'], partner:null, prices:{e:138000, pe:278000, bc:698000, fc:null} },
  SLC: { ac:[3], outDeps:[m(20,50)], inArrs:[m(20,50)], dur:660, nos:['NH 233'], partner:null, prices:{e:135000, pe:272000, bc:678000, fc:null} },
  BOS: { ac:[3], outDeps:[m(9,15)], inArrs:[m(17,15)], dur:840, nos:['NH 235'], partner:null, prices:{e:142000, pe:285000, bc:718000, fc:null} },
  CDG: { ac:[1,12], outDeps:[m(9,5),m(18,10)], inArrs:[m(12,5),m(6,10)], dur:735, nos:['NH 55','NH 57'], partner:null, prices:{e:165000, pe:328000, bc:828000, fc:2080000} },
  LHR: { ac:[1,12], outDeps:[m(9,5),m(15,5)], inArrs:[m(12,35),m(18,35)], dur:750, nos:['NH 59','NH 61'], partner:null, prices:{e:168000, pe:335000, bc:848000, fc:2180000} },
  FRA: { ac:[12,12], outDeps:[m(8,40),m(14,0)], inArrs:[m(11,15),m(17,35)], dur:720, nos:['NH 63','NH 65'], partner:null, prices:{e:162000, pe:325000, bc:818000, fc:2050000} },
  IST: { ac:[12,3], outDeps:[m(7,10),m(14,0)], inArrs:[m(12,45),m(5,55)], dur:720, nos:['NH 67','NH 247'], partner:null, prices:{e:158000, pe:315000, bc:798000, fc:1980000} },
  MUC: { ac:[12], outDeps:[m(6,35)], inArrs:[m(18,50)], dur:735, nos:['NH 69'], partner:null, prices:{e:162000, pe:325000, bc:818000, fc:2050000} },
  BRU: { ac:[3], outDeps:[m(23,30)], inArrs:[m(18,30)], dur:750, nos:['NH 71'], partner:null, prices:{e:158000, pe:315000, bc:798000, fc:null} },
  ARN: { ac:[3], outDeps:[m(15,15)], inArrs:[m(16,35)], dur:690, nos:['NH 73'], partner:null, prices:{e:158000, pe:315000, bc:798000, fc:null} },
  FCO: { ac:[3], outDeps:[m(10,30)], inArrs:[m(5,30)], dur:750, nos:['NH 75'], partner:null, prices:{e:158000, pe:315000, bc:798000, fc:null}, days:[1,3,5,0] },
  MXP: { ac:[3], outDeps:[m(15,45)], inArrs:[m(18,15)], dur:735, nos:['NH 77'], partner:null, prices:{e:162000, pe:325000, bc:818000, fc:null}, days:[2,4,6,0] },
  ZRH: { ac:[3], outDeps:[m(8,20)], inArrs:[m(11,25)], dur:735, nos:['NH 79'], partner:null, prices:{e:158000, pe:315000, bc:798000, fc:null}, days:[1,3,5,6] },
  GVA: { ac:[3], outDeps:[m(14,10)], inArrs:[m(17,15)], dur:750, nos:['NH 81'], partner:null, prices:{e:158000, pe:315000, bc:798000, fc:null}, days:[0,2,4,6] },
  VIE: { ac:[3], outDeps:[m(15,10)], inArrs:[m(17,20)], dur:720, nos:['NH 83'], partner:null, prices:{e:155000, pe:308000, bc:778000, fc:null}, days:[0,2,4,5] },
  WAW: { ac:[3], outDeps:[m(9,45)], inArrs:[m(10,45)], dur:690, nos:['NH 85'], partner:null, prices:{e:152000, pe:305000, bc:768000, fc:null}, days:[1,3,5,6] },
  CAI: { ac:[3], outDeps:[m(10,10)], inArrs:[m(16,10)], dur:840, nos:['NH 249'], partner:null, prices:{e:148000, pe:295000, bc:748000, fc:null}, days:[1,3,5] },
  ADD: { ac:[3], outDeps:[m(13,0)], inArrs:[m(18,30)], dur:825, nos:['NH 259'], partner:null, prices:{e:145000, pe:290000, bc:738000, fc:null}, days:[2,4,6] },
  HKG: { ac:[13,13,13,5], outDeps:[m(7,50),m(18,30),m(20,10),m(21,55)], inArrs:[m(18,20),m(5,15),m(6,50),m(11,30)], dur:270, nos:['NH 87','NH 89','NH 91','NH 93'], partner:null, prices:{e:42000, pe:82000, bc:225000, fc:528000} },
  ICN: { ac:[13,13,13,13,13], outDeps:[m(5,5),m(6,50),m(8,35),m(15,25),m(19,30)], inArrs:[m(11,15),m(12,50),m(21,50),m(23,45),m(7,20)], dur:150, nos:['NH 95','NH 97','NH 99','NH 101','NH 103'], partner:null, prices:{e:28000, pe:52000, bc:158000, fc:368000} },
  SIN: { ac:[5,13,13,13,13], outDeps:[m(14,55),m(18,15),m(20,20),m(21,55),m(23,25)], inArrs:[m(7,25),m(10,45),m(13,20),m(5,45),m(15,55)], dur:450, nos:['NH 105','NH 107','NH 109','NH 111','NH 113'], partner:null, prices:{e:55000, pe:108000, bc:288000, fc:698000} },
  TPE: { ac:[13,13,5,13], outDeps:[m(5,20),m(8,25),m(14,55),m(20,35)], inArrs:[m(12,20),m(7,25),m(21,55),m(5,25)], dur:180, nos:['NH 115','NH 117','NH 121','NH 123'], partner:null, prices:{e:32000, pe:62000, bc:185000, fc:448000} },
  BKK: { ac:[13,13,13,5,13], outDeps:[m(5,0),m(7,10),m(10,10),m(14,50),m(20,20)], inArrs:[m(23,40),m(5,10),m(16,40),m(7,30),m(10,50)], dur:390, nos:['NH 125','NH 127','NH 129','NH 131','NH 133'], partner:null, prices:{e:48000, pe:92000, bc:258000, fc:618000} },
  PEK: { ac:[5,13,13,5], outDeps:[m(5,25),m(9,0),m(14,25),m(20,5)], inArrs:[m(19,55),m(23,0),m(5,10),m(7,30)], dur:210, nos:['NH 135','NH 137','NH 139','NH 237'], partner:null, prices:{e:32000, pe:62000, bc:185000, fc:448000} },
  PVG: { ac:[5,5,13,13], outDeps:[m(5,10),m(8,15),m(14,40),m(19,45)], inArrs:[m(12,30),m(17,10),m(21,20),m(15,15)], dur:170, nos:['NH 141','NH 143','NH 145','NH 239'], partner:null, prices:{e:28000, pe:55000, bc:168000, fc:398000} },
  PUS: { ac:[13,5,13], outDeps:[m(8,40),m(19,45),m(23,0)], inArrs:[m(13,40),m(16,45),m(5,5)], dur:120, nos:['NH 147','NH 149','NH 151'], partner:null, prices:{e:22000, pe:42000, bc:125000, fc:null} },
  HAN: { ac:[13,5], outDeps:[m(7,25),m(14,35)], inArrs:[m(18,55),m(6,40)], dur:300, nos:['NH 153','NH 155'], partner:null, prices:{e:42000, pe:82000, bc:218000, fc:null} },
  SGN: { ac:[13,5,5], outDeps:[m(7,25),m(11,5),m(13,35)], inArrs:[m(19,55),m(15,35),m(13,25)], dur:330, nos:['NH 159','NH 161','NH 163'], partner:null, prices:{e:45000, pe:88000, bc:235000, fc:null} },
  CGK: { ac:[5,5,13], outDeps:[m(6,25),m(14,5),m(19,35)], inArrs:[m(22,55),m(6,35),m(12,35)], dur:450, nos:['NH 165','NH 167','NH 169'], partner:null, prices:{e:52000, pe:98000, bc:268000, fc:638000} },
  KUL: { ac:[13,5], outDeps:[m(13,25),m(19,55)], inArrs:[m(5,35),m(12,25)], dur:440, nos:['NH 171','NH 173'], partner:null, prices:{e:52000, pe:98000, bc:268000, fc:638000} },
  MNL: { ac:[5,13], outDeps:[m(14,30),m(20,30)], inArrs:[m(16,20),m(7,20)], dur:280, nos:['NH 175','NH 177'], partner:null, prices:{e:38000, pe:72000, bc:198000, fc:478000} },
  GMP: { ac:[5,13], outDeps:[m(5,0),m(23,30)], inArrs:[m(10,0),m(11,35)], dur:120, nos:['NH 179','NH 181'], partner:null, prices:{e:22000, pe:42000, bc:125000, fc:null} },
  CEB: { ac:[5], outDeps:[m(23,55)], inArrs:[m(11,40)], dur:280, nos:['NH 187'], partner:null, prices:{e:42000, pe:82000, bc:215000, fc:null} },
  CTU: { ac:[5,5], outDeps:[m(6,30),m(12,45)], inArrs:[m(17,5),m(23,35)], dur:270, nos:['NH 191','NH 193'], partner:null, prices:{e:38000, pe:72000, bc:198000, fc:null} },
  CAN: { ac:[5], outDeps:[m(14,30)], inArrs:[m(5,5)], dur:245, nos:['NH 195'], partner:null, prices:{e:38000, pe:72000, bc:198000, fc:null} },
  SZX: { ac:[5,5], outDeps:[m(9,30),m(19,5)], inArrs:[m(20,55),m(6,15)], dur:290, nos:['NH 243','NH 245'], partner:null, prices:{e:38000, pe:72000, bc:198000, fc:null} },
  HGH: { ac:[5,5], outDeps:[m(10,15),m(16,5)], inArrs:[m(17,45),m(15,35)], dur:195, nos:['NH 199','NH 201'], partner:null, prices:{e:32000, pe:62000, bc:178000, fc:null} },
  MFM: { ac:[5], outDeps:[m(14,40)], inArrs:[m(23,30)], dur:235, nos:['NH 203'], partner:null, prices:{e:38000, pe:72000, bc:198000, fc:null} },
  TSA: { ac:[5,5], outDeps:[m(11,10),m(16,45)], inArrs:[m(17,50),m(5,35)], dur:165, nos:['NH 207','NH 209'], partner:null, prices:{e:32000, pe:62000, bc:185000, fc:null} },
  TSN: { ac:[5,5], outDeps:[m(13,45),m(21,50)], inArrs:[m(12,55),m(5,20)], dur:185, nos:['NH 211','NH 213'], partner:null, prices:{e:28000, pe:55000, bc:162000, fc:null} },
  DEL: { ac:[13,13], outDeps:[m(9,25),m(14,45)], inArrs:[m(5,25),m(12,0)], dur:540, nos:['NH 215','NH 217'], partner:null, prices:{e:65000, pe:125000, bc:338000, fc:798000} },
  HYD: { ac:[13], outDeps:[m(19,40)], inArrs:[m(20,5)], dur:600, nos:['NH 219'], partner:null, prices:{e:65000, pe:125000, bc:338000, fc:null} },
  BOM: { ac:[13], outDeps:[m(14,20)], inArrs:[m(12,20)], dur:600, nos:['NH 221'], partner:null, prices:{e:68000, pe:132000, bc:348000, fc:null} },
  BLR: { ac:[13], outDeps:[m(20,0)], inArrs:[m(17,30)], dur:585, nos:['NH 241'], partner:null, prices:{e:66000, pe:128000, bc:342000, fc:null} },
  AKL: { ac:[3], outDeps:[m(7,0)], inArrs:[m(8,0)], dur:690, nos:['NH 223'], partner:null, prices:{e:125000, pe:248000, bc:628000, fc:null} },
  SYD: { ac:[12], outDeps:[m(20,30)], inArrs:[m(18,0)], dur:570, nos:['NH 225'], partner:null, prices:{e:118000, pe:235000, bc:598000, fc:1480000} },
  // ── Domestic ──────────────────────────────────────────────────────────────────
  // ac 6 = A350-900 Domestic (FC 6 / Premium Class 40 / EC 270), ac 7 = B787-8 Domestic (Premium Class 35 / EC 243)
  OKA: { ac:[6,6,6,7,6,6,6,7,6,6,6,7,7,7,7], outDeps:[m(6,0),m(7,20),m(8,20),m(9,25),m(10,30),m(11,40),m(12,50),m(14,5),m(15,15),m(16,30),m(17,45),m(18,55),m(20,5),m(21,15),m(22,30)], inArrs:[m(12,10),m(15,10),m(14,30),m(16,0),m(16,40),m(17,50),m(19,0),m(20,15),m(21,25),m(9,0),m(7,5),m(5,15),m(13,0),m(10,55),m(8,0)], dur:165, nos:['NH 3001','NH 3003','NH 3005','NH 3007','NH 3009','NH 3011','NH 3013','NH 3015','NH 3017','NH 3019','NH 3021','NH 3023','NH 3025','NH 3027','NH 3029'], partner:null, prices:{e:22000,pe:null,bc:42000,fc:58000}, domestic:true },
  FUK: { ac:[6,7,7,7,6,7,6,6,6,7,6,7,6,6,7,7,6,7,6,7,7], outDeps:[m(6,0),m(6,40),m(7,20),m(7,55),m(8,30),m(9,10),m(9,55),m(10,35),m(11,20),m(12,5),m(12,50),m(13,35),m(14,20),m(15,20),m(15,55),m(16,35),m(17,25),m(17,55),m(18,40),m(19,20),m(20,0)], inArrs:[m(10,20),m(11,0),m(11,40),m(12,15),m(12,50),m(17,55),m(14,55),m(19,25),m(15,40),m(16,25),m(17,10),m(20,0),m(18,40),m(22,45),m(20,45),m(21,15),m(21,45),m(22,15),m(9,35),m(23,40),m(9,0)], dur:110, nos:['NH 3101','NH 3103','NH 3105','NH 3107','NH 3109','NH 3111','NH 3113','NH 3115','NH 3117','NH 3119','NH 3121','NH 3123','NH 3125','NH 3127','NH 3129','NH 3131','NH 3133','NH 3135','NH 3137','NH 3139','NH 3141'], partner:null, prices:{e:16000,pe:null,bc:32000,fc:45000}, domestic:true },
  ITM: { ac:[6,7,7,6,7,7,6,7,7,6,7,6,6,6,7,6,7], outDeps:[m(6,5),m(7,5),m(8,0),m(8,50),m(9,45),m(10,35),m(11,20),m(12,0),m(12,55),m(13,40),m(14,15),m(15,10),m(16,5),m(17,0),m(17,55),m(18,45),m(19,40)], inArrs:[m(9,15),m(10,15),m(11,10),m(12,0),m(12,55),m(13,45),m(14,30),m(15,10),m(16,5),m(16,50),m(17,25),m(18,20),m(19,15),m(20,10),m(21,5),m(21,55),m(8,30)], dur:75, nos:['NH 3201','NH 3203','NH 3205','NH 3207','NH 3209','NH 3211','NH 3213','NH 3215','NH 3217','NH 3219','NH 3221','NH 3223','NH 3225','NH 3227','NH 3229','NH 3231','NH 3233'], partner:null, prices:{e:12000,pe:null,bc:24000,fc:34000}, domestic:true },
  NGO: { ac:[6,7], outDeps:[m(5,55),m(22,30)], inArrs:[m(8,15),m(6,0)], dur:50, nos:['NH 3301','NH 3303'], partner:null, prices:{e:8000,pe:null,bc:16000,fc:22000}, domestic:true },
  CTS: { ac:[7,7,6,6,6,7,6,6,6,7,7,7,6,7,6,6,6,7,7], outDeps:[m(6,5),m(6,50),m(7,45),m(8,30),m(9,20),m(10,15),m(11,15),m(12,10),m(13,0),m(13,50),m(14,45),m(15,35),m(16,30),m(17,25),m(18,30),m(19,25),m(20,35),m(21,30),m(22,25)], inArrs:[m(10,5),m(10,50),m(11,45),m(12,30),m(13,20),m(14,15),m(15,15),m(16,10),m(17,0),m(5,55),m(18,45),m(19,35),m(20,30),m(21,25),m(9,30),m(23,25),m(6,30),m(8,30),m(7,5)], dur:100, nos:['NH 3401','NH 3403','NH 3405','NH 3407','NH 3409','NH 3411','NH 3413','NH 3415','NH 3417','NH 3419','NH 3421','NH 3423','NH 3425','NH 3427','NH 3429','NH 3431','NH 3433','NH 3435','NH 3437'], partner:null, prices:{e:18000,pe:null,bc:36000,fc:50000}, domestic:true },
  // ── KIX ↔ NRT Hub Connector (3x daily, B787-8 domestic) ──────────────────
  KIX: { ac:[7,6,6,7,6,7], outDeps:[m(6,10),m(9,30),m(13,45),m(17,5),m(20,15),m(22,35)], inArrs:[m(9,20),m(12,40),m(16,55),m(20,15),m(6,0),m(7,10)], dur:75, nos:['NH 9201','NH 9203','NH 9205','NH 9207','NH 9209','NH 9211'], partner:null, prices:{e:13000,pe:null,bc:26000,fc:36000}, domestic:true },
};

// ── Via-connections / partner own-flight operations ───────────────────────────
// Dropped for this network rebuild — no codeshares or freedom-flight
// connections in the current Tokyo Mega Hub frequency model (both carriers
// fly pure non-stop networks from NRT). Left as empty objects rather than
// removed so the rest of the engine (which checks `VIA_CONNECTIONS[code]` /
// `PARTNER_OPS[code]` and degrades gracefully when absent) needs no changes.
const VIA_CONNECTIONS = {};
const PARTNER_OPS = {};

// ── JAL Schedule (direct NRT↔dest only — JAL is modeled as a leaner, more
// selective second carrier: 3 widebody types (A350-1000/787-9/787-8, reusing
// ACFT codes 2/3/5), no connecting-hub or codeshare network of its own in this
// model. Rebuilt to match the Tokyo Mega Hub frequency table (53 destinations
// / 83 flights / 532 departures·week, verified by script before this
// rewrite) — "N weekly" routes get a real `days` restriction this time rather
// than the daily-equivalent rounding the first build used. ───────────────────
// ── JAL Schedule — Turkish Airlines-style rebuild: breadth over the old
// matched-frequency approach, still widebody-only for now (A321XLR narrowbody
// tier pending — TAE/KWJ/SUB/DAD list incomplete as of this build; CMB and NAN
// temporarily undefined pending that list). No First Class except where an
// A350-1000 (ac=2) slot is actually flown — nulled per-slot by buildJalDirect.
const JAL_SCHEDULE = {
  ORD: { ac:[2,2], outDeps:[m(15,55),m(21,15)], inArrs:[m(11,10),m(16,45)], dur:750, nos:['JL 1','JL 3'], prices:{e:138000, pe:278000, bc:698000, fc:1680000} },
  LAX: { ac:[2,2], outDeps:[m(14,45),m(19,25)], inArrs:[m(13,15),m(18,5)], dur:600, nos:['JL 5','JL 7'], prices:{e:145000, pe:295000, bc:748000, fc:1820000} },
  SFO: { ac:[2,2], outDeps:[m(16,5),m(21,30)], inArrs:[m(16,25),m(11,30)], dur:600, nos:['JL 9','JL 11'], prices:{e:145000, pe:295000, bc:748000, fc:1820000} },
  HNL: { ac:[2,2], outDeps:[m(16,30),m(21,5)], inArrs:[m(12,55),m(16,35)], dur:450, nos:['JL 13','JL 15'], prices:{e:92000, pe:185000, bc:468000, fc:1198000} },
  JFK: { ac:[2,2], outDeps:[m(15,50),m(20,35)], inArrs:[m(11,40),m(16,55)], dur:810, nos:['JL 17','JL 19'], prices:{e:158000, pe:318000, bc:798000, fc:1980000} },
  DFW: { ac:[2,2], outDeps:[m(16,0),m(21,10)], inArrs:[m(11,45),m(18,0)], dur:810, nos:['JL 21','JL 23'], prices:{e:148000, pe:298000, bc:748000, fc:1820000} },
  LHR: { ac:[2,2], outDeps:[m(5,50),m(7,40)], inArrs:[m(9,20),m(19,15)], dur:750, nos:['JL 25','JL 27'], prices:{e:168000, pe:335000, bc:848000, fc:2180000} },
  CDG: { ac:[2,2], outDeps:[m(8,35),m(14,50)], inArrs:[m(11,35),m(18,35)], dur:735, nos:['JL 29','JL 31'], prices:{e:165000, pe:328000, bc:828000, fc:2080000} },
  HEL: { ac:[2,3], outDeps:[m(7,40),m(18,50)], inArrs:[m(5,40),m(16,20)], dur:585, nos:['JL 33','JL 35'], prices:{e:155000, pe:310000, bc:780000, fc:1900000} },
  DOH: { ac:[2,3], outDeps:[m(6,55),m(13,35)], inArrs:[m(7,25),m(13,35)], dur:660, nos:['JL 37','JL 39'], prices:{e:88000, pe:175000, bc:448000, fc:1098000} },
  SEA: { ac:[3], outDeps:[m(15,55)], inArrs:[m(17,10)], dur:540, nos:['JL 41'], prices:{e:138000, pe:278000, bc:698000, fc:null} },
  YVR: { ac:[3], outDeps:[m(15,15)], inArrs:[m(16,30)], dur:570, nos:['JL 43'], prices:{e:135000, pe:272000, bc:678000, fc:null} },
  BOS: { ac:[3], outDeps:[m(20,45)], inArrs:[m(16,25)], dur:840, nos:['JL 45'], prices:{e:142000, pe:285000, bc:718000, fc:null} },
  SAN: { ac:[3], outDeps:[m(15,30)], inArrs:[m(16,30)], dur:630, nos:['JL 47'], prices:{e:132000, pe:268000, bc:668000, fc:null} },
  FRA: { ac:[3], outDeps:[m(16,0)], inArrs:[m(18,0)], dur:720, nos:['JL 49'], prices:{e:162000, pe:325000, bc:818000, fc:null} },
  MEL: { ac:[3], outDeps:[m(5,35)], inArrs:[m(8,45)], dur:600, nos:['JL 51'], prices:{e:108000, pe:215000, bc:548000, fc:null} },
  SYD: { ac:[2], outDeps:[m(8,20)], inArrs:[m(5,50)], dur:570, nos:['JL 53'], prices:{e:118000, pe:235000, bc:598000, fc:1480000} },
  CLT: { ac:[3], outDeps:[m(20,40)], inArrs:[m(17,5)], dur:870, nos:['JL 55'], prices:{e:135000, pe:272000, bc:678000, fc:null} },
  PHL: { ac:[3], outDeps:[m(20,25)], inArrs:[m(17,0)], dur:825, nos:['JL 57'], prices:{e:142000, pe:285000, bc:718000, fc:null} },
  MIA: { ac:[3], outDeps:[m(21,0)], inArrs:[m(16,50)], dur:870, nos:['JL 59'], prices:{e:145000, pe:290000, bc:738000, fc:null}, days:[1,3,4,5,6] },
  YYZ: { ac:[3], outDeps:[m(21,25)], inArrs:[m(17,20)], dur:810, nos:['JL 61'], prices:{e:148000, pe:298000, bc:748000, fc:null} },
  LAS: { ac:[3], outDeps:[m(15,35)], inArrs:[m(16,55)], dur:610, nos:['JL 63'], prices:{e:138000, pe:278000, bc:698000, fc:null}, days:[1,3,5,6,0] },
  MEX: { ac:[3], outDeps:[m(20,35)], inArrs:[m(17,15)], dur:900, nos:['JL 65'], prices:{e:148000, pe:298000, bc:748000, fc:null}, days:[2,4,5,0] },
  PHX: { ac:[3], outDeps:[m(16,10)], inArrs:[m(16,50)], dur:630, nos:['JL 67'], prices:{e:132000, pe:268000, bc:668000, fc:null} },
  MAD: { ac:[3], outDeps:[m(5,25)], inArrs:[m(12,25)], dur:870, nos:['JL 69'], prices:{e:162000, pe:325000, bc:820000, fc:null}, days:[1,3,5,0] },
  BCN: { ac:[3], outDeps:[m(5,20)], inArrs:[m(17,25)], dur:855, nos:['JL 71'], prices:{e:160000, pe:320000, bc:810000, fc:null}, days:[2,4,6,0] },
  AKL: { ac:[3], outDeps:[m(15,25)], inArrs:[m(18,45)], dur:690, nos:['JL 73'], prices:{e:125000, pe:248000, bc:628000, fc:null}, days:[2,4,6,0] },
  BNE: { ac:[3], outDeps:[m(21,45)], inArrs:[m(18,50)], dur:570, nos:['JL 75'], prices:{e:102000, pe:202000, bc:518000, fc:null}, days:[1,2,5,6] },
  PER: { ac:[3], outDeps:[m(12,20)], inArrs:[m(11,20)], dur:630, nos:['JL 77'], prices:{e:98000, pe:195000, bc:498000, fc:null}, days:[2,3,6,0] },
  AMS: { ac:[3], outDeps:[m(14,20)], inArrs:[m(17,15)], dur:735, nos:['JL 211'], prices:{e:160000, pe:322000, bc:815000, fc:null} },
  CPH: { ac:[3], outDeps:[m(5,30)], inArrs:[m(6,0)], dur:650, nos:['JL 213'], prices:{e:150000, pe:302000, bc:765000, fc:null} },
  HKG: { ac:[4,5,4,4], outDeps:[m(8,0),m(15,20),m(18,55),m(20,30)], inArrs:[m(18,30),m(14,15),m(6,0),m(12,40)], dur:270, nos:['JL 79','JL 81','JL 83','JL 251'], prices:{e:42000, pe:82000, bc:225000, fc:null} },
  BKK: { ac:[4,5,4], outDeps:[m(11,0),m(15,0),m(19,45)], inArrs:[m(6,10),m(17,40),m(12,10)], dur:390, nos:['JL 87','JL 91','JL 93'], prices:{e:48000, pe:92000, bc:258000, fc:null} },
  SIN: { ac:[4,5,4], outDeps:[m(15,10),m(19,10),m(20,50)], inArrs:[m(8,5),m(12,55),m(17,25)], dur:450, nos:['JL 95','JL 99','JL 101'], prices:{e:55000, pe:108000, bc:288000, fc:null} },
  ICN: { ac:[4,4,4,5], outDeps:[m(10,50),m(15,35),m(19,55),m(22,45)], inArrs:[m(18,5),m(8,10),m(12,35),m(5,5)], dur:150, nos:['JL 103','JL 107','JL 109','JL 253'], prices:{e:28000, pe:52000, bc:158000, fc:null} },
  KUL: { ac:[5,4], outDeps:[m(15,5),m(20,20)], inArrs:[m(18,10),m(12,30)], dur:440, nos:['JL 111','JL 113'], prices:{e:52000, pe:98000, bc:268000, fc:null} },
  PEK: { ac:[4,5,5], outDeps:[m(9,0),m(15,40),m(20,15)], inArrs:[m(17,5),m(5,55),m(13,0)], dur:210, nos:['JL 115','JL 117','JL 257'], prices:{e:32000, pe:62000, bc:185000, fc:null} },
  PVG: { ac:[4,5,4], outDeps:[m(9,30),m(14,35),m(19,35)], inArrs:[m(18,10),m(12,15),m(8,10)], dur:170, nos:['JL 119','JL 121','JL 259'], prices:{e:28000, pe:55000, bc:168000, fc:null} },
  PUS: { ac:[5,5,4], outDeps:[m(13,50),m(19,20),m(20,55)], inArrs:[m(18,55),m(6,50),m(13,15)], dur:120, nos:['JL 123','JL 125','JL 261'], prices:{e:22000, pe:42000, bc:125000, fc:null} },
  HAN: { ac:[4,5], outDeps:[m(14,50),m(21,20)], inArrs:[m(12,5),m(17,55)], dur:300, nos:['JL 127','JL 129'], prices:{e:42000, pe:82000, bc:218000, fc:null} },
  SGN: { ac:[5,4], outDeps:[m(15,10),m(20,0)], inArrs:[m(17,30),m(13,30)], dur:330, nos:['JL 131','JL 133'], prices:{e:45000, pe:88000, bc:235000, fc:null} },
  CGK: { ac:[4,5], outDeps:[m(14,45),m(20,30)], inArrs:[m(17,30),m(13,0)], dur:450, nos:['JL 135','JL 137'], prices:{e:52000, pe:98000, bc:268000, fc:null} },
  MNL: { ac:[4,5], outDeps:[m(15,0),m(19,55)], inArrs:[m(12,0),m(17,45)], dur:280, nos:['JL 139','JL 141'], prices:{e:38000, pe:72000, bc:198000, fc:null} },
  GMP: { ac:[5,4], outDeps:[m(14,55),m(21,5)], inArrs:[m(11,55),m(16,5)], dur:120, nos:['JL 143','JL 145'], prices:{e:22000, pe:42000, bc:125000, fc:null} },
  TPE: { ac:[5,4,4], outDeps:[m(9,25),m(14,35),m(19,0)], inArrs:[m(17,55),m(5,40),m(12,10)], dur:180, nos:['JL 147','JL 149','JL 255'], prices:{e:32000, pe:62000, bc:185000, fc:null} },
  DEL: { ac:[4], outDeps:[m(14,5)], inArrs:[m(12,5)], dur:540, nos:['JL 151'], prices:{e:65000, pe:125000, bc:338000, fc:null} },
  CEB: { ac:[5,5], outDeps:[m(16,10),m(20,55)], inArrs:[m(17,40),m(12,45)], dur:280, nos:['JL 153','JL 207'], prices:{e:42000, pe:82000, bc:215000, fc:null} },
  CAN: { ac:[5], outDeps:[m(19,30)], inArrs:[m(13,20)], dur:245, nos:['JL 155'], prices:{e:38000, pe:72000, bc:198000, fc:null} },
  MFM: { ac:[5], outDeps:[m(19,20)], inArrs:[m(13,25)], dur:235, nos:['JL 157'], prices:{e:38000, pe:72000, bc:198000, fc:null} },
  TSN: { ac:[5], outDeps:[m(20,50)], inArrs:[m(13,20)], dur:185, nos:['JL 159'], prices:{e:28000, pe:55000, bc:162000, fc:null} },
  HGH: { ac:[5], outDeps:[m(19,15)], inArrs:[m(13,30)], dur:195, nos:['JL 161'], prices:{e:32000, pe:62000, bc:178000, fc:null} },
  CTU: { ac:[5], outDeps:[m(19,45)], inArrs:[m(13,10)], dur:270, nos:['JL 163'], prices:{e:38000, pe:72000, bc:198000, fc:null} },
  // ── A321XLR narrowbody tier — Turkish-style breadth, Business + Economy only ──
  TAE: { ac:[11], outDeps:[m(21,0)], inArrs:[m(13,40)], dur:100, nos:['JL 165'], prices:{e:20000, pe:null, bc:115000, fc:null} },
  KWJ: { ac:[11], outDeps:[m(19,40)], inArrs:[m(12,20)], dur:120, nos:['JL 167'], prices:{e:20000, pe:null, bc:115000, fc:null} },
  SUB: { ac:[11], outDeps:[m(19,25)], inArrs:[m(12,0)], dur:420, nos:['JL 169'], prices:{e:55000, pe:null, bc:278000, fc:null} },
  DAD: { ac:[11], outDeps:[m(20,10)], inArrs:[m(17,20)], dur:290, nos:['JL 171'], prices:{e:40000, pe:null, bc:210000, fc:null} },
  PNH: { ac:[11], outDeps:[m(19,50)], inArrs:[m(12,45)], dur:360, nos:['JL 173'], prices:{e:42000, pe:null, bc:215000, fc:null} },
  RGN: { ac:[11], outDeps:[m(20,10)], inArrs:[m(12,20)], dur:390, nos:['JL 175'], prices:{e:45000, pe:null, bc:228000, fc:null} },
  ISB: { ac:[5], outDeps:[m(15,15)], inArrs:[m(11,45)], dur:555, nos:['JL 177'], prices:{e:70000, pe:null, bc:355000, fc:null}, days:[1,3,5,6] },
  KHI: { ac:[5], outDeps:[m(9,15)], inArrs:[m(16,10)], dur:540, nos:['JL 179'], prices:{e:72000, pe:null, bc:368000, fc:null}, days:[0,2,4,6] },
  DVO: { ac:[11], outDeps:[m(20,25)], inArrs:[m(11,50)], dur:310, nos:['JL 181'], prices:{e:40000, pe:null, bc:205000, fc:null} },
  NAN: { ac:[5], outDeps:[m(9,5)], inArrs:[m(6,25)], dur:580, nos:['JL 183'], prices:{e:95000, pe:null, bc:480000, fc:null}, days:[1,4,5,0] },
  CMB: { ac:[5], outDeps:[m(11,5)], inArrs:[m(7,5)], dur:540, nos:['JL 185'], prices:{e:65000, pe:null, bc:328000, fc:null}, days:[2,3,6,0] },
  DRW: { ac:[5], outDeps:[m(9,20)], inArrs:[m(17,50)], dur:450, nos:['JL 187'], prices:{e:85000, pe:null, bc:430000, fc:null}, days:[1,3,5] },
  CNS: { ac:[5], outDeps:[m(21,20)], inArrs:[m(17,10)], dur:435, nos:['JL 203'], prices:{e:78000, pe:null, bc:398000, fc:null}, days:[2,4,6] },
  KHH: { ac:[11], outDeps:[m(19,50)], inArrs:[m(12,30)], dur:195, nos:['JL 189'], prices:{e:28000, pe:null, bc:152000, fc:null} },
  DLC: { ac:[5], outDeps:[m(20,0)], inArrs:[m(16,35)], dur:195, nos:['JL 191'], prices:{e:30000, pe:null, bc:175000, fc:null} },
  XIY: { ac:[5], outDeps:[m(20,15)], inArrs:[m(13,5)], dur:240, nos:['JL 193'], prices:{e:35000, pe:null, bc:188000, fc:null} },
  FOC: { ac:[5], outDeps:[m(19,0)], inArrs:[m(13,10)], dur:210, nos:['JL 195'], prices:{e:30000, pe:null, bc:175000, fc:null} },
  CKG: { ac:[5], outDeps:[m(20,20)], inArrs:[m(17,50)], dur:255, nos:['JL 197'], prices:{e:36000, pe:null, bc:192000, fc:null} },
  WUH: { ac:[5], outDeps:[m(19,15)], inArrs:[m(12,35)], dur:225, nos:['JL 199'], prices:{e:32000, pe:null, bc:180000, fc:null} },
  CGO: { ac:[5], outDeps:[m(19,5)], inArrs:[m(16,45)], dur:215, nos:['JL 201'], prices:{e:30000, pe:null, bc:175000, fc:null} },
  // ── JAL domestic (Haneda trunk routes, T1) — times generated by tools/build-schedule.js ──
  OKA: { ac:[15,14,15,14,14,15,14,14,14,15,14,14,15,14], outDeps:[m(6,15),m(7,35),m(8,50),m(10,5),m(11,20),m(12,35),m(13,50),m(15,5),m(16,20),m(17,35),m(18,55),m(20,5),m(21,10),m(22,30)], inArrs:[m(12,25),m(13,45),m(15,0),m(16,15),m(17,45),m(19,20),m(20,0),m(21,15),m(22,30),m(23,45),m(8,30),m(9,30),m(7,40),m(10,40)], dur:165, nos:['JL 6901','JL 6903','JL 6905','JL 6907','JL 6909','JL 6911','JL 6913','JL 6915','JL 6917','JL 6919','JL 6921','JL 6923','JL 6925','JL 6927'], partner:null, prices:{e:22000,pe:null,bc:42000,fc:58000}, domestic:true },
  FUK: { ac:[14,15,15,15,14,14,14,15,14,15,14,14,14,15,14,15,14,14,14,15], outDeps:[m(6,0),m(6,40),m(7,20),m(7,55),m(8,45),m(9,30),m(10,10),m(11,10),m(11,55),m(12,40),m(13,25),m(14,20),m(15,30),m(16,5),m(16,45),m(17,25),m(18,5),m(18,50),m(19,30),m(20,5)], inArrs:[m(10,20),m(11,0),m(11,40),m(12,15),m(13,5),m(13,50),m(14,30),m(15,30),m(16,15),m(17,0),m(18,45),m(19,15),m(19,50),m(20,25),m(21,5),m(21,45),m(22,25),m(9,0),m(23,50),m(9,30)], dur:110, nos:['JL 6301','JL 6303','JL 6305','JL 6307','JL 6309','JL 6311','JL 6313','JL 6315','JL 6317','JL 6319','JL 6321','JL 6323','JL 6325','JL 6327','JL 6329','JL 6331','JL 6333','JL 6335','JL 6337','JL 6339'], partner:null, prices:{e:16000,pe:null,bc:32000,fc:45000}, domestic:true },
  ITM: { ac:[15,14,15,15,15,14,15,14,14,15,15,14,15,15,15,14], outDeps:[m(6,5),m(7,0),m(7,55),m(8,45),m(9,40),m(10,30),m(11,25),m(12,35),m(13,30),m(14,25),m(15,20),m(16,15),m(17,5),m(17,55),m(18,45),m(19,40)], inArrs:[m(9,15),m(10,10),m(11,5),m(11,55),m(12,50),m(13,40),m(14,35),m(15,45),m(16,40),m(17,35),m(18,30),m(19,25),m(20,15),m(21,5),m(21,55),m(8,30)], dur:75, nos:['JL 6101','JL 6103','JL 6105','JL 6107','JL 6109','JL 6111','JL 6113','JL 6115','JL 6117','JL 6119','JL 6121','JL 6123','JL 6125','JL 6127','JL 6129','JL 6131'], partner:null, prices:{e:12000,pe:null,bc:24000,fc:34000}, domestic:true },
  NGO: { ac:[15,15], outDeps:[m(6,0),m(22,25)], inArrs:[m(12,50),m(7,0)], dur:50, nos:['JL 6201','JL 6203'], partner:null, prices:{e:8000,pe:null,bc:16000,fc:22000}, domestic:true },
  CTS: { ac:[14,14,15,15,15,14,14,14,14,14,15,15,14,15,15,14,14,14], outDeps:[m(6,15),m(7,30),m(8,5),m(8,50),m(9,50),m(10,50),m(11,45),m(12,40),m(13,35),m(14,25),m(15,25),m(16,20),m(17,20),m(18,35),m(19,35),m(20,40),m(21,35),m(22,30)], inArrs:[m(11,10),m(11,50),m(12,40),m(14,0),m(14,35),m(6,35),m(15,45),m(16,40),m(17,35),m(18,25),m(19,25),m(20,20),m(21,20),m(22,35),m(23,35),m(7,55),m(8,55),m(10,35)], dur:100, nos:['JL 6501','JL 6503','JL 6505','JL 6507','JL 6509','JL 6511','JL 6513','JL 6515','JL 6517','JL 6519','JL 6521','JL 6523','JL 6525','JL 6527','JL 6529','JL 6531','JL 6533','JL 6535'], partner:null, prices:{e:18000,pe:null,bc:36000,fc:50000}, domestic:true },
};

// ── JAL direct NRT↔dest builder — mirrors buildDirect's structure/timing
// logic exactly, without the KIX/partner/via-connection branches this pass
// doesn't model for JAL. Cards carry the same segments/layovers shape so they
// render through the existing itinerary-view.js path unmodified. ─────────────
// nrtGateOut/nrtGateIn label gates "(ANA)"/"(Star Alliance)" since they were
// written before JAL existed in this model — relabel for JAL's own cards
// rather than touching the shared helper ANA's own rendering still relies on.
function jalGateLabel(raw, code) {
  // JAL parks at its own oneworld gates (see js/airport-layout.js POOLS), not ANA's numbers
  if (code) {
    const r = region(code), h = hashN(code);
    if (r === 'DOMESTIC') return `T1 Domestic, Gate ${1 + h % 37} (JAL)`;
    if (r === 'NA')   return `T4, Gate ${148 + h % 10} (JAL)`;
    if (r === 'ASIA') return `T3, Gate ${102 + h % 28} (JAL)`;
    return `T5, Gate ${186 + h % 10} (JAL)`;
  }
  return raw.replace(/\(ANA\)$/, '(JAL)').replace(/\(Star Alliance\)$/, '(JAL)');
}

function buildJalDirect(code, s, outbound) {
  const tz = TZ[code] || 0;
  const results = [];
  const count = s.outDeps.length; // every scheduled slot is searchable (was capped at 3)
  for (let i = 0; i < count; i++) {
    const ac = s.ac[i] || s.ac[0];
    const cabin = cabinStr(ac);
    const prices = {...s.prices};
    if (!ACFT[ac].hasPe) prices.pe = null;
    if (!ACFT[ac].hasFc) prices.fc = null;
    const dep = outbound ? s.outDeps[i] : s.inArrs[i];
    let depLocal, arrLocal, plusDays = 0;
    if (outbound) {
      const rawArr = dep + s.dur + (tz - 9) * 60;
      arrLocal = toHHMM(rawArr); plusDays = Math.floor(rawArr / 1440); depLocal = toHHMM(dep);
    } else {
      const rawDep = dep - s.dur + (tz - 9) * 60;
      depLocal = toHHMM(rawDep); arrLocal = toHHMM(dep); plusDays = Math.floor((s.dur - (tz - 9) * 60) / 1440);
    }
    const flightNo = outbound ? s.nos[i] : inboundNo(s.nos[i]);
    const acName = ACFT[ac].name;
    const nrtGateOutJal = jalGateLabel(nrtGateOut(code), code);
    const nrtGateInJal  = jalGateLabel(nrtGateIn(code, false), code);
    const termOut = outbound ? 'Tokyo Mega Hub (NRT) — '+nrtGateOutJal : `${AIRPORTS[code]?.city||code} (${code}) — ${worldTerm(code)}`;
    const termDest = outbound ? `${AIRPORTS[code]?.city||code} (${code}) — ${worldTerm(code)}` : 'Tokyo Mega Hub (NRT)';
    results.push({
      tag: null, direct:true,
      operator:'JAL', flightOut:flightNo, flightIn:'—',
      depLocal, arrHub:toHHMM(dep), hubDep:outbound ? toHHMM(dep) : '—',
      arrDest:arrLocal, seg1Time:outbound?'—':durStr(s.dur), seg2Time:outbound?durStr(s.dur):'—',
      transitTime:'—', totalTime:durStr(s.dur), aircraft1:acName, aircraft2:acName,
      cabinOut:cabin, cabinIn:cabin,
      termOut,
      termHub1: outbound ? 'Tokyo Mega Hub (NRT) — '+nrtGateOutJal : 'Tokyo Mega Hub (NRT) — '+nrtGateInJal,
      termHub2: outbound ? 'Tokyo Mega Hub (NRT) — '+nrtGateOutJal : '—',
      termDest,
      transfer:'Direct service — no transfer required', mct:'Direct flight',
      note: plusDays > 0 ? `+${plusDays} day${plusDays>1?'s':''}` : null, prices,
      segments: [ outbound
        ? mkLeg('NRT', code, flightNo, 'JAL', acName, cabin, depLocal, termOut, arrLocal, termDest, durStr(s.dur))
        : mkLeg(code, 'NRT', flightNo, 'JAL', acName, cabin, depLocal, termOut, arrLocal, termDest, durStr(s.dur))
      ],
      layovers: [],
    });
  }
  return results.length > 0 ? results : null;
}

// ── KIX Schedule (ANA-operated) ───────────────────────────────────────────────
const KIX_SCHEDULE = {
  // ── Domestic ─────────────────────────────────────────────────────────────
  OKA: { ac:[6,7,7,7,7,6], outDeps:[m(5,50),m(9,0),m(12,15),m(15,35),m(19,5),m(22,30)], inArrs:[m(9,50),m(13,0),m(16,15),m(19,35),m(8,10),m(6,30)], dur:100, nos:['NH 9051','NH 9053','NH 9055','NH 9057','NH 9059','NH 9061'], partner:null, prices:{e:20000,pe:null,bc:40000,fc:56000}, domestic:true },
  CTS: { ac:[7,7,7,7,6,6,6,6,7,7], outDeps:[m(5,55),m(7,45),m(9,5),m(10,55),m(12,45),m(14,35),m(16,25),m(18,45),m(20,35),m(22,25)], inArrs:[m(10,35),m(12,25),m(13,45),m(15,35),m(17,25),m(7,0),m(21,5),m(23,25),m(8,30),m(19,5)], dur:120, nos:['NH 9401','NH 9403','NH 9405','NH 9407','NH 9409','NH 9411','NH 9413','NH 9415','NH 9417','NH 9419'], partner:null, prices:{e:22000,pe:null,bc:44000,fc:60000}, domestic:true },
  FUK: { ac:[7,7,7,7,7,6], outDeps:[m(6,0),m(8,45),m(10,55),m(13,55),m(16,55),m(20,50)], inArrs:[m(8,50),m(11,35),m(13,45),m(16,45),m(19,45),m(10,0)], dur:65,  nos:['NH 9101','NH 9103','NH 9105','NH 9107','NH 9109','NH 9111'], partner:null, prices:{e:12000,pe:null,bc:24000,fc:null}, domestic:true },
  NGO: { ac:[7], outDeps:[m(21,10)], inArrs:[m(7,0)], dur:50, nos:['NH 9301'], partner:null, prices:{e:11000,pe:null,bc:22000,fc:null}, domestic:true },
  // ── North America — B787-9 1× daily ──────────────────────────────────────
  JFK: { ac:[3], outDeps:[m(7,25)], inArrs:[m(23,55)], dur:820, nos:['NH 8009'], partner:'United', partnerNo:'UA 80', prices:{e:148000,pe:295000,bc:748000,fc:null} },
  LAX: { ac:[3], outDeps:[m(21,15)], inArrs:[m(19,55)], dur:620, nos:['NH 8005'], partner:'United', partnerNo:'UA 8837', prices:{e:135000,pe:268000,bc:698000,fc:null} },
  HNL: { ac:[3], outDeps:[m(20,5)], inArrs:[m(12,45)], dur:455, nos:['NH 8003'], partner:'United', partnerNo:'UA 8890', prices:{e:88000,pe:175000,bc:448000,fc:null} },
  ORD: { ac:[3], outDeps:[m(8,35)], inArrs:[m(11,55)], dur:760, nos:['NH 8101'], partner:'United', partnerNo:'UA 8881', prices:{e:128000,pe:255000,bc:648000,fc:null} },
  SFO: { ac:[3], outDeps:[m(12,5)], inArrs:[m(23,55)], dur:600, nos:['NH 8001'], partner:'United', partnerNo:'UA 8037', prices:{e:135000,pe:268000,bc:698000,fc:null} },
  YVR: { ac:[3], outDeps:[m(13,40)], inArrs:[m(23,30)], dur:600, nos:['NH 8117'], partner:'Air Canada', partnerNo:'AC 85', prices:{e:125000,pe:248000,bc:628000,fc:null} },
  SEA: { ac:[3], outDeps:[m(5,35)], inArrs:[m(16,15)], dur:570, nos:['NH 8007'], partner:null, prices:{e:122000,pe:245000,bc:618000,fc:null} },
  YYZ: { ac:[3], outDeps:[m(14,15)], inArrs:[m(18,35)], dur:790, nos:['NH 8119'], partner:'Air Canada', partnerNo:'AC 83', prices:{e:138000,pe:275000,bc:698000,fc:null} },
  IAH: { ac:[3], outDeps:[m(6,55)], inArrs:[m(13,25)], dur:855, nos:['NH 8121'], partner:'United', partnerNo:'UA 7838', prices:{e:128000,pe:255000,bc:648000,fc:null} },
  // ── Europe — B787-9 1× daily ─────────────────────────────────────────────
  LHR: { ac:[3], outDeps:[m(8,30)], inArrs:[m(12,50)], dur:790, nos:['NH 8201'], partner:null, prices:{e:152000,pe:305000,bc:768000,fc:null} },
  CDG: { ac:[3], outDeps:[m(15,15)], inArrs:[m(19,25)], dur:785, nos:['NH 8203'], partner:null, prices:{e:152000,pe:305000,bc:768000,fc:null} },
  FRA: { ac:[3], outDeps:[m(14,30)], inArrs:[m(18,30)], dur:780, nos:['NH 8205'], partner:'Lufthansa', partnerNo:'LH 8715', prices:{e:148000,pe:295000,bc:748000,fc:null} },
  // ── Europe — B787-9 1× daily ─────────────────────────────────────────────
  MUC: { ac:[3], outDeps:[m(8,50)], inArrs:[m(12,50)], dur:780, nos:['NH 8209'], partner:'Lufthansa', partnerNo:'LH 8723', prices:{e:148000,pe:295000,bc:748000,fc:null} },
  IST: { ac:[3], outDeps:[m(5,5)], inArrs:[m(7,5)], dur:720, nos:['NH 8217'], partner:'Turkish Airlines', partnerNo:'TK 851', prices:{e:145000,pe:290000,bc:738000,fc:null} },
  // ── Oceania — B787-9 ─────────────────────────────────────────────────────
  SYD: { ac:[3], outDeps:[m(5,10)], inArrs:[m(7,25)], dur:580, nos:['NH 8891'], partner:'Air New Zealand', partnerNo:'NZ 891', prices:{e:108000,pe:215000,bc:548000,fc:null} },
  AKL: { ac:[3], outDeps:[m(16,0)], inArrs:[m(16,0)], dur:660, nos:['NH 8893'], partner:'Air New Zealand', partnerNo:'NZ 8091', prices:{e:112000,pe:225000,bc:568000,fc:null}, days:[1,3,5,0] },
  // ── Asia trunk — B787-10 3× daily ────────────────────────────────────────
  HKG: { ac:[10,10,10], outDeps:[m(5,15),m(8,30),m(20,15)], inArrs:[m(23,50),m(15,30),m(19,15)], dur:180, nos:['NH 8441','NH 8443','NH 8445'], partner:null, prices:{e:42000, pe:82000, bc:248000,fc:null} },
  SIN: { ac:[10,10,10], outDeps:[m(5,0),m(7,20),m(14,35)], inArrs:[m(19,30),m(13,15),m(5,5)], dur:390, nos:['NH 8471','NH 8473','NH 8475'], partner:'Singapore Airlines',partnerNo:'SQ 611', prices:{e:52000,pe:102000,bc:308000,fc:null} },
  BKK: { ac:[10,10,10], outDeps:[m(5,15),m(8,55),m(17,45)], inArrs:[m(9,45),m(23,15),m(6,15)], dur:330, nos:['NH 8481','NH 8483','NH 8485'], partner:'Thai Airways', partnerNo:'TG 8640', prices:{e:45000,pe:88000, bc:265000,fc:null} },
  ICN: { ac:[10,10,10], outDeps:[m(5,55),m(7,25),m(11,40)], inArrs:[m(13,25),m(11,45),m(17,15)], dur:100, nos:['NH 8401','NH 8403','NH 8405'], partner:null, prices:{e:28000, pe:55000, bc:168000,fc:null} },
  TPE: { ac:[10,10,10], outDeps:[m(9,10),m(14,45),m(17,15)], inArrs:[m(20,15),m(21,50),m(23,20)], dur:150, nos:['NH 8421','NH 8423','NH 8425'], partner:'EVA Air', partnerNo:'BR 117', prices:{e:35000, pe:68000, bc:205000,fc:null} },
  // ── Asia — B787-8 1× daily ──
  PEK: { ac:[5], outDeps:[m(10,10)], inArrs:[m(17,10)], dur:180, nos:['NH 8451'], partner:'Air China', partnerNo:'CA 419', prices:{e:38000, pe:75000, bc:225000,fc:null} },
  PVG: { ac:[5], outDeps:[m(22,30)], inArrs:[m(5,40)], dur:150, nos:['NH 8461'], partner:'Air China', partnerNo:'CA 8935', prices:{e:35000, pe:68000, bc:205000,fc:null} },
  PUS: { ac:[5], outDeps:[m(8,50)], inArrs:[m(11,40)], dur:55, nos:['NH 8415'], partner:null, prices:{e:18000, pe:35000, bc:108000,fc:null} },
  GMP: { ac:[5], outDeps:[m(15,25)], inArrs:[m(11,45)], dur:100, nos:['NH 8411'], partner:null, prices:{e:28000, pe:55000, bc:168000,fc:null} },
  MNL: { ac:[5], outDeps:[m(20,5)], inArrs:[m(5,35)], dur:240, nos:['NH 8491'], partner:null, prices:{e:40000, pe:78000, bc:238000,fc:null} },
  HAN: { ac:[5], outDeps:[m(5,50)], inArrs:[m(17,20)], dur:300, nos:['NH 8511'], partner:null, prices:{e:42000, pe:82000, bc:252000,fc:null} },
  SGN: { ac:[5], outDeps:[m(6,0)], inArrs:[m(18,30)], dur:330, nos:['NH 8521'], partner:null, prices:{e:48000,pe:95000, bc:285000,fc:null} },
  CGK: { ac:[5], outDeps:[m(10,5)], inArrs:[m(17,35)], dur:420, nos:['NH 8531'], partner:null, prices:{e:55000,pe:108000,bc:328000,fc:null} },
  KUL: { ac:[5], outDeps:[m(12,5)], inArrs:[m(18,35)], dur:390, nos:['NH 8501'], partner:null, prices:{e:52000,pe:102000,bc:308000,fc:null} },
  DEL: { ac:[5], outDeps:[m(15,35)], inArrs:[m(8,5)], dur:450, nos:['NH 8541'], partner:'Air India', partnerNo:'AI 9307', prices:{e:62000,pe:122000,bc:375000,fc:null} },
};

// ── KIX Partner ops (partner-operated at KIX) ─────────────────────────────────
const KIX_PARTNER_OPS = {
  EWR: { name:'United Airlines',  nos:['UA 7832'], outDeps:[m(15, 0)], inArrs:[m(19,50)], dur:820, acName:'Boeing 787-9',  prices:{e:138000,pe:null,bc:698000,fc:null} },
  DEN: { name:'United Airlines',  nos:['UA 7835'], outDeps:[m(15,30)], inArrs:[m(15, 0)], dur:660, acName:'Boeing 787-9',  prices:{e:122000,pe:null,bc:618000,fc:null} },
  IAD: { name:'United Airlines',  nos:['UA 7803'], outDeps:[m(15, 0)], inArrs:[m(20,50)], dur:850, acName:'Boeing 787-9',  prices:{e:138000,pe:null,bc:698000,fc:null} },
  YUL: { name:'Air Canada',          nos:['AC 8007','AC 8009','AC 8011','AC 8013'], outDeps:[m(7,0),m(11,0),m(15,30),m(21,0)], inArrs:[m(6,30),m(10,30),m(22,20),m(2,30)], dur:880, acName:'Boeing 787-9',     prices:{e:138000,pe:null,bc:698000,fc:null} },
  SIN: { name:'Singapore Airlines',  nos:['SQ 611'],  outDeps:[m(12, 0)], inArrs:[m( 2, 0)], dur:390, acName:'Airbus A350-900',  prices:{e:58000, pe:null,bc:348000,fc:null} },
  BKK: { name:'Thai Airways',        nos:['TG 8640'], outDeps:[m(12,30)], inArrs:[m( 0,30)], dur:330, acName:'Boeing 777-300ER', prices:{e:48000, pe:null,bc:288000,fc:null} },
  PEK: { name:'Air China',           nos:['CA 419'],  outDeps:[m(10, 0)], inArrs:[m(16,45)], dur:180, acName:'Airbus A330-200',  prices:{e:35000, pe:null,bc:208000,fc:null} },
  PVG: { name:'Air China',           nos:['CA 8935'], outDeps:[m( 9,30)], inArrs:[m(15,15)], dur:150, acName:'Boeing 737 MAX',   prices:{e:32000, pe:null,bc:192000,fc:null} },
  TPE: { name:'EVA Air',             nos:['BR 117'],  outDeps:[m(11, 0)], inArrs:[m(16,45)], dur:150, acName:'Boeing 787-9',     prices:{e:32000, pe:null,bc:192000,fc:null} },
};

// ── Fifth-freedom flights ─────────────────────────────────────────────────────
// Own-metal flights between two foreign airports, flown by aircraft that arrive
// from Tokyo. `chain` ties each one to the NRT↔via rotation that feeds it: the
// aircraft lands at `via` from NRT, flies the freedom legs in the listed order,
// then flies back to NRT — tools/build-schedule.js times the whole cycle.
// Times follow the schedule convention: minutes on the JST clock, departure from
// `via` (outDeps) and arrival back at `via` (inArrs).
const FREEDOM_OPS = {
  'IAH-GRU': { carrier:'ANA', via:'IAH', dest:'GRU', chainAc:12, chainPos:0, ac:[12], outDeps:[m(13,10)], inArrs:[m(14,55)],  dur:595, nos:['NH 251'], prices:{e:98000, pe:195000, bc:520000, fc:1280000} },
  'IAH-EZE': { carrier:'ANA', via:'IAH', dest:'EZE', chainAc:12, chainPos:1, ac:[12], outDeps:[m(11,45)], inArrs:[m(14,10)], dur:635, nos:['NH 253'], prices:{e:108000, pe:215000, bc:565000, fc:1380000} },
  'IAH-BSB': { carrier:'ANA', via:'IAH', dest:'BSB', chainAc:3,  chainPos:0, ac:[3],  outDeps:[m(11,55)], inArrs:[m(7,55)], dur:540, nos:['NH 255'], prices:{e:92000, pe:185000, bc:495000, fc:null} },
  'IAH-SCL': { carrier:'ANA', via:'IAH', dest:'SCL', chainAc:3,  chainPos:1, ac:[3],  outDeps:[m(10,0)], inArrs:[m(7,25)],dur:580, nos:['NH 257'], prices:{e:102000, pe:205000, bc:545000, fc:null} },
  'DFW-GIG': { carrier:'JAL', via:'DFW', dest:'GIG', chainAc:2,  chainPos:0, ac:[2],  outDeps:[m(8,15)], inArrs:[m(14,0)], dur:605, nos:['JL 205'], prices:{e:105000, pe:210000, bc:560000, fc:1350000} },
};
function freedomOps(carrier) { return Object.values(FREEDOM_OPS).filter(o => !carrier || o.carrier === carrier); }

// ── Terminal / Gate helpers ──────────────────────────────────────────────────
const NA_CODES = new Set([
  'JFK','LAX','SFO','ORD','SEA','IAH','BOS','IAD','DEN','DTW','ATL','DFW','MSP','SAN','HNL','EWR',
  'YVR','YYZ','YYC','YUL','MEX','PHL','LAS','SLC','PHX','CLT','PDX','MTY','SJC','PTY','MIA','MCO',
  'IND','STL','MCI','ANC','AUS',
]);
const ASIA_CODES = new Set([
  'PEK','PVG','HKG','ICN','GMP','SIN','TPE','TSA','BKK','MNL','CGK','KUL','SGN','HAN','DEL','BOM','BLR','HYD','GUM',
  'CAN','SZX','MFM','HGH','PUS','TSN','DAC','KHI','CTU','XIY','CEB','SUB',
  'TAE','KWJ','CJU','HKT','KHH','RGN','KTM','MLE','CMB','ULN','PNH','VTE','DPS',
]);
const DOMESTIC_CODES = new Set(['OKA','FUK','ITM','NGO','CTS','KIX']);

function region(code) {
  if (NA_CODES.has(code))       return 'NA';
  if (DOMESTIC_CODES.has(code)) return 'DOMESTIC';
  if (ASIA_CODES.has(code))     return 'ASIA';
  return 'EU';
}

function hashN(code) {
  let h = 5381;
  for (let i = 0; i < code.length; i++) h = ((h << 5) + h) ^ code.charCodeAt(i);
  return Math.abs(h);
}

const GATE_IN_TABLE = {
  OKA:38, FUK:42, ITM:46, NGO:50, CTS:54,
  JFK:130,LAX:131,SFO:132,ORD:133,SEA:134,HNL:135,BOS:136,IAH:137,YVR:138,YYZ:139,
  IAD:130,DTW:131,MSP:132,ATL:133,DFW:134,DEN:135,SAN:136,YYC:137,YUL:138,MEX:139,
  PHL:130,LAS:131,SLC:132,PHX:133,CLT:134,PDX:135,MTY:136,SJC:137,PTY:138,
  IND:130,STL:131,MCI:132,ANC:133,AUS:134,
  EWR:140,
  PEK:74,PVG:75,HKG:76,ICN:77,GMP:77,SIN:78,TPE:79,BKK:80,MNL:81,CGK:82,KUL:83,
  SGN:84,HAN:85,DEL:86,BOM:87,BLR:88,HYD:89,GUM:90,
  CAN:91,SZX:92,MFM:93,HGH:94,PUS:74,TSN:75,DAC:76,KHI:77,CTU:78,XIY:79,
  CEB:80,SUB:81,TAE:82,KWJ:83,CJU:84,HKT:85,KHH:86,RGN:87,KTM:88,MLE:89,
  CMB:90,ULN:91,PNH:92,VTE:93,DPS:95,
  LHR:168,CDG:169,FRA:170,MUC:171,IST:172,SYD:173,HEL:174,BRU:175,ARN:176,
  MXP:168,WAW:169,VIE:170,ZRH:171,GVA:172,FCO:173,
  DOH:174,AUH:175,DXB:176,CAI:177,ADD:168,MEL:170,BNE:171,PER:172,AKL:173,CNS:174,
};

const GATE_OUT_TABLE = {
  OKA:38, FUK:42, ITM:46, NGO:50, CTS:54,
  JFK:130,LAX:131,SFO:132,ORD:133,SEA:134,HNL:135,BOS:136,IAH:137,YVR:138,YYZ:139,
  IAD:130,DTW:131,MSP:132,ATL:133,DFW:134,DEN:135,SAN:136,YYC:137,YUL:138,MEX:139,
  PHL:130,LAS:131,SLC:132,PHX:133,CLT:134,PDX:135,MTY:136,SJC:137,PTY:138,
  IND:130,STL:131,MCI:132,ANC:133,AUS:134,
  PEK:74,PVG:75,HKG:76,ICN:77,GMP:77,SIN:78,TPE:79,BKK:80,MNL:81,CGK:82,KUL:83,
  SGN:84,HAN:85,DEL:86,BOM:87,BLR:88,HYD:89,GUM:90,
  CAN:91,SZX:92,MFM:93,HGH:94,PUS:74,TSN:75,DAC:76,KHI:77,CTU:78,XIY:79,
  CEB:80,SUB:81,TAE:82,KWJ:83,CJU:84,HKT:85,KHH:86,RGN:87,KTM:88,MLE:89,
  CMB:90,ULN:91,PNH:92,VTE:93,DPS:95,
  LHR:168,CDG:169,FRA:170,MUC:171,IST:172,SYD:173,HEL:174,BRU:175,ARN:176,
  MXP:168,WAW:169,VIE:170,ZRH:171,GVA:172,FCO:173,
  DOH:174,AUH:175,DXB:176,CAI:177,ADD:168,MEL:170,BNE:171,PER:172,AKL:173,CNS:174,
};

const GATE_PARTNER_TABLE = {
  EWR:140,ORD:141,IAH:142,SEA:143,SFO:144,LAX:145,DEN:146,IAD:147,HNL:140,
  YVR:141,YYZ:142,YUL:143,
  ICN:91,PUS:92,PEK:93,PVG:94,CAN:95,SIN:96,TPE:97,BKK:98,DEL:99,
  FRA:177,MUC:178,IST:179,WAW:180,ZRH:181,FCO:182,VIE:183,
  SYD:177,AKL:178,
};

function nrtGateIn(code, isPartner) {
  const r = region(code);
  if (r === 'DOMESTIC') {
    const g = GATE_IN_TABLE[code];
    return g ? `T2 Domestic, Gate ${g} (ANA)` : `T2 Domestic, Gate ${38 + hashN(code) % 36} (ANA)`;
  }
  if (isPartner) {
    const g = GATE_PARTNER_TABLE[code];
    if (g) {
      if (r === 'NA')   return `T4, Gate ${g} (Star Alliance Partner)`;
      if (r === 'ASIA') return `T3, Gate ${g}`;
      return `T5, Gate ${g} (Star Alliance Partner)`;
    }
    if (r === 'NA')   return `T4, Gate ${140 + hashN(code) % 8} (Star Alliance Partner)`;
    if (r === 'ASIA') return `T3, Gate ${88 + hashN(code) % 12}`;
    return `T5, Gate ${177 + hashN(code) % 7} (Star Alliance Partner)`;
  }
  const g = GATE_IN_TABLE[code];
  if (g) {
    if (r === 'NA')   return `T4, Gate ${g} (ANA)`;
    if (r === 'ASIA') return `T3, Gate ${g} (ANA)`;
    return `T5, Gate ${g} (Star Alliance)`;
  }
  if (r === 'NA')   return `T4, Gate ${130 + hashN(code) % 10} (ANA)`;
  if (r === 'ASIA') return `T3, Gate ${74 + hashN(code) % 22} (ANA)`;
  return `T5, Gate ${168 + hashN(code) % 9} (Star Alliance)`;
}

function nrtGateOut(code) {
  const r = region(code);
  if (r === 'DOMESTIC') {
    const g = GATE_OUT_TABLE[code];
    return g ? `T2 Domestic, Gate ${g} (ANA)` : `T2 Domestic, Gate ${38 + hashN(code) % 36} (ANA)`;
  }
  const g = GATE_OUT_TABLE[code];
  if (g) {
    if (r === 'NA')   return `T4, Gate ${g} (ANA)`;
    if (r === 'ASIA') return `T3, Gate ${g} (ANA)`;
    return `T5, Gate ${g} (Star Alliance)`;
  }
  if (r === 'NA')   return `T4, Gate ${130 + hashN(code) % 10} (ANA)`;
  if (r === 'ASIA') return `T3, Gate ${74 + hashN(code) % 22} (ANA)`;
  return `T5, Gate ${168 + hashN(code) % 9} (Star Alliance)`;
}

function transferPath(fromCode, toCode) {
  const r1 = region(fromCode), r2 = region(toCode);
  if (r1 === 'DOMESTIC' || r2 === 'DOMESTIC') {
    if (r1 === r2) return 'Same domestic terminal (~5 min walk)';
    return 'People Mover: T1/T2 domestic → international terminal (~12 min)';
  }
  if (r1 === r2) {
    if (r1 === 'ASIA') return 'T3 → same satellite (~5 min walk)';
    if (r1 === 'NA')   return 'T4 → same terminal (~4 min walk)';
    return 'T5 → same terminal (~4 min walk)';
  }
  if ((r1 === 'NA' && r2 === 'EU') || (r1 === 'EU' && r2 === 'NA'))
    return 'People Mover spur: T4 ↔ T5 (~7 min)';
  return 'People Mover: Terminal Station → Underground → other Terminal (~12 min)';
}

function mctLabel(fromCode, toCode) {
  const r1 = region(fromCode), r2 = region(toCode);
  const mct = (r1 === r2) ? 70 : 90;
  return `Min. connection time: ${mct} min  ·  Recommended: ${mct + 60}min+`;
}

const WORLD_TERMINAL = {
  OKA:'Main Terminal', FUK:'Domestic Terminal', ITM:'South Building', NGO:'Terminal 1', CTS:'Domestic Terminal', KIX:'International Terminal (Hub)',
  TSA:'Terminal 1',
  JFK:'Terminal 7', LAX:'Tom Bradley TBIT', SFO:'Terminal I', ORD:'Terminal 5',
  SEA:'North Satellite', IAH:'Terminal E', BOS:'Terminal E', IAD:'Terminal B',
  DTW:'McNamara Terminal', ATL:'Terminal F', DFW:'Terminal D', DEN:'Terminal B (Intl)',
  SAN:'Terminal 2', HNL:'International Terminal', YVR:'International Terminal',
  YYZ:'Terminal 1', YYC:'International Terminal', YUL:'Terminal 3', MEX:'Terminal 2',
  PHL:'Terminal A (Intl)', LAS:'Terminal 3', SLC:'Terminal 1 (Intl)', PHX:'Terminal 4',
  CLT:'Terminal E', PDX:'International Terminal', MTY:'Terminal B',
  SJC:'Terminal B', PTY:'Terminal 2', MIA:'North Terminal', MCO:'Terminal B',
  IND:'Terminal A', STL:'Terminal 1', MCI:'Terminal B', ANC:'Main Terminal', AUS:'Barbara Jordan Terminal',
  LHR:'Terminal 2', CDG:'Terminal 2G', FRA:'Terminal 1 B-Gates', MUC:'Terminal 2',
  IST:'Main International Terminal', AMS:'Pier H', BRU:'Terminal B',
  ZRH:'Terminal E', VIE:'Terminal 3', FCO:'Terminal 3', ARN:'Terminal 5',
  HEL:'Terminal 2', WAW:'Terminal A', GVA:'Terminal 1',
  MXP:'Terminal 1', DUB:'Terminal 2', CPH:'Terminal 3 (Intl)', OSL:'Terminal 2',
  LIS:'Terminal 1', BCN:'Terminal 1', MAD:'Terminal 4S', ATH:'Main Terminal',
  BUD:'Terminal 2B', ZAG:'Terminal 2', PRG:'Terminal 2', BER:'Terminal 1',
  DOH:'Concourse D', AUH:'Terminal 1', DXB:'Terminal 3', CAI:'Terminal 2', ADD:'Terminal 2',
  JNB:'Terminal A', SYD:'Terminal 1 (Intl)', MEL:'Terminal 2', BNE:'International Terminal',
  PER:'Terminal 1', AKL:'International Terminal', CNS:'Terminal 1',
  PEK:'Terminal 3', PVG:'Terminal 2', HKG:'Terminal 1', ICN:'Terminal 1', GMP:'International Terminal',
  SIN:'Terminal 1', TPE:'Terminal 2', BKK:'Suvarnabhumi Terminal', MNL:'Terminal 1',
  CGK:'Terminal 3', KUL:'KLIA Main Terminal', SGN:'Terminal 2', HAN:'Terminal 2', DPS:'International Terminal',
  DEL:'Terminal 3', BOM:'Terminal 2', BLR:'Terminal 2', HYD:'Terminal 1', GUM:'Main Terminal',
  CAN:'Terminal 2', SZX:'Terminal 3', MFM:'Main Terminal', HGH:'Terminal 3',
  PUS:'International Terminal', TSN:'Terminal 2', CTU:'Terminal T2', XIY:'Terminal 3',
  DAC:'Terminal 1', KHI:'Terminal 1', CEB:'Terminal 2', SUB:'Terminal 2',
  TAE:'Main Terminal', KWJ:'Main Terminal', CJU:'International Terminal',
  HKT:'Main Terminal', KHH:'Terminal 1', RGN:'Terminal 1', KTM:'Terminal 2',
  MLE:'Main Terminal', CMB:'Terminal 2', ULN:'Terminal 2', PNH:'Terminal 1',
  VTE:'Main Terminal',
};

function worldTerm(code) { return WORLD_TERMINAL[code] || 'International Terminal'; }

// ── Time helpers ─────────────────────────────────────────────────────────────
function toHHMM(mins) {
  const n = ((mins % 1440) + 1440) % 1440;
  return String(Math.floor(n / 60)).padStart(2,'0') + ':' + String(n % 60).padStart(2,'0');
}
function durStr(mins) {
  return `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2,'0')}m`;
}
function inboundNo(outNo) {
  return outNo.replace(/(\d+)$/, n => Number(n) + 1);
}

// ── Segment/layover model for the expanded itinerary view ─────────────────────
// Every card gets a `segments` array (one entry per REAL flight leg, in order)
// and a `layovers` array (one entry per stop BETWEEN legs, length = segments-1).
// This replaces the old approach of merging a hub transit into an adjacent
// segment's duration, which is what caused stops to be mislabeled (e.g. a KIX
// transit reported as NRT) — every real stop now gets its own honest entry.
function mkLeg(from, to, flightNo, operator, aircraft, cabin, depTime, depTerm, arrTime, arrTerm, duration, codeshare) {
  return { from, to, flightNo, operator, aircraft, cabin, depTime, depTerm, arrTime, arrTerm, duration, codeshare: codeshare || null };
}
function mkStop(code, wait, hubLabel, detail, note, overnight) {
  const ap = AIRPORTS[code];
  return { code, label: ap ? `${ap.city} (${code})` : code, wait, hubLabel, detail, note: note || null, overnight: !!overnight };
}

// ── Price helpers ─────────────────────────────────────────────────────────────
function connectPrices(p1, p2) {
  const merge = (a, b) => (a && b) ? Math.round((a + b) * 0.82) :
                           (a || b) ? Math.round((a || b) * 1.1) : null;
  return { e:merge(p1.e,p2.e), pe:merge(p1.pe,p2.pe), bc:merge(p1.bc,p2.bc), fc:merge(p1.fc,p2.fc) };
}

// ── Via-connection builders ───────────────────────────────────────────────────
function buildViaFromHub(destCode, via) {
  const s = SCHEDULE[via.viaCode];
  if (!s) return null;
  const tzVia  = TZ[via.viaCode] || 0;
  const tzDest = TZ[destCode]    || 0;
  const CONN   = 75;
  const results = [];
  for (let i = 0; i < s.outDeps.length && results.length < 3; i++) {
    const nrtDep      = s.outDeps[i];
    const viaArrLocal = nrtDep + s.dur + (tzVia - 9) * 60;
    const viaDepLocal = viaArrLocal + CONN;
    const destArrLocal = viaDepLocal + via.dur + (tzDest - tzVia) * 60;
    const totalDur    = s.dur + CONN + via.dur;
    const ac          = s.ac[i] || s.ac[0];
    const plusDays    = Math.floor(destArrLocal / 1440);
    const hubCity = AIRPORTS[via.viaCode]?.city || via.viaCode;
    const termOut   = `Tokyo Mega Hub (NRT) — ${nrtGateOut(via.viaCode)}`;
    const termHub1  = `${hubCity} (${via.viaCode}) — International Terminal`;
    const termHub2  = `${hubCity} (${via.viaCode}) — International Terminal`;
    const termDest  = `${AIRPORTS[destCode]?.city || destCode} (${destCode}) — ${worldTerm(destCode)}`;
    const transfer  = via.freedom ? `ANA through-service — same aircraft continues from ${hubCity}` : `Connect in ${hubCity} (${via.viaCode}) — ${via.note}`;
    const seg2Operator = via.freedom ? 'ANA' : via.partner;
    results.push({
      tag: i === 0 ? 'recommended' : null, direct:false,
      operator: via.freedom ? 'ANA' : `ANA / ${via.partner}`,
      _seg1Label:`NRT → ${via.viaCode}`, _seg2Label:`${via.viaCode} → ${destCode}`,
      _hubLabel:`${(hubCity).toUpperCase()} (${via.viaCode})`,
      flightOut:s.nos[i], flightIn:via.partnerNo,
      depLocal:toHHMM(nrtDep), arrHub:toHHMM(viaArrLocal), hubDep:toHHMM(viaDepLocal), arrDest:toHHMM(destArrLocal),
      seg1Time:durStr(s.dur), seg2Time:durStr(via.dur), transitTime:durStr(CONN), totalTime:durStr(totalDur),
      aircraft1:ACFT[ac].name, aircraft2:ACFT[ac].name, cabinOut:cabinStr(ac), cabinIn:cabinStr(ac),
      termOut, termHub1, termHub2, termDest,
      transfer,
      mct: via.freedom ? `Aircraft turn at ${hubCity} — approx. ${CONN} min · No terminal change required` : `Min. connection time at ${hubCity}: 60 min  ·  Recommended: 90min+`,
      note: plusDays > 0 ? `+${plusDays} day${plusDays>1?'s':''}` : null,
      prices:s.prices,
      segments: [
        mkLeg('NRT', via.viaCode, s.nos[i], 'ANA', ACFT[ac].name, cabinStr(ac), toHHMM(nrtDep), termOut, toHHMM(viaArrLocal), termHub1, durStr(s.dur)),
        mkLeg(via.viaCode, destCode, via.partnerNo, seg2Operator, via.freedom ? ACFT[ac].name : (via.acName || '—'), via.freedom ? cabinStr(ac) : 'Economy · Business', toHHMM(viaDepLocal), termHub2, toHHMM(destArrLocal), termDest, durStr(via.dur)),
      ],
      layovers: [ mkStop(via.viaCode, durStr(CONN), `${hubCity.toUpperCase()} (${via.viaCode})`, transfer,
        via.freedom ? `Aircraft turn at ${hubCity} — no terminal change required` : `Min. connection time at ${hubCity}: 60 min · Recommended: 90min+`) ],
    });
  }
  return results.length > 0 ? results : null;
}

function buildViaToHub(fromCode, via) {
  const s = SCHEDULE[via.viaCode];
  if (!s) return null;
  const tzFrom = TZ[fromCode]    || 0;
  const tzVia  = TZ[via.viaCode] || 0;
  const CONN   = 75;
  const results = [];
  for (let i = 0; i < s.inArrs.length && results.length < 3; i++) {
    const nrtArr      = s.inArrs[i];
    const viaDepLocal = (nrtArr - s.dur) + (tzVia - 9) * 60;
    const viaArrLocal = viaDepLocal - CONN;
    const fromDepLocal = viaArrLocal - via.dur + (tzFrom - tzVia) * 60;
    const totalDur    = via.dur + CONN + s.dur;
    const ac          = s.ac[i] || s.ac[0];
    const hubCity2 = AIRPORTS[via.viaCode]?.city || via.viaCode;
    const termOut  = `${AIRPORTS[fromCode]?.city || fromCode} (${fromCode}) — ${worldTerm(fromCode)}`;
    const termHub1 = `${hubCity2} (${via.viaCode}) — International Terminal`;
    const termHub2 = `${hubCity2} (${via.viaCode}) — International Terminal`;
    const termDest = `Tokyo Mega Hub (NRT) — ${nrtGateIn(via.viaCode, false)}`;
    const transfer = via.freedom ? `ANA through-service — same aircraft continues from ${hubCity2}` : `Connect in ${hubCity2} (${via.viaCode}) — ${via.note}`;
    const seg1Operator = via.freedom ? 'ANA' : via.partner;
    const seg1Flight = via.freedom ? inboundNo(via.partnerNo) : via.partnerNo;
    results.push({
      tag: i === 0 ? 'recommended' : null, direct:false,
      operator: via.freedom ? 'ANA' : `${via.partner} / ANA`,
      _seg1Label:`${fromCode} → ${via.viaCode}`, _seg2Label:`${via.viaCode} → NRT`,
      _hubLabel:`${(hubCity2).toUpperCase()} (${via.viaCode})`,
      flightOut: seg1Flight,
      flightIn:inboundNo(s.nos[i]),
      depLocal:toHHMM(fromDepLocal), arrHub:toHHMM(viaArrLocal), hubDep:toHHMM(viaDepLocal), arrDest:toHHMM(nrtArr),
      seg1Time:durStr(via.dur), seg2Time:durStr(s.dur), transitTime:durStr(CONN), totalTime:durStr(totalDur),
      aircraft1:ACFT[ac].name, aircraft2:ACFT[ac].name, cabinOut:cabinStr(ac), cabinIn:cabinStr(ac),
      termOut, termHub1, termHub2, termDest,
      transfer,
      mct: via.freedom ? `Aircraft turn at ${hubCity2} — approx. ${CONN} min · No terminal change required` : `Min. connection time at ${hubCity2}: 60 min  ·  Recommended: 90min+`,
      note:null, prices:s.prices,
      // Raw (unformatted) minute-of-day values so a caller chaining a further
      // onward leg (e.g. codeshare city → real ANA destination) can compute a
      // real, feasible connection instead of guessing at a departure time.
      _nrtArrRaw: nrtArr, _fromDepRaw: fromDepLocal,
      segments: [
        mkLeg(fromCode, via.viaCode, seg1Flight, seg1Operator, via.freedom ? ACFT[ac].name : (via.acName || '—'), via.freedom ? cabinStr(ac) : 'Economy · Business', toHHMM(fromDepLocal), termOut, toHHMM(viaArrLocal), termHub1, durStr(via.dur)),
        mkLeg(via.viaCode, 'NRT', inboundNo(s.nos[i]), 'ANA', ACFT[ac].name, cabinStr(ac), toHHMM(viaDepLocal), termHub2, toHHMM(nrtArr), termDest, durStr(s.dur)),
      ],
      layovers: [ mkStop(via.viaCode, durStr(CONN), `${hubCity2.toUpperCase()} (${via.viaCode})`, transfer,
        via.freedom ? `Aircraft turn at ${hubCity2} — no terminal change required` : `Min. connection time at ${hubCity2}: 60 min · Recommended: 90min+`) ],
    });
  }
  return results.length > 0 ? results : null;
}

// ── Core builder (ANA — unchanged) ────────────────────────────────────────────
function buildFlightsANA(fromCode, toCode) {
  if (!fromCode || !toCode || fromCode === toCode) return null;
  const isFromNRT = fromCode === 'NRT';
  const isToNRT   = toCode   === 'NRT';
  const viaTo   = VIA_CONNECTIONS[toCode];
  const viaFrom = VIA_CONNECTIONS[fromCode];
  if (isFromNRT && viaTo)   return buildViaFromHub(toCode, viaTo);
  if (isToNRT   && viaFrom) return buildViaToHub(fromCode, viaFrom);
  if (!isFromNRT && !isToNRT && viaTo) {
    const s1 = SCHEDULE[fromCode], s2 = SCHEDULE[viaTo.viaCode];
    const po2 = PARTNER_OPS[viaTo.viaCode];
    if (!s1 || !s2) return null;
    const cards = buildConnecting(fromCode, s1, viaTo.viaCode, s2, po2);
    if (cards) {
      const viaCity = AIRPORTS[viaTo.viaCode]?.city || viaTo.viaCode;
      const seg3Term = `${AIRPORTS[toCode]?.city || toCode} (${toCode}) — ${worldTerm(toCode)}`;
      const tzVia = TZ[viaTo.viaCode] || 0, tzDest = TZ[toCode] || 0, tzFrom2 = TZ[fromCode] || 0;
      const CONN = 75; // realistic minimum connection buffer for an interline transfer
      cards.forEach(c => {
        // Real timing: this leg departs CONN minutes after the base card's
        // actual arrival at viaCode — not an instant copy of that arrival time.
        const viaArrRaw  = c._destArrRaw;
        const viaDepRaw  = viaArrRaw + CONN;
        const destArrRaw = viaDepRaw + viaTo.dur + (tzDest - tzVia) * 60;
        const origDepUTC = c._origDepRaw - tzFrom2 * 60;
        const destArrUTC = destArrRaw - tzDest * 60;
        const plusDays   = Math.floor(destArrUTC / 1440) - Math.floor(origDepUTC / 1440);

        c._seg3Label    = `${viaTo.viaCode} → ${toCode}`;
        c._seg3Flight   = viaTo.partnerNo;
        c._seg3Operator = viaTo.partner;
        c._seg3Aircraft = viaTo.acName;
        c._seg3Duration = durStr(viaTo.dur);
        c._seg3Note     = viaTo.note;
        c._seg3Term     = seg3Term;
        c.termDest = `${viaCity} (${viaTo.viaCode}) → ${AIRPORTS[toCode]?.city || toCode} (${toCode}) via ${viaTo.partner}`;
        c.note = plusDays > 0 ? `+${plusDays} day${plusDays > 1 ? 's' : ''}` : null;
        const lastLeg = c.segments[c.segments.length - 1];
        c.segments.push(mkLeg(viaTo.viaCode, toCode, viaTo.partnerNo, viaTo.partner, viaTo.acName || '—', 'Economy · Business',
          toHHMM(viaDepRaw), lastLeg.arrTerm, toHHMM(destArrRaw), seg3Term, durStr(viaTo.dur)));
        c.layovers.push(mkStop(viaTo.viaCode, durStr(CONN), `${viaCity.toUpperCase()} (${viaTo.viaCode})`,
          `Connect in ${viaCity} (${viaTo.viaCode}) — ${viaTo.note}`, 'Minimum connection time: 75 min'));
      });
    }
    return cards;
  }
  // Origin is a codeshare-only city (e.g. Santiago) and destination is a real
  // ANA destination that isn't NRT (e.g. Hong Kong) — chain the partner leg
  // into NRT with buildViaToHub, then continue onward on ANA's own NRT→dest
  // service, mirroring the viaTo case above. The onward leg has its own real
  // schedule (possibly a single flight/day), so we have to actually check the
  // connection is feasible — not just glue it onto every base card.
  if (!isFromNRT && !isToNRT && viaFrom) {
    const baseCards = buildViaToHub(fromCode, viaFrom);
    if (!baseCards) return null;
    const s3 = SCHEDULE[toCode], po3 = PARTNER_OPS[toCode];
    if (!s3 && !po3) return null;
    const onwardDeps = s3 ? s3.outDeps : po3.outDeps;
    const onwardDur  = s3 ? s3.dur : (po3.dur || 600);
    const onwardOperator = s3 ? 'ANA' : po3.name;
    const tzDest = TZ[toCode] || 0, tzFrom2 = TZ[fromCode] || 0;
    const MCT = 90, MAX_TRANSIT = 18 * 60;
    const seg3Term = `${AIRPORTS[toCode]?.city || toCode} (${toCode}) — ${worldTerm(toCode)}`;
    const feasible = [];
    baseCards.forEach(c => {
      // Find the best onward departure this arrival can actually catch —
      // wraps to the next day if every same-day departure has already left.
      let bestK = -1, bestWait = Infinity;
      for (let k = 0; k < onwardDeps.length; k++) {
        const wait = ((onwardDeps[k] - c._nrtArrRaw) % 1440 + 1440) % 1440;
        if (wait >= MCT && wait <= MAX_TRANSIT && wait < bestWait) { bestWait = wait; bestK = k; }
      }
      if (bestK < 0) return; // no feasible connection for this arrival — drop it
      const ac3     = s3 ? (s3.ac[bestK] || s3.ac[0]) : null;
      const flightNo3 = s3 ? s3.nos[bestK] : po3.nos[bestK];
      const acName3 = s3 ? ACFT[ac3].name : po3.acName;
      const cabin3  = s3 ? cabinStr(ac3) : 'Economy · Business';
      const depMin  = onwardDeps[bestK];
      const destArrRaw = depMin + onwardDur + (tzDest - 9) * 60;
      const origDepUTC = c._fromDepRaw - tzFrom2 * 60;
      const destArrUTC = destArrRaw - tzDest * 60;
      const plusDays   = Math.floor(destArrUTC / 1440) - Math.floor(origDepUTC / 1440);
      const isOvernight = bestWait > 8 * 60;

      c._seg3Label    = `NRT → ${toCode}`;
      c._seg3Flight   = flightNo3;
      c._seg3Operator = onwardOperator;
      c._seg3Aircraft = acName3;
      c._seg3Duration = durStr(onwardDur);
      c._seg3Note     = 'Continue onward from Tokyo Mega Hub';
      c._seg3Term     = seg3Term;
      c.termDest = `Tokyo Mega Hub (NRT) → ${AIRPORTS[toCode]?.city || toCode} (${toCode}) via ${onwardOperator}`;
      c.note = isOvernight ? 'Overnight at Tokyo' : (plusDays > 0 ? `+${plusDays} day${plusDays > 1 ? 's' : ''}` : null);
      const lastLeg = c.segments[c.segments.length - 1];
      c.segments.push(mkLeg('NRT', toCode, flightNo3, onwardOperator, acName3, cabin3,
        toHHMM(depMin), lastLeg.arrTerm, toHHMM(destArrRaw), seg3Term, durStr(onwardDur)));
      c.layovers.push(mkStop('NRT', durStr(bestWait), 'TOKYO HUB',
        `Connect at Tokyo Mega Hub (NRT) to the onward flight to ${AIRPORTS[toCode]?.city || toCode}`,
        isOvernight ? 'Long layover — consider an airport hotel' : 'Domestic/international transfer as required', isOvernight));
      feasible.push({ card: c, wait: bestWait });
    });
    if (!feasible.length) return null;
    feasible.sort((a, b) => a.wait - b.wait);
    const results = feasible.map(f => f.card);
    results.forEach((c, i) => { c.tag = i === 0 ? 'recommended' : null; });
    return results;
  }
  if (isFromNRT || isToNRT) {
    const code = isFromNRT ? toCode : fromCode;
    const s = SCHEDULE[code], po = PARTNER_OPS[code];
    if (!s && !po) return null;
    return buildDirect(code, s, isFromNRT, po);
  }
  const isFromKIX = fromCode === 'KIX';
  const isToKIX   = toCode   === 'KIX';
  if (isFromKIX || isToKIX) {
    const code = isFromKIX ? toCode : fromCode;
    const s = KIX_SCHEDULE[code], po = KIX_PARTNER_OPS[code];
    // Direct KIX service (KIX international routes)
    if (s || po) return buildKixDirect(code, s, isFromKIX, po);
    // Fall back to KIX ↔ NRT shuttle + NRT connection
    const kixShuttle = SCHEDULE['KIX'];
    if (kixShuttle) {
      if (isFromKIX) {
        const s2 = SCHEDULE[code], po2 = PARTNER_OPS[code];
        if (s2) return buildConnecting('KIX', kixShuttle, code, s2, po2);
      } else {
        const s1 = SCHEDULE[code];
        if (s1) return buildConnecting(code, s1, 'KIX', kixShuttle, null);
      }
    }
    return null;
  }
  const s1 = SCHEDULE[fromCode], s2 = SCHEDULE[toCode], po2 = PARTNER_OPS[toCode];
  if (!s2) return null;
  // Allow partner-only origins (e.g. EWR: United flies NRT but ANA has no own service)
  if (!s1 && !PARTNER_OPS[fromCode]) return null;
  const allNrtCards = buildConnecting(fromCode, s1 || {inArrs:[],outDeps:[],dur:0,ac:[3],nos:[],prices:{e:0,pe:0,bc:0,fc:0}}, toCode, s2, po2);
  // Collect all KIX via cards from every applicable routing path
  const kixS1 = KIX_SCHEDULE[fromCode], kixS2 = KIX_SCHEDULE[toCode];
  const po1kix = KIX_PARTNER_OPS[fromCode];
  const allKixCards = [];

  // 1. Both origin & dest have direct KIX ANA service
  if (kixS1 && kixS2 && !kixS2.domestic) {
    const cards = buildKixConnecting(fromCode, kixS1, toCode, kixS2);
    if (cards) allKixCards.push(...cards);
  }
  // 2. Partner airline flies origin→KIX; ANA flies KIX→dest
  if (!kixS1 && po1kix && kixS2 && !kixS2.domestic) {
    const s1kixPartner = {
      inArrs: po1kix.inArrs, dur: po1kix.dur,
      prices: po1kix.prices || {e:150000,pe:null,bc:750000,fc:null},
      domestic: false, ac: null, acName: po1kix.acName,
      nos: po1kix.nos, _partner: po1kix.name,
    };
    const cards = buildKixConnecting(fromCode, s1kixPartner, toCode, kixS2);
    if (cards) {
      cards.forEach(c => { c.operator = po1kix.name; c._partner = po1kix.name; });
      allKixCards.push(...cards);
    }
  }
  // 3. Origin has NRT but no direct KIX service; dest has KIX service (NRT→shuttle→KIX)
  if (!kixS1 && kixS2 && !kixS2.domestic && s1) {
    const cards = buildKixViaHub(fromCode, s1, toCode, kixS2);
    if (cards) allKixCards.push(...cards);
  }
  // 4. Origin has KIX service but dest doesn't; dest has NRT service (KIX→shuttle→NRT)
  if (kixS1 && !kixS1.domestic && !kixS2 && s2) {
    const cards = buildKixViaHubReverse(fromCode, kixS1, toCode, s2);
    if (cards) allKixCards.push(...cards);
  }

  if (allKixCards.length > 0) {
    const nrtAna     = (allNrtCards || []).filter(c => c.tag !== 'partner');
    const nrtPartner = (allNrtCards || []).filter(c => c.tag === 'partner');
    return [...nrtAna, ...allKixCards, ...nrtPartner];
  }
  return allNrtCards;
}

// ── Core builder (public entry point) ────────────────────────────────────────
// Wraps the ANA engine above, unmodified, and additively appends JAL's direct
// NRT↔dest flights (JAL_SCHEDULE) whenever one endpoint is NRT and the other
// has JAL service — including routes ANA only reaches via a connection (e.g.
// HEL, where JAL flies direct and ANA doesn't), since this runs after, not
// instead of, the full ANA branch logic above.
// ── Fifth-freedom search ─────────────────────────────────────────────────────
// via ↔ dest nonstop, and NRT ↔ dest through the via airport on the same carrier.
function buildFreedom(fromCode, toCode) {
  const out = [];
  const MCT = 90, MAX_TRANSIT = 18 * 60;
  const city = c => AIRPORTS[c]?.city || c;
  const term = c => `${city(c)} (${c}) — ${worldTerm(c)}`;
  for (const op of freedomOps()) {
    const tzV = TZ[op.via] ?? 0, tzD = TZ[op.dest] ?? 0;
    const acName = ACFT[op.ac[0]].name, cabin = cabinStr(op.ac[0]);
    const prices = { ...op.prices };
    if (!ACFT[op.ac[0]].hasPe) prices.pe = null;
    if (!ACFT[op.ac[0]].hasFc) prices.fc = null;
    const fwd = fromCode === op.via && toCode === op.dest, rev = fromCode === op.dest && toCode === op.via;
    if (fwd || rev) {
      op.outDeps.forEach((d, i) => {
        // JST clock → local clocks
        const depJ = fwd ? d : op.inArrs[i] - op.dur, arrJ = depJ + op.dur;
        const depL = depJ + ((fwd ? tzV : tzD) - 9) * 60, arrL = arrJ + ((fwd ? tzD : tzV) - 9) * 60;
        const plus = Math.floor(arrL / 1440) - Math.floor(depL / 1440);
        const no = fwd ? op.nos[i] : inboundNo(op.nos[i]);
        out.push({
          tag: 'freedom', _partner: null, direct: true, operator: op.carrier, flightOut: no, flightIn: '—',
          depLocal: toHHMM(depL), arrHub: '—', hubDep: '—', arrDest: toHHMM(arrL),
          seg1Time: durStr(op.dur), seg2Time: '—', transitTime: '—', totalTime: durStr(op.dur),
          aircraft1: acName, aircraft2: acName, cabinOut: cabin, cabinIn: cabin,
          termOut: term(fromCode), termHub1: '—', termHub2: '—', termDest: term(toCode),
          transfer: `Fifth-freedom service — ${op.carrier} aircraft continuing from / to Tokyo`, mct: 'Direct flight',
          note: plus > 0 ? `+${plus} day${plus > 1 ? 's' : ''}` : null, prices,
          segments: [mkLeg(fromCode, toCode, no, op.carrier, acName, cabin, toHHMM(depL), term(fromCode), toHHMM(arrL), term(toCode), durStr(op.dur))],
          layovers: [],
        });
      });
      continue;
    }
    const hubLeg = (op.carrier === 'JAL' ? JAL_SCHEDULE : SCHEDULE)[op.via];
    if (!hubLeg) continue;
    const outbound = fromCode === 'NRT' && toCode === op.dest, inbound = fromCode === op.dest && toCode === 'NRT';
    if (!outbound && !inbound) continue;
    const pairs = [];
    hubLeg.outDeps.forEach((hd, k) => op.outDeps.forEach((fd, j) => {
      const t = outbound ? ((fd - (hd + hubLeg.dur)) % 1440 + 1440) % 1440        // land at via → freedom dep
                         : (((hubLeg.inArrs[k] - hubLeg.dur) - op.inArrs[j]) % 1440 + 1440) % 1440; // freedom arr → dep to NRT
      if (t >= MCT && t <= MAX_TRANSIT) pairs.push({ k, j, t });
    }));
    pairs.sort((a, b) => a.t - b.t);
    const used = new Set();
    for (const { k, j, t } of pairs) {
      if (used.has(j) || out.length >= 6) continue; used.add(j);
      const hubAc = hubLeg.ac[k] ?? hubLeg.ac[0];
      const no1 = outbound ? hubLeg.nos[k] : inboundNo(op.nos[j]);
      const no2 = outbound ? op.nos[j] : inboundNo(hubLeg.nos[k]);
      let legs;
      if (outbound) {
        const d1 = hubLeg.outDeps[k], a1 = d1 + hubLeg.dur, d2 = a1 + t, a2 = d2 + op.dur;
        legs = [['NRT', op.via, no1, ACFT[hubAc].name, cabinStr(hubAc), d1, 9, a1, tzV, hubLeg.dur], [op.via, op.dest, no2, acName, cabin, d2, tzV, a2, tzD, op.dur]];
      } else {
        const a1 = op.inArrs[j], d1 = a1 - op.dur, d2 = a1 + t, a2 = d2 + hubLeg.dur;
        legs = [[op.dest, op.via, no1, acName, cabin, d1, tzD, a1, tzV, op.dur], [op.via, 'NRT', no2, ACFT[hubAc].name, cabinStr(hubAc), d2, tzV, a2, 9, hubLeg.dur]];
      }
      const L = x => x[5] + (x[6] - 9) * 60, A = x => x[7] + (x[8] - 9) * 60;
      const depL = L(legs[0]), arrL = A(legs[1]);
      const plus = Math.floor((arrL - legs[1][8] * 60) / 1440 + 0) - Math.floor((depL - legs[0][6] * 60) / 1440);
      const p = connectPrices(hubLeg.prices, op.prices);
      if (!ACFT[hubAc].hasPe || !ACFT[op.ac[0]].hasPe) p.pe = null;
      if (!ACFT[hubAc].hasFc || !ACFT[op.ac[0]].hasFc) p.fc = null;
      out.push({
        tag: null, _transit: t, direct: false, operator: op.carrier, flightOut: no1, flightIn: no2,
        depLocal: toHHMM(depL), arrHub: toHHMM(A(legs[0])), hubDep: toHHMM(L(legs[1])), arrDest: toHHMM(arrL),
        seg1Time: durStr(legs[0][9]), seg2Time: durStr(legs[1][9]), transitTime: durStr(t), totalTime: durStr(legs[0][9] + t + legs[1][9]),
        aircraft1: legs[0][3], aircraft2: legs[1][3], cabinOut: legs[0][4], cabinIn: legs[1][4],
        termOut: legs[0][0] === 'NRT' ? 'Tokyo Mega Hub (NRT) — ' + nrtGateOut(op.via) : term(legs[0][0]),
        termHub1: term(op.via), termHub2: term(op.via),
        termDest: legs[1][1] === 'NRT' ? 'Tokyo Mega Hub (NRT)' : term(legs[1][1]),
        transfer: `Same-carrier connection in ${city(op.via)} (${op.via})`, mct: 'Minimum connection time: 90 min',
        note: t > 8 * 60 ? `Long connection in ${city(op.via)}` : (plus > 0 ? `+${plus} day${plus > 1 ? 's' : ''}` : null),
        prices: p,
        segments: legs.map(x => mkLeg(x[0], x[1], x[2], op.carrier, x[3], x[4], toHHMM(L(x)), x[0] === 'NRT' ? 'Tokyo Mega Hub (NRT)' : term(x[0]), toHHMM(A(x)), x[1] === 'NRT' ? 'Tokyo Mega Hub (NRT)' : term(x[1]), durStr(x[9]))),
        layovers: [mkStop(op.via, durStr(t), `${city(op.via).toUpperCase()} (${op.via})`, `Connect in ${city(op.via)} — same ${op.carrier} aircraft family, fifth-freedom onward leg`, 'Minimum connection time: 90 min', t > 8 * 60)],
      });
    }
  }
  out.forEach((c, i) => { if (c.tag !== 'freedom') c.tag = i === 0 ? 'recommended' : null; });
  return out.length ? out : null;
}

function buildFlights(fromCode, toCode) {
  const freedom = buildFreedom(fromCode, toCode);
  if (freedom && freedom.some(c => c.direct)) return freedom;
  const anaCards0 = buildFlightsANA(fromCode, toCode);
  const anaCards = freedom ? [...freedom, ...(anaCards0 || [])] : anaCards0;
  const isFromNRT = fromCode === 'NRT', isToNRT = toCode === 'NRT';
  if (!isFromNRT && !isToNRT) return anaCards;
  const code = isFromNRT ? toCode : fromCode;
  const jalS = JAL_SCHEDULE[code];
  if (!jalS) return anaCards;
  const jalCards = buildJalDirect(code, jalS, isFromNRT);
  if (!jalCards) return anaCards;
  return [...(anaCards || []), ...jalCards];
}

// ── Direct NRT↔dest ──────────────────────────────────────────────────────────
function buildDirect(code, s, outbound, po) {
  const tz = TZ[code] || 0;
  const results = [];
  function makeDirectCard(dep, dur, flightNo, acName, cabin, prices, isPartner, pName) {
    let depLocal, arrLocal, plusDays = 0;
    if (outbound) {
      const rawArr = dep + dur + (tz - 9) * 60;
      arrLocal = toHHMM(rawArr); plusDays = Math.floor(rawArr / 1440); depLocal = toHHMM(dep);
    } else {
      const rawDep = dep - dur + (tz - 9) * 60;
      depLocal = toHHMM(rawDep); arrLocal = toHHMM(dep); plusDays = Math.floor((dur - (tz - 9) * 60) / 1440);
    }
    const termOut = outbound ? 'Tokyo Mega Hub (NRT) — '+nrtGateOut(code) : `${AIRPORTS[code]?.city||code} (${code}) — ${worldTerm(code)}`;
    const termDest = outbound ? `${AIRPORTS[code]?.city||code} (${code}) — ${worldTerm(code)}` : 'Tokyo Mega Hub (NRT)';
    const operator = isPartner ? pName : 'ANA';
    return {
      tag: isPartner ? 'partner' : null, _partner: isPartner ? pName : null, direct:true,
      operator, flightOut:flightNo, flightIn:'—',
      depLocal, arrHub:toHHMM(dep), hubDep:outbound ? toHHMM(dep) : '—',
      arrDest:arrLocal, seg1Time:outbound?'—':durStr(dur), seg2Time:outbound?durStr(dur):'—',
      transitTime:'—', totalTime:durStr(dur), aircraft1:acName, aircraft2:acName,
      cabinOut:cabin, cabinIn:cabin,
      termOut,
      termHub1: outbound ? 'Tokyo Mega Hub (NRT) — '+nrtGateOut(code) : 'Tokyo Mega Hub (NRT) — '+nrtGateIn(code, isPartner),
      termHub2: outbound ? 'Tokyo Mega Hub (NRT) — '+nrtGateOut(code) : '—',
      termDest,
      transfer:'Direct service — no transfer required', mct:'Direct flight',
      note: plusDays > 0 ? `+${plusDays} day${plusDays>1?'s':''}` : null, prices,
      segments: [ outbound
        ? mkLeg('NRT', code, flightNo, operator, acName, cabin, depLocal, termOut, arrLocal, termDest, durStr(dur))
        : mkLeg(code, 'NRT', flightNo, operator, acName, cabin, depLocal, termOut, arrLocal, termDest, durStr(dur))
      ],
      layovers: [],
    };
  }
  if (s) {
    const count = s.outDeps.length; // every scheduled slot is searchable (was capped at 3)
    for (let i = 0; i < count; i++) {
      const ac = s.ac[i] || s.ac[0];
      const cabin = cabinStr(ac);
      const prices = {...s.prices};
      if (!ACFT[ac].hasPe) prices.pe = null;
      if (!ACFT[ac].hasFc) prices.fc = null;
      const card = makeDirectCard(outbound ? s.outDeps[i] : s.inArrs[i], s.dur,
        outbound ? s.nos[i] : inboundNo(s.nos[i]), ACFT[ac].name, cabin, prices, false, null);
      if (i === 0) card.tag = 'recommended';
      results.push(card);
    }
  }
  if (po) {
    const deps = outbound ? po.outDeps : po.inArrs;
    const dur  = po.dur ?? (s ? s.dur : 0);
    const nos  = outbound ? po.nos : po.nos.map(inboundNo);
    const prices = po.prices ?? (s ? s.prices : {e:null,pe:null,bc:null,fc:null});
    for (let i = 0; i < deps.length; i++)
      results.push(makeDirectCard(deps[i], dur, nos[i], po.acName, 'Business · Economy', prices, true, po.name));
  }
  return results.length > 0 ? results : null;
}

// ── Direct KIX↔dest ──────────────────────────────────────────────────────────
function buildKixDirect(code, s, outbound, po) {
  const tz = TZ[code] || 0;
  const results = [];
  const isDomestic = s?.domestic || DOMESTIC_CODES.has(code);
  const KIX_TERM = isDomestic
    ? 'Osaka Kansai Hub (KIX) — Domestic Terminal'
    : 'Osaka Kansai Hub (KIX) — International Terminal';
  function makeKixCard(dep, dur, flightNo, acName, cabin, prices, isPartner, pName) {
    let depLocal, arrLocal, plusDays = 0;
    if (outbound) {
      const rawArr = dep + dur + (tz - 9) * 60;
      arrLocal = toHHMM(rawArr); plusDays = Math.floor(rawArr / 1440); depLocal = toHHMM(dep);
    } else {
      const rawDep = dep - dur + (tz - 9) * 60;
      depLocal = toHHMM(rawDep); arrLocal = toHHMM(dep); plusDays = Math.floor((dur - (tz - 9) * 60) / 1440);
    }
    const termOut = outbound ? KIX_TERM : `${AIRPORTS[code]?.city||code} (${code}) — ${worldTerm(code)}`;
    const termDest = outbound ? `${AIRPORTS[code]?.city||code} (${code}) — ${worldTerm(code)}` : KIX_TERM;
    const operator = isPartner ? pName : 'ANA';
    return {
      tag: isPartner ? 'partner' : null, _partner: isPartner ? pName : null, direct:true,
      operator, flightOut:flightNo, flightIn:'—',
      depLocal, arrHub:toHHMM(dep), hubDep:outbound ? toHHMM(dep) : '—',
      arrDest:arrLocal, seg1Time:outbound?'—':durStr(dur), seg2Time:outbound?durStr(dur):'—',
      transitTime:'—', totalTime:durStr(dur), aircraft1:acName, aircraft2:acName,
      cabinOut:cabin, cabinIn:cabin,
      termOut,
      termHub1: KIX_TERM, termHub2: outbound ? KIX_TERM : '—',
      termDest,
      transfer:'Direct service — no transfer required', mct:'Direct flight',
      note: plusDays > 0 ? `+${plusDays} day${plusDays>1?'s':''}` : null, prices,
      segments: [ outbound
        ? mkLeg('KIX', code, flightNo, operator, acName, cabin, depLocal, termOut, arrLocal, termDest, durStr(dur))
        : mkLeg(code, 'KIX', flightNo, operator, acName, cabin, depLocal, termOut, arrLocal, termDest, durStr(dur))
      ],
      layovers: [],
    };
  }
  if (s) {
    const count = s.outDeps.length; // every scheduled slot is searchable (was capped at 3)
    for (let i = 0; i < count; i++) {
      const ac = s.ac[i] || s.ac[0];
      const cabin = cabinStr(ac);
      const prices = {...s.prices};
      if (!ACFT[ac].hasPe) prices.pe = null;
      if (!ACFT[ac].hasFc) prices.fc = null;
      const card = makeKixCard(outbound ? s.outDeps[i] : s.inArrs[i], s.dur,
        outbound ? s.nos[i] : inboundNo(s.nos[i]), ACFT[ac].name, cabin, prices, false, null);
      if (i === 0) card.tag = 'recommended';
      results.push(card);
    }
  }
  if (po) {
    const deps = outbound ? po.outDeps : po.inArrs;
    const dur  = po.dur ?? (s ? s.dur : 0);
    const nos  = outbound ? po.nos : po.nos.map(inboundNo);
    const prices = po.prices ?? (s ? s.prices : {e:null,pe:null,bc:null,fc:null});
    for (let i = 0; i < deps.length; i++)
      results.push(makeKixCard(deps[i], dur, nos[i], po.acName, 'Business · Economy', prices, true, po.name));
  }
  return results.length > 0 ? results : null;
}

// ── Connecting ORG → NRT → DST ───────────────────────────────────────────────
function buildKixConnecting(fromCode, s1kix, toCode, s2kix) {
  const tz1 = TZ[fromCode] || 9;
  const tz2 = TZ[toCode]   || 0;
  const MCT = 90, MAX_TRANSIT = 8 * 60;
  const options = [];
  const usedInboundIdxs = new Set();
  const isDomFrom = s1kix.domestic;
  const kixDomTerm  = 'Osaka Kansai Hub (KIX) — Domestic Terminal';
  const kixIntlTerm = 'Osaka Kansai Hub (KIX) — International Terminal';
  const transfer = isDomFrom
    ? 'Kansai International Airport — Domestic → International Terminal · ~10 min'
    : 'Kansai International Airport — International Terminal · allow 90 min for customs';

  for (let j = 0; j < s2kix.outDeps.length && options.length < 2; j++) {
    const kixDep = s2kix.outDeps[j];
    let bestI = -1, bestTransit = Infinity;
    for (let i = 0; i < s1kix.inArrs.length; i++) {
      if (usedInboundIdxs.has(i)) continue;
      const t = ((kixDep - s1kix.inArrs[i]) % 1440 + 1440) % 1440;
      if (t >= MCT && t <= MAX_TRANSIT && t < bestTransit) { bestTransit = t; bestI = i; }
    }
    if (bestI < 0) continue;
    usedInboundIdxs.add(bestI);
    const kixArr = s1kix.inArrs[bestI];
    const ac1 = s1kix.ac ? (s1kix.ac[bestI] || s1kix.ac[0]) : null;
    const ac2 = s2kix.ac[j] || s2kix.ac[0];
    const rawOrigDep = kixArr - s1kix.dur + (tz1 - 9) * 60;
    const rawDestArr = kixDep + s2kix.dur + (tz2 - 9) * 60;
    const origDepUTC = rawOrigDep - tz1 * 60;
    const destArrLocalAbs = (kixDep - 9 * 60 + s2kix.dur) + tz2 * 60;
    const plusDays = Math.floor(destArrLocalAbs / 1440) - Math.floor(origDepUTC / 1440);
    const ac1Name = ac1 ? ACFT[ac1].name : (s1kix.acName || 'Boeing 787-9');
    const cabin1  = ac1 ? cabinStr(ac1) : 'Business · Economy';
    const p = connectPrices(s1kix.prices, s2kix.prices);
    if (ac1 && (!ACFT[ac1].hasPe || !ACFT[ac2].hasPe)) p.pe = null;
    if (!ac1) p.pe = null;
    if ((ac1 && !ACFT[ac1].hasFc) || !ACFT[ac2].hasFc) p.fc = null;
    const flightOut1 = s1kix.nos ? (s1kix.nos[bestI] ? inboundNo(s1kix.nos[bestI]) : '—') : (s1kix.partnerNo || '—');
    const seg1Operator = s1kix._partner || 'ANA';
    const termOut = `${AIRPORTS[fromCode]?.city||fromCode} (${fromCode}) — ${worldTerm(fromCode)}`;
    const termHub1 = isDomFrom ? kixDomTerm : kixIntlTerm;
    const termDest = `${AIRPORTS[toCode]?.city||toCode} (${toCode}) — ${worldTerm(toCode)}`;
    const mct = `${MCT} min minimum connection time at Osaka Hub`;
    options.push({
      tag: 'kix',
      _kixHub: true, _transit: bestTransit, direct: false, operator: 'ANA',
      flightOut: flightOut1,
      flightIn: s2kix.nos[j],
      depLocal: toHHMM(rawOrigDep), arrHub: toHHMM(kixArr),
      hubDep: toHHMM(kixDep), arrDest: toHHMM(rawDestArr),
      seg1Time: durStr(s1kix.dur), seg2Time: durStr(s2kix.dur),
      transitTime: durStr(bestTransit), totalTime: durStr(s1kix.dur + bestTransit + s2kix.dur),
      aircraft1: ac1Name, aircraft2: ACFT[ac2].name,
      cabinOut: cabin1, cabinIn: cabinStr(ac2),
      termOut, termHub1, termHub2: kixIntlTerm, termDest,
      transfer, mct,
      note: plusDays > 0 ? `+${plusDays} day${plusDays > 1 ? 's' : ''}` : null,
      _seg1Label: `${fromCode} → KIX`,
      _seg2Label: `KIX → ${toCode}`,
      _hubLabel: 'OSAKA HUB',
      prices: p,
      segments: [
        mkLeg(fromCode, 'KIX', flightOut1, seg1Operator, ac1Name, cabin1, toHHMM(rawOrigDep), termOut, toHHMM(kixArr), termHub1, durStr(s1kix.dur)),
        mkLeg('KIX', toCode, s2kix.nos[j], 'ANA', ACFT[ac2].name, cabinStr(ac2), toHHMM(kixDep), kixIntlTerm, toHHMM(rawDestArr), termDest, durStr(s2kix.dur)),
      ],
      layovers: [ mkStop('KIX', durStr(bestTransit), 'OSAKA HUB', transfer, mct) ],
    });
  }
  return options.length > 0 ? options : null;
}

function buildKixViaHub(fromCode, s1, toCode, s2kix) {
  // 3-leg: fromCode→NRT (s1) → NRT→KIX shuttle → KIX→toCode (s2kix)
  const tz1 = TZ[fromCode] || 0;
  const tz2 = TZ[toCode]   || 0;
  const shuttle = SCHEDULE['KIX'];
  if (!shuttle || !s1 || !s1.inArrs || !s1.inArrs.length) return null;

  const MCT_NRT = 90, MAX_NRT = 18 * 60;
  const MCT_KIX = 90, MAX_KIX = 12 * 60;
  const options = [];
  const usedNrtIdxs = new Set();

  for (let k = 0; k < s2kix.outDeps.length && options.length < 2; k++) {
    const kixDep = s2kix.outDeps[k];
    let bestCombo = null, bestKixWait = Infinity;

    for (let si = 0; si < shuttle.outDeps.length; si++) {
      const shuttleDep = shuttle.outDeps[si];
      const kixShuttleArr = (shuttleDep + shuttle.dur) % 1440;
      const kixWait = ((kixDep - kixShuttleArr) % 1440 + 1440) % 1440;
      if (kixWait < MCT_KIX || kixWait > MAX_KIX) continue;

      for (let ni = 0; ni < s1.inArrs.length; ni++) {
        if (usedNrtIdxs.has(ni)) continue;
        const nrtWait = ((shuttleDep - s1.inArrs[ni]) % 1440 + 1440) % 1440;
        if (nrtWait < MCT_NRT || nrtWait > MAX_NRT) continue;
        if (kixWait < bestKixWait) { bestKixWait = kixWait; bestCombo = { ni, si, nrtWait, kixWait }; }
      }
    }

    if (!bestCombo) continue;
    usedNrtIdxs.add(bestCombo.ni);

    const { ni, si } = bestCombo;
    const nrtArr    = s1.inArrs[ni];
    const shuttleDep = shuttle.outDeps[si];
    const kixShuttleArr = (shuttleDep + shuttle.dur) % 1440;
    const ac1 = s1.ac[ni] || s1.ac[0];
    const ac2 = s2kix.ac[k] || s2kix.ac[0];
    const seg1Dur = s1.dur + bestCombo.nrtWait + shuttle.dur;
    const rawOrigDep = nrtArr - s1.dur + (tz1 - 9) * 60;
    const rawDestArr = kixDep + s2kix.dur + (tz2 - 9) * 60;
    const origDepUTC = rawOrigDep - tz1 * 60;
    const destArrLocalAbs = (kixDep - 9 * 60 + s2kix.dur) + tz2 * 60;
    const plusDays = Math.floor(destArrLocalAbs / 1440) - Math.floor(origDepUTC / 1440);
    const p = connectPrices(s1.prices, s2kix.prices);
    if (!ACFT[ac1].hasPe || !ACFT[ac2].hasPe) p.pe = null;
    if (!ACFT[ac1].hasFc || !ACFT[ac2].hasFc) p.fc = null;

    // Real stops: fromCode→NRT (int'l arrival), NRT→KIX (domestic shuttle),
    // KIX→toCode (int'l departure) — three genuine legs, two genuine layovers.
    const acShuttle = shuttle.ac ? (shuttle.ac[si] || shuttle.ac[0]) : null;
    const shuttleAcName = acShuttle ? ACFT[acShuttle].name : (shuttle.acName || 'Boeing 787-9');
    const shuttleCabin  = acShuttle ? cabinStr(acShuttle) : 'Business · Economy';
    const isNrtOvernight = bestCombo.nrtWait > 8 * 60;
    const termOut    = `${AIRPORTS[fromCode]?.city||fromCode} (${fromCode}) — ${worldTerm(fromCode)}`;
    const termNrtArr = `Tokyo Mega Hub (NRT) — ${nrtGateIn(fromCode, false)}`;
    const termNrtDep = `Tokyo Mega Hub (NRT) — ${nrtGateOut('KIX')}`;
    const termKixArr = 'Osaka Kansai Hub (KIX) — Domestic Terminal';
    const termKixDep = 'Osaka Kansai Hub (KIX) — International Terminal';
    const termDest   = `${AIRPORTS[toCode]?.city||toCode} (${toCode}) — ${worldTerm(toCode)}`;
    const nrtTransfer = isNrtOvernight
      ? `Overnight connection at Tokyo Hub — Airport hotel from ¥10,000/night · then domestic transfer to Osaka Hub (KIX)`
      : `Domestic transfer at Tokyo Hub (NRT) to the Osaka Hub (KIX) shuttle`;
    const kixTransfer = 'Kansai International Airport — Domestic → International Terminal · allow 90 min for customs';

    options.push({
      tag: 'kix',
      _kixHub: true, _kixViaNrt: true, _nrtTransit: durStr(bestCombo.nrtWait), _stopCount: 2,
      direct: false, operator: 'ANA',
      flightOut: s1.nos[ni] ? inboundNo(s1.nos[ni]) : '—',
      flightIn: s2kix.nos[k],
      depLocal: toHHMM(rawOrigDep), arrHub: toHHMM(kixShuttleArr),
      hubDep: toHHMM(kixDep), arrDest: toHHMM(rawDestArr),
      seg1Time: durStr(seg1Dur), seg2Time: durStr(s2kix.dur),
      transitTime: durStr(bestCombo.kixWait),
      totalTime: durStr(seg1Dur + bestCombo.kixWait + s2kix.dur),
      aircraft1: ACFT[ac1].name, aircraft2: ACFT[ac2].name,
      cabinOut: cabinStr(ac1), cabinIn: cabinStr(ac2),
      termOut,
      termHub1: termKixDep,
      termHub2: termKixDep,
      termDest,
      transfer: `Via Tokyo Hub (NRT) — ${durStr(bestCombo.nrtWait)} transit · then ANA shuttle to Osaka Hub (KIX)`,
      mct: '90 min minimum connection time at each hub',
      note: plusDays > 0 ? `+${plusDays} day${plusDays > 1 ? 's' : ''}` : null,
      _seg1Label: `${fromCode} → NRT → KIX`,
      _seg2Label: `KIX → ${toCode}`,
      _hubLabel: 'OSAKA HUB',
      prices: p,
      segments: [
        mkLeg(fromCode, 'NRT', s1.nos[ni] ? inboundNo(s1.nos[ni]) : '—', 'ANA', ACFT[ac1].name, cabinStr(ac1), toHHMM(rawOrigDep), termOut, toHHMM(nrtArr), termNrtArr, durStr(s1.dur)),
        mkLeg('NRT', 'KIX', shuttle.nos[si], 'ANA', shuttleAcName, shuttleCabin, toHHMM(shuttleDep), termNrtDep, toHHMM(kixShuttleArr), termKixArr, durStr(shuttle.dur)),
        mkLeg('KIX', toCode, s2kix.nos[k], 'ANA', ACFT[ac2].name, cabinStr(ac2), toHHMM(kixDep), termKixDep, toHHMM(rawDestArr), termDest, durStr(s2kix.dur)),
      ],
      layovers: [
        mkStop('NRT', durStr(bestCombo.nrtWait), 'TOKYO HUB', nrtTransfer, 'Domestic transfer — no customs re-check needed', isNrtOvernight),
        mkStop('KIX', durStr(bestCombo.kixWait), 'OSAKA HUB', kixTransfer, '90 min minimum connection time'),
      ],
    });
  }
  return options.length > 0 ? options : null;
}

function buildKixViaHubReverse(fromCode, s1kix, toCode, s2) {
  // 3-leg: fromCode→KIX (s1kix) → KIX→NRT shuttle → NRT→toCode (s2)
  const tz1 = TZ[fromCode] || 0;
  const tz2 = TZ[toCode]   || 0;
  const shuttle = SCHEDULE['KIX'];
  if (!shuttle || !s2 || !s2.outDeps || !s2.outDeps.length) return null;

  const MCT_KIX = 90, MAX_KIX = 12 * 60;
  const MCT_NRT = 90, MAX_NRT = 18 * 60;
  const options = [];
  const usedKixIdxs = new Set();

  for (let k = 0; k < s2.outDeps.length && options.length < 2; k++) {
    const nrtDep = s2.outDeps[k];
    let bestCombo = null, bestKixWait = Infinity;

    for (let si = 0; si < shuttle.inArrs.length; si++) {
      const nrtArr = shuttle.inArrs[si];
      const kixDepShuttle = (nrtArr - shuttle.dur + 1440) % 1440;
      const nrtWait = ((nrtDep - nrtArr) % 1440 + 1440) % 1440;
      if (nrtWait < MCT_NRT || nrtWait > MAX_NRT) continue;

      for (let ni = 0; ni < s1kix.inArrs.length; ni++) {
        if (usedKixIdxs.has(ni)) continue;
        const kixWait = ((kixDepShuttle - s1kix.inArrs[ni]) % 1440 + 1440) % 1440;
        if (kixWait < MCT_KIX || kixWait > MAX_KIX) continue;
        if (kixWait < bestKixWait) { bestKixWait = kixWait; bestCombo = { ni, si, nrtWait, kixWait }; }
      }
    }

    if (!bestCombo) continue;
    usedKixIdxs.add(bestCombo.ni);

    const { ni, si } = bestCombo;
    const kixArr      = s1kix.inArrs[ni];
    const nrtArr      = shuttle.inArrs[si];
    const kixDepShuttle = (nrtArr - shuttle.dur + 1440) % 1440;
    const ac1 = s1kix.ac ? (s1kix.ac[ni] || s1kix.ac[0]) : null;
    const ac2 = s2.ac[k] || s2.ac[0];
    const seg2Dur = shuttle.dur + bestCombo.nrtWait + s2.dur;
    const rawOrigDep = kixArr - s1kix.dur + (tz1 - 9) * 60;
    const rawDestArr = nrtDep + s2.dur + (tz2 - 9) * 60;
    const origDepUTC = rawOrigDep - tz1 * 60;
    const destArrLocalAbs = (nrtDep - 9 * 60 + s2.dur) + tz2 * 60;
    const plusDays = Math.floor(destArrLocalAbs / 1440) - Math.floor(origDepUTC / 1440);
    const ac1Name = ac1 ? ACFT[ac1].name : (s1kix.acName || 'Boeing 787-9');
    const cabin1 = ac1 ? cabinStr(ac1) : 'Business · Economy';
    const p = connectPrices(s1kix.prices, s2.prices);
    if (ac1 && !ACFT[ac1].hasPe) p.pe = null;
    if (!ac1 || !ACFT[ac2].hasPe) p.pe = null;
    if ((ac1 && !ACFT[ac1].hasFc) || !ACFT[ac2].hasFc) p.fc = null;

    // Real stops: fromCode→KIX (int'l arrival), KIX→NRT (domestic shuttle),
    // NRT→toCode (int'l departure) — three genuine legs, two genuine layovers.
    const acShuttle = shuttle.ac ? (shuttle.ac[si] || shuttle.ac[0]) : null;
    const shuttleAcName = acShuttle ? ACFT[acShuttle].name : (shuttle.acName || 'Boeing 787-9');
    const shuttleCabin  = acShuttle ? cabinStr(acShuttle) : 'Business · Economy';
    const isNrtOvernight = bestCombo.nrtWait > 8 * 60;
    const flightOut1 = s1kix.nos ? (s1kix.nos[ni] ? inboundNo(s1kix.nos[ni]) : '—') : '—';
    const seg1Operator = s1kix._partner || 'ANA';
    const termOut     = `${AIRPORTS[fromCode]?.city||fromCode} (${fromCode}) — ${worldTerm(fromCode)}`;
    const termKixArr  = 'Osaka Kansai Hub (KIX) — International Terminal';
    const termKixDep  = 'Osaka Kansai Hub (KIX) — Domestic Terminal';
    const termNrtArr  = `Tokyo Mega Hub (NRT) — ${nrtGateIn('KIX', false)}`;
    const termNrtDep  = `Tokyo Mega Hub (NRT) — ${nrtGateOut(toCode)}`;
    const termDest    = `${AIRPORTS[toCode]?.city||toCode} (${toCode}) — ${worldTerm(toCode)}`;
    const kixTransfer = 'Kansai International Airport — International → Domestic Terminal · allow time to clear customs first';
    const nrtTransfer = isNrtOvernight
      ? `Overnight connection at Tokyo Hub — Airport hotel from ¥10,000/night · then international departure to ${toCode}`
      : `Domestic arrival at Tokyo Hub (NRT), transfer to international departure`;

    options.push({
      tag: 'kix',
      _kixHub: true, _kixThenNrt: true, _nrtTransit: durStr(bestCombo.nrtWait), _stopCount: 2,
      direct: false, operator: 'ANA',
      flightOut: flightOut1,
      flightIn: s2.nos[k],
      depLocal: toHHMM(rawOrigDep), arrHub: toHHMM(kixArr),
      hubDep: toHHMM(kixDepShuttle), arrDest: toHHMM(rawDestArr),
      seg1Time: durStr(s1kix.dur), seg2Time: durStr(seg2Dur),
      transitTime: durStr(bestCombo.kixWait),
      totalTime: durStr(s1kix.dur + bestCombo.kixWait + seg2Dur),
      aircraft1: ac1Name, aircraft2: ACFT[ac2].name,
      cabinOut: cabin1, cabinIn: cabinStr(ac2),
      termOut,
      termHub1: termKixArr,
      termHub2: termKixArr,
      termDest,
      transfer: `Via Tokyo Hub (NRT) — ANA shuttle KIX→NRT · ${durStr(bestCombo.nrtWait)} NRT transit to ${toCode}`,
      mct: '90 min minimum connection time at each hub',
      note: plusDays > 0 ? `+${plusDays} day${plusDays > 1 ? 's' : ''}` : null,
      _seg1Label: `${fromCode} → KIX`,
      _seg2Label: `KIX → NRT → ${toCode}`,
      _hubLabel: 'OSAKA HUB',
      prices: p,
      segments: [
        mkLeg(fromCode, 'KIX', flightOut1, seg1Operator, ac1Name, cabin1, toHHMM(rawOrigDep), termOut, toHHMM(kixArr), termKixArr, durStr(s1kix.dur)),
        mkLeg('KIX', 'NRT', inboundNo(shuttle.nos[si]), 'ANA', shuttleAcName, shuttleCabin, toHHMM(kixDepShuttle), termKixDep, toHHMM(nrtArr), termNrtArr, durStr(shuttle.dur)),
        mkLeg('NRT', toCode, s2.nos[k], 'ANA', ACFT[ac2].name, cabinStr(ac2), toHHMM(nrtDep), termNrtDep, toHHMM(rawDestArr), termDest, durStr(s2.dur)),
      ],
      layovers: [
        mkStop('KIX', durStr(bestCombo.kixWait), 'OSAKA HUB', kixTransfer, '90 min minimum connection time'),
        mkStop('NRT', durStr(bestCombo.nrtWait), 'TOKYO HUB', nrtTransfer, 'Domestic transfer — no customs re-check needed', isNrtOvernight),
      ],
    });
  }
  return options.length > 0 ? options : null;
}

function buildConnecting(fromCode, s1, toCode, s2, po2) {
  const tz1 = TZ[fromCode] || 0, tz2 = TZ[toCode] || 0;
  const MCT = 90, MAX_TRANSIT = 18 * 60;
  const options = [];
  const usedInboundIdxs = new Set();

  const hasS1 = s1 && s1.inArrs && s1.inArrs.length > 0;

  // Every (inbound, onward) pair across the whole day, shortest connections first;
  // keep up to 3, each using a different inbound and onward flight where possible.
  const pairs = [];
  if (hasS1)
    for (let j = 0; j < s2.outDeps.length; j++)
      for (let i = 0; i < s1.inArrs.length; i++) {
        const t = ((s2.outDeps[j] - s1.inArrs[i]) % 1440 + 1440) % 1440;
        if (t >= MCT && t <= MAX_TRANSIT) pairs.push({ i, j, t });
      }
  pairs.sort((a, b) => a.t - b.t);
  const picked = [], usedOut = new Set();
  for (const p of pairs) if (picked.length < 3 && !usedInboundIdxs.has(p.i) && !usedOut.has(p.j)) { picked.push(p); usedInboundIdxs.add(p.i); usedOut.add(p.j); }
  for (const p of pairs) if (picked.length < 3 && !usedOut.has(p.j)) { picked.push(p); usedOut.add(p.j); }

  for (const { i: bestI, j, t: bestTransit } of picked) {
    const outDep = s2.outDeps[j];
    const inArr = s1.inArrs[bestI], transit = bestTransit;
    const ac1 = s1.ac[bestI] || s1.ac[0], ac2 = s2.ac[j] || s2.ac[0];
    const rawOrigDep = inArr - s1.dur + (tz1 - 9) * 60;
    const rawDestArr = outDep + s2.dur + (tz2 - 9) * 60;
    const origDepUTC = rawOrigDep - tz1 * 60;
    const destArrLocalAbs = (outDep - 9*60 + s2.dur) + tz2 * 60;
    const plusDays = Math.floor(destArrLocalAbs / 1440) - Math.floor(origDepUTC / 1440);
    const isOvernight = transit > 8 * 60;
    const termOut  = `${AIRPORTS[fromCode]?.city||fromCode} (${fromCode}) — ${worldTerm(fromCode)}`;
    const termHub1 = `Tokyo Mega Hub (NRT) — ${nrtGateIn(fromCode, false)}`;
    const termHub2 = `Tokyo Mega Hub (NRT) — ${nrtGateOut(toCode)}`;
    const termDest = `${AIRPORTS[toCode]?.city||toCode} (${toCode}) — ${worldTerm(toCode)}`;
    const transfer = transferPath(fromCode, toCode);
    const mct = isOvernight ? `Overnight connection at Tokyo Hub  ·  Airport hotel from ¥10,000/night  ·  ${mctLabel(fromCode,toCode)}` : mctLabel(fromCode,toCode);
    options.push({
      _outDepIdx:j, tag: null, _transit: transit, direct:false, operator:'ANA',
      flightOut:s1.nos[bestI] ? inboundNo(s1.nos[bestI]) : '—', flightIn:s2.nos[j],
      depLocal:toHHMM(rawOrigDep), arrHub:toHHMM(inArr), hubDep:toHHMM(outDep), arrDest:toHHMM(rawDestArr),
      seg1Time:durStr(s1.dur), seg2Time:durStr(s2.dur), transitTime:durStr(transit), totalTime:durStr(s1.dur+transit+s2.dur),
      aircraft1:ACFT[ac1].name, aircraft2:ACFT[ac2].name, cabinOut:cabinStr(ac1), cabinIn:cabinStr(ac2),
      termOut, termHub1, termHub2, termDest, transfer, mct,
      note: isOvernight ? 'Overnight at Tokyo' : (plusDays > 0 ? `+${plusDays} day${plusDays>1?'s':''}` : null),
      _destArrRaw: rawDestArr, _origDepRaw: rawOrigDep,
      prices: (() => {
        const p = connectPrices(s1.prices, s2.prices);
        // Null out PE/FC if either leg's aircraft doesn't carry that cabin
        if (!ACFT[ac1].hasPe || !ACFT[ac2].hasPe) p.pe = null;
        if (!ACFT[ac1].hasFc || !ACFT[ac2].hasFc) p.fc = null;
        return p;
      })(),
      segments: [
        mkLeg(fromCode, 'NRT', s1.nos[bestI] ? inboundNo(s1.nos[bestI]) : '—', 'ANA', ACFT[ac1].name, cabinStr(ac1), toHHMM(rawOrigDep), termOut, toHHMM(inArr), termHub1, durStr(s1.dur)),
        mkLeg('NRT', toCode, s2.nos[j], 'ANA', ACFT[ac2].name, cabinStr(ac2), toHHMM(outDep), termHub2, toHHMM(rawDestArr), termDest, durStr(s2.dur)),
      ],
      layovers: [ mkStop('NRT', durStr(transit), 'TOKYO HUB', transfer, mct, isOvernight) ],
    });
  }

  // Sort ANA options by transit ascending (shortest connection = Recommended)
  options.sort((a, b) => a._transit - b._transit);
  { const _n = options.length; options.forEach((o, i) => { o.tag = i === 0 ? 'recommended' : (_n >= 3 && i === _n - 1 ? 'best value' : null); }); }

  // Partner-operated seg2 (Star Alliance NRT→dest) — only if ANA flies origin leg
  if (po2 && hasS1) {
    const pDur = po2.dur ?? s2.dur;
    for (let pj = 0; pj < po2.outDeps.length; pj++) {
      const outDep = po2.outDeps[pj];
      let bestI = -1, bestTransit = Infinity;
      for (let i = 0; i < s1.inArrs.length; i++) {
        const t = ((outDep - s1.inArrs[i]) % 1440 + 1440) % 1440;
        if (t >= MCT && t <= MAX_TRANSIT && t < bestTransit) { bestTransit = t; bestI = i; }
      }
      if (bestI < 0) continue;
      const inArr = s1.inArrs[bestI], transit = bestTransit;
      const ac1 = s1.ac[bestI] || s1.ac[0];
      const rawOrigDep = inArr - s1.dur + (tz1 - 9) * 60;
      const destArrLocalAbs = (outDep - 9*60 + pDur) + tz2 * 60;
      const plusDays = Math.floor(destArrLocalAbs/1440) - Math.floor((rawOrigDep-tz1*60)/1440);
      const isOvernight = transit > 8 * 60;
      const pPrices = po2.prices ?? s2.prices;
      const merged = connectPrices(s1.prices, pPrices);
      const termOut  = `${AIRPORTS[fromCode]?.city||fromCode} (${fromCode}) — ${worldTerm(fromCode)}`;
      const termHub1 = `Tokyo Mega Hub (NRT) — ${nrtGateIn(fromCode, false)}`;
      const termHub2 = `Tokyo Mega Hub (NRT) — ${nrtGateOut(toCode)}`;
      const termDest = `${AIRPORTS[toCode]?.city||toCode} (${toCode}) — ${worldTerm(toCode)}`;
      const transfer = transferPath(fromCode, toCode);
      const mct = isOvernight ? `Overnight at Tokyo Hub  ·  Airport hotel from ¥10,000/night  ·  ${mctLabel(fromCode,toCode)}` : mctLabel(fromCode,toCode);
      options.push({
        _outDepIdx:-1, tag:'partner', _partner:po2.name, direct:false,
        operator:`ANA / ${po2.name}`,
        flightOut:s1.nos[bestI] ? inboundNo(s1.nos[bestI]) : '—', flightIn:po2.nos[pj],
        depLocal:toHHMM(rawOrigDep), arrHub:toHHMM(inArr), hubDep:toHHMM(outDep), arrDest:toHHMM(destArrLocalAbs),
        seg1Time:durStr(s1.dur), seg2Time:durStr(pDur), transitTime:durStr(transit), totalTime:durStr(s1.dur+transit+pDur),
        aircraft1:ACFT[ac1].name, aircraft2:po2.acName, cabinOut:cabinStr(ac1), cabinIn:'Business · Economy',
        termOut, termHub1, termHub2, termDest, transfer, mct,
        note: isOvernight ? 'Overnight at Tokyo' : (plusDays > 0 ? `+${plusDays} day${plusDays>1?'s':''}` : null),
        _destArrRaw: destArrLocalAbs, _origDepRaw: rawOrigDep,
        prices:{ e:Math.round(merged.e*0.9), pe:null, bc:merged.bc, fc:null },
        segments: [
          mkLeg(fromCode, 'NRT', s1.nos[bestI] ? inboundNo(s1.nos[bestI]) : '—', 'ANA', ACFT[ac1].name, cabinStr(ac1), toHHMM(rawOrigDep), termOut, toHHMM(inArr), termHub1, durStr(s1.dur)),
          mkLeg('NRT', toCode, po2.nos[pj], po2.name, po2.acName, 'Business · Economy', toHHMM(outDep), termHub2, toHHMM(destArrLocalAbs), termDest, durStr(pDur)),
        ],
        layovers: [ mkStop('NRT', durStr(transit), 'TOKYO HUB', transfer, mct, isOvernight) ],
      });
    }
  }

  // Partner-operated seg1 (Star Alliance origin→NRT e.g. Air Canada)
  const po1 = PARTNER_OPS[fromCode];
  if (po1) {
    const p1Dur = po1.dur ?? s1?.dur ?? 840;
    for (let pi = 0; pi < po1.inArrs.length; pi++) {
      const inArr = po1.inArrs[pi];
      let bestJ = -1, bestTransit = Infinity;
      for (let j = 0; j < s2.outDeps.length; j++) {
        const t = ((s2.outDeps[j] - inArr) % 1440 + 1440) % 1440;
        if (t >= MCT && t <= MAX_TRANSIT && t < bestTransit) { bestTransit = t; bestJ = j; }
      }
      if (bestJ < 0) continue;
      const outDep = s2.outDeps[bestJ], transit = bestTransit;
      const ac2 = s2.ac[bestJ] || s2.ac[0];
      const rawOrigDep = inArr - p1Dur + (tz1 - 9) * 60;
      const rawDestArr = outDep + s2.dur + (tz2 - 9) * 60;
      const plusDays = Math.floor((outDep-9*60+s2.dur+tz2*60)/1440) - Math.floor((rawOrigDep-tz1*60)/1440);
      const isOvernight = transit > 8 * 60;
      const pPrices = po1.prices ?? s1?.prices ?? {e:100000,pe:null,bc:500000,fc:null};
      const merged = connectPrices(pPrices, s2.prices);
      const termOut  = `${AIRPORTS[fromCode]?.city||fromCode} (${fromCode}) — ${worldTerm(fromCode)}`;
      const termHub1 = `Tokyo Mega Hub (NRT) — ${nrtGateIn(fromCode, true)}`;
      const termHub2 = `Tokyo Mega Hub (NRT) — ${nrtGateOut(toCode)}`;
      const termDest = `${AIRPORTS[toCode]?.city||toCode} (${toCode}) — ${worldTerm(toCode)}`;
      const transfer = transferPath(fromCode, toCode);
      const mct = isOvernight ? `Overnight at Tokyo Hub  ·  Airport hotel from ¥10,000/night  ·  ${mctLabel(fromCode,toCode)}` : mctLabel(fromCode,toCode);
      options.push({
        _outDepIdx:-2, tag:'partner', _partner:po1.name, direct:false,
        operator:`${po1.name} / ANA`,
        flightOut:po1.nos[pi], flightIn:s2.nos[bestJ],
        depLocal:toHHMM(rawOrigDep), arrHub:toHHMM(inArr), hubDep:toHHMM(outDep), arrDest:toHHMM(rawDestArr),
        seg1Time:durStr(p1Dur), seg2Time:durStr(s2.dur), transitTime:durStr(transit), totalTime:durStr(p1Dur+transit+s2.dur),
        aircraft1:po1.acName, aircraft2:ACFT[ac2].name, cabinOut:'Business · Economy', cabinIn:cabinStr(ac2),
        termOut, termHub1, termHub2, termDest, transfer, mct,
        note: isOvernight ? 'Overnight at Tokyo' : (plusDays > 0 ? `+${plusDays} day${plusDays>1?'s':''}` : null),
        _destArrRaw: rawDestArr, _origDepRaw: rawOrigDep,
        prices:{ e:Math.round(merged.e*0.9), pe:null, bc:merged.bc, fc:null },
        segments: [
          mkLeg(fromCode, 'NRT', po1.nos[pi], po1.name, po1.acName, 'Business · Economy', toHHMM(rawOrigDep), termOut, toHHMM(inArr), termHub1, durStr(p1Dur)),
          mkLeg('NRT', toCode, s2.nos[bestJ], 'ANA', ACFT[ac2].name, cabinStr(ac2), toHHMM(outDep), termHub2, toHHMM(rawDestArr), termDest, durStr(s2.dur)),
        ],
        layovers: [ mkStop('NRT', durStr(transit), 'TOKYO HUB', transfer, mct, isOvernight) ],
      });
    }
  }

  return options.length > 0 ? options : null;
}

// ── Fares for every cabin the aircraft actually has ──────────────────────────
// A route flown by an aircraft with First / Premium Economy always has a fare for it
// (First ≈ 2.42 × Business, Premium Economy ≈ 1.97 × Economy, as on the routes that publish them).
(function completeScheduleFares() {
  [SCHEDULE, KIX_SCHEDULE, JAL_SCHEDULE].forEach(S => Object.values(S).forEach(s => {
    if (s.domestic || !s.prices) return;
    const anyFc = s.ac.some(a => ACFT[a] && ACFT[a].hasFc), anyPe = s.ac.some(a => ACFT[a] && ACFT[a].hasPe);
    if (anyFc && !s.prices.fc && s.prices.bc) s.prices.fc = Math.round(s.prices.bc * 2.42 / 1000) * 1000;
    if (anyPe && !s.prices.pe && s.prices.e) s.prices.pe = Math.round(s.prices.e * 1.97 / 1000) * 1000;
  }));
})();
