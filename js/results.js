// ── Flight results — any city pair, on the searched date (js/journeys.js) ─────────────────────────────
// Scope: ANA site → ANA + Star Alliance partners; JAL site (?carrier=JAL) → JAL + oneworld partners.

const AIRLINE_LOGOS = {
  'ANA': 'assets/ana-tail.png', 'Air Canada': 'assets/air-canada.png', 'EVA Air': 'assets/eva-air.png', 'ITA Airways': 'assets/ita-airways.png',
  'United': 'assets/united.png', 'United Airlines': 'assets/united.png', 'Air China': 'assets/air-china.png', 'Asiana': 'assets/asiana.png',
  'Swiss': 'assets/swiss.png', 'SWISS': 'assets/swiss.png', 'Swiss International Air Lines': 'assets/swiss.png', 'Turkish Airlines': 'assets/turkish.png',
  'Austrian Airlines': 'assets/austrian.png', 'Austrian': 'assets/austrian.png', 'Air New Zealand': 'assets/air-new-zealand.png',
  'LOT Polish': 'assets/lot-polish.png', 'LOT Polish Airlines': 'assets/lot-polish.png', 'Air India': 'assets/air-india.png',
  'Thai Airways': 'assets/thai-airways.webp', 'Thai Airways International': 'assets/thai-airways.webp', 'Singapore Airlines': 'assets/singapore-airlines.webp', 'Lufthansa': 'assets/lufthansa.png',
  // oneworld partners + JAL (official logos, cropped to the symbol: assets/oneworld/)
  'JAL':'assets/oneworld/jal.svg','Japan Airlines':'assets/oneworld/jal.svg',
  'American Airlines':'assets/oneworld/american-airlines.svg','American':'assets/oneworld/american-airlines.svg',
  'British Airways':'assets/oneworld/british-airways.svg','Iberia':'assets/oneworld/iberia.svg','Finnair':'assets/oneworld/finnair.svg',
  'Qatar Airways':'assets/oneworld/qatar-airways.svg','Qantas':'assets/oneworld/qantas.svg','Fiji Airways':'assets/oneworld/fiji-airways.svg',
  'WestJet':'assets/oneworld/westjet.svg','Hawaiian Airlines':'assets/oneworld/hawaiian-airlines.svg','Hawaiian Airlines (Alaska)':'assets/oneworld/hawaiian-airlines.svg',
  'Cathay Pacific':'assets/oneworld/cathay-pacific.svg','Malaysia Airlines':'assets/oneworld/malaysia-airlines.svg','SriLankan Airlines':'assets/oneworld/srilankan-airlines.svg',
};
const AIRLINE_SHORT = {
  'ANA': 'NH', 'JAL': 'JL', 'Japan Airlines': 'JL', 'United Airlines': 'UA', 'American Airlines': 'AA', 'British Airways': 'BA', 'Finnair': 'AY', 'Iberia': 'IB',
  'Qantas': 'QF', 'Cathay Pacific': 'CX', 'Malaysia Airlines': 'MH', 'Qatar Airways': 'QR', 'Alaska Airlines': 'AS', 'Hawaiian Airlines': 'HA', 'WestJet': 'WS',
  'Fiji Airways': 'FJ', 'SriLankan Airlines': 'UL', 'Royal Jordanian': 'RJ', 'Air Canada': 'AC', 'Lufthansa': 'LH', 'Swiss International Air Lines': 'LX',
  'Austrian Airlines': 'OS', 'Turkish Airlines': 'TK', 'EgyptAir': 'MS', 'Ethiopian Airlines': 'ET', 'Air New Zealand': 'NZ', 'Singapore Airlines': 'SQ',
  'Thai Airways': 'TG', 'EVA Air': 'BR', 'Air China': 'CA', 'Shenzhen Airlines': 'ZH', 'Air India': 'AI', 'Asiana Airlines': 'OZ', 'ITA Airways': 'AZ', 'LOT Polish Airlines': 'LO',
};
function airlineShort(name) { return AIRLINE_SHORT[name] || name.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase(); }
function makeLogoBox(name, small = false) {
  const img = AIRLINE_LOGOS[name], cls = small ? 'airline-logo-box-sm' : 'airline-logo-box';
  if (img) return `<div class="${cls}" style="background:transparent;padding:2px;"><img src="${img}" alt="${name}" style="width:100%;height:100%;object-fit:contain;border-radius:6px;"></div>`;
  if (name === 'JAL') return `<div class="${cls}" style="background:#C8102E;color:#fff;">JL</div>`;
  return `<div class="${cls}">${airlineShort(name)}</div>`;
}
function airlineLogoHtml(operator) {
  const parts = operator.split('/').map(s => s.trim());
  return parts.length > 1 ? `<div class="airline-logos-dual">${makeLogoBox(parts[0], true)}${makeLogoBox(parts[1], true)}</div>` : makeLogoBox(parts[0], false);
}

const params     = new URLSearchParams(window.location.search);
const fromCode   = JOURNEYS.normCode(params.get('from') || '');
const toCode     = JOURNEYS.normCode(params.get('to') || '');
const travelDate = params.get('date') || '';
const retDate    = params.get('ret') || '';
const tripType   = params.get('trip') || (retDate ? 'round' : 'round');
const cabin      = params.get('cabin') || 'Economy';
const paxCount   = parseInt(params.get('pax')) || 1;
const mcParam    = params.get('mc');
const scope      = params.get('carrier') === 'JAL' ? 'JAL' : 'ANA';
let withPartners = params.get('partners') !== '0';
let mcLegs = null, mcPicks = [];
try { if (mcParam) mcLegs = JSON.parse(mcParam); mcPicks = JSON.parse(params.get('picks') || '[]'); } catch (e) {}
// multi-city: this page is shown once per flight (leg = which one); the flights already chosen travel in `picks`
const isMC = !!(mcLegs && mcLegs.length > 1);
const mcLeg = isMC ? Math.min(mcLegs.length - 1, parseInt(params.get('leg') || '0') || 0) : 0;
const BRAND = scope === 'JAL' ? { name: 'JAL', alliance: 'oneworld', color: '#C8102E', home: 'jal.html' } : { name: 'ANA', alliance: 'Star Alliance', color: '#0B3D91', home: 'index.html' };

// language: js/i18n.js (EN / 日本語 switch, remembered across pages)
window.addEventListener('scroll', () => document.getElementById('navbar')?.classList.toggle('scrolled', window.scrollY > 10));

const fromAp = AIRPORTS[fromCode] || { city: fromCode, name: fromCode };
const toAp   = AIRPORTS[toCode]   || { city: toCode,   name: toCode   };
const cabinKey = { 'Economy': 'e', 'Premium Economy': 'pe', 'Business': 'bc', 'First Class': 'fc' };
const selectedKey = cabinKey[cabin] || 'e';
const fmtDate = d => d ? new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : 'Select date';

// ── search ──
let result = null, flights = [];
const view = { stops: 'any', sort: 'best' };
function runSearch() {
  result = JOURNEYS.search(fromCode, toCode, { date: travelDate || undefined, scope, partners: withPartners, cabinKey: selectedKey });
  flights = result.cards;
}
runSearch();

// ── header ──
function renderHeader() {
  const el = document.getElementById('routeHeader'); if (!el) return;
  const mcBanner = isMC ? `
    <div class="mc-results-banner">
      <span class="mc-results-label" ${I18N.both('✈ MULTI-CITY JOURNEY', '✈ 複数都市の旅程')}>✈ MULTI-CITY JOURNEY</span>
      <div class="mc-results-legs">${mcLegs.map((l, i) => `<div class="mc-results-leg${i === mcLeg ? ' now' : i < mcLeg ? ' done' : ''}"><span class="mc-results-num">${i < mcLeg ? '✓' : i + 1}</span>
        <span ${I18N.both(`${I18N.city(l.from, 'en')} (${l.from}) → ${I18N.city(l.to, 'en')} (${l.to})`, `${I18N.city(l.from, 'jp')} (${l.from}) → ${I18N.city(l.to, 'jp')} (${l.to})`)}>${I18N.city(l.from)} (${l.from}) → ${I18N.city(l.to)} (${l.to})</span>${l.date ? `<span class="mc-results-date">${l.date}</span>` : ''}</div>`).join('')}</div>
      <span class="mc-results-note" ${I18N.both(`Choose flight ${mcLeg + 1} of ${mcLegs.length}`, `${mcLegs.length}区間中 ${mcLeg + 1}区間目を選択`)}>${I18N.t(`Choose flight ${mcLeg + 1} of ${mcLegs.length}`, `${mcLegs.length}区間中 ${mcLeg + 1}区間目を選択`)}</span>
    </div>` : '';
  el.innerHTML = mcBanner + `
    <div class="route-head-cities"><span ${I18N.both(I18N.city(fromCode, 'en'), I18N.city(fromCode, 'jp'))}>${I18N.city(fromCode)}</span><em ${I18N.both('to', '→')}>${I18N.t('to', '→')}</em><span ${I18N.both(I18N.city(toCode, 'en'), I18N.city(toCode, 'jp'))}>${I18N.city(toCode)}</span></div>
    <div id="routeStrip"></div>
    <div class="route-meta">
      <span>${fmtDate(travelDate)}</span>
      ${retDate && tripType !== 'oneway' && !mcLegs ? `<span class="dot">·</span><span>Return ${fmtDate(retDate)}</span>` : ''}
      <span class="dot">·</span><span>${tripType === 'oneway' ? 'One way' : mcLegs ? 'Multi-city' : 'Round trip'}</span>
      <span class="dot">·</span><span>${cabin}</span>
      <span class="dot">·</span><span>${paxCount} passenger${paxCount > 1 ? 's' : ''}</span>
      <a href="${BRAND.home}" class="modify-link" data-en="Modify search" data-jp="検索を変更">Modify search</a>
    </div>`;
}

// the itinerary shown in the header strip and on the globe: the top result, or the one the user is looking at
// (multi-city: the whole trip — flights already chosen, this one, and the ones still to choose)
let shownCard = null;
const pickedCards = isMC ? mcLegs.slice(0, mcLeg).map((l, i) => JOURNEYS.find(l.from, l.to, { date: l.date || undefined, scope, partners: withPartners, cabinKey: selectedKey }, mcPicks[i])) : [];
function showCard(f) {
  if (!f || f === shownCard) return;
  shownCard = f; window.ROUTE_CARD = isMC ? { journeys: mcLegs.map((l, i) => ({ ...l, card: i < mcLeg ? pickedCards[i] : i === mcLeg ? f : null })) } : f;
  RouteStrip.render(document.getElementById('routeStrip'), window.ROUTE_CARD);
  window.dispatchEvent(new Event('route-card'));
  document.querySelectorAll('.flight-card').forEach(c => c.classList.toggle('is-shown', flights[+c.dataset.index] === f));
}

// ── toolbar: stops, partners, sort ──
function renderToolbar() {
  let bar = document.getElementById('resultsToolbar');
  if (!bar) {
    bar = document.createElement('div'); bar.id = 'resultsToolbar'; bar.className = 'results-toolbar';
    const list = document.getElementById('flightList'); list.parentNode.insertBefore(bar, list);
  }
  const chip = (k, v, label) => `<button class="rt-chip ${view[k] === v ? 'on' : ''}" data-k="${k}" data-v="${v}">${label}</button>`;
  bar.innerHTML = `
    <div class="rt-group"><span class="rt-label">Stops</span>${chip('stops', 'any', 'Any')}${chip('stops', '0', 'Nonstop')}${chip('stops', '1', 'Up to 1 stop')}</div>
    <div class="rt-group"><span class="rt-label">Sort</span>${chip('sort', 'best', 'Best')}${chip('sort', 'dep', 'Departure')}${chip('sort', 'time', 'Duration')}${chip('sort', 'price', 'Price')}</div>
    <label class="rt-toggle"><input type="checkbox" id="rtPartners" ${withPartners ? 'checked' : ''}> Include ${BRAND.alliance} partner flights</label>`;
  bar.querySelectorAll('.rt-chip').forEach(b => b.addEventListener('click', () => { view[b.dataset.k] = b.dataset.v; renderToolbar(); renderFlights(); }));
  bar.querySelector('#rtPartners').addEventListener('change', e => { withPartners = e.target.checked; runSearch(); renderHeader(); renderToolbar(); shownCard = null; renderFlights(); });
}

function priceHtml(yen) { return yen ? `<span class="price-yen" data-yen="${yen}">${formatCurrency(yen)}</span>` : '<span class="no-avail">N/A</span>'; }

function visibleFlights() {
  let list = flights.slice();
  if (view.stops === '0') list = list.filter(f => f.direct);
  if (view.stops === '1') list = list.filter(f => f.segments.length <= 2);
  const by = { dep: (a, b) => a._dep - b._dep, time: (a, b) => a._total - b._total, best: (a, b) => a._score - b._score,
    price: (a, b) => (a.prices[selectedKey] || 1e12) - (b.prices[selectedKey] || 1e12) };
  return list.sort(by[view.sort] || by.best);
}

// what the cabin looks like on each flight of the itinerary
function cabinNote(f) {
  const plan = f.cabinPlans[selectedKey];
  if (!f.prices[selectedKey]) {
    const avail = ['fc', 'bc', 'pe', 'e'].filter(k => f.prices[k]).map(k => ({ fc: 'First', bc: 'Business', pe: 'Premium Economy', e: 'Economy' })[k]);
    return `<span class="cabin-note cabin-note-na">${cabin} isn't offered on ${f.direct ? 'this aircraft' : 'the main flight of this trip'} · available: ${avail.join(', ')}</span>`;
  }
  if (!plan) return '';
  const names = f.segments.map((s, i) => s.cabinNames[plan[i]]);
  const want = { fc: 'First', bc: 'Business', pe: 'Premium Economy', e: 'Economy' }[selectedKey];
  if (names.every(n => n === want)) return '';
  return `<span class="cabin-note">Mixed cabin: ${f.segments.map((s, i) => `${names[i]} on ${s.flightNo}`).join(' · ')}</span>`;
}

function renderFlights() {
  const container = document.getElementById('flightList'); if (!container) return;
  const list = visibleFlights();
  if (!flights.length) {
    const near = (result.near || []).map(d => {
      const p = new URLSearchParams(params); p.set('date', d);
      return `<a href="results.html?${p}" class="near-date-btn">${new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</a>`;
    }).join('');
    container.innerHTML = `
      <div class="no-results">
        <div class="no-results-icon">${near ? '📅' : '✈'}</div>
        <h3>${near ? `No ${BRAND.name} flights on ${fmtDate(travelDate)}` : `${BRAND.name} doesn't connect these cities`}</h3>
        <p>${near ? `<strong>${fromAp.city} → ${toAp.city}</strong> doesn't operate that day${withPartners ? '' : ' on ' + BRAND.name + ' metal'}. Nearest dates with seats:` :
          `There's no ${BRAND.name}${withPartners ? ' or ' + BRAND.alliance : ''} itinerary between <strong>${fromAp.city}</strong> and <strong>${toAp.city}</strong> with up to two connections.`}</p>
        ${near ? `<div class="near-dates">${near}</div>` : ''}
        ${!withPartners ? `<p style="margin-top:10px;font-size:13px;">Tip: turn on ${BRAND.alliance} partner flights above for more options.</p>` : ''}
        <a href="${BRAND.home}" class="no-results-btn">New Search</a>
      </div>`;
    return;
  }
  if (!list.length) { container.innerHTML = `<div class="no-results"><h3>No flights match these filters</h3><p>Try "Any" stops.</p></div>`; return; }
  const tagLabel = f => f.tag === 'recommended' ? '⭐ Recommended' : f.tag === 'best value' ? '💰 Best Value' : f.tag === 'partner' ? `✈ ${f._partner || BRAND.alliance + ' partner'}` :
    f.tag === 'freedom' ? '🌎 Fifth-freedom flight' : '';
  // the chosen day only connects with a long wait in Tokyo: point to nearby days with a short connection
  const betterHTML = (result.better || []).length ? `<div class="better-dates"><span ${I18N.both(`⏱ Every option on ${fmtDate(travelDate)} has a long wait in Tokyo. Shorter connections on:`, `⏱ ${travelDate.replace(/-/g, '/')}はどの便も東京での乗り継ぎ時間が長くなります。乗り継ぎが短い日：`)}>${I18N.t(`⏱ Every option on ${fmtDate(travelDate)} has a long wait in Tokyo. Shorter connections on:`, `⏱ ${travelDate.replace(/-/g, '/')}はどの便も東京での乗り継ぎ時間が長くなります。乗り継ぎが短い日：`)}</span>
      ${result.better.map(d => { const p = new URLSearchParams(params); p.set('date', d); return `<a href="results.html?${p}" class="near-date-btn" ${I18N.both(I18N.date(d), new Date(d + 'T12:00:00').toLocaleDateString('ja-JP', { month: 'short', day: 'numeric', weekday: 'short' }))}>${I18N.date(d)}</a>`; }).join('')}</div>` : '';
  container.innerHTML = betterHTML + list.map(f => {
    const i = flights.indexOf(f), stops = f.layovers;
    const hubName = c => c === 'NRT' ? 'Tokyo Hub' : c === 'KIX' ? 'Osaka Hub' : (AIRPORTS[c]?.city || c);
    const stopsLabel = f.direct ? 'Nonstop' : `${stops.length} stop${stops.length > 1 ? 's' : ''} · via ${stops.map(s => hubName(s.code)).join(' & ')}`;
    const plusMark = f.note ? ` <span class="plus-day">${f.note}</span>` : '';
    const partnerLine = f.partnerLegs ? `<span class="partner-line">Includes ${[...new Set(f.segments.filter(s => s.partner).map(s => s.airline))].join(', ')} · ${BRAND.alliance}</span>` : '';
    return `
    <div class="flight-card ${f.tag === 'partner' ? 'flight-card-partner' : f.tag ? 'flight-card-featured' : ''}" data-index="${i}">
      ${f.tag ? `<div class="flight-tag">${tagLabel(f)}</div>` : ''}
      <div class="flight-main">
        <div class="flight-airline">${airlineLogoHtml(f.operator)}<span class="flight-nums">${f.segments.map(s => s.flightNo).join('<br>')}</span></div>
        <div class="flight-times">
          <div class="flight-time-point"><span class="time-big">${f.depLocal}</span><span class="time-code">${fromCode}</span></div>
          <div class="flight-duration">
            <span class="duration-time">${f.totalTime}</span>
            <div class="duration-bar"><div class="duration-dot"></div><div class="duration-line"></div>
              ${stops.map(s => `<div class="duration-hub"><span>${s.code}</span><span class="transit-time">${s.wait}</span></div><div class="duration-line"></div>`).join('')}
              <div class="duration-dot"></div></div>
            <span class="stops-label">${stopsLabel}</span>
          </div>
          <div class="flight-time-point"><span class="time-big">${f.arrDest}</span><span class="time-code">${toCode}${plusMark}</span></div>
        </div>
        <div class="flight-price-col">
          <div class="price-from">${paxCount > 1 ? 'per person' : 'one way'}</div>
          <div class="price-main">${priceHtml(f.prices[selectedKey])}</div>
          <div class="price-cabin">${cabin}</div>
          <button class="select-btn" data-index="${i}" ${f.prices[selectedKey] ? '' : 'disabled'}>Select</button>
        </div>
      </div>
      <div class="flight-details">
        <span class="flight-aircraft-hint">${f.legsAircraft.join(' · ')}${partnerLine ? ' — ' + partnerLine : ''}${cabinNote(f)}</span>
        <button class="details-toggle">Flight details ▾</button>
      </div>
      ${renderItinerarySegments(f, selectedKey)}
    </div>`;
  }).join('');
  // hovering (or tapping) a result shows that itinerary in the header strip and on the globe
  let hoverT = 0;
  container.querySelectorAll('.flight-card').forEach(c => {
    c.addEventListener('mouseenter', () => { clearTimeout(hoverT); hoverT = setTimeout(() => showCard(flights[+c.dataset.index]), 280); });
    c.addEventListener('click', () => showCard(flights[+c.dataset.index]));
  });
  shownCard = null; showCard(list[0]);
  container.querySelectorAll('.details-toggle').forEach(btn => btn.addEventListener('click', () => {
    const open = btn.closest('.flight-card').classList.toggle('expanded');
    btn.textContent = open ? 'Hide details ▴' : 'Flight details ▾';
  }));
  container.querySelectorAll('.select-btn').forEach(btn => btn.addEventListener('click', () => {
    const f = flights[+btn.dataset.index];
    if (isMC) {
      const picks = [...mcPicks.slice(0, mcLeg), f.sig], next = mcLeg + 1;
      const q = new URLSearchParams({ cabin, pax: paxCount, mc: mcParam, picks: JSON.stringify(picks) });
      if (scope === 'JAL') q.set('carrier', 'JAL');
      if (!withPartners) q.set('partners', '0');
      if (next < mcLegs.length) {
        const L = mcLegs[next];
        q.set('from', L.from); q.set('to', L.to); q.set('date', L.date || ''); q.set('leg', next);
        window.location.href = 'results.html?' + q.toString();
      } else {
        q.set('from', mcLegs[0].from); q.set('to', mcLegs[0].to); q.set('date', mcLegs[0].date || '');
        window.location.href = 'checkout.html?' + q.toString();
      }
      return;
    }
    const p = new URLSearchParams({ from: fromCode, to: toCode, date: travelDate || f.depDate, cabin, pax: paxCount, os: f.sig,
      outFlight: f.segments.map(s => s.flightNo).join('+'), outDep: f.depLocal, outArr: f.arrDest + (f.note ? ' ' + f.note : ''), outDur: f.totalTime, outOp: f.operator });
    if (scope === 'JAL') p.set('carrier', 'JAL');
    if (!withPartners) p.set('partners', '0');
    if (retDate) p.set('ret', retDate);
    p.set('trip', tripType);
    if (mcParam) p.set('mc', mcParam);
    window.location.href = (tripType === 'oneway' && !mcParam ? 'checkout.html?' : 'booking.html?') + p.toString();
  }));
}

renderHeader();
renderToolbar();
renderFlights();
buildCurrencySelector('currencyMount');
