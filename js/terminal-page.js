// Terminal-map page controller (shared by terminal.html and jal-terminal.html).
// Builds the overlay UI around the 3D viewer, the zone info panel and the stats bar.
//   <div id="t3dViewer" data-theme="ana|jal" data-zone="t4"></div>
import { createTerminal3D } from './terminal3d.js?v=43';

/* global AIRPORT_LAYOUT */
const L = AIRPORT_LAYOUT;
const mount = document.getElementById('t3dViewer');
const theme = mount.dataset.theme || 'ana';
const firstZone = mount.dataset.zone || 't4';

// ── Full-screen immersive layout: the map fills the window below the site menu bar ───────
document.body.classList.add('t3d-full');
const navEl = document.querySelector('nav');
const fitTop = () => document.documentElement.style.setProperty('--t3d-top', (navEl ? Math.round(navEl.getBoundingClientRect().bottom) : 0) + 'px');
fitTop(); window.addEventListener('resize', fitTop); if (navEl && window.ResizeObserver) new ResizeObserver(fitTop).observe(navEl);
window.scrollTo(0, 0);
// zone panels open only for the user's own clicks, not the initial selection
let userActed = false;
['pointerdown', 'keydown'].forEach(ev => mount.addEventListener(ev, () => { userActed = true; }, true));

// ── Stats bar from the layout itself ──────────────────────────────────────
(function stats() {
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('statGates', L.GATES.filter(g => !g.restricted).length);
  set('statRemote', L.REMOTE.length);
  set('statRunways', L.RUNWAYS.length);
  set('statTerminals', '6');
  set('statTight', Object.values(L.ZONES).filter(z => z.status === 'tight').length);
})();

// ── Zone info panel ───────────────────────────────────────────────────────
const TAG = { 'Star Alliance': 'tag-star', 'Oneworld': 'tag-oneworld', 'SkyTeam': 'tag-skyteam', 'Independent': 'tag-indep' };
function airlinesHTML(a, split) {
  if (Array.isArray(a)) return a.map(x => `<span class="term-info-tag">${x}</span>`).join('');
  return Object.entries(a).map(([g, list]) => `<div class="term-info-airline-group">
      <div class="term-info-group-label">${g}${split && split[g] ? ` <span class="term-info-group-gates">· ${split[g]}</span>` : ''}</div>
      <div>${list.map(x => `<span class="term-info-tag ${TAG[g] || ''}">${x}</span>`).join('')}</div></div>`).join('');
}
let lastZone = firstZone;
function showZone(id, open) {
  const z = L.ZONES[id], panel = document.getElementById('termInfoPanel');
  if (!z || !panel) return;
  lastZone = id;
  if (open) openDrawer('zone');
  const st = z.status === 'ok' ? 'Comfortable' : z.status === 'tight' ? 'Near Capacity' : 'Full';
  panel.innerHTML = `
    <div class="term-info-head"><div class="term-info-name">${z.name}</div><div class="term-info-status ${z.status}">${st}</div></div>
    <div class="term-info-desc">${z.desc}</div>
    <div class="term-info-grid">
      <div><div class="term-info-metric-label">Contact Gates</div><div class="term-info-metric-val">${z.gates}</div></div>
      <div><div class="term-info-metric-label">Remote Stands</div><div class="term-info-metric-val">${z.remote}</div></div>
      <div><div class="term-info-metric-label">Region Served</div><div class="term-info-metric-val">${z.region}</div></div>
      <div><div class="term-info-metric-label">Peak Bank Demand</div><div class="term-info-metric-val">${z.peak}</div></div>
    </div>
    <div class="term-info-desc" style="margin-top:14px;"><strong style="color:#0A1628;">Capacity read:</strong> ${z.capacity}</div>
    <div class="term-info-airlines"><div class="term-info-airlines-label">Airlines / Alliances</div>${airlinesHTML(z.airlines, z.gateSplit)}</div>`;
  ui.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === id && drawer.classList.contains('open')));
}

// ── Overlay UI ────────────────────────────────────────────────────────────
const ui = document.createElement('div');
ui.className = 't3d-ui';
// view buttons, grouped into small drop-down menus so the header stays one compact row
const VIEW_GROUPS = [
  ['Terminals', [['t1', 'T1'], ['t2', 'T2'], ['t3', 'T3'], ['t4', 'T4'], ['t5', 'T5'], ['t6', 'T6']]],
  ['Airside', [['cargo', 'Cargo'], ['hgana', 'ANA Hangar'], ['hgjal', 'JAL Hangar'], ['fuel', 'Fuel farm'], ['deice', 'De-icing'], ['wash', 'Wash pad'], ['snow', 'Snow depot'], ['atc', 'ATC & fire'], ['firetrain', 'Fire training'], ['bizjet', 'Business jets'], ['heli', 'Heliport']]],
  ['Landside', [['lswest', 'T6 Landside'], ['lseast', 'T1 · T2 Landside'], ['express', 'Express rail'], ['support', 'Support & utilities'], ['training', 'Training centres'], ['aoc', 'Operations centre'], ['couriers', 'Mail & couriers'], ['crew', 'Crew hotels & VIP']]],
];
const pageTag = (document.querySelector('.t3d-hero-tag') || {}).textContent || 'Tokyo Mega Hub · Live 3D';
const pageTitle = (document.querySelector('.t3d-hero h1') || {}).textContent || 'Terminal Map';
ui.innerHTML = `
  <div class="t3d-title t3d-glass">
    <div class="t3d-title-tag">${pageTag}</div>
    <h1>${pageTitle}</h1>
    <div class="t3d-views"><button class="t3d-btn" data-view="overview">Overview</button>${VIEW_GROUPS.map(([g, items]) => `<div class="t3d-menu"><button class="t3d-btn t3d-menu-btn" aria-haspopup="true">${g} ▾</button><div class="t3d-menu-list t3d-glass">${items.map(([k, t]) => `<button class="t3d-btn" data-view="${k}">${t}</button>`).join('')}</div></div>`).join('')}<button class="t3d-btn" data-view="plan">Plan</button><button class="t3d-btn t3d-info-btn" id="t3dInfoBtn">ⓘ Info</button></div>
    <div class="t3d-search"><input id="t3dSearch" type="search" placeholder="Search a flight, gate or place…" autocomplete="off" aria-label="Search"><div class="t3d-search-list t3d-glass" id="t3dSearchList"></div></div>
  </div>
  <div class="t3d-drawer t3d-glass" id="t3dDrawer" data-pane="zone" aria-hidden="true">
    <button class="t3d-drawer-x" id="t3dDrawerX" aria-label="Close panel">×</button>
    <div class="t3d-drawer-body">
      <div class="t3d-drawer-pane t3d-pane-zone"></div>
      <div class="t3d-drawer-pane t3d-pane-about"><div class="t3d-about-title">${pageTitle}</div></div>
    </div>
  </div>
  <div class="t3d-wx t3d-glass">
    <div class="t3d-wx-time"><span id="t3dClock">--:--</span><small id="t3dDay">JST</small></div>
    <div class="t3d-wx-line"><span class="t3d-live-dot" id="t3dLiveDot"></span><span id="t3dMode">Live · Narita local time</span></div>
    <div class="t3d-wx-line" id="t3dWx">Loading weather…</div>
    <div class="t3d-wx-line" id="t3dFlow"></div>
    <div class="t3d-wx-line t3d-wx-pick"><label for="t3dWxSel">Weather</label><select id="t3dWxSel"><option value="">Live</option><option value="clear">Clear</option><option value="rain">Rain</option><option value="fog">Fog</option><option value="snow">Snow</option><option value="storm">Storm</option></select></div>
  </div>
  <div class="t3d-board t3d-glass" id="t3dBoard"><button class="t3d-card-x" id="t3dBoardX" aria-label="Close">×</button>
    <div class="t3d-board-head"><b>Departures</b><select id="t3dBoardTerm" aria-label="Terminal"><option value="all">All terminals</option><option>T1</option><option>T2</option><option>T3</option><option>T4</option><option>T5</option><option>T6</option></select></div>
    <div id="t3dBoardBody"></div></div>
  <div class="t3d-card t3d-glass" id="t3dCard"><button class="t3d-card-x" aria-label="Close">×</button><div id="t3dCardBody"></div></div>
  <div class="t3d-hint t3d-glass" id="t3dHint">Drag to orbit · right-drag to pan · scroll to zoom · click a terminal or an aircraft · F to fly freely</div>
  <div class="t3d-flypad t3d-glass" id="t3dFlyPad" aria-label="Flight controls">
    <button data-k="u" title="Up (Space / E)">⤒</button><button data-k="f" title="Forward (W)">▲</button><button data-k="d" title="Down (Q)">⤓</button>
    <button data-k="l" title="Left (A)">◀</button><button data-k="b" title="Back (S)">▼</button><button data-k="r" title="Right (D)">▶</button>
    <button data-k="x" class="wide" title="Faster (Shift)">Boost</button><button class="wide exit" id="t3dFlyExit" title="Esc">Exit</button>
  </div>
  <div class="t3d-timebar t3d-glass">
    <button class="t3d-btn on" id="t3dLive">● LIVE</button>
    <input type="range" id="t3dSlider" min="0" max="1439" step="1" aria-label="Time of day (JST)">
    <select id="t3dSpeed" aria-label="Playback speed"><option value="1">1×</option><option value="10">10×</option><option value="60" selected>60×</option><option value="240">240×</option></select>
    <button class="t3d-btn" id="t3dPlay">▶ Play</button>
    <span class="t3d-seg">
      <button class="t3d-btn ${theme === 'ana' ? '' : ''}" data-filter="all">All</button>
      <button class="t3d-btn" data-filter="ANA">ANA</button>
      <button class="t3d-btn" data-filter="JAL">JAL</button>
    </span>
    <button class="t3d-btn" id="t3dGates">Gate numbers</button>
    <button class="t3d-btn on" id="t3dMover">People mover</button>
    <button class="t3d-btn" id="t3dBoardBtn">Board</button>
    <button class="t3d-btn" id="t3dFly" title="Free flight (F)">✈ Fly</button>
    <button class="t3d-btn" id="t3dSound" aria-pressed="false">🔇 Sound</button>
    <span class="t3d-count" id="t3dCount"></span>
  </div>`;
mount.appendChild(ui);
// move the page's text into the side panel: zone details, and an "Airport info" pane with the intro,
// stats, legend and people-mover note
const drawer = ui.querySelector('#t3dDrawer');
(function fillDrawer() {
  const zonePane = drawer.querySelector('.t3d-pane-zone'), about = drawer.querySelector('.t3d-pane-about');
  const info = document.getElementById('termInfoPanel'); if (info) zonePane.appendChild(info);
  zonePane.insertAdjacentHTML('beforeend', '<div class="t3d-pane-hint">Click another terminal on the map, or use the buttons top-left.</div>');
  const addText = el => { if (el && el.textContent.trim()) about.insertAdjacentHTML('beforeend', `<p class="t3d-about-text">${el.innerHTML}</p>`); };
  addText(document.querySelector('.t3d-hero p'));
  const stats = document.querySelector('.t3d-stats'); if (stats) about.appendChild(stats);
  addText(document.querySelector('.t3d-section-sub'));
  const legend = document.querySelector('.term-legend'); if (legend) about.appendChild(legend);
  const note = document.querySelector('.term-connect-note'); if (note) about.appendChild(note);
})();
function openDrawer(pane) {
  drawer.dataset.pane = pane; drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false');
  ui.classList.add('drawer-open');
  ui.querySelector('#t3dInfoBtn').classList.toggle('on', pane === 'about');
  if (pane === 'about') ui.querySelectorAll('[data-view]').forEach(b => b.classList.remove('on'));
}
function closeDrawer() {
  drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); ui.classList.remove('drawer-open');
  ui.querySelectorAll('[data-view], #t3dInfoBtn').forEach(b => b.classList.remove('on'));
}
ui.querySelector('#t3dDrawerX').addEventListener('click', closeDrawer);
ui.querySelector('#t3dInfoBtn').addEventListener('click', () => {
  if (drawer.classList.contains('open') && drawer.dataset.pane === 'about') closeDrawer(); else openDrawer('about');
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
const loading = document.createElement('div'); loading.className = 't3d-loading'; loading.textContent = 'Building the airport…'; mount.appendChild(loading);
const $ = id => ui.querySelector('#' + id);

function webglOK() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
if (!webglOK()) {
  loading.remove();
  // no 3D: fall back to the normal page with the details under a placeholder
  document.body.classList.remove('t3d-full');
  const info = document.getElementById('termInfoPanel'); if (info) mount.after(info);
  ui.remove();
  mount.insertAdjacentHTML('beforeend', '<div class="t3d-fallback">Your browser has WebGL turned off, so the 3D map can’t be drawn.<br>The zone details below still work.</div>');
  showZone(firstZone);
} else {
  const hhmm = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  let sliding = false, playing = false, viewer = null;
  viewer = createTerminal3D(mount, {
    theme,
    initialZone: firstZone,
    onSelectZone: id => showZone(id, userActed),
    // live capacity read: status, peak and airline list come from the simulated day's timetable
    onZoneStats: (stats, date) => {
      const day = date.toUTCString().slice(0, 3), hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
      const ORDER = ['Domestic', 'Star Alliance', 'Oneworld', 'SkyTeam', 'Independent', 'LCC'];
      Object.entries(stats).forEach(([id, s]) => {
        const z = L.ZONES[id]; if (!z) return;
        if (id === 'hgana' || id === 'hgjal') {          // hangars: parking, not gates
          z.status = 'ok';
          z.peak = s.parked ? `${s.parked} aircraft parked at once at ${hm(s.parkedAt)} (${day})` : 'No aircraft parked here today';
          z.capacity = `Today: ${s.heavy || 0} aircraft in heavy maintenance all day and ${s.overnight || 0} towed in for routine overnight checks. Up to ${s.parked || 0} aircraft are at the hangar at once (apron + bays).`;
          return;
        }
        z.status = s.status;
        const remTxt = s.remoteAtPeak ? ` + ${s.remoteAtPeak} boarding at remote stands` : '';
        z.peak = `${Math.min(s.peak, s.gates)} of ${s.gates} gates in use at ${hm(s.peakAt)}${remTxt} · ${s.flights} flights (${day})`;
        const pct = Math.min(100, Math.round(100 * s.peak / Math.max(1, s.gates)));
        z.capacity = s.status === 'over'
          ? `Full: at the busiest moment (${hm(s.peakAt)}) ${pct}% of the contact gates are taken and up to ${s.remotePeak} flights at once have to board or arrive at remote stands. More gates or remote stands would be needed to grow.`
          : s.status === 'tight'
          ? `Near capacity: the busiest moment (${hm(s.peakAt)}) uses ${pct}% of the contact gates` + (s.remotePeak ? `, and up to ${s.remotePeak} flights at once board or arrive at remote stands.` : '.')
          : `Comfortable: even at the busiest moment (${hm(s.peakAt)}) only ${pct}% of the contact gates are in use` + (s.remotePeak ? `, with up to ${s.remotePeak} flights at once boarding at remote stands.` : ', with no remote parking needed.');
        const groups = Object.keys(s.airlines).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
        if (groups.length === 1 && (groups[0] === 'LCC' || groups[0] === 'Domestic')) z.airlines = s.airlines[groups[0]];
        else if (groups.length) { z.airlines = {}; groups.forEach(g => { z.airlines[g === 'LCC' ? 'Low-cost' : g] = s.airlines[g]; }); }
      });
      const tight = document.getElementById('statTight'); if (tight) tight.textContent = Object.values(L.ZONES).filter(z => z.status !== 'ok').length;
      if (viewer && viewer.state.selectedZone && L.ZONES[viewer.state.selectedZone]) showZone(viewer.state.selectedZone);
      else showZone(lastZone);
    },
    onSelectFlight: f => {
      const card = $('t3dCard');
      if (!f) { card.classList.remove('show'); return; }
      $('t3dCardBody').innerHTML = f.place
        ? `<div class="t3d-card-no">${f.title}${f.tag ? `<i>${f.tag}</i>` : ''}</div>${f.rows.map(r => `<div class="t3d-card-row">${r}</div>`).join('')}`
        : f.synthetic
        ? `<div class="t3d-card-no">${f.no.replace(' (illustrative)', '')}<i>Illustrative</i></div>
           <div class="t3d-card-row">${f.aircraft}</div><div class="t3d-card-row">${f.where}</div>
           <div class="t3d-card-row" style="opacity:.6">Low-cost and Asian partner traffic is illustrative, so those gates aren't empty. ANA, JAL and the long-haul foreign carriers come from the real timetable.</div>`
        : `<div class="t3d-card-no">${f.no}<i style="background:${f.tail || (f.carrier === 'JAL' ? '#C8102E' : '#0B3D91')}">${f.carrier}</i></div>
           ${f.airline ? `<div class="t3d-card-row" style="opacity:.8">${f.airline} · ${({ star: 'Star Alliance', oneworld: 'oneworld', skyteam: 'SkyTeam' })[f.alliance] || 'No alliance'}</div>` : ''}
           <div class="t3d-card-row"><b>${f.route}</b></div><div class="t3d-card-row">${f.time}</div>
           <div class="t3d-card-row">${f.aircraft}</div><div class="t3d-card-row">${f.where}</div>${f.next ? `<div class="t3d-card-row" style="opacity:.75">${f.next}</div>` : ''}
           ${f.carrier === 'ANA' || f.carrier === 'JAL' ? `<a class="t3d-card-link" href="${f.carrier === 'JAL' ? 'jal-destinations.html' : 'destinations.html'}?flight=${encodeURIComponent(f.no)}&at=${Math.round(viewer.state.simTime)}">🌐 Track it on the globe →</a>` : ''}`;
      card.classList.add('show');
    },
    onTraffic: t => {
      $('t3dClock').textContent = hhmm(t.min);
      $('t3dDay').textContent = 'JST ' + new Date(viewer ? viewer.state.simTime + 9 * 3600000 : Date.now()).toUTCString().slice(0, 3);
      if (!sliding) $('t3dSlider').value = Math.floor(t.min);
      $('t3dCount').innerHTML = `<b>${t.ana}</b> ANA · <b>${t.jal}</b> JAL · <b>${t.other}</b> other at gates · <b>${t.moving}</b> on runways`;
      $('t3dLiveDot').classList.toggle('off', !t.live);
      $('t3dMode').textContent = t.live ? 'Live · Narita local time' : 'Replay · timetable time';
      $('t3dLive').classList.toggle('on', t.live);
      loading.classList.add('hidden');
    },
    onWeather: (w, flowNorth) => {
      if (!w) { $('t3dWx').textContent = 'Weather unavailable — clear sky shown'; return; }
      $('t3dWxSel').value = w.preset || '';
      $('t3dWx').textContent = `${w.preset ? '◆ ' : ''}${w.text} · ${Math.round(w.temp)}°C · wind ${Math.round(w.windDir)}° ${Math.round(w.windKt)} kt · vis ${w.visibility >= 10000 ? '10+' : (w.visibility / 1000).toFixed(1)} km`;
      $('t3dFlow').textContent = flowNorth ? 'Flow N/W · 34L 34R 27L 27R 27N' : 'Flow S/E · 16R 16L 09L 09R 09N';
    },
  });
  window.__t3d = viewer;
  // deep link from the destinations globe: ?flight=NH%2010&at=<ms> → that moment, that flight
  (function deepLink() {
    const q = new URLSearchParams(location.search), no = q.get('flight'), at = +q.get('at');
    if (!no && !at) return;
    if (at) { viewer.setTime(at); playing = false; }
    if (!no) return;
    let tries = 0;
    const go = () => {
      const hit = viewer.search(no).find(r => r.kind === 'flight' && r.ref.replace(/\s+/g, '') === no.replace(/\s+/g, ''));
      if (hit) { viewer.go(hit); return; }
      if (++tries < 20) setTimeout(go, 400);
    };
    setTimeout(go, 1200);
  })();
  showZone(firstZone);

  const closeMenus = () => ui.querySelectorAll('.t3d-menu.open').forEach(m => m.classList.remove('open'));
  ui.querySelectorAll('.t3d-menu-btn').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const m = b.parentNode, was = m.classList.contains('open'); closeMenus(); if (!was) m.classList.add('open'); }));
  document.addEventListener('click', closeMenus);
  // top-left card: minimise button, and it drops its big heading once you start exploring so it covers less of the airport
  const titleCard = ui.querySelector('.t3d-title');
  { const mb = document.createElement('button'); mb.className = 't3d-min'; mb.title = 'Minimise'; mb.setAttribute('aria-label', 'Minimise panel'); mb.textContent = '–';
    mb.addEventListener('click', e => { e.stopPropagation(); titleCard.classList.toggle('min'); mb.textContent = titleCard.classList.contains('min') ? '+' : '–'; });
    titleCard.appendChild(mb); }
  ui.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => {
    const v = b.dataset.view; closeMenus(); titleCard.classList.toggle('compact', v !== 'overview');
    if (L.ZONES[v]) viewer.selectZone(v, true); else { closeDrawer(); viewer.view(v); }
  }));
  const setFilter = f => { viewer.setFilter(f); ui.querySelectorAll('[data-filter]').forEach(b => b.classList.toggle('on', b.dataset.filter === f)); };
  ui.querySelectorAll('[data-filter]').forEach(b => b.addEventListener('click', () => setFilter(b.dataset.filter)));
  setFilter('all');
  $('t3dLive').addEventListener('click', () => { playing = false; $('t3dPlay').textContent = '▶ Play'; viewer.setLive(); });
  $('t3dPlay').addEventListener('click', () => {
    playing = !playing; $('t3dPlay').textContent = playing ? '❚❚ Pause' : '▶ Play';
    viewer.setSpeed(playing ? +$('t3dSpeed').value : 0);
  });
  $('t3dSpeed').addEventListener('change', () => { if (playing) viewer.setSpeed(+$('t3dSpeed').value); });
  const slider = $('t3dSlider');
  slider.addEventListener('input', () => { sliding = true; viewer.setMinute(+slider.value); if (!playing) viewer.setSpeed(0); });
  slider.addEventListener('change', () => { sliding = false; });
  // free flight: the Fly button / F key, a hold-to-move pad for touch and mouse, and the hint swaps to the flight keys
  const hintEl = $('t3dHint'), hintOrbit = hintEl.textContent;
  mount.addEventListener('scroll', () => { if (mount.scrollLeft || mount.scrollTop) { mount.scrollLeft = 0; mount.scrollTop = 0; } });
  $('t3dFly').addEventListener('click', () => viewer.setFly(!viewer.flying));
  $('t3dFlyExit').addEventListener('click', () => viewer.setFly(false));
  mount.addEventListener('t3dfly', e => {
    $('t3dFly').classList.toggle('on', e.detail); ui.classList.toggle('flying', e.detail);
    hintEl.textContent = e.detail ? 'Drag to look · W A S D / arrows to fly · Space up · Q down · Shift faster · scroll to glide · Esc to exit' : hintOrbit;
  });
  ui.querySelectorAll('#t3dFlyPad [data-k]').forEach(b => {
    const k = b.dataset.k, on = e => { e.preventDefault(); viewer.flyPad(k, true); b.classList.add('on'); }, off = () => { viewer.flyPad(k, false); b.classList.remove('on'); };
    b.addEventListener('pointerdown', on); ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, off));
  });
  $('t3dGates').addEventListener('click', e => { const on = !e.currentTarget.classList.contains('on'); e.currentTarget.classList.toggle('on', on); viewer.setGateLabels(on); });
  // departures board
  const renderBoard = () => {
    const b = viewer.board($('t3dBoardTerm').value), tr = a => a.slice(0, 2).map(x => `<span>${x.t}<small> ${x.in}′</small></span>`).join('');
    $('t3dBoardBody').innerHTML = `
      <div class="t3d-board-rail"><div><i>Express</i> T6 → city</div><div>${tr(b.express.t6City)}</div><div><i>Express</i> T6 → T1·T2</div><div>${tr(b.express.t6T12)}</div><div><i>Express</i> T1·T2 → T6 · city</div><div>${tr(b.express.t12)}</div></div>
      ${b.deice ? '<div class="t3d-board-note">❄ De-icing in progress · allow extra taxi time</div>' : ''}
      <table class="t3d-board-tab"><tbody>${b.flights.length ? b.flights.map(f => `<tr data-no="${f.no}" data-gate="${f.gate}"><td>${f.t}</td><td><b>${f.no}</b></td><td>${f.city}</td><td>${f.term} · ${f.gate}</td><td class="st st-${f.status.replace(/\s/g, '').toLowerCase()}">${f.status}</td></tr>`).join('') : '<tr><td>No departures in the next 90 minutes</td></tr>'}</tbody></table>`;
    $('t3dBoardBody').querySelectorAll('tr[data-no]').forEach(r => r.addEventListener('click', () => viewer.go({ kind: 'flight', ref: r.dataset.no, gate: +r.dataset.gate })));
  };
  let boardTimer = null;
  const setBoard = on => { $('t3dBoard').classList.toggle('show', on); $('t3dBoardBtn').classList.toggle('on', on); clearInterval(boardTimer); if (on) { renderBoard(); boardTimer = setInterval(renderBoard, 2000); } };
  $('t3dBoardBtn').addEventListener('click', () => setBoard(!$('t3dBoard').classList.contains('show')));
  $('t3dBoardX').addEventListener('click', () => setBoard(false));
  $('t3dBoardTerm').addEventListener('change', renderBoard);
  // search
  const sIn = $('t3dSearch'), sList = $('t3dSearchList'); let sRes = [];
  const showRes = () => { sRes = viewer.search(sIn.value); sList.innerHTML = sRes.map((r, i) => `<button data-i="${i}"><b>${r.label}</b><small>${r.sub}</small></button>`).join('') || (sIn.value.trim().length > 1 ? '<div class="t3d-search-none">No matches</div>' : ''); sList.classList.toggle('show', !!sList.innerHTML); };
  const pick = i => { if (!sRes[i]) return; viewer.go(sRes[i]); sList.classList.remove('show'); sIn.blur(); closeDrawer(); };
  sIn.addEventListener('input', showRes); sIn.addEventListener('focus', showRes);
  sIn.addEventListener('keydown', e => { if (e.key === 'Enter') pick(0); if (e.key === 'Escape') { sList.classList.remove('show'); sIn.blur(); } });
  sList.addEventListener('mousedown', e => { const b = e.target.closest('button[data-i]'); if (b) { e.preventDefault(); pick(+b.dataset.i); } });
  sIn.addEventListener('blur', () => setTimeout(() => sList.classList.remove('show'), 150));
  // weather picker + sound
  $('t3dWxSel').addEventListener('change', e => viewer.setWeather(e.target.value || null));
  $('t3dSound').addEventListener('click', e => { const on = !e.currentTarget.classList.contains('on'); e.currentTarget.classList.toggle('on', on); e.currentTarget.textContent = on ? '🔊 Sound' : '🔇 Sound'; e.currentTarget.setAttribute('aria-pressed', on); viewer.setSound(on); });
  $('t3dMover').addEventListener('click', e => { const on = !e.currentTarget.classList.contains('on'); e.currentTarget.classList.toggle('on', on); viewer.setMover(on); });
  ui.querySelector('.t3d-card-x').addEventListener('click', () => $('t3dCard').classList.remove('show'));
}
