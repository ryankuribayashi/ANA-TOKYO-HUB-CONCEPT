# North American Freighter Operations at Tokyo (NRT / HND), Northern Winter 2026-27

Research date: 2026-12-09/10 (JST). Observation window: flight boards and flight histories for roughly 3-17 Dec 2026.

**How the data was collected.** Freighter schedules are mostly unpublished. FedEx in particular does not file most of its intra-Asia legs with schedule aggregators. The rotation table below therefore combines four kinds of source:
- **Live and historical boards:**
  - Avionio NRT/HND arrival and departure boards for 3-5 Dec 2026.
  - FlightStats NRT/HND boards for 10-13 Dec 2026.
  - FlightStats per-flight "other days" pages for 7-12 Dec.
- **Flightradar24 7-day histories** for individual flights and tails, read in the browser on 10 Dec 2026 JST.
- **Airline press releases** (JAL Cargo, which are the source for the Kalitta, Atlas and Western Global arrangements).
- **Trade press.**

**Conventions.** All Tokyo times are JST, and times at other airports are local. Days use 0=Sun to 6=Sat and refer to the JST day of the Tokyo movement. "Sched" means a published scheduled time. "Obs" means the observed actual time range, used where no schedule is published.

**Main URLs used.** FR24 pages are `https://www.flightradar24.com/data/flights/<flightno>` and `https://www.flightradar24.com/data/aircraft/<reg>`. FlightStats pages are `https://www.flightstats.com/v2/flight-tracker/<carrier>/<no>`. Avionio boards are `https://www.avionio.com/en/airport/nrt/arrivals` and `.../departures`.

## Q1. Which North American freighter operators are serving Tokyo this winter, and at which airport?

### Takeaway
Every North American freighter movement found is at Narita. No US or Canadian freighter appeared at Haneda on the 3-4 Dec or 10-13 Dec boards. Active operators are:
- FedEx (777F, some 767-300F)
- UPS (747-8F and 747-400F)
- Kalitta Air: JAL codeshare 747-400Fs, plus 777 freighters on DHL-linked Cincinnati rotations
- Atlas Air: wet-lease flying for Nippon Cargo Airlines (NCA) and a JAL codeshare, both 747-400F
- Sky Lease Cargo, occasionally (747-400F)

Western Global's JAL flying ended in September 2026. Polar (DHL 777F) was not seen at NRT in the window. No Amazon Air, National Airlines or Cargojet service was found.

### Cited Findings
- Wikipedia's Narita infobox lists FedEx Express, JAL, NCA and Polar Air Cargo as hub or focus airlines at NRT. The article has no cargo destinations table. — [Wikipedia: Narita International Airport](https://en.wikipedia.org/wiki/Narita_International_Airport)
- Narita's winter 2026 schedule (25 Oct 2026 to 27 Mar 2027) has 669 weekly international cargo-flight movements, 107% of the previous year and a record. That is about 96 cargo movements per day across all carriers. — [Honichi, 2 Nov 2026](https://honichi.com/news/2026/11/02/narita-airport-record-flights2026/)
- **FedEx Narita gateway expansion:**
  - The gateway will roughly double to about 8,500 m², in two buildings: a parcel sort building and a freight gateway building.
  - Opening is phased between 2H 2026 and 2027.
  - Source: [FedEx newsroom](https://newsroom.fedex.com/fedex-expands-eastern-japan-gateway-at-narita-international-airport)
- **FedEx Asia-US capacity:** FedEx added five weekly Asia-US 777F flights before peak 2026. They follow three route variations linking China, Japan and the Philippines to Memphis via Anchorage, adding 567,000 kg per week. The article does not give the Japan leg. — [Logistics Management, 5 Nov 2026](https://www.logisticsmgmt.com/article/fedex_rolls_out_five_weekly_asia_u.s_cargo_flights_before_peak_season)
- **JAL and Kalitta, Narita-Chicago:**
  - The codeshare runs 6x weekly (flight numbers JL6746 / K4550 / K4556), operated by Kalitta 747-400F. Days are Mon and Wed-Sun.
  - Western Global's operations on the route were suspended at the end of September 2026.
  - Western Global flew extra JAL charters on Narita-Chicago from 1 to 30 Sep 2026.
  - Source: JAL FY2026 Winter cargo schedule, 1 Oct 2026, [JAL Cargo news](https://www.jal.co.jp/jp/en/jalcargo/inter/news/20261001-02/) / [PDF](https://press.jal.co.jp/en/items/uploads/JAL%20Group%20Announces%20FY2026%20Winter%20Schedule%20for%20International%20Cargo%20Network.pdf). Content was seen via search snippets because the site returned 403 to direct fetch.
- **JAL and Kalitta, Narita-Hong Kong:** Kalitta flew this codeshare (JL6781/K4550, 747-400F, Wed/Fri/Sun, NRT dep 08:15, HKG arr 12:15) only from 16 Jun to 16 Sep 2026. JAL resumed the route with its own freighter from 16 Sep 2026, so the Kalitta Hong Kong flying is suspended. — [JAL release 202609/009708](https://press.jal.co.jp/en/release/202609/009708.html); [JAL summer update](https://www.jal.co.jp/jp/en/jalcargo/inter/news/20260615-03/)
- **JAL and Atlas, Narita-Los Angeles:**
  - The codeshare started 2 Oct 2026 with Atlas 747Fs.
  - JAL lists it as 2x weekly, departing NRT on Fri and Sat.
  - Flight numbers are JL6680 / 5Y6013 / 5Y6015 (NRT to LAX) and JL6681 / 5Y6012 / 5Y6014 (LAX to NRT).
  - Source: [JAL FY2026 Winter cargo schedule](https://www.jal.co.jp/jp/en/jalcargo/inter/news/20261001-02/)
  - ch-aviation describes it as part of a weekly Atlas 747-400F circuit LAX-NRT-TPE-SIN-NRT-LAX under a JAL/NX Group agreement, first flown 2 Oct 2026. — [ch-aviation, 6 Oct 2026](https://www.ch-aviation.com/news/172463-japan-airlines-and-nx-group-launch-b747f-capacity-agreement)
- **Atlas for NCA:** Atlas operates flights for NCA. FlightStats shows KZ7141 (ORD-NRT) and KZ7171 (DFW-NRT) as "Operated by Atlas Air on behalf of Nippon Cargo Airlines". The 5Y7143 aircraft on 6 and 8 Dec was N406KZ, an NCA-registered 747-400F. — [FlightStats NRT arrivals board, 10-13 Dec 2026](https://www.flightstats.com/v2/flight-tracker/arrivals/NRT/?year=2026&month=12&date=10&hour=0); [FR24 5Y7143](https://www.flightradar24.com/data/flights/5y7143); background: [ATW](https://atwonline.com/airports-routes/atlas-air-fly-transpacific-routes-nippon-cargo-airlines)
- **Polar Air Cargo:**
  - Polar became wholly owned by Atlas Air Worldwide after the Atlas-DHL joint venture ended. Polar's two 777Fs fly for DHL. — [FreightWaves](https://www.freightwaves.com/news/atlas-air-dhl-to-terminate-polar-air-cargo-joint-venture)
  - In the observation week, N777SA flew CVG-ICN-PVG-ANC-CVG (PO947/PO997/PO998) and never called at NRT. — [FR24 N777SA](https://www.flightradar24.com/data/aircraft/n777sa)
- **DHL and Kalitta, June 2026 loop:** DHL Forwarding announced a 777F loop flown by Kalitta from June 2026: Hanoi, Taipei, Anchorage, Chicago/Cincinnati, Seoul. Narita is not in it. — [FreightWaves](https://www.freightwaves.com/news/dhl-forwarding-to-expand-asia-u-s-air-cargo-capacity-in-june)
- **Haneda:** The only scheduled freighters at HND found in sources are the Yamato/JAL/Spring Japan domestic late-night A321Fs. — [JAL release, 2024](https://press.jal.co.jp/en/release/202408/008295.html)
  - Board scrapes of HND for 3-4 Dec (Avionio, about 5,300 rows) and 10-13 Dec (FlightStats) contained no FedEx, UPS, Atlas, Kalitta, Polar or other US/Canadian cargo flight.

### Inferences
- FedEx's Japanese freighter hub activity now centres on Osaka (KIX). Many 777F rotations seen in the tail histories (FX5388, FX37, FX14, FX5282, FX5178, FX5924) touch KIX rather than NRT. Narita is a morning bank: arrivals from MEM/ANC, CAN and KIX, then departures to ICN, TPE, PVG and ANC. Inference from tail histories.
- Amazon Air, National Airlines, Western Global (after Sep 2026) and Cargojet should be treated as **not operating** scheduled freighters at Tokyo this winter.

### Gaps
- No official FedEx or UPS timetable for NRT. FedEx's "Asia-Pacific network" times below are observed actuals, not schedules.
- The JAL winter PDF could not be fetched directly (HTTP 403). Partner flight times come from FlightStats and FR24 instead.
- Who the customer is for Kalitta's HKG-NRT-YHM-ATL 777 rotations (K4253/K4255) is not established.

## Q2. Rotation table (one row per freighter rotation)

**Column meanings.** "In flt" is the flight into Tokyo and "Out flt" the flight out of Tokyo. "Arr" and "Dep" are JST at NRT. Confidence: H = published schedule seen in several sources; M = schedule in one aggregator plus observed operations; L = observed once or twice, or typical window only.

**Aircraft-type note.** FR24 type codes were mapped as follows: B77L = 777F, B748 = 747-8F, B744 = 747-400F (or 747-400BCF for some UPS and Atlas aircraft), B763 = 767-300F. FlightStats sometimes labels these "Passenger", which is a data error.

**Kalitta 777 note.** FR24 shows Kalitta tails N778CK, N780CK and N790CK as "B77W", meaning 777-300ER-based freighters (777-300ERSF). Others, such as N793CK and N775CK, are B77L (777F).

| # | Airline | IATA | In flt | Out flt | Apt | Routing | Days (0=Sun) | Arr JST | Dep JST | Aircraft | Conf. / source |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | FedEx Express | FX | FX15 | FX15 (some days FX5115) | NRT | MEM-(ANC)-NRT-TPE; some days NRT-PVG. TPE leg continues as FX14 TPE-KIX | Daily (0-6) | Sched 08:10; obs 07:24-10:02. Via ANC days: sched 07:33-12:41 | Obs 11:47-15:53 (no published STD) | 777F (N842FD, N848FD, N891FD, N895FD, N877FD...) | M. Arrival schedule: [FlightStats FX15](https://www.flightstats.com/v2/flight-tracker/FX/15), [Avionio FX15](https://www.avionio.com/en/flight/fx-15). Onward legs from [FR24 FX15](https://www.flightradar24.com/data/flights/fx15), [FR24 FX5115](https://www.flightradar24.com/data/flights/fx5115) |
| 2 | FedEx Express | FX | FX6030 | FX6032 | NRT | CAN-NRT-ANC-DFW, some days -MEM | In 6x/wk (Mon-Sat pattern; obs 3,4,5,7,8,9 Dec). Out 4x/wk: 0,2,4,6 (obs Sat 5, Sun 6, Tue 8, Thu 10 Dec) | Obs 08:28-09:30 | Sched 11:07 (ANC arr 23:19-23:49 local; ANC dep 02:12 to DFW) | 777F | M for FX6032 (scheduled in FlightStats and FR24). L/M for FX6030 (unscheduled). [FR24 FX6030](https://www.flightradar24.com/data/flights/fx6030), [FR24 FX6032](https://www.flightradar24.com/data/flights/fx6032), [FlightStats FX6032](https://www.flightstats.com/v2/flight-tracker/FX/6032) |
| 3 | FedEx Express | FX | FX5608 | FX5154 (aircraft often sits about a day) | NRT | CAN-NRT, then NRT-ICN (ICN onward varies, e.g. FX5961 ICN-HKG-KIX) | In near-daily (obs 3,4,6,7,8,9 Dec). Out about 5x/wk (obs 3,4,8,9,10 Dec) | Obs 07:36-08:44 | Obs 09:40-10:02 | 777F; 767-300F on some days (N109FE, N124FE) | M. [FR24 FX5608](https://www.flightradar24.com/data/flights/fx5608), [FR24 FX5154](https://www.flightradar24.com/data/flights/fx5154), [FR24 N868FD](https://www.flightradar24.com/data/aircraft/n868fd) |
| 4 | FedEx Express | FX | FX5324 | (feeds FX5154 / FX15 / FX5115 next day) | NRT | KIX-NRT (positioning or feeder from the KIX hub after FX5388 ANC-KIX) | About 3x/wk (obs Fri 4, Mon 7, Wed 9 Dec) | Obs 06:15-06:30; once 16:23 | n/a | 777F | L/M. [FR24 FX5324](https://www.flightradar24.com/data/flights/fx5324), [FR24 N878FD](https://www.flightradar24.com/data/aircraft/n878fd) |
| 5 | FedEx Express | FX | FX5281 | (unknown) | NRT | PVG-NRT | Irregular (obs Sun 6 Dec) | Obs 07:12 | unknown | 777F | L. [FR24 FX5281](https://www.flightradar24.com/data/flights/fx5281) |
| 6 | FedEx Express | FX | (from row 3/4 aircraft) | FX5835 | NRT | NRT-ICN-PEK | Irregular (obs Mon 7 Dec) | n/a | Obs 09:43 | 777F | L. [FR24 FX5835](https://www.flightradar24.com/data/flights/fx5835) |
| 7 | UPS Airlines | 5X | 5X108 | 5X108 | NRT | SDF-NRT-PVG | 5x/wk, about Tue-Sat arrivals (2-6); obs Thu 3, Fri 4, Sat 5, Thu 10, Fri 11 Dec | Sched 08:00 (SDF dep 04:36 EST previous day); obs 07:55-08:51 | Obs about 11:16 (no published STD) | 747-8F (N606UP, N618UP, N620UP); 747-400F N572UP on 9-10 Dec | H for the inbound (FlightStats, FR24, Avionio). M for the PVG leg. [FlightStats 5X108](https://www.flightstats.com/v2/flight-tracker/5X/108), [FR24 N572UP](https://www.flightradar24.com/data/aircraft/n572up) |
| 8 | UPS Airlines | 5X | 5X109 | 5X109 | NRT | PVG-NRT-ANC-SDF | About 5-6x/wk; obs NRT dep Fri 4, Mon 7, Tue 8, Wed 9 Dec; PVG-NRT arrivals obs Sun 6, Tue 8, Wed 9 | Obs 20:03-21:52 | Sched 21:55 (ANC arr about 10:30 local, ANC dep 13:20, SDF arr 23:14) | 747-8F | H for the departure. M for the PVG-NRT arrival. [FlightStats 5X109](https://www.flightstats.com/v2/flight-tracker/5X/109), [FR24 5X109](https://www.flightradar24.com/data/flights/5x109) |
| 9 | UPS Airlines | 5X | — | 5X6109 | NRT | NRT-ANC (extra section) | Ad hoc (Fri 4 Dec) | — | 16:55 | 747 | L. [Avionio NRT departures, 4 Dec](https://www.avionio.com/en/airport/nrt/departures) |
| 10 | Kalitta Air (JAL codeshare JL6746/6747) | K4 | K4550 / K4556 / K4528 | K4551 / K4557 / K4529 | NRT | ORD-NRT-ANC-ORD | 6x/wk: NRT departures Mon, Wed-Sun (0,1,3,4,5,6) per JAL. Obs arrivals 3,4,5,6,9,10 Dec | Sched varies by number: K4550 08:41-11:53 (ORD dep 06:00); K4556 08:48-12:32 (ORD dep 08:10); K4528 12:12-13:05 (ORD dep 07:45). Obs landing 08:06-13:05 | Sched K4551 11:25; K4557 11:25-14:55; K4529 15:00 | 747-400F (e.g. N706CK) | H/M. [JAL winter schedule](https://www.jal.co.jp/jp/en/jalcargo/inter/news/20261001-02/), [FlightStats K4551](https://www.flightstats.com/v2/flight-tracker/K4/551), [FR24 N706CK](https://www.flightradar24.com/data/aircraft/n706ck) |
| 11 | Kalitta Air (DHL network) | K4 | K4216 / K4218 / K4230 | onward leg not identified (aircraft later seen ICN-NGO-CVG as K4217/K4219) | NRT | CVG-NRT-(ICN/NGO)-CVG | About 4-5x/wk; obs arrivals Thu 3, Fri 4 (two), Sat 5, Wed 9, Thu 10 Dec | Sched 06:58-08:16 (K4216/K4218, CVG dep 04:10); K4230 sched 05:14, also obs 21:12 | unknown (Asia onward leg) | 777-300ERSF (N780CK) / 777F | M. [FlightStats K4216](https://www.flightstats.com/v2/flight-tracker/K4/216), [FR24 N780CK](https://www.flightradar24.com/data/aircraft/n780ck) |
| 12 | Kalitta Air (DHL network) | K4 | K4242 / K4240 | K4242 | NRT | CVG-NRT-HKG (then HKG-ANC-JFK-CVG as K4201) | About 2x/wk (obs Fri 4, Sat 5 Dec) | Obs 14:11-17:04 (sched about 16:38) | Obs about 19:16 | 777-300ERSF / 777F | L/M. [FR24 N780CK](https://www.flightradar24.com/data/aircraft/n780ck), [FlightStats K4242](https://www.flightstats.com/v2/flight-tracker/K4/242) |
| 13 | Kalitta Air (customer unclear) | K4 | K4255 / K4253 (HKG-NRT leg) | K4255 / K4253 | NRT | HKG-NRT-YHM-ATL; aircraft returns ATL-ANC-HKG as K4254 | About 4-5x/wk; obs NRT dep Thu 3, Fri 4, Sat 5, Tue 8, Wed 9, Thu 10 Dec | Obs 11:40-12:02 | Sched 14:00-14:45 | 777-300ERSF (N778CK) / 777F (N793CK) | M. [FR24 K4255](https://www.flightradar24.com/data/flights/k4255), [FlightStats K4253](https://www.flightstats.com/v2/flight-tracker/K4/253) |
| 14 | Atlas Air for NCA (KZ codeshare) | 5Y | 5Y7143 | 5Y7134 or 5Y7138 | NRT | ORD-NRT-ANC-ORD | Arr about 4x/wk (Mon, Wed, Fri, Sat: 1,3,5,6, plus Fri 4 Dec). 5Y7134 dep 1,3,4,5,6 | Sched 06:15 (ORD dep 01:20) | 5Y7134 sched 22:15 (Sat 18:10); 5Y7138 sched 11:35-12:05 | 747-400F (NCA-reg N406KZ) | H/M. [FR24 5Y7143](https://www.flightradar24.com/data/flights/5y7143), [FlightStats 5Y7134](https://www.flightstats.com/v2/flight-tracker/5Y/7134) |
| 15 | Atlas Air for NCA (KZ7171) | 5Y | 5Y7171 | 5Y7172 | NRT | DFW-NRT-ANC-DFW | About 3-4x/wk; arrivals obs Sat 5, Wed 9, Thu 10, Fri 11, Sat 12 Dec. 5Y7172 dep obs Fri 4, Wed 9 | Sched 14:55-19:00 (varies by day; DFW dep 11:30-14:05) | Sched 09:45-10:05 | 747-400F | M. [FlightStats 5Y7171](https://www.flightstats.com/v2/flight-tracker/5Y/7171), [FlightStats 5Y7172](https://www.flightstats.com/v2/flight-tracker/5Y/7172) |
| 16 | Atlas Air for NCA (KZ7141) | 5Y | 5Y7141 | 5Y7136 / 5Y7134 (next day) | NRT | ORD-NRT-ANC-(ORD) | About 2-3x/wk (obs Mon 7, Wed 9, Thu 10 Dec); 5Y7136 dep obs Fri 4 | Sched 17:50-21:40 | 5Y7136 sched 16:30 | 747-400F | M/L. [FlightStats 5Y7141](https://www.flightstats.com/v2/flight-tracker/5Y/7141), [Avionio NRT departures](https://www.avionio.com/en/airport/nrt/departures) |
| 17 | Atlas Air (JAL codeshare JL6680/6681; JAL/NX) | 5Y | 5Y6014 / 5Y6016 | 5Y6013 / 5Y6015 | NRT | LAX-NRT-LAX; weekly circuit variant LAX-NRT-TPE-SIN-NRT-LAX | JAL: 2x/wk, NRT dep Fri and Sat (5,6). Also obs Thu 10 Dec: arr 18:10, dep 16:10 | Sched 14:15 (Fri) / 18:00-18:10 (Thu, Sat) | Sched 13:05-13:10 (Fri/Sat) / 16:05-17:15 | 747-400F (N446MC) | H. [JAL winter schedule](https://www.jal.co.jp/jp/en/jalcargo/inter/news/20261001-02/), [ch-aviation](https://www.ch-aviation.com/news/172463-japan-airlines-and-nx-group-launch-b747f-capacity-agreement), [FR24 5Y6014](https://www.flightradar24.com/data/flights/5y6014) |
| 18 | Atlas Air (customer unclear, likely NCA LAX) | 5Y | 5Y7103 | 5Y7106 | NRT | LAX-NRT-LAX | About 3x/wk (obs dep Fri 4, Thu 10, Fri 11; arr Fri 11, Sat 12) | Sched 11:15 or 19:40 | Sched 08:30 / 11:10 / 19:05 | 747-400F | M/L. [FlightStats 5Y7103](https://www.flightstats.com/v2/flight-tracker/5Y/7103), [FlightStats 5Y7106](https://www.flightstats.com/v2/flight-tracker/5Y/7106) |
| 19 | Atlas Air (ACMI/charter) | 5Y | 5Y8439 (HNL-NRT), 5Y8667 (HKG-NRT) | 5Y847 (NRT-ANC) | NRT | Ad hoc, e.g. MIA-LAX-HNL-NRT, HKG-NRT, NRT-ANC-MIA | Ad hoc (Thu 3 and Fri 4 Dec) | 12:35 / 13:30 | 18:40 | 747-400F | L. [Avionio NRT boards, 3-4 Dec](https://www.avionio.com/en/airport/nrt/arrivals), [FlightStats 5Y847](https://www.flightstats.com/v2/flight-tracker/5Y/847) |
| 20 | Sky Lease Cargo (US, Miami) | GG | GG9719 / GG9723 | unknown | NRT | ORD-NRT | Ad hoc, about 2x/wk (obs Thu 3, Sat 5 Dec) | Sched 06:26-06:30 | unknown | 747-400F | L. [Avionio NRT arrivals, 3-5 Dec](https://www.avionio.com/en/airport/nrt/arrivals) |

### Suspended or not operating (winter 2026-27)
- **Western Global (KD), JAL Narita-Chicago:** ended at the end of September 2026; Kalitta now flies all six weekly services. — [JAL winter schedule](https://www.jal.co.jp/jp/en/jalcargo/inter/news/20261001-02/)
- **Kalitta, JAL Narita-Hong Kong codeshare (JL6781/K4550):** ended 16 Sep 2026; JAL flies the route with its own 767F. — [JAL release](https://press.jal.co.jp/en/release/202609/009708.html)
- **Polar Air Cargo (PO, DHL 777F):** no NRT call in the 3-10 Dec window. The current DHL rotations use CVG-ICN-PVG-ANC. Sightings of Polar 777Fs at NRT earlier in 2026 (e.g. N714SA on 5 May 2026) mean ad hoc calls are possible. — [FR24 N777SA](https://www.flightradar24.com/data/aircraft/n777sa)
- **Not found at Tokyo:** Amazon Air / Prime Air, National Airlines, Cargojet, ABX/ATI.

### Inferences
- The FedEx inbound morning bank at NRT (06:00-10:00) is about 3-4 777F arrivals: FX15, FX5608, FX6030, plus FX5324 on some days. The outbound bank (09:40-16:00) is about 3 departures: FX5154, FX6032, plus FX15 onward or FX5115.
- UPS runs one 747 "pair" per weekday: a morning arrival from SDF that turns to PVG, and an evening return from PVG that departs 21:55 for ANC/SDF.
- Kalitta and Atlas flights are ACMI/codeshare for JAL, NCA and DHL. Times shift by up to 4 hours day to day, and flight numbers alternate by day of week (K4550/K4556/K4528).

### Gaps
- FedEx feeder flight numbers and timings change daily. FR24 free history covers only 7 days, and STDs show as "Not available" for most intra-Asia FedEx legs. Some FedEx NRT flights may have been missed, e.g. evening departures to Asia and any MNL-NRT flights.
- The onward Asia legs after Kalitta's K4216/K4218 arrivals were not identified.

## Q3. Total freighter movements per day (North American carriers, NRT)

### Takeaway
About 20-25 North American freighter movements (arrivals plus departures) per day at Narita on a typical weekday, and fewer at weekends (UPS does not fly Sundays or Mondays inbound). Zero at Haneda.

### Cited Findings
- **Avionio NRT boards, full days of 3 and 4 Dec 2026 (Thu and Fri; incomplete for FedEx unscheduled legs):**
  - 3 Dec: about 7 arrivals and 4 departures with published schedules for FedEx, UPS, Kalitta, Atlas and Sky Lease.
  - 4 Dec: about 8 arrivals and 11 departures.
  - Source: [Avionio NRT arrivals](https://www.avionio.com/en/airport/nrt/arrivals) / [departures](https://www.avionio.com/en/airport/nrt/departures)
- FR24 flight histories add about 3-5 daily FedEx movements that are not on the boards (FX5608, FX6030, FX5324, FX5154, FX15 onward). — [FR24 FX5608](https://www.flightradar24.com/data/flights/fx5608), [FR24 FX6030](https://www.flightradar24.com/data/flights/fx6030), [FR24 FX5154](https://www.flightradar24.com/data/flights/fx5154)
- For context, Narita's all-carrier cargo total is 669 weekly movements, about 96 per day. — [Honichi](https://honichi.com/news/2026/11/02/narita-airport-record-flights2026/)

### Inferences
Estimated per-carrier NRT movements per day:

| Carrier | Movements/day | What makes up the estimate |
|---|---|---|
| FedEx | about 6-8 | about 3.5 arrivals + 3 departures |
| UPS | about 4 on weekdays, about 3 averaged over the week | 2 arrivals + 2 departures |
| Kalitta | about 5-6 | JAL ORD about 1.7; DHL CVG rotations about 2; HKG-YHM about 1.3 |
| Atlas | about 4-5 | NCA about 3-4; JAL LAX about 0.6; ad hoc |
| Sky Lease | about 0.3 | |
| **Total** | **about 20-24** | about 20-25% of all NRT cargo movements |

For a simulator, a reasonable weekday pattern is:
- 05:00-10:00: arrival peak (FedEx, UPS, Kalitta, Atlas).
- 09:30-16:00: departure peak.
- 14:00-21:00: second smaller arrival wave (Atlas/NCA from DFW/ORD, Kalitta CVG-HKG, Atlas LAX, UPS from PVG).
- 21:55-22:15: late departures (UPS 5X109, Atlas 5Y7134).

### Gaps
- No official per-carrier movement count exists. The totals above are built from one week of board and track data and may undercount ad hoc charters and unscheduled FedEx sections.
