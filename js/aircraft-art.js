// Aircraft illustrations for the booking pages: a side profile (header route strip) and a top view (route globe),
// drawn per aircraft type in the operating airline's livery. SVG strings, no external images except tail logos.
(function () {
  const LOGO = {
    'ANA': null, 'JAL': 'assets/oneworld/jal.svg', 'Japan Airlines': 'assets/oneworld/jal.svg',
    'American Airlines': 'assets/oneworld/american-airlines.svg', 'British Airways': 'assets/oneworld/british-airways.svg', 'Iberia': 'assets/oneworld/iberia.svg',
    'Finnair': 'assets/oneworld/finnair.svg', 'Qatar Airways': 'assets/oneworld/qatar-airways.svg', 'Qantas': 'assets/oneworld/qantas.svg', 'Fiji Airways': 'assets/oneworld/fiji-airways.svg',
    'WestJet': 'assets/oneworld/westjet.svg', 'Hawaiian Airlines (Alaska)': 'assets/oneworld/hawaiian-airlines.svg', 'Hawaiian Airlines': 'assets/oneworld/hawaiian-airlines.svg',
    'Cathay Pacific': 'assets/oneworld/cathay-pacific.svg', 'Malaysia Airlines': 'assets/oneworld/malaysia-airlines.svg', 'SriLankan Airlines': 'assets/oneworld/srilankan-airlines.svg',
    'United Airlines': 'assets/united.png', 'Lufthansa': 'assets/lufthansa.png', 'SWISS': 'assets/swiss.png', 'Turkish Airlines': 'assets/turkish.png', 'Air Canada': 'assets/air-canada.png',
    'Austrian Airlines': 'assets/austrian.png', 'Air New Zealand': 'assets/air-new-zealand.png', 'LOT Polish Airlines': 'assets/lot-polish.png', 'Air India': 'assets/air-india.png',
    'Thai Airways': 'assets/thai-airways.webp', 'Singapore Airlines': 'assets/singapore-airlines.webp', 'EVA Air': 'assets/eva-air.png', 'Air China': 'assets/air-china.png', 'ITA Airways': 'assets/ita-airways.png',
  };
  const TAIL = { 'American Airlines': '#9DA6AB', 'British Airways': '#1B3A6B', 'Qatar Airways': '#5C0632', 'Qantas': '#E40000', 'Cathay Pacific': '#00645A', 'Finnair': '#0B1560',
    'Iberia': '#D7192D', 'Malaysia Airlines': '#0A3D8F', 'SriLankan Airlines': '#1B2A6B', 'Fiji Airways': '#2B2B2B', 'WestJet': '#00A3AD', 'Hawaiian Airlines (Alaska)': '#4B2A84',
    'United Airlines': '#1A2C5B', 'Lufthansa': '#05164D', 'SWISS': '#E2001A', 'Turkish Airlines': '#C8102E', 'Air Canada': '#D22630', 'Austrian Airlines': '#D81E05', 'Air New Zealand': '#111111',
    'LOT Polish Airlines': '#11397E', 'Air India': '#B71C1C', 'Thai Airways': '#5B2C83', 'Singapore Airlines': '#F4B400', 'EVA Air': '#00704A', 'Air China': '#C8102E', 'ITA Airways': '#0047BB',
    'EgyptAir': '#13294B', 'Ethiopian Airlines': '#078930' };

  // per type: body length, engine size, window-mask cockpit (A350), raked wingtip (787), narrowbody
  function typeOf(name) {
    const n = name || '';
    if (/777-9|777-8|777X/.test(n)) return { L: 186, eng: 1.25, x: 1, wide: true };
    if (/777/.test(n)) return { L: 178, eng: 1.2, wide: true };
    if (/A350-1000/.test(n)) return { L: 182, eng: 1.1, mask: true, wide: true };
    if (/A350/.test(n)) return { L: 172, eng: 1.1, mask: true, wide: true };
    if (/787-10/.test(n)) return { L: 176, eng: 1.05, rake: true, wide: true };
    if (/787-9/.test(n)) return { L: 170, eng: 1.05, rake: true, wide: true };
    if (/787/.test(n)) return { L: 162, eng: 1.05, rake: true, wide: true };
    if (/767|A330|A340|747/.test(n)) return { L: 168, eng: 1.0, wide: true };
    if (/A321|A320|737|A319|A220|E19|E17|Q400|ATR|Dash/.test(n)) return { L: 146, eng: 0.8, narrow: true };
    return { L: 170, eng: 1.0, wide: true };
  }
  function livery(seg) {
    const op = seg.operator || seg.carrier, air = seg.airline || op;
    if (!seg.partner && op === 'ANA') return { kind: 'ANA', tail: '#0B3D91', tail2: '#2E7DD7', title: 'ANA', titleCol: '#0B3D91', belly: '#D9DEE6', stripe: '#0B3D91', logo: null };
    if (!seg.partner && op === 'JAL') return { kind: 'JAL', tail: '#FFFFFF', title: 'JAPAN AIRLINES', titleCol: '#111', belly: '#E6E8EC', stripe: null, logo: LOGO.JAL };
    return { kind: 'partner', tail: TAIL[air] || '#334155', title: (air || '').toUpperCase(), titleCol: '#334155', belly: '#E3E6EA', stripe: null, logo: LOGO[air] || null };
  }
  let uid = 0;

  // side profile, nose to the right. viewBox 0 0 200 64
  function side(seg) {
    const t = typeOf(seg.aircraft), v = livery(seg), id = 'ac' + (++uid), L = t.L, x0 = 14, x1 = x0 + L, cy = 33, h = t.narrow ? 9.5 : 12.5;
    const top = cy - h / 2, bot = cy + h / 2;
    const body = `M${x0 + 16},${top} L${x1 - 18},${top} C${x1 - 6},${top} ${x1 + 1},${cy - 1} ${x1 + 1},${cy + 1.2} C${x1 + 1},${bot - 1} ${x1 - 8},${bot} ${x1 - 20},${bot} L${x0 + 24},${bot} C${x0 + 12},${bot - 1} ${x0 + 4},${cy - 1} ${x0},${top - 3} L${x0 + 2},${top - 4} C${x0 + 8},${top - 1} ${x0 + 12},${top} ${x0 + 16},${top}Z`;
    const finH = t.narrow ? 19 : 23, fin = `M${x0 + 4},${top - 3} L${x0 - 3},${top - finH} L${x0 + 9},${top - finH} L${x0 + 30},${top}Z`;
    const win = []; const wx0 = x0 + 34, wx1 = x1 - 24, step = t.narrow ? 3.6 : 3.2;
    for (let x = wx0; x < wx1; x += step) if (Math.abs(x - (x0 + L * 0.47)) > 3 && Math.abs(x - (x1 - 40)) > 2) win.push(`<rect x="${x.toFixed(1)}" y="${top + 2.6}" width="1.5" height="2" rx=".7" fill="#1F2937" opacity=".85"/>`);
    const wingX = x0 + L * (t.narrow ? 0.5 : 0.47), eW = 18 * t.eng, eH = 7 * t.eng;
    const wing = `M${wingX + 14},${cy + 2} L${wingX - 16},${bot + 6} L${wingX - 9},${bot + 6.5} L${wingX + 24},${cy + 3}Z`;
    const eng = `<g><rect x="${wingX - 2}" y="${bot + 0.5}" width="${eW}" height="${eH}" rx="${eH / 2}" fill="#E5E7EB" stroke="#9CA3AF" stroke-width=".5"/>
      <rect x="${wingX - 2 + eW - 3}" y="${bot + 0.9}" width="3" height="${eH - 0.8}" rx="1.4" fill="#374151"/>
      ${v.kind === 'ANA' ? `<rect x="${wingX + 1}" y="${bot + 0.5}" width="${eW * 0.45}" height="${eH}" rx="${eH / 2}" fill="#0B3D91" opacity=".9"/>` : ''}</g>`;
    const cockpit = t.mask ? `<path d="M${x1 - 14},${top + 1.6} L${x1 - 5},${top + 2.2} C${x1 - 3},${top + 3} ${x1 - 3},${top + 4.6} ${x1 - 6},${top + 4.6} L${x1 - 15},${top + 4.4}Z" fill="#111827"/>`
      : `<path d="M${x1 - 12},${top + 2.2} L${x1 - 6},${top + 2.4} L${x1 - 4.5},${top + 4.2} L${x1 - 12},${top + 4.2}Z" fill="#1F2937"/>`;
    const hstab = `M${x0 + 3},${cy - 1} L${x0 - 5},${cy + 1} L${x0 + 14},${cy + 1.6}Z`;
    const stripe = v.stripe ? `<rect x="${x0 + 22}" y="${cy + 3.6}" width="${L - 44}" height="1.1" fill="${v.stripe}"/><rect x="${x0 + 22}" y="${cy + 4.8}" width="${L - 44}" height=".6" fill="#4FA3E0"/>` : '';
    const titleX = x1 - (t.narrow ? 56 : 66);
    const title = v.kind === 'ANA' ? `<text x="${titleX}" y="${top + 9.2}" font-family="Inter,Arial" font-weight="900" font-style="italic" font-size="5.6" fill="${v.titleCol}">ANA</text>`
      : v.kind === 'JAL' ? `<text x="${titleX - 10}" y="${top + 9}" font-family="Inter,Arial" font-weight="900" font-style="italic" font-size="4.6" fill="#111" letter-spacing=".2">JAPAN AIRLINES</text>`
      : `<text x="${titleX - 8}" y="${top + 9}" font-family="Inter,Arial" font-weight="800" font-size="3.8" fill="${v.titleCol}">${v.title.slice(0, 22)}</text>`;
    const finFill = v.kind === 'ANA' ? `url(#${id}g)` : v.tail;
    const finLogo = v.kind === 'ANA' ? `<text x="${x0 - 1}" y="${top - finH * 0.42}" font-family="Inter,Arial" font-weight="900" font-style="italic" font-size="7" fill="#fff" transform="rotate(-6 ${x0} ${top - 10})">ANA</text>`
      : v.logo ? `<image href="${v.logo}" x="${x0 - 0.5}" y="${top - finH + 3}" width="${finH * 0.62}" height="${finH * 0.62}" clip-path="url(#${id}c)" preserveAspectRatio="xMidYMid meet"/>` : '';
    return `<svg class="ac-side" viewBox="-8 0 216 64" xmlns="http://www.w3.org/2000/svg" aria-label="${seg.aircraft || 'Aircraft'}">
      <defs><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#F7F8FA"/><stop offset="1" stop-color="${v.belly}"/></linearGradient>
        <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${v.tail2 || v.tail}"/><stop offset="1" stop-color="${v.tail}"/></linearGradient>
        <clipPath id="${id}c"><path d="${fin}"/></clipPath></defs>
      <ellipse cx="${(x0 + x1) / 2}" cy="60" rx="${L * 0.42}" ry="2.2" fill="#000" opacity=".12"/>
      <path d="${wing}" fill="#B8BEC7"/>
      <path d="${fin}" fill="${finFill}" stroke="#CBD2DA" stroke-width=".4"/>${finLogo}
      <path d="${body}" fill="url(#${id}b)" stroke="#C9CFD7" stroke-width=".5"/>
      ${stripe}${win.join('')}${cockpit}${title}
      <path d="${hstab}" fill="#C3C9D1"/>
      ${eng}
    </svg>`;
  }

  // top view, nose up. viewBox 0 0 100 100
  function topView(seg) {
    const t = typeOf(seg.aircraft), v = livery(seg), span = t.narrow ? 36 : 46, len = t.narrow ? 40 : 46, w = t.narrow ? 4.2 : 5.4;
    const sweep = t.narrow ? 10 : 13, root = 50 - len * 0.02;
    const tailCol = v.kind === 'ANA' ? '#0B3D91' : v.kind === 'JAL' ? '#C8102E' : v.tail;
    return `<svg class="ac-top" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <g filter="drop-shadow(0 1.5px 1.5px rgba(0,0,0,.45))">
      <path d="M${50 - w * 0.4},${root} L${50 - span},${root + sweep} L${50 - span},${root + sweep + 3.2} L${50 - w * 0.4},${root + 9} Z M${50 + w * 0.4},${root} L${50 + span},${root + sweep} L${50 + span},${root + sweep + 3.2} L${50 + w * 0.4},${root + 9} Z" fill="#E7EAEE" stroke="#9CA3AF" stroke-width=".5"/>
      ${t.rake ? '' : ''}
      <rect x="${50 - span * 0.42 - 2.6}" y="${root + sweep * 0.42 - 3}" width="5.2" height="9" rx="2.4" fill="#D1D5DB" stroke="#6B7280" stroke-width=".4"/>
      <rect x="${50 + span * 0.42 - 2.6}" y="${root + sweep * 0.42 - 3}" width="5.2" height="9" rx="2.4" fill="#D1D5DB" stroke="#6B7280" stroke-width=".4"/>
      <path d="M50,${50 - len / 2} C${50 + w},${50 - len / 2 + 6} ${50 + w / 2},${50 - len / 2 + 9} ${50 + w / 2},${50} L${50 + w / 2 - 0.6},${50 + len / 2 - 4} L50,${50 + len / 2} L${50 - w / 2 + 0.6},${50 + len / 2 - 4} L${50 - w / 2},50 C${50 - w / 2},${50 - len / 2 + 9} ${50 - w},${50 - len / 2 + 6} 50,${50 - len / 2} Z" fill="#FAFBFC" stroke="#9CA3AF" stroke-width=".5"/>
      <path d="M${50 - 1},${50 + len / 2 - 9} L${50 - 13},${50 + len / 2 - 3} L${50 - 13},${50 + len / 2 - 1} L50,${50 + len / 2 - 3} L${50 + 13},${50 + len / 2 - 1} L${50 + 13},${50 + len / 2 - 3} L${50 + 1},${50 + len / 2 - 9} Z" fill="#E7EAEE" stroke="#9CA3AF" stroke-width=".4"/>
      <rect x="${50 - 0.9}" y="${50 + len / 2 - 13}" width="1.8" height="12" rx=".9" fill="${tailCol}"/>
      <path d="M${50 - 1.6},${50 - len / 2 + 3.2} L${50 + 1.6},${50 - len / 2 + 3.2} L${50 + 1.2},${50 - len / 2 + 4.6} L${50 - 1.2},${50 - len / 2 + 4.6} Z" fill="#1F2937"/>
      </g></svg>`;
  }
  window.AircraftArt = { side, top: topView, typeOf, livery };
})();
