// Promotional banners for the ANA and JAL sites. Each fare banner is checked against the booking engine: it links
// to the first date (3–5 weeks out) on which the route really has a flight in that cabin, and shows the price the
// search sells on that date, so an advert never lands on "no flights" or promises a different fare.
//   Promos.render(el, 'ANA' | 'JAL', { compact })   compact = one rotating banner (booking side panel)
(function () {
  const T = (en, jp) => (window.I18N ? I18N.t(en, jp) : en);
  const yen = v => '¥' + Math.round(v).toLocaleString('en-US');
  const dayStr = n => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
  const CAB = { fc: 'First Class', bc: 'Business', pe: 'Premium Economy', e: 'Economy' };
  const CAB_JP = { fc: 'ファーストクラス', bc: 'ビジネスクラス', pe: 'プレミアムエコノミー', e: 'エコノミー' };
  const partnerN = c => { try { return JOURNEYS.stats(c).partnerAirlines.length; } catch (e) { return 0; } };
  const daily = (S, code) => S[code] ? S[code].outDeps.length : 0;

  // first date from 3 weeks out with a sellable trip in this cabin, its return a week later, and the fare
  const cache = {};
  function offer(carrier, to, k) {
    const id = carrier + to + k; if (id in cache) return cache[id];
    let res = null;
    if (typeof JOURNEYS !== 'undefined') {
      for (let n = 21; n <= 35 && !res; n++) {
        const d = dayStr(n), out = JOURNEYS.search('NRT', to, { date: d, scope: carrier, cabinKey: k, findNear: false });
        const priced = out.cards.filter(c => c.prices[k] && c.segments.length === 1 && !c.partnerLegs);   // the airline's own nonstop if (!priced.length) continue;
        let ret = null;
        for (let m = 7; m <= 10 && !ret; m++) { const rd = dayStr(n + m); if (JOURNEYS.search(to, 'NRT', { date: rd, scope: carrier, cabinKey: k, findNear: false }).cards.some(c => c.prices[k] && c.segments.length === 1 && !c.partnerLegs)) ret = rd; }
        res = { date: d, ret, price: Math.min(...priced.map(c => c.prices[k])) };
      }
    }
    return (cache[id] = res);
  }
  const link = (carrier, to, k, o) => `results.html?${new URLSearchParams({ from: 'NRT', to, date: o.date, cabin: CAB[k], pax: 1, ...(o.ret ? { trip: 'round', ret: o.ret } : { trip: 'oneway' }), ...(carrier === 'JAL' ? { carrier: 'JAL' } : {}) })}`;

  function list(carrier) {
    const S = carrier === 'JAL' ? (typeof JAL_SCHEDULE !== 'undefined' ? JAL_SCHEDULE : {}) : (typeof SCHEDULE !== 'undefined' ? SCHEDULE : {});
    const city = c => (window.I18N ? I18N.city(c) : AIRPORTS[c]?.city || c);
    const fare = (code, k, p) => { const o = offer(carrier, code, k); return o ? { ...p, k, price: o.price, href: link(carrier, code, k, o) } : null; };
    if (carrier === 'JAL') {
      const xlr = Object.entries(S).filter(([, s]) => !s.domestic && s.ac.every(a => a === 11)).sort((a, b) => a[1].prices.e - b[1].prices.e)[0];
      return [
        fare('LHR', 'fc', { big: true, img: 'assets/fleet-jal-a351.jpg', tag: T('JAL First · A350-1000', 'JALファースト · A350-1000'),
          title: T('First Class to London', 'ファーストクラスでロンドンへ'), sub: T('A private suite with a door, on JAL\'s new flagship', 'ドア付きの個室スイート。JALの新フラッグシップで') }),
        xlr && fare(xlr[0], 'e', { img: 'assets/fleet-jal-a321xlr.jpg', tag: T('New · A321XLR', '新機材 · A321XLR'),
          title: T(`Nonstop to ${city(xlr[0])}`, `${city(xlr[0])}へ直行`), sub: T('Smaller cities, nonstop on the long-range A321XLR', '長距離型A321XLRで、地方都市へもノンストップ') }),
        fare('HNL', 'e', { img: 'assets/fleet-jal-a359.jpg', tag: T('Hawaii', 'ハワイ'), title: T('Honolulu on the A350', 'A350でホノルルへ'),
          sub: T(daily(S, 'HNL') > 1 ? `${daily(S, 'HNL')}× daily from the Tokyo Mega Hub` : 'Daily from the Tokyo Mega Hub', `東京メガハブから毎日${daily(S, 'HNL') > 1 ? daily(S, 'HNL') + '便' : '運航'}`) }),
        fare('HEL', 'bc', { img: 'assets/fleet-jal-789.jpg', tag: T('Europe · oneworld', 'ヨーロッパ · ワンワールド'), title: T('Helsinki in Business', 'ビジネスクラスでヘルシンキへ'),
          sub: T('Connect to Finnair across the Nordics on one ticket', 'フィンエアーに乗り継いで北欧各地へ、1枚の航空券で') }),
        { img: 'assets/fleet-jal-788.jpg', href: 'jal-destinations.html', cta: T('Explore partners', 'パートナー就航地を見る'), tag: T('oneworld', 'ワンワールド'),
          title: T('Calgary & Anchorage, on one JAL ticket', 'カルガリーもアンカレッジも、JALの航空券で'), sub: T('Partner-only cities with WestJet and Alaska · see them on the globe', 'ウエストジェット・アラスカ航空の就航地 · 地球儀で見る') },
      ].filter(Boolean);
    }
    return [
      fare('JFK', 'fc', { big: true, img: 'assets/hero-777.webp', tag: T('ANA First · 777-9', 'ANAファースト · 777-9'), title: T('The Suite to New York', 'スイートでニューヨークへ'),
        sub: T('Enclosed First suites on the new Boeing 777-9 flagship', '新フラッグシップ ボーイング777-9の個室ファーストスイート') }),
      fare('LHR', 'bc', { img: 'assets/dest-london.jpg', tag: T('Europe in Business', 'ビジネスクラスでヨーロッパへ'), title: T('London, lie-flat', 'フルフラットでロンドンへ'),
        sub: T('Lie-flat Business with direct aisle access', '全席通路アクセスのフルフラットシート') }),
      fare('SYD', 'e', { img: 'assets/dest-sydney.avif', tag: T('Southern summer', '南半球の夏'), title: T('Sydney from Tokyo', '東京からシドニーへ'),
        sub: T('On the 777-8 · domestic connections through Tokyo', '777-8で運航 · 国内各地から東京乗り継ぎ') }),
      fare('SIN', 'e', { img: 'assets/dest-singapore.webp', tag: T('Weekend in Asia', '週末はアジアへ'), title: T(`Singapore, ${daily(S, 'SIN')}× daily`, `シンガポールへ1日${daily(S, 'SIN')}便`),
        sub: T('Departures through the day', '朝から夜まで選べる出発時刻') }),
      { img: 'assets/hero-sa-night.jpg', href: 'destinations.html', cta: T('See partner cities', 'パートナー就航地を見る'), tag: T('Star Alliance', 'スターアライアンス'),
        title: T(`One ticket, ${partnerN('ANA') || 'many'} partner airlines`, `${partnerN('ANA') || ''}社のパートナー航空会社を1枚の航空券で`), sub: T('Thai, Lufthansa, United and more, connecting through Tokyo', 'タイ国際航空、ルフトハンザ、ユナイテッドなど。東京で乗り継ぎ') },
      { img: 'assets/hero-tarmac-sunset.jpg', href: 'mileage-club.html', cta: T('Join free', '無料で入会'), tag: T('ANA Mileage Club', 'ANAマイレージクラブ'),
        title: T('Earn on every flight', 'すべてのフライトでマイルを'), sub: T('Miles on ANA and Star Alliance flights · upgrades from 15,000 miles', 'ANAとスターアライアンス便でマイルが貯まる · 15,000マイルからアップグレード') },
    ].filter(Boolean);
  }

  const card = (p, cls) => `<a class="promo ${cls || ''}" href="${p.href}">
      <div class="promo-img" style="background-image:url('${p.img}')"></div>
      <div class="promo-body">
        <span class="promo-tag">${p.tag}</span>
        <div class="promo-title">${p.title}</div>
        <div class="promo-sub">${p.sub}</div>
        ${p.price ? `<div class="promo-price"><small>${T(CAB[p.k] + ' from', CAB_JP[p.k])}</small><b>${yen(p.price)}</b><small>${T('one way', '片道〜')}</small></div>` : ''}
        <span class="promo-cta">${p.cta || T('Book now', '予約する')} →</span>
      </div></a>`;

  function render(el, carrier, opts = {}) {
    if (!el) return;
    let timer = 0, i = -1;
    const draw = () => {
      const L = list(carrier); if (!L.length) return;
      if (opts.compact) {
        const pool = L.filter(p => !p.big); if (i < 0) i = Math.floor(Math.random() * pool.length);
        el.innerHTML = `<div class="promo-ad-label">${T(carrier + ' offers', carrier + 'のおすすめ')}</div>` + card(pool[i % pool.length], 'promo-compact');
        return;
      }
      const [big, ...rest] = L;
      el.innerHTML = `<div class="promo-grid">${card(big, 'promo-big')}${rest.slice(0, 4).map(p => card(p)).join('')}</div>
        <div class="promo-note">${T('Concept fares: one way per person from Tokyo, taxes included, on the date the offer links to. Seats are limited.', 'コンセプト運賃：東京発・お一人様片道・税込、リンク先の日付の運賃です。座席数には限りがあります。')}</div>`;
    };
    draw();
    if (opts.compact) timer = setInterval(() => { i++; draw(); }, 9000);
    window.addEventListener('langchange', draw);
  }
  window.Promos = { render };
})();
