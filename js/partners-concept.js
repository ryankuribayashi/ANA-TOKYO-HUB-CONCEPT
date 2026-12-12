// Concept adjustments to the researched partner timetable (js/partners.js).
// The real schedule stays in partners.js; this file reshapes it for the single Tokyo hub:
//  • the user's partner networks for T4 / T5 (one daily rotation per city unless stated)
//  • alliance partners fill the days ANA / JAL don't fly on their non-daily routes
//    (e.g. Iberia covers the MAD/BCN days JAL skips, ITA the FCO/MXP days ANA skips)
// Flights marked conf: 'concept' are not in today's real timetable; their times are modelled on
// the same carrier's other Tokyo flights. Load after partners.js.
(function () {
  if (typeof PARTNERS === 'undefined') return;
  const DAILY = [0, 1, 2, 3, 4, 5, 6];
  const drop = nos => { for (let i = PARTNERS.length - 1; i >= 0; i--) if (nos.includes(PARTNERS[i].inNo)) PARTNERS.splice(i, 1); };
  const set = (inNo, patch) => { const p = PARTNERS.find(x => x.inNo === inNo); if (p) Object.assign(p, patch); };
  const add = e => PARTNERS.push({ conf: 'concept', depNextDay: false, arrDays: DAILY, ...e });
  const like = (inNo, e) => { const p = PARTNERS.find(x => x.inNo === inNo); add({ ...p, conf: 'concept', ...e }); };
  const notIn = days => DAILY.filter(d => !days.includes(d));

  // ── T4: North America ──────────────────────────────────────────────────
  // United: daily LAX SFO IAH DEN IAD EWR HNL ORD (one rotation each); its 737 Pacific network stays
  drop(['UA875', 'UA39', 'UA131', 'UA881']);                 // second SFO / LAX / EWR / ORD rotations
  set('UA803', { dep: '18:30' });                             // IAD: give the aircraft a real turn
  like('UA837', { from: 'HNL', city: 'Honolulu', inNo: 'UA901', outNo: 'UA902', arr: '15:40', dep: '17:20', ac: '772', acName: 'Boeing 777-200ER' });
  // Air Canada: daily YVR YUL YYZ
  drop(['AC9']); set('AC5', { arrDays: DAILY });
  // WestJet: daily YYC, partnered with JAL → parks with oneworld
  set('WS80', { alliance: 'oneworld' });
  // American: daily LAX SFO DFW JFK ORD HNL
  drop(['AA175']);
  like('AA61', { from: 'SFO', city: 'San Francisco', inNo: 'AA27', outNo: 'AA28', arr: '15:10', dep: '17:15' });
  like('AA61', { from: 'ORD', city: 'Chicago O\'Hare', inNo: 'AA153', outNo: 'AA154', arr: '15:50', dep: '17:45' });
  like('AA61', { from: 'HNL', city: 'Honolulu', inNo: 'AA121', outNo: 'AA122', arr: '14:55', dep: '16:35' });
  // Alaska / Hawaiian: daily HNL and SEA, 4× weekly Anchorage
  drop(['AS831']);
  like('AS123', { from: 'ANC', city: 'Anchorage', inNo: 'AS101', outNo: 'AS102', arr: '15:20', dep: '17:00', arrDays: [1, 3, 5, 0] });

  // ── T5: Oceania ────────────────────────────────────────────────────────
  // Qantas (JAL partner): daily SYD and MEL, 4× weekly BNE and PER — on the days JAL doesn't fly first
  drop(['QF25', 'QF49']);
  set('QF61', { arrDays: [0, 3, 4, 1] });                     // JAL BNE flies Mon/Tue/Fri/Sat
  like('QF61', { from: 'PER', city: 'Perth', inNo: 'QF71', outNo: 'QF72', arr: '08:40', dep: '11:00', ac: '332', acName: 'Airbus A330-200', arrDays: [1, 4, 5, 2] });  // JAL PER flies Tue/Wed/Sat/Sun
  // Air New Zealand (ANA partner): daily Auckland
  drop(['NZ95']);
  // Fiji Airways (oneworld connect) covers the Nadi days JAL skips
  set('FJ351', { arrDays: notIn([1, 4, 5, 0]) });

  // ── T5: Europe — partners fill ANA / JAL's non-daily routes ────────────
  set('AZ792', { arrDays: notIn([1, 3, 5, 0]) });             // ANA FCO Mon/Wed/Fri/Sun → ITA the rest
  like('AZ792', { from: 'MXP', city: 'Milan Malpensa', inNo: 'AZ786', outNo: 'AZ787', arr: '10:40', dep: '12:40', arrDays: notIn([2, 4, 6, 0]) });
  set('LX160', { arrDays: notIn([1, 3, 5, 6]) });             // ANA ZRH → SWISS the other days
  like('LX160', { from: 'GVA', city: 'Geneva', inNo: 'LX166', outNo: 'LX167', arr: '09:40', dep: '11:50', ac: '333', acName: 'Airbus A330-300', arrDays: notIn([0, 2, 4, 6]) });
  add({ al: 'OS', airline: 'Austrian Airlines', alliance: 'star', region: 'long', tokyo: 'NRT', from: 'VIE', city: 'Vienna', inNo: 'OS25', outNo: 'OS26',
    arr: '08:50', dep: '11:10', arrDays: notIn([0, 2, 4, 5]), ac: '772', acName: 'Boeing 777-200ER', tail: '#e30613' });   // ANA VIE → Austrian the rest
  set('LO79', { arrDays: notIn([1, 3, 5, 6]) });              // ANA WAW → LOT the rest
  // ── T5: Middle East & Africa — ANA flies CAI Mon/Wed/Fri and ADD Tue/Thu/Sat; Star partners fly the other days
  set('MS964', { arrDays: notIn([1, 3, 5]), conf: 'concept' });    // EgyptAir Cairo on ANA's off days
  set('ET672', { arrDays: notIn([2, 4, 6]), conf: 'concept' });    // Ethiopian Addis Ababa (via Seoul) on ANA's off days
  set('IB281', { arrDays: notIn([1, 3, 5, 0]) });             // JAL MAD → Iberia the rest
  like('IB281', { from: 'BCN', city: 'Barcelona', inNo: 'IB287', outNo: 'IB288', arr: '19:40', dep: '22:40', arrDays: notIn([2, 4, 6, 0]) });   // JAL BCN → Iberia the rest
})();
