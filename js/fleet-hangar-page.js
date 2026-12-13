// Fleet page ⇄ hangar: builds the hangar from the page's fleet data (FLEET_DATA / JF_DATA) and opens the page's
// existing fleet sheet as a sidebar when the drone flies in to an aircraft. Config: window.HANGAR_CFG.
import { createHangar } from './hangar3d.js?v=9';
/* global NETWORK */
const C = window.HANGAR_CFG, wrap = document.getElementById('hangar');
const MODELS = { '777-9': '779', '777-8': '778', '787-10': '78J', '787-9': '789', '787-8': '788', 'a350-1000': '351', 'a350-900': '359', 'a321xlr': '321' };
const nav = document.querySelector('#navbar, .jal-nav, nav');
function layout() {
  const h = nav ? Math.round(nav.getBoundingClientRect().height) : 76;
  document.documentElement.style.setProperty('--hg-top', h + 'px');
  wrap.classList.toggle('hg-wide', innerWidth > 900);
}
layout(); addEventListener('resize', layout);
const list = Object.entries(C.data).map(([id, a]) => {
  let info = null; try { info = NETWORK.fleetInfo(C.airline, a.codes); } catch (e) { /* page still works without counts */ }
  return { id, model: MODELS[a.studio] || '789', name: a.name.replace(/ Domestic$/, ''), type: a.type, reg: (C.regs || {})[id] || 'JA', count: info && info.aircraft };
});
const modal = document.getElementById(C.modal);
let hangar = null;
try {
  hangar = createHangar(wrap, {
    airline: C.airline, title: C.title, aircraft: list,
    onSelect: id => { modal.classList.add('side'); C.open(id); },
    onDeselect: () => C.close(),
  });
} catch (e) {
  console.error('hangar', e);
  wrap.innerHTML = '<div class="hg-nogl">The 3D hangar needs WebGL — the fleet list is below.</div>'; wrap.style.height = '220px'; wrap.style.minHeight = '0';
}
if (hangar) {
  // the sheet closes (×, Esc, background) → drone back on patrol; the side style stays until it has slid away
  new MutationObserver(() => {
    if (modal.classList.contains('open')) return;
    if (hangar.selected) hangar.deselect();
    setTimeout(() => { if (!modal.classList.contains('open')) modal.classList.remove('side'); }, 460);
  }).observe(modal, { attributes: true, attributeFilter: ['class'] });
  window.__hangar = hangar;
}
