// Destinations page: full-screen route globe + region list / destination panel. Page data comes from window.DEST_CFG.

import { createGlobe } from './globe.js?v=10';
import { initLive } from './globe-live.js?v=3';
const C = window.DEST_CFG, REGIONS = C.regions, FLAGS = C.flags;
const $ = id => document.getElementById(id);
document.body.classList.add('gl-full');
const nav = document.querySelector('.navbar, .jal-navbar');
const setTop = () => document.documentElement.style.setProperty('--gl-top', (nav ? Math.round(nav.getBoundingClientRect().bottom) : 72) + 'px');
setTop(); window.addEventListener('resize', setTop);

// pins: every destination once, coloured by its first region. Regions with a `hub` are a separate network (Osaka);
// `domestic` regions only put their pins on the globe while selected, so Japan doesn't turn into a cluster.
const HUBS = C.hubs, MAIN = Object.keys(HUBS)[0];
const regionOf = {}, pins = [];
REGIONS.forEach(r => r.codes.forEach(c => { if (!regionOf[c] && !r.hub) regionOf[c] = r.id; }));
REGIONS.forEach(r => r.codes.forEach(c => { if (!regionOf[c]) regionOf[c] = r.id; }));
const R = Object.fromEntries(REGIONS.map(r => [r.id, r]));
Object.entries(regionOf).forEach(([code, reg]) => { const ap = AIRPORTS[code]; if (ap && !HUBS[code]) pins.push({ code, lat: ap.lat, lng: ap.lng, city: ap.city, color: R[reg].color, region: reg, compact: !!R[reg].domestic }); });
const BASE = new Set([MAIN, ...REGIONS.filter(r => !r.hub && !r.domestic).flatMap(r => r.codes)]);
const layerFor = r => !r ? BASE : r.hub ? new Set([r.hub, ...r.codes]) : r.domestic ? new Set([MAIN, ...r.codes]) : BASE;
const mainCodes = new Set(REGIONS.filter(r => !r.hub).flatMap(r => r.codes).filter(c => AIRPORTS[c] && !HUBS[c] || c === 'KIX'));
const countries = new Set([...mainCodes].map(c => AIRPORTS[c]?.country).filter(c => c && c !== 'Japan'));
$('glTotal').textContent = mainCodes.size; $('glCountries').textContent = countries.size;

const globe = createGlobe($('glStage'), {
  hubs: Object.values(HUBS).map(h => ({ ...h, region: null })), pins, start: { lat: 35.68, lng: 139.77 },
  onPick: code => openDest(code),
  onRegionClick: (reg) => openRegion(reg),
  // live flights (js/globe-live.js): the terminal map's timetable flying round the globe
  onFrame: dt => live && live.frame(dt),
  onPickFlight: id => live && live.select(id),
  onFollowEnd: () => live && live.followEnded(),
});
let live = null;
try { live = initLive(globe, $('glStage'), C); } catch (e) { console.error('live flights', e); }
setTimeout(() => $('glLoading').style.opacity = 0, 600);
globe.setVisible(BASE);
// a route arc from Tokyo to everything Tokyo flies (fifth-freedom: via the US gateway), and from Osaka for KIX-only cities
pins.forEach(p => C.routes(p.code).forEach(([a, b, col]) => globe.arc(a + '>' + b, a, b, col || (b === p.code ? p.color : R[regionOf[b]]?.color || p.color))));

// region buttons
const rb = r => `<button class="gl-rb${r.hub ? ' gl-rb-hub' : ''}" data-r="${r.id}"><i style="background:${r.color}"></i>${r.label} <small>${r.codes.filter(c => AIRPORTS[c]).length}</small></button>`;
$('glRegions').innerHTML = `<button class="gl-rb on" data-r="all">🌐 ${C.allLabel || 'All'}</button>` + REGIONS.filter(r => !r.hub).map(rb).join('') +
  (REGIONS.some(r => r.hub) ? `<span class="gl-rsep"></span>` + REGIONS.filter(r => r.hub).map(rb).join('') : '');
$('glRegions').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; b.dataset.r === 'all' ? closePanel() : openRegion(b.dataset.r); });
const setBtn = id => document.querySelectorAll('.gl-rb').forEach(b => b.classList.toggle('on', b.dataset.r === id));

const panel = $('glPanel'), narrow = () => window.innerWidth <= 820, panelW = () => narrow() ? 0 : 456;
let curRegion = null, curCode = null, sortBy = 'city';
// the title card shrinks to just the region chips while a region is open; the globe frames routes below it
const titleEl = document.querySelector('.gl-title');
const topInset = () => narrow() ? 0 : titleEl.offsetHeight + 24;
if (titleEl && !titleEl.querySelector('.gl-min')) {
  const b = document.createElement('button'); b.className = 'gl-min'; b.title = 'Minimise'; b.setAttribute('aria-label', 'Minimise panel'); b.textContent = '–';
  b.addEventListener('click', () => { titleEl.classList.toggle('min'); b.textContent = titleEl.classList.contains('min') ? '+' : '–'; globe.setTop($('glStage').classList.contains('gl-panel-open') ? topInset() : 0); });
  titleEl.appendChild(b);
}
function openPanel() { $('glStage').classList.add('gl-panel-open'); panel.classList.add('open'); panel.setAttribute('aria-hidden', 'false'); globe.setPanel(panelW()); globe.setTop(topInset()); $('glHint').style.opacity = 0; }
function closePanel() {
  $('glStage').classList.remove('gl-panel-open'); panel.classList.remove('open', 'detail'); panel.setAttribute('aria-hidden', 'true'); globe.setPanel(0); globe.setTop(0); curRegion = curCode = null; setBtn('all'); globe.setVisible(BASE);
  globe.flyHome(); $('glHint').style.opacity = 1;
}
function regionRows(r) {
  const rows = r.codes.map(c => C.rowData(c, r.hub)).filter(Boolean);
  const perWeek = f => (parseInt(f) || 1) * (/week/.test(f) ? 1 : 7);
  const k = { city: x => x.city, price: x => x.price ?? 1e9, time: x => x.times[0] || '99', freq: x => -perWeek(x.freq) }[sortBy];
  return rows.sort((a, b) => (k(a) > k(b) ? 1 : k(a) < k(b) ? -1 : 0));
}
function renderRegion() {
  const r = R[curRegion], rows = regionRows(r);
  $('glPh').innerHTML = `<button class="gl-ph-x" aria-label="Close">✕</button><div class="gl-ph-tag"><i style="background:${r.color}"></i>${'From ' + HUBS[r.hub || MAIN].label}</div><h2>${r.label}</h2><p>${rows.length} destinations${r.note ? ' · ' + r.note : ''}</p>`;
  $('glPb').innerHTML = `<div class="gl-sort">Sort <button data-s="city" class="${sortBy === 'city' ? 'on' : ''}">A–Z</button><button data-s="price" class="${sortBy === 'price' ? 'on' : ''}">Price</button><button data-s="time" class="${sortBy === 'time' ? 'on' : ''}">Departure</button><button data-s="freq" class="${sortBy === 'freq' ? 'on' : ''}">Frequency</button></div>` +
    rows.map(x => `<div class="gl-row" data-c="${x.code}">
      <div class="gl-r-dest"><span class="gl-r-flag">${x.flag}</span><span class="gl-r-city">${x.city}<small>${x.code}</small></span>${x.badge ? `<span class="gl-r-badge">${x.badge}</span>` : ''}</div>
      <div class="gl-r-price">${x.price ? '¥' + x.price.toLocaleString() : '—'}<small>${x.priceNote === 'guide' ? 'Fare guide' : 'Economy from'}</small></div>
      <div class="gl-r-meta"><span><b>${x.freq}</b></span><span>${x.ac}</span>${x.dur ? `<span>${durStr(x.dur)}</span>` : ''}<span class="gl-r-times">${x.times.slice(0, 4).map(t => `<span>${t}</span>`).join('')}${x.times.length > 4 ? `<span>+${x.times.length - 4}</span>` : ''}</span><span style="color:#9CA3AF">${x.tz}</span></div>
    </div>`).join('');
  panel.classList.remove('detail'); $('glPb').scrollTop = 0;
}
function openRegion(id, keepCamera) {
  const r = R[id]; if (!r) return;
  curRegion = id; curCode = null; setBtn(id); renderRegion(); openPanel();
  const codes = r.codes.filter(c => AIRPORTS[c]);
  globe.setVisible(layerFor(r)); globe.setFocus(codes, null, r.hub || MAIN);
  if (!keepCamera) globe.fitPoints(codes.map(c => AIRPORTS[c]), { panel: panelW(), top: topInset(), ms: 2800 });
}
function openDest(code) {
  const ap = AIRPORTS[code]; if (!ap) return;
  if (!curRegion || !R[curRegion].codes.includes(code)) { curRegion = regionOf[code]; setBtn(curRegion); }
  curCode = code; const r = R[curRegion]; globe.setVisible(layerFor(r));
  $('glPh').innerHTML = `<button class="gl-ph-x" aria-label="Close">✕</button><button class="gl-ph-back" data-back>← ${r.label}</button>
    <div class="dp-flag">${FLAGS[ap.country] || '🌍'}</div><div class="dp-code" style="color:var(--gold);font-weight:900;letter-spacing:.06em">${code}</div><h2 style="margin-top:0">${ap.city}</h2><p>${ap.name || ''}</p>`;
  $('glPb').innerHTML = C.detailHTML(code, r.hub); $('glPb').scrollTop = 0;
  panel.classList.add('detail'); openPanel();
  globe.setFocus(r.codes, code, r.hub || MAIN);
  const hub = HUBS[r.hub || MAIN], via = C.routes(code).map(([a]) => AIRPORTS[a] || HUBS[a]).filter(x => x && !HUBS[x.code]);
  globe.fitPoints([hub, ...via, ap], { panel: panelW(), top: topInset(), ms: 2600, min: 1.3 });
}
panel.addEventListener('click', e => {
  if (e.target.closest('.gl-ph-x')) return closePanel();
  if (e.target.closest('[data-back]')) return openRegion(curRegion);
  const s = e.target.closest('[data-s]'); if (s) { sortBy = s.dataset.s; return renderRegion(); }
  const row = e.target.closest('.gl-row'); if (row) openDest(row.dataset.c);
});
panel.addEventListener('mouseover', e => { const row = e.target.closest('.gl-row'); if (row && curRegion) globe.setFocus(R[curRegion].codes, row.dataset.c, R[curRegion].hub || MAIN); });
panel.addEventListener('mouseleave', () => { if (curRegion && !curCode) globe.setFocus(R[curRegion].codes, null, R[curRegion].hub || MAIN); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (curCode) openRegion(curRegion); else if (curRegion) closePanel(); } });
$('glBook').addEventListener('click', () => {
  if (curCode) sessionStorage.setItem('preselect-to', JSON.stringify({ code: curCode, city: AIRPORTS[curCode]?.city }));
  window.location.href = C.bookUrl || 'index.html';
});
window.__globe = globe; window.__live = live;
