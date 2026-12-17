// Booking pages (results / return / checkout) are shared by both airlines: ?carrier=JAL switches them to JAL's
// brand — logo, oneworld badge, red accent, JAL navigation — so a JAL booking never looks like an ANA one.
(function () {
  const jal = new URLSearchParams(location.search).get('carrier') === 'JAL';
  if (!jal) return;
  document.documentElement.classList.add('brand-jal');
  const apply = () => {
    document.body.classList.add('brand-jal');
    document.title = document.title.replace(/^ANA\b/, 'JAL');
    const logo = document.querySelector('.nav-logo');
    if (logo) {
      logo.href = 'jal.html?gateway';
      logo.innerHTML = `
        <div class="bj-mark"><svg viewBox="0 0 24 24" fill="none"><path d="M3 15 L21 9 M3 15 L9 9 M3 15 L9 21" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
        <div class="bj-word"><span>JAL</span><small>Japan Airlines</small></div>
        <div class="logo-divider"></div>
        <div class="bj-ow"><svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="2"/><circle cx="16" cy="16" r="7" fill="rgba(200,16,46,0.85)"/></svg>
          <div><span>oneworld</span><small>alliance member</small></div></div>`;
    }
    const links = [['jal.html', 'Book'], ['jal-destinations.html', 'Destinations & Routes'], ['jal-fleet.html', 'Fleet'], ['jal-terminal.html', 'Terminal Map'], ['index.html', '↩ ANA Site']];
    const nl = document.querySelector('.nav-links');
    if (nl) nl.innerHTML = links.map(([h, t]) => `<a href="${h}" class="nav-link">${t}</a>`).join('');
    const mob = document.getElementById('mobileNav');
    if (mob) mob.querySelectorAll('.mobile-nav-link').forEach(a => a.remove());
    if (mob) { const close = mob.querySelector('.mobile-nav-close'); links.slice().reverse().forEach(([h, t]) => { const a = document.createElement('a'); a.href = h; a.className = 'mobile-nav-link'; a.textContent = t; close.after(a); }); }
    document.querySelectorAll('a[href^="index.html#search"], a.btn-book-nav, a.mobile-nav-book').forEach(a => { a.href = 'jal.html#jalSearch'; });
    document.querySelectorAll('.nav-utility').forEach(u => u.remove());
    document.querySelectorAll('.legend-item span').forEach(s => { if (/Tokyo Hub/.test(s.textContent)) s.textContent = 'Tokyo Mega Hub (NRT)'; });
  };
  if (document.body && document.querySelector('.nav-logo')) apply(); else document.addEventListener('DOMContentLoaded', apply);
})();
