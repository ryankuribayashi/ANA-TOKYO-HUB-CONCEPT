# Southeast Asian Full-Service Airlines: Tokyo (HND/NRT) Schedules, Northern Winter 2026/27

Season: IATA NW26, 25 Oct 2026 to 27 Mar 2027 ([MLIT 2026W summary PDF](https://www.mlit.go.jp/koku/content/002028409.pdf)). Research date: 2026-12-08. All Tokyo times are JST. Times at the other end are local. "+1" means the next day.

**What the main source is.** Most of the times come from FlightMapper (info.flightmapper.net), which lists schedules by effective-date range. I kept only entries marked "effective from 25/26 Oct 2026" (or earlier with no end date), so they cover December 2026. FlightMapper is a third-party aggregator built on OAG/airline filings. It is not the airline's own timetable, so I rate it **high** when the entry is clearly an NW26 filing, and **medium** when the entry dates from earlier in 2026 and simply has no end date. Where I found an airline or AeroRoutes source, I note it.

## Q1. Every Tokyo rotation by airline (master table)

### Takeaway
Seven SE Asian full-service carriers serve Tokyo in NW26, flying **27 daily-equivalent rotations**:
- Singapore Airlines (SQ): 5 (3 HND, 2 NRT)
- Thai Airways (TG): 5 (2 HND, 3 NRT)
- Philippine Airlines (PR): 6 (2 HND, 3 MNL–NRT, 1 CEB–NRT)
- Vietnam Airlines (VN): 4 (1 HND, 3 NRT)
- Malaysia Airlines (MH): 2 (both NRT)
- Garuda Indonesia (GA): 2 (1 HND, 1 NRT)
- Royal Brunei (BI): 4 a week at NRT

I found no evidence of current Tokyo service by Bamboo Airways, Myanmar National, Myanmar Airways International (MAI) or Lao Airlines.

### Master table (one row per rotation)

The column "Arr TYO" is the inbound flight's arrival in Tokyo (JST). "Dep TYO" is the outbound flight's departure from Tokyo (JST).

| # | Airline (alliance) | TYO | Other end | Inbound flt (dep local → arr TYO) | Outbound flt (dep TYO → arr local) | Days | Aircraft | Confidence | Source |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Singapore Airlines (Star) | HND | SIN | SQ632 08:05 → **15:35** | SQ633 **16:40** → 23:20 | Daily | A350-900 | High | FlightMapper SIN-HND / HND-SIN (eff. 25OCT26) |
| 2 | Singapore Airlines (Star) | HND | SIN | SQ634 14:05 → **21:40** | SQ635 **22:55** → 05:20+1 | Daily | A350-900 | High | FlightMapper (eff. 25OCT26) |
| 3 | Singapore Airlines (Star) | HND | SIN | SQ636 22:45 → **06:20**+1 | SQ631 **08:50** → 15:20 | Daily | 777-300ER | High | FlightMapper (SQ631 eff. 26OCT26) |
| 4 | Singapore Airlines (Star) | NRT | SIN | SQ638 23:55 → **07:30**+1 | SQ637 **10:00** → 16:30 | Daily | 787 (787-10) | High | FlightMapper SIN-NRT / NRT-SIN (eff. 25/26OCT26) |
| 5 | Singapore Airlines (Star) | NRT | SIN (tag LAX) | SQ12 SIN 09:20 → **NRT 17:05** (continues to LAX) | SQ11 (from LAX) **NRT 18:30** → SIN 01:00+1 | Daily | 777-300ER | High | FlightMapper (SQ11 eff. 26OCT26) |
| 6 | Thai Airways (Star) | HND | BKK | TG682 23:15 → **06:55**+1 | TG683 **10:35** → 15:40 | Daily | 777-300ER | High | FlightMapper BKK-HND / HND-BKK (eff. 25OCT26) |
| 7 | Thai Airways (Star) | HND | BKK | TG660 14:50 → **22:30** | TG661 **00:20**+1 → 05:25 | Daily | A350-900 | High | FlightMapper (eff. 25OCT26) |
| 8 | Thai Airways (Star) | NRT | BKK | TG640 22:30 → **06:20**+1 | TG641 **09:45** → 15:15 | Daily | A350-900 | High | FlightMapper BKK-NRT; TG641 flight page (eff. 25OCT26) |
| 9 | Thai Airways (Star) | NRT | BKK | TG642 23:45 → **07:40**+1 | TG643 **11:45** → 16:45 | Daily | A350-900 | High | FlightMapper (eff. 25OCT26) |
| 10 | Thai Airways (Star) | NRT | BKK | TG676 08:00 → **15:50** | TG677 **17:30** → 22:30 | Daily | 777-300ER | High | FlightMapper (eff. 25OCT26) |
| 11 | Vietnam Airlines (SkyTeam) | HND | HAN | VN384 08:35 → **15:05** | VN385 **16:35** → 20:50 | Daily | 787 | High | FlightMapper VN384/VN385 (eff. 25OCT26) |
| 12 | Vietnam Airlines (SkyTeam) | NRT | HAN | VN310 00:20 → **07:00** | VN311 **09:30** → 13:50 | Daily | 787 (A350 Tue/Sun) | High | FlightMapper HAN-NRT / NRT-HAN (eff. 25/26OCT26) |
| 13 | Vietnam Airlines (SkyTeam) | NRT | SGN | VN306 00:20 → **07:45** | VN307 **09:30** → 14:05 | Daily | 787 | High | FlightMapper SGN-NRT / NRT-SGN (eff. 25OCT26) |
| 14 | Vietnam Airlines (SkyTeam) | NRT | DAD | VN318 00:30 → **07:35** | VN319 **09:00** → 13:20 | Daily (see note) | A321 | Medium | FlightMapper VN318/VN319 (eff. 25OCT26); frequency conflict below |
| 15 | Malaysia Airlines (oneworld) | NRT | KUL | MH70 09:30 → **17:30** | MH71 **21:50** → 05:00+1 | Daily | A330-300 (A330-900neo from 15DEC26 per BolehMiles) | Medium-High | FlightMapper KUL-NRT / NRT-KUL (eff. 25OCT26) |
| 16 | Malaysia Airlines (oneworld) | NRT | KUL | MH88 23:35 → **07:15**+1 | MH89 **10:05** → 17:00 | Daily per FlightMapper (4x weekly per BolehMiles) | Mixed A330-900neo / A350-900 / A330-300 | Medium | FlightMapper (eff. 25-28OCT26) |
| 17 | Garuda Indonesia (SkyTeam) | HND | CGK | GA874 23:45 → **08:50**+1 | GA875 **11:45** → 17:40 | Daily | A330-900neo (some sources: A330-300 / 777-300ER) | Medium-High | FlightMapper (eff. 29/30MAR26, no end date); JAL codeshare notice gives GA874 dep 23:25 |
| 18 | Garuda Indonesia (SkyTeam) | NRT | DPS | GA880 00:20 → **08:50** | GA881 dep NRT ~late morning (**time not confirmed**) | Daily | A330-300 | Medium (inbound) / Low (outbound) | FlightMapper GA880 (eff. 30MAR26, no end date) |
| 19 | Philippine Airlines (unaligned) | HND | MNL | PR422 08:40 → **13:55** | PR421 **15:20** → 19:30 | Daily | A321 (A330-300 Thu/Sat) | High | FlightMapper MNL-HND / HND-MNL (eff. 25/29OCT26) |
| 20 | Philippine Airlines (unaligned) | HND | MNL | PR424 19:00 → **00:15**+1 | PR423 **01:15** → 04:50 | Daily | A321 | High | FlightMapper (eff. 25/26OCT26) |
| 21 | Philippine Airlines (unaligned) | NRT | MNL | PR430 03:00 → **08:00** | PR431 **09:20** → 13:40 | Daily | A321 | High | [AeroRoutes PR NW26](https://www.aeroroutes.com/eng/260709-prnw26jp) |
| 22 | Philippine Airlines (unaligned) | NRT | MNL | PR428 07:40 → **12:50** | PR427 **14:10** → 18:40 | Daily | A321 | High | AeroRoutes PR NW26 |
| 23 | Philippine Airlines (unaligned) | NRT | MNL | PR432 14:50 → **20:00** | PR429 **21:35** → 02:00+1 | Daily (3rd daily new from 26OCT26) | A321 | High | AeroRoutes PR NW26 |
| 24 | Philippine Airlines (unaligned) | NRT | CEB | PR434 08:15 → **14:10** | PR433 **15:20** → 19:35 | Daily | A321 | Medium | FlightMapper (eff. 13MAY26, no end date); FlightAware shows a Dec 2026 PR434 arriving ~13:35 |
| 25 | Royal Brunei (unaligned) | NRT | BWN | BI695 ~00:35-00:50 → **07:30** | BI696 **11:45** → 17:15 | Mon, Wed, Fri, Sun (4x weekly) | A320neo | Medium | FlightMapper BI696 (eff. 25OCT26); RB operating-flights PDF (NW25/NS26) |

Codeshares are excluded from the table, for example SQ/TG/VN codes on ANA-operated flights, MH codes on JAL flights, and SQ codes on Scoot flights.

### Cited Findings
- **SQ:** Daily SIN–HND flights in NW26 are SQ632 (08:05→15:35, A359), SQ634 (14:05→21:40, A359) and SQ636 (22:45→06:20+1, 77W), all effective 25OCT26 — [FlightMapper SIN-HND](https://info.flightmapper.net/route/Singapore_Airlines_SQ_SIN_HND)
- **SQ:** HND–SIN flights are SQ631 (08:50→15:20, 77W, effective 26OCT26), SQ633 (16:40→23:20, A359) and SQ635 (22:55→05:20+1, A359) — [FlightMapper HND-SIN](https://info.flightmapper.net/route/Singapore_Airlines_SQ_HND_SIN)
- **SQ:** SIN–NRT flights are SQ12 (09:20→17:05, 77W) and SQ638 (23:55→07:30+1, 787), both from 25OCT26 — [FlightMapper SIN-NRT](https://info.flightmapper.net/route/Singapore_Airlines_SQ_SIN_NRT)
- **SQ:** NRT–SIN flights are SQ11 (18:30→01:00+1, 77W) and SQ637 (10:00→16:30, 787), both from 26OCT26 — [FlightMapper NRT-SIN](https://info.flightmapper.net/route/Singapore_Airlines_SQ_NRT_SIN)
- **SQ:** The airline says it flies three daily Haneda and two daily Narita flights, five daily in total (undated marketing page) — [Singapore Airlines JP, via search snippet](https://www.singaporeair.com/en_UK/jp/plan-travel/destinations/)
- **SQ:** In December 2025, SQ added a temporary fourth daily HND rotation, SQ630/639 (SIN 17:25→HND 01:00+1; HND 02:05→SIN 08:20, 787), for 01–20DEC25 only. FlightMapper shows no NW26 entry for SQ630/639 — [AeroRoutes Dec25 HND](https://www.aeroroutes.com/eng/250522-sqdec25hnd)
- **TG:** BKK–NRT flights from 25OCT26 are TG640 22:30→06:20+1 (A359), TG642 23:45→07:40+1 (A359) and TG676 08:00→15:50 (77W) — [FlightMapper BKK-NRT](https://info.flightmapper.net/route/Thai_Airways_TG_BKK_NRT)
- **TG:** NRT–BKK flights from 25OCT26 are TG641 09:45→15:15 (A359), TG643 11:45→16:45 (A359) and TG677 17:30→22:30 (77W) — [TG641](https://info.flightmapper.net/flight/Thai_Airways_TG_641), [TG643](https://info.flightmapper.net/flight/Thai_Airways_TG_643), [TG677](https://info.flightmapper.net/flight/Thai_Airways_TG_677)
- **TG:** BKK–HND flights from 25OCT26 are TG660 14:50→22:30 (A359) and TG682 23:15→06:55+1 (77W) — [FlightMapper BKK-HND](https://info.flightmapper.net/route/Thai_Airways_TG_BKK_HND)
- **TG:** HND–BKK flights from 25OCT26 are TG661 00:20→05:25 (A359) and TG683 10:35→15:40 (77W) — [FlightMapper HND-BKK](https://info.flightmapper.net/route/Thai_Airways_TG_HND_BKK)
- **TG:** THAI's NW26 change filings (Jul and Aug 2026) contain no Tokyo items, which is consistent with Tokyo being unchanged from last winter. Only Nagoya, Osaka and Sapporo changed in Japan — [AeroRoutes TG NW26 26AUG26](https://www.aeroroutes.com/eng/260826-tgnw26int); [AeroRoutes TG NW26 07JUL26](https://www.aeroroutes.com/eng/260707-tgnw26)
- **VN:** HAN–HND flights are VN384 08:35→15:05 and VN385 HND 16:35→HAN 20:50, both daily 787 from 25OCT26 — [VN384](https://info.flightmapper.net/flight/Vietnam_Airlines_VN_384), [VN385](https://info.flightmapper.net/flight/Vietnam_Airlines_VN_385)
- **VN:** HAN–NRT flights are VN310 00:20→07:00 and VN311 NRT 09:30→HAN 13:50, daily, A350 on Tue/Sun and 787 on other days — [HAN-NRT](https://info.flightmapper.net/route/Vietnam_Airlines_VN_HAN_NRT), [NRT-HAN](https://info.flightmapper.net/route/Vietnam_Airlines_VN_NRT_HAN)
- **VN:** SGN–NRT flights are VN306 00:20→07:45 and VN307 NRT 09:30→SGN 14:05, daily 787 — [SGN-NRT](https://info.flightmapper.net/route/Vietnam_Airlines_VN_SGN_NRT), [NRT-SGN](https://info.flightmapper.net/route/Vietnam_Airlines_VN_NRT_SGN)
- **VN:** The SGN–HND page shows only VN3496, an ANA-operated codeshare (NH892), and no VN-operated flight — [FlightMapper SGN-HND](https://info.flightmapper.net/route/Vietnam_Airlines_VN_SGN_HND)
- **VN:** DAD–NRT flights are VN318 00:30→07:35 and VN319 NRT 09:00→DAD 13:20, A321, listed as daily from 25OCT26 — [VN318 route](https://info.flightmapper.net/route/Vietnam_Airlines_VN_DAD_NRT), [VN319](https://info.flightmapper.net/flight/Vietnam_Airlines_VN_319)
- **VN:** Da Nang–Tokyo Narita was increased to 11 weekly — [MOC.gov.vn](https://moc.gov.vn/vn/tin-tuc/1335/95530/nhu-cau-di-lai-tang--vietnam-airlines-mo-rong-mang-bay-dong-bac-a.aspx); [TTG](https://www.ttgmedia.com/noticeboard/vietnam-airlines-enhances-network-northeast-asia)
- **VN:** Vietnam Airlines' Vietnam–Japan network is 79 weekly flights in total, and VN/ANA signed a JV framework — [Daibieunhandan](https://daibieunhandan.vn/khach-nhat-tang-manh-vietnam-airlines-bay-ha-noi-osaka-2-chuyen-ngay-10442712.html)
- **MH:** KUL–NRT flights from 25OCT26 are MH70 09:30→17:30 daily (A333) and MH88 23:35→07:15+1 every day. MH88's aircraft varies by day: A359 Mon/Sun, A333 Tue, A339 Wed–Sat — [FlightMapper KUL-NRT](https://info.flightmapper.net/route/Malaysia_Airlines_MH_KUL_NRT)
- **MH:** NRT–KUL flights from 25OCT26 are MH71 21:50→05:00+1 daily (A333) and MH89 10:05→17:00 daily (A339 Thu–Sun, A359 Mon/Tue, A333 Wed) — [FlightMapper NRT-KUL](https://info.flightmapper.net/route/Malaysia_Airlines_MH_NRT_KUL)
- **MH:** A Nov 2026 blog says MH70/71 moves to the A330neo daily from 15DEC26, alongside a "4x weekly" MH88/89 neo service. This matches FlightMapper's Wed–Sat neo days for MH88, but does not mean only 4 weekly flights. Listed times: MH70 09:30, MH71 21:45, MH88 23:25, MH89 09:45 — [BolehMiles](https://bolehmiles.com/2026/10/26/where-are-the-mh-a330neos-flying-now-a-complete-guide/)
- **MH:** Malaysia Airlines' Sep 2026 Fukuoka release names Tokyo (Narita) and Osaka as its existing Japan services. No Haneda is mentioned — [MH Fukuoka release](https://www.malaysiaairlines.com/content/mag/en/MAG-media-centre/news-releases/2026/direct-flights-fukuoka-resumption-2026.html)
- **MH:** MH flew BKI–HND from 24FEB25 (1Q25), replacing BKI–NRT. I found no evidence this continues in NW26 — [AeroRoutes MH BKI-TYO 1Q25](https://aeroroutes.com/eng/240729-m1q25bkityo)
- **GA:** CGK–HND flight GA874 is 23:45→08:50+1, daily, A330-900neo, effective 29MAR26 with no end date — [FlightMapper CGK-HND](https://info.flightmapper.net/route/Garuda_Indonesia_GA_CGK_HND)
- **GA:** HND–CGK flight GA875 is 11:45→17:40, daily, A339, effective 30MAR26 with no end date — [GA875](https://info.flightmapper.net/flight/Garuda_Indonesia_GA_875)
- **GA:** A JAL Aug 2026 notice on the Jakarta route lists GA875 (JL5011) HND 11:45→CGK 17:35 and GA874 (JL5012) CGK 23:25→HND 08:50+1, 7 weekly. It says the GA schedule is unchanged, and the JL frequency change takes effect in 2027 — [JAL notice 260819, via search snippet](https://www.jal.co.jp/jp/en/info/2026/inter/260819/)
- **GA:** DPS–NRT flight GA880 is 00:20→08:50, daily, A333, effective 30MAR26 with no end date — [GA880](https://info.flightmapper.net/flight/Garuda_Indonesia_GA_880)
- **PR:** MNL–HND flights from 25OCT26 are PR422 08:40→13:55 (A321; A333 Thu/Sat) and PR424 19:00→00:15+1 (A321) — [FlightMapper MNL-HND](https://info.flightmapper.net/route/Philippine_Airlines_PR_MNL_HND)
- **PR:** HND–MNL flights are PR421 15:20→19:30 (A321; A333 Thu/Sat) and PR423 01:15→04:50 daily (A321, effective 26OCT26) — [FlightMapper HND-MNL](https://info.flightmapper.net/route/Philippine_Airlines_PR_HND_MNL)
- **PR:** MNL–NRT goes from 2 to 3 daily A321 from 26OCT26:
  - PR430 03:00→08:00 / PR431 09:20→13:40
  - PR428 07:40→12:50 / PR427 14:10→18:40
  - PR432 14:50→20:00 / PR429 21:35→02:00+1 (AeroRoutes prints the arrival as "NRT", an apparent typo for MNL)

  Source: [AeroRoutes PR NW26 Japan](https://www.aeroroutes.com/eng/260709-prnw26jp)
- **PR:** CEB–NRT flights are PR434 08:15→14:10 and PR433 NRT 15:20→CEB 19:35, daily A321, effective 13MAY26 with no end date — [PR434 route](https://info.flightmapper.net/route/Philippine_Airlines_PR_CEB_NRT), [PR433](https://info.flightmapper.net/flight/Philippine_Airlines_PR_433)
- **PR:** FlightAware shows an upcoming PR434 on 03DEC26 scheduled CEB 08:05 → NRT 13:35, which suggests the times shifted slightly — [FlightAware PAL434, via search snippet](https://www.flightaware.com/live/flight/PAL434)
- **BI:** NRT–BWN flight BI696 is 11:45→17:15, Mon/Wed/Fri/Sun, A320neo, effective 25OCT26 — [FlightMapper BI696](https://info.flightmapper.net/flight/Royal_Brunei_Airlines_BI_696)
- **BI:** The Royal Brunei official operating-flights PDF (v66, 17DEC25) lists these Tokyo flights, all Mon/Wed/Fri/Sun:
  - NW25: BI695 BWN 00:50→Tokyo 07:30, BI696 11:45→17:15
  - NS26: BI695 00:35→07:30, BI696 11:45→16:45

  Source: [RB Operating Flights PDF](https://www.flyroyalbrunei.com/wp-content/uploads/2025/12/17Dec2026-RB-Operating-Flights.pdf)
- **BI:** Every Royal Brunei Tokyo booking page names Narita (NRT) — [flyroyalbrunei.com Tokyo](https://www.flyroyalbrunei.com/en-sg/flights-to-tokyo)
- **Others:** MAI last scheduled a Tokyo–Yangon flight in 2022, and the route is inactive in FlightsFrom's database. I found nothing on Myanmar National or Lao Airlines serving Tokyo — [FlightsFrom RGN-NRT, via search snippet](https://www.flightsfrom.com/RGN-NRT)
- **MLIT NW26 week-1 plan (all carriers, Japan-wide passenger flights per week):** Philippines 188, Thailand 260, Singapore 177, Vietnam 173, Indonesia 46, Malaysia 103 (+25% YoY), "other SE Asia" 7. Narita totals 1,663.5 weekly passenger flights and Haneda 1,128.5 — [MLIT 2026W PDF](https://www.mlit.go.jp/koku/content/002028409.pdf)

### Inferences
- **Indonesia cross-check:** MLIT's Japan-wide Indonesia total of 46 weekly flights fits GA (HND 7 + NRT 7, plus Bali–Osaka) together with ANA/JAL Jakarta flights. Nothing suggests GA added Tokyo frequencies.
- **"Other SE Asia" (7 weekly in MLIT):** this is probably Royal Brunei (4 weekly) plus a 3-weekly Cambodia or Laos service, likely ANA Phnom Penh or similar. That would be consistent with no Myanmar or Lao carrier flying to Tokyo, but it is unverified.
- **SQ's 4th Haneda rotation:** SQ630/639 was a December 2025 seasonal extra. The same extra could be filed again for December 2026, but I found no evidence of that. The model should use 3 daily HND rotations.
- **Simulation patterns:**
  - Night-arrival banks: VN (07:00–07:45 NRT), PR430, BI695, GA880 (08:50 NRT) and TG640/642 (06:20/07:40 NRT) all arrive early morning and turn back in the late morning, which gives long 2-3 h ground times.
  - Daytime turns: SQ HND, TG676/677, PR428/427 and MH70/71 (an evening turnaround of about 4h20m) turn in the daytime.
  - Two airframes per rotation: SQ12/11 is a through-flight to LAX, so its NRT ground time is about 1h25m, and the inbound and outbound legs use different airframes.
  - Short turns: SQ636 → SQ631 at HND (06:20 → 08:50) is a 2.5 h turn on a 777-300ER.
- **Terminals (general knowledge, not verified this session):**
  - Star carriers (SQ, TG) and VN use HND Terminal 3 / NRT Terminal 1 South. PR, BI and VN at Narita probably use T1 or T2.
  - MH (oneworld) uses NRT T2 with JAL. GA (SkyTeam) uses NRT T1 North. Confirm before assigning stands.

### Gaps
- **GA881 (NRT→DPS) departure time** was not retrieved because FlightMapper returned errors. Historically it leaves NRT in the late morning (about 11:00) and reaches DPS mid-afternoon. Treat that as low confidence.
- **VN318/319 frequency:** FlightMapper shows it daily, but the 2026 news reports say 11 weekly. The extra 4 weekly could be a second rotation I could not see. Confirm on vietnamairlines.com.
- **VN SGN–NRT:** only one rotation (VN306/307, overnight) appeared for NW26. VN has previously flown a second, daytime SGN–NRT rotation (VN300/301 or VN302/303), and FlightMapper's VN300 page returned 404. If Vietnam Airlines' Japan total is 79 weekly, more Tokyo frequency may exist. Medium risk that a rotation is missing.
- **BI695 inbound NW26 time** is inferred from the NW25/NS26 official PDF (00:35–00:50 BWN → 07:30 NRT). The NW26 PDF was not retrieved.
- **Bamboo Airways:** I found no source showing any current Tokyo service. My background knowledge, not verified this session, is that it ended Japan flights during its 2023–24 restructuring. Treat as not operating.
- **Airline-official NW26 timetables** for SQ, TG, MH and VN could not be fetched (several pages returned 403). The times rely on FlightMapper, which can trail last-minute re-times by about 5-15 min.
- **MH88/89:** FlightMapper shows it daily; BolehMiles implies the neo flies it only 4x weekly. FlightMapper shows the other days on A359/A333, so daily is most likely, but the exact aircraft by day may change.
- **PR434 December time:** FlightMapper gives 14:10 arrival; FlightAware gives 13:35 for 03DEC26. Use 13:35–14:10.
- **Myanmar National and Lao Airlines:** I found no evidence of Tokyo service, and no reliable source affirmatively rules it out. Treat as none.
