// Booking header: the trip as a strip of airports, with the actual aircraft of each flight (side view, in its
// airline's livery) flying leg by leg. Used by results.html, booking.html and checkout.html.
//   RouteStrip.render(el, card)                  one itinerary (a JOURNEYS card: segments[], layovers[])
//   RouteStrip.render(el, { journeys: [...] })   a whole trip: [{ card, from, to, date }], card null = not chosen yet
//   RouteStrip.flatten(x)                        the same trip as { segs, nodes } (also used by js/route-globe.js)
(function () {
  const T = (en, jp) => (window.I18N ? I18N.t(en, jp) : en);
  const city = c => (window.I18N ? I18N.city(c) : c === 'NRT' ? 'Tokyo' : AIRPORTS[c]?.city || c);
  const hubName = c => c === 'NRT' ? T('Tokyo Mega Hub', '東京メガハブ') : c === 'KIX' ? T('Osaka Kansai', '大阪・関西') : city(c);
  const durJ = d => T(d, d.replace(/h /, '時間').replace(/m$/, '分'));
  const shortDate = d => d ? (window.I18N ? I18N.date(d, { month: 'short', day: 'numeric' }) : d) : '';
  const strips = new WeakMap();

  // segments in order (placeholders for journeys not chosen yet) and the airports between them
  function flatten(x) {
    const J = x && x.journeys ? x.journeys : x && x.segments ? [{ card: x }] : [];
    const segs = [];
    J.forEach((j, ji) => {
      if (j.card && j.card.segments) j.card.segments.forEach((s, si) => segs.push({ ...s, j: ji, si, lay: si > 0 ? j.card.layovers[si - 1] : null, date: j.date }));
      else if (j.from && j.to) segs.push({ from: j.from, to: j.to, ph: true, j: ji, si: 0, date: j.date, flightNo: T('Flight ' + (ji + 1), (ji + 1) + '区間目') });
    });
    if (!segs.length) return null;
    const multi = J.length > 1, n = segs.length;
    const nodes = [];
    for (let i = 0; i <= n; i++) {
      const prev = segs[i - 1], next = segs[i];
      if (i === 0) { nodes.push({ code: next.from, kind: 'first', time: next.ph ? shortDate(next.date) : next.depTime, label: next.ph ? '' : T('Departs', '出発') }); continue; }
      if (i === n) { nodes.push({ code: prev.to, kind: 'last', time: prev.ph ? '' : prev.arrTime, label: prev.ph ? '' : T('Arrives', '到着') }); continue; }
      if (prev.j === next.j) { nodes.push({ code: prev.to, kind: 'hub', arr: prev.arrTime, dep: next.depTime, wait: next.lay && next.lay.wait }); continue; }
      // between two flights of a multi-city trip: a stay (and possibly a change of airport)
      nodes.push({ code: prev.to === next.from ? prev.to : prev.to + ' · ' + next.from, cityCode: next.from, kind: 'stop', date: next.date });
    }
    return { segs, nodes, multi };
  }

  let render = function (el, x) {
    if (!el) return;
    const old = strips.get(el); if (old) cancelAnimationFrame(old.raf);
    const F0 = flatten(x);
    if (!F0) { el.innerHTML = ''; return; }
    const { segs, nodes } = F0, n = segs.length;
    const pos = i => (i / n) * 100;
    const nodeHTML = nodes.map((d, i) => {
      const sub = d.kind === 'first' ? (d.label ? `${d.label} <b>${d.time}</b>` : `<b>${d.time}</b>`)
        : d.kind === 'last' ? (d.label ? `${d.label} <b>${d.time.replace(/ \((.+)\)/, '<sup>$1</sup>')}</b>` : '')
        : d.kind === 'hub' ? `<b>${(d.arr || '').replace(/ \(.+\)/, '')}</b> → <b>${d.dep}</b><span class="rs-wait">${d.wait ? T(d.wait + ' connection', '乗り継ぎ ' + durJ(d.wait)) : ''}</span>`
        : `<span class="rs-wait">${T('Stay', '滞在')}${d.date ? ' · ' + T('next flight', '次の便') + ' ' + shortDate(d.date) : ''}</span>`;
      const name = d.kind === 'hub' ? hubName(d.code) : city(d.cityCode || d.code);
      return `<div class="rs-node ${d.kind}" style="left:${pos(i)}%">
        <div class="rs-dot"></div>
        <div class="rs-code">${d.code}</div>
        <div class="rs-city">${name}</div>
        <div class="rs-time">${sub}</div></div>`;
    }).join('');
    const tracks = segs.map((s, i) => `<div class="rs-leg${s.ph ? ' ph' : ''}" style="left:${pos(i)}%;width:${pos(i + 1) - pos(i)}%"><i class="rs-flown"></i><span class="rs-leg-tag">${s.ph ? s.flightNo + ' · ' + T('choose below', '下で選択') : `${s.flightNo}${s.partner ? ' · ' + s.airline : ''} · ${durJ(s.duration)}`}</span></div>`).join('');
    const planes = segs.map((s, i) => s.ph ? '' : `<div class="rs-plane" data-i="${i}"><div class="rs-plane-tag">${s.flightNo} · ${s.aircraft}</div>${AircraftArt.side(s)}</div>`).join('');
    el.innerHTML = `<div class="route-strip${n > 3 ? ' many' : ''}"><div class="rs-track">${tracks}${nodeHTML}${planes}</div></div>`;

    // animation: fly each chosen flight in turn, pause at each stop, then start over
    const P = [...el.querySelectorAll('.rs-plane')], idxOf = p => +p.dataset.i, FL = [...el.querySelectorAll('.rs-flown')], track = el.querySelector('.rs-track');
    const flyIdx = segs.map((s, i) => i).filter(i => !segs[i].ph), m = flyIdx.length;
    const FLY = 3600, HOLD = 900, END = 1800, total = Math.max(1, m) * (FLY + HOLD) - HOLD + END;
    const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const st = { raf: 0, t0: performance.now(), x };
    function frame(now) {
      const w = track.clientWidth, t = reduce ? total - END : (now - st.t0) % total;
      const step = Math.min(m - 1, Math.floor(t / (FLY + HOLD))), leg = flyIdx[step], lt = t - step * (FLY + HOLD), k = Math.min(1, lt / FLY), e = ease(k);
      P.forEach(p => {
        const i = idxOf(p), pw = p.offsetWidth, a = pos(i) / 100 * w, b = pos(i + 1) / 100 * w;
        let px, o;
        if (i < leg) { px = b; o = 0; } else if (i > leg) { px = a; o = 0; }
        else { px = a + (b - a) * e; o = k < 0.06 ? k / 0.06 : (lt > FLY + (step === m - 1 ? END - 300 : HOLD - 250) ? 0 : 1); }
        const climb = Math.sin(Math.PI * e) * -10;
        p.style.transform = `translate(${px - pw / 2}px, ${climb}px) rotate(${(k < 1 ? Math.cos(Math.PI * e) * -3 : 0).toFixed(2)}deg)`;
        p.style.opacity = o;
      });
      FL.forEach((f, i) => { f.style.width = (segs[i].ph ? 0 : i < leg ? 100 : i > leg ? 0 : e * 100) + '%'; });
      st.raf = requestAnimationFrame(frame);
    }
    if (m) st.raf = requestAnimationFrame(frame);
    strips.set(el, st);
  };
  // redraw in the other language
  const live = new Set();
  const render0 = render;
  render = (el, x) => { if (el) live.add(el); render0(el, x); };
  window.addEventListener('langchange', () => live.forEach(el => { const st = strips.get(el); if (st && st.x && el.isConnected) render0(el, st.x); }));
  window.RouteStrip = { render, flatten };
})();
