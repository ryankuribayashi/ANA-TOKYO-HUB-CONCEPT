# JAL group domestic schedule from Tokyo Haneda (HND), December 2026 (winter 2026/27)

## What are JAL's HND domestic routes, frequencies, times and aircraft in December 2026?

### Takeaway
In December 2026 JAL runs **34 domestic routes from HND**, with **195 departures and 195 arrivals on a typical weekday (Wed 16 Dec 2026)**. That averages about 191 departures a day across December, because a few frequencies don't operate on 1–5 Dec. All of them carry JL flight numbers. FlyTeam/OAG lists **no NU-numbered and no codeshare-only (non-JAL-metal) JL flights** on any HND domestic route.

### Source and method
- Primary source: FlyTeam route timetables, which carry OAG schedule data. The pages say the data is "OAG提供の2026年12月06日 04時30分時点" (OAG data as of 6 Dec 2026, 04:30). Each route uses the URL pattern `https://flyteam.jp/airline_route/{orig}_{dest}/flight_schedule`, e.g. [HND→CTS](https://flyteam.jp/airline_route/hnd_cts/flight_schedule) and [CTS→HND](https://flyteam.jp/airline_route/cts_hnd/flight_schedule). The page covers 1–31 Dec 2026, with a day pattern for each row.
- I extracted all 34 routes × 2 directions with a script. For each flight number I aggregated how many December days it runs, the time variants and the aircraft variants.
- Cross-check: I scanned FlightMapper ([example](https://info.flightmapper.net/route/JAL_JL_HND_OBO)) over about 60 candidate HND domestic airports to find which ones have JL service. JL showed up only on the routes below; Kumejima (HND–UEO) had no December flights. FlightMapper caps a page at 50 rows, so it was used only to discover routes. FlyTeam is the source for every time below.
- Operating carrier: FlyTeam labels every flight 日本航空 (JAL), so I inferred the operator from the aircraft code:
  - `E90 (J-Air)`: Embraer 190, operated by J-Air (inferred; J-Air is JAL's only E190 operator).
  - `738 (JTA)`: FlyTeam shows "737-800 (WL) (機材:NU)", i.e. Japan Transocean Air (JTA) metal, still under a JL flight number. These are high-confidence JTA.
  - Everything else (763 = 767-300ER, 738, 788, 789, 359 = A350-900) is JAL mainline.
  - No HAC, JAC or RAC flights serve HND (no ATR or Q400 found).
- Aircraft codes used below: 359 = A350-900, 788 = 787-8, 789 = 787-9, 763 = 767-300(ER), 738 = 737-800, E90 = E190.
- "Dec days" lists the December 2026 dates a flight runs when it isn't daily. "Xd" next to an aircraft means it flies that type on X of the days. Most gaps at 1–5 Dec, and the aircraft swaps around 25–31 Dec, are early-December reductions and year-end peak changes.
- Confidence: **high** for flight numbers, times and aircraft (OAG via FlyTeam, snapshot of 6 Dec 2026). The operator inference is **medium-high**. HND–NGO is **medium** (see Gaps).

### Summary table (frequencies on Wed 16 Dec 2026)

| Route | Daily RTs (16 Dec) | Avg Dec deps/day | Aircraft mix (share of Dec sectors) | Operator(s) |
|---|---|---|---|---|
| HND–FUK Fukuoka | 18 | 17.7 | 359 68%, 763 17%, 788 10%, 738 5% | JAL |
| HND–CTS Sapporo | 17 | 16.4 | 359 69%, 738 12%, 788 10%, 763 8% | JAL |
| HND–ITM Osaka Itami | 15 | 14.3 | 788 61%, 738 32%, 763 7%, 789 <1% | JAL |
| HND–OKA Okinawa | 14 | 13.7 | 359 64%, 763 24%, 738 7%, 738-JTA 5% | JAL (+JTA on JL989/980) |
| HND–KMJ Kumamoto | 8 | 7.7 | 763 75%, 738 25% | JAL |
| HND–KOJ Kagoshima | 8 | 7.9 | 763 64%, 738 36% | JAL |
| HND–HIJ Hiroshima | 7 | 6.8 | 738 86%, 763 14% | JAL |
| HND–TAK Takamatsu | 7 | 6.9 | 738 100% | JAL |
| HND–AOJ Aomori | 6 | 6.0 | 738 100% | JAL |
| HND–TKS Tokushima | 6 | 5.9 | 763 61%, 738 39% | JAL |
| HND–MYJ Matsuyama | 6 | 5.9 | 738 100% | JAL |
| HND–NGS Nagasaki | 6 | 5.9 | 738 58%, 763 42% | JAL |
| HND–OIT Oita | 6 | 5.8 | 738 89%, 763 11% | JAL |
| HND–KMI Miyazaki | 6 | 5.9 | 738 51%, E90 49% | JAL + J-Air |
| HND–OKJ Okayama | 5 | 5.0 | 738 91%, 738-JTA 9% | JAL (+JTA in late Dec) |
| HND–IZO Izumo | 5 | 4.8 | 763 97%, 738 3% | JAL |
| HND–KCZ Kochi | 5 | 4.9 | 738 100% | JAL |
| HND–OBO Obihiro | 4 | 3.9 | 738 63%, 763 37% | JAL |
| HND–AKJ Asahikawa | 4 | 3.9 | 738 77%, 763 23% | JAL |
| HND–MSJ Misawa | 4 | 4.0 | E90 50%, 738 50% | JAL + J-Air |
| HND–AXT Akita | 4 | 4.0 | E90 100% | J-Air |
| HND–KMQ Komatsu | 4 | 4.0 | 738 94%, 738-JTA 6% | JAL (+JTA in late Dec) |
| HND–UBJ Yamaguchi Ube | 4 | 3.9 | E90 89%, 738 11% | J-Air (+JAL in late Dec) |
| HND–KIX Kansai | 3 | 3.0 | 738 100% | JAL |
| HND–KUH Kushiro | 3 | 2.8 | 738 100% | JAL |
| HND–MMB Memanbetsu | 3 | 2.9 | 738 100% | JAL |
| HND–HKD Hakodate | 3 | 2.9 | 763 65%, 738 35% | JAL |
| HND–SHM Nanki-Shirahama | 3 | 3.0 | 738 74%, E90 26% | JAL + J-Air |
| HND–KKJ Kitakyushu | 3 | 3.0 | 738 100% | JAL |
| HND–GAJ Yamagata | 2 | 2.0 | E90 100% | J-Air |
| HND–NGO Chubu | 2 | 1.9 | 738 100% | JAL (see Gaps) |
| HND–ISG Ishigaki | 2 | 2.0 | 738-JTA 77%, 763 23% | JTA (JAL 763 in late Dec) |
| HND–ASJ Amami Oshima | 1 | 1.0 | 738 100% | JAL |
| HND–MMY Miyako | 1 | 1.0 | 738-JTA 77%, 763 23% | JTA (JAL 763 in late Dec) |
| **Total (34 routes)** | **195 RTs (195 dep + 195 arr)** | **~190.7** | | |

### Cited Findings: per-route timetables (all JST; source: FlyTeam/OAG route pages, `https://flyteam.jp/airline_route/hnd_xxx/flight_schedule` and `.../xxx_hnd/flight_schedule`)

#### HND–CTS (17 RT) — [out](https://flyteam.jp/airline_route/hnd_cts/flight_schedule) / [in](https://flyteam.jp/airline_route/cts_hnd/flight_schedule)
HND → CTS:
- JL501 06:25→08:00 — 763 — daily
- JL503 07:30→09:00 — 788 23d / 763 3d / 359 1d — Dec 5-31
- JL505 08:00→09:35 — 359 (788 1d) — daily
- JL507 08:55→10:35 — 359 (788 1d) — daily
- JL509 10:05→11:40 (10:00→11:35 from 18 Dec) — 738 — daily
- JL511 10:25→12:00 — 359 (763 1d) — Dec 4-31
- JL513 11:30→13:10 — 359 — daily
- JL515 12:35→14:10 — 788 25d / 763 3d — Dec 1,5-31
- JL517 13:15→14:50 — 359 (788 1d) — daily
- JL519 14:35→16:10 — 359 — daily
- JL521 15:30→17:05 — 359 — daily
- JL523 16:40→18:20 — 359 (763 1d) — daily
- JL525 17:30→19:10 — 359 (763/788 1d each) — Dec 6-31
- JL527 18:35→20:10 — 359 (788 1d) — Dec 1-3,5-31
- JL529 19:55→21:30 — 359 — daily
- JL599 20:30→22:10 — 738 — Dec 1-2,4-31
- JL531 20:40→22:15 — 359 (763 1d) — Dec 1,4-31

CTS → HND:
- JL590 07:35→09:20 (07:40→09:25 7d) — 738 — daily
- JL500 07:40→09:25 (07:45→09:30 7d) — 359 (763 1d) — daily
- JL502 08:50→10:30 — 359 — Dec 2-31
- JL504 09:55→11:40 — 788 23d / 763 3d / 359 1d — Dec 5-31
- JL506 10:35→12:20 — 359 (788 1d) — daily
- JL508 11:40→13:25 — 359 (788 1d) — daily
- JL510 12:55→14:40 — 359 (763 1d) — daily
- JL512 14:05→15:50 — 359 — Dec 1-2,4-31
- JL514 15:10→16:55 — 788 25d / 763 3d — Dec 2,5-31
- JL516 15:45→17:35 — 359 (788 1d) — Dec 1-2,5-31
- JL518 17:10→19:00 — 359 — daily
- JL520 17:35→19:20 (17:30→19:15 7d) — 738 — daily
- JL522 18:00→19:45 — 359 — Dec 1,3-31
- JL524 19:30→21:15 — 359 (763 1d) — daily
- JL526 20:10→21:55 — 359 (763/788 1d each) — Dec 6-31
- JL528 20:55→22:40 — 763 — daily
- JL530 21:15→23:00 — 359 (788 1d) — Dec 1-3,6-31

#### HND–ITM (15 RT)
HND → ITM:
- JL101 06:30→07:40 — 788 — daily
- JL103 07:35→08:45 — 763 — Dec 2,4-31
- JL107 08:30→09:40 — 738 (763 1d) — Dec 6-31
- JL111 09:30→10:40 — 788 — daily
- JL113 10:30→11:40 — 788 — daily
- JL115 11:35→12:45 — 738 — daily
- JL117 12:35→13:45 — 738 — Dec 6-31
- JL119 13:30→14:40 — 788 — daily
- JL121 14:30→15:40 — 788 — Dec 2-31
- JL125 15:00→16:10 — 788 — daily
- JL127 16:25→17:35 — 738 — Dec 2-4,6-31
- JL131 17:30→18:40 — 738 (789 1d) — daily
- JL133 18:05→19:15 — 788 — Dec 4-31
- JL137 18:30→19:45 — 788 — Dec 5-31
- JL139 19:00→20:25 — 788 — daily

ITM → HND:
- JL102 07:05→08:10 — 788 — daily
- JL104 07:30→08:40 — 788 — daily
- JL106 08:30→09:35 — 788 — daily
- JL110 09:40→10:45 — 763 — Dec 2,4-31
- JL112 10:30→11:40 — 738 (763 1d) — Dec 2-3,6-31
- JL114 11:25→12:35 — 788 — daily
- JL116 12:30→13:40 — 788 — daily
- JL118 13:25→14:35 — 738 — daily
- JL120 14:30→15:35 — 738 — Dec 1-3,6-31
- JL124 15:30→16:40 — 788 — Dec 6-31
- JL126 16:25→17:35 — 788 — daily
- JL128 17:00→18:10 — 788 — daily
- JL130 18:35→19:45 — 738 — Dec 2-4,6-31
- JL134 19:30→20:40 (19:25→20:35 14d) — 738 (789 1d) — daily
- JL138 20:10→21:20 — 788 — Dec 4-31

#### HND–KIX (3 RT)
HND → KIX: JL221 07:05→08:30 738 daily; JL225 12:30→14:00 738 Dec 1-3,5-31; JL229 20:55→22:20 738 daily
KIX → HND: JL220 06:50→07:55 738 daily; JL224 14:45→15:55 738 daily; JL228 21:10→22:20 738 daily

#### HND–NGO (2 RT)
HND → NGO: JL201 08:05→09:05 738 daily; JL209 20:20→21:25 738 Dec 4-31
NGO → HND: JL202 07:25→08:25 738 daily; JL208 21:10→22:10 738 daily

#### HND–OBO (4 RT)
HND → OBO: JL573 07:45→09:15 763 22d/738 7d Dec 1-2,4,6-31; JL575 10:50→12:25 738 daily; JL577 13:50→15:25 738 Dec 1-3,5-31; JL579 17:15→18:55 763 22d/738 9d daily
OBO → HND: JL570 10:00→11:50 763 22d/738 7d Dec 1-2,4,6-31; JL572 13:05→14:55 738 daily; JL574 16:10→18:00 738 Dec 5-31; JL576 19:40→21:25 763 22d/738 9d daily

#### HND–KUH (3 RT)
HND → KUH: JL541 08:00→09:35 738 daily; JL543 12:45→14:20 738 daily; JL545 16:55→18:35 738 Dec 6-31
KUH → HND: JL540 10:15→12:05 738 Dec 3-31; JL542 15:00→16:55 738 daily; JL544 19:35→21:25 738 daily

#### HND–MMB (3 RT)
HND → MMB: JL565 07:05→08:45 738 daily; JL567 12:15→13:55 738 Dec 3-31; JL569 17:30→19:20 738 daily
MMB → HND: JL562 09:30→11:30 (09:25→11:25 7d) 738 daily; JL564 14:35→16:35 738 Dec 3-31; JL566 20:00→21:55 738 daily

#### HND–AKJ (4 RT)
HND → AKJ: JL551 07:35→09:15 738 daily; JL553 11:00→12:40 763 27d/738 2d Dec 3-31; JL555 14:15→15:55 738 (763 1d) daily; JL557 17:15→19:00 738 daily
AKJ → HND: JL552 10:00→11:55 738 daily; JL554 13:20→15:10 763 27d/738 2d Dec 3-31; JL556 16:50→18:45 (16:40→18:35 7d) 738 (763 1d) daily; JL558 19:45→21:40 738 daily

#### HND–HKD (3 RT)
HND → HKD: JL585 07:25→08:45 763 daily; JL587 12:45→14:10 738 daily; JL589 17:05→18:30 763 Dec 5-31
HKD → HND: JL584 09:30→11:00 763 daily; JL586 14:50→16:25 738 daily; JL588 19:20→20:50 763 Dec 5-31

#### HND–AOJ (6 RT, all 738, all daily)
HND → AOJ: JL141 07:30→08:50; JL143 09:15→10:35; JL145 13:00→14:25; JL147 16:00→17:20; JL149 18:45→20:10; JL151 19:45→21:05
AOJ → HND: JL140 07:35→09:00; JL142 09:25→10:50; JL144 11:15→12:40; JL146 15:05→16:30; JL148 18:05→19:30; JL150 20:45→22:10

#### HND–MSJ (4 RT)
HND → MSJ: JL153 07:50→09:10 738 daily; JL155 10:45→12:05 E90 (J-Air) daily; JL157 14:45→16:05 E90 (J-Air) daily; JL159 17:40→19:05 738 Dec 2-31
MSJ → HND: JL152 09:50→11:15 738 daily; JL154 12:40→14:05 E90 (J-Air) daily; JL156 16:40→18:05 E90 (J-Air) daily; JL158 19:45→21:10 738 daily

#### HND–AXT (4 RT, all E90 J-Air)
HND → AXT: JL161 07:00→08:05 daily; JL163 10:15→11:25 daily; JL165 15:20→16:25 daily; JL167 19:20→20:30 daily
AXT → HND: JL162 08:40→09:55 daily; JL164 12:00→13:15 Dec 1-2,4-31; JL166 17:20→18:35 (17:15→18:30 7d) daily; JL168 21:05→22:15 daily

#### HND–GAJ (2 RT, E90 J-Air, daily)
HND → GAJ: JL175 07:35→08:30; JL179 17:30→18:30
GAJ → HND: JL174 10:00→11:10; JL178 19:10→20:15 (19:15→20:20 14d)

#### HND–KMQ (4 RT, daily)
HND → KMQ: JL183 07:00→08:05 738; JL185 09:20→10:25 738; JL187 13:30→14:40 738; JL189 17:55→19:00 738 24d / 738-JTA 7d
KMQ → HND: JL184 08:45→09:50 738; JL186 11:05→12:10 738; JL188 15:20→16:25 738; JL190 19:55→20:55 (19:45→20:55 7d) 738 24d / 738-JTA 7d

#### HND–SHM (3 RT, daily)
HND → SHM: JL213 07:45→09:00 738; JL215 11:45→13:00 E90 (J-Air) 24d / 738 7d; JL219 16:15→17:30 738
SHM → HND: JL212 09:35→10:40 738; JL214 13:35→14:40 E90 (J-Air) 24d / 738 7d; JL218 18:20→19:30 738

#### HND–OKJ (5 RT)
HND → OKJ: JL231 08:20→09:45 738 daily; JL233 10:35→11:55 738 24d / 738-JTA 7d daily; JL237 14:35→15:55 738 daily; JL239 17:00→18:20 738 daily; JL241 19:55→21:15 738 daily
OKJ → HND: JL232 07:15→08:25 738 24d / 738-JTA 7d daily; JL234 10:35→11:45 738 Dec 3-31; JL236 12:40→13:50 738 24d / 738-JTA 7d daily; JL240 17:15→18:30 738 24d / 738-JTA 7d daily; JL242 19:00→20:10 738 daily

#### HND–IZO (5 RT)
HND → IZO: JL277 07:05→08:35 763 daily; JL279 09:50→11:15 763 Dec 6-31; JL283 14:30→15:55 763 daily; JL285 16:30→18:05 763 25d/738 4d Dec 3-31; JL287 18:10→19:40 763 daily
IZO → HND: JL276 07:40→09:00 763 daily; JL278 09:25→10:40 763 daily; JL280 12:05→13:20 763 daily; JL284 16:45→18:05 763 daily; JL286 19:05→20:20 763 25d/738 4d Dec 3-31

#### HND–HIJ (7 RT)
HND → HIJ: JL253 06:45→08:10 738 daily; JL255 08:50→10:20 738 daily; JL257 10:05→11:30 763 Dec 6-31; JL259 11:30→13:00 738 daily; JL263 14:05→15:35 738 daily; JL265 17:55→19:30 738 (763 2d) Dec 1-3,5-31; JL267 19:55→21:25 738 daily
HIJ → HND: JL252 07:35→08:55 738 daily; JL254 08:55→10:10 738 daily; JL256 12:20→13:40 763 daily; JL258 13:40→14:55 738 Dec 2-31; JL262 16:20→17:40 738 daily; JL264 17:55→19:15 738 daily; JL266 20:20→21:40 738 (763 2d) daily

#### HND–UBJ (4 RT)
HND → UBJ: JL291 07:35→09:20 E90 24d/738 7d daily; JL293 12:25→14:15 E90 daily; JL295 16:35→18:20 E90 20d/738 7d Dec 5-31; JL297 19:05→20:55 E90 daily
UBJ → HND: JL290 07:40→09:10 E90 daily; JL292 10:00→11:25 E90 24d/738 7d daily; JL294 14:55→16:20 E90 daily; JL296 19:15→20:40 E90 24d/738 7d daily

#### HND–TKS (6 RT)
HND → TKS: JL453 06:55→08:10 763 27d/738 2d Dec 3-31; JL455 10:15→11:35 738 daily; JL459 12:40→14:00 763 22d/738 7d Dec 1-3,6-31; JL461 15:35→16:55 738 daily; JL463 18:20→19:40 763 daily; JL465 19:35→20:55 763 daily
TKS → HND: JL452 07:45→08:55 763 daily; JL454 08:55→10:05 763 27d/738 2d Dec 3-31; JL456 12:20→13:30 738 daily; JL460 14:55→16:10 763 21d/738 7d Dec 1-2,6-31; JL462 17:45→19:00 738 daily; JL464 20:30→21:40 763 daily

#### HND–TAK (7 RT, all 738)
HND → TAK: JL475 07:40→09:05; JL477 09:35→11:00; JL479 11:30→12:55; JL481 13:15→14:40; JL483 14:45→16:10; JL485 18:40→20:05 (Dec 5-31); JL487 20:15→21:40 — others daily
TAK → HND: JL474 07:05→08:20; JL476 09:45→10:55; JL478 11:40→12:55; JL480 13:35→14:50; JL482 15:25→16:40; JL484 16:50→18:05; JL486 20:45→21:55 (Dec 5-31) — others daily

#### HND–KCZ (5 RT, all 738)
HND → KCZ: JL491 07:30→08:55 (Dec 3-31); JL493 09:15→10:45; JL495 13:35→15:00; JL497 16:35→18:05; JL499 18:55→20:25 — others daily
KCZ → HND: JL490 07:05→08:20; JL492 09:45→11:00 (Dec 3-31); JL494 11:25→12:40; JL496 15:50→17:10; JL498 19:15→20:30 — others daily

#### HND–MYJ (6 RT, all 738)
HND → MYJ: JL431 07:30→09:05; JL433 09:50→11:25; JL435 12:00→13:35 (Dec 5-31); JL437 15:05→16:40; JL439 16:10→17:45; JL443 19:40→21:15 — others daily
MYJ → HND: JL430 07:30→08:50; JL432 09:40→11:00; JL434 12:05→13:25; JL436 14:15→15:40; JL438 17:35→19:00; JL440 18:35→19:55 — all daily

#### HND–FUK (18 RT)
HND → FUK:
- JL303 06:20→08:25 — 359 — daily
- JL305 07:05→09:00 — 359 (763/788 1d each) — daily
- JL307 08:00→10:05 — 359 — daily
- JL309 09:00→11:00 — 738 — daily
- JL311 09:10→11:10 — 788 — daily
- JL313 10:00→12:05 — 359 — daily
- JL315 11:05→13:10 — 359 (763 1d) — daily
- JL317 11:55→13:55 — 763 — Dec 2,4-31
- JL319 13:00→15:00 — 359 (763 1d) — daily
- JL321 13:45→15:45 — 359 — daily
- JL323 15:05→17:05 — 763 (359 2d) — daily
- JL325 15:50→17:55 — 359 — daily
- JL327 16:55→19:05 — 359 — Dec 6-31
- JL387 17:40→19:45 — 763 — Dec 1-2,5-31
- JL329 18:05→20:10 — 788 23d / 359 4d / 763 3d — Dec 1-3,5-31
- JL331 18:40→20:40 — 359 (763 1d) — daily
- JL333 18:55→21:00 — 359 — daily
- JL335 19:20→21:30 — 359 — daily

FUK → HND:
- JL300 07:00→08:30 — 359 — daily
- JL302 07:25→09:00 — 359 — daily
- JL304 08:20→09:50 — 359 (763 1d) — daily
- JL306 09:20→10:55 — 359 — daily
- JL308 10:05→11:40 — 359 (763/788 1d each) — daily
- JL310 11:00→12:40 — 359 — Dec 6-31
- JL312 12:00→13:40 — 788 — daily
- JL314 13:00→14:40 — 359 — daily
- JL316 14:05→15:40 — 359 (763 1d) — daily
- JL318 14:50→16:25 — 763 — Dec 2,4-31
- JL320 15:55→17:35 — 359 (763 1d) — daily
- JL322 16:45→18:20 — 359 — daily
- JL324 17:20→19:00 — 738 — Dec 4-31
- JL326 18:00→19:35 — 763 24d / 359 2d — Dec 6-31
- JL328 18:55→20:30 — 359 — Dec 3-31
- JL330 20:10→21:45 — 359 — daily
- JL388 20:45→22:15 — 763 — Dec 1-2,5-31
- JL332 21:15→22:45 — 788 23d / 359 4d / 763 3d — Dec 1-3,5-31

#### HND–KKJ (3 RT, 738)
HND → KKJ: JL373 07:50→09:40 (Dec 2-31); JL375 14:00→15:45 daily; JL377 18:35→20:25 daily
KKJ → HND: JL374 10:30→11:55 (Dec 3-31); JL376 16:25→17:55 daily; JL378 21:00→22:25 daily

#### HND–NGS (6 RT)
HND → NGS: JL605 07:15→09:10 763 21d/738 8d Dec 2-3,5-31; JL607 09:35→11:35 738 daily; JL609 12:25→14:25 738 27d/763 2d Dec 2-3,5-31; JL611 14:15→16:20 763 (738 1d) daily; JL613 17:45→19:55 763 22d/738 9d daily; JL615 19:15→21:20 738 (763 1d) daily
NGS → HND: JL606 07:20→09:00 738 (763 1d) daily; JL608 09:50→11:20 763 21d/738 8d Dec 2-3,5-31; JL610 12:15→13:50 738 daily; JL612 15:10→16:45 738 27d/763 2d Dec 2-3,5-31; JL614 17:10→18:45 763 (738 1d) daily; JL616 20:40→22:10 763 21d/738 9d Dec 1-3,5-31

#### HND–KMJ (8 RT)
HND → KMJ: JL623 06:30→08:25 738 daily; JL625 08:05→10:00 763 daily; JL627 10:00→11:55 763 daily; JL629 11:20→13:15 738 (763 2d) daily; JL631 12:55→14:45 763 daily; JL633 15:05→16:55 763 Dec 6-31; JL637 17:35→19:30 763 (738 1d) Dec 1-2,6-31; JL639 18:55→20:50 763 Dec 1-3,5-31
KMJ → HND: JL622 07:35→09:10 763 Dec 2-31; JL624 09:05→10:35 738 Dec 2-31; JL626 10:40→12:10 763 Dec 3-31; JL628 12:40→14:10 763 daily; JL630 13:55→15:25 738 (763 2d) daily; JL632 15:45→17:20 763 daily; JL634 17:35→19:10 763 daily; JL638 20:25→21:55 763 (738 1d) Dec 1-2,6-31

#### HND–OIT (6 RT)
HND → OIT: JL661 08:05→09:50 738 daily; JL663 09:40→11:25 738 daily; JL665 12:05→13:50 763 20d/738 10d Dec 2-31; JL667 14:05→15:50 738 Dec 4-31; JL669 16:50→18:35 738 Dec 4-31; JL671 19:55→21:40 738 daily
OIT → HND: JL662 07:45→09:10 738 daily; JL664 10:40→12:00 738 daily; JL668 12:05→13:25 738 daily; JL670 14:30→15:55 763 20d/738 9d Dec 2-3,5-31; JL672 16:45→18:15 738 daily; JL674 19:20→20:40 738 daily

#### HND–KMI (6 RT)
HND → KMI: JL687 08:15→10:10 738 daily; JL689 09:45→11:35 E90 (J-Air) daily; JL691 11:40→13:35 738 daily; JL693 14:30→16:20 E90 (J-Air) Dec 2-31; JL695 17:05→18:55 738 daily; JL697 18:40→20:30 E90 (J-Air) Dec 4-31
KMI → HND: JL688 07:45→09:15 E90 daily; JL690 10:50→12:20 738 daily; JL692 12:50→14:20 E90 daily; JL694 14:15→15:45 738 daily; JL696 16:55→18:30 E90 daily; JL698 20:00→21:30 738 daily

#### HND–KOJ (8 RT)
HND → KOJ: JL641 06:25→08:20 738 (763 2d) daily; JL643 08:05→10:00 763 daily; JL645 10:05→12:00 763 daily; JL647 11:45→13:45 763 daily; JL649 14:25→16:20 763 Dec 2-3,5-31; JL651 16:25→18:20 738 27d/763 4d daily; JL653 18:25→20:25 738 daily; JL655 19:30→21:30 763 (738 1d) daily
KOJ → HND: JL640 07:45→09:20 763 (738 1d) Dec 2-31; JL642 09:05→10:35 738 (763 2d) daily; JL644 11:00→12:35 763 daily; JL646 12:50→14:20 763 Dec 1-3,5-31; JL648 14:30→16:05 763 daily; JL650 17:10→18:50 763 daily; JL652 19:10→20:40 738 27d/763 4d daily; JL654 21:00→22:35 738 daily

#### HND–ASJ (1 RT)
HND → ASJ: JL659 11:15→13:45 738 Dec 1-3,5-31
ASJ → HND: JL658 14:30→16:20 738 Dec 1-3,5-31

#### HND–OKA (14 RT)
HND → OKA:
- JL901 06:20→09:20 — 359 — daily
- JL903 07:20→10:20 — 359 — daily
- JL905 08:00→11:05 — 359 — Dec 2-31
- JL907 08:20→11:20 — 359 — daily
- JL909 09:40→12:40 — 359 — Dec 2-31
- JL913 10:30→13:30 — 763 — Dec 2-3,5-31
- JL987 11:30→14:25 — 763 — daily
- JL915 11:50→14:50 — 359 — Dec 1-2,5-31
- JL917 14:05→17:00 — 359 — Dec 2-31
- JL919 15:00→17:55 — 359 — daily
- JL921 15:55→18:50 — 359 — daily
- JL923 17:15→20:10 — 738 (763 2d) — Dec 1,3-31
- JL989 19:20→22:10 — 738-JTA 23d / 763 8d — daily
- JL925 20:00→22:50 — 763 — daily

OKA → HND:
- JL900 07:30→09:40 — 763 — daily
- JL980 07:50→10:00 — 738-JTA 24d / 763 7d — daily
- JL902 10:25→12:35 — 359 — daily
- JL904 11:25→13:35 — 359 — daily
- JL906 11:40→13:55 (11:35→13:50 7d) — 359 — daily
- JL908 12:20→14:30 — 359 — Dec 1-3,5-31
- JL910 13:40→15:55 — 359 — Dec 2,4-31
- JL912 14:20→16:35 — 763 — daily
- JL988 15:10→17:25 — 763 — Dec 1-3,5-31
- JL914 15:45→18:00 — 359 — daily
- JL916 18:10→20:20 (18:05→20:15 14d) — 359 — daily
- JL918 18:55→21:05 — 359 — daily
- JL920 19:50→22:00 — 359 — daily
- JL922 20:55→23:05 — 738 (763 2d) — daily

#### HND–ISG (2 RT, daily; JTA 738 24d / JAL 763 7d)
HND → ISG: JL971 06:25→10:05; JL973 14:35→18:15
ISG → HND: JL972 10:45→13:20; JL974 19:25→22:00

#### HND–MMY (1 RT, daily; JTA 738 24d / JAL 763 7d)
HND → MMY: JL933 10:45→14:15
MMY → HND: JL934 14:55→17:25

### Codeshare only (non-JAL-group metal)
- None found on HND domestic routes. On every HND route page, FlyTeam's codeshare rows for other carriers (Skymark BC, AIR DO HD, StarFlyer 7G, Solaseed 6J, ANA NH) list partner codes but no JL/NU numbers. FDA does not serve HND. — [FlyTeam HND–CTS](https://flyteam.jp/airline_route/hnd_cts/flight_schedule), [HND–KKJ](https://flyteam.jp/airline_route/hnd_kkj/flight_schedule)

### Inferences
- J-Air E190 covers all of AXT and GAJ, nearly all of UBJ, about half of KMI and MSJ, and the midday rotation at SHM. Over Christmas and New Year (about 25–31 Dec), JAL upgauges several E90 and 738 sectors to 738 or 763.
- JTA (738 under JL numbers) flies HND–ISG, HND–MMY and JL989/JL980 on HND–OKA. JTA metal also appears on a few HND–OKJ and HND–KMQ rotations, roughly on 7 days (likely 25–31 Dec). JAL 763 replaces JTA on ISG/MMY for about 7 days of the year-end peak.
- The heaviest routes for the hub concept are FUK 18, CTS 17, ITM 15 and OKA 14. Together they are 64 of the 195 daily departures (about 33%). These four routes are A350-900/787-dominated.

### Gaps
- **HND–NGO (JL201/202/208/209):** OAG lists these flights via FlyTeam, but they are unusual. They are likely domestic segments that feed or position for international connections at Chubu, and may not be sold as ordinary point-to-point domestic flights. Confidence is medium; check jal.co.jp if this matters.
- **Operating carrier is not shown by FlyTeam.** J-Air (E190) and JTA (the "機材:NU" marker) are inferred from aircraft codes. No HAC, JAC or RAC flights serve HND in this data.
- **No NU-numbered flights were found from HND;** JTA flies only under JL numbers here. HND–UEO (Kumejima, JTA) has no December service; it is summer-seasonal.
- The data is an OAG snapshot from 6 Dec 2026, so late schedule changes may not be reflected. I did not cross-check against JAL's own timetable PDF on jal.co.jp.
- One-day aircraft swaps (e.g. "789 1d") come from individual OAG date entries and may be one-off substitutions.
