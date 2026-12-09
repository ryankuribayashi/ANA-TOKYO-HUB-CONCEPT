// Terminal-map page controller (shared by terminal.html and jal-terminal.html).
// Builds the overlay UI around the 3D viewer, the zone info panel and the stats bar.
//   <div id="t3dViewer" data-theme="ana|jal" data-zone="t4"></div>
import { createTerminal3D } from './terminal3d.js?v=13';

/* global AIRPORT_LAYOUT */
const L = AIRPORT_LAYOUT;
const mount = document.getElementById('t3dViewer');
const theme = mount.dataset.theme || 'ana';
const firstZone = mount.dataset.zone || 't4';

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
function showZone(id) {
  const z = L.ZONES[id], panel = document.getElementById('termInfoPanel');
  if (!z || !panel) return;
  lastZone = id;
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
  ui.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === id));
}

// ── Overlay UI ────────────────────────────────────────────────────────────
const ui = document.createElement('div');
ui.className = 't3d-ui';
const VIEW_BTNS = [['overview', 'Overview'], ['t1', 'T1 · JAL'], ['t2', 'T2 · ANA'], ['t3', 'T3'],
  ['t4', 'T4'], ['t5', 'T5'], ['t6', 'T6'], ['plan', 'Plan view']];
ui.innerHTML = `
  <div class="t3d-views t3d-glass">${VIEW_BTNS.map(([k, t]) => `<button class="t3d-btn" data-view="${k}">${t}</button>`).join('')}</div>
  <div class="t3d-wx t3d-glass">
    <div class="t3d-wx-time"><span id="t3dClock">--:--</span><small id="t3dDay">JST</small></div>
    <div class="t3d-wx-line"><span class="t3d-live-dot" id="t3dLiveDot"></span><span id="t3dMode">Live · Narita local time</span></div>
    <div class="t3d-wx-line" id="t3dWx">Loading weather…</div>
    <div class="t3d-wx-line" id="t3dFlow"></div>
  </div>
  <div class="t3d-card t3d-glass" id="t3dCard"><button class="t3d-card-x" aria-label="Close">×</button><div id="t3dCardBody"></div></div>
  <div class="t3d-hint t3d-glass">Drag to orbit · right-drag to pan · scroll to zoom · click a terminal or an aircraft</div>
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
    <span class="t3d-count" id="t3dCount"></span>
  </div>`;
mount.appendChild(ui);
const loading = document.createElement('div'); loading.className = 't3d-loading'; loading.textContent = 'Building the airport…'; mount.appendChild(loading);
const $ = id => ui.querySelector('#' + id);

function webglOK() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
if (!webglOK()) {
  loading.remove(); ui.remove();
  mount.insertAdjacentHTML('beforeend', '<div class="t3d-fallback">Your browser has WebGL turned off, so the 3D map can’t be drawn.<br>The zone details below still work.</div>');
  showZone(firstZone);
} else {
  const hhmm = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  let sliding = false, playing = false, viewer = null;
  viewer = createTerminal3D(mount, {
    theme,
    initialZone: firstZone,
    onSelectZone: id => showZone(id),
    // live capacity read: status, peak and airline list come from the simulated day's timetable
    onZoneStats: (stats, date) => {
      const day = date.toUTCString().slice(0, 3), hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
      const ORDER = ['Domestic', 'Star Alliance', 'Oneworld', 'SkyTeam', 'Independent', 'LCC'];
      Object.entries(stats).forEach(([id, s]) => {
        const z = L.ZONES[id]; if (!z) return;
        z.status = s.status;
        const remTxt = s.remoteAtPeak ? ` + ${s.remoteAtPeak} boarding at remote stands` : '';
        z.peak = `${s.peak} of ${s.gates} gates in use at ${hm(s.peakAt)}${remTxt} · ${s.flights} flights (${day})`;
        const pct = Math.round(100 * s.peak / Math.max(1, s.gates));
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
      $('t3dCardBody').innerHTML = f.synthetic
        ? `<div class="t3d-card-no">${f.no.replace(' (illustrative)', '')}<i>Illustrative</i></div>
           <div class="t3d-card-row">${f.aircraft}</div><div class="t3d-card-row">${f.where}</div>
           <div class="t3d-card-row" style="opacity:.6">Low-cost and Asian partner traffic is illustrative, so those gates aren't empty. ANA, JAL and the long-haul foreign carriers come from the real timetable.</div>`
        : `<div class="t3d-card-no">${f.no}<i style="background:${f.tail || (f.carrier === 'JAL' ? '#C8102E' : '#0B3D91')}">${f.carrier}</i></div>
           ${f.airline ? `<div class="t3d-card-row" style="opacity:.8">${f.airline} · ${({ star: 'Star Alliance', oneworld: 'oneworld', skyteam: 'SkyTeam' })[f.alliance] || 'No alliance'}</div>` : ''}
           <div class="t3d-card-row"><b>${f.route}</b></div><div class="t3d-card-row">${f.time}</div>
           <div class="t3d-card-row">${f.aircraft}</div><div class="t3d-card-row">${f.where}</div>${f.next ? `<div class="t3d-card-row" style="opacity:.75">${f.next}</div>` : ''}`;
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
      $('t3dWx').textContent = `${w.text} · ${Math.round(w.temp)}°C · wind ${Math.round(w.windDir)}° ${Math.round(w.windKt)} kt · vis ${w.visibility >= 10000 ? '10+' : (w.visibility / 1000).toFixed(1)} km`;
      $('t3dFlow').textContent = flowNorth ? 'Flow north/west · runways 34L · 34R · 27L · 27R' : 'Flow south/east · runways 16R · 16L · 09L · 09R';
    },
  });
  window.__t3d = viewer;
  showZone(firstZone);

  ui.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => {
    const v = b.dataset.view;
    if (L.ZONES[v]) viewer.selectZone(v, true); else viewer.view(v);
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
  $('t3dGates').addEventListener('click', e => { const on = !e.currentTarget.classList.contains('on'); e.currentTarget.classList.toggle('on', on); viewer.setGateLabels(on); });
  $('t3dMover').addEventListener('click', e => { const on = !e.currentTarget.classList.contains('on'); e.currentTarget.classList.toggle('on', on); viewer.setMover(on); });
  ui.querySelector('.t3d-card-x').addEventListener('click', () => $('t3dCard').classList.remove('show'));
}
