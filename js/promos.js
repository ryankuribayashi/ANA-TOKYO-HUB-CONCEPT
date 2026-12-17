// Promotional banners for the ANA and JAL sites. Fares come straight from the timetable (one way from Tokyo, taxes
// included), and each banner opens a real search, so an advert never promises a fare the booking pages don't sell.
//   Promos.render(el, 'ANA' | 'JAL', { compact })   compact = one rotating banner (booking side panel)
(function () {
  const yen = v => '¥' + Math.round(v).toLocaleString('en-US');
  const day = n => { const d = new Date(Date.now() + n * 86400000); return d.toISOString().slice(0, 10); };
  const fareOf = (sched, code, k) => sched && sched[code] && sched[code].prices && sched[code].prices[k];
  const search = (carrier, to, cabin) => `results.html?${new URLSearchParams({ from: 'NRT', to, date: day(21), cabin, pax: 1, trip: 'round', ret: day(28), ...(carrier === 'JAL' ? { carrier: 'JAL' } : {}) })}`;
  const partnerN = c => { try { return JOURNEYS.stats(c).partnerAirlines.length; } catch (e) { return 0; } };
  const CAB = { fc: 'First Class', bc: 'Business', pe: 'Premium Economy', e: 'Economy' };

  function list(carrier) {
    const S = carrier === 'JAL' ? (typeof JAL_SCHEDULE !== 'undefined' ? JAL_SCHEDULE : {}) : (typeof SCHEDULE !== 'undefined' ? SCHEDULE : {});
    const fare = (code, k, tag, title, sub, img, extra = {}) => { const v = fareOf(S, code, k); return v ? { tag, title, sub, img, price: v, cabin: CAB[k], href: search(carrier, code, CAB[k]), ...extra } : null; };
    if (carrier === 'JAL') {
      const xlr = Object.entries(S).filter(([, s]) => !s.domestic && s.ac.every(a => a === 11)).sort((a, b) => a[1].prices.e - b[1].prices.e)[0];
      return [
        fare('LHR', 'fc', 'JAL First · A350-1000', 'First Class to London', 'A private suite with a door, on JAL\'s new flagship', 'assets/fleet-jal-a351.jpg', { big: true }),
        xlr && { tag: 'New · A321XLR', title: `Nonstop to ${AIRPORTS[xlr[0]]?.city || xlr[0]}`, sub: 'Smaller cities, nonstop on the long-range A321XLR', img: 'assets/fleet-jal-a321xlr.jpg', price: xlr[1].prices.e, cabin: 'Economy', href: search('JAL', xlr[0], 'Economy') },
        fare('HNL', 'e', 'Hawaii', 'Honolulu on the A350', 'Daily from the Tokyo Mega Hub', 'assets/fleet-jal-a359.jpg'),
        fare('HEL', 'bc', 'Europe · oneworld', 'Helsinki in Business', 'Connect to Finnair across the Nordics on one ticket', 'assets/fleet-jal-789.jpg'),
        { tag: 'oneworld', title: 'Calgary & Anchorage, on one JAL ticket', sub: 'Partner-only cities with WestJet and Alaska · see them on the globe', img: 'assets/fleet-jal-788.jpg', href: 'jal-destinations.html', cta: 'Explore partners' },
      ].filter(Boolean);
    }
    return [
      fare('JFK', 'fc', 'ANA First · 777-9', 'The Suite to New York', 'Enclosed First suites on the new Boeing 777-9 flagship', 'assets/hero-777.webp', { big: true }),
      fare('LHR', 'bc', 'Europe in Business', 'London, lie-flat', 'Lie-flat Business with direct aisle access', 'assets/dest-london.jpg'),
      fare('SYD', 'e', 'Southern summer', 'Sydney from Tokyo', 'Daily on the 777-8 · domestic connections through Tokyo', 'assets/dest-sydney.avif'),
      fare('SIN', 'e', 'Weekend in Asia', 'Singapore, 5× daily', 'Morning, midday and evening departures', 'assets/dest-singapore.webp'),
      { tag: 'Star Alliance', title: `One ticket, ${partnerN('ANA') || 'many'} partner airlines`, sub: 'Thai, Lufthansa, United and more, connecting through Tokyo', img: 'assets/hero-sa-night.jpg', href: 'destinations.html', cta: 'See partner cities' },
      { tag: 'ANA Mileage Club', title: 'Earn on every flight', sub: 'Miles on ANA and Star Alliance flights · upgrades from 15,000 miles', img: 'assets/hero-tarmac-sunset.jpg', href: 'mileage-club.html', cta: 'Join free' },
    ].filter(Boolean);
  }

  const card = (p, cls) => `<a class="promo ${cls || ''}" href="${p.href}">
      <div class="promo-img" style="background-image:url('${p.img}')"></div>
      <div class="promo-body">
        <span class="promo-tag">${p.tag}</span>
        <div class="promo-title">${p.title}</div>
        <div class="promo-sub">${p.sub}</div>
        ${p.price ? `<div class="promo-price"><small>${p.cabin} from</small><b>${yen(p.price)}</b><small>one way</small></div>` : ''}
        <span class="promo-cta">${p.cta || 'Book now'} →</span>
      </div></a>`;

  function render(el, carrier, opts = {}) {
    if (!el) return;
    const L = list(carrier); if (!L.length) return;
    if (opts.compact) {
      const pool = L.filter(p => !p.big);
      let i = Math.floor(Math.random() * pool.length);
      const draw = () => { el.innerHTML = `<div class="promo-ad-label">${carrier} offers</div>` + card(pool[i % pool.length], 'promo-compact'); };
      draw(); setInterval(() => { i++; draw(); }, 9000);
      return;
    }
    const [big, ...rest] = L;
    el.innerHTML = `<div class="promo-grid">${card(big, 'promo-big')}${rest.slice(0, 4).map(p => card(p)).join('')}</div>
      <div class="promo-note">Concept fares: one way per person from Tokyo, taxes included, on the next available dates. Seats are limited.</div>`;
  }
  window.Promos = { render };
})();
