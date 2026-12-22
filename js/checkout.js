// ── URL params ──────────────────────────────────────────────────────────────
const params      = new URLSearchParams(window.location.search);
const fromCode     = JOURNEYS.normCode(params.get('from') || '');
const toCode       = JOURNEYS.normCode(params.get('to')   || '');
const scope        = params.get('carrier') === 'JAL' ? 'JAL' : 'ANA';
const partnersOn   = params.get('partners') !== '0';
const outSig       = params.get('os') || '';
const retSig       = params.get('rs') || '';
const retDateParam = params.get('ret') || '';
const oneWay       = params.get('trip') === 'oneway' && !retSig;
const travelDate   = params.get('date')     || '';
const cabin        = params.get('cabin')    || 'Economy';
const paxCount     = Math.max(1, Math.min(6, parseInt(params.get('pax')) || 1));
const fi           = parseInt(params.get('fi') || '0');
const outFlightNum = params.get('outFlight')|| '';
const outDep       = params.get('outDep')   || '';
const outArr       = params.get('outArr')   || '';
const outDur       = params.get('outDur')   || '';
const outOp        = params.get('outOp')    || 'ANA';
const ri           = parseInt(params.get('ri') || '0');
const retFrom      = params.get('retFrom')  || toCode;
const retTo        = params.get('retTo')    || fromCode;
const retFlightNum = params.get('retFlight')|| '';
const retDep       = params.get('retDep')   || '';
const retArr       = params.get('retArr')   || '';
const retDur       = params.get('retDur')   || '';
const retOp        = params.get('retOp')    || 'ANA';


const CABIN_KEY_MAP = { 'Economy':'e', 'Premium Economy':'pe', 'Business':'bc', 'First Class':'fc' };
const cabinKey = CABIN_KEY_MAP[cabin] || 'e';

// the exact itineraries picked on the results / return pages (matched by signature, so the fare is the one shown there)
const pick = (f, t, date, sig) => {
  if (!f || !t) return null;
  const o = { date: date || undefined, scope, partners: partnersOn, cabinKey };
  return (sig && JOURNEYS.find(f, t, o, sig)) || JOURNEYS.search(f, t, { ...o, findNear: false }).cards[0] || null;
};
// the trip as a list of journeys: one way, outbound + return, or every flight of a multi-city trip
// (multi-city: mc = the legs searched, picks = the signature chosen for each on the results page)
let mcList = null, picks = null;
try { mcList = JSON.parse(params.get('mc') || 'null'); picks = JSON.parse(params.get('picks') || 'null'); } catch (e) {}
const isMC = !!(mcList && mcList.length > 1 && picks && picks.length === mcList.length);
const TRIP = isMC
  ? mcList.map((l, i) => ({ id: 'j' + i, label: 'Flight ' + (i + 1), labelJp: (i + 1) + '区間目', from: l.from, to: l.to, date: l.date, card: pick(l.from, l.to, l.date, picks[i]) }))
  : [{ id: 'out', label: 'Outbound', labelJp: '往路', from: fromCode, to: toCode, date: travelDate, card: pick(fromCode, toCode, travelDate, outSig) },
     ...(oneWay ? [] : [{ id: 'ret', label: 'Return', labelJp: '復路', from: retFrom, to: retTo, date: retDateParam, card: pick(retFrom, retTo, retDateParam, retSig) }])];
TRIP.forEach(j => {
  const c = j.card;
  j.price = c ? (c.prices[cabinKey] || 0) : 0;
  j.flightNum = c ? c.segments.map(x => x.flightNo).join('+') : (j.id === 'ret' ? retFlightNum : outFlightNum);
  j.dep = c ? c.depLocal : (j.id === 'ret' ? retDep : outDep);
  j.arr = c ? c.arrDest + (c.note ? ' ' + c.note : '') : (j.id === 'ret' ? retArr : outArr);
  j.dur = c ? c.totalTime : (j.id === 'ret' ? retDur : outDur);
  j.operator = c ? c.operator : (j.id === 'ret' ? retOp : outOp);
});
const outFlightObj = TRIP[0].card, retFlightObj = !isMC && TRIP[1] ? TRIP[1].card : null;
const havePrices   = TRIP.every(j => j.card);
const perPersonPrice = havePrices ? TRIP.reduce((a, j) => a + j.price, 0) : null;
const totalPrice     = havePrices ? perPersonPrice * paxCount : null;

function priceOrContact(v) { return v != null ? formatCurrency(v) : 'Contact ' + scope; }

// ── Seats: one map per flight, built from the Cabin Layout Studio designs (js/fleet-config.js) ──────────────
// Each leg shows only the cabin actually booked on it (card.cabinPlans), so a Business trip with a domestic
// add-on shows Business on the long-haul and ANA Premium Class / Class J on the domestic flight. Partner
// flights get no map: their seats are chosen with the operating airline.
const CABIN_NAMES = { fc: 'First', bc: 'Business', pe: 'Premium Economy', e: 'Economy' };
const CLS_KEY = { first: 'fc', business: 'bc', premium: 'pe', economy: 'e' };
const STUDIO = (typeof FLEET_CONFIG !== 'undefined' && FLEET_CONFIG.types) ? FLEET_CONFIG.types.filter(t => t.classes && t.classes.length) : [];
const studioFor = seg => {
  const own = STUDIO.filter(t => t.carrier === seg.operator);
  if (seg.acCode != null) {
    const hit = own.find(t => t.code === seg.acCode) || STUDIO.find(t => t.code === seg.acCode);
    if (hit) return hit;
  }
  // domestic flights carry an aircraft name instead of a Studio code
  const n = (seg.aircraft || '').replace(/^Boeing |^Airbus /, '');
  const dom = own.filter(t => /DOM/.test(t.group));
  // same aircraft name: a domestic flight looks at the domestic designs first, an international one at the others
  const intl = own.filter(t => !/DOM/.test(t.group)), first = seg.domestic ? dom : intl;
  const nm = t => n && t.design && t.design.startsWith(n.replace(/^B/, ''));
  const byName = first.find(nm) || own.find(nm);
  if (byName) return byName;
  const wide = /777|787|767|A350|A330|747/.test(n);
  if (wide) return dom[0] || own[0] || null;
  // narrowbody (A321, A320, 737, E190 …): a generic 2-2 + 3-3 cabin
  return { design: (seg.aircraft || 'Narrowbody') + ' (standard layout)', classes: [{ cls: 'business', abreast: '2-2', rows: 2 }, { cls: 'premium', abreast: '2-2', rows: 3 }, { cls: 'economy', abreast: '3-3', rows: 24 }], generic: true };
};
const LETTERS = {
  '1-1-1': [['A'], ['D'], ['K']], '1-2-1': [['A'], ['E', 'F'], ['K']], '2-2': [['A', 'C'], ['D', 'F']], '2-3': [['A', 'C'], ['D', 'E', 'F']],
  '2-3-2': [['A', 'C'], ['D', 'E', 'F'], ['H', 'K']], '2-4-2': [['A', 'C'], ['D', 'E', 'F', 'G'], ['H', 'K']], '3-3': [['A', 'B', 'C'], ['D', 'E', 'F']],
  '3-3-3': [['A', 'B', 'C'], ['D', 'E', 'F'], ['H', 'J', 'K']], '3-4-3': [['A', 'B', 'C'], ['D', 'E', 'F', 'G'], ['H', 'J', 'K']],
};
const lettersFor = ab => LETTERS[ab] || (() => { const L = 'ABCDEFGHJK'.split(''); let i = 0; return ab.split('-').map(n => Array.from({ length: +n }, () => L[i++])); })();

// seat fees (per seat, per flight): premium spots cost extra in Economy / Premium Economy on international flights
function seatFee(seg, key, kind) {
  if (seg.domestic || key === 'fc' || key === 'bc') return 0;
  const long = (seg.km || 0) >= 3000;
  if (key === 'pe') return kind === 'front' ? (long ? 6000 : 3000) : 0;
  return kind === 'legroom' ? (long ? 12000 : 5000) : kind === 'front' ? (long ? 5000 : 2500) : 0;
}

function buildSeatPlan(seg, key) {
  const des = studioFor(seg); if (!des) return null;
  let row = 1; const zones = [];
  des.classes.forEach(c => {
    const k = CLS_KEY[c.cls], cols = lettersFor(c.abreast), rows = [];
    for (let r = 0; r < c.rows; r++, row++) { if (row === 13) row++; rows.push(row); }
    zones.push({ key: k, cols, rows, product: c.product || '' });
  });
  const mine = zones.filter(z => z.key === key);
  if (!mine.length) return null;
  const seats = [];       // {id,row,col,kind,fee}
  mine.forEach((z, zi) => z.rows.forEach((r, ri) => z.cols.flat().forEach(col => {
    const kind = ri === 0 ? 'legroom' : (zi === 0 && ri <= 2 ? 'front' : 'std');
    const kk = key === 'pe' && ri === 0 ? 'front' : kind;
    seats.push({ id: r + col, row: r, col, kind: kk, fee: seatFee(seg, key, kk) });
  })));
  return { design: des.design, generic: !!des.generic, zones: mine, seats, byId: Object.fromEntries(seats.map(x => [x.id, x])) };
}

function seededShuffle(arr, seedStr) {
  let h = 0;
  for (let i = 0; i < seedStr.length; i++) h = (Math.imul(31, h) + seedStr.charCodeAt(i)) | 0;
  function rand() { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }
  return arr.map(v => ({ v, k: rand() })).sort((a, b) => a.k - b.k).map(x => x.v);
}

// every flight of the trip, outbound then return
const SEAT_LEGS = [];
TRIP.map(j => [j.id, j.label, j.card]).forEach(([dir, label, card]) => {
  if (!card) return;
  const plan = card.cabinPlans?.[cabinKey] || card.segments.map(() => cabinKey);
  card.segments.forEach((seg, i) => {
    const key = plan[i] || cabinKey, id = dir + i;
    const L = { id, dir, label, idx: i, count: card.segments.length, seg, key,
      cabinLabel: seg.cabinNames?.[key] || CABIN_NAMES[key], partner: seg.partner || !seg.own };
    if (!L.partner) {
      L.plan = buildSeatPlan(seg, key);
      if (L.plan) {
        const ids = L.plan.seats.map(x => x.id);
        L.unavailable = new Set(seededShuffle(ids, id + seg.flightNo + (seg.depDate || '')).slice(0, Math.round(ids.length * 0.32)));
      }
    }
    L.assigned = Array(paxCount).fill(null); L.active = 0;
    SEAT_LEGS.push(L);
  });
});
const seatFeesTotal = () => SEAT_LEGS.reduce((s, L) => s + L.assigned.reduce((a, id) => a + (id && L.plan ? L.plan.byId[id]?.fee || 0 : 0), 0), 0);
const grandTotal = () => totalPrice == null ? null : totalPrice + seatFeesTotal();

// ── Step bar ────────────────────────────────────────────────────────────────
const STEPS = isMC ? [...TRIP.map(j => j.label), 'Seats', 'Passengers', 'Payment'] : ['Outbound Flight', oneWay ? 'One Way' : 'Return Flight', 'Seats', 'Passengers', 'Payment'];
const S0 = STEPS.length - 3;   // index of the Seats step: the flight steps before it are done
let currentStep = S0; // 0-based index into STEPS; items before this render as done

function renderStepBar() {
  const bar = document.getElementById('stepBar');
  bar.innerHTML = STEPS.map((label, i) => {
    const cls = i < currentStep ? 'done' : i === currentStep ? 'active' : '';
    const num = i < currentStep ? '✓' : (i + 1);
    return `<div class="bstep ${cls}"><div class="bstep-num">${num}</div><span>${label}</span></div>`;
  }).join('');
}

function renderTripSummary() {
  const el = document.getElementById('tripSummary');
  const fees = seatFeesTotal();
  el.innerHTML = `
    <div class="co-summary-legs">
      ${TRIP.map(j => `<div>
        <div class="co-leg-label">${j.label}</div>
        <div class="co-leg-route">${j.from} → ${j.to}</div>
        <div class="co-leg-meta">${j.flightNum.replace(/\+/g, ' + ')} · ${j.dep} → ${j.arr} · ${j.dur}</div>
      </div>`).join('')}
    </div>
    <div class="co-summary-total">
      <div class="co-summary-total-lbl">${paxCount} Passenger${paxCount > 1 ? 's' : ''} · ${cabin}${fees ? ' · incl. seats ' + formatCurrency(fees) : ''}</div>
      <div class="co-summary-total-val">${priceOrContact(grandTotal())}</div>
    </div>
  `;
}

// ── Step 1: Seats ──────────────────────────────────────────────────────────
const feeTag = f => f ? '+' + formatCurrency(f) : 'Free';
const feeAmt = f => f ? formatCurrency(f) : 'none';
function renderSeatLeg(L) {
  const s = L.seg;
  const head = `<div class="seat-leg-title">${L.label}${L.count > 1 ? ` · ${isMC ? 'segment' : 'Flight'} ${L.idx + 1} of ${L.count}` : ''}
      <span>${s.from} → ${s.to} · ${s.flightNo} · ${s.depDate ? fmtSeatDate(s.depDate) + ' · ' : ''}${s.aircraft || ''} · ${L.cabinLabel}</span></div>`;
  if (L.partner) {
    return `<div class="seat-map-wrap seat-partner">${head}
      <div class="seat-partner-note"><b>Seats on this flight are assigned by ${s.airline}.</b> ${s.airline} operates ${s.flightNo}, so seat selection isn't available here. Once your booking is confirmed, choose seats on the ${s.airline} website or app with your booking reference, or ask at check-in. Your ${L.cabinLabel} cabin is confirmed.</div></div>`;
  }
  if (!L.plan) {
    return `<div class="seat-map-wrap">${head}<div class="seat-partner-note">A seat map isn't available for this aircraft yet — seats in ${L.cabinLabel} will be assigned at check-in at no charge.</div></div>`;
  }
  const chips = L.assigned.map((id, i) => {
    const cls = ['seat-pax-chip']; if (L.active === i) cls.push('active'); if (id) cls.push('filled');
    return `<button type="button" class="${cls.join(' ')}" data-leg="${L.id}" data-pax="${i}">P${i + 1}${id ? ' · ' + id : ''}</button>`;
  }).join('');
  const zones = L.plan.zones.map((z, zi) => {
    const rows = z.rows.map(r => {
      const groups = z.cols.map(g => g.map(col => {
        const id = r + col, st = L.plan.byId[id], un = L.unavailable.has(id), who = L.assigned.indexOf(id);
        const cls = ['seat-btn']; if (un) cls.push('seat-unavail'); else if (who !== -1) cls.push('seat-taken'); else if (st.fee) cls.push(st.kind === 'legroom' ? 'seat-exit' : 'seat-front');
        if (L.key === 'fc' || L.key === 'bc') cls.push('seat-suite');
        return `<button type="button" class="${cls.join(' ')}" data-leg="${L.id}" data-seat="${id}" ${un ? 'disabled' : ''} title="${id} · ${un ? 'Occupied' : feeTag(st.fee)}">${who !== -1 ? 'P' + (who + 1) : col}</button>`;
      }).join(''));
      return `<div class="seat-row"><span class="seat-row-num">${r}</span>${groups.map(g => `<div class="seat-group">${g}</div>`).join('<div class="seat-aisle"></div>')}<span class="seat-row-num"></span></div>`;
    }).join('');
    return (zi ? '<div class="seat-exit-row"><span>EXIT</span><i></i><span>EXIT</span></div>' : '') + rows;
  }).join('');
  const fees = L.plan.seats.map(x => x.fee).filter(Boolean), legFee = L.assigned.reduce((a, id) => a + (id ? L.plan.byId[id].fee : 0), 0);
  const kinds = [...new Set(L.plan.seats.filter(x => x.fee).map(x => x.kind))];
  const priceOf = k => feeTag(L.plan.seats.find(x => x.kind === k && x.fee)?.fee || 0);
  return `
  <div class="seat-map-wrap">
    <div class="seat-map-head">${head}<div class="seat-pax-chips">${chips}</div></div>
    <div class="seat-design">${L.plan.generic ? 'Standard layout' : 'Cabin Studio design'}: ${L.plan.design} · ${L.cabinLabel}${L.plan.zones[0].product ? ' · ' + L.plan.zones[0].product : ''}</div>
    <div class="seat-grid"><div class="seat-nose">FRONT</div>${zones}</div>
    <div class="seat-legend">
      <div class="seat-legend-item"><div class="seat-legend-swatch"></div> ${fees.length ? 'Standard · Free' : 'Available · included in your fare'}</div>
      ${kinds.includes('front') ? `<div class="seat-legend-item"><div class="seat-legend-swatch front"></div> Preferred (front) · ${priceOf('front')}</div>` : ''}
      ${kinds.includes('legroom') ? `<div class="seat-legend-item"><div class="seat-legend-swatch exit"></div> Extra legroom · ${priceOf('legroom')}</div>` : ''}
      <div class="seat-legend-item"><div class="seat-legend-swatch taken"></div> Your selection</div>
      <div class="seat-legend-item"><div class="seat-legend-swatch unavail"></div> Occupied</div>
      <div class="seat-leg-fee">Seat fees this flight: <b>${feeAmt(legFee)}</b></div>
    </div>
  </div>`;
}
const fmtSeatDate = d => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

function autoFillSeats() {
  SEAT_LEGS.forEach(L => {
    if (!L.plan) return;
    for (let i = 0; i < paxCount; i++) {
      if (L.assigned[i]) continue;
      const seat = L.plan.seats.find(x => !x.fee && !L.unavailable.has(x.id) && !L.assigned.includes(x.id)) || L.plan.seats.find(x => !L.unavailable.has(x.id) && !L.assigned.includes(x.id));
      if (seat) L.assigned[i] = seat.id;
    }
  });
}

function renderStepSeats() {
  currentStep = S0;
  renderStepBar(); renderTripSummary();
  const body = document.getElementById('coBody');
  document.querySelector('.co-summary').style.display = '';
  const scrollY = window.scrollY;
  const dirs = TRIP.map(j => [j.id, `${j.label} · ${j.from} → ${j.to}`]);
  body.innerHTML = `
    <div class="co-step-title">Choose Your Seats</div>
    <div class="co-step-sub">Every flight in your trip is listed below, in the cabin you booked on it. Pick a passenger, then tap a seat. Anything left empty gets a free seat automatically.</div>
    ${dirs.map(([d, t]) => { const legs = SEAT_LEGS.filter(L => L.dir === d); return legs.length ? `<div class="seat-dir-title">${t}</div>` + legs.map(renderSeatLeg).join('') : ''; }).join('')}
    <div class="co-actions">
      <span class="seat-fee-total">Seat fees: <b>${feeAmt(seatFeesTotal())}</b></span>
      <button class="co-btn co-btn-primary" id="seatsContinue">Continue to Passenger Details →</button>
    </div>
  `;
  window.scrollTo(0, scrollY);
  body.querySelectorAll('.seat-pax-chip').forEach(chip => chip.addEventListener('click', () => {
    SEAT_LEGS.find(L => L.id === chip.dataset.leg).active = +chip.dataset.pax; renderStepSeats();
  }));
  body.querySelectorAll('.seat-btn').forEach(btn => btn.addEventListener('click', () => {
    if (btn.disabled) return;
    const L = SEAT_LEGS.find(x => x.id === btn.dataset.leg), id = btn.dataset.seat, a = L.active;
    if (L.assigned[a] === id) L.assigned[a] = null;
    else {
      const holder = L.assigned.indexOf(id); if (holder !== -1) L.assigned[holder] = null;
      L.assigned[a] = id;
      const next = L.assigned.indexOf(null); L.active = next !== -1 ? next : a;
    }
    renderStepSeats();
  }));
  document.getElementById('seatsContinue').addEventListener('click', () => { autoFillSeats(); renderTripSummary(); renderStepPassengers(); });
}

// seat list per flight, for the order summary and the saved booking
const seatSummary = dir => SEAT_LEGS.filter(L => L.dir === dir).map(L => ({ flight: L.seg.flightNo, from: L.seg.from, to: L.seg.to, cabin: L.cabinLabel,
  seats: L.partner ? [] : L.assigned.slice(), byAirline: L.partner ? L.seg.airline : null, fee: L.plan ? L.assigned.reduce((a, id) => a + (id ? L.plan.byId[id].fee : 0), 0) : 0 }));
const seatText = list => list.map(x => `${x.flight}: ${x.byAirline ? 'with ' + x.byAirline : (x.seats.filter(Boolean).join(', ') || 'at check-in')}`).join(' · ');

// ── Step 2: Passenger details ─────────────────────────────────────────────
const passengerData = Array.from({ length: paxCount }, () => ({ title: 'Mr', first: '', last: '', dob: '', nationality: '', passport: '' }));
const contactData = { email: '', phone: '' };

function renderStepPassengers() {
  currentStep = S0 + 1;
  renderStepBar();
  const body = document.getElementById('coBody');

  const paxForms = passengerData.map((p, i) => `
    <div class="pax-form-card">
      <div class="pax-form-title">🧑 Passenger ${i + 1}${i === 0 ? ' <span style="font-weight:600;color:#9CA3AF;font-size:11px;">(Primary Contact)</span>' : ''}</div>
      <div class="pax-form-grid">
        <div class="pax-field"><label>Title</label>
          <select data-pax="${i}" data-field="title">
            <option ${p.title === 'Mr' ? 'selected' : ''}>Mr</option>
            <option ${p.title === 'Ms' ? 'selected' : ''}>Ms</option>
            <option ${p.title === 'Mx' ? 'selected' : ''}>Mx</option>
          </select>
        </div>
        <div class="pax-field"><label>First Name</label><input required data-pax="${i}" data-field="first" value="${p.first}" placeholder="As on passport"></div>
        <div class="pax-field"><label>Last Name</label><input required data-pax="${i}" data-field="last" value="${p.last}" placeholder="As on passport"></div>
        <div class="pax-field"><label>Date of Birth</label><input required type="date" data-pax="${i}" data-field="dob" value="${p.dob}"></div>
        <div class="pax-field"><label>Nationality</label><input required data-pax="${i}" data-field="nationality" value="${p.nationality}" placeholder="e.g. Japan"></div>
        <div class="pax-field"><label>Passport Number</label><input required data-pax="${i}" data-field="passport" value="${p.passport}" placeholder="e.g. TZ1234567"></div>
      </div>
    </div>
  `).join('');

  body.innerHTML = `
    <div class="co-step-title">Passenger Details</div>
    <div class="co-step-sub">Enter details exactly as they appear on each traveler's passport.</div>
    <form id="paxForm" novalidate>
      ${paxForms}
      <div class="pax-form-card">
        <div class="pax-form-title">✉️ Contact Details</div>
        <div class="pax-form-grid">
          <div class="pax-field"><label>Email</label><input required type="email" id="contactEmail" value="${contactData.email}" placeholder="you@example.com"></div>
          <div class="pax-field"><label>Phone</label><input required type="tel" id="contactPhone" value="${contactData.phone}" placeholder="+81 90 1234 5678"></div>
        </div>
      </div>
      <div class="co-actions">
        <button type="button" class="co-btn co-btn-secondary" id="paxBack">← Back to Seats</button>
        <button type="submit" class="co-btn co-btn-primary">Continue to Payment →</button>
      </div>
    </form>
  `;

  document.getElementById('paxBack').addEventListener('click', renderStepSeats);
  body.querySelectorAll('[data-pax]').forEach(el => {
    const sync = () => { passengerData[parseInt(el.dataset.pax)][el.dataset.field] = el.value; };
    el.addEventListener('input', sync);
    el.addEventListener('change', sync);
  });

  const form = document.getElementById('paxForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    contactData.email = document.getElementById('contactEmail').value;
    contactData.phone = document.getElementById('contactPhone').value;
    renderStepPayment();
  });
}

// ── Step 3: Payment ───────────────────────────────────────────────────────
function renderStepPayment() {
  currentStep = S0 + 2;
  renderStepBar();
  const body = document.getElementById('coBody');

  const orderLines = havePrices ? `
    ${TRIP.map(j => `<div class="order-line"><span>${j.label} (${j.from}→${j.to}) × ${paxCount}</span><span>${formatCurrency(j.price * paxCount)}</span></div>`).join('')}
    ${SEAT_LEGS.filter(L => L.plan && L.assigned.some(id => id && L.plan.byId[id].fee)).map(L => `<div class="order-line"><span>Seats ${L.seg.flightNo} (${L.assigned.filter(id => id && L.plan.byId[id].fee).join(', ')})</span><span>${formatCurrency(L.assigned.reduce((a, id) => a + (id ? L.plan.byId[id].fee : 0), 0))}</span></div>`).join('')}
  ` : `<div class="order-line"><span>Fare unavailable for this route/cabin</span><span>—</span></div>`;

  body.innerHTML = `
    <div class="co-step-title">Payment</div>
    <div class="co-step-sub">Review your order and complete payment.</div>
    <div class="pay-grid">
      <div class="pay-card">
        <div class="pay-notice">🔒 <div>This is a portfolio demo checkout. No real payment is collected or processed — please don't enter real card details.</div></div>
        <form id="payForm" novalidate>
          <div class="pay-form-grid">
            <div class="pax-field" style="grid-column:1/-1;"><label>Name on Card</label><input required id="payName" autocomplete="off" placeholder="As shown on card"></div>
            <div class="pax-field" style="grid-column:1/-1;"><label>Card Number</label><input required id="payCard" autocomplete="off" inputmode="numeric" maxlength="19" placeholder="0000 0000 0000 0000"></div>
            <div class="pax-field"><label>Expiry</label><input required id="payExpiry" autocomplete="off" inputmode="numeric" maxlength="5" placeholder="MM/YY"></div>
            <div class="pax-field"><label>CVV</label><input required id="payCvv" autocomplete="off" inputmode="numeric" maxlength="4" placeholder="123"></div>
          </div>
          <div class="co-actions">
            <button type="button" class="co-btn co-btn-secondary" id="payBack">← Back to Passengers</button>
            <button type="submit" class="co-btn co-btn-primary">${havePrices ? 'Pay ' + formatCurrency(grandTotal()) + ' & Confirm →' : 'Confirm Booking →'}</button>
          </div>
        </form>
      </div>
      <div class="order-summary-card">
        <div class="order-summary-title">Order Summary</div>
        ${orderLines}
        <div class="order-total"><span>Total</span><span>${priceOrContact(grandTotal())}</span></div>
        <div class="order-total-note">${paxCount} passenger${paxCount > 1 ? 's' : ''} · ${cabin} · taxes &amp; fees included</div>
      </div>
    </div>
  `;

  document.getElementById('payBack').addEventListener('click', renderStepPassengers);

  const cardInput = document.getElementById('payCard');
  cardInput.addEventListener('input', () => {
    cardInput.value = cardInput.value.replace(/[^\d]/g, '').replace(/(.{4})/g, '$1 ').trim().substring(0, 19);
  });
  const expInput = document.getElementById('payExpiry');
  expInput.addEventListener('input', () => {
    let v = expInput.value.replace(/[^\d]/g, '').substring(0, 4);
    if (v.length >= 3) v = v.substring(0, 2) + '/' + v.substring(2);
    expInput.value = v;
  });

  const form = document.getElementById('payForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    completeBooking();
  });
}

// ── Complete booking → save + confirmation ────────────────────────────────
function saveBooking(booking) {
  let list = [];
  try { list = JSON.parse(localStorage.getItem('anaBookings') || '[]'); } catch (e) {}
  list.push(booking);
  try { localStorage.setItem('anaBookings', JSON.stringify(list)); } catch (e) {}
}

function completeBooking() {
  const ref = (scope === 'JAL' ? 'JL' : 'NH') + Math.random().toString(36).substring(2, 8).toUpperCase();
  const JRN = TRIP.map(j => ({ label: j.label, from: j.from, to: j.to, flightNum: j.flightNum, dep: j.dep, arr: j.arr, dur: j.dur, operator: j.operator, date: j.date,
    seats: seatSummary(j.id).flatMap(x => x.seats).filter(Boolean), seatsByFlight: seatSummary(j.id) }));
  const booking = {
    ref, createdAt: new Date().toISOString(),
    cabin, pax: paxCount,
    journeys: JRN,
    multiCity: isMC,
    outbound: JRN[0],
    return:   !isMC && JRN[1] ? JRN[1] : null,
    passengers: passengerData.map(p => ({ ...p })),
    contactEmail: contactData.email, contactPhone: contactData.phone,
    perPersonPriceYen: perPersonPrice, seatFeesYen: seatFeesTotal(), totalPriceYen: grandTotal(),
  };
  saveBooking(booking);
  renderConfirmation(booking);
}

function renderConfirmation(booking) {
  currentStep = S0 + 3;
  renderStepBar();
  document.querySelector('.co-summary').style.display = 'none';
  const body = document.getElementById('coBody');
  body.innerHTML = `
    <div class="co-confirm">
      <div class="co-confirm-icon">✅</div>
      <div class="co-confirm-title">Booking Confirmed!</div>
      <div class="co-confirm-ref">Booking Reference <strong>${booking.ref}</strong> — a confirmation has been sent to ${booking.contactEmail || 'your email'}.</div>
      <div class="co-confirm-strip"><div id="confStrip"></div></div>
      <div class="co-confirm-details">
        ${booking.journeys.map(j => `<div class="co-confirm-row"><span>${j.label}</span><span>${j.from} → ${j.to} · ${j.flightNum.replace(/\+/g, ' + ')}</span></div>`).join('')}
        <div class="co-confirm-row"><span>Passengers</span><span>${booking.passengers.map(p => (p.first + ' ' + p.last).trim() || '—').join(', ')}</span></div>
        ${booking.journeys.map(j => `<div class="co-confirm-row"><span>Seats (${j.label})</span><span>${seatText(j.seatsByFlight) || '—'}</span></div>`).join('')}
        <div class="co-confirm-row"><span>Total Paid</span><span>${priceOrContact(booking.totalPriceYen)}</span></div>
      </div>
      <div class="co-confirm-actions">
        <a href="my-trips.html" class="co-btn co-btn-primary" style="text-decoration:none;display:inline-block;">Manage This Booking</a>
        <a href="${scope === 'JAL' ? 'jal.html' : 'index.html#search-widget'}" class="co-btn co-btn-secondary" style="text-decoration:none;display:inline-block;">Search New Flights</a>
      </div>
    </div>
  `;
  if (window.RouteStrip) RouteStrip.render(document.getElementById('confStrip'), { journeys: TRIP.map(t => ({ card: t.card, from: t.from, to: t.to, date: t.date })) });
}

// ── Init ──────────────────────────────────────────────────────────────────
buildCurrencySelector('currencyMount');
if (window.RouteStrip) RouteStrip.render(document.getElementById('coStrip'), { journeys: TRIP.map(j => ({ card: j.card, from: j.from, to: j.to, date: j.date })) });
renderTripSummary();
renderStepSeats();
window.addEventListener('scroll', () =>
  document.getElementById('navbar')?.classList.toggle('scrolled', window.scrollY > 10));
