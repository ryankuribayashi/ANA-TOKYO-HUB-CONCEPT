# Korean Air / Asiana Tokyo schedule gaps (NW26, December 2026)

Researched 2026-12-08. Main source: FlightMapper route and flight pages, which carry the OAG-derived schedule with validity dates. I kept only the records valid in December 2026, meaning "Effective from 2026-10-25/26" or no end date. I did not use FlyTeam because FlightMapper loaded and had everything needed (a few 503s cleared on retry). All times are local: Seoul KST, Tokyo JST.

## Summary table (one row per rotation, December 2026)

"Tokyo arr" is the inbound flight arriving in Tokyo. "Tokyo dep" is the paired outbound. "(+1)" means the outbound leaves the next morning, so the aircraft night-stops in Tokyo. The pairings are my inference from the times; FlightMapper does not publish aircraft rotations.

| # | Tokyo apt | Other end | Flights (to Tokyo / from Tokyo) | Days | Other-end dep → Tokyo arr (JST) | Tokyo dep (JST) → other-end arr | Aircraft | KE number from 17 Dec 26 | Confidence | Source |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | HND T3 | GMP | KE2101 / KE2102 | Daily | 09:00 → 11:05 | 12:25 → 15:00 | 787-10 (781) | unchanged | High | [FM GMP–HND](https://info.flightmapper.net/route/KE_GMP_HND); [FM HND–GMP](https://info.flightmapper.net/route/KE_HND_GMP) |
| 2 | HND T3 | GMP | KE2103 / KE2104 | Daily | 16:20 → 18:35 | 19:50 → 22:25 | 787-10 (781) | unchanged | High | same |
| 3 | HND T3 | GMP | KE2105 / KE2106 | Daily (KE2106 from 26 Oct) | 19:30 → 21:35 | 09:45 (+1) → 12:25 | A321neo (32Q) per FM. AeroRoutes NW26 says A330-300 | Possible clash, see notes | High for times; medium for aircraft | same; [AeroRoutes NW26](https://www.aeroroutes.com/eng/260902-keoznw26int) |
| 4 | HND T3 | GMP | OZ1085 / OZ1075 | Daily | 08:40 → 10:45 | 12:05 → 14:40 | Asiana A330-300. Korean Air 787-10 from 17 Dec (AeroRoutes) | KE2107 / KE2108 | High | [FM OZ GMP–HND](https://info.flightmapper.net/route/OZ_GMP_HND); [FM OZ HND–GMP](https://info.flightmapper.net/route/OZ_HND_GMP); [AeroRoutes 08NOV26](https://www.aeroroutes.com/eng/261109-keoznw26) |
| 5 | HND T3 | GMP | OZ1045 / OZ1035 | Daily | 15:50 → 17:50 | 20:05 → 22:35 | Asiana A330-300. Korean Air 787-10 from 17 Dec (AeroRoutes) | KE2109 / KE2110 | High | same |
| 6 | HND T3 | GMP | OZ1065 / OZ1055 | Daily (OZ1055 from 26 Oct) | 19:35 → 21:45 | 08:40 (+1) → 11:15 | Asiana A330-300 | KE2105 / KE2106 (as listed) | High for times | same |
| 7 | NRT T1 | PUS | KE2129 / KE2130 | Daily | 09:25 → 11:35 | 12:45 → 15:05 | 737 MAX 8 (7M8) | unchanged | High | [FM PUS–NRT](https://info.flightmapper.net/route/KE_PUS_NRT); [FM NRT–PUS](https://info.flightmapper.net/route/KE_NRT_PUS) |
| 8 | NRT T1 | PUS | KE2131 / KE2132 | Daily | 16:20 → 18:30 | 19:40 → 22:00 | 737 MAX 8 (7M8) | unchanged | High | same |
| 9 | NRT T1 | CJU | KE2125 / KE2126 | Mon, Wed, Fri, Sun (4/wk in FM) | 11:20 → 13:40 | 14:50 → 17:45 | 737 MAX 8 (7M8) | unchanged | High for times; medium for frequency | [FM CJU–NRT](https://info.flightmapper.net/route/KE_CJU_NRT); [FM NRT–CJU](https://info.flightmapper.net/route/KE_NRT_CJU) |
| 10 | NRT T1 | ICN | OZ102 / OZ101 | Daily | 09:00 → 11:20 | 13:20 → 15:55 | A330-300 (333) in FM. AeroRoutes NW26 says 777-200ER (388 seat config); KE A350-900 6/wk from 17 Dec | KE701 / KE702 | High for times; medium for aircraft | [FM OZ ICN–NRT](https://info.flightmapper.net/route/OZ_ICN_NRT); [FM OZ NRT–ICN](https://info.flightmapper.net/route/OZ_NRT_ICN); [AeroRoutes 08NOV26](https://www.aeroroutes.com/eng/261109-keoznw26) |
| 11 | NRT T1 | ICN | OZ106 / OZ105 | Daily | 15:35 → 17:55 | 19:35 → 22:25 | Asiana A321neo (32Q). KE 737 MAX 8 from 17 Dec, 737-800 from 1 Jan 27 (AeroRoutes NW26) | KE715 / KE716 | High | [FM OZ106](https://info.flightmapper.net/flight/Asiana_Airlines_OZ_106); [FM OZ105](https://info.flightmapper.net/flight/Asiana_Airlines_OZ_105) |
| 12 | NRT T1 | ICN | OZ108 / OZ107 | Daily (OZ107 from 26 Oct) | 18:40 → 21:00 | 09:00 (+1) → 11:35 | A321ceo (321) in FM. AeroRoutes NW26 says A330-300 retained | KE717 / KE718 | High for times; medium for aircraft | [FM OZ108](https://info.flightmapper.net/flight/Asiana_Airlines_OZ_108); [FM OZ107](https://info.flightmapper.net/flight/Asiana_Airlines_OZ_107) |

## Q1. Korean Air GMP–HND

### Takeaway
Korean Air runs 3 daily GMP–HND rotations. KE2101/2102 and KE2103/2104 are 787-10 day turns. KE2105/2106 arrives in the evening and night-stops at HND.

### Cited Findings
- KE2101 GMP 09:00 → HND 11:05, KE2103 16:20 → 18:35 (both 781), and KE2105 19:30 → 21:35 (32Q), all daily from 25 Oct 2026 — [FlightMapper](https://info.flightmapper.net/route/KE_GMP_HND)
- KE2102 HND 12:25 → GMP 15:00 and KE2104 19:50 → 22:25 (781), daily from 25 Oct. KE2106 HND 09:45 → GMP 12:25 (32Q), daily from 26 Oct — [FlightMapper](https://info.flightmapper.net/route/KE_HND_GMP)
- AeroRoutes NW26 describes "1 of 3 daily KE2105/2106" as an A330-300 service — [AeroRoutes](https://www.aeroroutes.com/eng/260902-keoznw26int)

### Inferences
- KE2106 starting one day after KE2105 (26 vs 25 Oct) fits a night-stop: the aircraft arrives at 21:35 and leaves at 09:45 the next day.

### Gaps
- Aircraft conflict on KE2105/2106: FlightMapper says 32Q, AeroRoutes says 333.

## Q2. Asiana GMP–HND, and KE numbering after the merger

### Takeaway
Asiana runs 3 daily GMP–HND rotations on A330-300s. From 17 Dec 2026 Korean Air operates them under new KE21xx numbers.

### Cited Findings
- OZ1085 GMP 08:40 → HND 10:45, OZ1045 15:50 → 17:50 and OZ1065 19:35 → 21:45, all daily on 333 — [FlightMapper](https://info.flightmapper.net/route/OZ_GMP_HND)
- OZ1075 HND 12:05 → GMP 14:40, OZ1035 20:05 → 22:35 and OZ1055 08:40 → 11:15 (from 26 Oct), all daily on 333 — [FlightMapper](https://info.flightmapper.net/route/OZ_HND_GMP)
- Renumbering: OZ1085/1075 → KE2107/2108, OZ1045/1035 → KE2109/2110, OZ1065/1055 → KE2105/2106. These are operational numbers from 17 Dec 2026 at the earliest, with the OZ → KE switch rolling out for travel from 17 Dec 26 to 30 Jun 27 and already complete from 1 Jul 27 — [AeroRoutes 08NOV26](https://www.aeroroutes.com/eng/261109-keoznw26)
- Media coverage: flights on or after 17 Dec are operated by Korean Air under KE numbers — [Herald Corp](https://biz.heraldcorp.com/article/10872965); [AeroRoutes NW27](https://www.aeroroutes.com/eng/261102-keoznw27)
- An earlier NW26 filing labels these "KE1085/1075" and "KE1045/1035". FlightMapper shows KE1085 is actually a GMP–CJU domestic flight (11:20 → 12:35), so those labels meant "KE aircraft on the OZ flight", not new flight numbers — [FM KE1085](https://info.flightmapper.net/flight/Korean_Air_KE_1085)

### Inferences
- KE2105/2106 numbering clash: the merged OZ1065/1055 is listed as KE2105/2106, but Korean Air's own KE2105/2106 already exists at almost the same times (GMP 19:30 vs 19:35; HND 09:45 vs 08:40). The likely outcome is that the two night-stop rotations merge into one, or KE's own pair is renumbered. That would leave 5 rather than 6 combined daily GMP–HND rotations. This is unconfirmed. For the simulation, either keep 6 rotations or merge rows 3 and 6.
- Post-merger, all six rotations should operate from HND T3, the existing international terminal for both airlines.

### Gaps
- No source confirmed the final post-merger GMP–HND frequency, or whether the KE2105/2106 clash is resolved by consolidation.
- Post-17 Dec times could shift slightly. FlightMapper does not yet show the KE21xx replacement records.

## Q3. Korean Air PUS–NRT and CJU–NRT

### Takeaway
PUS–NRT runs 2 daily day-turns on the 737 MAX 8. CJU–NRT is a 737 MAX 8 day-turn that FlightMapper shows 4 times weekly, not 5.

### Cited Findings
- KE2129 PUS 09:25 → NRT 11:35 and KE2131 16:20 → 18:30, daily on 7M8 from 25 Oct — [FlightMapper](https://info.flightmapper.net/route/KE_PUS_NRT)
- KE2130 NRT 12:45 → PUS 15:05 and KE2132 19:40 → 22:00, daily on 7M8 from 25 Oct — [FlightMapper](https://info.flightmapper.net/route/KE_NRT_PUS)
- KE2125 CJU 11:20 → NRT 13:40 and KE2126 NRT 14:50 → CJU 17:45, Mon/Wed/Fri/Sun on 7M8 from 25 Oct — [FlightMapper CJU–NRT](https://info.flightmapper.net/route/KE_CJU_NRT); [FlightMapper NRT–CJU](https://info.flightmapper.net/route/KE_NRT_CJU)

### Inferences
- The "5 weekly from 29 Oct" in the brief is not reflected in FlightMapper's data. A fifth day may have been added after the feed snapshot.

### Gaps
- Fifth weekly CJU frequency: not found.

## Q4. Asiana ICN–NRT

### Takeaway
Asiana has three daily ICN–NRT rotations. From 17 Dec 2026 they become KE701/702, KE715/716 and KE717/718. OZ108/107 night-stops at NRT.

### Cited Findings
- OZ102 ICN 09:00 → NRT 11:20 and OZ101 NRT 13:20 → ICN 15:55, daily (333 per FlightMapper) — [FM ICN–NRT](https://info.flightmapper.net/route/OZ_ICN_NRT); [FM NRT–ICN](https://info.flightmapper.net/route/OZ_NRT_ICN)
- OZ106 ICN 15:35 → NRT 17:55 and OZ105 NRT 19:35 → ICN 22:25, daily on 32Q from 25 Oct — [FM OZ106](https://info.flightmapper.net/flight/Asiana_Airlines_OZ_106); [FM OZ105](https://info.flightmapper.net/flight/Asiana_Airlines_OZ_105)
- OZ108 ICN 18:40 → NRT 21:00 (321, from 25 Oct) and OZ107 NRT 09:00 → ICN 11:35 (321, from 26 Oct), both daily — [FM OZ108](https://info.flightmapper.net/flight/Asiana_Airlines_OZ_108); [FM OZ107](https://info.flightmapper.net/flight/Asiana_Airlines_OZ_107)
- Renumbering: OZ102/101 → KE701/702, OZ106/105 → KE715/716, OZ108/107 → KE717/718. Separately, OZ178/177 ICN–HND → KE755/756 (not in this brief's scope) — [AeroRoutes 08NOV26](https://www.aeroroutes.com/eng/261109-keoznw26)

### Inferences
- OZ108 → OZ107 (arrives 21:00, leaves 09:00 the next day) is an NRT night-stop. Together with KE705/706, that makes 2 Korean-group aircraft night-stopping at NRT.

### Gaps
- Aircraft for OZ102/101 and OZ108/107 differ between FlightMapper (333 / 321) and AeroRoutes NW26 (388 seat config / 333). Post-17 Dec equipment follows the AeroRoutes NW26 notes.
- Asiana also flies ICN–HND (OZ178/177). It was outside this brief and I did not check its times.
