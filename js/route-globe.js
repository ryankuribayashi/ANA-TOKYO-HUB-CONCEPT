// Booking pages: a small globe of the selected itinerary (or the whole multi-city trip). Only its airports, the route arcs through Tokyo, a time
// under each airport, and the real aircraft (top view, airline livery) flying each leg in turn.
// The page sets window.ROUTE_CARD and fires 'route-card' when the user looks at another itinerary.
import { createGlobe, routePoint, ll2v } from './globe.js?v=12';

const el = document.getElementById('results-map');
if (el) {
  el.classList.add('route-globe');
  const brandRed = document.documentElement.classList.contains('brand-jal');
  const HUB_COL = brandRed ? '#C8102E' : '#C9A84C', LEG_COL = brandRed ? '#F87171' : '#7DB7FF';
  const NRT = { code: 'NRT', lat: 35.7647, lng: 140.3865, color: HUB_COL, label: 'Tokyo NRT' };
  const globe = createGlobe(el, { hubs: [NRT], pins: [], start: { lat: 30, lng: 140 }, onFrame: dt => frame(dt) });
  const planeEl = document.createElement('div'); planeEl.className = 'rg-plane'; el.appendChild(planeEl);
  const info = document.createElement('div'); info.className = 'rg-info'; el.appendChild(info);
  const T = (en, jp) => (window.I18N ? I18N.t(en, jp) : en);
  const durJ = d => T(d, d.replace(/h /, '時間').replace(/m$/, '分'));
  let legs = [], t = 0, cur = -1, shownCodes = [], hubCode = null;
  const FLY = 5.5, HOLD = 1.2;

  // x = one itinerary card, or a whole trip { journeys: [{ card, from, to, date }] } (see RouteStrip.flatten)
  function show(x) {
    const F0 = window.RouteStrip && RouteStrip.flatten(x); if (!F0) return;
    const { segs, nodes } = F0;
    const codes = [...new Set(segs.flatMap(s => [s.from, s.to]))];
    // one short line under each airport: departure / connection / stay / arrival
    const txt = {};
    nodes.forEach((d, i) => {
      if (d.kind === 'first') txt[segs[0].from] = d.label ? `${T('dep', '発')} ${d.time}` : d.time;
      else if (d.kind === 'last') txt[segs[segs.length - 1].to] = d.label ? `${T('arr', '着')} ${d.time}` : '';
      else if (d.kind === 'hub') txt[segs[i].from] = `${(d.arr || '').replace(/ \(.+\)/, '')} → ${d.dep}`;
      else { const v = T('stay', '滞在'); txt[segs[i - 1].to] = txt[segs[i - 1].to] || v; txt[segs[i].from] = txt[segs[i].from] || v; }
    });
    codes.forEach(c => {
      const ap = AIRPORTS[c]; if (!ap) return;
      if (c !== 'NRT') globe.addPin({ code: c, lat: ap.lat, lng: ap.lng, color: '#FFFFFF', city: ap.city });
      const p = globe.pins[c]; if (!p) return;
      p.el.innerHTML = `<b>${c}</b>${txt[c] ? `<span>${txt[c]}</span>` : ''}`;
    });
    // chosen flights in colour, flights still to choose as a faint arc
    const keys = segs.map(s => s.from + '>' + s.to + (s.ph ? '~' : ''));
    segs.forEach((s, i) => globe.arc(keys[i], s.from, s.to, s.ph ? '#64748B' : LEG_COL));
    globe.setVisible(codes); globe.setFocus(codes, null, null, keys);
    globe.fitPoints(codes.map(c => AIRPORTS[c] || NRT), { ms: 1800, min: 1.6 });
    shownCodes = codes; hubCode = (nodes.find(d => d.kind === 'hub') || {}).code || null;
    legs = segs.filter(s => !s.ph).map(s => ({ s, a: AIRPORTS[s.from], b: AIRPORTS[s.to] })).filter(l => l.a && l.b);
    t = 0; cur = -1;
  }
  // labels point away from the connecting hub, and flip if they would run off the edge
  function placeLabels() {
    const W = el.clientWidth, hubC = hubCode;
    const at = c => { const ap = c === 'NRT' ? NRT : AIRPORTS[c]; return ap ? globe.project(ll2v(ap.lat, ap.lng)) : null; };
    const hp = hubC && at(hubC);
    shownCodes.forEach(c => {
      const pin = globe.pins[c], p = at(c); if (!pin || !p) return;
      const w = pin.el.offsetWidth + 14;
      let left = c === hubC ? shownCodes.filter(x => x !== c).every(x => { const q = at(x); return q && q.x > p.x; }) : hp ? p.x < hp.x : p.x > W / 2;
      const wanted = left;
      if (left && p.x - w < 4) left = false; else if (!left && p.x + w > W - 4) left = true;
      // no room on the side it should go (it would cross the hub's label): sit above the pin
      if (left !== wanted && c !== hubC && hp && Math.abs(p.y - hp.y) < 40) pin.lab.center.set(wanted ? 0.15 : 0.85, 1.6);
      else pin.lab.center.set(left ? 1.08 : -0.08, 0.5);
    });
  }
  function frame(dt) {
    if (shownCodes.length) placeLabels();
    if (!legs.length) { planeEl.style.opacity = 0; return; }
    t += Number.isFinite(dt) ? dt : 0; const cyc = legs.length * (FLY + HOLD); const tt = t % cyc, i = Math.min(legs.length - 1, Math.max(0, Math.floor(tt / (FLY + HOLD)))), lt = tt - i * (FLY + HOLD);
    const L = legs[i], f = Math.min(1, lt / FLY), e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
    if (i !== cur) {
      cur = i; planeEl.innerHTML = AircraftArt.top(L.s);
      info.innerHTML = `<b>${L.s.flightNo}</b> ${L.s.from} → ${L.s.to} · ${L.s.aircraft} · ${durJ(L.s.duration)}`;
    }
    const r = routePoint(L.a, L.b, e), p = globe.project(r.pos), q = globe.project(r.pos.clone().add(r.fwd.clone().multiplyScalar(0.01)));
    const ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI + 90;
    planeEl.style.transform = `translate(${p.x - 20}px, ${p.y - 20}px) rotate(${ang.toFixed(1)}deg)`;
    planeEl.style.opacity = p.front && lt < FLY + 0.15 ? 1 : 0;
  }
  show(window.ROUTE_CARD);
  window.addEventListener('route-card', () => show(window.ROUTE_CARD));
  window.addEventListener('langchange', () => { cur = -1; show(window.ROUTE_CARD); });
}
