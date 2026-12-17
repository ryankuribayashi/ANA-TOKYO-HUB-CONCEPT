// Destinations globe: a "Partner airlines" layer, every city alliance partners fly to from Tokyo / Osaka
// (ANA: Star Alliance, JAL: oneworld), the same partner flights the booking search offers. Cities the site's own
// airline also flies are included, and marked. Works like the Osaka KIX layer: its pins show only while selected.
// Data and fares come from the booking engine (js/journeys.js), so the prices match what the search sells.
(function () {
  const C = window.DEST_CFG; if (!C || typeof JOURNEYS === 'undefined') return;
  const scope = C.carrier === 'JAL' ? 'JAL' : 'ANA';
  const COLOR = '#A78BFA';
  const AL = scope === 'JAL' ? 'oneworld' : 'star';
  const HUBS = new Set(['NRT', 'KIX']);
  const legs = JOURNEYS.legs.filter(l => l.partner && l.al === AL && (HUBS.has(l.from) || HUBS.has(l.to)));
  const ownToo = c => JOURNEYS.ownServed[scope].has(c);
  const by = {};
  legs.forEach(l => { const code = HUBS.has(l.from) ? l.to : l.from; (by[code] = by[code] || { out: [], back: [] })[HUBS.has(l.from) ? 'out' : 'back'].push(l); });
  const codes = Object.keys(by).filter(c => AIRPORTS[c] && by[c].out.length);
  if (!codes.length) return;

  const hh = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const durS = m => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
  const DAYN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const freqOf = list => { const w = list.reduce((a, l) => a + l.days.size, 0); return w === 7 ? 'Daily' : w >= 14 ? `${Math.round(w / 7)}× daily` : `${w}× weekly`; };
  const daysOf = l => l.days.size === 7 ? 'Daily' : [...l.days].sort().map(d => DAYN[d]).join(' ');
  const fare = (l, k) => l.fares && l.fares[k] ? Math.round(l.fares[k] / 100) * 100 : null;
  const fmt = v => v ? '¥' + v.toLocaleString('en-US') : '—';
  const hubOf = c => by[c].out[0].from;
  const flagFor = c => (C.flags && C.flags[AIRPORTS[c].country]) || '🌍';

  C.regions.push({ id: 'partners', label: scope === 'JAL' ? 'oneworld partners' : 'Star Alliance partners', color: COLOR, codes, hub: 'NRT',
    note: `Every ${scope === 'JAL' ? 'oneworld' : 'Star Alliance'} partner flight from Tokyo and Osaka · bookable on one ${scope} ticket` });

  // the page passes the region's hub: 'NRT' only for this layer (main regions pass nothing, the Osaka layer 'KIX')
  const mine = (code, hub) => hub === 'NRT' && !!by[code];
  const baseRow = C.rowData, baseDetail = C.detailHTML, baseRoutes = C.routes;
  C.rowData = (code, hub) => {
    if (!mine(code, hub)) return baseRow(code, hub);
    const out = by[code].out, ap = AIRPORTS[code], cheapest = Math.min(...out.map(l => fare(l, 'e') || Infinity));
    return { code, city: ap.city, flag: flagFor(code), country: ap.country, freq: freqOf(out), ac: [...new Set(out.map(l => l.acName))].join(' · '),
      times: out.map(l => hh(l.depJ)).sort(), tz: 'JST from ' + hubOf(code), price: isFinite(cheapest) ? cheapest : null, dur: out[0].dur, no: out[0].no,
      badge: [...new Set(out.map(l => l.airline))].join(' / ') + (ownToo(code) ? '' : ' · partner only') };
  };
  C.detailHTML = (code, hub) => {
    if (!mine(code, hub)) return baseDetail(code, hub);
    const { out, back } = by[code];
    const row = l => `<div class="dp-pf">
        <div class="dp-pf-top"><b>${l.no}</b><span>${l.airline}</span><em>${l.acName}</em></div>
        <div class="dp-pf-mid">${l.from} ${hh(l.depJ)} → ${l.to} · ${durS(l.dur)} · ${daysOf(l)}</div>
        <div class="dp-pf-fares">${['e', 'pe', 'bc', 'fc'].filter(k => l.cabins && l.cabins[k] && fare(l, k)).map(k => `<span>${{ e: 'Economy', pe: 'Premium Eco', bc: 'Business', fc: 'First' }[k]} <b>${fmt(fare(l, k))}</b></span>`).join('')}</div>
      </div>`;
    const names = [...new Set(out.map(l => l.airline))], who = names.join(' and '), verb = names.length > 1 ? 'fly' : 'flies';
    return `<div class="dp-section"><div class="dp-section-label">${ownToo(code) ? 'Partner flights' : 'Partner-only destination'}</div><div class="dp-section-val">${ownToo(code)
        ? `${scope} flies here too, and ${who} ${verb} it as well, giving more times to choose from. Both appear in search on one ${scope} ticket.`
        : `${scope} doesn't fly here itself, but ${who} ${verb} it, and you can book it on a ${scope} ticket.`} Connect from any ${scope} flight into Tokyo with one partner flight on the same booking.</div></div>
      <div class="dp-section"><div class="dp-section-label">From Tokyo · one way</div>${out.map(row).join('')}</div>
      ${back.length ? `<div class="dp-section"><div class="dp-section-label">Back to Tokyo</div>${back.map(row).join('')}</div>` : ''}
      <div class="dp-section"><div class="dp-section-val" style="font-size:12px;color:#6B7280">Fares are one way per person, taxes included. Seats on partner flights are chosen with the operating airline after booking.</div></div>`;
  };
  C.routes = code => (by[code] && !(baseRoutes ? baseRoutes(code) : []).length) ? [[hubOf(code), code, COLOR]] : (baseRoutes ? baseRoutes(code) : []);
})();
