// ── URL params ────────────────────────────────────────────────────────────────
const params    = new URLSearchParams(window.location.search);
const fromCode  = JOURNEYS.normCode(params.get('from') || '');
const toCode    = JOURNEYS.normCode(params.get('to')   || '');
const travelDate= params.get('date')      || '';
const cabin     = params.get('cabin')     || 'Economy';
const outFlight = params.get('outFlight') || '';
const outDep    = params.get('outDep')    || '';
const outArr    = params.get('outArr')    || '';
const outDur    = params.get('outDur')    || '';
const outOp     = params.get('outOp')     || 'ANA';
const paxCount  = parseInt(params.get('pax')) || 1;
const carrierFilter = params.get('carrier') === 'JAL' ? 'JAL' : null;
const scope = carrierFilter || 'ANA';
let withPartners = params.get('partners') !== '0';
const retDate = params.get('ret') || '';

// Multi-city: use leg 2's from/to if present, otherwise reverse leg 1
let mcAllLegs = null;
try { const mc = params.get('mc'); if (mc) mcAllLegs = JSON.parse(mc); } catch(e) {}
const isMultiCity = mcAllLegs && mcAllLegs.length > 1;
const retFrom = (isMultiCity && mcAllLegs[1]?.from) ? mcAllLegs[1].from : toCode;
const retTo   = (isMultiCity && mcAllLegs[1]?.to)   ? mcAllLegs[1].to   : fromCode;

// ── Airline short/logo helpers (duplicated from results.js for this page) ─────
const AIRLINE_LOGOS_BK = {
  'ANA':'assets/ana-tail.png','Air Canada':'assets/air-canada.png',
  'EVA Air':'assets/eva-air.png','ITA Airways':'assets/ita-airways.png',
  'United':'assets/united.png','United Airlines':'assets/united.png',
  'Air China':'assets/air-china.png','Asiana':'assets/asiana.png',
  'Swiss':'assets/swiss.png','Turkish Airlines':'assets/turkish.png',
  'Austrian Airlines':'assets/austrian.png','Austrian':'assets/austrian.png',
  'Air New Zealand':'assets/air-new-zealand.png',
  'LOT Polish':'assets/lot-polish.png','LOT Polish Airlines':'assets/lot-polish.png',
  'Air India':'assets/air-india.png','Thai Airways':'assets/thai-airways.webp',
  'Singapore Airlines':'assets/singapore-airlines.webp','Lufthansa':'assets/lufthansa.png',
  // oneworld partners + JAL (official logos, cropped to the symbol: assets/oneworld/)
  'JAL':'assets/oneworld/jal.svg','Japan Airlines':'assets/oneworld/jal.svg',
  'American Airlines':'assets/oneworld/american-airlines.svg','American':'assets/oneworld/american-airlines.svg',
  'British Airways':'assets/oneworld/british-airways.svg','Iberia':'assets/oneworld/iberia.svg','Finnair':'assets/oneworld/finnair.svg',
  'Qatar Airways':'assets/oneworld/qatar-airways.svg','Qantas':'assets/oneworld/qantas.svg','Fiji Airways':'assets/oneworld/fiji-airways.svg',
  'WestJet':'assets/oneworld/westjet.svg','Hawaiian Airlines':'assets/oneworld/hawaiian-airlines.svg','Hawaiian Airlines (Alaska)':'assets/oneworld/hawaiian-airlines.svg',
  'Cathay Pacific':'assets/oneworld/cathay-pacific.svg','Malaysia Airlines':'assets/oneworld/malaysia-airlines.svg','SriLankan Airlines':'assets/oneworld/srilankan-airlines.svg',
};
const AIRLINE_SHORT_BK = {
  'ANA':'ANA','JAL':'JL','United':'UA','United Airlines':'UA','Air Canada':'AC',
  'Avianca':'AV','Aeromexico':'AM','Copa Airlines':'CM','Air China':'CA',
  'Asiana':'OZ','Singapore Airlines':'SQ','EVA Air':'BR','Thai Airways':'TG',
  'Air India':'AI','Lufthansa':'LH','Turkish Airlines':'TK','Brussels Airlines':'SN',
  'LOT Polish':'LO','LOT Polish Airlines':'LO','Swiss':'LX','Swiss/TAP':'LX',
  'ITA Airways':'AZ','Austrian':'OS','Austrian Airlines':'OS',
  'EgyptAir':'MS','Ethiopian':'ET','South African':'SA','Air New Zealand':'NZ',
};
function airlineShortBk(name) {
  return AIRLINE_SHORT_BK[name] || name.substring(0,3).toUpperCase();
}
function makeLogoBoxBk(name, small=false) {
  const img = AIRLINE_LOGOS_BK[name];
  const cls = small ? 'airline-logo-box-sm' : 'airline-logo-box';
  if (img) return `<div class="${cls}" style="background:transparent;padding:2px;"><img src="${img}" alt="${name}" style="width:100%;height:100%;object-fit:contain;border-radius:6px;"></div>`;
  return `<div class="${cls}">${airlineShortBk(name)}</div>`;
}
function airlineLogoHtmlBk(operator) {
  const parts = operator.split('/').map(s => s.trim());
  if (parts.length > 1)
    return `<div class="airline-logos-dual">${makeLogoBoxBk(parts[0],true)}${makeLogoBoxBk(parts[1],true)}</div>`;
  return makeLogoBoxBk(parts[0], false);
}

// ── Populate outbound banner ───────────────────────────────────────────────────
const fromAp = AIRPORTS[fromCode] || { city: fromCode };
const toAp   = AIRPORTS[toCode]   || { city: toCode   };
document.getElementById('obFrom').textContent    = fromCode;
document.getElementById('obTo').textContent      = toCode;
document.getElementById('obFlights').textContent = outFlight.replace('+', ' + ');
document.getElementById('obDep').textContent     = outDep ? outDep + ' local' : '—';
document.getElementById('obArr').textContent     = outArr ? outArr + ' local' : '—';
document.getElementById('obDur').textContent     = outDur || '—';
document.getElementById('obCabin').textContent   = cabin;

// ── Populate return route header ───────────────────────────────────────────────
const retFromAp = AIRPORTS[retFrom] || { city: retFrom };
const retToAp   = AIRPORTS[retTo]   || { city: retTo   };
document.getElementById('retFrom').textContent     = retFrom;
const setCity = (id, c) => { const el = document.getElementById(id); el.dataset.en = I18N.city(c, 'en'); el.dataset.jp = I18N.city(c, 'jp'); el.textContent = I18N.city(c); };
setCity('retFromCity', retFrom);
document.getElementById('retTo').textContent       = retTo;
setCity('retToCity', retTo);
// Update step labels for multi-city
if (isMultiCity) {
  const rtl = document.querySelector('.return-title');
  if (rtl) rtl.textContent = `Step 2 — Select Leg 2 Flight`;
  const stl = document.querySelectorAll('.bstep')[1];
  if (stl) stl.querySelector('span:last-child').textContent = 'Leg 2 Flight';
}

// ── Build return flights (journey engine, on the return date) ──────────────────
const retOnDate = (isMultiCity && mcAllLegs[1]?.date) ? mcAllLegs[1].date : (retDate || (() => {
  const d = new Date((travelDate || new Date().toISOString().slice(0, 10)) + 'T12:00:00'); d.setDate(d.getDate() + 7); return d.toISOString().slice(0, 10);
})());
let retResult = JOURNEYS.search(retFrom, retTo, { date: retOnDate, scope, partners: withPartners, cabinKey: ({ 'Economy': 'e', 'Premium Economy': 'pe', 'Business': 'bc', 'First Class': 'fc' })[cabin] || 'e' });
let returnFlights = retResult.cards;
{ const rt = document.querySelector('.return-title');
  if (rt) {
    const en = (isMultiCity ? 'Step 2 — Select Leg 2 Flight' : 'Step 2 — Select Return Journey') + ' · ' + new Date(retOnDate + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    const jp = (isMultiCity ? 'ステップ2 — 2区間目の便を選択' : 'ステップ2 — 復路の便を選択') + ' · ' + new Date(retOnDate + 'T12:00:00').toLocaleDateString('ja-JP', { year: 'numeric', month: 'short', day: 'numeric', weekday: 'short' });
    rt.dataset.en = en; rt.dataset.jp = jp; rt.textContent = I18N.t(en, jp);
  } }
const cabinKey = { 'Economy':'e','Premium Economy':'pe','Business':'bc','First Class':'fc' };
const selectedKey = cabinKey[cabin] || 'e';

// Expanded flight-details rendering now lives in js/itinerary-view.js
// (shared with results.js) — see renderItinerarySegments(f).

function priceHtmlBk(yen) {
  if (!yen) return '<span class="no-avail">N/A</span>';
  return `<span class="price-yen" data-yen="${yen}">${formatCurrency(yen)}</span>`;
}

// ── Render return flight list ─────────────────────────────────────────────────
function renderReturnFlights() {
  const container = document.getElementById('flightList');
  if (!container) return;

  if (!returnFlights || returnFlights.length === 0) {
    const near = (retResult.near || []).map(d => { const p = new URLSearchParams(params); p.set('ret', d);
      return `<a href="booking.html?${p}" class="near-date-btn">${new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</a>`; }).join('');
    container.innerHTML = `
    <div class="no-results">
      <div class="no-results-icon">📅</div>
      <h3>No return flights on ${new Date(retOnDate + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</h3>
      <p>${near ? 'Nearest dates with seats:' : 'No ' + scope + ' itinerary for the return journey.'}</p>
      ${near ? `<div class="near-dates">${near}</div>` : ''}
      <a href="${scope === 'JAL' ? 'jal.html' : 'index.html'}" class="no-results-btn">New Search</a>
    </div>`;
    return;
  }

  container.innerHTML = returnFlights.map((f, i) => {
    const tagLabel = f.tag === 'recommended' ? '⭐ Recommended' :
                     f.tag === 'best value'   ? '💰 Best Value' :
                     f.tag === 'partner'      ? `✈ ${f._partner || (scope === 'JAL' ? 'oneworld' : 'Star Alliance') + ' partner'}` : '';
    const price      = f.prices[selectedKey];
    const i0 = returnFlights.indexOf(f);
    const stops = f.layovers || [];
    const hubName = code => code === 'NRT' ? 'Tokyo Hub' : code === 'KIX' ? 'Osaka Hub' : (AIRPORTS[code]?.city || code);
    const stopsLabel = f.direct ? 'Nonstop' :
      `${stops.length} stop${stops.length > 1 ? 's' : ''} · via ${stops.map(s => hubName(s.code)).join(' & ')}`;
    const plusMark   = f.note && !f.note.startsWith('Overnight')
                       ? ` <span class="plus-day">${f.note}</span>` : '';

    return `
<div class="flight-card ${f.tag === 'partner' ? 'flight-card-partner' : f.tag ? 'flight-card-featured' : ''}" data-index="${i}">
  ${f.tag ? `<div class="flight-tag">${tagLabel}</div>` : ''}
  <div class="flight-main">
    <div class="flight-airline">
      ${airlineLogoHtmlBk(f.operator)}
      <span class="flight-nums">${f.segments.map(x => x.flightNo).join('<br>')}</span>
    </div>
    <div class="flight-times">
      <div class="flight-time-point">
        <span class="time-big">${f.depLocal}</span>
        <span class="time-code">${retFrom}</span>
      </div>
      <div class="flight-duration">
        <span class="duration-time">${f.totalTime}</span>
        <div class="duration-bar">
          <div class="duration-dot"></div>
          <div class="duration-line"></div>
          ${stops.map(s => `<div class="duration-hub"><span>${s.code}</span><span class="transit-time">${s.wait}</span></div><div class="duration-line"></div>`).join('')}
          <div class="duration-dot"></div>
        </div>
        <span class="stops-label">${stopsLabel}</span>
      </div>
      <div class="flight-time-point">
        <span class="time-big">${f.arrDest}</span>
        <span class="time-code">${retTo}${plusMark}</span>
      </div>
    </div>
    <div class="flight-price-col">
      <div class="price-from">from</div>
      <div class="price-main">${priceHtmlBk(price)}</div>
      <div class="price-cabin">${cabin}</div>
      <button class="select-btn ret-select-btn" data-index="${i0}" ${price ? '' : 'disabled'}>Select Return</button>
    </div>
  </div>
  <div class="flight-details">
    <span class="flight-aircraft-hint">${f.legsAircraft.join(' · ')}${f.partnerLegs ? ' — includes ' + [...new Set(f.segments.filter(x => x.partner).map(x => x.airline))].join(', ') : ''}</span>
    <button class="details-toggle" data-index="${i}">Flight details ▾</button>
  </div>
  ${renderItinerarySegments(f, selectedKey)}
</div>`;
  }).join('');

  // the header strip and the globe show the top return option, or the one being looked at
  let hoverT = 0;
  const showRet = f => { if (!f || f === window.ROUTE_CARD) return; window.ROUTE_CARD = f; RouteStrip.render(document.getElementById('routeStrip'), f); window.dispatchEvent(new Event('route-card'));
    container.querySelectorAll('.flight-card').forEach(c => c.classList.toggle('is-shown', returnFlights[+c.querySelector('.ret-select-btn')?.dataset.index] === f)); };
  container.querySelectorAll('.flight-card').forEach(c => {
    const f = () => returnFlights[+c.querySelector('.ret-select-btn')?.dataset.index];
    c.addEventListener('mouseenter', () => { clearTimeout(hoverT); hoverT = setTimeout(() => showRet(f()), 280); });
    c.addEventListener('click', () => showRet(f()));
  });
  showRet(returnFlights.find(x => container.querySelector(`.ret-select-btn[data-index="${returnFlights.indexOf(x)}"]`)) || returnFlights[0]);

  // Details toggle
  container.querySelectorAll('.details-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.flight-card');
      const open = card.classList.toggle('expanded');
      btn.textContent = open ? 'Hide details ▴' : 'Flight details ▾';
    });
  });

  // Select return → go to checkout with both legs identified by index
  container.querySelectorAll('.ret-select-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.index);
      const retFlight = returnFlights[idx];
      const p = new URLSearchParams({
        from: fromCode, to: toCode, date: travelDate, cabin, pax: paxCount,
        os: params.get('os') || '', rs: retFlight.sig, ret: retOnDate,
        outFlight, outDep, outArr, outDur, outOp,
        retFrom, retTo,
        retFlight: retFlight.segments.map(x => x.flightNo).join('+'),
        retDep: retFlight.depLocal, retArr: retFlight.arrDest + (retFlight.note ? ' ' + retFlight.note : ''),
        retDur: retFlight.totalTime, retOp: retFlight.operator,
      });
      if (mcAllLegs) p.set('mc', JSON.stringify(mcAllLegs));
      if (carrierFilter) p.set('carrier', carrierFilter);
      if (!withPartners) p.set('partners', '0');
      window.location.href = 'checkout.html?' + p.toString();
    });
  });
}

// ── Init ──────────────────────────────────────────────────────────────────────
renderReturnFlights();
buildCurrencySelector('currencyMount');
window.addEventListener('scroll', () =>
  document.getElementById('navbar')?.classList.toggle('scrolled', window.scrollY > 10));
