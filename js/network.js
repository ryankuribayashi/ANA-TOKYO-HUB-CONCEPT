// ── Network helpers — one source of truth for "which aircraft flies where, how
// often". Everything here is derived live from SCHEDULE / KIX_SCHEDULE /
// JAL_SCHEDULE in flights.js, so changing a frequency or aircraft there updates
// the fleet pages (route lists, counts, stats) automatically, and
// tools/sync-studio.js uses the same functions to regenerate the Cabin Layout
// Studio's Fleet Plan data. Load after airports.js and flights.js.
//
// Frequency model (same one search uses): each schedule entry has one slot per
// daily departure — `ac[i]` is the aircraft on slot i — and an optional `days`
// array (0=Sun … 6=Sat) for routes that don't run every day.
const NETWORK = (function () {
  const REGION_BY_COUNTRY = {
    USA: 'na', Canada: 'na', Mexico: 'na',
    Japan: 'dom',
    India: 'sa', Pakistan: 'sa', 'Sri Lanka': 'sa', Bangladesh: 'sa', Nepal: 'sa', Maldives: 'sa',
    UAE: 'me', Qatar: 'me', 'Saudi Arabia': 'me', Oman: 'me', Bahrain: 'me', Kuwait: 'me',
    Australia: 'oc', 'New Zealand': 'oc', Fiji: 'oc', Guam: 'oc',
    'South Korea': 'asia', China: 'asia', 'Hong Kong': 'asia', Macau: 'asia', Taiwan: 'asia',
    Singapore: 'asia', Thailand: 'asia', Vietnam: 'asia', Indonesia: 'asia', Malaysia: 'asia',
    Brazil: 'latam', Argentina: 'latam', Chile: 'latam', Peru: 'latam', Colombia: 'latam',
    Philippines: 'asia', Cambodia: 'asia', Myanmar: 'asia', Laos: 'asia', Mongolia: 'asia',
  };
  // Anything not listed (all of Europe + Turkey) falls through to 'eu'.
  const REGIONS = [
    { key: 'na',   label: 'North America',          css: 'na'   },
    { key: 'eu',   label: 'Europe',                 css: 'eu'   },
    { key: 'me',   label: 'Middle East',            css: 'me'   },
    { key: 'asia', label: 'East & Southeast Asia',  css: 'asia' },
    { key: 'sa',   label: 'South Asia',             css: 'asia' },
    { key: 'oc',   label: 'Oceania & Pacific',      css: 'oc'   },
    { key: 'latam', label: 'South America (fifth freedom)', css: 'na' },
    { key: 'dom',  label: 'Japan Domestic',         css: 'na'   },
  ];

  function regionOf(code) {
    const ap = (typeof AIRPORTS !== 'undefined') ? AIRPORTS[code] : null;
    if (!ap) return 'eu';
    if (code === 'HNL') return 'na';
    return REGION_BY_COUNTRY[ap.country] || 'eu';
  }
  function cityOf(code) {
    const ap = (typeof AIRPORTS !== 'undefined') ? AIRPORTS[code] : null;
    return ap ? ap.city : code;
  }

  // Own-metal schedules per carrier. Partner-operated flights (PARTNER_OPS,
  // KIX_PARTNER_OPS) are deliberately excluded: they don't use ANA/JAL aircraft.
  function schedulesFor(carrier) {
    if (carrier === 'JAL') return [{ hub: 'NRT', s: JAL_SCHEDULE }];
    const out = [{ hub: 'NRT', s: SCHEDULE }];
    if (typeof KIX_SCHEDULE !== 'undefined') out.push({ hub: 'KIX', s: KIX_SCHEDULE });
    return out;
  }
  function daysPerWeek(s) { return s.days ? s.days.length : 7; }

  // Every route a carrier flies, one row per (hub, destination).
  function allRoutes(carrier) {
    const rows = [];
    schedulesFor(carrier).forEach(({ hub, s }) => {
      Object.keys(s).forEach(dest => {
        const e = s[dest];
        const slots = e.outDeps.length;
        const ac = [];
        for (let i = 0; i < slots; i++) ac.push(e.ac[i] != null ? e.ac[i] : e.ac[0]);
        rows.push({
          carrier, hub, dest, city: cityOf(dest), region: regionOf(dest),
          domestic: !!e.domestic || regionOf(dest) === 'dom',
          ac, perDay: slots, days: e.days || null, perWeek: daysPerWeek(e),
          weeklyDeps: slots * daysPerWeek(e), dur: e.dur,
        });
      });
    });
    // fifth-freedom legs (via ↔ dest), flown by NRT-based aircraft
    if (typeof FREEDOM_OPS !== 'undefined') {
      freedomOps(carrier).forEach(op => {
        const slots = op.outDeps.length;
        rows.push({
          carrier, hub: op.via, base: 'NRT', dest: op.dest, city: cityOf(op.dest), region: regionOf(op.dest),
          domestic: false, freedom: true, ac: op.ac.slice(0, slots), perDay: slots, days: op.days || null,
          perWeek: op.days ? op.days.length : 7, weeklyDeps: slots * (op.days ? op.days.length : 7), dur: op.dur,
        });
      });
    }
    return rows;
  }

  // Routes flown by any of the given ACFT codes, with how many of the daily
  // slots those codes actually fly.
  function routesFor(carrier, codes) {
    const set = new Set([].concat(codes));
    return allRoutes(carrier)
      .map(r => {
        const n = r.ac.filter(a => set.has(a)).length;
        return n ? Object.assign({}, r, { n, typeWeeklyDeps: n * r.perWeek }) : null;
      })
      .filter(Boolean)
      .sort((a, b) => (b.typeWeeklyDeps - a.typeWeeklyDeps) || (b.weeklyDeps - a.weeklyDeps) || a.dest.localeCompare(b.dest));
  }

  // "3×d" = the route's every slot is this type; "1 of 3×d" = this type flies
  // one of three daily slots; weekly-only routes show "4×wk".
  function freqLabel(r) {
    const n = r.n != null ? r.n : r.perDay;
    if (r.days) {
      const wk = n * r.days.length;
      return n === r.perDay ? `${wk}×wk` : `${wk} of ${r.perDay * r.days.length}×wk`;
    }
    return n === r.perDay ? `${n}×d` : `${n} of ${r.perDay}×d`;
  }

  function summary(carrier) {
    const rows = allRoutes(carrier);
    const dests = new Set(rows.map(r => r.dest));
    const byCode = {};
    rows.forEach(r => {
      r.ac.forEach(a => {
        byCode[a] = byCode[a] || { weeklyDeps: 0, routes: new Set() };
        byCode[a].weeklyDeps += r.perWeek;
        byCode[a].routes.add(r.hub + '-' + r.dest);
      });
    });
    Object.keys(byCode).forEach(k => { byCode[k].routeCount = byCode[k].routes.size; delete byCode[k].routes; });
    return {
      routes: rows.length,
      destinations: dests.size,
      intlDestinations: new Set(rows.filter(r => !r.domestic).map(r => r.dest)).size,
      weeklyDeps: rows.reduce((t, r) => t + r.weeklyDeps, 0),
      byCode,
    };
  }

  // Route-list HTML for a fleet modal. `p` is the page's CSS prefix set:
  // ANA fleet.html → {block:'ac', head:'rh'}, JAL jal-fleet.html → {block:'jf', head:'jrh'}.
  function renderRoutesHTML(carrier, codes, p) {
    const routes = routesFor(carrier, codes);
    if (!routes.length) return `<div style="font-size:13px;color:#6B7280;">Not currently scheduled on any route.</div>`;
    const hubs = [...new Set(routes.map(r => r.hub))];
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    let html = `<div class="${p.block}-regions">`;
    hubs.forEach(hub => {
      REGIONS.forEach(reg => {
        const list = routes.filter(r => r.hub === hub && r.region === reg.key);
        if (!list.length) return;
        const hubTag = hubs.length > 1 ? ` · from ${hub === 'NRT' ? 'Tokyo (NRT)' : hub === 'KIX' ? 'Osaka (KIX)' : cityOf(hub) + ' (' + hub + ')'}` : '';
        html += `<div><div class="${p.block}-region-head ${p.head}-${reg.css}"><span class="rh-line"></span>${reg.label}${hubTag}</div>`;
        html += `<div class="${p.block}-dest-list${list.length > 4 ? ' cols-3' : ''}">`;
        list.forEach(r => {
          html += `<div class="${p.block}-dest-row"><span class="${p.block}-dest-code">${r.dest}</span><span class="${p.block}-dest-city">${esc(r.city)}</span><span class="${p.block}-dest-freq">${freqLabel(r)}</span></div>`;
        });
        html += `</div></div>`;
      });
    });
    html += `</div>`;
    const wk = routes.reduce((t, r) => t + r.typeWeeklyDeps, 0);
    html += `<div style="font-size:11.5px;color:#6B7280;margin-top:10px;">${routes.length} route${routes.length === 1 ? '' : 's'} · ${wk} departures/week on this configuration · generated live from the network schedule</div>`;
    return html;
  }

  // Seat configuration + fleet size for a fleet-page card, from js/fleet-config.js
  // (written by tools/import-studio.js from a Cabin Layout Studio export).
  // A card can cover one config flown from several hubs (e.g. the 787-9 at NRT
  // and KIX) — fleet sizes are summed across those groups.
  function fleetInfo(carrier, codes) {
    if (typeof FLEET_CONFIG === 'undefined') return null;
    const set = new Set([].concat(codes));
    const rows = FLEET_CONFIG.types.filter(t => t.carrier === carrier && set.has(t.code));
    if (!rows.length) return null;
    const lead = rows.find(t => t.classes && t.classes.length) || rows[0];
    return {
      seats: lead.seats, classes: lead.classes, design: lead.design,
      aircraft: rows.reduce((n, t) => n + (t.recFleet || 0), 0),
      minAircraft: rows.reduce((n, t) => n + (t.minFleet || 0), 0),
      byGroup: rows.map(t => ({ group: t.group, aircraft: t.recFleet })),
    };
  }
  function fleetTotals(carrier) {
    if (typeof FLEET_CONFIG === 'undefined') return null;
    const rows = FLEET_CONFIG.types.filter(t => t.carrier === carrier);
    return { aircraft: rows.reduce((n, t) => n + (t.recFleet || 0), 0), seats: rows.reduce((n, t) => n + (t.recFleet || 0) * (t.seats || 0), 0) };
  }
  // Cabin rows HTML from a Studio design's classes. p = {row, dot, label, config, seats, dotPrefix}
  const CLASS_LABEL = { first: 'First Class', business: 'Business Class', premium: 'Premium Economy', economy: 'Economy' };
  const CLASS_DOT = { first: 'fc', business: 'bc', premium: 'pe', economy: 'eco' };
  function renderCabinRowsHTML(classes, p, domestic) {
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    // the Studio splits a cabin into zones (e.g. two economy sections); show one row per class
    const merged = [];
    classes.forEach(c => {
      const m = merged.find(x => x.cls === c.cls);
      if (!m) { merged.push(Object.assign({}, c, { abreasts: [c.abreast], products: [c.product], pitches: [c.pitchIn] })); return; }
      m.seats = (Number(m.seats) || 0) + (Number(c.seats) || 0);
      if (!m.abreasts.includes(c.abreast)) m.abreasts.push(c.abreast);
      if (!m.products.includes(c.product)) m.products.push(c.product);
      if (!m.pitches.includes(c.pitchIn)) m.pitches.push(c.pitchIn);
    });
    merged.forEach(c => { c.abreast = c.abreasts.join(' / '); c.product = c.products.filter(Boolean).join(' / '); c.pitchIn = c.pitches.filter(Boolean).join('–'); });
    return merged.map(c => {
      let label = CLASS_LABEL[c.cls] || c.cls;
      // domestic cabins use the airlines' own names: JAL First Class / Class J, ANA Premium Class
      if (domestic === 'JAL') label = c.cls === 'business' || c.cls === 'first' ? 'First Class (domestic)' : c.cls === 'premium' ? 'Class J' : label;
      else if (domestic && c.cls === 'business') label = 'ANA Premium Class';
      const conf = [c.abreast, c.product, c.pitchIn ? c.pitchIn + '" pitch' : ''].filter(Boolean).map(esc).join(' · ');
      return `<div class="${p.row}"><div class="${p.dot} ${p.dotPrefix}${CLASS_DOT[c.cls] || 'eco'}"></div><span class="${p.label}">${label}</span><span class="${p.config}">${conf}</span><span class="${p.seats}">${Number(c.seats) || 0}</span></div>`;
    }).join('');
  }

  return { REGIONS, regionOf, cityOf, allRoutes, routesFor, freqLabel, summary, renderRoutesHTML, fleetInfo, fleetTotals, renderCabinRowsHTML };
})();

if (typeof module !== 'undefined') module.exports = NETWORK;
