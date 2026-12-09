# ANA & JAL Domestic Schedules at Tokyo Narita (NRT) — December 2026 (northern winter 2026/27)

Scope: flights flown by ANA / ANA Wings (NH numbers) and JAL group (JL numbers) themselves. LCCs (Peach, Jetstar Japan, Spring Japan) and codeshares on other airlines' aircraft are excluded. JL6xxx numbers seen at NRT are all JAL codeshares on Jetstar Japan (GK) flights, so they are excluded.

Primary source: FlyTeam route timetables (OAG data, snapshot 2026-12-06 04:30 JST, covering 1–31 Dec 2026). Cross-check: FlightMapper airline-route pages, retrieved 2026-12-09.

## Summary

### Takeaway
At NRT the legacy carriers run a very small domestic network, sized for international connections: **3 routes, 7 daily round trips in total.** ANA flies one daily round trip each to Sapporo (CTS), Osaka Itami (ITM) and Nagoya (NGO). JAL flies one daily round trip to ITM and two to NGO. Neither airline flies its own aircraft from NRT to FUK, OKA, SDJ, KIX, HIJ or any other domestic point.

| Route | Carrier (operator) | Daily RT | NRT departures (JST) | NRT arrivals (JST) | Aircraft | Confidence |
|---|---|---|---|---|---|---|
| NRT–CTS | ANA (NH, ANA mainline) | 1 | NH2155 17:50 | NH2154 15:30 | A321 (FlyTeam) / 737-800 (FlightMapper) | High (schedule); Medium (aircraft) |
| NRT–ITM | ANA (NH, operated by ANA Wings) | 1 | NH2177 17:35 (17:30 from 18 Dec) | NH2178 15:30 | 737-800 | High |
| NRT–ITM | JAL (JL) | 1 | JL3009 18:25 | JL3006 16:05 | 737-800 | High |
| NRT–NGO | ANA (NH, operated by ANA Wings) | 1 | NH493 17:25 | NH494 15:20 | 737-800 | High |
| NRT–NGO | JAL (JL) | 2 | JL3083 10:30; JL3087 18:35 | JL3082 09:30 (from 5 Dec); JL3084 15:40 | 737-800 | High |

Totals: ANA 3 round trips a day, JAL 3 a day (2 a day on 1–4 Dec, before JL3082 starts), 7 a day in all. All NH flights use NRT Terminal 1 and all JL flights use Terminal 2.

### Cited Findings
- In FlyTeam's NRT→CTS table the only non-LCC flight is NH2155. The page names its 4 operators as ANA, Peach, Jetstar Japan and Spring Japan, with no JAL-operated flight — [FlyTeam NRT→CTS](https://flyteam.jp/airline_route/nrt_cts)
- FlyTeam's Narita domestic departures board shows JL6003/6025/6071 and others marked ★ (codeshare) on A320/A321neo, which are Jetstar flights. The only JAL-operated departure on that board is JL3082 (B738) — [FlyTeam NRT domestic timetable](https://flyteam.jp/airport/narita-international-airport/timetable/domestic)
- FlightMapper's ANA and JAL route pages list NH/JL flights only for NRT–CTS (NH), NRT–ITM (NH, JL) and NRT–NGO (NH, JL). The pages for FUK, OKA, SDJ, KIX, HIJ, NGS, KOJ, KMJ, OIT, TAK, MYJ, AKJ, KCZ, KMI, ISG, HKD, KMQ, NTQ, MMB and KUH show none: they redirect to the all-airlines page or don't exist — [FlightMapper ANA NRT–ITM](https://info.flightmapper.net/route/ANA_NH_NRT_ITM), [FlightMapper all airlines NRT–FUK](https://info.flightmapper.net/route/YY_NRT_FUK)

### Inferences
- These NRT domestic flights are timed as international feeders: arrivals land 09:30–16:05, before the afternoon and evening long-haul banks, and departures leave 17:25–18:35, after the afternoon arrival bank. JL3083 at 10:30 is the only exception.

### Gaps
- FlyTeam started returning HTTP 403 (rate limiting) part-way through, so the FUK/OKA/SDJ/KIX/HIJ and similar checks relied on FlightMapper, which is cross-check grade, not OAG. A spot-check against the official ANA/JAL timetables would confirm that no other routes exist.
- The NH2154/2155 aircraft type conflicts between sources (see the route notes below).

---

## Route: NRT–CTS (ANA)

### Takeaway
ANA flies 1 round trip a day on its own aircraft, operated by ANA mainline. JAL does not fly this route itself; its JL6001/6003 numbers here are on Jetstar flights.

### Cited Findings
- Departure: **NH2155** NRT 17:50 (T1) → CTS 19:40, daily 2–31 Dec, **A321** — [FlyTeam NRT→CTS](https://flyteam.jp/airline_route/nrt_cts)
- Arrival: **NH2154** CTS 13:40 → NRT 15:30 (T1), daily 1–31 Dec, **A321** — [FlyTeam CTS→NRT](https://flyteam.jp/airline_route/cts_nrt/flight_schedule)
- FlightMapper lists both flights as 737-800 (738), 1:45–1:50 block. FlyTeam's route page lists 737-800 for both ANA and ANA Wings, plus A321 for ANA — [FlightMapper ANA NRT–CTS](https://info.flightmapper.net/route/ANA_NH_NRT_CTS)

### Inferences
- The December OAG data (FlyTeam) has the more recent snapshot, so A321 is the likely equipment for December 2026. The aircraft type may change through the season.

### Gaps
- FlyTeam has no flight on 1 Dec for NH2155 (daily 2–31 Dec). This may be a one-day gap or an artefact of the data snapshot.

## Route: NRT–ITM (ANA and JAL)

### Takeaway
2 round trips a day: 1 by ANA (operated by ANA Wings) and 1 by JAL.

### Cited Findings
- Departure: **NH2177** NRT 17:35 (T1) → ITM 19:00, daily 1–17 Dec. From 18 Dec it leaves 17:30 and arrives 18:55. 737-800, operated by ANA Wings (EH) — [FlyTeam NRT→ITM](https://flyteam.jp/airline_route/nrt_itm/flight_schedule); FlightMapper also shows 17:35 → 18:55 — [FlightMapper](https://info.flightmapper.net/route/ANA_NH_NRT_ITM)
- Departure: **JL3009** NRT 18:25 (T2) → ITM 19:55, daily 1–31 Dec, 737-800 (winglets), JAL — [FlyTeam NRT→ITM](https://flyteam.jp/airline_route/nrt_itm/flight_schedule)
- Arrival: **NH2178** ITM 14:00 → NRT 15:30 (T1), daily, 737-800, ANA Wings (EH) — [FlyTeam ITM→NRT](https://flyteam.jp/airline_route/itm_nrt/flight_schedule)
- Arrival: **JL3006** ITM 14:40 → NRT 16:05 (T2), daily, 737-800, JAL — [FlyTeam ITM→NRT](https://flyteam.jp/airline_route/itm_nrt/flight_schedule)

### Gaps
- None significant.

## Route: NRT–NGO (ANA and JAL)

### Takeaway
3 round trips a day: 1 by ANA (operated by ANA Wings) and 2 by JAL. JAL's morning arrival, JL3082, runs only from 5 Dec.

### Cited Findings
- Departure: **JL3083** NRT 10:30 (T2) → NGO 11:40, daily, 737-800, JAL — [FlyTeam NRT→NGO](https://flyteam.jp/airline_route/nrt_ngo/flight_schedule)
- Departure: **NH493** NRT 17:25 (T1) → NGO 18:40, daily, 737-800, ANA Wings (EH) — [FlyTeam NRT→NGO](https://flyteam.jp/airline_route/nrt_ngo/flight_schedule)
- Departure: **JL3087** NRT 18:35 (T2) → NGO 19:50, daily, 737-800, JAL — [FlyTeam NRT→NGO](https://flyteam.jp/airline_route/nrt_ngo/flight_schedule)
- Arrival: **JL3082** NGO 08:20 → NRT 09:30 (T2), daily 5–31 Dec, 737-800, JAL — [FlyTeam NGO→NRT](https://flyteam.jp/airline_route/ngo_nrt/flight_schedule)
- Arrival: **NH494** NGO 14:00 → NRT 15:20 (T1), daily, 737-800, ANA Wings (EH) — [FlyTeam NGO→NRT](https://flyteam.jp/airline_route/ngo_nrt/flight_schedule)
- Arrival: **JL3084** NGO 14:20 → NRT 15:40 (T2), daily, 737-800, JAL — [FlyTeam NGO→NRT](https://flyteam.jp/airline_route/ngo_nrt/flight_schedule)
- FlightMapper confirms the same flight numbers: NH493/494 and JL3082/3083/3084/3087 — [FlightMapper ANA NRT–NGO](https://info.flightmapper.net/route/ANA_NH_NRT_NGO)

### Inferences
- From 5 Dec, JAL runs a balanced 2 round trips a day. On 1–4 Dec, JL3083 leaves NRT with no matching inbound flight: the aircraft probably comes in from somewhere else, or it is a positioning pattern.

### Gaps
- It is unclear why JL3082 only starts on 5 Dec.

## Routes checked and found NOT flown by NH/JL themselves (Dec 2026)
FUK, OKA, SDJ, KIX, HIJ, NGS, KOJ, KMJ, OIT, TAK, MYJ, AKJ, KCZ, KMI, ISG, HKD, KMQ, NTQ, MMB, KUH. Several of these (FUK, OKA, KIX, CTS and others) are flown only by the LCCs, sometimes with JL codeshare numbers on Jetstar — [FlightMapper all airlines NRT–FUK](https://info.flightmapper.net/route/YY_NRT_FUK). Confidence: medium-high, because this rests on FlightMapper after FlyTeam started rate limiting.
