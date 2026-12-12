// Japanese domestic airports used by js/domestic.js (the terminal map's Haneda domestic timetable), plus helpers
// the destinations globe uses to list them. Coordinates are the airports' reference points.
(function () {
  const JP = {
    KOJ: ['Kagoshima', 'Kagoshima Airport', 31.8034, 130.7194], KMJ: ['Kumamoto', 'Kumamoto Airport', 32.8373, 130.8550],
    NGS: ['Nagasaki', 'Nagasaki Airport', 32.9169, 129.9136], OIT: ['Oita', 'Oita Airport', 33.4794, 131.7372],
    MYJ: ['Matsuyama', 'Matsuyama Airport', 33.8272, 132.6997], TAK: ['Takamatsu', 'Takamatsu Airport', 34.2142, 134.0156],
    KCZ: ['Kochi', 'Kochi Ryoma Airport', 33.5461, 133.6694], HIJ: ['Hiroshima', 'Hiroshima Airport', 34.4361, 132.9194],
    OKJ: ['Okayama', 'Okayama Momotaro Airport', 34.7569, 133.8553], TTJ: ['Tottori', 'Tottori Sand Dunes Conan Airport', 35.5301, 134.1667],
    YGJ: ['Yonago', 'Yonago Kitaro Airport', 35.4922, 133.2364], UBJ: ['Ube', 'Yamaguchi Ube Airport', 33.9300, 131.2790],
    IWK: ['Iwakuni', 'Iwakuni Kintaikyo Airport', 34.1439, 132.2361], TKS: ['Tokushima', 'Tokushima Awaodori Airport', 34.1328, 134.6067],
    KMI: ['Miyazaki', 'Miyazaki Airport', 31.8772, 131.4486], ISG: ['Ishigaki', 'New Ishigaki Airport', 24.3964, 124.2450],
    MMY: ['Miyako', 'Miyako Airport', 24.7828, 125.2950], HKD: ['Hakodate', 'Hakodate Airport', 41.7700, 140.8219],
    AXT: ['Akita', 'Akita Airport', 39.6156, 140.2186], ONJ: ['Odate-Noshiro', 'Odate-Noshiro Airport', 40.1919, 140.3714],
    SYO: ['Shonai', 'Shonai Airport', 38.8122, 139.7872], KMQ: ['Komatsu', 'Komatsu Airport', 36.3946, 136.4067],
    TOY: ['Toyama', 'Toyama Kitokito Airport', 36.6483, 137.1875], NTQ: ['Noto', 'Noto Satoyama Airport', 37.2931, 136.9622],
    HSG: ['Saga', 'Kyushu Saga International Airport', 33.1497, 130.3022], KUH: ['Kushiro', 'Kushiro Tancho Airport', 43.0410, 144.1930],
    SHB: ['Nakashibetsu', 'Nakashibetsu Airport', 43.5775, 144.9600], WKJ: ['Wakkanai', 'Wakkanai Airport', 45.4042, 141.8008],
    MBE: ['Monbetsu', 'Okhotsk Monbetsu Airport', 44.3039, 143.4042], HAC: ['Hachijojima', 'Hachijojima Airport', 33.1150, 139.7856],
    UKB: ['Kobe', 'Kobe Airport', 34.6328, 135.2239], OBO: ['Obihiro', 'Tokachi-Obihiro Airport', 42.7333, 143.2172],
    MMB: ['Memanbetsu', 'Memanbetsu Airport', 43.8806, 144.1642], AKJ: ['Asahikawa', 'Asahikawa Airport', 43.6708, 142.4475],
    AOJ: ['Aomori', 'Aomori Airport', 40.7347, 140.6908], MSJ: ['Misawa', 'Misawa Airport', 40.7033, 141.3681],
    GAJ: ['Yamagata', 'Oyamazaki Yamagata Airport', 38.4119, 140.3714], SHM: ['Shirahama', 'Nanki-Shirahama Airport', 33.6622, 135.3644],
    IZO: ['Izumo', 'Izumo Enmusubi Airport', 35.4136, 132.8900], KKJ: ['Kitakyushu', 'Kitakyushu Airport', 33.8459, 131.0349],
    ASJ: ['Amami', 'Amami Airport', 28.4306, 129.7125],
  };
  if (typeof AIRPORTS !== 'undefined') Object.entries(JP).forEach(([c, [city, name, lat, lng]]) => { if (!AIRPORTS[c]) AIRPORTS[c] = { city, name, country: 'Japan', lat, lng }; });

  const hh = m => { const n = ((m % 1440) + 1440) % 1440; return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); };
  const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const km = (a, b) => { const R = 6371, d = Math.PI / 180, x = Math.sin((b.lat - a.lat) * d / 2) ** 2 + Math.cos(a.lat * d) * Math.cos(b.lat * d) * Math.sin((b.lng - a.lng) * d / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
  const flights = (carrier, code) => (typeof DOMESTIC !== 'undefined' ? DOMESTIC : []).filter(f => f.carrier === carrier && f.dest === code);
  const short = n => (n || '').replace('Boeing ', 'B').replace('Airbus ', '').replace('Bombardier ', '').replace('De Havilland Canada ', '');
  // fare guide: the trunk routes' economy fares per km, applied to the distance from Tokyo
  function fare(code, sched) {
    const nrt = { lat: 35.7647, lng: 140.3865 }, ap = AIRPORTS[code]; if (!ap) return null;
    const trunk = Object.entries(sched || {}).filter(([c, s]) => s.domestic && s.prices?.e && AIRPORTS[c]);
    const k = trunk.length ? trunk.reduce((t, [c, s]) => t + s.prices.e / Math.max(250, km(nrt, AIRPORTS[c])), 0) / trunk.length : 20;
    const lo = trunk.length ? Math.min(...trunk.map(([, s]) => s.prices.e)) * 0.8 : 9000;
    return Math.round(Math.max(lo, k * Math.max(250, km(nrt, ap))) / 100) * 100;
  }
  window.DOM_ROUTES = {
    codes: carrier => [...new Set((typeof DOMESTIC !== 'undefined' ? DOMESTIC : []).filter(f => f.carrier === carrier).map(f => f.dest))],
    has: (carrier, code) => flights(carrier, code).length > 0,
    row(carrier, code, sched) {
      const fl = flights(carrier, code); if (!fl.length) return null;
      const deps = fl.filter(f => f.kind === 'dep').sort((a, b) => toMin(a.time) - toMin(b.time));
      const ac = [...new Set(fl.map(f => short(f.acName)))];
      return { freq: deps.length + '× daily', ac: ac.join(' · '), times: deps.map(f => f.time), tz: 'JST', price: fare(code, sched), priceNote: 'guide', no: deps[0]?.no };
    },
    detailHTML(carrier, code, sched) {
      const fl = flights(carrier, code), deps = fl.filter(f => f.kind === 'dep').sort((a, b) => toMin(a.time) - toMin(b.time)), arrs = fl.filter(f => f.kind === 'arr').sort((a, b) => toMin(a.time) - toMin(b.time));
      const ops = [...new Set(fl.map(f => f.op).filter(Boolean))], ac = [...new Set(fl.map(f => f.acName))], p = fare(code, sched);
      let h = `<div class="dp-section"><div class="dp-section-label">Service Frequency</div><div class="dp-section-val">${deps.length}× daily · domestic</div></div>`;
      h += `<div class="dp-section"><div class="dp-section-label">Departures from Tokyo</div><div class="dp-banks">${deps.map(f => `<span class="dp-bank-chip">${f.time} · ${f.no}</span>`).join('')}</div></div>`;
      h += `<div class="dp-section"><div class="dp-section-label">Arrivals into Tokyo</div><div class="dp-banks">${arrs.map(f => `<span class="dp-bank-chip" style="background:#F9FAFB;color:#374151;border-color:#E5E7EB;">${f.time} · ${f.no}</span>`).join('')}</div></div>`;
      h += `<div class="dp-section"><div class="dp-section-label">Aircraft</div><div class="dp-ac-chips">${ac.map(a => `<span class="dp-ac-chip">${a}</span>`).join('')}</div></div>`;
      if (ops.length) h += `<div class="dp-section"><div class="dp-section-label">Operated by</div><div class="dp-section-val">${ops.join(', ')} on some flights</div></div>`;
      if (p) h += `<div class="dp-section"><div class="dp-section-label">Economy from (fare guide)</div><div class="dp-section-val gold">¥${p.toLocaleString()}</div></div>`;
      return h;
    },
    hh,
  };
})();
