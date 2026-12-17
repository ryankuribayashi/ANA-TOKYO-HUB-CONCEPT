// Entry gateway for index.html (ANA) and jal.html (JAL): before the home page, the visitor picks the
// International site (this concept: the Tokyo Mega Hub network) or the Domestic site (the airline's real
// Japan-domestic booking site, which runs its own independent schedules from HND, ITM, OKA, CTS, FUK …).
// Shown once per browser session; add ?gateway to the URL to see it again.
(function () {
  const carrier = document.currentScript?.dataset.carrier === 'JAL' ? 'JAL' : 'ANA';
  const KEY = 'gateway-choice-' + carrier;
  // shown on the first visit of a session, on every refresh, and whenever the logo (…?gateway) is clicked
  let reload = false; try { reload = performance.getEntriesByType('navigation')[0]?.type === 'reload'; } catch (e) {}
  const force = /[?&]gateway\b/.test(location.search) || reload;
  let seen = false; try { seen = sessionStorage.getItem(KEY) === 'intl'; } catch (e) {}
  if (seen && !force) return;

  const T = carrier === 'JAL' ? {
    bg: 'assets/fleet-jal-789.jpg', pos: '60% 45%',
    tint: 'radial-gradient(ellipse at 0% 100%, rgba(200,16,46,0.45), transparent 55%), linear-gradient(115deg, rgba(10,22,40,0.96) 0%, rgba(10,22,40,0.82) 42%, rgba(10,22,40,0.40) 75%, rgba(10,22,40,0.15) 100%)',
    accent: '#C8102E', accent2: '#F3A3A6', name: 'Japan Airlines', short: 'JAL', jp: '日本航空',
    logo: '<div class="gw-mark gw-mark-jal"><svg viewBox="0 0 24 24" fill="none"><path d="M3 15 L21 9 M3 15 L9 9 M3 15 L9 21" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></div><div class="gw-word"><b>JAL</b><small>JAPAN AIRLINES</small></div>',
    alliance: 'oneworld member', domestic: 'https://www.jal.co.jp/jp/en/dom/', domHost: 'jal.co.jp',
    intlSub: n => `The Tokyo Mega Hub network — ${n} international destinations, oneworld connections and any-city-to-any-city booking.`,
  } : {
    bg: 'assets/hero-777.webp', pos: '62% 40%',
    tint: 'linear-gradient(115deg, rgba(6,18,48,0.95) 0%, rgba(11,61,145,0.80) 45%, rgba(11,61,145,0.35) 75%, rgba(11,61,145,0.15) 100%)',
    accent: '#C9A84C', accent2: '#E8D39A', name: 'All Nippon Airways', short: 'ANA', jp: '全日本空輸',
    logo: '<img class="gw-logo" src="assets/ana-logo.png" alt="ANA"><div class="gw-word"><b>ANA</b><small>ALL NIPPON AIRWAYS</small></div>',
    alliance: 'A Star Alliance member', domestic: 'https://www.ana.co.jp/en/jp/domestic/', domHost: 'ana.co.jp',
    intlSub: n => `The Tokyo Mega Hub network — ${n} international destinations, Star Alliance connections and any-city-to-any-city booking.`,
  };

  // hide the page underneath until a choice is made (no flash of the home page)
  const st = document.createElement('style');
  st.textContent = `
html.gw-on, html.gw-on body { overflow: hidden !important; }
html.gw-on { background: #061230; }
html.gw-on body > *:not(.gw) { visibility: hidden; }
.gw { position: fixed; inset: 0; z-index: 100000; display: flex; flex-direction: column; color: #fff; font-family: Inter, 'Noto Sans JP', system-ui, sans-serif;
  background: #061230; opacity: 1; transition: opacity .55s ease, visibility .55s; }
.gw.out { opacity: 0; visibility: hidden; }
.gw-bg { position: absolute; inset: 0; background: ${T.tint}, url('${T.bg}') ${T.pos} / cover no-repeat; transform: scale(1.06); animation: gwZoom 18s ease-out forwards; }
.gw-bg::after { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse at 20% 110%, rgba(0,0,0,0.55), transparent 60%); }
@keyframes gwZoom { to { transform: scale(1); } }
.gw-top { position: relative; display: flex; align-items: center; justify-content: space-between; padding: 26px clamp(20px, 5vw, 64px); }
.gw-brand { display: flex; align-items: center; gap: 14px; }
.gw-logo { width: 50px; height: 50px; border-radius: 12px; background: #fff; padding: 6px; object-fit: contain; box-shadow: 0 6px 18px rgba(0,0,0,0.25); }
.gw-mark { width: 46px; height: 46px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: ${T.accent}; }
.gw-mark svg { width: 24px; height: 24px; }
.gw-word { display: flex; flex-direction: column; line-height: 1; }
.gw-word b { font-size: 24px; font-weight: 900; letter-spacing: .02em; }
.gw-word small { font-size: 10px; font-weight: 600; letter-spacing: .16em; opacity: .75; margin-top: 4px; }
.gw-alliance { font-size: 11px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; opacity: .7; }
.gw-main { position: relative; flex: 1; display: flex; flex-direction: column; justify-content: center; padding: 0 clamp(20px, 5vw, 64px) 40px; max-width: 1180px; }
.gw-tag { font-size: 12px; font-weight: 700; letter-spacing: .24em; text-transform: uppercase; color: ${T.accent2}; display: flex; align-items: center; gap: 12px; margin-bottom: 18px;
  opacity: 0; animation: gwIn .7s .15s ease forwards; }
.gw-tag::before { content: ''; width: 28px; height: 2px; background: ${T.accent}; }
.gw h1 { font-size: clamp(34px, 5.2vw, 64px); font-weight: 900; letter-spacing: -0.03em; line-height: 1.04; margin: 0 0 10px; opacity: 0; animation: gwIn .7s .25s ease forwards; }
.gw-jp { font-size: 15px; opacity: .7; margin-bottom: 38px; opacity: 0; animation: gwIn .7s .35s ease forwards; }
.gw-cards { display: grid; grid-template-columns: repeat(2, minmax(0, 380px)); gap: 18px; }
.gw-card { position: relative; text-align: left; cursor: pointer; border-radius: 18px; padding: 26px 26px 22px; color: #fff; text-decoration: none; font: inherit;
  background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.22); backdrop-filter: blur(18px) saturate(140%); -webkit-backdrop-filter: blur(18px) saturate(140%);
  box-shadow: 0 24px 60px rgba(0,0,0,0.30); transition: transform .25s ease, background .25s ease, border-color .25s ease; opacity: 0; animation: gwIn .7s ease forwards; }
.gw-card:nth-child(1) { animation-delay: .45s; } .gw-card:nth-child(2) { animation-delay: .55s; }
.gw-card:hover, .gw-card:focus-visible { transform: translateY(-4px); background: rgba(255,255,255,0.15); border-color: ${T.accent}; outline: none; }
.gw-card.primary { background: linear-gradient(140deg, rgba(255,255,255,0.20), rgba(255,255,255,0.07)); border-color: rgba(255,255,255,0.4); }
.gw-ic { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; background: ${T.accent}; margin-bottom: 18px; }
.gw-ic svg { width: 24px; height: 24px; }
.gw-card h2 { font-size: 24px; font-weight: 800; letter-spacing: -0.01em; margin: 0 0 2px; color: #fff; }
.gw-card .gw-cjp { font-size: 12.5px; opacity: .65; margin-bottom: 12px; }
.gw-card p { font-size: 13.5px; line-height: 1.6; color: rgba(255,255,255,0.8); margin: 0 0 18px; }
.gw-go { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 800; letter-spacing: .04em; color: ${T.accent2}; }
.gw-go small { font-weight: 600; color: rgba(255,255,255,0.55); letter-spacing: 0; }
.gw-card:hover .gw-go span { transform: translateX(4px); } .gw-go span { transition: transform .2s; }
.gw-foot { position: relative; padding: 18px clamp(20px, 5vw, 64px) 24px; font-size: 11.5px; color: rgba(255,255,255,0.55); display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
@keyframes gwIn { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@media (max-width: 760px) { .gw-cards { grid-template-columns: 1fr; } .gw-alliance { display: none; } .gw-jp { margin-bottom: 24px; } .gw-card { padding: 20px; } .gw-main { justify-content: flex-start; padding-top: 10px; overflow-y: auto; } }
@media (prefers-reduced-motion: reduce) { .gw-bg, .gw-tag, .gw h1, .gw-jp, .gw-card { animation: none; opacity: 1; transform: none; } }
`;
  document.head.appendChild(st);
  document.documentElement.classList.add('gw-on');

  const globe = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/></svg>';
  const japan = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>';

  function build() {
    let n = carrier === 'JAL' ? 73 : 66;
    try { if (typeof JOURNEYS !== 'undefined') n = JOURNEYS.stats(carrier).international; } catch (e) {}
    const el = document.createElement('div');
    el.className = 'gw'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', `Choose the ${T.short} website`);
    el.innerHTML = `
      <div class="gw-bg"></div>
      <div class="gw-top"><div class="gw-brand">${T.logo}</div><div class="gw-alliance">${T.alliance}</div></div>
      <div class="gw-main">
        <div class="gw-tag">Welcome to ${T.name}</div>
        <h1>Where are you<br>flying today?</h1>
        <div class="gw-jp">${T.jp}へようこそ — ご利用のサイトをお選びください</div>
        <div class="gw-cards">
          <button class="gw-card primary" id="gwIntl">
            <div class="gw-ic">${globe}</div>
            <h2>International</h2><div class="gw-cjp">国際線</div>
            <p>${T.intlSub(n)}</p>
            <div class="gw-go">Enter the international site <span>→</span></div>
          </button>
          <a class="gw-card" id="gwDom" href="${T.domestic}" rel="noopener">
            <div class="gw-ic">${japan}</div>
            <h2>Domestic</h2><div class="gw-cjp">国内線</div>
            <p>Flights within Japan — Haneda, Itami, Sapporo, Fukuoka, Okinawa and every other ${T.short} domestic airport, on ${T.short}'s own domestic schedule.</p>
            <div class="gw-go">Go to ${T.domHost} <span>↗</span> <small>official ${T.short} site</small></div>
          </a>
        </div>
      </div>
      <div class="gw-foot"><span>International site: an independent concept of the ${T.short} Tokyo Mega Hub network.</span><span>Domestic site: opens the official ${T.name} website.</span></div>`;
    document.body.appendChild(el);
    const enter = () => {
      try { sessionStorage.setItem(KEY, 'intl'); } catch (e) {}
      el.classList.add('out'); document.documentElement.classList.remove('gw-on');
      setTimeout(() => el.remove(), 600);
      if (/[?&]gateway\b/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash);
    };
    el.querySelector('#gwIntl').addEventListener('click', enter);
    el.addEventListener('keydown', e => { if (e.key === 'Escape') enter(); });
    el.querySelector('#gwIntl').focus({ preventScroll: true });
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
