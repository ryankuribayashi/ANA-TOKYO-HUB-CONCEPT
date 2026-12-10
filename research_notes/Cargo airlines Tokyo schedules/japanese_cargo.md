# Japanese Freighter Operations at Tokyo (NRT / HND), Northern Winter 2026-27

Research date: 2026-12-09. Scope: freighters only, Japanese operators (ANA, NCA, JAL). Day codes: **0=Sun, 1=Mon … 6=Sat**. All Tokyo times are JST. "Arr days" means the day the aircraft **lands in Tokyo** (JST). For flights that depart abroad and land the next day, this is already converted, so it is not the foreign departure day.

Primary sources used:
- **ANA Cargo "Flight Schedule: DEC 2026"** (last updated 2026-11-16, applies to 1-31 Dec 2026), linked from [ANA Cargo: 2026 Dec Operation Plan for International Freighter Flights](https://www.anacargo.jp/en/news/2026_dec_operation_plan_for_international_freighter_flights.html). PDF: [cf72fd2e….pdf](https://www.anacargo.jp/en/news/upload/2026/1116/cf72fd2e2696a28dcfaec00231566900da250487.pdf)
- **NCA "Winter 2026 Timetable"** (25 Oct 2026 to 27 Mar 2027). It lists both NCA (KZ) and ANA (NH) freighters: [nca.aero W26_Timetable.pdf](https://www.nca.aero/e/service/schedule/documents/W26_Timetable.pdf)
- JAL: press-release coverage of the [JAL FY2026 Winter cargo schedule](https://www.jal.co.jp/jp/en/jalcargo/inter/news/20261001-02/). The jal.co.jp and press.jal.co.jp pages returned HTTP 403 to automated fetches, so the JAL figures come from secondary write-ups and search snippets.

---

## Q1. ANA Cargo's own freighters (777F "77F", 767-300F "76F"), all at NRT

### Takeaway
ANA operates **70 weekly freighter round trips, all from Narita**. That is about **10 departures and 10 arrivals a day, or about 20 movements a day**. The two 777Fs fly Chicago daily, Los Angeles twice a week and part of the Shanghai service. The 767Fs fly an intra-Asia night bank: they leave NRT about 19:15-22:35 and come back about 06:10-08:15. Daytime turns run to ICN, TPE, DLC and XMN. Exact times, days and aircraft types come from ANA's own December 2026 PDF, and they match NCA's W26 timetable exactly except for small HKG Sunday differences. **Confidence for this table: HIGH.**

### Cited Findings
Source for every row: the [ANA Cargo DEC 2026 schedule PDF](https://www.anacargo.jp/en/news/upload/2026/1116/cf72fd2e2696a28dcfaec00231566900da250487.pdf), cross-checked against the [NCA W26 timetable](https://www.nca.aero/e/service/schedule/documents/W26_Timetable.pdf).

| Airline | IATA | Flt in (to TYO) | Flt out (from TYO) | TYO apt | Other endpoint | Dep days (from TYO) | TYO dep (JST) | Arr days (into TYO) | TYO arr (JST) | Type | Confidence |
|---|---|---|---|---|---|---|---|---|---|---|---|
| ANA | NH | NH8421 | NH8422 | NRT | ORD (nonstop) | 1,2,4,6 | 10:20 | 2,3,5,0 | 14:00 | 777F | High |
| ANA | NH | NH8401 | NH8402 | NRT | ORD (nonstop) | 0,3,5 | 16:00 | 1,4,6 | 19:50 | 777F | High |
| ANA | NH | NH8417 | NH8418 | NRT | LAX | 2 | 20:00 | 3 | 20:00 | 777F | High |
| ANA | NH | NH8407 | NH8408 | NRT | LAX | 6 | 21:50 | 0 | 21:50 | 777F | High |
| ANA | NH | NH8432 | NH8431 | NRT | PVG | 0,1,2,3,4,5 | 22:00 | 1,2,3,4,5,6 | 06:25 | 777F (Mon/Wed/Thu/Fri out); 767F (Tue/Sun out) | High |
| ANA | NH | NH8518 | NH8517 | NRT | PVG | 0,2,3,5,6 | 22:15 | 0,1,3,4,6 | 06:40 | 767F | High |
| ANA | NH | NH8508 | NH8507 | NRT | BKK | 0,3,4,5,6 | 21:40 | 0,1,4,5,6 | 12:30 | 767F | High |
| ANA | NH | NH8448 | NH8447 | NRT | HAN | 1,3,4,6 | 19:15 | 0,2,4,5 | 08:10 | 767F | High |
| ANA | NH | NH8476 | NH8475 | NRT | ICN (day turn) | 0,2,3,4,5,6 | 09:20 | 0,2,3,4,5,6 | 16:15 | 767F | High |
| ANA | NH | NH8512 | NH8511 | NRT | HKG | 1,2,3,4,5 | 20:30 | 2,3,4,5,6 | 08:00 | 767F | High |
| ANA | NH | NH8514 | NH8513 | NRT | HKG (day turn) | 0 | 09:55 | 0 | 21:05 | 767F | High (NCA W26 says 10:05 / 21:15) |
| ANA | NH | NH8442 | NH8441 | NRT | TPE (day turn) | 0,2,3,4,5,6 | 10:05 | 0,2,3,4,5,6 | 19:05 | 767F | High |
| ANA | NH | NH8528 | NH8527 | NRT | PEK | 0,4 | 22:35 | 1,5 | 08:15 | 767F | High |
| ANA | NH | NH8502 | NH8501 | NRT | DLC (day turn) | 2,3,4,5,6 | 12:25 | 2,3,4,5,6 | 20:10 | 767F | High |
| ANA | NH | NH8428 | NH8427 | NRT | TAO | 0,1,2,5 | 22:30 | 1,2,3,6 | 06:25 | 767F | High |
| ANA | NH | NH8516 | NH8515 | NRT | XMN (day turn) | 0,2,4,5 | 11:00 | 0,2,4,5 | 21:00 | 767F | High |
| ANA | NH | NH8526 | NH8525 | NRT | XMN | 1,6 | 20:10 | 0,2 | 06:10 | 767F | High |
| ANA | NH | NH8490 | NH8489 | NRT | CAN | 1,2,3,4,5,6 | 20:35 | 0,2,3,4,5,6 | 07:50 | 767F | High |

Weekly NRT departures: ORD 7, LAX 2, PVG 11, BKK 5, HAN 4, ICN 6, HKG 6, TPE 6, PEK 2, DLC 5, TAO 4, XMN 6, CAN 6, for a **total of 70**, plus 70 arrivals.

Other ANA findings:
- **Year-end reductions in the Dec 2026 PDF:** NH8422 does not fly Mon 21 Dec. ICN, HKG (NH8511/8512), PEK, CAN and TPE have no flights on some or all of 26-31 Dec. — [ANA Dec 2026 PDF](https://www.anacargo.jp/en/news/upload/2026/1116/cf72fd2e2696a28dcfaec00231566900da250487.pdf)
- **ANA codeshare NH6929 (not ANA-operated):** a "Cargo Code Share" 747F leaves NRT for ORD at 15:00 and arrives 16:00 local, on Mon, Thu and Sat. The operator is not named, and it does not match any KZ flight time in NCA's timetable, so it is probably a non-Japanese 747F operator. It is excluded from the counts above. — [ANA Dec 2026 PDF](https://www.anacargo.jp/en/news/upload/2026/1116/cf72fd2e2696a28dcfaec00231566900da250487.pdf)
- **Compared with April 2026 (summer):** ANA then flew the same network shape, but ORD/LAX times were about 1 hour earlier and PVG used NH8403/8404. The routes were the same: ORD, LAX, BKK, HAN, ICN, HKG, TPE, PEK, DLC, PVG, TAO, XMN, CAN. — [ANA Cargo APR 2026 schedule PDF](https://www.anacargo.jp/ch/news/upload/2026/0316/4%E6%9C%88%E8%B2%A8%E7%89%A9%E4%BE%BF%E3%83%BB%E6%97%85%E5%AE%A2%E4%BE%BF(0316%E6%9B%B4%E6%96%B0).pdf)
- **ANA's FY2026 plan:** ANA-operated freighters focus on Asia, and NCA-operated freighters cover North America and Europe. Narita-Bangkok went from 4 to 5 weekly on the 767F from 29 Mar 2026. — [ANA Group FY2026 schedule](https://www.anahd.co.jp/group/en/pr/202602/20260203.html); [Cargo Facts](https://cargofacts.com/allposts/routes/ana-cargo-to-increase-frequency-on-narita-bangkok-route/)
- **777F crews:** ANA's two 777Fs are to be flown by NCA pilots in ANA livery, with no start date set. Both the Dec 2026 PDF and NCA's W26 timetable still show the flights as "Operated by All Nippon Airways". — [Aviation Wire, Jan 2026](https://www.aviationwire.jp/archives/337242)
- **Fleet:** ANA has 2 777Fs and 6 767Fs. — [Aviation Wire](https://www.aviationwire.jp/archives/337242)

### Inferences
- The two 777Fs can cover the timetable: one ORD per day (alternating 10:20 and 16:00 departures), two LAX trips a week, and the 777F share of the PVG night run.
- In the simulator, ANA's 767F bank shows as two waves at NRT. Arrivals come in about 06:10-08:15 (PVG, TAO, HAN, HKG, PEK, CAN, XMN). Departures go out about 19:15-22:35. A smaller daytime wave departs 09:20-12:25 to ICN, TPE, XMN and DLC and returns 16:15-21:05.

### Gaps
- No ANA freighter is scheduled at **HND** in the December PDF. Every NH8xxx flight is NRT-based. I found no evidence of current ANA 767F domestic or Okinawa-hub freighter flights from HND.

---

## Q2. Nippon Cargo Airlines (NCA, KZ), 747-8F, all at NRT

### Takeaway
NCA flies **47 weekly 747-8F departures and 47 arrivals at NRT**. That is about 6.7 departures a day, or **about 13.4 movements a day**. North America and Europe flights mostly go **via ANC** on late-evening departures (21:20-23:30). Asia flights are a mix of day turns and night turns to PVG, HKG, TPE and SIN/BKK. Times come from NCA's own published W26 timetable. **Confidence: HIGH.** NCA also markets 747-400F flights operated by **Atlas Air** (KZ7xxx), which are listed separately because the operator is not Japanese.

### Cited Findings
Source for every row: [NCA Winter 2026 Timetable (25 Oct 2026 to 27 Mar 2027)](https://www.nca.aero/e/service/schedule/documents/W26_Timetable.pdf). All rows are 747-8F, NCA-operated, at NRT. Arrival days are converted to the JST landing day.

| Airline | IATA | Flt in | Flt out | TYO apt | Routing | Dep days | TYO dep | Arr days | TYO arr | Type | Confidence |
|---|---|---|---|---|---|---|---|---|---|---|---|
| NCA | KZ | KZ143 (ORD 02:00 dep, nonstop) | KZ134 | NRT | NRT-ANC-ORD / ORD-NRT | 0,2,3,6 | 23:10 | 1,2,4,5 | 06:15 | 747-8F | High |
| NCA | KZ | KZ141 (ORD 12:10 Sun) | KZ132 | NRT | NRT-ANC-ORD / ORD-NRT | 0 | 11:30 | 1 | 16:25 | 747-8F | High |
| NCA | KZ | KZ101 | KZ108 | NRT | LAX (nonstop both ways) | 1-6 at 10:10; 0 at 12:15 | 10:10 (Sun 12:15) | 0,2,3,4,5,6 at 10:00; 1 at 12:05 | 10:00 (Mon 12:05) | 747-8F | High |
| NCA | KZ | KZ115 (JFK-ANC-NRT) | KZ114 | NRT | NRT-ANC-JFK / JFK-ANC-NRT | 1 | 21:30 | 3 | 07:10 | 747-8F | High |
| NCA | KZ | KZ175 (DFW-JFK-ANC-NRT) | KZ164 / KZ175 | NRT | NRT-ANC-DFW-JFK / DFW-JFK-ANC-NRT | 5 | 23:30 | 0 | 13:25 | 747-8F | High |
| NCA | KZ | KZ173 (DFW nonstop) | KZ172 | NRT | NRT-ANC-DFW / DFW-NRT | 0 | 22:10 | 2 | 06:15 | 747-8F | High |
| NCA | KZ | KZ049 (AMS-MXP-NRT) | KZ004 / KZ049 | NRT | NRT-ANC-AMS-MXP / AMS-MXP-NRT | 2,3,5 | 21:20 | 0,4,5 | 09:10 | 747-8F | High |
| NCA | KZ | KZ039 (FRA-NRT) | KZ038 | NRT | NRT-ANC-FRA / FRA-NRT | 4,6 | 23:25 | 1,6 | 09:30 | 747-8F | High |
| NCA | KZ | KZ226 | KZ225 | NRT | PVG (day turn) | 0,2,3,4,5,6 | 11:05 | 0,2,3,4,5,6 | 19:50 (Tue 19:40) | 747-8F | High |
| NCA | KZ | KZ228 | KZ227 | NRT | PVG (night turn) | 1,2,3,4,5,6 | 22:40 | 0,2,3,4,5,6 | 07:45 | 747-8F | High |
| NCA | KZ | KZ202 | KZ203 | NRT | HKG (night turn) | 0-6 daily | 20:20 | 0-6 daily | 07:35 | 747-8F | High |
| NCA | KZ | KZ206 | KZ209 | NRT | HKG (day turn) | 1,3 at 09:25; 0 at 09:50 | 09:25 / 09:50 | 1,3 at 20:20; 0 at 20:45 | 20:20 / 20:45 | 747-8F | High |
| NCA | KZ | KZ254 (SIN-BKK-NRT) | KZ235 / KZ254 | NRT | NRT-SIN-BKK-NRT (loop) | 2,4 | 22:40 | 3,5 | 17:50 | 747-8F | High |
| NCA | KZ | KZ262 (SIN-BKK-NRT) | KZ263 | NRT | NRT-SIN-BKK-NRT (loop) | 5 | 22:40 | 6 | 17:50 | 747-8F | High |
| NCA | KZ | KZ242 | KZ241 | NRT | TPE (day turn) | 4,5 | 09:25 | 4,5 | 18:50 | 747-8F | High |

Weekly NRT departures: ORD 5, LAX 7, JFK 1, DFW/JFK 1, DFW 1, AMS/MXP 3, FRA 2, PVG 12, HKG 10, SIN/BKK 3, TPE 2, for a **total of 47**. Arrivals also total 47.

Other NCA findings:
- **Expired before December:** extra sections KZ5106/KZ5103 (LAX, Thu) and KZ5209/KZ5206 (HKG, Thu) ran **29 Oct to 3 Dec only**. They are not in the current pattern. — [NCA W26](https://www.nca.aero/e/service/schedule/documents/W26_Timetable.pdf)
- **Atlas Air flights sold under the NCA code** (747-400F, operator Atlas Air, not Japanese; listed for completeness). Departures: ORD KZ7134 Mon and Wed-Sat at 22:15, KZ7138 Tue at 12:05. LAX KZ7108 Mon at 08:40, KZ7106 Thu at 19:05. DFW (via ANC) KZ7172 Wed 10:05, Fri 09:45, Sat 12:15. TPE KZ7243 Sun 10:00. Arrivals at NRT (JST landing day): KZ7143 at 06:15 on Mon, Wed, Fri, Sat, Sun; KZ7147 Wed 18:45; KZ7101 Tue 09:15; KZ7103 Fri 19:40; KZ7171 Thu 16:50, Sat 16:30, Sun 19:00; KZ7244 Sun 19:45. That is **12 departures and 12 arrivals a week**, about 3.4 movements a day. — [NCA W26](https://www.nca.aero/e/service/schedule/documents/W26_Timetable.pdf)
- The Atlas partnership started in Oct 2016 and grew to five 747-400Fs. It was extended in Nov 2026 with "operations through NCA's hub at Narita". — [NCA press release 2026-11-13](https://www.nca.aero/e/news/2026/documents/news_20261113.pdf)
- NCA has been a wholly owned subsidiary of ANA Holdings since Aug 2025. Its main hub is Narita and it flies a 747-8F fleet. — [NCA press release 2026-11-13](https://www.nca.aero/e/news/2026/documents/news_20261113.pdf); [Aviation24.be](https://www.aviation24.be/airlines/ana-all-nippon-airways/ana-holdings-completes-acquisition-of-nippon-cargo-airlines-expands-global-cargo-network/)
- NCA operates eight 747-8Fs. Its seven 747-400Fs are leased out to other carriers. — [STAT Times](https://www.stattimes.com/air-cargo/ana-acquires-nippon-cargo-airlines-adds-b747fs-to-fleet-1356076)
- A combined "ANA Nippon Cargo" brand debuting in April 2027 is reported by a low-quality source only. Treat it as unconfirmed. — [TechTimes](https://www.techtimes.com/articles/327557/20260915/ana-nippon-cargo-sets-april-2027-debut-semiconductor-air-freight-demand-hits-peak.htm)

### Inferences
- NCA's NRT banks: a morning arrival wave (06:15-10:00, from ORD, DFW, JFK, PVG, HKG, LAX, MXP and FRA), a 09:25-12:15 departure wave (LAX, HKG, TPE, PVG), an evening arrival wave (17:50-20:45, from BKK, TPE, PVG and HKG), and a 20:20-23:30 departure wave (HKG, ORD, JFK, DFW, AMS, FRA, PVG, SIN).
- The KZ175 inbound pairs with the KZ164 outbound, and KZ049 is the return leg of the KZ004 European loop. The simulator can treat each as one rotation.

### Gaps
- NCA does not operate at **HND**.

---

## Q3. JAL's own 767-300BCF freighters (JL), NRT

### Takeaway
JAL flies 3 converted 767-300ERs (767-300BCF) from NRT and Chubu. Its **winter 2026-27 plan** (25 Oct 2026 to 27 Mar 2027) is: **NRT-Tianjin 8/wk (JL6777/6778), NRT-Hong Kong 6/wk (JL6781/6782), NRT-Taipei 4/wk, NRT-Hanoi 1/wk**, and Bangkok on selected dates (JL6771/6772, in December on **13 and 27 Dec**, both Sundays). **I could not get days of week or times**, because JAL's pages blocked automated access. **Confidence: LOW for times and days, MEDIUM for frequencies.**

### Cited Findings
- The winter plan runs 25 Oct to 27 Mar. Tokyo-based frequencies: Narita-Hong Kong 6/wk, Narita-Tianjin 8/wk, Narita-Taipei (Taoyuan) 4/wk, Narita-Hanoi 1/wk. This comes from search-result summaries of JAL's Japanese release. — [JAL 貨物専用機 2026年下期 路線便数計画](https://www.jal.co.jp/jp/ja/jalcargo/news/20261001-02/) (page blocked to direct fetch, so this is not verified line by line)
- The flight numbers are JL6781/JL6782 for NRT-HKG and JL6777/JL6778 for NRT-TSN. — [JAL FY2026 Winter cargo schedule (EN)](https://www.jal.co.jp/jp/en/jalcargo/inter/news/20261001-02/) (via search snippet)
- NRT-BKK JL6771/JL6772 flies selected dates only: Oct 4, 18; Nov 8, 22; **Dec 13, 27**; Jan 10, 24, 31; Feb 14; Mar 7, 21. — [Travel PR News, 2026-10-01](https://travelprnews.com/jal-adds-narita-los-angeles-747f-codeshare-with-atlas-air-for-fy2026-winter-cargo-schedule/travel-press-release/2026/10/01/)
- **Suspended and resumed:** JAL's own NRT-HKG 767F was suspended from 15 Jun 2026 (Kalitta covered it under codeshare) and resumed on JAL's own aircraft from 16 Sep 2026 at 6/wk. Tianjin rose from 5 to 8/wk and Taipei from 2 to 4/wk from 8 Sep. — [Aviation Wire](https://www.aviationwire.jp/archives/350231); [LOGISTICS TODAY](https://www.logi-today.com/997779)
- A Narita-Taipei-Chubu-Incheon-Narita loop at 5/wk appeared in one search-tool summary of the winter release. I could not verify it, and it may be a Chubu-based rotation. — [JAL winter release (EN)](https://www.jal.co.jp/jp/en/jalcargo/inter/news/20261001-02/) (unverified)
- **Only time data found (2024, likely outdated):** JL6777 left NRT about 10:10-11:00, and JL6778 left Tianjin about 14:55-15:45. — [TRAICY Global, Apr 2024](https://en.traicy.com/posts/202404126642/) (via search snippet; page returned 403)
- The fleet is 767-300ER conversions, three aircraft as of April 2025, flying from Narita and Chubu. — [JALCARGO NEXT](https://www.jal.co.jp/jp/en/jalcargo/jalcargo-next/detail-0003/)
- JAL's partner 747F capacity is **not operated by a Japanese airline**, so it is excluded. For reference: Kalitta NRT-ORD JL6746/6747, 6/wk (Mon, Wed, Thu, Fri, Sat, Sun); Atlas NRT-LAX JL6680/6681, 2/wk (Fri, Sat; from 2 Oct 2026); Cargolux NRT-LUX JL6775/6776, 2/wk (Wed, Sat). — [Travel PR News](https://travelprnews.com/jal-adds-narita-los-angeles-747f-codeshare-with-atlas-air-for-fy2026-winter-cargo-schedule/travel-press-release/2026/10/01/)

Simulator rows for JAL. Days and times here are **estimates**: the frequencies are sourced, but the day patterns and time windows are guesses based on 2024 data and typical 767F turn times.

| Airline | IATA | Flt in | Flt out | TYO apt | Other endpoint | Dep days | TYO dep (JST) | Arr days | TYO arr (JST) | Type | Confidence |
|---|---|---|---|---|---|---|---|---|---|---|---|
| JAL | JL | JL6778 | JL6777 | NRT | TSN (8/wk; day turn, one day presumably doubled) | ~daily + 1 extra (days unknown) | ~10:00-11:00 | same day | ~19:00-20:30 | 767-300BCF | Low (freq Medium) |
| JAL | JL | JL6782 | JL6781 | NRT | HKG (6/wk) | 6 days/wk (days unknown) | unknown, likely day or evening | unknown | unknown | 767-300BCF | Low (freq Medium) |
| JAL | JL | unknown | unknown | NRT | TPE (4/wk) | 4 days/wk (unknown) | unknown | unknown | unknown | 767-300BCF | Low |
| JAL | JL | unknown | unknown | NRT | HAN (1/wk) | 1 day/wk (unknown) | unknown, likely evening | unknown | unknown, likely morning | 767-300BCF | Low |
| JAL | JL | JL6772 | JL6771 | NRT | BKK (Dec 13 and 27 only, Sundays) | 0 (specific dates) | unknown | likely 1 (Mon) | unknown | 767-300BCF | Low |

### Inferences
- JAL averages about 19 weekly NRT departures and 19 arrivals, which is **about 5-6 movements a day** at NRT. For TSN, HKG and TPE this is consistent with 3 aircraft flying day turns.

### Gaps
- Exact JL days of week and STD/STA. The JAL Cargo monthly schedule, jal.co.jp, press.jal.co.jp, FlightAware, FR24, Flightera and TRAICY all returned HTTP 403. Next step: open JAL Cargo's monthly freighter schedule PDF in a browser.
- JAL's winter flight numbers for Taipei and Hanoi are not confirmed.

---

## Q4. HND, other Japanese freighter operators, and daily totals

### Takeaway
**Haneda has no scheduled Japanese freighter operations.** All ANA, NCA and JAL freighters are Narita-based. On a typical December weekday, NRT handles about **39 Japanese-operated freighter movements a day**: ANA about 20, NCA about 13.4, JAL about 5.4. Adding the Atlas-operated NCA-coded 747-400Fs brings it to about 42-43.

### Cited Findings
- ANA's December freighter schedule lists only NRT for NH8xxx flights. HND appears only on passenger rows. — [ANA Dec 2026 PDF](https://www.anacargo.jp/en/news/upload/2026/1116/cf72fd2e2696a28dcfaec00231566900da250487.pdf)
- NCA's timetable is entirely "FROM NARITA" and "TO NARITA". — [NCA W26](https://www.nca.aero/e/service/schedule/documents/W26_Timetable.pdf)
- JAL's 767Fs fly from Narita and Chubu. — [JALCARGO NEXT](https://www.jal.co.jp/jp/en/jalcargo/jalcargo-next/detail-0003/)

**Weekly and daily movement totals at NRT (Japanese-operated, typical December week):**

| Operator | Dep/wk | Arr/wk | Movements/wk | ≈ Movements/day |
|---|---|---|---|---|
| ANA (777F + 767F) | 70 | 70 | 140 | 20.0 |
| NCA (747-8F) | 47 | 47 | 94 | 13.4 |
| JAL (767-300BCF) | ~19 (+ BKK on 2 Dec dates) | ~19 | ~38 | ~5.4 |
| **Subtotal, Japanese-operated** | **~136** | **~136** | **~272** | **~39** |
| Atlas Air for NCA (KZ7xxx, 747-400F) | 12 | 12 | 24 | 3.4 |
| HND (all Japanese freighters) | 0 | 0 | 0 | 0 |

### Inferences
- For the simulator's NRT cargo apron, the busiest windows are **06:00-08:30** (about 8-10 arrivals: ANA's 767F returns plus NCA's ORD, DFW, PVG and HKG) and **20:00-23:30** (about 10-12 departures: ANA's 767F night bank plus NCA's long-haul flights via ANC).
- Day-of-week variation is modest. Sunday and Monday have slightly more NCA US arrivals, and late December has ANA holiday cancellations.

### Gaps
- I found no other Japanese freighter operator flying scheduled services from Tokyo in winter 2026-27. Ownership was checked only through NCA's own statement that it is "Japan's only dedicated international cargo airline". — [NCA press release](https://www.nca.aero/e/news/2026/documents/news_20261113.pdf)
- The operator of ANA codeshare NH6929 (747F, NRT-ORD, Mon/Thu/Sat 15:00) is unknown.
- The JAL rows still need exact times and days (see Q3).
