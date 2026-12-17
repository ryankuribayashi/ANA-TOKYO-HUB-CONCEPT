// Booking pages: a small globe of the selected itinerary. Only its airports, the route arcs through Tokyo, a time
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
  let legs = [], t = 0, cur = -1, shownCodes = [];
  const FLY = 5.5, HOLD = 1.2;

  function show(card) {
    if (!card || !card.segments) return;
    const segs = card.segments, n = segs.length;
    const codes = [segs[0].from, ...segs.map(s => s.to)];
    codes.forEach((c, i) => {
      const ap = AIRPORTS[c]; if (!ap) return;
      if (c !== 'NRT') globe.addPin({ code: c, lat: ap.lat, lng: ap.lng, color: '#FFFFFF', city: ap.city });
      const p = globe.pins[c]; if (!p) return;
      // a short time line under each airport: departure / connection / arrival
      const t1 = i === 0 ? `dep ${segs[0].depTime}` : i === n ? `arr ${segs[n - 1].arrTime}` : `${segs[i - 1].arrTime.replace(/ \(.+\)/, '')} → ${segs[i].depTime}`;
      p.el.innerHTML = c === 'NRT' ? `<b>NRT</b><span>${t1}</span>` : `<b>${c}</b><span>${t1}</span>`;
    });
    segs.forEach(s => globe.arc(s.from + '>' + s.to, s.from, s.to, LEG_COL));
    globe.setVisible(codes); globe.setFocus(codes, null, null, segs.map(s => s.from + '>' + s.to));
    globe.fitPoints(codes.map(c => AIRPORTS[c] || NRT), { ms: 1800, min: 1.6 });
    shownCodes = codes;
    legs = segs.map(s => ({ s, a: AIRPORTS[s.from], b: AIRPORTS[s.to] })).filter(l => l.a && l.b);
    t = 0; cur = -1;
  }
  // labels point away from the connecting hub, and flip if they would run off the edge
  function placeLabels() {
    const W = el.clientWidth, hubC = shownCodes.find((c, i) => i > 0 && i < shownCodes.length - 1);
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
      info.innerHTML = `<b>${L.s.flightNo}</b> ${L.s.from} → ${L.s.to} · ${L.s.aircraft} · ${L.s.duration}`;
    }
    const r = routePoint(L.a, L.b, e), p = globe.project(r.pos), q = globe.project(r.pos.clone().add(r.fwd.clone().multiplyScalar(0.01)));
    const ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI + 90;
    planeEl.style.transform = `translate(${p.x - 20}px, ${p.y - 20}px) rotate(${ang.toFixed(1)}deg)`;
    planeEl.style.opacity = p.front && lt < FLY + 0.15 ? 1 : 0;
  }
  show(window.ROUTE_CARD);
  window.addEventListener('route-card', () => show(window.ROUTE_CARD));
}
