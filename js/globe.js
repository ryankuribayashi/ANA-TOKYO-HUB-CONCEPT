// Tokyo Mega Hub — 3D route globe (shared by destinations.html and jal-destinations.html)
//
//   createGlobe(container, { hubs: [{ code, lat, lng, color, label }], pins: [{ code, lat, lng, color, region, city }],
//                            onPick(code), onRegionClick(region) })
//
// A satellite-imagery Earth (ArcGIS World Imagery tiles, re-projected to an equirectangular texture, with sharper
// patches loaded for whatever area is in focus), destination pins, great-circle route arcs from the hub, an
// atmosphere glow and stars. It opens low over Tokyo, eases back and drifts slowly in a random direction until the
// user picks a region; then it swoops (pull back, rotate, dive in) to frame that region's destinations.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';

const DEG = Math.PI / 180;
const TILE = (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
export const ll2v = (lat, lng, r = 1) => {                       // same mapping as THREE.SphereGeometry's UVs
  const phi = (lng + 180) * DEG, th = (90 - lat) * DEG;
  return new THREE.Vector3(-r * Math.cos(phi) * Math.sin(th), r * Math.cos(th), r * Math.sin(phi) * Math.sin(th));
};
const v2ll = v => { const n = v.clone().normalize(); return { lat: 90 - Math.acos(n.y) / DEG, lng: ((Math.atan2(n.z, -n.x) / DEG) + 360) % 360 - 180 }; };

// a point on the great-circle route a→b at fraction f, lifted like the route arcs, plus the direction of travel
export function routePoint(a, b, f, out = {}) {
  const va = ll2v(a.lat, a.lng), vb = ll2v(b.lat, b.lng), ang = va.angleTo(vb), s = Math.sin(ang), lift = 0.012 + ang * 0.11;
  const at = t => { const p = s < 1e-6 ? va.clone() : va.clone().multiplyScalar(Math.sin((1 - t) * ang) / s).add(vb.clone().multiplyScalar(Math.sin(t * ang) / s));
    return p.normalize().multiplyScalar(1 + Math.max(0.0035, lift * Math.sin(Math.PI * t))); };
  const p = at(f), q = at(Math.min(1, f + 0.002)), r = at(Math.max(0, f - 0.002));
  out.pos = p; out.fwd = q.sub(r).normalize(); return out;
}

// ── imagery: mercator tiles → equirectangular canvas ────────────────────────
const loadImg = url => new Promise(res => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = () => res(null); im.src = url; });
const mercY = (lat, z) => (1 - Math.log(Math.tan(Math.PI / 4 + Math.max(-85.05, Math.min(85.05, lat)) * DEG / 2)) / Math.PI) / 2 * 256 * 2 ** z;
const mercX = (lng, z) => (lng + 180) / 360 * 256 * 2 ** z;
async function imagery(z, lat0, lat1, lng0, lng1, W, H) {
  const n = 2 ** z, tx0 = Math.max(0, Math.floor(mercX(lng0, z) / 256)), tx1 = Math.min(n - 1, Math.floor((mercX(lng1, z) - 1e-6) / 256));
  const ty0 = Math.max(0, Math.floor(mercY(lat1, z) / 256)), ty1 = Math.min(n - 1, Math.floor((mercY(lat0, z) - 1e-6) / 256));
  const merc = document.createElement('canvas'); merc.width = (tx1 - tx0 + 1) * 256; merc.height = (ty1 - ty0 + 1) * 256;
  const mc = merc.getContext('2d'); mc.fillStyle = '#0b1f3a'; mc.fillRect(0, 0, merc.width, merc.height);
  const jobs = [];
  for (let y = ty0; y <= ty1; y++) for (let x = tx0; x <= tx1; x++) jobs.push(loadImg(TILE(z, x, y)).then(im => { if (im) mc.drawImage(im, (x - tx0) * 256, (y - ty0) * 256); }));
  await Promise.all(jobs);
  const out = document.createElement('canvas'); out.width = W; out.height = H; const oc = out.getContext('2d');
  const sx = mercX(lng0, z) - tx0 * 256, sw = mercX(lng1, z) - mercX(lng0, z);
  for (let j = 0; j < H; j++) {
    const lat = lat1 - (j + 0.5) / H * (lat1 - lat0), my = Math.min(merc.height - 1, Math.max(0, mercY(lat, z) - ty0 * 256));
    oc.drawImage(merc, sx, my, sw, 1, 0, j, W, 1);
  }
  return out;
}

export function createGlobe(container, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x02060f); container.appendChild(renderer.domElement);
  const labels = new CSS2DRenderer(); labels.domElement.className = 'gl-labels'; container.appendChild(labels.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, 0.005, 100);
  const controls = new OrbitControls(camera, labels.domElement);
  Object.assign(controls, { enablePan: false, enableDamping: true, dampingFactor: 0.08, minDistance: 1.12, maxDistance: 4.2, zoomSpeed: 0.7, minPolarAngle: 0.12, maxPolarAngle: Math.PI - 0.12 });

  // lights: soft ambient + a light that rides with the camera, so the side you look at is always lit
  scene.add(new THREE.AmbientLight(0xffffff, 1.6));
  const head = new THREE.DirectionalLight(0xffffff, 1.5); scene.add(head);

  // Earth
  const earthMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0 });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), earthMat); scene.add(earth);
  const setBase = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; earthMat.map = t; earthMat.needsUpdate = true; };
  imagery(2, -90, 90, -180, 180, 1024, 512).then(c => { setBase(c); return imagery(3, -90, 90, -180, 180, 2048, 1024); }).then(c => { setBase(c); return imagery(4, -90, 90, -180, 180, 4096, 2048); }).then(setBase);
  // sharper imagery for the area in focus: a partial sphere just above the base
  const patches = {};
  async function patch(lat0, lat1, lng0, lng1) {
    const key = [lat0, lat1, lng0, lng1].map(Math.round).join(','); if (patches[key]) return;
    patches[key] = true;
    let z = 6; while (z > 3) { const nx = Math.ceil((mercX(lng1, z) - mercX(lng0, z)) / 256) + 1, ny = Math.ceil((mercY(lat0, z) - mercY(lat1, z)) / 256) + 1; if (nx * ny <= 64) break; z--; }
    const W = Math.min(4096, Math.round(mercX(lng1, z) - mercX(lng0, z))), H = Math.round(W * (lat1 - lat0) / (lng1 - lng0));
    const c = await imagery(z, lat0, lat1, lng0, lng1, W, Math.max(64, Math.min(4096, H)));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const g = new THREE.SphereGeometry(1.0006, 64, 48, (lng0 + 180) * DEG, (lng1 - lng0) * DEG, (90 - lat1) * DEG, (lat1 - lat0) * DEG);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, transparent: true, opacity: 0 })); scene.add(m);
    const t0 = performance.now(); (function fade() { const k = Math.min(1, (performance.now() - t0) / 900); m.material.opacity = k; if (k < 1) requestAnimationFrame(fade); else m.material.transparent = false; })();
  }

  // atmosphere (rim glow) + stars
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.06, 96, 64), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position,1.); vP = p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying vec3 vN; varying vec3 vP; void main(){ float k = pow(max(0., 0.7 - dot(normalize(-vP), -vN)), 3.0) * 2.6; gl_FragColor = vec4(0.35,0.65,1.0,1.0) * k; }',
  })); scene.add(atmo);
  const haze = new THREE.Mesh(new THREE.SphereGeometry(1.004, 96, 64), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position,1.); vP = p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying vec3 vN; varying vec3 vP; void main(){ float k = pow(1. - max(0., dot(normalize(-vP), vN)), 4.0); gl_FragColor = vec4(0.45,0.7,1.0,1.0) * k * 0.9; }',
  })); scene.add(haze);
  { const s = [], r = () => Math.random(); for (let i = 0; i < 4000; i++) { const v = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize().multiplyScalar(40 + r() * 20); s.push(v.x, v.y, v.z); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(s, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.3, sizeAttenuation: false, transparent: true, opacity: 0.8 }))); }

  // ── pins ──────────────────────────────────────────────────────────────────
  const pinGroup = new THREE.Group(); scene.add(pinGroup);
  const pins = {}, hitMeshes = [];
  const headGeo = new THREE.SphereGeometry(0.0062, 14, 10), stemGeo = new THREE.CylinderGeometry(0.0011, 0.0011, 1, 6), hitGeo = new THREE.SphereGeometry(0.02, 8, 6);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  function addPin(p, hub) {
    const n = ll2v(p.lat, p.lng), h = hub ? 0.03 : 0.018, g = new THREE.Group();
    g.position.copy(n); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);       // local +Y = straight up
    const col = new THREE.Color(p.color);
    const stem = new THREE.Mesh(stemGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85 }));
    stem.scale.y = h; stem.position.y = h / 2;
    const headM = new THREE.Mesh(headGeo, new THREE.MeshBasicMaterial({ color: col })); headM.position.y = h;
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.position.y = h;
    const hit = new THREE.Mesh(hitGeo, hitMat); hit.position.y = h; hit.userData.code = p.code; hitMeshes.push(hit);
    g.add(stem, headM, glow, hit); pinGroup.add(g);
    const el = document.createElement('div'); el.className = 'gl-pin-label' + (hub ? ' hub' : '') + (p.compact ? ' compact' : ''); el.innerHTML = hub ? `<b>${p.label || p.code}</b>` : `<b>${p.code}</b><span>${p.city || ''}</span>`;
    if (hub) el.style.background = p.color;
    el.addEventListener('click', e => { e.stopPropagation(); opts.onPick && opts.onPick(p.code); });
    const lab = new CSS2DObject(el); lab.position.y = h + 0.006; lab.center.set(p.labelLeft ? 1.08 : -0.08, 0.5); g.add(lab);
    pins[p.code] = { ...p, n, g, head: headM, glow, stem, lab, el, hub, base: hub ? 1.6 : 1 };
    return pins[p.code];
  }
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  (opts.hubs || []).forEach(h => addPin(h, true));
  (opts.pins || []).forEach(p => { if (!pins[p.code]) addPin(p, false); });
  // pulsing rings at the hubs
  const rings = (opts.hubs || []).map(h => { const n = ll2v(h.lat, h.lng), m = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 48), new THREE.MeshBasicMaterial({ color: h.color, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    m.position.copy(n.clone().multiplyScalar(1.0015)); m.lookAt(n.clone().multiplyScalar(2)); scene.add(m); return m; });

  // ── route arcs (great circles lifted off the surface, a light pulse running out from the hub) ──
  const arcs = {}, lineMats = [];
  function arcPts(a, b) {
    const va = ll2v(a.lat, a.lng), vb = ll2v(b.lat, b.lng), ang = va.angleTo(vb), N = Math.max(24, Math.round(ang * 90)), pts = [];
    const lift = 0.012 + ang * 0.11;
    for (let i = 0; i <= N; i++) { const t = i / N, s = Math.sin(ang); const p = s < 1e-6 ? va.clone() : va.clone().multiplyScalar(Math.sin((1 - t) * ang) / s).add(vb.clone().multiplyScalar(Math.sin(t * ang) / s));
      p.normalize().multiplyScalar(1 + lift * Math.sin(Math.PI * t)); pts.push(p.x, p.y, p.z); }
    return pts;
  }
  function arc(key, from, to, color) {
    if (arcs[key]) return arcs[key];
    const a = pins[from] || from, b = pins[to] || to; if (!a || !b) return null;
    const pts = arcPts(a, b), mk = (w, dashed) => {
      const g = new LineGeometry(); g.setPositions(pts);
      const m = new LineMaterial({ color: new THREE.Color(color), linewidth: w, transparent: true, opacity: 0.4, depthWrite: false, dashed, dashSize: 0.025, gapSize: 0.22, blending: THREE.AdditiveBlending });
      m.resolution.set(container.clientWidth, container.clientHeight); lineMats.push(m);
      const l = new Line2(g, m); l.computeLineDistances(); scene.add(l); return l;
    };
    const base = mk(1.3, false), flow = mk(2.6, true);
    flow.material.dashOffset = -Math.random() * 0.25;
    return (arcs[key] = { base, flow, op: 0.4 });
  }

  // ── live flights: an instanced aircraft silhouette per flight, flying along its route arc ──
  const planeGeo = (() => {
    const P = [[0, 1], [0.1, 0.72], [0.11, 0.25], [0.95, -0.12], [0.95, -0.27], [0.11, -0.08], [0.08, -0.62], [0.38, -0.82], [0.38, -0.95], [0, -0.88]];
    const sh = new THREE.Shape(); sh.moveTo(0, 1);
    P.slice(1).forEach(([x, y]) => sh.lineTo(x, y)); [...P].reverse().slice(1, -1).forEach(([x, y]) => sh.lineTo(-x, y));
    const g = new THREE.ShapeGeometry(sh); g.rotateX(Math.PI / 2); return g;      // flat, nose +Z, top +Y
  })();
  const MAXF = 2400;
  const planes = new THREE.InstancedMesh(planeGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false }), MAXF);
  planes.count = 0; planes.frustumCulled = false; planes.renderOrder = 5; scene.add(planes);
  planes.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAXF * 3), 3);
  const selGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: null, color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); selGlow.visible = false; scene.add(selGlow);
  let flights = [], follow = null, labelsOn = false;
  const labPool = [];
  function flightLabel(i) {
    if (!labPool[i]) { const el = document.createElement('div'); el.className = 'gl-fl-label'; const o = new CSS2DObject(el); o.center.set(-0.12, 0.5); scene.add(o); labPool[i] = { o, el }; }
    return labPool[i];
  }
  const M4 = new THREE.Matrix4(), vR = new THREE.Vector3(), vU = new THREE.Vector3(), vF = new THREE.Vector3(), vS = new THREE.Vector3(), C3 = new THREE.Color(), Qd = new THREE.Quaternion();
  function drawFlights(sc, camDir, pt) {
    const n = Math.min(MAXF, flights.length); planes.count = n;
    const size = 0.0072 * Math.max(0.3, sc);
    const cand = [];
    for (let i = 0; i < n; i++) {
      const f = flights[i];
      vU.copy(f.pos).normalize(); vF.copy(f.fwd).sub(vU.clone().multiplyScalar(f.fwd.dot(vU))).normalize(); vR.crossVectors(vU, vF);
      const k = size * (f.sel ? 1.9 : 1) * (f.dim ? 0.8 : 1);
      M4.makeBasis(vR, vU, vF).scale(vS.set(k, k, k)).setPosition(f.pos); planes.setMatrixAt(i, M4);
      C3.set(f.color); if (f.dim) C3.multiplyScalar(0.45); planes.setColorAt(i, C3);
      if (f.sel || (labelsOn && f.pos.dot(camDir) > 0.25)) cand.push(f);
    }
    planes.instanceMatrix.needsUpdate = true; planes.instanceColor.needsUpdate = true;
    // labels: the selected flight + (when on) the flights nearest the middle of the view
    cand.sort((a, b) => (b.sel - a.sel) || (b.pos.dot(camDir) - a.pos.dot(camDir)));
    const L = Math.min(cand.length, 60);
    for (let i = 0; i < labPool.length || i < L; i++) {
      const lb = flightLabel(i);
      if (i < L) { const f = cand[i]; lb.o.visible = true; lb.o.position.copy(f.pos); if (lb.el.textContent !== f.label) lb.el.textContent = f.label; lb.el.classList.toggle('sel', !!f.sel); lb.el.style.borderColor = f.color; }
      else lb.o.visible = false;
    }
    const s = flights.find(f => f.sel);
    selGlow.visible = !!s; if (s) { selGlow.material.map = glowTex; selGlow.material.color.set(s.color); selGlow.position.copy(s.pos); selGlow.scale.setScalar(size * (5 + Math.sin(pt * 4))); }
  }
  // the selected flight's route: flown part solid, the rest dashed
  let track = null;
  function setTrack(a, b, f, color) {
    if (track) { track.forEach(l => { scene.remove(l); l.geometry.dispose(); }); track = null; }
    if (!a || !b) return;
    const pts = []; const N = 80, o = {};
    for (let i = 0; i <= N; i++) { routePoint(a, b, i / N, o); pts.push(o.pos.clone()); }
    const k = Math.max(1, Math.min(N - 1, Math.round(f * N)));
    const mk = (list, dashed, op, w) => { const g = new LineGeometry(); g.setPositions(list.flatMap(p => [p.x, p.y, p.z]));
      const m = new LineMaterial({ color: new THREE.Color(color), linewidth: w, transparent: true, opacity: op, depthWrite: false, dashed, dashSize: 0.012, gapSize: 0.012 });
      m.resolution.set(container.clientWidth, container.clientHeight); lineMats.push(m); const l = new Line2(g, m); l.computeLineDistances(); scene.add(l); return l; };
    track = [mk(pts.slice(0, k + 1), false, 0.95, 2.6), mk(pts.slice(k), true, 0.55, 1.6)];
  }
  // faint lines for every route with an aircraft on it right now
  const routeLines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x9cc8ff, transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending }));
  routeLines.frustumCulled = false; scene.add(routeLines);
  const routeCache = {};
  function setRouteLines(pairs) {
    const pos = [], o = {};
    pairs.forEach(([key, a, b]) => {
      let c = routeCache[key];
      if (!c) { c = []; const N = 40; let prev = null; for (let i = 0; i <= N; i++) { routePoint(a, b, i / N, o); if (prev) c.push(prev.x, prev.y, prev.z, o.pos.x, o.pos.y, o.pos.z); prev = o.pos.clone(); } routeCache[key] = c; }
      for (let i = 0; i < c.length; i++) pos.push(c[i]);
    });
    routeLines.geometry.dispose(); routeLines.geometry = new THREE.BufferGeometry(); routeLines.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  }
  // nearest aircraft on screen (within 16 px) for clicks / hover
  const vP = new THREE.Vector3();
  function flightAt(e) {
    const r = renderer.domElement.getBoundingClientRect(), camDir = camera.position.clone().normalize(); let best = null, bd = 16;
    for (const f of flights) {
      if (f.pos.dot(camDir) < 0.05) continue;
      vP.copy(f.pos).project(camera); const x = (vP.x + 1) / 2 * r.width, y = (1 - vP.y) / 2 * r.height;
      const d = Math.hypot(x - (e.clientX - r.left), y - (e.clientY - r.top)); if (d < bd) { bd = d; best = f; }
    }
    return best;
  }

  // ── camera: open low over Tokyo, then ease back and drift ─────────────────
  const start = opts.start || { lat: 35.7, lng: 139.8 };
  camera.position.copy(ll2v(start.lat - 0.6, start.lng + 0.4, 1.14)); camera.lookAt(0, 0, 0); controls.update();
  patch(Math.max(-85, start.lat - 16), Math.min(85, start.lat + 14), start.lng - 22, start.lng + 22);
  let fly = null, spin = { on: false, az: 0, pol: 0, taz: 0, tpol: 0, next: 0 }, lastUser = 0, fovPulse = 0;
  const newDrift = () => { const a = Math.random() * Math.PI * 2, w = 0.045 + Math.random() * 0.03; spin.taz = Math.cos(a) * w; spin.tpol = Math.sin(a) * w * 0.5; spin.next = performance.now() + 14000 + Math.random() * 12000; };
  newDrift();
  // view offset: shift the globe left when a side panel covers the right of the screen
  let off = 0, offT = 0, offY = 0, offYT = 0;   // right-panel and top-overlay insets (px) the view is centred away from
  function flyTo(dir, dist, ms = 2600, onDone) {
    const d0 = camera.position.length(), u0 = camera.position.clone().normalize(), u1 = dir.clone().normalize(), ang = u0.angleTo(u1);
    fly = { t0: performance.now(), ms, d0, d1: dist, u0, u1, ang, bump: Math.min(1.6, ang * 0.9 + Math.abs(dist - d0) * 0.15), onDone };
    controls.enabled = false;
  }
  function fitPoints(list, extra = {}) {                 // frame a set of lat/lng points (from the camera's side of the globe)
    const vs = list.map(p => ll2v(p.lat, p.lng)); if (!vs.length) return;
    const c = vs.reduce((s, v) => s.add(v), new THREE.Vector3()).normalize();
    let a = 0; vs.forEach(v => { a = Math.max(a, c.angleTo(v)); }); a = Math.min(a, 78 * DEG) + 1.5 * DEG;
    const top = extra.top ?? offYT, w = container.clientWidth - (extra.panel ?? offT), h = container.clientHeight;
    const k = Math.tan(camera.fov / 2 * DEG) / ((h + top) / 2);          // tan per pixel of the (inset-extended) frame
    const vHalf = Math.atan(k * (h - top) / 2), hHalf = Math.atan(k * w / 2), th = Math.min(vHalf, hHalf) * 0.8;
    const d = Math.max(extra.min ?? 1.22, Math.min(3.6, Math.cos(a) + Math.sin(a) / Math.tan(th)));
    spin.on = false; if (follow) { follow = null; opts.onFollowEnd && opts.onFollowEnd(); } flyTo(c, d, extra.ms || 2600);
    patch(...bounds(list));
  }
  function bounds(list) {
    let la0 = 90, la1 = -90, ln0 = 180, ln1 = -180; list.forEach(p => { la0 = Math.min(la0, p.lat); la1 = Math.max(la1, p.lat); ln0 = Math.min(ln0, p.lng); ln1 = Math.max(ln1, p.lng); });
    if (ln1 - ln0 > 200) { ln0 = -180; ln1 = 180; }
    const pad = 8; return [Math.max(-85, la0 - pad), Math.min(85, la1 + pad), Math.max(-180, ln0 - pad * 1.5), Math.min(180, ln1 + pad * 1.5)];
  }

  // ── interaction ───────────────────────────────────────────────────────────
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null, hover = null;
  const setPtr = e => { const r = renderer.domElement.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, camera); };
  labels.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; lastUser = performance.now(); if (fly) { fly = null; controls.enabled = true; } });
  controls.addEventListener('start', () => { lastUser = performance.now(); });
  let dragged = false;
  labels.domElement.addEventListener('pointermove', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5 && follow) { follow = null; opts.onFollowEnd && opts.onFollowEnd(); } });
  labels.domElement.addEventListener('pointermove', e => {
    setPtr(e); const h = ray.intersectObjects(hitMeshes.filter(m => pins[m.userData.code].g.visible))[0], eh = ray.intersectObject(earth)[0];
    const code = h && (!eh || h.distance < eh.distance + 0.01) ? h.object.userData.code : null;
    const fh = !code && flights.length ? flightAt(e) : null; labels.domElement.classList.toggle('gl-fl-hover', !!fh);
    if (code !== hover) { if (hover && pins[hover]) pins[hover].el.classList.remove('hover'); hover = code; if (code) pins[code].el.classList.add('hover'); labels.domElement.style.cursor = code ? 'pointer' : ''; }
  });
  labels.domElement.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return; down = null;
    const fh = flights.length && opts.onPickFlight ? flightAt(e) : null;
    if (fh) { opts.onPickFlight(fh.id); return; }
    setPtr(e); const h = ray.intersectObjects(hitMeshes.filter(m => pins[m.userData.code].g.visible))[0], eh = ray.intersectObject(earth)[0];
    if (h && (!eh || h.distance < eh.distance + 0.01)) { opts.onPick && opts.onPick(h.object.userData.code); return; }
    if (eh && opts.onRegionClick) {                                    // a click on land: the region of the nearest destination
      let best = null, bd = 30 * DEG; Object.values(pins).forEach(p => { if (p.hub || !p.region || !p.g.visible) return; const a = p.n.angleTo(eh.point); if (a < bd) { bd = a; best = p; } });
      if (best) opts.onRegionClick(best.region, best.code);
    }
  });

  // ── state shown on the globe: which pins / arcs / labels are emphasised ──
  let focus = { codes: null, route: null, hub: null }, shown = null;
  // focus: the region's codes (their route lines appear), an optional selected route, and which hub's routes to draw
  function setFocus(codes, route, hub, arcKeys) { focus = { codes: codes ? new Set(codes) : null, route: route || null, hub: hub || null, arcs: arcKeys ? new Set(arcKeys) : null }; }
  // the pin layer: only these codes (hubs included) are on the globe at all
  function setVisible(codes) { shown = codes ? new Set(codes) : null; }

  // ── loop ──────────────────────────────────────────────────────────────────
  function resize() {
    const w = container.clientWidth, h = container.clientHeight; renderer.setSize(w, h); labels.setSize(w, h);
    camera.aspect = (w + off) / (h + offY); camera.setViewOffset(w + off, h + offY, off, 0, w, h); camera.updateProjectionMatrix();
    lineMats.forEach(m => m.resolution.set(w, h));
  }
  new ResizeObserver(resize).observe(container); resize();
  const t0 = performance.now(); let last = t0, opened = false;
  setTimeout(() => { if (!fly && !focus.codes) { flyTo(ll2v(start.lat - 4, start.lng + 8), 2.75, 4200); spin.on = true; } opened = true; }, 2600);
  const tmpV = new THREE.Vector3();
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (Math.abs(off - offT) > 0.5 || Math.abs(offY - offYT) > 0.5) { off += (offT - off) * Math.min(1, dt * 6); offY += (offYT - offY) * Math.min(1, dt * 6); resize(); }
    if (fly) {
      const k = Math.min(1, (now - fly.t0) / fly.ms), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      const s = Math.sin(fly.ang), u = s < 1e-5 ? fly.u1.clone() : fly.u0.clone().multiplyScalar(Math.sin((1 - e) * fly.ang) / s).add(fly.u1.clone().multiplyScalar(Math.sin(e * fly.ang) / s));
      const d = fly.d0 + (fly.d1 - fly.d0) * e + fly.bump * Math.sin(Math.PI * e);
      camera.position.copy(u.normalize().multiplyScalar(d)); camera.lookAt(0, 0, 0);
      fovPulse = Math.sin(Math.PI * k) * Math.min(1, fly.bump);                         // a wide-angle swoop mid-flight
      if (k >= 1) { const cb = fly.onDone; fly = null; controls.enabled = true; controls.update(); cb && cb(); }
    } else if (follow) {
      fovPulse *= 0.9;
      const tgt = follow(); if (tgt) {
        const d = camera.position.length(), u = camera.position.clone().normalize(), want = tgt.clone().normalize();
        u.lerp(want, Math.min(1, dt * 3)).normalize(); camera.position.copy(u.multiplyScalar(d)); camera.lookAt(0, 0, 0);
      }
      controls.update();
    } else {
      fovPulse *= 0.9;
      if (spin.on && now - lastUser > 3500) {
        if (now > spin.next) newDrift();
        spin.az += (spin.taz - spin.az) * dt * 0.5; spin.pol += (spin.tpol - spin.pol) * dt * 0.5;
        const sp = new THREE.Spherical().setFromVector3(camera.position);
        sp.theta += spin.az * dt; sp.phi += spin.pol * dt;
        if (sp.phi < 0.55 || sp.phi > Math.PI - 0.55) { spin.pol = -spin.pol; spin.tpol = -spin.tpol; sp.phi = Math.min(Math.PI - 0.55, Math.max(0.55, sp.phi)); }
        camera.position.setFromSpherical(sp); camera.lookAt(0, 0, 0);
      }
      controls.rotateSpeed = Math.max(0.08, Math.min(0.8, (camera.position.length() - 1) * 0.45));
      controls.update();
    }
    const fov = 40 + fovPulse * 16; if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    container.classList.toggle('gl-swoop', fovPulse > 0.25);
    head.position.copy(camera.position).add(tmpV.set(0.4, 0.5, 0).applyQuaternion(camera.quaternion));
    // pins + labels: emphasise the focused set, hide labels on the far side
    const camDir = camera.position.clone().normalize(), dist = camera.position.length(), pt = (now - t0) / 1000;
    const sc = Math.max(0.12, Math.min(2.2, (dist - 1) * 1.1));
    Object.values(pins).forEach(p => {
      const inF = !focus.codes || focus.codes.has(p.code) || p.hub, sel = focus.route === p.code, facing = p.n.dot(camDir);
      p.g.visible = (!shown || shown.has(p.code)) && (inF || facing > 0); p.g.scale.setScalar(sc); p.head.scale.setScalar(p.base * (sel ? 1.8 : inF ? 1 : 0.6));
      p.glow.scale.setScalar((p.hub ? 0.05 : 0.025) * (sel ? 1.8 + 0.3 * Math.sin(pt * 5) : inF ? 1 : 0.5));
      p.head.material.opacity = p.stem.material.opacity = inF ? 1 : 0.3; p.head.material.transparent = !inF;
      const showLab = facing > 0.2 && (p.hub || sel || (focus.codes && focus.codes.has(p.code)) || (!focus.codes && dist < 1.6));
      p.el.classList.toggle('show', showLab && p.g.visible && (!p.compact || sel || dist < 1.3)); p.el.classList.toggle('sel', sel);
    });
    rings.forEach((m, i) => { const k = ((pt * 0.6 + i * 0.5) % 1); m.scale.setScalar((0.01 + k * 0.05) * sc); m.material.opacity = (1 - k) * 0.8; });
    Object.entries(arcs).forEach(([key, A]) => {
      const [from, code] = key.split('>'), sel = focus.route === code;
      const hubOk = !focus.hub || (focus.hub === 'KIX' ? from === 'KIX' : from !== 'KIX');
      const inF = focus.arcs ? focus.arcs.has(key) : !!focus.codes && hubOk && focus.codes.has(code);
      const target = !inF ? 0 : sel ? 1.0 : focus.route ? 0.12 : 0.75;
      A.op += (target - A.op) * Math.min(1, dt * 4);
      A.base.material.opacity = A.op * 0.55; A.flow.material.opacity = Math.min(1, A.op * 1.4);
      A.base.material.linewidth = sel ? 2.2 : 1.3; A.flow.material.linewidth = sel ? 3.4 : 2.4;
      A.flow.material.dashOffset -= dt * (sel ? 0.16 : 0.08);
      A.base.visible = A.flow.visible = A.op > 0.02;
    });
    if (opts.onFrame) opts.onFrame(dt);
    drawFlights(sc, camDir, pt);
    renderer.render(scene, camera); labels.render(scene, camera);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  return {
    arc, pins, setFocus, setVisible, fitPoints, patch, addPin: p => pins[p.code] || addPin(p, false),
    flyHome: () => { follow = null; setFocus(null); spin.on = true; lastUser = 0; newDrift(); flyTo(camera.position.clone().normalize(), 2.75, 2200); },
    setPanel: px => { offT = px; },
    setTop: px => { offYT = Math.max(0, px); },
    get spinning() { return spin.on; },
    setFlights: list => { flights = list; },
    // screen position (px, in the container) of a point on/above the globe, and whether it faces the camera
    project: v => { const p = v.clone().project(camera); return { x: (p.x + 1) / 2 * container.clientWidth, y: (1 - p.y) / 2 * container.clientHeight, front: v.clone().normalize().dot(camera.position.clone().normalize()) > 0.12 }; },
    setFlightLabels: on => { labelsOn = on; },
    setTrack, setRouteLines,
    follow: (fn, dist) => {                   // keep the camera over a moving point (null to stop)
      follow = fn; if (!fn) return;
      spin.on = false; const p = fn(); if (p) flyTo(p.clone().normalize(), dist || Math.min(camera.position.length(), 1.9), 1800);
    },
    flyToPoint: (lat, lng, dist = 1.5) => { spin.on = false; follow = null; flyTo(ll2v(lat, lng), dist, 2000); },
    stopSpin: () => { spin.on = false; },
    _cam: camera,
  };
}
