// Live flights on the destinations globe: the terminal map's timetable flown around the world.
// Time bar (LIVE · time-of-day slider · speed · play · All/ANA/JAL · flight numbers · route lines · board),
// a flight search, a flight card (where it is, how far to go, altitude/speed, terminal-map link) and
// deep links (?flight=NH%2010&at=<ms>) shared with the terminal map.
import { buildWeek, terminalFor, BOARD_BEFORE } from './live-flights.js?v=1';
import { routePoint } from './globe.js?v=12';
import * as THREE from 'three';

const COLORS = { ANA: '#6FB2FF', JAL: '#FF5A6A' };
const pad = n => String(n).padStart(2, '0');
const hhmm = m => { m = ((Math.floor(m) % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
const durTxt = m => { m = Math.max(0, Math.round(m)); const h = Math.floor(m / 60); return h ? `${h}h ${pad(m % 60)}m` : `${m} min`; };
const city = c => (AIRPORTS[c] && AIRPORTS[c].city) || c;
const tzOf = c => (typeof TZ !== 'undefined' && TZ[c] != null ? TZ[c] : c === 'NRT' || c === 'KIX' || (AIRPORTS[c] && AIRPORTS[c].country === 'Japan') ? 9 : 9);
const localOf = (jst, c) => jst + (tzOf(c) - 9) * 60;
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
// JST minute-of-week for an epoch time (1 Jan 1970 was a Thursday)
const weekMin = ms => { const M = ms / 60000 + 540, day = Math.floor(M / 1440); return ((day + 4) % 7) * 1440 + (M - day * 1440); };

export function initLive(globe, stage, cfg) {
  const net = buildWeek();
  // an airline's own site (cfg.carrier) shows only that airline's aircraft, with no switch to the other one
  const only = cfg && cfg.carrier;
  const S = { live: true, ms: Date.now(), speed: 60, playing: false, filter: only || 'all', labels: false, routes: false, sel: null, following: false };
  const $ = id => document.getElementById(id);

  // ── UI ────────────────────────────────────────────────────────────────────
  const title = stage.querySelector('.gl-title');
  title.insertAdjacentHTML('beforeend', `<div class="gl-search"><input id="glSearch" type="search" placeholder="Search a flight or city · e.g. ${only === 'JAL' ? 'JL 5' : only === 'ANA' ? 'NH 10' : 'NH 10, JL 5'}, Paris" autocomplete="off" aria-label="Search flights"><div class="gl-search-list gl-glass" id="glSearchList"></div></div>`);
  stage.insertAdjacentHTML('beforeend', `
    <div class="gl-timebar gl-glass" id="glTimebar">
      <div class="gl-clock"><b id="glClock">--:--</b><small id="glDay">JST</small><span class="gl-mode"><i id="glLiveDot"></i><span id="glMode">Live · Tokyo time</span></span></div>
      <button class="gl-tb on" id="glLive">● LIVE</button>
      <input type="range" id="glSlider" min="0" max="1439" step="1" aria-label="Time of day (JST)">
      <select id="glSpeed" aria-label="Playback speed"><option value="1">1×</option><option value="10">10×</option><option value="60" selected>60×</option><option value="240">240×</option><option value="900">900×</option></select>
      <button class="gl-tb" id="glPlay">▶ Play</button>
      ${only ? '' : '<span class="gl-seg"><button class="gl-tb on" data-fl="all">All</button><button class="gl-tb" data-fl="ANA">ANA</button><button class="gl-tb" data-fl="JAL">JAL</button></span>'}
      <button class="gl-tb" id="glLabels">Flight numbers</button>
      <button class="gl-tb" id="glRoutes">Route lines</button>
      <button class="gl-tb" id="glBoardBtn">Board</button>
      <span class="gl-count" id="glCount"></span>
    </div>
    <div class="gl-fcard gl-glass" id="glCard"><button class="gl-fcard-x" aria-label="Close">×</button><div id="glCardBody"></div></div>
    <div class="gl-board gl-glass" id="glBoard"><button class="gl-fcard-x" id="glBoardX" aria-label="Close">×</button>
      <div class="gl-board-head"><b>Tokyo NRT</b><span class="gl-seg"><button class="gl-tb on" data-bd="dep">Departures</button><button class="gl-tb" data-bd="arr">Arrivals</button></span></div>
      <div id="glBoardBody"></div></div>`);
  stage.classList.add('gl-has-live');

  // ── time ──────────────────────────────────────────────────────────────────
  const T = () => weekMin(S.ms);
  const dayStart = () => { const d = new Date(S.ms + 9 * 3600000); d.setUTCHours(0, 0, 0, 0); return d.getTime() - 9 * 3600000; };
  function setLive() { S.live = true; S.playing = false; S.ms = Date.now(); $('glPlay').textContent = '▶ Play'; refresh(true); }
  $('glLive').addEventListener('click', setLive);
  $('glPlay').addEventListener('click', () => { S.playing = !S.playing; if (S.playing) S.live = false; $('glPlay').textContent = S.playing ? '❚❚ Pause' : '▶ Play'; refresh(true); });
  $('glSpeed').addEventListener('change', e => { S.speed = +e.target.value; });
  let sliding = false;
  $('glSlider').addEventListener('input', e => { sliding = true; S.live = false; S.ms = dayStart() + +e.target.value * 60000; refresh(true); });
  $('glSlider').addEventListener('change', () => { sliding = false; });
  stage.querySelectorAll('[data-fl]').forEach(b => b.addEventListener('click', () => { S.filter = b.dataset.fl; stage.querySelectorAll('[data-fl]').forEach(x => x.classList.toggle('on', x === b)); refresh(true); }));
  $('glLabels').addEventListener('click', e => { S.labels = !S.labels; e.currentTarget.classList.toggle('on', S.labels); globe.setFlightLabels(S.labels); });
  $('glRoutes').addEventListener('click', e => { S.routes = !S.routes; e.currentTarget.classList.toggle('on', S.routes); if (!S.routes) globe.setRouteLines([]); refresh(true); });
  const shown = l => S.filter === 'all' || l.carrier === S.filter;

  // ── what's flying ─────────────────────────────────────────────────────────
  let active = [], lastScan = 0, lastUI = 0;
  const o = {};
  function frame(dt) {
    if (S.live) S.ms = Date.now(); else if (S.playing) S.ms += dt * 1000 * S.speed;
    const now = performance.now(), t = T();
    if (now - lastScan > (S.playing ? 120 : 400)) { lastScan = now; active = net.at(t); }
    const list = [], ground = {};
    for (const a of active) {
      const l = a.leg; if (!shown(l) && l.id !== S.sel) continue;
      const p = net.phaseOf(l, t); if (!p) continue;
      const sel = l.id === S.sel;
      if (p.phase === 'air') {
        routePoint(AIRPORTS[l.from], AIRPORTS[l.to], p.f, o);
        list.push({ id: l.id, pos: o.pos, fwd: o.fwd, color: COLORS[l.carrier], label: l.no, sel });
      } else if (AIRPORTS[p.at] && (p.at === 'NRT' || p.at === 'KIX' || sel)) (ground[p.at] = ground[p.at] || []).push({ l, p, sel });
    }
    // aircraft on the ground at the hubs: parked in a small ring round the airport, nose in
    const camD = globe._cam.position.length();
    Object.entries(ground).forEach(([code, g]) => {
      if (camD > 1.7 && !g.some(x => x.sel)) return;
      const c = AIRPORTS[code], up = new THREE.Vector3(); const base = routePoint(c, c, 0, {}).pos.normalize(); up.copy(base);
      const east = new THREE.Vector3(0, 1, 0).cross(up).normalize(), north = up.clone().cross(east);
      g.sort((a, b) => a.l.id - b.l.id).forEach((x, i) => {
        const ring = 0.0045 + Math.floor(i / 28) * 0.0022, ang = (i % 28) / 28 * Math.PI * 2 + Math.floor(i / 28) * 0.11;
        const pos = base.clone().multiplyScalar(1.0012).add(east.clone().multiplyScalar(Math.cos(ang) * ring)).add(north.clone().multiplyScalar(Math.sin(ang) * ring));
        const fwd = base.clone().multiplyScalar(1.0012).sub(pos).normalize();
        list.push({ id: x.l.id, pos, fwd, color: COLORS[x.l.carrier], label: x.l.no, sel: x.sel, dim: !x.sel });
      });
    });
    globe.setFlights(list);
    if (now - lastUI > 250) { lastUI = now; ui(t, list); }
  }
  function refresh() { lastScan = 0; lastUI = 0; }

  let lastRoutes = 0, lastTrack = 0;
  function ui(t, list) {
    const m = ((t % 1440) + 1440) % 1440;
    $('glClock').textContent = hhmm(m); $('glDay').textContent = 'JST ' + DAYS[Math.floor(t / 1440) % 7];
    if (!sliding) $('glSlider').value = Math.floor(m);
    $('glLive').classList.toggle('on', S.live); $('glLiveDot').classList.toggle('off', !S.live);
    $('glMode').textContent = S.live ? 'Live · Tokyo time' : S.playing ? `Replay · ${S.speed}×` : 'Paused · timetable time';
    let ana = 0, jal = 0, tok = 0;
    for (const a of active) { const l = a.leg; if (!shown(l)) continue; const p = net.phaseOf(l, t); if (!p) continue;
      if (p.phase === 'air') l.carrier === 'JAL' ? jal++ : ana++; else if (p.at === 'NRT') tok++; }
    $('glCount').innerHTML = only ? `<b>${only === 'JAL' ? jal : ana}</b> ${only} flights in the air · <b>${tok}</b> at Tokyo gates` : `<b>${ana}</b> ANA · <b>${jal}</b> JAL in the air · <b>${tok}</b> at Tokyo gates`;
    const now = performance.now();
    if (S.routes && now - lastRoutes > 1000) {
      lastRoutes = now; const seen = new Map();
      for (const a of active) { const l = a.leg; if (!shown(l)) continue; const p = net.phaseOf(l, t); if (!p || p.phase !== 'air') continue;
        const k = [l.from, l.to].sort().join('-'); if (!seen.has(k)) seen.set(k, [k, AIRPORTS[l.from], AIRPORTS[l.to]]); }
      globe.setRouteLines([...seen.values()]);
    }
    if (S.sel != null) { renderCard(t); if (now - lastTrack > 1500) { lastTrack = now; drawTrack(t); } }
    if (boardOn) renderBoard(t);
  }

  // ── selection, card, follow ───────────────────────────────────────────────
  const legOf = id => net.legs[id];
  function statusOf(l, t) {
    const p = net.phaseOf(l, t), r = net.relDep(l, t), fromT = l.from === 'NRT' ? ' ' + terminalFor(l.carrier, l.to) : '', toT = l.to === 'NRT' ? ' ' + terminalFor(l.carrier, l.from) : '';
    if (!p) return r > 0 ? { k: 'sched', txt: `Scheduled · departs ${city(l.from)} in ${durTxt(r)}` } : { k: 'done', txt: `Arrived ${city(l.to)} ${durTxt(-r - l.dur)} ago` };
    if (p.phase === 'board') return { k: 'board', txt: `Boarding at ${city(l.from)}${fromT} · departs in ${durTxt(p.mins)}`, short: p.mins < 10 ? 'Final call' : 'Boarding' };
    if (p.phase === 'taxiout') return { k: 'taxi', txt: `Taxiing to the runway at ${city(l.from)}`, short: 'Taxiing' };
    if (p.phase === 'air') return { k: 'air', txt: `In the air · lands at ${city(l.to)} in ${durTxt(p.mins)}`, short: 'In the air', f: p.f };
    if (p.phase === 'taxiin') return { k: 'taxi', txt: `Landed at ${city(l.to)} · taxiing to${toT || ' the gate'}`, short: 'Landed' };
    return { k: 'parked', txt: `Parked at the gate · ${city(l.to)}${toT} · arrived ${durTxt(p.mins)} ago`, short: 'At gate' };
  }
  function renderCard(t) {
    const l = legOf(S.sel); if (!l) return;
    const st = statusOf(l, t), r = net.relDep(l, t), depJ = t + r, arrJ = depJ + l.dur;
    const air = st.k === 'air', f = st.f || 0, left = Math.round(l.km * (1 - f));
    const cruise = l.km < 1200 ? 28000 : l.km < 3500 ? 35000 : 39000, airMin = l.dur - 20, flown = f * airMin;
    const alt = air ? Math.round(cruise * Math.min(1, flown / 22, (airMin - flown) / 28) / 100) * 100 : 0;
    const kt = Math.round(l.km / (airMin / 60) / 1.852 * (alt < cruise ? 0.75 : 1));
    const touchesTokyo = l.from === 'NRT' || l.to === 'NRT';
    const termUrl = (l.carrier === 'JAL' ? 'jal-terminal.html' : 'terminal.html') + `?flight=${encodeURIComponent(l.no)}&at=${Math.round(S.ms)}`;
    $('glCardBody').innerHTML = `
      <div class="gl-fc-no">${l.no}<i style="background:${l.carrier === 'JAL' ? '#C8102E' : '#0B3D91'}">${l.carrier}</i>${l.op ? `<em>${l.op}</em>` : ''}</div>
      <div class="gl-fc-route"><span><b>${l.from}</b>${city(l.from)}</span><span class="gl-fc-arrow">✈</span><span><b>${l.to}</b>${city(l.to)}</span></div>
      <div class="gl-fc-bar"><i style="width:${Math.round((air ? f : st.k === 'parked' || st.k === 'done' || (st.k === 'taxi' && r < 0 && -r > 20) ? 1 : 0) * 100)}%"></i></div>
      <div class="gl-fc-times"><span>Dep <b>${hhmm(localOf(depJ, l.from))}</b> local${l.from === 'NRT' ? '' : ` · ${hhmm(depJ)} JST`}</span><span>Arr <b>${hhmm(localOf(arrJ, l.to))}</b> local${l.to === 'NRT' ? '' : ` · ${hhmm(arrJ)} JST`}</span></div>
      <div class="gl-fc-st st-${st.k}">${st.txt}</div>
      ${air ? `<div class="gl-fc-grid"><span><small>Altitude</small>${alt.toLocaleString()} ft</span><span><small>Ground speed</small>${kt} kt</span><span><small>To go</small>${left.toLocaleString()} km</span></div>` : ''}
      <div class="gl-fc-row">${l.ac} · ${durTxt(l.dur)} block · ${l.km.toLocaleString()} km${l.via ? ` · onward from ${city(l.via)} (fifth freedom)` : ''}</div>
      <div class="gl-fc-btns">${air ? `<button class="gl-tb${S.following ? ' on' : ''}" id="glFollow">${S.following ? '◉ Following' : '◎ Follow'}</button>` : `<button class="gl-tb" id="glGoTo">◎ Show</button>`}
        ${touchesTokyo ? `<a class="gl-tb gl-tb-link" href="${termUrl}">🛬 See it at Tokyo on the terminal map →</a>` : ''}</div>`;
  }
  function drawTrack(t) {
    const l = legOf(S.sel); if (!l) return globe.setTrack(null);
    const p = net.phaseOf(l, t);
    globe.setTrack(AIRPORTS[l.from], AIRPORTS[l.to], p ? (p.phase === 'air' ? p.f : p.phase === 'board' || p.phase === 'taxiout' ? 0 : 1) : net.relDep(l, t) > 0 ? 0 : 1, COLORS[l.carrier]);
  }
  const posOf = id => () => {
    const l = legOf(id), p = l && net.phaseOf(l, T()); if (!p) return null;
    if (p.phase === 'air') return routePoint(AIRPORTS[l.from], AIRPORTS[l.to], p.f, {}).pos;
    const a = AIRPORTS[p.at]; return routePoint(a, a, 0, {}).pos;
  };
  function goTo(l) {
    const p = net.phaseOf(l, T());
    if (p && p.phase === 'air') { S.following = true; globe.follow(posOf(l.id), Math.min(globe._cam.position.length(), 1.75)); }
    else { S.following = false; globe.follow(null); const a = AIRPORTS[p ? p.at : net.relDep(l, T()) > 0 ? l.from : l.to]; globe.flyToPoint(a.lat, a.lng, 1.22); }
  }
  function select(id, fly = true) {
    const l = legOf(id); if (!l) return;
    S.sel = id; $('glCard').classList.add('show'); stage.classList.add('gl-card-open');
    lastTrack = 0; renderCard(T()); drawTrack(T());
    if (fly) goTo(l);
  }
  function deselect() { S.sel = null; S.following = false; globe.follow(null); globe.setTrack(null); $('glCard').classList.remove('show'); stage.classList.remove('gl-card-open'); }
  $('glCard').addEventListener('click', e => {
    if (e.target.closest('.gl-fcard-x')) return deselect();
    if (e.target.closest('#glFollow')) { if (S.following) { S.following = false; globe.follow(null); } else goTo(legOf(S.sel)); renderCard(T()); }
    if (e.target.closest('#glGoTo')) goTo(legOf(S.sel));
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.sel != null) deselect(); });

  // ── search ────────────────────────────────────────────────────────────────
  const sIn = $('glSearch'), sList = $('glSearchList'); let sRes = [];
  const showRes = () => {
    sRes = net.search(sIn.value, T()).filter(shown);
    sList.innerHTML = sRes.map((l, i) => { const st = statusOf(l, T()); return `<button data-i="${i}"><b>${l.no}</b> <span>${city(l.from)} → ${city(l.to)}</span><small class="st-${st.k}">${st.short || st.txt}</small></button>`; }).join('') ||
      (sIn.value.trim().length > 1 ? '<div class="gl-search-none">No flights found</div>' : '');
    sList.classList.toggle('show', !!sList.innerHTML);
  };
  const pick = i => { if (!sRes[i]) return; select(sRes[i].id); sList.classList.remove('show'); sIn.blur(); };
  sIn.addEventListener('input', showRes); sIn.addEventListener('focus', showRes);
  sIn.addEventListener('keydown', e => { if (e.key === 'Enter') pick(0); if (e.key === 'Escape') { sList.classList.remove('show'); sIn.blur(); } e.stopPropagation(); });
  sList.addEventListener('mousedown', e => { const b = e.target.closest('button[data-i]'); if (b) { e.preventDefault(); pick(+b.dataset.i); } });
  sIn.addEventListener('blur', () => setTimeout(() => sList.classList.remove('show'), 150));

  // ── departures / arrivals board (Tokyo) ───────────────────────────────────
  let boardOn = false, boardKind = 'dep';
  const setBoard = on => { boardOn = on; $('glBoard').classList.toggle('show', on); $('glBoardBtn').classList.toggle('on', on); if (on) renderBoard(T()); };
  $('glBoardBtn').addEventListener('click', () => setBoard(!boardOn)); $('glBoardX').addEventListener('click', () => setBoard(false));
  stage.querySelectorAll('[data-bd]').forEach(b => b.addEventListener('click', () => { boardKind = b.dataset.bd; stage.querySelectorAll('[data-bd]').forEach(x => x.classList.toggle('on', x === b)); renderBoard(T()); }));
  function renderBoard(t) {
    const rows = [];
    for (const l of net.legs) {
      if (!shown(l)) continue;
      if (boardKind === 'dep' ? l.from !== 'NRT' : l.to !== 'NRT') continue;
      const r = net.relDep(l, t), rel = boardKind === 'dep' ? r : r + l.dur;
      if (rel < -20 || rel > 120) continue;
      const st = statusOf(l, t), p = net.phaseOf(l, t);
      const s = boardKind === 'dep' ? (rel < 0 ? (p && p.phase === 'taxiout' ? 'Taxiing' : 'Departed') : st.short || (rel <= BOARD_BEFORE ? 'Boarding' : 'On time'))
        : (rel <= 0 ? (p && p.phase === 'taxiin' ? 'Landed' : 'At gate') : p && p.phase === 'air' ? (rel < 15 ? 'Landing' : 'En route') : 'Scheduled');
      rows.push({ l, rel, s, time: hhmm(t + rel), other: boardKind === 'dep' ? l.to : l.from });
    }
    rows.sort((a, b) => a.rel - b.rel);
    $('glBoardBody').innerHTML = rows.length ? `<table class="gl-board-tab"><tbody>${rows.slice(0, 18).map(x => `<tr data-id="${x.l.id}"><td>${x.time}</td><td><b>${x.l.no}</b></td><td>${city(x.other)}</td><td>${terminalFor(x.l.carrier, x.other)}</td><td class="bs bs-${x.s.replace(/\s/g, '').toLowerCase()}">${x.s}</td></tr>`).join('')}</tbody></table>`
      : '<div class="gl-search-none">Nothing in the next two hours</div>';
  }
  $('glBoardBody').addEventListener('click', e => { const tr = e.target.closest('tr[data-id]'); if (tr) select(+tr.dataset.id); });

  // ── deep link from the terminal map: ?flight=NH%2010&at=<ms> ──────────────
  const q = new URLSearchParams(location.search);
  if (q.get('at')) { S.live = false; S.ms = +q.get('at') || Date.now(); }
  if (q.get('flight')) setTimeout(() => { const hit = net.search(q.get('flight'), T())[0]; if (hit) select(hit.id); }, 2700);

  return { frame, select, followEnded: () => { S.following = false; if (S.sel != null) renderCard(T()); }, net, state: S };
}
