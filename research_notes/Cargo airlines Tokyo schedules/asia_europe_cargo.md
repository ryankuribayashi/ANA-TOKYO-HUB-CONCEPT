# Asian, Middle Eastern and European Freighter Operations at Tokyo (NRT / HND), Winter 2026-27

Research date: 2026-12-09. Season: IATA NW26, 25 Oct 2026 to 27 Mar 2027 (season dates confirmed by [JAL Cargo NW26 release](https://www.jal.co.jp/jp/en/jalcargo/inter/news/20261001-02/)).

Method caveat: no consolidated public freighter timetable exists for Narita or Haneda. The main structured source was FlightMapper (info.flightmapper.net), which labels "Scheduled Cargo" flights. Most of its freighter records are from the Jan-Mar 2026 (NW25) and summer 2026 (NS26) filings. Only Cargolux shows an explicit NW26 validity (from 2026-10-27). FlightMapper stopped responding partway through the research (timeouts on four consecutive fetches), so several carriers could not be checked. FR24 and FlightAware are JavaScript-rendered and were not usable. All times are local (JST at Tokyo). Days use 0=Sun..6=Sat.

## Q1. Which rotations can be confirmed, with flight numbers, days, times and aircraft?

### Takeaway
Rotation-level data could be confirmed for only about six foreign freighter operators at Narita: Air Hong Kong, Cathay Cargo, Cargolux, China Cargo Airlines, Emirates SkyCargo, and SF Airlines / China Postal (route only, no times). No scheduled foreign freighter was found at Haneda. Korean Air, China Airlines, EVA, Turkish, Qatar, Lufthansa, Singapore and the other listed carriers could not be verified (see Gaps).

### Cited Findings

**Simulator-ready table (confirmed or partly confirmed rows)**

| # | Airline | IATA | Flight in / out | Airport | Routing | Days in (0=Sun) | Arr NRT | Days out | Dep NRT | Aircraft | Confidence / source |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Air Hong Kong (Cathay group, operates for DHL) | LD | LD208 / LD209 | NRT | HKG-NRT-HKG | 2,3,4,5 | 08:15 (A330F filing: 08:40) | 1,2,3,4,5,6 | 21:30 | 747-400F from 31 Mar 2026 (A330-300F before) | Medium. NS26 filing; NW26 not seen. [FM HKG-NRT](https://info.flightmapper.net/route/YY_HKG_NRT), [FM NRT-HKG](https://info.flightmapper.net/route/YY_NRT_HKG) |
| 1b | Air Hong Kong | LD | LD208 (Sat) | NRT | HKG-NRT | 6 | 08:50 | (see row 1) | 21:30 | 747-400F | Medium. Same sources |
| 1c | Air Hong Kong | LD | LD208 (Sun) | NRT | HKG-NRT | 0 | 09:05 | (departs Mon 21:30) | 21:30 | 747-400F | Medium. Same sources |
| 2 | Cathay Cargo | CX | CX6 / CX5 | NRT | HKG-NRT-TPE-HKG | variable, about 3-5/wk; mid-March 2026 pattern 0,2,3,4,6 | 06:15 (dep HKG 01:05; 00:50 on Fri) | same day as arrival | 08:20 (arr TPE 11:20, then TPE 12:50 to HKG 15:05) | 747-8F / 747-400F mix | Medium-low. Jan-Mar 2026 data; days change week to week. [FM CX5](https://info.flightmapper.net/flight/Cathay_Pacific_CX_5), [FM HKG-NRT](https://info.flightmapper.net/route/YY_HKG_NRT), [FM NRT-TPE](https://info.flightmapper.net/route/YY_NRT_TPE) |
| 3 | Cargolux | CV | CV7332 (in and out) | NRT | LUX-NRT-HKG (dep LUX Tue 20:10) | 3 | 17:30 | 3 | 19:30 (arr HKG 23:40) | 747F (747-400F / 747-8F) | High for NW26: validity "from 2026-10-27". [FM CV7332](https://info.flightmapper.net/flight/Cargolux_CV_7332) |
| 4 | Cargolux | CV | CV7355 | NRT | NRT-HKG (the inbound leg is probably from LUX; not verified) | ? | ? | ? | ? | 747F | Low. Flight number only. [FM NRT airport](https://info.flightmapper.net/airport/NRT) |
| 5 | Cargolux Italia | C8 (ICAO ICV) | ICV9263 / 9266 / 9275 | NRT | NRT-HKG | ? | ? | ? | ? | 747-400F | Low. Flight numbers only. [FM NRT airport](https://info.flightmapper.net/airport/NRT) |
| 6 | China Cargo Airlines | CK | CK241? / CK242 | NRT | PVG-NRT-PVG | ? (probably the same days as departure) | ? (likely early morning) | 3,5,6 | 09:55 (arr PVG 12:05) | 777F | Medium for outbound, low for inbound. [FM CK242](https://info.flightmapper.net/flight/China_Cargo_Airlines_CK_242) |
| 7 | China Cargo Airlines | CK | CK254 | NRT | NRT-PVG | ? | ? | ? | ? | 777F (assumed) | Low. [FM NRT airport](https://info.flightmapper.net/airport/NRT) |
| 8 | China Postal Airlines | CF | CF208 / CF286 / CF228 | NRT | NRT-PVG / NRT-HGH / NRT-CGO | ? | ? | ? | ? | 737F / 757F (fleet typical, unverified) | Low. [FM NRT airport](https://info.flightmapper.net/airport/NRT) |
| 9 | SF Airlines | O3 | O3364 / O3276 | NRT | NRT-SZX and NRT-XIY | ? | ? | ? | ? | 757F / 767F / 747F (unverified) | Low. [FM NRT airport](https://info.flightmapper.net/airport/NRT) |
| 10 | Emirates SkyCargo | EK | EK9413 / EK9414 | NRT | DXB (or DWC)-NRT-DXB | 6 (2025 launch day) plus a second weekly day added mid-2026 (unknown) | about 10:00 (01:00 UTC, per 2025 schedule) | 6 + ? | about 12:00 (03:00 UTC) | 777F | Medium for the route, low for times. [Airways 2025](https://airwaysmag.com/new-post/emirates-skycargo-narita-freighter-flights), [Aviation Week](https://aviationweek.com/air-transport/airlines-lessors/emirates-start-freighter-flights-tokyo-narita-airport-may), [Aviation A2Z, Jun 2026](https://aviationa2z.com/index.php/2026/06/25/emirates-adds-new-freighter-flights-across-east-asia/) |

**Supporting facts**
- FlightMapper lists the NRT freighter operators: Atlas (5Y), NCA (KZ), Cargolux (CV7332, CV7355 to HKG), Cargolux Italia (ICV9263/9266/9275 to HKG), Cargojet (W8, NRT-YVR and NRT-HGH), China Cargo Airlines (CK242, CK254 to PVG), China Postal (CF208 PVG, CF286 HGH, CF228 CGO), and SF Airlines (O3364 SZX, O3276 XIY). — [FlightMapper NRT](https://info.flightmapper.net/airport/NRT)
- Air Hong Kong LD209 departs NRT Mon-Sat at 21:30 and arrives HKG at 01:30 (+1) on the A330-300F (to 28 Mar 2026), or 01:25 (+1) on the 747-400F (from 30 Mar 2026). — [FM NRT-HKG](https://info.flightmapper.net/route/YY_NRT_HKG)
- Air Hong Kong LD208 inbound to NRT: Tue-Fri dep HKG 03:35, arr 08:15; Sat 04:10, arr 08:50; Sun 04:25, arr 09:05 (747-400F, from 29-31 Mar / 4 Apr 2026). The earlier A330F filing was 08:40 / 09:10 / 09:20. — [FM HKG-NRT](https://info.flightmapper.net/route/YY_HKG_NRT)
- Cathay CX6 HKG 01:05 to NRT 06:15 (00:50 on Fridays), and CX5 NRT 08:20 to TPE 11:20 to HKG 15:05. Both are labelled "Scheduled Cargo" on the 747-8F or 747-400F, with days changing week to week through Jan-Mar 2026. — [FM CX5](https://info.flightmapper.net/flight/Cathay_Pacific_CX_5); [FM HKG-NRT](https://info.flightmapper.net/route/YY_HKG_NRT)
- Cargolux CV7332 departs LUX Tue 20:10, arrives NRT Wed 17:30, and continues NRT 19:30 to HKG 23:40 on a 747F. Entries are valid until 24 Mar 2026, 31 Mar to 20 Oct 2026, and from 27 Oct 2026. — [FM CV7332](https://info.flightmapper.net/flight/Cargolux_CV_7332)
- JAL sells capacity on partner 747F flights to Luxembourg (Cargolux) and Chicago (Kalitta) from Narita in NW26. — [JAL press release, Oct 2026](https://press.jal.co.jp/en/release/202610/009745.html); [Air Cargo News, Oct 2026](https://www.aircargonews.net/airlines/2026/10/japan-airlines-and-nippon-express-launch-asia-north-america-routes/)
- China Cargo CK242 departs NRT 09:55 and arrives PVG 12:05, Wed/Fri/Sat, on a 777F, with no validity dates shown. — [FM CK242](https://info.flightmapper.net/flight/China_Cargo_Airlines_CK_242)
- Emirates SkyCargo launched weekly DXB-NRT 777F flights from 24 May 2025 (EK9413 arriving Saturdays about 01:00 UTC; EK9414 departing about 03:00 UTC). On 24 Jun 2026 it doubled Narita to two weekly freighters. — [Airways](https://airwaysmag.com/new-post/emirates-skycargo-narita-freighter-flights); [Aviation A2Z](https://aviationa2z.com/index.php/2026/06/25/emirates-adds-new-freighter-flights-across-east-asia/); [Aviation Week](https://aviationweek.com/air-transport/emirates-skycargo-expands-freighter-network-narita-international-airport)

### Inferences
- Air Hong Kong is the most predictable foreign daily-pattern freighter: a morning arrival around 08:15-09:05 and a 21:30 departure, with the aircraft on the ground about 12 hours. It probably runs the same in NW26, but that is unverified.
- Cathay's CX6/CX5 is a short morning turnaround: arrival 06:15, departure 08:20, about 2 hours on the ground.
- China Cargo's CK241 inbound is probably an early-morning PVG-NRT arrival before the 09:55 CK242 departure. That follows the pattern of other China-Japan freighter turns but is not verified.
- Cargojet (W8) is Canadian, so it falls outside this scope (North American). Atlas, Kalitta, Western Global, NCA, ANA and JAL are also out of scope.

### Gaps
- NW26 FlightMapper validity was confirmed only for Cargolux. All other times are NW25/NS26 filings and may have shifted for winter.
- Return / inbound times for CK, CF and O3 are unknown (FlightMapper timed out).

## Q2. Which listed carriers could not be verified, or appear suspended?

### Takeaway
For most of the requested carriers no current Tokyo freighter schedule could be found in public sources during this session. That reflects source limits, not confirmed absence.

### Cited Findings
- Korean Air runs 23 freighters (12 B777F, 7 B747-8F, 4 B747-400ERF), but no Haneda or Narita freighter routing was found in search results. — [The Loadstar](https://theloadstar.com/?p=324260)
- The FlightMapper NRT-ICN page 1 showed no cargo flights; only passenger services were on that page. — [FM NRT-ICN](https://info.flightmapper.net/route/YY_NRT_ICN)
- The FlightMapper NRT-TPE page 1 showed only Cathay CX5 as cargo. No China Airlines, EVA or Starlux freighters appeared on that page, but six further pages were not read. — [FM NRT-TPE](https://info.flightmapper.net/route/YY_NRT_TPE)
- Targeted searches for Turkish Cargo, Qatar Cargo, Etihad, Silk Way, Starlux and SF Airlines at Narita returned nothing beyond JAL-related news. — (search returned no relevant sources)

### Inferences
- Carriers likely to be operating NRT freighters but unverified here: Korean Air (KE), China Airlines (CI), EVA (BR), Asiana's former freighter unit (sold to Air Incheon, rebranded Air Zeta), Air China Cargo (CA), China Southern (CZ), Qatar (QR), Turkish (TK), Lufthansa Cargo / AeroLogic (LH/3S), Singapore (SQ) and MASkargo (MH). They should be modelled as low-confidence placeholders if needed, not as fact.
- Thai Airways, YTO Cargo, Central Airlines, Etihad Cargo and Silk Way West: no evidence of a scheduled NRT freighter was found.

### Gaps
- KE, OZ/Air Zeta, CI, BR, JX, CA, CZ, YG, I9, SQ, TG, MH, QR, TK, EY, LH/3S and 7L: exact flight numbers, days and times were not obtainable. Next step: FlightMapper route pages ICN-NRT, TPE-NRT (pages 2-7), PEK-NRT, CAN-NRT, DOH-NRT, IST-NRT and FRA-NRT once the site responds, plus each airline's cargo schedule PDF.
- AirBridgeCargo successors: no information found.

## Q3. Is there any foreign freighter activity at Haneda, and what is the total daily movement count?

### Takeaway
No scheduled foreign freighter at Haneda was found. JAL's own late-night 767F flights are described as the only scheduled freighters at HND. Confirmed foreign freighter movements at Narita total about 32 a week (about 4-5 a day). The real total is certainly higher because major Asian carriers could not be verified.

### Cited Findings
- JAL's freighters "are the only scheduled cargo flights in Japan to service Haneda Airport", operating late at night (2024 statement; it may be dated). — [JAL press release, Aug 2024](https://press.jal.co.jp/en/release/202408/008295.html)

### Inferences
- Confirmed weekly movements at NRT (arrivals + departures): Air Hong Kong about 12 (6 in, 6 out); Cathay about 8 (4+4); Cargolux CV7332 2; China Cargo CK241/242 6; Emirates 4. That totals about 32 a week, or about 4.6 a day.
- Adding row-level-unknown operators (CV7355, Cargolux Italia, CK254, China Postal x3, SF x2), at a guessed 1-3/wk each, plus the unverified KE/CI/BR/CA/CZ/QR/TK/LH operations, a realistic simulator figure is roughly 15-30 foreign (non-JP, non-NA) freighter movements a day at NRT. This is an estimate with low confidence.
- For simulation: freighter arrivals cluster at 05:00-10:00 (CX 06:15, LD 08:15-09:05, CK in the morning) and departures at 08:00-12:00 and 19:00-22:00 (CX 08:20, CK 09:55, CV 19:30, LD 21:30). Narita's curfew (no operations about 00:00-05:00) bounds this. Model HND at zero foreign freighters.

### Gaps
- No authoritative per-day freighter movement statistic from Narita International Airport Corp. (NAA) for NW26 was found.
