// Booking header: the chosen itinerary as a strip of airports, with the actual aircraft of each flight (side view,
// in its airline's livery) flying leg by leg: departure → Tokyo → destination. Used by results.html and booking.html.
//   RouteStrip.render(el, card)   card = a JOURNEYS card (segments[], layovers[])
(function () {
  const hubName = c => c === 'NRT' ? 'Tokyo Mega Hub' : c === 'KIX' ? 'Osaka Kansai' : (AIRPORTS[c]?.city || c);
  const city = c => c === 'NRT' ? 'Tokyo' : AIRPORTS[c]?.city || c;
  const strips = new WeakMap();

  function render(el, card) {
    if (!el) return;
    const old = strips.get(el); if (old) cancelAnimationFrame(old.raf);
    if (!card || !card.segments || !card.segments.length) { el.innerHTML = ''; return; }
    const segs = card.segments, n = segs.length, codes = [segs[0].from, ...segs.map(s => s.to)];
    const pos = i => (i / (codes.length - 1)) * 100;
    const nodes = codes.map((c, i) => {
      const lay = i > 0 && i < n ? card.layovers[i - 1] : null;
      const sub = i === 0 ? `Departs <b>${segs[0].depTime}</b>` : i === n ? `Arrives <b>${segs[n - 1].arrTime.replace(/ \((.+)\)/, '<sup>$1</sup>')}</b>`
        : `<b>${segs[i - 1].arrTime.replace(/ \(.+\)/, '')}</b> → <b>${segs[i].depTime}</b><span class="rs-wait">${lay ? lay.wait + ' connection' : ''}</span>`;
      return `<div class="rs-node ${i === 0 ? 'first' : i === n ? 'last' : 'hub'}" style="left:${pos(i)}%">
        <div class="rs-dot"></div>
        <div class="rs-code">${c}</div>
        <div class="rs-city">${i > 0 && i < n ? hubName(c) : city(c)}</div>
        <div class="rs-time">${sub}</div></div>`;
    }).join('');
    const tracks = segs.map((s, i) => `<div class="rs-leg" style="left:${pos(i)}%;width:${pos(i + 1) - pos(i)}%"><i class="rs-flown"></i><span class="rs-leg-tag">${s.flightNo}${s.partner ? ' · ' + s.airline : ''} · ${s.duration}</span></div>`).join('');
    const planes = segs.map((s, i) => `<div class="rs-plane" data-i="${i}"><div class="rs-plane-tag">${s.flightNo} · ${s.aircraft}</div>${AircraftArt.side(s)}</div>`).join('');
    el.innerHTML = `<div class="route-strip"><div class="rs-track">${tracks}${nodes}${planes}</div></div>`;

    // animation: fly each leg, pause at each stop, then start over
    const P = [...el.querySelectorAll('.rs-plane')], F = [...el.querySelectorAll('.rs-flown')], track = el.querySelector('.rs-track');
    const FLY = 3600, HOLD = 900, END = 1800, total = n * (FLY + HOLD) - HOLD + END;
    const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const st = { raf: 0, t0: performance.now() };
    function frame(now) {
      const w = track.clientWidth, t = reduce ? total - END : (now - st.t0) % total;
      const leg = Math.min(n - 1, Math.floor(t / (FLY + HOLD))), lt = t - leg * (FLY + HOLD), k = Math.min(1, lt / FLY), e = ease(k);
      P.forEach((p, i) => {
        const pw = p.offsetWidth, a = pos(i) / 100 * w, b = pos(i + 1) / 100 * w;
        let x, o;
        if (i < leg) { x = b; o = 0; } else if (i > leg) { x = a; o = 0; }
        else { x = a + (b - a) * e; o = k < 0.06 ? k / 0.06 : (lt > FLY + (i === n - 1 ? END - 300 : HOLD - 250) ? 0 : 1); }
        const climb = Math.sin(Math.PI * e) * -10;
        p.style.transform = `translate(${x - pw / 2}px, ${climb}px) rotate(${(k < 1 ? Math.cos(Math.PI * e) * -3 : 0).toFixed(2)}deg)`;
        p.style.opacity = o;
      });
      F.forEach((f, i) => { f.style.width = (i < leg ? 100 : i > leg ? 0 : e * 100) + '%'; });
      st.raf = requestAnimationFrame(frame);
    }
    st.raf = requestAnimationFrame(frame);
    strips.set(el, st);
  }
  window.RouteStrip = { render };
})();
