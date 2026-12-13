// Fleet hangar — a full-screen 3D maintenance hangar modelled on ANA's and JAL's Haneda line-maintenance hangars
// (dark steel roof trusses, bridge cranes, high-bay lights, X-braced corrugated walls, worn concrete, silver work
// docks, racking along the walls, daylight pouring in through the open doors), with each fleet type built to its
// published dimensions. A drone camera patrols between shots until an aircraft is picked; then it flies in, frames
// it, and the page's fleet sheet opens beside it.
//
//   createHangar(container, { airline:'ANA'|'JAL', aircraft:[{ id, model, name, type, reg, count }],
//                             onSelect(id), onDeselect() })  →  { select(id), deselect() }
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const DEG = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const smooth = t => t * t * (3 - 2 * t);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const AFT = V(0, 0, -1), UP = V(0, 1, 0);
const rnd = (() => { let s = 1234567; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

// ── Aircraft types — published dimensions (m) ──────────────────────────────
// L length · span · H overall height · Dw/Dh fuselage width/height · wb wheelbase · ng nose gear aft of the nose
// track main-gear track · belly fuselage clearance · area wing reference area · sweep leading-edge sweep
// doors: fraction of the length aft of the nose (measured off side-on photos)
const GENX = { R: 1.74, len: 4.9, x: 9.75, fanR: 1.41, blades: 18, chev: true };
const GE9X = { R: 2.2, len: 5.9, x: 10.4, fanR: 1.7, blades: 16 };
const TXWB = { R: 1.92, len: 5.4, x: 10.5, fanR: 1.5, blades: 22 };
const LEAP = { R: 1.2, len: 3.5, x: 5.75, fanR: 0.99, blades: 18 };
const B787 = { fam: '787', span: 60.12, Dw: 5.77, Dh: 5.97, track: 9.8, ng: 5.3, belly: 2.25, area: 377, sweep: 35, dih: 6.5, c0: 12.6, ct: 1.75, kink: 0.31,
  stab: 19.6, finFromTail: 0.205, finRootC: 0.17, finTipC: 2.6, finSweep: 41, eng: GENX, axles: 2, rw: 0.64,
  nose: { len: 1.55, p: 1.9, drop: 0.22 }, tailLen: 0.25, doors: [0.085, 0.3, 0.6, 0.83], win: { pitch: 0.55, w: 0.29, h: 0.47 } };
const B777X = { fam: '777x', span: 71.75, fold: 64.85, Dw: 6.2, Dh: 6.4, track: 11.0, ng: 5.95, belly: 2.6, area: 516.7, sweep: 34, dih: 6, c0: 15.2, ct: 2.3, kink: 0.31,
  stab: 21.5, finFromTail: 0.178, finRootC: 0.165, finTipC: 2.7, finSweep: 42, eng: GE9X, axles: 3, rw: 0.68,
  nose: { len: 1.35, p: 2.2, drop: 0.2 }, tailLen: 0.21, doors: [0.082, 0.307, 0.664, 0.822], win: { pitch: 0.53, w: 0.26, h: 0.4 } };
const A350 = { fam: 'a350', span: 64.75, Dw: 5.96, Dh: 6.09, track: 10.6, ng: 4.7, belly: 2.35, area: 442, sweep: 35, dih: 5.5, c0: 13.8, ct: 2.05, kink: 0.3,
  stab: 18.9, finFromTail: 0.14, finRootC: 0.135, finTipC: 3.3, finSweep: 41.5, eng: TXWB, axles: 2, rw: 0.66,
  nose: { len: 1.6, p: 1.8, drop: 0.24 }, tailLen: 0.24, doors: [0.081, 0.304, 0.573, 0.82], win: { pitch: 0.53, w: 0.25, h: 0.38 } };
const SPECS = {
  '779': { ...B777X, name: 'Boeing 777-9', L: 76.72, H: 19.68, wb: 32.3 },
  '778': { ...B777X, name: 'Boeing 777-8', L: 70.86, H: 19.48, wb: 29.0 },
  '78J': { ...B787, name: 'Boeing 787-10', L: 68.28, H: 17.02, wb: 28.6 },
  '789': { ...B787, name: 'Boeing 787-9', L: 62.81, H: 17.02, wb: 25.6 },
  '788': { ...B787, name: 'Boeing 787-8', L: 56.72, H: 16.92, wb: 22.78 },
  '351': { ...A350, name: 'Airbus A350-1000', L: 73.79, H: 17.08, wb: 32.48, track: 10.73, axles: 3 },
  '359': { ...A350, name: 'Airbus A350-900', L: 66.8, H: 17.05, wb: 28.67 },
  '321': { fam: 'a321', name: 'Airbus A321XLR', L: 44.51, span: 35.8, H: 11.76, Dw: 3.95, Dh: 4.14, wb: 16.9, ng: 5.0, track: 7.59, belly: 1.75, area: 122.6, sweep: 28, dih: 5.1,
    c0: 6.4, ct: 1.55, kink: 0.36, stab: 12.45, finFromTail: 0.16, finRootC: 0.15, finTipC: 1.7, finSweep: 38, eng: LEAP, axles: 1, rw: 0.6,
    nose: { len: 1.35, p: 1.9, drop: 0.22 }, tailLen: 0.25, doors: [0.09, 0.33, 0.47, 0.88], small: [2], win: { pitch: 0.53, w: 0.23, h: 0.33 } },
};
const ANA = { navy: '#0A2F87', triton: '#1E7FD6' };

// ── texture helpers ─────────────────────────────────────────────────────────
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(c, { srgb = true, flipY = true, repeat = null, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.flipY = flipY;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
function draw(w, h, fn, opts) { const c = canvas(w, h); fn(c.getContext('2d'), w, h); return tex(c, opts); }
// fine grain for bump / roughness maps (tileable-ish)
function grain(w, h, base, amp, blobs = 0, blobAmp = 0) {
  const c = canvas(w, h), g = c.getContext('2d'), img = g.createImageData(w, h);
  for (let i = 0; i < w * h; i++) { const v = base + (rnd() - 0.5) * amp; img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0);
  for (let i = 0; i < blobs; i++) { const x = rnd() * w, y = rnd() * h, r = 4 + rnd() * w * 0.12, gr = g.createRadialGradient(x, y, 0, x, y, r), d = (rnd() - 0.5) * blobAmp;
    gr.addColorStop(0, `rgba(${d > 0 ? 255 : 0},${d > 0 ? 255 : 0},${d > 0 ? 255 : 0},${Math.abs(d)})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  return c;
}
const std = (color, rough = 0.5, metal = 0, env = 1, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, envMapIntensity: env, ...extra });
const paint = (extra = {}) => new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.09, envMapIntensity: 1, ...extra });

// JAL tsurumaru (simplified): red disc, white crane whose wings follow the rim, "JAL" below the head
function drawTsuru(c, x, y, rx, ry, withText = true) {
  const RED = '#D21F30';
  c.save(); c.translate(x, y); c.scale(rx, ry);
  c.fillStyle = RED; c.beginPath(); c.arc(0, 0, 1, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-0.03, -0.36, 0.66, 0.6, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#fff'; c.lineCap = 'round';
  [-1, 1].forEach(s => {
    c.save(); c.scale(s, 1);
    c.lineWidth = 0.035; c.beginPath(); c.arc(0, -0.04, 0.86, -1.28, -0.12); c.stroke();          // rim / wing split
    c.lineWidth = 0.03;
    for (let k = 0; k < 4; k++) { const a = 0.02 + k * 0.2; c.beginPath(); c.moveTo(Math.cos(a - 0.22) * 0.6, Math.sin(a - 0.22) * 0.6 + 0.05); c.quadraticCurveTo(Math.cos(a - 0.05) * 0.8, Math.sin(a - 0.05) * 0.8, Math.cos(a) * 0.97, Math.sin(a) * 0.97); c.stroke(); }
    c.restore();
  });
  // neck: from the head, down and to the left, curling back into the body
  c.strokeStyle = RED; c.lineCap = 'round'; c.lineWidth = 0.14;
  c.beginPath(); c.moveTo(0.17, -0.58); c.bezierCurveTo(-0.08, -0.44, -0.32, -0.16, -0.24, 0.08); c.stroke();
  c.lineWidth = 0.22; c.beginPath(); c.moveTo(-0.25, 0.02); c.bezierCurveTo(-0.22, 0.2, -0.1, 0.3, 0.02, 0.36); c.stroke();
  c.fillStyle = RED; c.beginPath(); c.ellipse(0.16, -0.64, 0.15, 0.1, -0.2, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.moveTo(0.08, -0.7); c.lineTo(-0.5, -0.6); c.lineTo(0.06, -0.6); c.closePath(); c.fill();   // beak
  if (withText) { c.fillStyle = '#fff'; c.font = 'italic 900 0.3px "Arial Black", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('JAL', 0.02, 0.64); }
  c.restore();
}

// ── lofted aerofoil surfaces (wings, tails, winglets) ───────────────────────
const AF_N = 12;
const AF = (() => {
  const up = [];
  for (let i = 0; i <= AF_N; i++) { const x = (1 - Math.cos(Math.PI * i / AF_N)) / 2; up.push([x, 5 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4)]); }
  const ring = [];
  for (let i = AF_N; i >= 0; i--) ring.push([up[i][0], up[i][1] * 1.08]);
  for (let i = 1; i < AF_N; i++) ring.push([up[i][0], -up[i][1] * 0.82]);
  return ring;
})();
function loft(secs) {
  const m = AF.length, pos = [], uv = [], up = [], lo = [];
  secs.forEach((s, i) => AF.forEach(([x, y]) => {
    const p = s.le.clone().addScaledVector(s.c, x * s.chord).addScaledVector(s.t, y * s.th);
    pos.push(p.x, p.y, p.z); uv.push(x, s.v ?? i / (secs.length - 1));
  }));
  for (let i = 0; i < secs.length - 1; i++) for (let j = 0; j < m; j++) {
    const a = i * m + j, b = i * m + (j + 1) % m, c = (i + 1) * m + (j + 1) % m, d = (i + 1) * m + j;
    (j < AF_N ? up : lo).push(a, b, c, a, c, d);
  }
  [0, secs.length - 1].forEach(i => {
    const base = pos.length / 3; let cx = 0, cy = 0, cz = 0;
    for (let j = 0; j < m; j++) { cx += pos[(i * m + j) * 3]; cy += pos[(i * m + j) * 3 + 1]; cz += pos[(i * m + j) * 3 + 2]; }
    pos.push(cx / m, cy / m, cz / m); uv.push(0.5, i ? 1 : 0);
    for (let j = 0; j < m; j++) up.push(base, i * m + j, i * m + (j + 1) % m);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex([...up, ...lo]); g.addGroup(0, up.length, 0); g.addGroup(up.length, lo.length, 1);
  g.computeVertexNormals();
  return g;
}

// ── shared parts / materials ────────────────────────────────────────────────
function sharedParts() {
  const wingTex = draw(1024, 512, (c, w, h) => {
    // u = chord (0 LE → 1 TE), v = span. Boeing/Airbus grey with slats, spoilers, flaps and panel seams
    c.fillStyle = '#B9C0C8'; c.fillRect(0, 0, w, h);
    const g = c.createLinearGradient(0, 0, w * 0.14, 0); g.addColorStop(0, '#E3E7EC'); g.addColorStop(1, 'rgba(227,231,236,0)'); c.fillStyle = g; c.fillRect(0, 0, w * 0.14, h);
    c.strokeStyle = 'rgba(70,78,88,0.55)'; c.lineWidth = 2;
    [0.11, 0.7, 0.78].forEach(x => { c.beginPath(); c.moveTo(x * w, 0); c.lineTo(x * w, h); c.stroke(); });
    for (let v = 0; v < h; v += 26) { c.beginPath(); c.moveTo(0, v); c.lineTo(0.11 * w, v); c.stroke(); }
    for (let v = 0.12 * h; v < 0.62 * h; v += 0.083 * h) { c.strokeRect(0.6 * w, v, 0.1 * w, 0.075 * h); }
    c.strokeStyle = 'rgba(70,78,88,0.22)'; c.lineWidth = 1;
    for (let x = 0.15; x < 0.7; x += 0.07) { c.beginPath(); c.moveTo(x * w, 0); c.lineTo(x * w, h); c.stroke(); }
    for (let v = 0; v < h; v += 40) { c.beginPath(); c.moveTo(0.11 * w, v); c.lineTo(0.7 * w, v); c.stroke(); }
    c.fillStyle = 'rgba(40,44,50,0.35)'; for (let v = 0.05; v < 0.95; v += 0.11) { c.beginPath(); c.arc(0.4 * w, v * h, 3, 0, 7); c.fill(); }
  });
  const S = {
    wing: std(0xffffff, 0.5, 0.25, 0.9, { map: wingTex, side: THREE.DoubleSide }),
    fairing: paint({ color: 0xE6E9ED, side: THREE.DoubleSide }),
    cowl: paint({ color: 0xF4F5F6, side: THREE.DoubleSide }),
    lip: std(0xE4E7EB, 0.14, 1.0, 1.2, { side: THREE.DoubleSide }),
    duct: std(0x3A3F46, 0.55, 0.4, 0.6, { side: THREE.DoubleSide }),
    fan: std(0x24282E, 0.32, 0.75, 1.0, { side: THREE.DoubleSide }),
    core: std(0x8C939C, 0.38, 0.85, 1.0, { side: THREE.DoubleSide }),
    hot: std(0x5B5650, 0.45, 0.8, 0.8, { side: THREE.DoubleSide }),
    gear: std(0xB4BAC1, 0.32, 0.85, 1.1), chrome: std(0xF0F2F4, 0.08, 1, 1.3), gearDark: std(0x4B5058, 0.5, 0.6, 0.8),
    tire: std(0x141517, 0.92, 0, 0.35), hub: std(0x9AA1A9, 0.35, 0.8, 1),
    dark: std(0x11151B, 0.6, 0.2, 0.5), glass: std(0x0B1017, 0.05, 0.4, 1.6),
    navRed: new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff2222).multiplyScalar(2) }), navGreen: new THREE.MeshBasicMaterial({ color: new THREE.Color(0x22ff77).multiplyScalar(2) }),
    navWhite: new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(2) }),
  };
  S.spinner = std(0xffffff, 0.25, 0.6, 1.1, { map: draw(256, 256, (c, w, h) => { c.fillStyle = '#1A1D22'; c.fillRect(0, 0, w, h); c.strokeStyle = '#F4F4F4'; c.lineWidth = 16; c.beginPath(); c.moveTo(0, h); c.bezierCurveTo(w * 0.3, h * 0.6, w * 0.5, h * 0.2, w * 0.62, 0); c.stroke(); }) });
  const tc = {}, hc = {};
  // tyres with a rounded section, axle along x
  S.tireGeo = (r, wd = 0.5) => tc[r + '|' + wd] || (tc[r + '|' + wd] = (() => {
    const pts = [], ri = r * 0.6, h = wd / 2;
    pts.push(new THREE.Vector2(ri, -h));
    for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + Math.PI * i / 10; pts.push(new THREE.Vector2(r - h * 0.55 + Math.cos(a) * h * 0.55, Math.sin(a) * h)); }
    pts.push(new THREE.Vector2(ri, h));
    return new THREE.LatheGeometry(pts, 28).rotateZ(Math.PI / 2);
  })());
  S.hubGeo = r => hc[r] || (hc[r] = new THREE.CylinderGeometry(r * 0.6, r * 0.6, 0.46, 20).rotateZ(Math.PI / 2));
  const engCache = {};
  S.engine = (E) => {
    const k = E.R + '|' + E.len;
    if (!engCache[k]) {
      const { R, len, fanR, blades: nb } = E, h = len / 2, P = (r, y) => new THREE.Vector2(r, y);
      const lathe = pts => new THREE.LatheGeometry(pts, 72);
      const g = new THREE.Group();
      const add = (geo, mat, y = 0) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
      // inlet lip (polished), fan cowl, thrust-reverser cowl, inner duct
      add(lathe([P(fanR * 1.02, h - 0.75), P(R * 0.86, h - 0.18), P(R * 0.9, h - 0.02), P(R * 0.95, h + 0.02), P(R * 0.99, h - 0.1), P(R * 1.0, h - 0.24)]), S.lip);
      add(lathe([P(R * 1.0, h - 0.24), P(R * 1.012, h - 0.8), P(R * 1.0, -h * 0.05), P(R * 0.97, -h * 0.5), P(R * 0.9, -h * 0.85), P(R * 0.86, -h)]), S.cowl);
      add(lathe([P(R * 0.86, -h), P(R * 0.8, -h * 0.6), P(fanR * 1.03, h - 1.1), P(fanR * 1.02, h - 0.75)]), S.duct);
      // core cowl, exhaust nozzle, plug
      add(lathe([P(R * 0.66, -h * 0.4), P(R * 0.64, -h - 0.1), P(R * 0.55, -h - 0.75), P(R * 0.47, -h - 1.05)]), S.core);
      add(lathe([P(R * 0.47, -h - 1.05), P(R * 0.44, -h - 1.15), P(R * 0.4, -h - 0.9)]), S.hot);
      add(lathe([P(R * 0.38, -h - 0.85), P(R * 0.3, -h - 1.5), P(R * 0.12, -h - 2.0), P(0.02, -h - 2.15)]), S.hot);
      // GEnx chevrons on the bypass nozzle
      if (E.chev) {
        const n = 14, pos = [];
        for (let i = 0; i < n; i++) {
          const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, am = (a0 + a1) / 2, r0 = R * 0.86, r1 = R * 0.82, y0 = -h, y1 = -h - 0.32;
          pos.push(Math.cos(a0) * r0, y0, Math.sin(a0) * r0, Math.cos(am) * r1, y1, Math.sin(am) * r1, Math.cos(a1) * r0, y0, Math.sin(a1) * r0);
        }
        const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cg.computeVertexNormals(); add(cg, S.cowl);
      }
      // fan: twisted, swept composite blades + painted spinner
      const fanY = h - 0.85, hubR = fanR * 0.3, bl = [];
      for (let i = 0; i < nb; i++) {
        const pos = [], idx = [], NS = 8, NC = 4;
        for (let a = 0; a <= NS; a++) {
          const s = a / NS, r = hubR + (fanR * 0.985 - hubR) * s, tw = (58 - 32 * s) * DEG, chord = (0.42 + 0.25 * s) * fanR / 1.4, sweepB = s * s * 0.25;
          for (let b2 = 0; b2 <= NC; b2++) {
            const cc = (b2 / NC - 0.5) * chord, ang = i / nb * Math.PI * 2 + (cc * Math.cos(tw)) / r + sweepB * 0.25, y = -cc * Math.sin(tw) - sweepB * 0.3;
            pos.push(Math.cos(ang) * r, y, Math.sin(ang) * r);
          }
        }
        for (let a = 0; a < NS; a++) for (let b2 = 0; b2 < NC; b2++) { const p0 = a * (NC + 1) + b2; idx.push(p0, p0 + 1, p0 + NC + 1, p0 + 1, p0 + NC + 2, p0 + NC + 1); }
        const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setIndex(idx); bg.computeVertexNormals(); bl.push(bg);
      }
      add(mergeGeometries(bl), S.fan, fanY);
      add(new THREE.CircleGeometry(fanR, 48).rotateX(-Math.PI / 2), S.duct, fanY - 0.35);
      add(new THREE.ConeGeometry(hubR * 1.05, hubR * 2.0, 40, 1, true), S.spinner, fanY + hubR);
      g.rotation.x = Math.PI / 2;
      engCache[k] = g;
    }
    const holder = new THREE.Group(); holder.add(engCache[k].clone()); return holder;
  };
  return S;
}

// ── aircraft ────────────────────────────────────────────────────────────────
function buildAircraft(key, airline, reg, S) {
  const sp = SPECS[key], L = sp.L, Rw = sp.Dw / 2, Rh = sp.Dh / 2, R = Rw, E = sp.eng;
  // nose: [crown taper length, chin taper length, nose-tip drop below the centre-line, crown curvature] (m, from side-on photos)
  const NZ = { '777x': [8.8, 4.6, 0.53, 1.9], a350: [8.1, 4.3, 1.25, 1.8], '787': [7.9, 4.1, 1.0, 1.8], a321: [4.7, 2.7, 0.5, 1.9] }[sp.fam];
  // tail cone: [length (fraction of L), crown drop at the tail end, end height, end width] (fractions of the diameter)
  const TL = { '777x': [0.215, 0.18, 0.15, 0.11], a350: [0.25, 0.21, 0.14, 0.1], '787': [0.245, 0.2, 0.15, 0.11], a321: [0.26, 0.2, 0.16, 0.12] }[sp.fam];
  const se = (u, p) => Math.pow(Math.max(0, 1 - Math.pow(1 - clamp(u, 0, 1), p)), 1 / p);
  const [nLt, nLb, nDrop, nP] = NZ, tn = 1 - nLt / L, tt = TL[0];
  const zOf = t => -L / 2 + t * L;
  // section at t: crown, chin and half-width (relative to the fuselage centre-line); upper/lower halves are ellipses
  const prof = t => {
    let top = Rh, bot = -Rh, w = Rw;
    const dN = (1 - t) * L;
    if (dN < nLt) { const tip = -nDrop; top = tip + (Rh - tip) * se(dN / nLt, nP); bot = dN < nLb ? tip - (tip + Rh) * se(dN / nLb, 2.1) : -Rh; w = Rw * se(dN / ((nLt + nLb) * 0.55), 2); }
    if (t < tt) {
      const u = t / tt, topEnd = Rh - TL[1] * sp.Dh, botEnd = topEnd - TL[2] * sp.Dh, wEnd = TL[3] * sp.Dw / 2;
      top = topEnd + (Rh - topEnd) * (1 - Math.pow(1 - u, 2.4)); bot = botEnd + (-Rh - botEnd) * (1 - Math.pow(1 - u, 2)); w = wEnd + (Rw - wEnd) * (1 - Math.pow(1 - u, 1.8));
    }
    return { w, top, bot, mid: (top + bot) / 2 };
  };
  const surf = (t, th) => { const p = prof(t), c = Math.cos(th); return { x: p.w * Math.sin(th), y: p.mid + (c > 0 ? p.top - p.mid : p.mid - p.bot) * c, z: zOf(t) }; };
  // gear and wing placed from the real wheelbase
  const zNG = L / 2 - sp.ng, zMG = zNG - sp.wb;
  const b = sp.span / 2, bMain = (sp.fold || sp.span) / 2, tanS = Math.tan(sp.sweep * DEG), tanD = Math.tan(sp.dih * DEG);
  const xk = sp.kink * b;
  // kink chord from the published reference area (trapezoids from the centre-line)
  const ck = clamp((sp.area / 2 - sp.c0 * xk / 2 - sp.ct * (b - xk) / 2) / (b / 2), sp.ct * 1.6, sp.c0 * 0.8);
  const chordAt = x => x <= xk ? sp.c0 + (ck - sp.c0) * x / xk : ck + (sp.ct - ck) * (x - xk) / (b - xk);
  const zw = zMG + 0.66 * chordAt(R) + R * tanS;          // centre-line LE so the main gear sits just aft of the wing box
  const zLE = x => zw - x * tanS;
  let cy = sp.belly + Rh;
  const wyRel = -0.5 * Rh;
  const wingY = x => cy + wyRel + x * tanD;
  const thick = x => chordAt(x) * (x < xk ? 0.15 - 0.04 * x / xk : 0.11 - 0.02 * (x - xk) / (b - xk));
  const engY = () => wingY(E.x) - thick(E.x) * 0.4 - E.R * 0.94;
  if (engY() - E.R < 0.8) cy += 0.8 - (engY() - E.R);
  const ye = engY(), ze = zLE(E.x) + 0.08 * E.len;
  const finTop = sp.H, sharedBody = {};

  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const add = (m, shadow = true) => { m.castShadow = shadow; m.receiveShadow = true; body.add(m); return m; };

  // fuselage
  const ts = [];
  for (let i = 0; i <= 30; i++) ts.push(tt * Math.pow(i / 30, 0.85));
  for (let i = 1; i <= 24; i++) ts.push(tt + (tn - tt) * i / 24);
  for (let i = 1; i <= 48; i++) ts.push(tn + (1 - tn) * (1 - Math.pow(1 - i / 48, 1.6)));
  {
    const S2 = 72, pos = [], uv = [], idx = [];
    ts.forEach(t => { for (let j = 0; j <= S2; j++) { const th = j / S2 * Math.PI * 2, p = surf(t, th); pos.push(p.x, cy + p.y, p.z); uv.push(t, j / S2); } });
    for (let i = 0; i < ts.length - 1; i++) for (let j = 0; j < S2; j++) { const a = i * (S2 + 1) + j, b2 = a + S2 + 1; idx.push(a, b2, a + 1, a + 1, b2, b2 + 1); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const { map, bump } = bodyTextures(sp, airline, reg, { tn, tt, L, R: (Rw + Rh) / 2, surf });
    const mat = paint({ map, bumpMap: bump, bumpScale: 0.35, side: THREE.DoubleSide });
    add(new THREE.Mesh(geo, mat));
    g.userData.bodyMat = mat;
    const tail = prof(0);
    const apu = new THREE.Mesh(new THREE.CircleGeometry(1, 24), S.dark); apu.scale.set(tail.w * 0.7, (tail.top - tail.bot) * 0.35, 1); apu.position.set(0, cy + tail.mid, -L / 2 - 0.01); apu.rotation.y = Math.PI; body.add(apu);
  }
  // wing-to-body fairing
  { const f = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20), S.fairing); f.scale.set(Rw * 0.98, Rh * 0.42, chordAt(R) * 0.82); f.position.set(0, cy - 0.68 * Rh, zLE(R) - chordAt(R) * 0.52); add(f); }

  // wings, wingtips (787 raked · 777X folding · A350 curved · A321 sharklet)
  const wingGeos = [];
  [-1, 1].forEach(s => {
    const sec = (x, opt = {}) => {
      const chord = opt.chord ?? chordAt(Math.min(x, b));
      return { le: V(s * x, wingY(x) + (opt.dy || 0), zLE(x) - (opt.aft || 0)), c: AFT, t: opt.t || UP, chord, th: opt.th ?? thick(Math.min(x, b)), v: x / b };
    };
    const main = [sec(0.3 * R), sec(R * 1.05), sec(xk), sec((xk + bMain) / 2)];
    if (sp.fam === '787') {
      main.push(sec(b - 4.2, { chord: chordAt(b - 4.2) }), sec(b - 1.6, { aft: 0.9, chord: sp.ct * 0.95 }), sec(b, { aft: 2.6, chord: sp.ct * 0.38, th: 0.08 }));
      wingGeos.push(loft(main));
    } else if (sp.fam === '777x') {
      main.push(sec(bMain, { chord: chordAt(bMain) }));
      wingGeos.push(loft(main));
      const hy = wingY(bMain), t2 = V(s, 0, 0), c1 = chordAt(bMain);
      wingGeos.push(loft([
        { le: V(s * bMain, hy - 0.1, zLE(bMain)), c: AFT, t: t2, chord: c1, th: 0.24, v: 0.9 },
        { le: V(s * bMain, hy + 2.0, zLE(bMain) - 0.9), c: AFT, t: t2, chord: c1 * 0.8, th: 0.18, v: 0.95 },
        { le: V(s * bMain, hy + (b - bMain), zLE(bMain) - 2.4), c: AFT, t: t2, chord: c1 * 0.35, th: 0.1, v: 1 },
      ]));
    } else {
      const a350 = sp.fam === 'a350', Rc = a350 ? 2.2 : 0.35, xs = b - Rc - (a350 ? 0 : 0.1);
      main.push(sec(xs));
      const curl = a350 ? [18, 36, 54, 70] : [50, 88];
      curl.forEach((ph, i) => {
        const p = ph * DEG, k = (i + 1) / curl.length;
        main.push({ le: V(s * (xs + Rc * Math.sin(p)), wingY(xs) + Rc * (1 - Math.cos(p)), zLE(xs) - k * (a350 ? 1.9 : 0.4)),
          c: AFT, t: V(-s * Math.sin(p), Math.cos(p), 0), chord: chordAt(xs) * (a350 ? 1 - 0.62 * k : 1 - 0.3 * k), th: 0.14, v: 0.97 + 0.03 * k });
      });
      if (!a350) main.push({ le: V(s * (xs + Rc + 0.05), wingY(xs) + Rc + 2.1, zLE(xs) - 1.7), c: AFT, t: V(-s, 0, 0), chord: chordAt(xs) * 0.32, th: 0.08, v: 1 });
      wingGeos.push(loft(main));
    }
    // flap-track fairings (canoes)
    const nf = sp.fam === 'a321' ? 3 : 4;
    for (let i = 0; i < nf; i++) {
      const x = (0.2 + 0.17 * i) * bMain, f = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), S.fairing);
      f.scale.set(0.24, 0.36, chordAt(x) * 0.42); f.position.set(s * x, wingY(x) - thick(x) * 0.35, zLE(x) - chordAt(x) * 0.92); add(f);
    }
    const nl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), s > 0 ? S.navRed : S.navGreen);
    nl.position.set(s * (sp.fold ? bMain + 0.15 : b - 1.4), wingY(bMain) + (sp.fold ? 0.4 : 0.05), zLE(Math.min(bMain, b - 1.4)) - 0.5); body.add(nl);
  });
  { const m = new THREE.Mesh(mergeGeometries(wingGeos.map(x => x.index ? x.toNonIndexed() : x)), S.wing); add(m); }
  // A350 wingtips: JAL paints them red
  // horizontal stabiliser
  {
    const zs = -L / 2 + (sp.finFromTail - 0.045) * L, crs = 0.095 * L * (sp.fam === 'a321' ? 1.15 : 1), ys = cy + 0.14 * Rh, half = sp.stab / 2, tS = Math.tan((sp.sweep + 2) * DEG), td = Math.tan(6 * DEG);
    const geos = [-1, 1].map(s => loft([
      { le: V(s * 0.2 * R, ys, zs), c: AFT, t: UP, chord: crs, th: crs * 0.1, v: 0 },
      { le: V(s * half, ys + half * td, zs - half * tS), c: AFT, t: UP, chord: crs * 0.34, th: crs * 0.035, v: 1 },
    ]).toNonIndexed());
    add(new THREE.Mesh(mergeGeometries(geos), S.wing));
  }
  // fin, built to reach the published overall height
  {
    const zf = -L / 2 + sp.finFromTail * L, crf = sp.finRootC * L, ctf = sp.finTipC, tf = Math.tan(sp.finSweep * DEG);
    const tF = (zf + L / 2) / L, pf = prof(tF), y0 = cy + pf.top - 0.15, y1 = finTop;
    const secs = [0, 0.5, 1].map(k => ({ le: V(0, y0 + (y1 - y0) * k, zf - (y1 - y0) * k * tf), c: AFT, t: V(1, 0, 0), chord: crf + (ctf - crf) * k, th: (crf + (ctf - crf) * k) * 0.1 }));
    secs[0].le.y -= 0.6;
    const geo = loft(secs);
    geo.computeBoundingBox(); const bb = geo.boundingBox, P = geo.attributes.position, U = geo.attributes.uv;
    for (let i = 0; i < P.count; i++) U.setXY(i, (P.getZ(i) - bb.min.z) / (bb.max.z - bb.min.z), (P.getY(i) - bb.min.y) / (bb.max.y - bb.min.y));
    const ext = { zMin: bb.min.z, zMax: bb.max.z, yMin: bb.min.y, yMax: bb.max.y, y0, y1, zf, tf, crf, ctf };
    const fin = new THREE.Mesh(geo, [paint({ map: finTexture(airline, ext, +1) }), paint({ map: finTexture(airline, ext, -1) })]);
    add(fin);
    g.userData.finTopZ = zf - (y1 - y0) * tf - ctf / 2;
    const tl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), S.navWhite); tl.position.set(0, cy + prof(0).mid, -L / 2 - 0.1); body.add(tl);
  }
  // engines + pylons
  [-1, 1].forEach(s => {
    const eng = S.engine(E); eng.position.set(s * E.x, ye, ze); body.add(eng);
    const top = wingY(E.x) - thick(E.x) * 0.2, bot = ye + E.R * 0.7, ph = top - bot + 0.4;
    const pyl = new THREE.Mesh(new THREE.BoxGeometry(0.46, ph, E.len * 0.95), S.cowl);
    pyl.position.set(s * E.x, bot + ph / 2 - 0.2, ze - E.len * 0.12); add(pyl);
    const aft = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), S.fairing); aft.scale.set(0.3, 0.45, 1.8); aft.position.set(s * E.x, wingY(E.x) - thick(E.x) * 0.45, zLE(E.x) - chordAt(E.x) - 0.6); add(aft);
  });
  // landing gear
  {
    const rw = sp.rw, wide = sp.fam !== 'a321';
    [-1, 1].forEach(s => {
      const x = s * sp.track / 2, topY = wingY(sp.track / 2) - thick(sp.track / 2) * 0.4, ax = rw + 0.05;
      const up = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, (topY - ax) * 0.55, 16), S.gear); up.position.set(x, topY - (topY - ax) * 0.275, zMG); add(up);
      const lo = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, (topY - ax) * 0.5, 16), S.chrome); lo.position.set(x, ax + (topY - ax) * 0.25 + 0.2, zMG); add(lo);
      const drag = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, (topY - ax) * 0.9, 8), S.gear);
      drag.position.set(x, (topY + ax) / 2 + 0.4, zMG + 0.9); drag.rotation.x = -0.42; add(drag);
      const side = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, (topY - ax) * 0.75, 8), S.gear);
      side.position.set(x - s * 0.8, (topY + ax) / 2 + 0.6, zMG); side.rotation.z = s * 0.45; add(side);
      const tl1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.32), S.gearDark); tl1.position.set(x, ax + 0.55, zMG + 0.22); tl1.rotation.x = 0.5; add(tl1);
      const n = sp.axles, pitch = wide ? 1.47 : 0, spread = wide ? 0.72 : 0.47;
      if (n > 1) { const beam = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, pitch * (n - 1) + 0.5), S.gearDark); beam.position.set(x, ax, zMG); add(beam); }
      for (let k = 0; k < n; k++) {
        const z = zMG + (k - (n - 1) / 2) * pitch;
        const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, spread * 2 + 0.3, 8).rotateZ(Math.PI / 2), S.gearDark); axle.position.set(x, ax, z); add(axle);
        [-1, 1].forEach(w => {
          const tire = new THREE.Mesh(S.tireGeo(rw, wide ? 0.52 : 0.42), S.tire); tire.position.set(x + w * spread, rw, z); add(tire);
          const hub = new THREE.Mesh(S.hubGeo(rw), S.hub); hub.position.copy(tire.position); body.add(hub);
        });
      }
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.05, (topY - ax) * 0.75, 1.5), S.fairing);
      door.position.set(x + s * 0.42, topY - (topY - ax) * 0.4, zMG - 0.2); add(door);
    });
    const rn = sp.fam === 'a321' ? 0.39 : 0.53, topN = cy + prof((zNG + L / 2) / L).bot + 0.15;
    const ns = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, topN - rn, 12), S.gear); ns.position.set(0, (topN + rn) / 2, zNG); add(ns);
    const nl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, (topN - rn) * 0.45, 12), S.chrome); nl.position.set(0, rn + (topN - rn) * 0.3, zNG); add(nl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.3), S.gearDark); tl.position.set(0, rn + 0.45, zNG + 0.22); tl.rotation.x = 0.5; add(tl);
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 12).rotateX(Math.PI / 2), S.navWhite); lamp.position.set(0, topN - 0.6, zNG + 0.2); body.add(lamp);
    const axN = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 8).rotateZ(Math.PI / 2), S.gearDark); axN.position.set(0, rn, zNG); add(axN);
    [-1, 1].forEach(w => {
      const tire = new THREE.Mesh(S.tireGeo(rn, 0.36), S.tire); tire.position.set(w * 0.33, rn, zNG); add(tire);
      const hub = new THREE.Mesh(S.hubGeo(rn), S.hub); hub.scale.set(0.8, 1, 1); hub.position.copy(tire.position); body.add(hub);
      const nd = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.8, 1.6), S.fairing); nd.position.set(w * 0.5, topN - 0.35, zNG + 0.6); add(nd);
    });
  }
  // antennas, beacons
  [[cy + Rh, 1], [cy - Rh, -1]].forEach(([y, s]) => {
    const bcn = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), S.navRed); bcn.position.set(0, y + s * 0.07, zw - 4); body.add(bcn);
    for (let i = 0; i < 2; i++) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.32, 0.5), S.fairing); a.position.set(0, y + s * 0.16, zw + 4 + i * 6); add(a); }
  });

  g.userData.spec = sp;
  g.userData.pts = {
    L, R: Rw, cy, b, nose: V(0, cy, L / 2), center: V(0, cy, 0), eng: V(E.x, ye, ze), engR: E.R, finTop, wingY: wingY(b * 0.5), zw: zLE(R), track: sp.track / 2, zMainGear: zMG, zNoseGear: zNG,
    boxes: [
      new THREE.Box3(V(-Rw - 0.6, 0, -L / 2 - 0.8), V(Rw + 0.6, cy + Rh + 0.6, L / 2 + 0.8)),
      new THREE.Box3(V(-b - 0.8, ye - E.R - 0.4, zLE(b) - sp.ct * 2.5 - 1), V(b + 0.8, wingY(b) + 4, Math.max(zLE(R), ze + E.len / 2) + 0.8)),
      new THREE.Box3(V(-sp.stab / 2 - 0.8, cy, -L / 2 - 1.2), V(sp.stab / 2 + 0.8, finTop + 0.8, -L / 2 + 0.33 * L)),
    ],
  };
  return g;
}

// fuselage livery + panel-line bump: canvas x = along the body (tail → nose), y = around it (top, +x side, belly, −x side)
function bodyTextures(sp, airline, reg, f) {
  const W = 4096, H = 1024, { tn, tt, L, R } = f, sx = W / L, sy = H / (Math.PI * 2 * R);
  const X = t => t * W, Y = (deg, side) => side > 0 ? deg / 360 * H : H - deg / 360 * H;
  const wide = sp.fam !== 'a321', sides = [1, -1];
  const doorsT = sp.doors.map(d => 1 - d), smallDoor = i => (sp.small || []).includes(i);
  const winA = 75, ww = sp.win.w * sx, wh = sp.win.h * sy;
  const winList = [];
  for (let z = (1 - sp.doors[sp.doors.length - 1] - 0.012) * L - 2.5; z < (tn - 0.006) * L; z += sp.win.pitch) {
    const t = z / L; if (t < tt + 0.01 || doorsT.some(d => Math.abs(d - t) * L < (sp.fam === 'a321' ? 0.6 : 1.05))) continue; winList.push(t);
  }
  // flight-deck glazing, side elevation: (metres aft of the nose tip, metres above the centre-line), with the frame posts
  // glazed band runs from the nose (front panes, split on the centre-line) back along the side; posts split it into panes
  const DECK = {
    '777x': { poly: [[0, 0.5], [0, 1.02], [1.45, 1.06], [2.78, 1.12], [2.74, 0.44], [1.3, 0.46]], posts: [1.52, 2.15], slope: 0.12 },
    a350: { poly: [[0, 0.36], [0, 1.12], [2.3, 1.22], [3.15, 1.12], [3.2, 0.34], [1.95, 0.36]], posts: [2.3], slope: 0.25, mask: [[0, 0.27], [0, 1.2], [2.3, 1.3], [3.27, 1.2], [3.32, 0.26], [1.9, 0.27]] },
    '787': { poly: [[0, 0.28], [0, 1.06], [2.25, 1.13], [3.5, 1.15], [3.55, 0.3], [1.8, 0.28]], posts: [2.3], slope: 0.22 },
    a321: { poly: [[0, 0.28], [0, 0.8], [1.3, 0.84], [2.3, 0.92], [2.28, 0.25], [1.05, 0.26]], posts: [1.38, 1.85], slope: 0.12 },
  }[sp.fam];
  const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const segD = (x, y, [[ax, ay], [bx, by]]) => { const dx = bx - ax, dy = by - ay, u = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - ax - u * dx, y - ay - u * dy); };
  const edgeD = (x, y, P) => Math.min(...P.map((p, i) => segD(x, y, [p, P[(i + 1) % P.length]])));
  const map = draw(W, H, c => {
    c.fillStyle = '#F6F7F8'; c.fillRect(0, 0, W, H);
    // belly: Boeing/Airbus light grey, kept off the ANA bands
    c.fillStyle = '#DCE0E5'; c.fillRect(0, Y(118, 1), W, Y(242, 1) - Y(118, 1));
    if (airline === 'ANA') {
      // navy over Triton blue, starting under the flight deck and sweeping up into the fin
      const finT = 1 - (1 - (sp.finFromTail)), lift = t => 62 * Math.pow(clamp((finT + 0.07 - t) / 0.17, 0, 1), 1.35);
      const t0 = 0.02, t1 = tn + (1 - tn) * 0.42;
      [[93, 105, ANA.navy], [105, 116, ANA.triton]].forEach(([a0, a1, col]) => sides.forEach(s => {
        c.fillStyle = col; c.beginPath();
        for (let t = t0; t <= t1; t += 0.002) { const taper = clamp((t1 - t) / 0.06, 0, 1); c.lineTo(X(t), Y(a0 - lift(t) + (1 - taper) * (a1 - a0) * 0.5, s)); }
        for (let t = t1; t >= t0; t -= 0.002) { const taper = clamp((t1 - t) / 0.06, 0, 1); c.lineTo(X(t), Y(a1 - lift(t) - (1 - taper) * (a1 - a0) * 0.5, s)); }
        c.closePath(); c.fill();
      }));
      // tail cone in Triton blue below the fin, like the real livery
      sides.forEach(s => { c.fillStyle = ANA.triton; c.beginPath(); c.moveTo(0, Y(40, s)); c.lineTo(X(sp.finFromTail * 0.9), Y(40, s)); c.lineTo(X(sp.finFromTail * 0.9), Y(120, s)); c.lineTo(0, Y(120, s)); c.fill(); });
    }
    const text = (str, t, deg, hM, font, color, s, len = 0) => {
      c.save(); c.translate(X(t), Y(deg, s)); c.scale(s > 0 ? -sx / sy : sx / sy, s > 0 ? 1 : -1);
      c.font = font.replace('{px}', Math.round(hM * sy) + 'px'); c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
      if (len) { const w = c.measureText(str).width, want = len * sy; c.scale(want / w, 1); }
      c.fillText(str, 0, 0); c.restore();
    };
    sides.forEach(s => {
      // windows: dark glass with a light frame
      winList.forEach(t => {
        const x = X(t), y = Y(winA, s);
        c.fillStyle = '#C9CED4'; c.beginPath(); c.roundRect(x - ww / 2 - 3, y - wh / 2 - 3, ww + 6, wh + 6, Math.min(ww, wh) * 0.5); c.fill();
        const gr = c.createLinearGradient(0, y - wh / 2, 0, y + wh / 2); gr.addColorStop(0, '#2A3442'); gr.addColorStop(1, '#0D131B');
        c.fillStyle = gr; c.beginPath(); c.roundRect(x - ww / 2, y - wh / 2, ww, wh, Math.min(ww, wh) * 0.45); c.fill();
      });
      // doors (with their own window) and overwing exits
      doorsT.forEach((t, i) => {
        const small = smallDoor(i), dw = (small ? 0.55 : wide ? 1.07 : 0.81) * sx, dh = (small ? 1.0 : 1.9) * sy, x = X(t), y = Y(small ? winA + 3 : 84, s);
        c.strokeStyle = '#8F98A3'; c.lineWidth = 3; c.beginPath(); c.roundRect(x - dw / 2, y - dh / 2, dw, dh, 10); c.stroke();
        c.fillStyle = '#0D131B'; c.beginPath(); c.roundRect(x - ww * 0.4, Y(winA, s) - wh * 0.35, ww * 0.8, wh * 0.7, 6); c.fill();
        c.fillStyle = '#6B7480'; c.fillRect(x + dw * 0.18, y + dh * 0.08, dw * 0.12, 4);
      });
      // titles — drawn in metres, reading left→right as seen from this side
      const M = (dNm, deg, fn) => { c.save(); c.translate(X(1 - dNm / L), Y(deg, s)); c.scale(s > 0 ? -sx : sx, s > 0 ? sy : -sy); fn(); c.restore(); };
      const L1 = sp.doors[0] * L, L2 = sp.doors[1] * L;
      if (airline === 'ANA') {
        const hA = wide ? 1.2 : 0.9, logoAt = L1 + (wide ? 5.4 : 4.2);
        M(logoAt, 57, () => {
          c.font = `900 ${hA}px "Arial Black", "Helvetica Neue", Arial, sans-serif`; c.textBaseline = 'middle'; c.textAlign = 'right'; c.fillStyle = ANA.navy;
          c.save(); c.scale(1.02, 1); c.fillText('ANA', 0, 0.04); c.restore();
          // the block mark: Triton-blue sliver and a navy bar
          c.fillStyle = ANA.triton; c.beginPath(); c.moveTo(0.12, hA * 0.45); c.lineTo(0.12 + hA * 0.18, -hA * 0.45); c.lineTo(0.12 + hA * 0.34, -hA * 0.45); c.lineTo(0.12 + hA * 0.16, hA * 0.45); c.fill();
          c.fillStyle = ANA.navy; c.beginPath(); c.moveTo(0.12 + hA * 0.38, hA * 0.45); c.lineTo(0.12 + hA * 0.56, -hA * 0.45); c.lineTo(0.12 + hA * 0.8, -hA * 0.45); c.lineTo(0.12 + hA * 0.8, hA * 0.45); c.fill();
        });
        M(L1 + (wide ? 2.1 : 1.6), 58, () => { c.fillStyle = '#fff'; c.fillRect(-0.42, -0.28, 0.84, 0.56); c.strokeStyle = '#c9cdd2'; c.lineWidth = 0.02; c.strokeRect(-0.42, -0.28, 0.84, 0.56);
          c.fillStyle = '#D21F30'; c.beginPath(); c.arc(0, 0, 0.17, 0, 7); c.fill(); });
        M(Math.max((L1 + L2) / 2 + 3, logoAt + hA * 3.3 + 4.2), 58, () => { c.font = `600 0.62px "Helvetica Neue", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = ANA.navy; c.fillText('Inspiration of JAPAN', 0, 0); });
        // Star Alliance star ahead of the forward door
        M(L1 - 1.6, 62, () => { c.fillStyle = '#5E6773'; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; c.save(); c.rotate(a); c.beginPath(); c.moveTo(0.06, -0.012); c.lineTo(0.3, 0); c.lineTo(0.1, 0.09); c.closePath(); c.fill(); c.restore(); } });
      } else {
        const hJ = wide ? 1.15 : 0.85, len = (L2 - L1) * 0.78;
        M((L1 + L2) / 2, 54, () => { c.font = `900 ${hJ}px "Arial Black", "Helvetica Neue", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#121212';
          if ('letterSpacing' in c) c.letterSpacing = (hJ * 0.12) + 'px';
          const w = c.measureText('JAPAN AIRLINES').width; c.scale(len / w, 1); c.fillText('JAPAN AIRLINES', 0, 0); });
        M(L1 + 1.9, 55, () => { c.fillStyle = '#fff'; c.fillRect(-0.36, -0.24, 0.72, 0.48); c.strokeStyle = '#c9cdd2'; c.lineWidth = 0.02; c.strokeRect(-0.36, -0.24, 0.72, 0.48); c.fillStyle = '#D21F30'; c.beginPath(); c.arc(0, 0, 0.15, 0, 7); c.fill(); });
      }
      text(airline === 'ANA' ? 'STAR ALLIANCE' : 'oneworld', 1 - sp.doors[0] - 0.012, 64, 0.26, '700 {px} Inter, Arial, sans-serif', '#6B7480', s);
      text(reg, 1 - sp.doors[sp.doors.length - 1] + 0.035, 60, 0.42, '700 {px} Inter, Arial, sans-serif', '#3A424C', s);
      text(sp.name.toUpperCase(), 1 - sp.doors[sp.doors.length - 1] + 0.035, 66, 0.16, '700 {px} Inter, Arial, sans-serif', '#3A424C', s);
    });
    {
      const x0 = Math.floor(X(1 - 4.2 / L)), img = c.getImageData(x0, 0, W - x0, H), d = img.data, cw = W - x0;
      const soft = (v, w) => clamp(v / w, 0, 1);
      for (let px = 0; px < cw; px++) {
        const t = (x0 + px + 0.5) / W, dN = (1 - t) * L;
        for (let py = 0; py < H; py++) {
          const th = (py + 0.5) / H * Math.PI * 2, p = f.surf(t, th);
          if (p.y < 0) continue;
          const o = (py * cw + px) * 4;
          if (DECK.mask && inPoly(dN, p.y, DECK.mask)) {                       // A350 black "mask"
            const a = soft(edgeD(dN, p.y, DECK.mask), 0.03); d[o] += (12 - d[o]) * a; d[o + 1] += (14 - d[o + 1]) * a; d[o + 2] += (18 - d[o + 2]) * a;
          }
          if (!inPoly(dN, p.y, DECK.poly)) continue;
          // pane edge distance: outline, the slanted side posts and the centre post
          const postD = Math.min(...DECK.posts.map(z => Math.abs(dN - (z + (p.y - 0.7) * DECK.slope)))) - 0.07;
          const e = Math.min(edgeD(dN, p.y, DECK.poly) - 0.025, postD, Math.abs(p.x) - 0.06);
          const a = soft(e, 0.025); if (a <= 0) { if (DECK.mask) { d[o] = 30; d[o + 1] = 32; d[o + 2] = 36; } continue; }
          const k2 = clamp((p.y - 0.3) / 0.9, 0, 1), gr = 8 + 40 * k2 * k2, rim = 1 - soft(e, 0.05);   // sky reflection toward the top, dark frame seal at the rim
          const gl = [gr * 0.8 + 6 - rim * 6, gr * 0.95 + 10 - rim * 8, gr * 1.15 + 16 - rim * 10];
          d[o] += (gl[0] - d[o]) * a; d[o + 1] += (gl[1] - d[o + 1]) * a; d[o + 2] += (gl[2] - d[o + 2]) * a;
        }
      }
      c.putImageData(img, x0, 0);
    }
    // grime on the belly and around the gear bays
    const gr = c.createLinearGradient(0, Y(150, 1), 0, Y(180, 1)); gr.addColorStop(0, 'rgba(120,110,95,0)'); gr.addColorStop(1, 'rgba(120,110,95,0.14)');
    c.fillStyle = gr; c.fillRect(0, Y(150, 1), W, Y(210, 1) - Y(150, 1));
  }, { flipY: false });
  const bump = draw(W / 2, H / 2, c => {
    const w = W / 2, h = H / 2, X2 = t => t * w, Y2 = (deg, s) => (s > 0 ? deg : 360 - deg) / 360 * h;
    c.fillStyle = '#808080'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#5C5C5C'; c.lineWidth = 1.2;
    for (let z = 1.2; z < L; z += 2.6) { c.beginPath(); c.moveTo(X2(z / L), 0); c.lineTo(X2(z / L), h); c.stroke(); }          // frames
    [30, 58, 98, 130].forEach(d => [1, -1].forEach(s => { c.beginPath(); c.moveTo(0, Y2(d, s)); c.lineTo(w, Y2(d, s)); c.stroke(); }));  // lap joints
    c.strokeStyle = '#3A3A3A'; c.lineWidth = 2;
    doorsT.forEach((t, i) => [1, -1].forEach(s => { const sm = smallDoor(i), dw = (sm ? 0.55 : 1.07) * sx / 2, dh = (sm ? 1.0 : 1.9) * sy / 2;
      c.beginPath(); c.roundRect(X2(t) - dw / 2, Y2(sm ? winA + 3 : 84, s) - dh / 2, dw, dh, 5); c.stroke(); }));
    c.fillStyle = '#5A5A5A'; winList.forEach(t => [1, -1].forEach(s => { c.beginPath(); c.roundRect(X2(t) - ww / 4, Y2(winA, s) - wh / 4, ww / 2, wh / 2, 4); c.fill(); }));
  }, { flipY: false, srgb: false });
  return { map, bump };
}
// fin artwork, drawn as seen from that side (side +1 sees the nose on the left)
function finTexture(airline, e, side) {
  const W = 1024, H = 1024, zx = z => (z - e.zMin) / (e.zMax - e.zMin) * W, yy = y => H - (y - e.yMin) / (e.yMax - e.yMin) * H;
  const vx = z => side > 0 ? W - zx(z) : zx(z);
  const mpx = W / (e.zMax - e.zMin), mpy = H / (e.yMax - e.yMin), fh = e.y1 - e.y0;
  return draw(W, H, c => {
    c.save(); if (side > 0) { c.translate(W, 0); c.scale(-1, 1); }
    const at = (z, y, fn) => { c.save(); c.translate(vx(z), yy(y)); c.scale(mpx, mpy); fn(); c.restore(); };
    const midY = e.y0 + fh * 0.5, chordAt = k => e.crf + (e.ctf - e.crf) * k, leZ = y => e.zf - (y - e.y0) * e.tf;
    if (airline === 'JAL') {
      c.fillStyle = '#F7F8F9'; c.fillRect(0, 0, W, H);
      const y = e.y0 + fh * 0.56, z = leZ(y) - chordAt(0.56) * 0.47, r = fh * 0.25;
      drawTsuru(c, vx(z), yy(y), r * mpx, r * mpy);
    } else {
      // Triton blue, lighter towards the top and leading edge, silver leading edge
      const gr = c.createLinearGradient(0, H, W * (side > 0 ? 0.2 : 0.8), 0); gr.addColorStop(0, '#0E5DC2'); gr.addColorStop(0.55, '#1E7FD6'); gr.addColorStop(1, '#4AA6EE');
      c.fillStyle = gr; c.fillRect(0, 0, W, H);
      const y = midY + fh * 0.02, z = leZ(y) - chordAt(0.52) * 0.5, ang = Math.atan(1 / e.tf);   // angle of the leading edge above horizontal
      at(z, y, () => {
        c.rotate(-ang * 0.97);
        c.font = `900 ${(fh * 0.25).toFixed(2)}px "Arial Black", "Helvetica Neue", Arial, sans-serif`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
        const w = c.measureText('ANA').width, want = fh * 0.95; c.scale(want / w, 1);
        c.fillText('ANA', 0, 0);
      });
    }
    c.restore();
  });
}
// ── merged static geometry, one mesh per material ───────────────────────────
function Batch() {
  const by = new Map();
  return {
    add(geo, mat, m4) { const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (m4) g.applyMatrix4(m4); ['uv1', 'uv2'].forEach(a => g.deleteAttribute(a)); if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); (by.get(mat) || by.set(mat, []).get(mat)).push(g); },
    box(w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) { this.add(new THREE.BoxGeometry(w, h, d), mat, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1))); },
    beam(a, b, t, mat, round = false) { const d = b.clone().sub(a), len = d.length(); if (len < 0.01) return; const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
      this.add(round ? new THREE.CylinderGeometry(t / 2, t / 2, len, 6, 1, true) : new THREE.BoxGeometry(t, len, t), mat, new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, V(1, 1, 1))); },
    build(scene, shadow = true) { by.forEach((list, mat) => { for (let i = 0; i < list.length; i += 400) { const m = new THREE.Mesh(mergeGeometries(list.slice(i, i + 400)), mat); m.castShadow = shadow; m.receiveShadow = true; scene.add(m); } }); },
  };
}

// ── Hangar ──────────────────────────────────────────────────────────────────
const HW = 330, HD = 214, HH = 44, AISLE = 13;

export function createHangar(container, cfg) {
  const airline = cfg.airline || 'ANA', isJAL = airline === 'JAL';
  container.classList.add('hg-stage');
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);
  const labels = new CSS2DRenderer(); labels.domElement.className = 'hg-labels'; container.appendChild(labels.domElement);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(isJAL ? 0x8d929a : 0x9aa1aa, 260, 900);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.3, 4000);
  const S = sharedParts();
  const batch = Batch(), overhead = Batch();

  // ── outside: overcast Tokyo-bay daylight through the open doors ──
  const sky = new THREE.Mesh(new THREE.SphereGeometry(2500, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: draw(16, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fb6cf'); g.addColorStop(0.42, '#dfe7ef'); g.addColorStop(0.5, '#f4f6f8'); g.addColorStop(1, '#9a9ea3'); c.fillStyle = g; c.fillRect(0, 0, w, h); }) }));
  sky.material.color.setScalar(2.6); scene.add(sky);
  const apronMat = std(0xffffff, 0.92, 0, 0.4, { map: draw(512, 512, (c, w, h) => { c.drawImage(grain(512, 512, 165, 26, 40, 0.12), 0, 0); c.strokeStyle = 'rgba(60,62,66,0.45)'; c.lineWidth = 2;
    for (let i = 0; i <= w; i += 85) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }, { repeat: [90, 90] }) });
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), apronMat); apron.rotation.x = -Math.PI / 2; apron.position.y = -0.04; apron.receiveShadow = true; scene.add(apron);
  // a terminal / other hangars on the far side of the apron
  { const m = std(0xC9CDD2, 0.8, 0.2, 0.5);
    for (let i = 0; i < 9; i++) batch.box(60 + rnd() * 60, 14 + rnd() * 26, 40 + rnd() * 40, m, HW / 2 + 420 + rnd() * 120, 10, -420 + i * 105); }

  // ── lights ──
  scene.add(new THREE.HemisphereLight(0xeef3fa, 0x3a3d42, 0.75));
  const key = new THREE.DirectionalLight(0xfff6e8, 2.2);              // the high-bay array, nearly overhead
  key.position.set(-25, 150, 18); key.target.position.set(0, 0, 0); key.castShadow = true;
  key.shadow.mapSize.set(4096, 4096); Object.assign(key.shadow.camera, { left: -172, right: 172, top: 112, bottom: -112, near: 20, far: 320 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.05; scene.add(key, key.target);
  const day = new THREE.DirectionalLight(0xdfe9f5, 0.7); day.position.set(500, 70, 30); day.target.position.set(0, 0, 0); scene.add(day, day.target);
  const back = new THREE.DirectionalLight(0xffe9cc, 0.35); back.position.set(-300, 60, -100); scene.add(back);

  // ── floor: worn concrete — saw-cut joints, stains, tyre marks, painted bay markings ──
  const list = (cfg.aircraft || []).slice(0, 8);
  const rowX = [-118, -40, 40, 118], bays = [...rowX.map(x => ({ x, row: -1 })), ...rowX.map(x => ({ x, row: 1 }))];
  const floorMap = draw(3300, 2140, (c, w, h) => {
    const k = w / HW, X = x => (x + HW / 2) * k, Z = z => (z + HD / 2) * k;
    c.fillStyle = isJAL ? '#84878C' : '#8A8D91'; c.fillRect(0, 0, w, h);
    // large-scale mottling, oil and water stains
    for (let i = 0; i < 900; i++) { const x = rnd() * w, y = rnd() * h, r = 8 + rnd() * 120, gr = c.createRadialGradient(x, y, 0, x, y, r), dark = rnd() < 0.6, a = 0.03 + rnd() * 0.07;
      gr.addColorStop(0, dark ? `rgba(40,38,34,${a})` : `rgba(235,235,230,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 60; i++) { const x = rnd() * w, y = rnd() * h, r = 6 + rnd() * 22; c.fillStyle = `rgba(25,22,18,${0.08 + rnd() * 0.12})`; c.beginPath(); c.ellipse(x, y, r, r * (0.5 + rnd() * 0.5), rnd() * 3, 0, 7); c.fill(); }
    // tyre marks along the aisle and into the bays
    c.lineWidth = 7; for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(20,20,20,${0.04 + rnd() * 0.05})`; const z = (rnd() - 0.5) * AISLE * 2; c.beginPath(); c.moveTo(0, Z(z)); c.bezierCurveTo(w * 0.3, Z(z + (rnd() - 0.5) * 8), w * 0.6, Z(z + (rnd() - 0.5) * 30), w, Z(z + (rnd() - 0.5) * 60)); c.stroke(); }
    // saw-cut joints every 6 m
    c.strokeStyle = 'rgba(48,50,54,0.28)'; c.lineWidth = 1.2;
    for (let x = -HW / 2; x <= HW / 2; x += 6) { c.beginPath(); c.moveTo(X(x), 0); c.lineTo(X(x), h); c.stroke(); }
    for (let z = -HD / 2; z <= HD / 2; z += 6) { c.beginPath(); c.moveTo(0, Z(z)); c.lineTo(w, Z(z)); c.stroke(); }
    const paintLine = (fn, col, a = 0.85) => { c.save(); c.globalAlpha = a; c.strokeStyle = col; c.fillStyle = col; fn(); c.restore(); };
    // aisle edge lines, walkway along the walls
    paintLine(() => { c.lineWidth = 0.15 * k; [-AISLE, AISLE].forEach(z => { c.beginPath(); c.moveTo(0, Z(z)); c.lineTo(w, Z(z)); c.stroke(); }); }, '#E8B923');
    paintLine(() => { c.lineWidth = 0.12 * k; c.strokeRect(X(-HW / 2 + 3), Z(-HD / 2 + 3), (HW - 6) * k, (HD - 6) * k); }, '#E8B923', 0.7);
    bays.forEach((by, i) => {
      const x = X(by.x), used = i < list.length;
      paintLine(() => { c.lineWidth = 0.15 * k; c.beginPath(); c.moveTo(x, Z(by.row * (AISLE + 0.5))); c.lineTo(x, Z(by.row * (HD / 2 - 8))); c.stroke(); }, '#E8B923');
      paintLine(() => { c.lineWidth = 0.12 * k; c.setLineDash([1.2 * k, 0.8 * k]); c.strokeRect(X(by.x - 38), by.row < 0 ? Z(-HD / 2 + 7) : Z(AISLE + 2), 76 * k, (HD / 2 - AISLE - 9) * k); }, '#C8342B', 0.65);
      paintLine(() => { c.fillRect(x - 1.6 * k, Z(by.row * (AISLE + 1.2)) - 0.15 * k, 3.2 * k, 0.3 * k); }, '#C8342B');
      paintLine(() => { c.save(); c.translate(x + 5 * k, Z(by.row * (AISLE + 5))); if (by.row > 0) c.rotate(Math.PI); c.font = `900 ${2.4 * k}px Inter, Arial`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText((used ? 'BAY ' : 'SHOP ') + (i + 1), 0, 0); c.restore(); }, '#F1F1EE', 0.75);
    });
  });
  const detail = grain(512, 512, 128, 50, 30, 0.25);
  const floorMat = std(0xffffff, 1, 0, 0.55, { map: floorMap, roughnessMap: tex(detail, { srgb: false, repeat: [110, 72] }), bumpMap: tex(detail, { srgb: false, repeat: [110, 72] }), bumpScale: 0.6 });
  floorMat.roughness = 0.82;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HW, HD), floorMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  // ── walls: ribbed cladding on steel columns with X-bracing; ANA's has a glazed band up top ──
  const ribTex = (base, light) => draw(256, 512, (c, w, h) => { for (let x = 0; x < w; x += 32) { const g = c.createLinearGradient(x, 0, x + 32, 0); g.addColorStop(0, base); g.addColorStop(0.35, light); g.addColorStop(0.7, base); g.addColorStop(1, '#00000033'); c.fillStyle = g; c.fillRect(x, 0, 32, h); }
    const d = c.createLinearGradient(0, h, 0, h * 0.6); d.addColorStop(0, 'rgba(40,36,30,0.35)'); d.addColorStop(1, 'rgba(40,36,30,0)'); c.fillStyle = d; c.fillRect(0, 0, w, h); }, { repeat: [1, 1] });
  const wallBase = isJAL ? '#5C6168' : '#C5CAD0', wallLight = isJAL ? '#757B83' : '#E3E7EB';
  const mkWallMat = (len, hgt) => { const t = ribTex(wallBase, wallLight); t.repeat.set(len / 2.4, 1); return std(0xffffff, 0.62, 0.45, 0.6, { map: t }); };
  const steel = std(isJAL ? 0x3E444C : 0x4A525C, 0.55, 0.7, 0.7), steelDark = std(0x2E3339, 0.6, 0.7, 0.6);
  const glazing = new THREE.MeshBasicMaterial({ map: draw(512, 128, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#5b6470'; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 4, h); c.fillRect(0, h / 2 - 2, w, 4); }, { repeat: [40, 1] }) });
  glazing.color.setScalar(1.6);
  const glazeH = isJAL ? 0 : 7, glazeY = HH - 11;
  function wall(len, x, z, ry, from = 0, to = HH) {
    const h = to - from, m = new THREE.Mesh(new THREE.PlaneGeometry(len, h), mkWallMat(len, h)); m.position.set(x, from + h / 2, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m);
  }
  const sideWall = (z, ry) => {
    if (glazeH) { wall(HW, 0, z, ry, 0, glazeY); wall(HW, 0, z, ry, glazeY + glazeH, HH);
      const gm = new THREE.Mesh(new THREE.PlaneGeometry(HW, glazeH), glazing); gm.material.map.repeat.set(HW / 8, 1); gm.position.set(0, glazeY + glazeH / 2, z); gm.rotation.y = ry; scene.add(gm); }
    else wall(HW, 0, z, ry);
  };
  sideWall(-HD / 2, 0); sideWall(HD / 2, Math.PI);
  wall(HD, -HW / 2, 0, Math.PI / 2);
  const DOOR_W = 176, DOOR_H = 30;
  wall(HD, HW / 2, 0, -Math.PI / 2, DOOR_H, HH);
  wall((HD - DOOR_W) / 2, HW / 2, -(DOOR_W / 2 + (HD - DOOR_W) / 4), -Math.PI / 2, 0, DOOR_H);
  wall((HD - DOOR_W) / 2, HW / 2, (DOOR_W / 2 + (HD - DOOR_W) / 4), -Math.PI / 2, 0, DOOR_H);
  // door leaves parked at the sides, door header truss
  const leafMat = mkWallMat(20, DOOR_H);
  for (let i = 0; i < 4; i++) [-1, 1].forEach(s => batch.box(1.0, DOOR_H, 19, leafMat, HW / 2 - 1.5 - i * 1.3, DOOR_H / 2, s * (DOOR_W / 2 + 9.5)));
  batch.box(3, 4, DOOR_W + 8, isJAL ? std(0xE5E7EA, 0.5, 0.4) : std(0xE5E7EA, 0.5, 0.4), HW / 2 - 1.5, DOOR_H + 2, 0);
  // columns + X-bracing round the walls
  for (let x = -HW / 2; x <= HW / 2; x += 15) [-1, 1].forEach(s => {
    const z = s * (HD / 2 - 0.6);
    overhead.box(0.8, HH, 0.9, steel, x, HH / 2, z);
    if (Math.round((x + HW / 2) / 15) % 3 === 1 && x < HW / 2 - 10) { overhead.beam(V(x, 0.5, z), V(x + 15, HH - 12, z), 0.22, steel, true); overhead.beam(V(x + 15, 0.5, z), V(x, HH - 12, z), 0.22, steel, true); }
    overhead.box(15, 0.5, 0.5, steel, x + 7.5, HH - 12, z);
  });
  for (let z = -HD / 2; z <= HD / 2; z += 15) {
    overhead.box(0.9, HH, 0.8, steel, -HW / 2 + 0.6, HH / 2, z);
    if (Math.round((z + HD / 2) / 15) % 3 === 1 && z < HD / 2 - 10) { overhead.beam(V(-HW / 2 + 0.6, 0.5, z), V(-HW / 2 + 0.6, HH - 12, z + 15), 0.22, steel, true); overhead.beam(V(-HW / 2 + 0.6, 0.5, z + 15), V(-HW / 2 + 0.6, HH - 12, z), 0.22, steel, true); }
  }

  // ── roof: deep Warren trusses spanning the hangar, purlins, skylights, high-bay lights, bridge cranes ──
  const roofMat = std(isJAL ? 0x2C3036 : 0x3A3F46, 0.85, 0.3, 0.4, { map: ribTex('#3a3f46', '#4b5159') }); roofMat.map.repeat.set(HW / 3, 1);
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(HW, HD), roofMat); roof.rotation.x = Math.PI / 2; roof.position.y = HH; scene.add(roof);
  const skyl = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xeaf0f6).multiplyScalar(1.3) });
  for (let x = -HW / 2 + 30; x < HW / 2 - 10; x += 30) { const m = new THREE.Mesh(new THREE.PlaneGeometry(4, HD - 20), skyl); m.rotation.x = Math.PI / 2; m.position.set(x, HH - 0.05, 0); scene.add(m); }
  const TD = 7.5;                                       // truss depth
  for (let x = -HW / 2 + 15; x < HW / 2; x += 15) {
    const yb = HH - TD, yt = HH - 0.4;
    overhead.box(0.5, 0.6, HD, steelDark, x, yb, 0); overhead.box(0.5, 0.6, HD, steelDark, x, yt, 0);
    for (let z = -HD / 2, i = 0; z < HD / 2 - 0.1; z += 5, i++) {
      overhead.beam(V(x, yb, z), V(x, yt, z + 5), 0.24, steelDark); if (i % 2 === 0) overhead.beam(V(x, yb, z), V(x, yt, z), 0.2, steelDark);
    }
  }
  for (let z = -HD / 2 + 6; z < HD / 2; z += 6) overhead.box(HW, 0.25, 0.25, steelDark, 0, HH - 0.6, z);           // purlins
  for (let z = -HD / 2 + 18; z < HD / 2; z += 36) overhead.box(HW, 0.3, 0.3, steelDark, 0, HH - TD, z);           // bottom ties
  // high-bay LED fittings (bloom picks them up)
  {
    const pts = [];
    for (let x = -HW / 2 + 15; x < HW / 2; x += 15) for (let z = -HD / 2 + 9; z < HD / 2 - 4; z += 10) pts.push([x + (Math.round(z) % 20 ? 0 : 0), z]);
    const body = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.45, 0.55, 0.5, 16), std(0x50565e, 0.5, 0.6), pts.length);
    const lens = new THREE.InstancedMesh(new THREE.CircleGeometry(0.5, 16).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff6ea).multiplyScalar(9) }), pts.length);
    const m = new THREE.Matrix4();
    pts.forEach(([x, z], i) => { m.makeTranslation(x, HH - TD - 1.2, z); body.setMatrixAt(i, m); m.makeTranslation(x, HH - TD - 1.47, z); lens.setMatrixAt(i, m); });
    scene.add(body, lens);
    pts.forEach(([x, z]) => overhead.box(0.05, 1.0, 0.05, steelDark, x, HH - TD - 0.5, z));
  }
  // overhead bridge cranes: runway rails along the walls, girders across the hangar (blue for ANA, yellow for JAL)
  {
    const cy = HH - TD - 3.2, girderMat = std(isJAL ? 0xD9A90F : 0x1F57B8, 0.45, 0.45, 0.8), yel = std(0xD9A90F, 0.45, 0.45, 0.8);
    [-1, 1].forEach(s => overhead.box(HW - 2, 1.2, 0.8, steelDark, 0, cy, s * (HD / 2 - 3)));
    [-128, -52, 22, 96].forEach((x, i) => {
      const mat = i === 2 && !isJAL ? yel : girderMat;
      [-1.2, 1.2].forEach(o => overhead.box(1.0, 2.2, HD - 6, mat, x + o, cy - 1.0, 0));
      [-1, 1].forEach(s => overhead.box(4.5, 1.4, 3, mat, x, cy - 0.2, s * (HD / 2 - 4)));
      const tz = (rnd() - 0.5) * 120;
      overhead.box(3.6, 1.6, 3.2, mat, x, cy - 2.6, tz);
      overhead.beam(V(x - 0.3, cy - 3.4, tz), V(x - 0.3, cy - 14 - rnd() * 6, tz), 0.06, steelDark, true); overhead.beam(V(x + 0.3, cy - 3.4, tz), V(x + 0.3, cy - 14 - rnd() * 6, tz), 0.06, steelDark, true);
      overhead.box(0.9, 1.1, 0.6, std(0xD9A90F, 0.5, 0.4), x, cy - 16, tz);
    });
  }
  // back-wall branding
  {
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(120, 24), new THREE.MeshStandardMaterial({ roughness: 0.7, transparent: true, map: draw(1500, 300, c => {
      if (isJAL) { drawTsuru(c, 150, 150, 125, 125); c.fillStyle = '#F4F5F6'; c.font = '800 96px Inter, Arial'; c.textBaseline = 'middle'; c.fillText('JAL ENGINEERING', 310, 120); c.font = '600 42px Inter, Arial'; c.fillStyle = '#C9CDD2'; c.fillText('TOKYO MEGA HUB · MAINTENANCE HANGAR 3', 314, 210); }
      else { c.fillStyle = ANA.navy; c.font = 'italic 900 190px Inter, Arial'; c.textBaseline = 'middle'; c.fillText('ANA', 20, 125); c.fillStyle = ANA.triton; c.fillRect(24, 228, 420, 12);
        c.fillStyle = '#3B4552'; c.font = '700 54px Inter, Arial'; c.fillText('ANA BASE MAINTENANCE', 470, 105); c.font = '600 40px Inter, Arial'; c.fillText('TOKYO MEGA HUB · HANGAR 3', 470, 175); }
    }) }));
    sign.position.set(-HW / 2 + 1.4, 24, 0); sign.rotation.y = Math.PI / 2; scene.add(sign);
    const safety = new THREE.Mesh(new THREE.PlaneGeometry(36, 3), new THREE.MeshStandardMaterial({ roughness: 0.6, map: draw(720, 60, (c, w, h) => { c.fillStyle = '#1F7A3A'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '800 34px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('安全第一  SAFETY FIRST', w / 2, h / 2 + 2); }) }));
    safety.position.set(-HW / 2 + 1.4, 9, -60); safety.rotation.y = Math.PI / 2; scene.add(safety);
  }

  // ── racking + parts storage along the walls (both hangars are lined with it) ──
  {
    const upr = std(0xE3672B, 0.55, 0.4, 0.6), shelf = std(0x6E7680, 0.6, 0.5, 0.6), cart = [std(0xB79865, 0.85, 0), std(0x2D5DA8, 0.6, 0), std(0x9AA1A9, 0.55, 0.3), std(0x3C7D4E, 0.6, 0)];
    const run = (x0, x1, z, depth, levels, ry) => {
      for (let x = x0; x <= x1; x += 2.8) { [-1, 1].forEach(s => batch.box(0.12, levels * 1.8, 0.12, upr, x, levels * 0.9, z + s * depth / 2)); }
      for (let l = 1; l <= levels; l++) for (let x = x0; x < x1; x += 2.8) {
        batch.box(2.8, 0.08, depth, shelf, x + 1.4, l * 1.8 - 1.2, z);
        for (let b2 = 0; b2 < 3; b2++) if (rnd() < 0.75) { const w = 0.5 + rnd() * 0.6, h = 0.3 + rnd() * 0.5; batch.box(w, h, depth * 0.8, cart[Math.floor(rnd() * cart.length)], x + 0.35 + b2 * 0.85, l * 1.8 - 1.16 + h / 2, z); }
      }
    };
    run(-HW / 2 + 8, -HW / 2 + 70, -HD / 2 + 3.5, 1.4, 4); run(-HW / 2 + 8, -HW / 2 + 70, HD / 2 - 3.5, 1.4, 4);
    run(-40, 60, -HD / 2 + 3.5, 1.4, 3); run(-40, 60, HD / 2 - 3.5, 1.4, 3);
    // mezzanine office along the back wall
    batch.box(6, 0.4, 70, steel, -HW / 2 + 4, 6, 40); for (let z = 6; z <= 74; z += 6) batch.box(0.25, 6, 0.25, steel, -HW / 2 + 7, 3, z);
    const office = std(0xD8DCE0, 0.6, 0.2), win = std(0x8FB4D6, 0.1, 0.5, 1.4);
    batch.box(5.5, 3.6, 70, office, -HW / 2 + 3.8, 8.0, 40); batch.box(0.1, 1.4, 66, win, -HW / 2 + 6.6, 8.4, 40);
  }

  // ── aircraft ──
  const planes = [], pickables = [];
  const shadowBlob = draw(256, 256, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(0.6, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const blobMat = new THREE.MeshBasicMaterial({ map: shadowBlob, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const blob = (x, z, sx2, sz, ry = 0, parent = scene) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMat); m.rotation.set(-Math.PI / 2, 0, ry); m.scale.set(sx2, sz, 1); m.position.set(x, 0.02, z); m.renderOrder = 1; parent.add(m); };
  list.forEach((a, i) => {
    const by = bays[i], key2 = SPECS[a.model] ? a.model : '789';
    const g = buildAircraft(key2, a.livery || airline, a.reg || 'JA', S);
    const P = g.userData.pts;
    g.position.set(by.x, 0, by.row * (AISLE + 1.5 + P.L / 2));
    g.rotation.y = by.row < 0 ? 0 : Math.PI;
    g.userData.acId = a.id; scene.add(g); g.updateMatrixWorld(true);
    g.traverse(o => { if (o.isMesh) o.userData.acId = a.id; });
    // ambient-occlusion pools under the fuselage, wings and gear
    blob(0, 0, P.R * 3.2, P.L * 0.95, 0, g); blob(0, P.zMainGear, P.b * 1.6, 9, 0, g); blob(0, P.zNoseGear, 2.6, 3, 0, g);
    [-1, 1].forEach(s => blob(s * P.track, P.zMainGear, 3.6, 6, 0, g));
    const el = document.createElement('button'); el.className = 'hg-tag'; el.type = 'button';
    el.innerHTML = `<b>${a.name}</b><span>${a.type || ''}${a.count ? ` · ${a.count} in fleet` : ''}</span>`;
    el.addEventListener('click', e => { e.stopPropagation(); select(a.id); });
    el.addEventListener('pointerenter', () => setHover(a.id)); el.addEventListener('pointerleave', () => setHover(null));
    const tag = new CSS2DObject(el); tag.position.set(0, P.finTop + 4, -P.L / 2 + 6); g.add(tag);
    planes.push({ a, g, P, el, inv: new THREE.Matrix4().copy(g.matrixWorld).invert() });
    pickables.push(g);
  });
  // one more parked on the apron outside, waiting to be towed in
  { const g = buildAircraft(isJAL ? '359' : '789', airline, 'JA', S); g.position.set(HW / 2 + 110, 0, 40); g.rotation.y = -Math.PI / 2 - 0.3; scene.add(g); }

  // ── work docks, GSE, crew ──
  const alu = std(0xC9CED4, 0.4, 0.75, 0.9), grate = std(0x8A9098, 0.6, 0.6, 0.6), rail = std(0xF2C230, 0.45, 0.3, 0.7), red = std(0xB3261E, 0.45, 0.3, 0.7), white = paint({ color: 0xF2F3F4 }), navy = std(isJAL ? 0x2b2f36 : 0x0B3D91, 0.5, 0.3);
  const tf = (g, x, y, z) => g.localToWorld(V(x, y, z));
  // a silver multi-level work dock: lattice towers, grated decks, yellow handrails, stairs between levels
  function dock(w, d, h, at, ry, opts = {}) {
    const lv = Math.max(1, Math.round(h / 3.2)), lh = h / lv;
    const c = Math.cos(ry), s = Math.sin(ry), W2 = (x, z) => V(at.x + x * c + z * s, 0, at.z - x * s + z * c);
    const post = (x, z) => { const p = W2(x, z); batch.box(0.22, h + 1.1, 0.22, alu, p.x, (h + 1.1) / 2, p.z); };
    const nx = Math.max(1, Math.round(w / 3)), nz = Math.max(1, Math.round(d / 3));
    for (let i = 0; i <= nx; i++) { post(-w / 2 + i * w / nx, -d / 2); post(-w / 2 + i * w / nx, d / 2); }
    for (let j = 1; j < nz; j++) { post(-w / 2, -d / 2 + j * d / nz); post(w / 2, -d / 2 + j * d / nz); }
    for (let l = 0; l < lv; l++) {
      const y0 = l * lh, y1 = (l + 1) * lh;
      for (let i = 0; i < nx; i++) [-1, 1].forEach(sd => { const xa = -w / 2 + i * w / nx, xb = xa + w / nx, a1 = W2(xa, sd * d / 2), b1 = W2(xb, sd * d / 2); batch.beam(V(a1.x, y0 + 0.2, a1.z), V(b1.x, y1, b1.z), 0.09, alu, true); batch.beam(V(b1.x, y0 + 0.2, b1.z), V(a1.x, y1, a1.z), 0.09, alu, true); });
      const ctr = W2(0, 0);
      const deck = new THREE.BoxGeometry(w, 0.12, d); batch.add(deck, grate, new THREE.Matrix4().compose(V(ctr.x, y1, ctr.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(1, 1, 1)));
      [-1, 1].forEach(sd => { const p = W2(0, sd * d / 2); batch.add(new THREE.BoxGeometry(w, 0.06, 0.06), rail, new THREE.Matrix4().compose(V(p.x, y1 + 1.05, p.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(1, 1, 1)));
        batch.add(new THREE.BoxGeometry(w, 0.05, 0.05), rail, new THREE.Matrix4().compose(V(p.x, y1 + 0.55, p.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(1, 1, 1))); });
      if (!opts.noStairs) { const a1 = W2(w / 2 + 0.6, -d / 2 + 0.5 + (l % 2) * (d - 1.6)), b1 = W2(w / 2 + 0.6, -d / 2 + 0.5 + (l % 2) * (d - 1.6) + (l % 2 ? -1 : 1) * Math.min(d - 1, lh * 1.2));
        { const A = V(a1.x, y0, a1.z), B = V(b1.x, y1, b1.z), d = B.clone().sub(A), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); batch.add(new THREE.BoxGeometry(0.9, d.length(), 0.12), grate, new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), q, V(1, 1, 1))); } batch.beam(V(a1.x, y0 + 1, a1.z), V(b1.x, y1 + 1, b1.z), 0.05, rail, true); }
    }
    if (opts.sign) { const p = W2(0, d / 2 + 0.1); batch.add(new THREE.BoxGeometry(w * 0.6, 0.6, 0.04), red, new THREE.Matrix4().compose(V(p.x, 1.6, p.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(1, 1, 1))); }
    blob(at.x, at.z, w * 1.3, d * 1.3, ry);
  }
  function tug(x, z, ry) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    const bx = (w, h, d, m, px, py, pz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    bx(3.0, 1.0, 6.4, white, 0, 1.0, 0); bx(2.6, 1.2, 1.9, white, 0, 2.1, -1.9); bx(2.4, 0.9, 1.6, S.glass, 0, 2.25, -1.9); bx(3.05, 0.16, 6.5, std(0x2a2e33, 0.6, 0.4), 0, 0.5, 0);
    [[-1.2, 2.0], [1.2, 2.0], [-1.2, -2.0], [1.2, -2.0]].forEach(([a, b2]) => { const w = new THREE.Mesh(S.tireGeo(0.62, 0.55), S.tire); w.position.set(a, 0.62, b2); w.castShadow = true; g.add(w); });
    blob(x, z, 5, 8.5, ry);
  }
  function stairTruck(x, z, ry, h) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    const bx = (w, hh, d, m, px, py, pz, rx = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), m); o.position.set(px, py, pz); o.rotation.x = rx; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    bx(2.5, 1.0, 7.5, white, 0, 1.0, 0); bx(2.3, 1.1, 2.0, white, 0, 2.1, -2.8); bx(2.1, 0.7, 1.4, S.glass, 0, 2.2, -2.8);
    const len = Math.hypot(h - 1.5, 6.5); bx(1.5, 0.3, len, alu, 0, (h + 1.5) / 2, 0.8, -Math.atan2(h - 1.5, 6.5));
    [-0.75, 0.75].forEach(o => bx(0.05, 0.05, len, rail, o, (h + 1.5) / 2 + 1, 0.8, -Math.atan2(h - 1.5, 6.5)));
    bx(1.8, 0.15, 1.8, grate, 0, h, 4.2); [-0.9, 0.9].forEach(o => bx(0.05, 1.1, 1.8, rail, o, h + 0.55, 4.2));
    bx(0.25, h - 1, 0.25, alu, 0, h / 2, 3.4);
    blob(x, z, 4, 9, ry);
  }
  const coneGeo = new THREE.ConeGeometry(0.2, 0.7, 16), coneMat = std(0xFF5A0A, 0.5, 0, 0.5), stripe = std(0xEEEEEE, 0.4, 0.2);
  const cone = (x, z) => { batch.add(coneGeo, coneMat, new THREE.Matrix4().makeTranslation(x, 0.35, z)); batch.add(new THREE.CylinderGeometry(0.13, 0.15, 0.1, 16), stripe, new THREE.Matrix4().makeTranslation(x, 0.42, z)); batch.box(0.5, 0.05, 0.5, std(0x222222, 0.8), x, 0.025, z); };
  function toolCart(x, z, ry) { batch.box(1.2, 1.0, 0.7, red, x, 0.75, z, 0, ry); batch.box(1.22, 0.05, 0.72, std(0x8a8f96, 0.4, 0.8), x, 1.27, z, 0, ry); [[-0.5, -0.28], [0.5, -0.28], [-0.5, 0.28], [0.5, 0.28]].forEach(([a, b2]) => batch.box(0.12, 0.22, 0.12, std(0x222222, 0.8), x + a * Math.cos(ry), 0.11, z - a * Math.sin(ry) + b2)); }
  function engineStand(x, z, E, ry) { const e = S.engine(E); e.position.set(x, E.R + 1.0, z); e.rotation.y = ry; scene.add(e);
    batch.box(E.len + 1, 0.35, E.R * 2.2, std(0xD9A90F, 0.5, 0.4), x, 0.55, z, 0, ry); [-1, 1].forEach(s => batch.box(0.3, E.R * 0.9 + 0.6, E.R * 1.6, std(0xD9A90F, 0.5, 0.4), x + s * E.len * 0.3 * Math.cos(ry), (E.R * 0.9 + 0.6) / 2 + 0.6, z - s * E.len * 0.3 * Math.sin(ry)));
    blob(x, z, E.len + 2, E.R * 3, ry); }
  planes.forEach(({ g, P }, i) => {
    const ry = g.rotation.y;
    // nose dock (towers either side of the nose), tail dock, wing/engine stands — mixed per bay like a working hangar
    if (i % 3 === 0) { [-1, 1].forEach(s => dock(5.5, 7, P.cy + P.R * 0.2, tf(g, s * (P.R + 3.6), 0, P.L / 2 - 6), ry, { sign: s > 0 }));
      dock(14, 5.5, Math.min(P.finTop - 3, 14), tf(g, -(P.R + 3.8), 0, -P.L / 2 + 0.16 * P.L), ry); }
    if (i % 3 === 1) { tug(...(p => [p.x, p.z])(tf(g, 0, 0, P.L / 2 + 8)), ry + Math.PI);
      [-1, 1].forEach(s => dock(4, 6, P.eng.y + 0.2, tf(g, s * (P.eng.x + P.engR + 2.3), 0, P.eng.z - 0.5), ry, { noStairs: s < 0 })); }
    if (i % 3 === 2) { const t = tf(g, -(P.R + 6.4), 0, P.L / 2 - P.L * 0.09); stairTruck(t.x, t.z, ry + Math.PI / 2, P.cy - 0.9);
      dock(6, 6, P.cy + P.R * 0.6, tf(g, P.R + 3.8, 0, -P.L * 0.05), ry); }
    [-1, 1].forEach(s => { const e = tf(g, s * P.eng.x, 0, P.eng.z + 4.5); cone(e.x - 1.3, e.z); cone(e.x + 1.3, e.z); });
    const c2 = tf(g, P.R + 6, 0, P.L * 0.12); toolCart(c2.x, c2.z, ry);
    const c3 = tf(g, -(P.R + 4), 0, -P.L * 0.1); toolCart(c3.x, c3.z, ry + 1.2);
  });
  for (let i = list.length; i < bays.length; i++) {
    const by = bays[i];
    [['351', -16], ['359', 4], ['788', 22]].forEach(([k2, dx], k) => engineStand(by.x + dx, by.row * (AISLE + 26 + k * 13), SPECS[k2].eng, Math.PI / 2));
    for (let k = 0; k < 7; k++) toolCart(by.x - 30 + k * 3.5, by.row * (AISLE + 9), 0);
    dock(12, 6, 6.4, V(by.x, 0, by.row * (AISLE + 64)), 0);
  }
  // crew — light-blue (ANA) / navy (JAL) coveralls, white helmets
  const crew = [];
  {
    const suit = std(isJAL ? 0x2C3443 : 0x8FA9C8, 0.75, 0, 0.5), vest = std(0xF06A12, 0.55, 0, 0.5), skin = std(0xD9A884, 0.7, 0, 0.4), hat = paint({ color: 0xF5F6F7 }), boot = std(0x1c1c1c, 0.7);
    const cap = (r, l, m) => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 4, 10), m); o.castShadow = true; return o; };
    const person = (pose = 'stand') => {
      const g = new THREE.Group(), legs = [];
      [-0.1, 0.1].forEach(x => { const hip = new THREE.Group(); hip.position.set(x, 0.9, 0); const l = cap(0.075, 0.68, suit); l.position.y = -0.42; hip.add(l); const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.26), boot); b2.position.set(0, -0.86, 0.05); hip.add(b2); g.add(hip); legs.push(hip); });
      const torso = cap(0.17, 0.42, suit); torso.position.y = 1.22; g.add(torso);
      const v = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.18, 0.34, 14), vest); v.position.y = 1.3; g.add(v);
      [-1, 1].forEach(s => { const a = cap(0.055, 0.5, suit); a.position.set(s * 0.23, 1.2, pose === 'work' ? 0.12 : 0); a.rotation.z = s * 0.08; if (pose === 'work') a.rotation.x = -0.9; g.add(a); });
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), skin); head.position.y = 1.66; g.add(head);
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), hat); helm.position.y = 1.69; g.add(helm);
      g.userData.legs = legs; scene.add(g); return g;
    };
    planes.forEach(({ g, P }, i) => {
      [[P.eng.x + 1.5, P.eng.z + 3.2], [-P.track - 1.6, P.zMainGear + 1.5], [1.2, P.L / 2 + 2.5], [-P.R - 2, P.L * 0.1]].slice(0, 2 + (i % 3)).forEach(([x, z], k) => {
        const p = person(k % 2 ? 'stand' : 'work'), q = tf(g, x, 0, z); p.position.set(q.x, 0, q.z); p.rotation.y = rnd() * 6.28;
      });
    });
    for (let i = 0; i < 7; i++) {
      const p = person(), x0 = -HW / 2 + 20 + rnd() * (HW - 80), z = (rnd() - 0.5) * (AISLE * 1.5);
      crew.push({ p, x0, x1: x0 + 25 + rnd() * 50, z, sp: 1.1 + rnd() * 0.35, ph: rnd() * 100 });
    }
    // a couple of bicycles — every Haneda hangar has them
    for (let i = 0; i < 4; i++) { const x = -60 + i * 1.1, z = -AISLE + 1.2, frame = std(i % 2 ? 0xB3261E : 0x2D5DA8, 0.5, 0.4);
      [-0.55, 0.55].forEach(o => batch.add(new THREE.TorusGeometry(0.33, 0.03, 6, 20), std(0x111111, 0.8), new THREE.Matrix4().compose(V(x, 0.36, z + o), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)), V(1, 1, 1))));
      batch.beam(V(x, 0.36, z - 0.55), V(x, 0.85, z + 0.1), 0.05, frame, true); batch.beam(V(x, 0.85, z + 0.1), V(x, 0.36, z + 0.55), 0.05, frame, true); batch.beam(V(x, 0.95, z - 0.4), V(x, 0.36, z - 0.55), 0.04, frame, true); }
  }
  batch.build(scene); overhead.build(scene, false);

  // reflections: a cube-map of the finished hangar, taken from ten metres up the aisle
  {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.position.y = -10; scene.updateMatrixWorld(true);
    scene.environment = pmrem.fromScene(scene, 0.02, 0.5, 3000).texture;
    scene.position.y = 0; scene.updateMatrixWorld(true);
  }

  // ── post: bloom on the light fittings and door glare, then a drone-camera grade (vignette, grain, fringing) ──
  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.32, 0.55, 1.05); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, time: { value: 0 }, amt: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float time; uniform float amt; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time) * 43758.5453); }
      void main(){ vec2 d = vUv - 0.5; float r = dot(d,d);
        vec2 off = d * 0.0035 * amt * r * 4.0;
        vec3 c = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
        c *= 1.0 - r * 0.85 * amt;
        c += (h(vUv * 1000.0) - 0.5) * 0.035 * amt;
        gl_FragColor = vec4(c, 1.0); }`,
  });
  composer.addPass(grade);

  // ── drone camera ──
  const BOUND = { x: HW / 2 - 6, z: HD / 2 - 5, y0: 1.4, y1: HH - 7 };
  const inBounds = p => { p.x = clamp(p.x, -BOUND.x, BOUND.x + 40); p.z = clamp(p.z, -BOUND.z, BOUND.z); p.y = clamp(p.y, BOUND.y0, BOUND.y1); return p; };
  const SAFE_Y = 27;
  function shotsFor(pl) {
    const { g, P } = pl, w = v => g.localToWorld(v.clone()), s = Math.random() < 0.5 ? -1 : 1;
    return [
      { name: 'nose', pos: w(V(s * 8, P.cy + 1.8, P.L / 2 + 10)), look: w(V(0, P.cy, P.L / 2 - 4)) },
      { name: 'engine', pos: w(V(s * (P.eng.x + 5.5), P.eng.y + 0.6, P.eng.z + 9)), look: w(V(s * P.eng.x, P.eng.y, P.eng.z)) },
      { name: 'tail', pos: w(V(s * 15, P.finTop + 2.5, -P.L / 2 + 6)), look: w(V(0, P.finTop - 4, -P.L / 2 + 9)) },
      { name: 'wing', pos: w(V(s * (P.b + 5), P.wingY + 7, P.zw - 5)), look: w(V(s * P.b * 0.25, P.wingY, P.zw - 4)) },
      { name: 'cockpit', pos: w(V(s * 3.8, P.cy + P.R + 2.4, P.L / 2 + 3.5)), look: w(V(0, P.cy + P.R * 0.4, P.L / 2 - 5)) },
      { name: 'gear', pos: w(V(s * (P.track + 3.5), 1.7, P.zw + 6)), look: w(V(s * P.track, 1.4, P.zMainGear)) },
      { name: 'wide', pos: w(V(s * 42, 24, P.L / 2 + 26)), look: w(V(0, P.cy, 0)) },
    ].map(sh => ({ ...sh, pos: inBounds(sh.pos), ac: pl.a.id }));
  }
  const HANGAR_SHOTS = [
    { pos: V(HW / 2 - 10, 30, 0), look: V(-40, 4, 0) }, { pos: V(-HW / 2 + 12, 34, -HD / 2 + 12), look: V(20, 2, 10) },
    { pos: V(-HW / 2 + 12, 34, HD / 2 - 12), look: V(20, 2, -10) }, { pos: V(0, 12, 0), look: V(-120, 6, 0) }, { pos: V(-60, 8, 2), look: V(100, 5, -2) },
  ];
  const segBlocked = (a, b2) => {
    const ray = new THREE.Ray(), d = b2.clone().sub(a), len = d.length(), hit = new THREE.Vector3();
    for (const pl of planes) {
      const la = a.clone().applyMatrix4(pl.inv), lb = b2.clone().applyMatrix4(pl.inv), ld = lb.clone().sub(la).normalize();
      ray.set(la, ld);
      for (const bx of pl.P.boxes) { if (bx.containsPoint(la) || (ray.intersectBox(bx, hit) && hit.distanceTo(la) <= len)) return true; }
    }
    return false;
  };
  function makePath(from, to) {
    const pts = [from.clone()], dist = from.distanceTo(to);
    if (segBlocked(from, to)) {
      const y = Math.max(SAFE_Y, from.y, to.y);
      pts.push(V(from.x, y, from.z).lerp(to, 0.08).setY(y)); pts.push(V(to.x, y, to.z).lerp(from, 0.08).setY(y));
    } else pts.push(from.clone().lerp(to, 0.5).add(V(0, Math.min(3, dist * 0.06), 0)));
    pts.push(to.clone());
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    return { curve, len: curve.getLength() };
  }
  const cam = { pos: V(HW / 2 + 150, 22, -20), look: V(0, 8, 0), vel: 0 };
  let mode = 'intro', move = null, dwell = 0, lastShot = null, sel = null, hover = null, t0 = performance.now();
  function flyTo(pos, look, opts = {}) {
    const p = makePath(cam.pos, pos);
    move = { ...p, lookFrom: cam.look.clone(), lookTo: look.clone(), t: 0, dur: opts.dur || clamp(p.len / (opts.speed || 7.5), 3.5, 14), onDone: opts.onDone };
  }
  function nextShot() {
    let sh;
    if (planes.length && Math.random() > 0.12) {
      const pl = planes[Math.floor(Math.random() * planes.length)], all = shotsFor(pl).filter(x => !lastShot || x.name !== lastShot.name || x.ac !== lastShot.ac);
      sh = all[Math.floor(Math.random() * all.length)];
    } else sh = HANGAR_SHOTS[Math.floor(Math.random() * HANGAR_SHOTS.length)];
    lastShot = sh; flyTo(sh.pos, sh.look, { onDone: () => { dwell = 3 + Math.random() * 2.5; } });
  }
  // intro: in through the hangar doors
  flyTo(V(HW / 2 - 30, 16, -6), V(-60, 6, 0), { dur: 6.5, onDone: () => { mode = 'wander'; dwell = 0.5; } });

  // orbit controls for an inspected aircraft
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enabled = false; controls.enableDamping = true; controls.dampingFactor = 0.08; controls.enablePan = false;
  controls.minDistance = 10; controls.maxDistance = 120; controls.maxPolarAngle = 1.48; controls.autoRotateSpeed = 0.55; controls.rotateSpeed = 0.6;
  controls.addEventListener('start', () => { controls.autoRotate = false; });

  // ── HUD ──
  container.insertAdjacentHTML('beforeend', `
    <div class="hg-frame"><i></i><i></i><i></i><i></i></div>
    <div class="hg-hud hg-hud-tl"><span class="hg-rec">● REC</span> <span>DRONE CAM 01 · HANGAR 3 · ${airline} ENGINEERING · NRT</span></div>
    <div class="hg-hud hg-hud-bl"><span>ALT <b id="hgAlt">--</b> m</span><span>SPD <b id="hgSpd">--</b> m/s</span><span>HDG <b id="hgHdg">---</b>°</span><span>BAT <b id="hgBat">96</b>%</span><span id="hgClock"></span></div>
    <div class="hg-title"><div class="hg-kicker">${airline} FLEET · LIVE HANGAR</div><h1>${cfg.title || 'The Fleet'}</h1><p id="hgHint">The drone is on patrol. <b>Click any aircraft</b> to fly in and inspect it.</p></div>
    <button class="hg-back" id="hgBack" type="button">← Back to drone patrol</button>
    <div class="hg-chips" id="hgChips">${list.map(a => `<button type="button" data-id="${a.id}"><b>${a.name}</b><span>${a.type || ''}</span></button>`).join('')}<a class="hg-list" href="#fleetList">List view ↓</a></div>
    <div class="hg-loading" id="hgLoading"><div><b>Connecting to drone…</b><span>Hangar 3 · ${airline} Engineering</span></div></div>`);
  const $ = id => container.querySelector('#' + id);
  container.querySelectorAll('#hgChips button').forEach(bt => {
    bt.addEventListener('click', () => select(bt.dataset.id));
    bt.addEventListener('pointerenter', () => setHover(bt.dataset.id)); bt.addEventListener('pointerleave', () => setHover(null));
  });
  $('hgBack').addEventListener('click', () => deselect(true));

  // ── picking ──
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  let downAt = null;
  const pick = e => {
    const r = renderer.domElement.getBoundingClientRect(); mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, camera); const hit = ray.intersectObjects(pickables, true)[0];
    return hit ? hit.object.userData.acId : null;
  };
  function setHover(id) {
    if (hover === id) return;
    planes.forEach(pl => { const on = pl.a.id === id; pl.el.classList.toggle('hover', on); pl.g.userData.bodyMat.emissive.setHex(on && pl.a.id !== sel ? 0x1d3d6b : 0x000000); pl.g.userData.bodyMat.emissiveIntensity = on ? 0.35 : 0; });
    container.querySelectorAll('#hgChips button').forEach(b2 => b2.classList.toggle('hover', b2.dataset.id === id));
    hover = id; renderer.domElement.style.cursor = id ? 'pointer' : '';
  }
  renderer.domElement.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointermove', e => { if (e.buttons) return; setHover(pick(e)); });
  renderer.domElement.addEventListener('pointerleave', () => setHover(null));
  renderer.domElement.addEventListener('pointerup', e => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
    const id = pick(e); if (id) select(id);
  });

  // ── select / deselect ──
  let offset = 0, offsetTo = 0;
  const sidebarW = () => (container.clientWidth > 900 ? Math.min(480, container.clientWidth * 0.42) : 0);
  function select(id, fromPage) {
    const pl = planes.find(p => p.a.id === id); if (!pl) return;
    sel = id; mode = 'toSel'; controls.enabled = false; controls.autoRotate = false; dwell = 0;
    container.classList.add('hg-selected');
    planes.forEach(p => p.el.classList.toggle('sel', p.a.id === id));
    container.querySelectorAll('#hgChips button').forEach(b2 => b2.classList.toggle('on', b2.dataset.id === id));
    setHover(null);
    const { g, P } = pl, s = cam.pos.clone().applyMatrix4(pl.inv).x >= 0 ? 1 : -1;
    const target = g.localToWorld(V(0, P.cy * 0.75, P.L * 0.04));
    const pos = inBounds(g.localToWorld(V(s * P.L * 0.4, P.cy + P.L * 0.1, P.L * 0.5)));
    flyTo(pos, target, { speed: 16, onDone: () => { mode = 'sel'; controls.target.copy(target); controls.enabled = true; controls.autoRotate = true; controls.update(); } });
    offsetTo = sidebarW() / 2;
    if (!fromPage && cfg.onSelect) cfg.onSelect(id);
  }
  function deselect(notifyPage) {
    if (!sel) return;
    sel = null; mode = 'wander'; controls.enabled = false; dwell = 1.2; move = null;
    container.classList.remove('hg-selected');
    planes.forEach(p => p.el.classList.remove('sel'));
    container.querySelectorAll('#hgChips button').forEach(b2 => b2.classList.remove('on'));
    offsetTo = 0;
    if (notifyPage && cfg.onDeselect) cfg.onDeselect();
  }

  // ── loop ──
  let W = 0, H = 0, visible = true, last = performance.now(), bat = 96;
  function resize() {
    W = container.clientWidth; H = container.clientHeight; if (!W || !H) return;
    renderer.setSize(W, H); composer.setSize(W, H); labels.setSize(W, H); camera.aspect = W / H; camera.updateProjectionMatrix();
    if (sel) offsetTo = sidebarW() / 2;
  }
  new ResizeObserver(resize).observe(container); resize();
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(container);
  const prevPos = V(), lookV = V();
  let firstFrame = true;
  function tick() {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible) return;
    const T = (now - t0) / 1000;
    if (mode === 'sel') {
      controls.update();
      camera.position.copy(inBounds(camera.position));
      cam.pos.copy(camera.position); cam.look.copy(controls.target);
    } else {
      if (move) {
        move.t += dt / move.dur; const k = Math.min(1, move.t), e = ease(k);
        move.curve.getPointAt(e, cam.pos);
        cam.look.lerpVectors(move.lookFrom, move.lookTo, smooth(Math.min(1, k / 0.75)));
        if (k >= 1) { const d = move.onDone; move = null; d && d(); }
      } else if (mode === 'wander') {
        // dwell: a slow push-in, then off to the next shot
        lookV.copy(cam.look).sub(cam.pos).normalize(); cam.pos.addScaledVector(lookV, dt * 0.45);
        dwell -= dt; if (dwell <= 0) nextShot();
      }
      camera.position.copy(cam.pos).add(V(Math.sin(T * 0.7) * 0.12, Math.sin(T * 1.13) * 0.09, Math.cos(T * 0.61) * 0.12));   // hover wobble
      camera.lookAt(cam.look);
    }
    // sidebar keeps the aircraft centred in the visible part of the hangar
    offset += (offsetTo - offset) * Math.min(1, dt * 4);
    if (Math.abs(offset) > 0.5) camera.setViewOffset(W, H, offset, 0, W, H); else if (camera.view && camera.view.enabled) camera.clearViewOffset();
    // crew walking the aisle
    crew.forEach(c => { const span = c.x1 - c.x0, u = ((T * c.sp + c.ph) % (2 * span)), fwd = u < span; c.p.position.set(fwd ? c.x0 + u : c.x1 - (u - span), 0, c.z); c.p.rotation.y = fwd ? Math.PI / 2 : -Math.PI / 2;
      const sw = Math.sin(T * 6 * c.sp) * 0.45; c.p.userData.legs[0].rotation.x = sw; c.p.userData.legs[1].rotation.x = -sw; });
    grade.uniforms.time.value = T % 10; composer.render(); labels.render(scene, camera);
    // HUD
    const spd = prevPos.distanceTo(camera.position) / Math.max(dt, 1e-3); prevPos.copy(camera.position); cam.vel += (spd - cam.vel) * 0.1;
    if (((now / 250) | 0) !== tick.k) {
      tick.k = (now / 250) | 0;
      const d = cam.look.clone().sub(camera.position), hdg = (Math.atan2(d.x, -d.z) / DEG + 360) % 360;
      $('hgAlt').textContent = camera.position.y.toFixed(1); $('hgSpd').textContent = cam.vel.toFixed(1); $('hgHdg').textContent = String(Math.round(hdg)).padStart(3, '0');
      bat = Math.max(31, 96 - T / 40); $('hgBat').textContent = Math.round(bat);
      $('hgClock').textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Tokyo', hour12: false }) + ' JST';
    }
    if (firstFrame) { firstFrame = false; setTimeout(() => $('hgLoading').classList.add('done'), 250); }
  }
  renderer.setAnimationLoop(tick);

  return { select: id => select(id, true), deselect: () => deselect(false), get selected() { return sel; }, scene, camera, planes,
    view(p, l) { mode = 'debug'; move = null; cam.pos.set(...p); cam.look.set(...l); }, patrol() { mode = 'wander'; dwell = 0; } };
}
