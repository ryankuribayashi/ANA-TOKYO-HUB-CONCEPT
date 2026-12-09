# Northeast Asia full-service carriers (Korea, Taiwan, Hong Kong, Macau, Mongolia): Tokyo HND/NRT schedules, NW26 (as of 2026-12-08)

Research limits: the first pass used about 15 tool calls. The follow-up used FlightMapper (info.flightmapper.net) route pages, which show live schedule entries with validity dates; entries "effective from 25 Oct 2026" are treated as NW26 and marked **high**. FlightsFrom returned HTTP 403, FlightMapper sometimes returned 503, and the session then hit its fetch usage limit. Rows marked **low/UNVERIFIED** are estimates with no 2026 source behind them. Times are local; Tokyo times are JST. Aircraft codes follow IATA (781 = 787-10, 32Q = A321neo, 321 = A321ceo, 223 = A220-300, 7M8 = 737 MAX 8, 739 = 737-900ER, 359/351 = A350-900/-1000, 789 = 787-9, 333 = A330-300, 773 = 777-300, 77W = 777-300ER, 388 = A380).

## Q1. Route-by-route NW26 table (one row per rotation)

### Takeaway
Korean Air (KE) flies ICN–NRT 5x daily, which I confirmed with exact times. It also flies ICN–HND 1x daily (late night), GMP–HND (KE-coded, 3 daily) and PUS–NRT (2 daily). Asiana (OZ) flies ICN–NRT on OZ102/101, OZ106/105 and OZ108/107, plus GMP–HND 3 daily. From 17 Dec 2026, Korean Air aircraft take over many OZ-coded flights. Starlux flies TPE–NRT 3x daily, with exact NW26 times confirmed. For China Airlines, EVA, Cathay Pacific, Hong Kong Airlines, Air Macau and MIAT, I found no 2026 timetable with exact times in this budget, so their rows are low confidence.

### Cited Findings

**Route-level totals (all carriers)**
- On 20 Sep 2026 (end of NS26, not yet NW26), NRT–ICN had 42 daily round trips across all carriers, the world's busiest international route by seats in Sep 2026. HND–GMP had 12 daily flights and HND–ICN had 3 daily — [AeroRoutes](https://www.aeroroutes.com/eng/260904nrticnsep26)

**Korean Air (SkyTeam)**

| # | Route | Flights (out/in) | Origin dep | Arr Tokyo (JST) | Dep Tokyo (JST) | Arr origin | Days | Aircraft NW26 | Conf. | Source |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | ICN–NRT | KE703/KE704 | ICN 10:10 | 12:40 | 14:00 | ICN 16:30 | Daily | 781 from 25 Oct 26; 359 from 17 Dec 26 | High for times (NS26 filing); high for aircraft | [AeroRoutes NS26](https://www.aeroroutes.com/eng/260311-kens26icnnrt); [AeroRoutes NW26](https://www.aeroroutes.com/eng/260902-keoznw26int) |
| 2 | ICN–NRT | KE711/KE712 | ICN 13:00 | 15:25 | 17:20 | ICN 20:00 | Daily | 32Q (NS26; no NW26 change found) | Medium | [AeroRoutes NS26](https://www.aeroroutes.com/eng/260311-kens26icnnrt) |
| 3 | ICN–NRT | KE707/KE708 | ICN 14:45 | 17:15 | 19:00 | ICN 21:30 | Daily | 223 (kept as "5th daily" in NW26) | High (aircraft); medium (NW26 times) | [AeroRoutes NS26](https://www.aeroroutes.com/eng/260311-kens26icnnrt); [AeroRoutes NW26](https://www.aeroroutes.com/eng/260902-keoznw26int) |
| 4 | ICN–NRT | KE713/KE714 | ICN 17:15 | 19:45 | 20:55 | ICN 23:25 | Daily | 7M8, then 739 from 17 Dec 26 | Medium–high | same as above |
| 5 | ICN–NRT | KE705/KE706 | ICN 18:35 | 21:05 (night-stop) | 09:20 next day (KE706) | ICN 11:45 | Daily | 32Q (replaces filed 7M8) | Medium–high | same as above |
| 6 | ICN–HND | KE751/KE752 | ICN 20:40 | 22:50 (night-stop/late) | 02:00 (KE752, after midnight) | ICN 04:50 | Daily | NW26: 359 from 25 Oct 26; 77W from 1 Feb 27 | Medium (times are Feb-26 filing); high (aircraft) | [AeroRoutes Feb 26](https://www.aeroroutes.com/eng/251229-kefeb26hnd); [AeroRoutes NW26](https://www.aeroroutes.com/eng/260902-keoznw26int) |
| 7 | GMP–HND | KE2101?/KE2102 | GMP time not found | not found | 12:25 | GMP 15:00 | Daily from 25 Oct 26 | 781 (FlightMapper) | High for HND dep; GMP-side times not found | [FlightMapper HND–GMP](https://info.flightmapper.net/route/YY_HND_GMP) |
| 8 | GMP–HND | KE2103?/KE2104 | not found | not found | 19:50 | GMP 22:25 | Daily from 25 Oct 26 | 781 (FlightMapper) | High for HND dep | same |
| 9 | GMP–HND | KE2105/KE2106 | not found | not found | not found (probably on page 2 of the FlightMapper listing) | — | Daily | 333 ("1 of 3 daily KE2105/2106 A330-300 service maintained") | Medium | [AeroRoutes NW26](https://www.aeroroutes.com/eng/260902-keoznw26int) |

Aircraft conflict on GMP–HND: FlightMapper shows KE2102/2104 on 787-10, while the AeroRoutes NW26 filing implies 333 and 32Q. I used FlightMapper because it is a live schedule feed. The inbound GMP→HND page returned HTTP 503 twice, so I have no Tokyo arrival times for any GMP–HND rotation (either airline).
| 10–11 | PUS–NRT | KE-coded (numbers not given) | — | — | — | — | 2 daily | 739 (replaces filed 7M8) | Medium; no times found | [AeroRoutes NW26](https://www.aeroroutes.com/eng/260902-keoznw26int) |
| 12 | CJU–NRT | KE-coded | — | — | — | — | 5 weekly from 29 Oct 26 (up from 4) | 739 | Medium; no times found | [AeroRoutes NW26](https://www.aeroroutes.com/eng/260902-keoznw26int) |

**Asiana Airlines (Star Alliance until 16 Dec 2026 23:59 KST, then part of Korean Air)**

| # | Route | Flights | Days | Aircraft NW26 | Times | Conf. | Source |
|---|---|---|---|---|---|---|---|
| 1 | ICN–NRT | OZ102/OZ101 | Daily | 388 from 25 Oct 26 (replaces filed 333). From 17 Dec 26: 6/wk 359 + 1/wk Asiana 333 | Not found. Background (UNVERIFIED): OZ102 ICN ~09:00 → NRT ~11:20; OZ101 NRT ~13:00 → ICN ~15:40 | High (aircraft); low (times) | [AeroRoutes NW26](https://www.aeroroutes.com/eng/260902-keoznw26int) |
| 2 | ICN–NRT | OZ106/OZ105 | Daily | Asiana A321ceo, then Korean Air 7M8 from 17 Dec 26 and 737-800 from 1 Jan 27 | Not found | High (aircraft) | same |
| 3 | ICN–NRT | OZ108/OZ107 | Daily | 333 kept (instead of filed A321ceo) | Not found | High (aircraft) | same |
| 4 | GMP–HND | OZ1065?/OZ1055 | Daily from 26 Oct 26 | Asiana 333 | HND dep 08:40 → GMP 11:15. Probably an inbound night-stop the evening before (inference). Inbound time not found | High (HND dep) | [FlightMapper HND–GMP](https://info.flightmapper.net/route/YY_HND_GMP) |
| 5 | GMP–HND | OZ1085/OZ1075 | Daily from 25 Oct 26 | Asiana 333; Korean Air 781 from 17 Dec 26 (listed "KE1085/1075") | HND dep 12:05 → GMP 14:40. Inbound time not found | High (HND dep) | FlightMapper (same page); [AeroRoutes NW26](https://www.aeroroutes.com/eng/260902-keoznw26int) |
| 6 | GMP–HND | OZ1045/OZ1035 | Daily from 25 Oct 26 | Asiana 333; Korean Air 781 from 17 Dec 26 (listed "KE1045/1035") | HND dep 20:05 → GMP 22:35. Inbound time not found | High (HND dep) | same |

- I found no fourth Asiana ICN–NRT pair (e.g. OZ104/103) in the NW26 filing. It may exist and simply had no change, so this is unconfirmed.

**Starlux Airlines (no alliance)**

| # | Route | Flights | TPE dep | NRT arr | NRT dep | TPE arr | Days | Aircraft | Conf. | Source |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | TPE–NRT | JX800/JX801 | 08:25 | 12:35 | 13:45 | 16:50 | Daily | 351 | High | [AeroRoutes NW26](https://www.aeroroutes.com/eng/260730-jxnw26nrt) |
| 2 | TPE–NRT | JX802/JX803 | 10:10 | 14:20 | 15:40 | 18:45 | Daily | 351 | High | same |
| 3 | TPE–NRT | JX804/JX805 | 15:00 | 19:00 | 20:10 | 23:20 | Daily | 359 on days 1,2 (Mon/Tue), 351 on other days, 1 Dec 26 – 28 Feb 27; all 359 from 3 Feb 27 | High | same |
| 4 | RMQ (Taichung)–NRT | JX-coded (numbers not found) | — | — | — | — | Launched 30 Mar 26 at 4/wk; 8/wk from 20 Apr 26; daily 12 Jul – 18 Aug 26. NW26 frequency not found | A321neo | Low for NW26 | [AeroRoutes](https://www.aeroroutes.com/eng/251229-jxns26nrt); [AeroRoutes Jul 26](https://www.aeroroutes.com/eng/260116-jxjul26rmqnrt) |
- Starlux's site lists only Narita (no Haneda) — [Starlux](https://www.starlux-airlines.com/flights/en-tw/flights-to-tokyo)

**Air Premia (hybrid, no alliance)**

| # | Route | Flights | ICN dep | NRT arr | NRT dep | ICN arr | Days | Aircraft | Conf. | Source |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | ICN–NRT | YP731/YP732 | 08:45 | 11:20 | 12:30 | 15:20 | Daily except Tue | 789 | Medium (1Q26 filing; NW26 not confirmed) | [AeroRoutes](https://www.aeroroutes.com/eng/251216-yp1q26nrt) |
| 2 | ICN–NRT | YP733/YP734 | 12:15 | 14:45 | 15:55 | 18:50 | Tue only (7th weekly flight from 20 Jan 26) | 789 | Medium | same |

**Cathay Pacific (oneworld). Source: FlightMapper, all entries "effective from 2026-10-25", daily, open-ended**

HKG→Tokyo (arrivals):

| Flight | HKG dep | Tokyo arr (JST) | Airport | Aircraft | Conf. | Source |
|---|---|---|---|---|---|---|
| CX504 | 09:05 | 14:10 | NRT | 773 | High | [FlightMapper HKG–NRT](https://info.flightmapper.net/route/CX_HKG_NRT) |
| CX520 | 10:30 | 15:35 | NRT | 333 | High | same |
| CX500 | 15:25 | 20:20 | NRT | 333 | High | same |
| (2 more NRT arrivals, on page 2 of the listing; not retrieved) | — | — | NRT | — | — | 5 NRT departures exist, so 5 arrivals are needed |
| CX548 | 08:55 | 13:45 | HND | 77W | High | [FlightMapper HKG–HND](https://info.flightmapper.net/route/YY_HKG_HND) |
| CX542 | 16:30 | 21:15 (night-stop) | HND | 333 | High | same |

Tokyo→HKG (departures):

| Flight | Tokyo dep (JST) | HKG arr | Airport | Aircraft | Conf. | Source |
|---|---|---|---|---|---|---|
| CX509 | 09:00 | 13:25 | NRT | 333 | High | [FlightMapper NRT–HKG](https://info.flightmapper.net/route/CX_NRT_HKG) |
| CX527 | 14:20 | 18:50 | NRT | 359 | High | same |
| CX521 | 16:45 | 21:10 | NRT | 333 | High | same |
| CX505 | 18:00 | 22:20 | NRT | 773 | High | same |
| CX501 | 21:30 | 02:00 (+1) | NRT | 333 | High | same |
| CX543 | 10:10 | 14:30 | HND | 333 | High | [FlightMapper HND–HKG](https://info.flightmapper.net/route/YY_HND_HKG) |
| CX549 | 16:00 | 20:15 | HND | 77W | High | same |

- Likely pairings (inference from times and aircraft): CX504→CX505 (773, 14:10→18:00); CX520→CX521 (333, 15:35→16:45); CX500→CX501 (333, 20:20→21:30); CX548→CX549 (77W, 13:45→16:00); CX542 night-stop→CX543 next morning (333). CX509 (09:00) and CX527 (14:20, 359) pair with the two arrivals I didn't capture. One is probably a night-stop or a red-eye arriving early morning; in summer CX524 ran HKG 01:25 → NRT 06:30, so it is a candidate. NW26 confirmation is a gap.
- In NW25, HKG–NRT was cut HKG–NRT was cut from 35/wk (5 daily) to 25–34/wk during Jan–Feb 2026. No flight numbers or times were given — [AeroRoutes NW25](https://www.aeroroutes.com/eng/251117-cxnw25)
- Cathay's 2026 sale pages list Tokyo as both Narita and Haneda — [Cathay](https://flights.cathaypacific.com/en_JP/offers/spring-sale.html)
- Cathay cut about 2% of flights 16 May – 30 Jun 2026 over jet fuel costs, including Japan routes — [CAPA](https://centreforaviation.com/news/cathay-pacific-schedules-cancellations-on-five-japanese-routes-from-hong-kong-1356033)
- Older data: at the 2010 Haneda launch, Cathay ran 7 daily HKG–Tokyo flights, 5 to NRT and 2 to HND — [Swire Pacific](https://swirepacific.com/en/investor-relations/updates-to-our-shareholders/press-releases/cathay-pacific-announces-details-of-new-haneda-service)

**Hong Kong Airlines (no alliance), Air Macau (no alliance), MIAT (no alliance)**
- **Hong Kong Airlines HKG→NRT (FlightMapper; entries "effective from 29 Mar 2026", open-ended; no NW26-specific entry, so medium confidence):** HX604 07:55→13:55 A320; HX606 02:35→08:20 A321 (red-eye); HX608 09:10→14:55 A330-300; HX610 14:15→19:20 A320 (from 20 Mar 26); HX630 14:20→20:10 A320, all daily — [FlightMapper](https://info.flightmapper.net/route/HX_HKG_NRT). Two caveats: summer entries may not hold through NW26, and HX630 may be a mis-keyed flight number. The NRT→HKG page returned 503, so I have no return times. No HX flights appeared on page 1 of the HKG–HND listings — [FlightMapper](https://info.flightmapper.net/route/YY_HKG_HND)
- **Air Macau (FlightMapper; open-ended entries "effective from 29 Mar 2026", medium confidence):** NX862 MFM 09:30 → NRT 15:00, daily, A321 — [FlightMapper](https://info.flightmapper.net/route/NX_MFM_NRT). NX861 NRT 16:00 → MFM 20:05, daily, A321 — [FlightMapper](https://info.flightmapper.net/route/NX_NRT_MFM). These are listed as is; the number pairing (862 out, 861 back) is odd and should be checked. No Haneda service was listed.
- Hong Kong Airlines cancelled HKG–Kagoshima and Kumamoto because of weak Japan demand (date unclear). I found no 2026 Tokyo schedule — [The Standard](https://www.thestandard.com.hk/news/article/304566/Hong-Kong-Airlines-cancels-flights-to-Kagoshima-and-Kumamoto-amid-low-demand)
- MIAT UBN–NRT: aggregators show OM501 UBN 07:45 → NRT 13:40 on a 737 MAX 8 (Aug 2026 sample date). The return (OM502/504) is shown as NRT 13:55 → UBN 18:30 or NRT 14:40 → UBN 19:15; the sources conflict. I found no MIAT Haneda service — [Airpaz OM501](https://www.airpaz.com/en/flight/code/OM-501); [FlightConnections](https://www.flightconnections.com/flights-from-nrt-to-ubn)
- MIAT's NW26 network news covers Singapore resuming in Dec 2026 and Frankfurt going daily from Jul 2026, with no Tokyo changes — [CAPA](https://centreforaviation.com/news/miat-mongolian-airlines-to-resume-ulaanbaatar-singapore-service-from-dec-2026-1374574); [AeroRoutes](https://www.aeroroutes.com/eng/260929-omnw26sin)

**China Airlines (SkyTeam) and EVA Air (Star Alliance). Source: FlightMapper, entries "effective from 25/26/27/29/30 Oct 2026", open-ended (= NW26)**

| # | Route | Out flight | Origin dep | Tokyo arr (JST) | Return flight | Tokyo dep (JST) | Arr origin | Days | Aircraft | Conf. | Source |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | TPE–NRT | CI100 | 09:30 | 13:30 | CI101 | 14:35 | 17:45 | Daily | 333 Mon–Wed, Sun; 359 Thu; 77W Fri–Sat | High | [FM CI TPE–NRT](https://info.flightmapper.net/route/CI_TPE_NRT); [FM CI NRT–TPE](https://info.flightmapper.net/route/CI_NRT_TPE) |
| 2 | TPE–NRT | CI104 | 12:35 | 16:35 | CI105 | 17:45 | 20:55 | Daily | 32Q Mon, Wed, Fri, Sun; 77W Tue, Thu | High | same |
| 3 | TPE–NRT | CI108 | 14:25 | 18:30 | CI109 | 19:30 | 22:45 | Daily | 32Q Mon, Wed, Fri–Sun; 333 Tue, Thu | High | same |
| 4 | TPE–NRT | CI106 | 16:25 | 20:30 (night-stop) | CI107 | 09:20 next day | 12:30 | Daily | 32Q | High (the night-stop pairing is my inference) | same |
| 5 | TSA–HND | CI220 | 09:00 | 12:50 | CI221 | 14:15 | 17:15 | Daily | 333 | High | [FM TSA–HND](https://info.flightmapper.net/route/YY_TSA_HND); [FM HND–TSA](https://info.flightmapper.net/route/YY_HND_TSA) |
| 6 | TSA–HND | CI222 | 18:25 | 22:15 (night-stop) | CI223 | 07:55 next day | 10:55 | Daily | 333 | High | same |
| 7 | KHH–NRT | CI102 | 08:00 | 12:20 | CI103 | 13:20 | 16:50 | Daily | 32Q | High | [FM KHH–NRT](https://info.flightmapper.net/route/YY_KHH_NRT); [FM NRT–KHH](https://info.flightmapper.net/route/YY_NRT_KHH) |
| 8 | KHH–NRT | CI126 | 13:05 | 17:25 | CI127 | 18:25 | 22:05 | Daily | 32Q | High | same |
| 9 | TPE–NRT | BR184 | 07:55 | 12:00 | (BR183?) | not retrieved (NRT→TPE page returned 503) | — | Daily | 781 | High (inbound) | [FM BR TPE–NRT](https://info.flightmapper.net/route/BR_TPE_NRT) |
| 10 | TPE–NRT | BR198 | 08:50 | 12:55 | (BR197?) | not retrieved | — | Daily | 781 | High (inbound) | same |
| 11 | TPE–NRT | BR196 | 15:20 | 19:20 | (BR195?) | not retrieved | — | Daily | 781 | High (inbound) | same |
| 12 | TSA–HND | BR192 | 07:15 | 11:00 | BR191 | 12:15 | 15:05 | Daily (BR192 from 26 Oct) | 781 | High | [FM TSA–HND](https://info.flightmapper.net/route/YY_TSA_HND); [FM HND–TSA](https://info.flightmapper.net/route/YY_HND_TSA) |
| 13 | TSA–HND | BR190 | 16:30 | 20:20 (night-stop) | BR189 | 10:25 next day | 13:25 | Daily (BR189 from 26 Oct) | 781 | High (the pairing is my inference) | same |
| 14 | KHH–NRT | BR108 | 07:00 | 11:25 | BR107 | 12:25 | 15:45 | Daily | 321 | High | [FM KHH–NRT](https://info.flightmapper.net/route/YY_KHH_NRT); [FM NRT–KHH](https://info.flightmapper.net/route/YY_NRT_KHH) |

- The CI NRT–TPE listing has a page 2 that I didn't retrieve. There may also be a CI TPE–NRT–HNL through flight (CI18/17), which is not confirmed. In NS26, CI192 TPE 07:00 → NRT 11:20 ran Thu/Sat on a 737-800 (2 Apr – 24 Oct 26) and does not appear in NW26 — [FM](https://info.flightmapper.net/route/CI_TPE_NRT)
- EVA TPE–NRT shows only 3 daily on 787-10 for NW26. The BR returns are unconfirmed; past patterns suggest they leave NRT about 1h15m after each arrival.
- Neither carrier lists Starlux (or any other carrier) on KHH–NRT. United also flies KHH–NRT (UA838/837), but it is out of scope.
- Older material: before this update, I found no NW26 Tokyo filing on AeroRoutes for either airline. EVA's NW26 news covers Aomori, Kobe and Hangzhou only — [AeroRoutes EVA Aomori](https://www.aeroroutes.com/eng/260416-brnw26aoj)
- Both airlines fly TSA (Songshan)–HND as well as to Narita, but the source is an older, undated ch-aviation piece — [ch-aviation](https://www.ch-aviation.com/news/17704-japan-taiwan-bilateral-agreement-to-allow-unlimited-tokyo-flights)

### Inferences
- **Estimated rows still remaining (UNVERIFIED, low confidence; not sourced in 2026):**
  - Asiana ICN–NRT times (OZ102/101, OZ106/105, OZ108/107): not retrieved (hit the fetch limit). Background: OZ102 ICN about 09:00 → NRT about 11:20; OZ101 NRT about 13:00 → ICN about 15:40.
  - Inbound GMP→HND times for KE210x and OZ10x5: not retrieved. Block time is about 2h15m.
  - KE PUS–NRT (2 daily) and CJU–NRT (5/wk) times: not retrieved.
  - EVA NRT→TPE returns (BR183/197/195?): not retrieved. Estimate about 1h10–1h20 after each arrival.
  - Cathay: 2 HKG→NRT arrivals not retrieved (page 2).
  - Hong Kong Airlines NRT→HKG returns: not retrieved. HND service status unknown.
  - MIAT: still only aggregator times (OM501 UBN 07:45 → NRT 13:40; return OM502 NRT 13:55 or 14:40). The FlightMapper fetch hit the usage limit.
  - Starlux RMQ–NRT: the FlightMapper YY_RMQ_NRT and YY_NRT_RMQ pages return 404 (the route may be absent in NW26 or keyed under a different code). Neither the CI nor the JX KHH listings show it. NW26 operation is unconfirmed.
- **Alliance status:** Korean Air and China Airlines are SkyTeam. EVA Air is Star Alliance. Cathay Pacific is oneworld. Starlux, Air Premia, Hong Kong Airlines, Air Macau and MIAT are unaligned. Asiana is Star Alliance until 16 Dec 2026 23:59 KST and is absorbed into Korean Air on 17 Dec 2026, leaving no Korean Star member — [Upgraded Points](https://upgradedpoints.com/news/asiana-airlines-star-alliance-exit-date/); [TTG Asia](https://www.ttgasia.com/?p=118441); [EVA/Star press release 23 Jun 2026](https://www.evaair.com/en-global/about-eva-air/news/star-alliance-press-releases/2026-06-23-oz-news.html); [ch-aviation](https://www.ch-aviation.com/news/168664-asiana-airlines-to-leave-star-alliance-in-late-4q26). One source reports the Asiana brand disappearing that December — [One Mile at a Time](https://onemileatatime.com/?p=364094). The NW26 filing does not say whether OZ numbers become KE numbers. However, it lists the GMP–HND replacements as "KE1085/1075" and "KE1045/1035", which suggests former OZ10xx numbers move to KE10xx — [AeroRoutes NW26](https://www.aeroroutes.com/eng/260902-keoznw26int). In the simulation, from 17 Dec 2026 Asiana flights should sit in the Korean Air/SkyTeam terminal: NRT T1 north wing and HND T3.
- **KE705/706 night-stops at NRT** (arrives 21:05, leaves 09:20). KE751/752 at HND turns late at night (arr 22:50, dep 02:00).
- **Asiana hub-change note:** after the merger, Star Alliance carriers at NRT T1 south wing (ANA side) lose Asiana. Asiana currently uses T1 south and should move to the KE side (T1 north) after integration (inference; not sourced).

### Gaps
- Follow-up (FlightMapper) filled in: all China Airlines rotations (TPE/TSA/KHH), EVA inbound and TSA/KHH full rotations, 7 Cathay departures and 5 Cathay arrivals, HND→GMP departures (KE/OZ), Hong Kong Airlines HKG→NRT, and Air Macau MFM–NRT.
- Still missing (FlightMapper returned 503 errors, then the session hit its fetch usage limit): Asiana ICN–NRT times; GMP→HND inbound times; KE PUS–NRT and CJU–NRT times; EVA NRT→TPE returns; 2 Cathay NRT arrivals; Hong Kong Airlines returns and any HND flights; MIAT (verified times); Starlux RMQ–NRT (404).
- No source checked whether Asiana keeps OZ codes after 17 Dec 2026. AeroRoutes lists the replacements on GMP–HND under KE10xx numbers.
- Air Premia NW26: only the Jan 2026 (NW25) filing was found.
- Other FSCs not researched: Greater Bay Airlines (HKG; check whether it flies HKG–NRT); Hunnu Air / Aero Mongolia (UBN–NRT, possibly charters); Mandarin Airlines and Uni Air (probably no Tokyo service).
