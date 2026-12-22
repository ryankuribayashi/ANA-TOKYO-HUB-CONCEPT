// Site language (EN / 日本語). One switch for the whole site: the choice is remembered across pages, static text
// uses data-en / data-jp attributes, and scripts that draw their own text call I18N.t(en, jp) and redraw on
// the 'langchange' event.
(function () {
  const KEY = 'site-lang';
  let lang = 'en';
  try { lang = localStorage.getItem(KEY) === 'jp' ? 'jp' : 'en'; } catch (e) {}

  function apply() {
    document.documentElement.lang = lang === 'jp' ? 'ja' : 'en';
    document.querySelectorAll('[data-en]').forEach(el => { const v = lang === 'jp' ? el.dataset.jp : el.dataset.en; if (v != null) el.innerHTML = v; });
    document.querySelectorAll('input[data-placeholder-en]').forEach(el => { el.placeholder = lang === 'jp' ? el.dataset.placeholderJp : el.dataset.placeholderEn; });
    document.getElementById('lang-en')?.classList.toggle('active', lang === 'en');
    document.getElementById('lang-jp')?.classList.toggle('active', lang === 'jp');
  }
  function set(l) {
    lang = l === 'jp' ? 'jp' : 'en';
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    apply();
    window.dispatchEvent(new Event('langchange'));
  }
  // Japanese domestic airports carry no Japanese name in airports.js
  const JP_CITY = { KOJ:'鹿児島', KMJ:'熊本', NGS:'長崎', OIT:'大分', MYJ:'松山', TAK:'高松', KCZ:'高知', HIJ:'広島', OKJ:'岡山', TTJ:'鳥取', YGJ:'米子', UBJ:'山口宇部', IWK:'岩国',
    TKS:'徳島', KMI:'宮崎', ISG:'石垣', MMY:'宮古', HKD:'函館', AXT:'秋田', ONJ:'大館能代', SYO:'庄内', KMQ:'小松', TOY:'富山', NTQ:'能登', HSG:'佐賀', KUH:'釧路', SHB:'中標津',
    WKJ:'稚内', MBE:'紋別', HAC:'八丈島', UKB:'神戸', OBO:'帯広', MMB:'女満別', AKJ:'旭川', AOJ:'青森', MSJ:'三沢', GAJ:'山形', SHM:'南紀白浜', IZO:'出雲', KKJ:'北九州', ASJ:'奄美' };
  // city name in the current language: from the airport's Japanese name (ロンドン・ヒースロー空港 → ロンドン)
  function city(code, l = lang) {
    const ap = (typeof AIRPORTS !== 'undefined' && AIRPORTS[code]) || {};
    if (code === 'NRT') return l === 'jp' ? '東京' : 'Tokyo';
    if (l === 'jp' && JP_CITY[code]) return JP_CITY[code];
    if (l !== 'jp' || !ap.nameJP) return ap.city || code;
    return ap.nameJP.replace(/(国際)?空港$/, '').split(/[・＝]/)[0] || ap.city || code;
  }
  window.I18N = {
    get lang() { return lang; },
    set, apply, city,
    t: (en, jp) => (lang === 'jp' && jp != null ? jp : en),
    // both languages as data attributes, for text the switch should flip without a redraw
    both: (en, jp) => `data-en="${String(en).replace(/"/g, '&quot;')}" data-jp="${String(jp).replace(/"/g, '&quot;')}"`,
    date: (d, opts) => new Date(d + 'T12:00:00').toLocaleDateString(lang === 'jp' ? 'ja-JP' : 'en-US', opts || { weekday: 'short', month: 'short', day: 'numeric' }),
  };
  const init = () => {
    document.getElementById('langToggle')?.addEventListener('click', () => set(lang === 'en' ? 'jp' : 'en'));
    if (lang === 'jp') apply();
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
