// Tokyo Mega Hub — interactive 3D airport (three.js).
//
//   createTerminal3D(container, { theme:'ana'|'jal', onSelectZone(zoneId), filter:'all'|'ANA'|'JAL' })
//
// Built entirely from js/airport-layout.js (geometry) and js/flights.js (timetable):
//   • Kansai-style terminals — long curved silver wing roofs over full-height glass
//   • aircraft at gates from the real ANA/JAL schedule at the current Tokyo time
//     (plus illustrative partner / LCC traffic), take-offs and landings on the runways
//   • sun position and sky for the exact time at Narita, live weather (Open-Meteo):
//     cloud, visibility/fog, rain/snow, and the runway flow set by the wind
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* global AIRPORT_LAYOUT, SCHEDULE, JAL_SCHEDULE, AIRPORTS, ACFT, NETWORK */
const L = AIRPORT_LAYOUT;
const G = name => { try { return (0, eval)(name); } catch (e) { return undefined; } };   // classic-script consts
const NRT = { lat: 35.772, lon: 140.393 };
const W = (x, y) => new THREE.Vector3(x - L.CENTER[0], 0, y - L.CENTER[1]);   // plan → world
const DEG = Math.PI / 180;

// ── Aircraft specs (units of 4 m) ───────────────────────────────────────────
const SPECS = {
  '779': { L: 19.2, S: 18.0, r: 0.78, eng: 0.62, name: 'Boeing 777-9' },
  '778': { L: 17.5, S: 18.0, r: 0.78, eng: 0.62, name: 'Boeing 777-8' },
  '78J': { L: 17.0, S: 15.0, r: 0.72, eng: 0.55, name: 'Boeing 787-10' },
  '789': { L: 15.7, S: 15.0, r: 0.72, eng: 0.55, name: 'Boeing 787-9' },
  '788': { L: 14.2, S: 15.0, r: 0.72, eng: 0.55, name: 'Boeing 787-8' },
  '35K': { L: 18.5, S: 16.2, r: 0.75, eng: 0.6, name: 'Airbus A350-1000' },
  '359': { L: 16.7, S: 16.2, r: 0.75, eng: 0.58, name: 'Airbus A350-900' },
  '32Q': { L: 11.1, S: 9.0, r: 0.5, eng: 0.34, name: 'Airbus A321XLR' },
  '77W': { L: 18.5, S: 16.1, r: 0.77, eng: 0.6, name: 'Widebody (partner)' },
  '333': { L: 15.9, S: 15.1, r: 0.7, eng: 0.5, name: 'Widebody (partner)' },
  '320': { L: 9.4, S: 9.0, r: 0.5, eng: 0.34, name: 'Narrowbody (LCC)' },
  // partner types (1 unit = 4 m)
  '772': { L: 15.9, S: 15.2, r: 0.77, eng: 0.6, name: 'Boeing 777-200ER' },
  '77L': { L: 15.9, S: 16.2, r: 0.77, eng: 0.6, name: 'Boeing 777-200LR' },
  '748': { L: 19.1, S: 17.1, r: 0.8, eng: 0.5, name: 'Boeing 747-8' },
  '74F': { L: 19.1, S: 17.1, r: 0.8, eng: 0.5, name: 'Boeing 747-8F' },
  '74Y': { L: 17.7, S: 16.1, r: 0.8, eng: 0.5, name: 'Boeing 747-400F' },
  '77F': { L: 15.9, S: 16.2, r: 0.77, eng: 0.6, name: 'Boeing 777F' },
  '76F': { L: 13.7, S: 11.9, r: 0.62, eng: 0.48, name: 'Boeing 767-300F' },
  'M1F': { L: 15.4, S: 13.0, r: 0.7, eng: 0.5, name: 'McDonnell Douglas MD-11F' },
  '33F': { L: 14.7, S: 15.1, r: 0.7, eng: 0.5, name: 'Airbus A330-200F' },
  '388': { L: 18.2, S: 19.9, r: 0.95, eng: 0.55, name: 'Airbus A380' },
  '332': { L: 14.7, S: 15.1, r: 0.7, eng: 0.5, name: 'Airbus A330-200' },
  '339': { L: 15.9, S: 16.2, r: 0.7, eng: 0.55, name: 'Airbus A330-900neo' },
  '763': { L: 13.7, S: 11.9, r: 0.62, eng: 0.48, name: 'Boeing 767-300ER' },
  '7M8': { L: 9.9, S: 9.0, r: 0.5, eng: 0.36, name: 'Boeing 737 MAX 8' },
  '738': { L: 9.9, S: 8.6, r: 0.5, eng: 0.34, name: 'Boeing 737-800' },
  '739': { L: 10.5, S: 8.6, r: 0.5, eng: 0.34, name: 'Boeing 737-900' },
  '321': { L: 11.1, S: 9.0, r: 0.5, eng: 0.36, name: 'Airbus A321neo' },
  '32N': { L: 9.4, S: 9.0, r: 0.5, eng: 0.36, name: 'Airbus A320neo' },
  '223': { L: 9.7, S: 8.8, r: 0.46, eng: 0.34, name: 'Airbus A220-300' },
  // ANA / JAL domestic types (js/domestic.js)
  '773': { L: 18.5, S: 15.2, r: 0.77, eng: 0.6, name: 'Boeing 777-300' },
  'E90': { L: 9.1, S: 7.2, r: 0.42, eng: 0.3, name: 'Embraer E190' },
  'E70': { L: 7.9, S: 6.5, r: 0.42, eng: 0.28, name: 'Embraer E170' },
  'DH4': { L: 8.2, S: 7.1, r: 0.4, eng: 0.3, name: 'De Havilland Dash 8-400' },
  'AT4': { L: 5.7, S: 6.2, r: 0.38, eng: 0.26, name: 'ATR 42-600' },
  'AT7': { L: 6.8, S: 6.8, r: 0.38, eng: 0.26, name: 'ATR 72-600' },
};
const ACFT_SPEC = { 1: '779', 8: '779', 12: '778', 9: '778', 13: '78J', 10: '78J', 6: '78J', 3: '789', 5: '788', 7: '788', 2: '35K', 4: '359', 11: '32Q', 14: '359', 15: '788' };

// ── Small utilities ─────────────────────────────────────────────────────────
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
function noise(ctx, w, h, base, spread, n) {
  ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const v = (Math.random() - 0.5) * spread;
    ctx.fillStyle = `rgba(${v > 0 ? '255,255,255' : '0,0,0'},${Math.abs(v)})`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
}
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let s = seed >>> 0; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9 >>> 0) / 4294967296); }
const cyc = m => ((m % 1440) + 1440) % 1440;
// is minute t inside [s,e] on a 24 h clock (interval may wrap past midnight)
function inWin(t, s, e) { const d = cyc(t - s), len = e - s; return len >= 1440 || d <= len; }
function winOverlap(a, b) { return inWin(a.s, b.s, b.e) || inWin(b.s, a.s, a.e); }
const hhmm = m => { m = cyc(Math.round(m)); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

// Solar position (NOAA-style approximation) → elevation / azimuth in degrees
function sunPosition(date, lat, lon) {
  const d = date.getTime() / 86400000 - 10957.5;               // days since J2000
  const g = (357.529 + 0.98560028 * d) * DEG, q = 280.459 + 0.98564736 * d;
  const Ls = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * DEG;
  const e = (23.439 - 0.00000036 * d) * DEG;
  const ra = Math.atan2(Math.cos(e) * Math.sin(Ls), Math.cos(Ls)), dec = Math.asin(Math.sin(e) * Math.sin(Ls));
  const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
  const ha = ((gmst * 15 + lon) * DEG) - ra, la = lat * DEG;
  const el = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha));
  const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(la) - Math.sin(la) * Math.cos(ha));
  return { el: el / DEG, az: (az / DEG + 360) % 360 };
}

// ════════════════════════════════════════════════════════════════════════════
export function createTerminal3D(container, opts = {}) {
  const theme = opts.theme || 'ana';
  const ACCENT = theme === 'jal' ? 0xC8102E : 0xC9A84C;
  const state = { live: true, simTime: Date.now(), speed: 1, filter: opts.filter || 'all', gateLabels: false,
    weather: null, flowNorth: true, selectedZone: null, dayKey: null, plan: null };

  // ── Renderer / scene / camera ────────────────────────────────────────────
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.6;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);
  const labelRenderer = new CSS2DRenderer();
  labelRenderer.domElement.className = 't3d-labels';
  container.appendChild(labelRenderer.domElement);

  const scene = new THREE.Scene();
  window.__scene = scene;
  scene.fog = new THREE.FogExp2(0xc9d6e3, 0.00045);
  const camera = new THREE.PerspectiveCamera(42, 1, 4, 30000);
  camera.position.set(-330, 980, 1180);
  const controls = new OrbitControls(camera, labelRenderer.domElement);
  controls.target.set(0, 0, 0);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.maxPolarAngle = 74 * DEG; controls.minDistance = 25; controls.maxDistance = 2700;   // no flat horizon views, no zooming out to endless land
  controls.screenSpacePanning = false;

  // sky (one instance drawn, one used to light reflections)
  const sky = new Sky(); sky.scale.setScalar(20000); scene.add(sky);
  const envSky = new Sky(); envSky.scale.setScalar(20000);
  const envScene = new THREE.Scene(); envScene.add(envSky);
  const pmrem = new THREE.PMREMGenerator(renderer);
  let envRT = null, lastEnvKey = '';

  const hemi = new THREE.HemisphereLight(0xdfeaff, 0x5c6b4a, 0.55); scene.add(hemi);
  const flood = new THREE.AmbientLight(0xffc98a, 0); scene.add(flood);   // apron floodlights after dark
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -980, right: 980, top: 760, bottom: -760, near: 10, far: 5000 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.6;
  scene.add(sun); scene.add(sun.target);

  // ── Materials / textures ─────────────────────────────────────────────────
  const tex = {
    grass: canvasTex(256, 256, (c, w, h) => { noise(c, w, h, '#5f7a43', 0.18, 9000); }, true),
    asphalt: canvasTex(256, 256, (c, w, h) => {
      noise(c, w, h, '#5d6166', 0.12, 12000);
      c.strokeStyle = 'rgba(0,0,0,0.18)'; c.lineWidth = 1;
      for (let i = 0; i <= w; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); }
    }, true),
    runway: canvasTex(128, 1024, (c, w, h) => {
      noise(c, w, h, '#3a3d42', 0.1, 9000);
      c.fillStyle = '#e9ecef'; c.fillRect(4, 0, 3, h); c.fillRect(w - 7, 0, 3, h);
      for (let y = 0; y < h; y += 128) c.fillRect(w / 2 - 2, y + 20, 4, 64);   // centreline dashes
      c.fillStyle = 'rgba(20,20,20,0.35)'; c.fillRect(w / 2 - 18, 0, 36, h);   // rubber
    }, true),
    taxiway: canvasTex(128, 128, (c, w, h) => {       // concrete slabs with expansion joints
      noise(c, w, h, '#a3a6a7', 0.10, 4000);
      c.strokeStyle = 'rgba(60,62,66,0.45)'; c.lineWidth = 1.2;
      for (let i = 0; i <= w; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); }
      c.fillStyle = 'rgba(0,0,0,0.06)'; for (let k = 0; k < 6; k++) c.fillRect(Math.random() * w, Math.random() * h, 12, 3);   // tyre marks
    }, true),
    // Kansai-style roof: brushed stainless panels with standing seams + a glazed ridge
    roof: canvasTex(512, 256, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#c7ccd3'); g.addColorStop(0.5, '#dfe3e8'); g.addColorStop(1, '#b9bfc7');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(70,80,95,0.35)'; c.lineWidth = 1;
      for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.strokeStyle = 'rgba(70,80,95,0.18)';
      for (let x = 0; x < w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
      c.fillStyle = '#7f9bb5'; c.fillRect(0, h * 0.36, w, h * 0.08);                       // ridge glazing
      c.fillStyle = 'rgba(255,255,255,0.5)'; for (let x = 0; x < w; x += 16) c.fillRect(x, h * 0.36, 1, h * 0.08);
    }, true),
    roofEm: canvasTex(64, 64, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd9a0'; c.fillRect(0, h * 0.36, w, h * 0.08); }, true),
    glass: canvasTex(256, 256, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#a9c4d6'); g.addColorStop(0.55, '#5f8197'); g.addColorStop(1, '#2d4253');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(225,232,240,0.9)';
      for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 3, h);                                // mullions
      c.fillRect(0, h * 0.42, w, 3); c.fillRect(0, h * 0.82, w, 4); c.fillRect(0, h - 6, w, 6);  // transoms + base
    }, true),
    glassEm: canvasTex(128, 128, (c, w, h) => {
      c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7a5a30'); g.addColorStop(1, '#ffcf8a');
      c.fillStyle = g; for (let x = 0; x < w; x += 16) c.fillRect(x + 2, 0, 12, h * 0.95);
    }, true),
  };
  const mats = {
    grass: new THREE.MeshStandardMaterial({ map: tex.grass, roughness: 1 }),
    apron: new THREE.MeshStandardMaterial({ map: tex.asphalt, roughness: 0.92, color: 0xd6d8da }),
    runway: new THREE.MeshStandardMaterial({ map: tex.runway, roughness: 0.85 }),
    taxiway: new THREE.MeshStandardMaterial({ map: tex.taxiway, roughness: 0.9, side: THREE.DoubleSide }),
    marking: new THREE.MeshBasicMaterial({ color: 0xe8c33a }),
    white: new THREE.MeshBasicMaterial({ color: 0xf2f2f2 }),
    bridge: new THREE.MeshStandardMaterial({ color: 0xd9dde3, metalness: 0.4, roughness: 0.45 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0xb8b6b0, roughness: 0.9 }),
    road: new THREE.MeshStandardMaterial({ color: 0x45484d, roughness: 0.95 }),
    guideway: new THREE.MeshStandardMaterial({ color: 0xe6e8eb, roughness: 0.6 }),
    train: new THREE.MeshStandardMaterial({ color: 0xf5f7fa, metalness: 0.3, roughness: 0.3, emissive: 0x000000 }),
    acWhite: new THREE.MeshStandardMaterial({ color: 0xf7f8fa, metalness: 0.15, roughness: 0.35 }),
    acGrey: new THREE.MeshStandardMaterial({ color: 0xc9ced5, metalness: 0.45, roughness: 0.42 }),
    acDark: new THREE.MeshStandardMaterial({ color: 0x1c222a, metalness: 0.3, roughness: 0.35 }),
    acLights: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
    acGear: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.4, roughness: 0.55 }),
  };
  const roofMatBase = new THREE.MeshStandardMaterial({ map: tex.roof, metalness: 0.75, roughness: 0.32, side: THREE.DoubleSide,
    emissiveMap: tex.roofEm, emissive: 0x000000 });
  const glassMatBase = new THREE.MeshStandardMaterial({ map: tex.glass, metalness: 0.85, roughness: 0.06, side: THREE.DoubleSide,
    emissiveMap: tex.glassEm, emissive: 0x000000, envMapIntensity: 1.4 });
  const zoneMats = {};   // per-zone clones so a terminal can be highlighted
  const zoneMat = (zone, kind) => {
    const k = zone + '|' + kind;
    if (!zoneMats[k]) zoneMats[k] = (kind === 'roof' ? roofMatBase : glassMatBase).clone();
    return zoneMats[k];
  };

  // ── Ground ───────────────────────────────────────────────────────────────
  const world = new THREE.Group(); scene.add(world);
  const flat = (w, h, mat, x, z, y, rotY = 0, repeat) => {
    const g = new THREE.PlaneGeometry(w, h); g.rotateX(-Math.PI / 2);
    if (repeat) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * repeat[0], uv.getY(i) * repeat[1]); }
    const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.rotation.y = rotY; m.receiveShadow = true; world.add(m); return m;
  };
  // The airport site: mown grass inside a perimeter road and fence, framed by a belt of trees.
  // Outside it the land darkens and fades into haze, so the view stays on the airport.
  const SITE = { x1: -1490, x2: 1500, z1: -880, z2: 725 };   // west edge pushed out for the landside loop beside T6            // world units, ~90 beyond the outermost runway/apron
  const SW = SITE.x2 - SITE.x1, SH = SITE.z2 - SITE.z1, SCX = (SITE.x1 + SITE.x2) / 2, SCZ = (SITE.z1 + SITE.z2) / 2;
  flat(SW, SH, mats.grass, SCX, SCZ, -0.6, 0, [SW / 50, SH / 50]);
  {
    // land outside the fence: darker, patchy (fields and woods), fading with distance
    const R = 7000, seg = 120, g = new THREE.PlaneGeometry(R * 2, R * 2, seg, seg); g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position, col = new Float32Array(pos.count * 3), rnd = rng(77);
    const near = new THREE.Color(0x56703d), far = new THREE.Color(0x1c2620), field = new THREE.Color(0x6a7440), c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const dx = Math.max(SITE.x1 - x, 0, x - SITE.x2), dz = Math.max(SITE.z1 - z, 0, z - SITE.z2), d = Math.hypot(dx, dz);
      c.copy(near).lerp(field, rnd() * 0.35).lerp(far, THREE.MathUtils.smoothstep(d, 150, 1800));
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const land = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
    land.position.set(SCX, -1.2, SCZ); land.receiveShadow = true; world.add(land);
  }
  {
    // perimeter road just inside the fence, and the fence line itself
    const inset = 10, roadMat = new THREE.MeshStandardMaterial({ color: 0x6b6f73, roughness: 0.95 });
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0xaab3bb, roughness: 0.6, metalness: 0.4, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
    const fenceGeos = [];
    [[SW - inset * 2, 5, SCX, SITE.z1 + inset, 0], [SW - inset * 2, 5, SCX, SITE.z2 - inset, 0],
     [5, SH - inset * 2, SITE.x1 + inset, SCZ, 0], [5, SH - inset * 2, SITE.x2 - inset, SCZ, 0]].forEach(([w, h, x, z]) => flat(w, h, roadMat, x, z, -0.45));
    // a tall security fence all the way round (mesh panels on posts, outward-leaning top), open only where the
    // expressway and the rail line come in from the west
    const FH = 2.6, gaps = [[130, 320]];
    const run = (ax, az, bx, bz) => {
      const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
      for (let s0 = 0; s0 < len; s0 += 12) {
        const s1 = Math.min(len, s0 + 12), x0 = ax + ux * s0, z0 = az + uz * s0, x1_ = ax + ux * s1, z1_ = az + uz * s1;
        if (ax === SITE.x1 && bx === SITE.x1 && gaps.some(([g0, g1]) => Math.max(z0, z1_) > g0 && Math.min(z0, z1_) < g1)) continue;
        const g = new THREE.BoxGeometry(Math.abs(x1_ - x0) || 0.12, FH, Math.abs(z1_ - z0) || 0.12); g.translate((x0 + x1_) / 2, FH / 2 - 0.6, (z0 + z1_) / 2); fenceGeos.push(g);
        const p = new THREE.BoxGeometry(0.35, FH + 0.5, 0.35); p.translate(x0, (FH + 0.5) / 2 - 0.6, z0); postGeos.push(p);
      }
    };
    const postGeos = [];
    run(SITE.x1, SITE.z1, SITE.x2, SITE.z1); run(SITE.x1, SITE.z2, SITE.x2, SITE.z2); run(SITE.x1, SITE.z1, SITE.x1, SITE.z2); run(SITE.x2, SITE.z1, SITE.x2, SITE.z2);
    world.add(new THREE.Mesh(mergeGeometries(postGeos), new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.5, metalness: 0.6 })));
    world.add(new THREE.Mesh(mergeGeometries(fenceGeos), fenceMat));
  }
  {
    // tree belt around the fence: dense near the airport, thinning outwards
    // woods grow in clumps: pick clump centres in the belt, scatter trees around each
    const rnd = rng(4242), N = 14000, cone = new THREE.ConeGeometry(1, 1, 7); cone.translate(0, 0.5, 0);
    const clumps = [];
    while (clumps.length < 260) {
      const x = SITE.x1 - 600 + rnd() * (SW + 1200), z = SITE.z1 - 600 + rnd() * (SH + 1200);
      const dx = Math.max(SITE.x1 - x, 0, x - SITE.x2), dz = Math.max(SITE.z1 - z, 0, z - SITE.z2), d = Math.hypot(dx, dz);
      if (d > 30 && d < 600) clumps.push([x, z, 25 + rnd() * 55]);
    }
    const trees = new THREE.InstancedMesh(cone, new THREE.MeshStandardMaterial({ roughness: 1 }), N);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3(), tc = new THREE.Color();
    let n = 0;
    while (n < N) {
      let x, z;
      if (rnd() < 0.8) { const [cx, cz, cr] = clumps[Math.floor(rnd() * clumps.length)], a = rnd() * 6.283, rr = cr * Math.sqrt(rnd()); x = cx + Math.cos(a) * rr; z = cz + Math.sin(a) * rr; }
      else { x = SITE.x1 - 600 + rnd() * (SW + 1200); z = SITE.z1 - 600 + rnd() * (SH + 1200); }
      const dx = Math.max(SITE.x1 - x, 0, x - SITE.x2), dz = Math.max(SITE.z1 - z, 0, z - SITE.z2), d = Math.hypot(dx, dz);
      if (d < 22 || d > 650) continue;                                  // keep a clear strip outside the fence
      if (x < SITE.x1 && z > 130 && z < 320) continue;                  // the expressway + rail corridor
      const h = 5 + rnd() * 6, r = h * (0.3 + rnd() * 0.12);
      m4.compose(p.set(x, -1.2, z), q, sc.set(r, h, r)); trees.setMatrixAt(n, m4);
      trees.setColorAt(n, tc.setHSL(0.26 + rnd() * 0.08, 0.3 + rnd() * 0.2, 0.06 + rnd() * 0.06)); n++;
    }
    trees.castShadow = true; trees.receiveShadow = true; world.add(trees);
  }
  L.APRONS.forEach(a => { const c = W((a.x1 + a.x2) / 2, (a.y1 + a.y2) / 2); flat(a.x2 - a.x1, a.y2 - a.y1, mats.apron, c.x, c.z, 0, 0, [(a.x2 - a.x1) / 40, (a.y2 - a.y1) / 40]); });
  const strip = (p1, p2, width, mat, y, texLen) => {
    const a = W(...p1), b = W(...p2), len = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5);
    const m = flat(width, len, mat, mid.x, mid.z, y, Math.atan2(b.x - a.x, b.z - a.z), [1, len / texLen]);
    return m;
  };
  const rwGroup = new THREE.Group(); world.add(rwGroup);
  L.RUNWAYS.forEach(r => {
    const m = strip([r.x1, r.y1], [r.x2, r.y2], 15, mats.runway, 0.16, 60);
    if (r.proposed) { m.material = mats.runway.clone(); m.material.transparent = true; m.material.opacity = 0.55; }
    // threshold piano keys + designators at both ends
    const [d2, d1] = r.id.split('/');
    [[r.x1, r.y1, r.x2, r.y2, d1], [r.x2, r.y2, r.x1, r.y1, d2]].forEach(([x, y, ox, oy, des]) => {
      const t = canvasTex(256, 256, (c, w, h) => {
        c.fillStyle = '#f1f3f5';
        for (let i = 0; i < 8; i++) c.fillRect(14 + i * 30 + (i > 3 ? 8 : 0), 4, 16, 110);
        c.font = 'bold 92px Inter, Arial'; c.textAlign = 'center'; c.fillText(des, w / 2, 230);
      });
      const dir = new THREE.Vector2(ox - x, oy - y).normalize();
      const p = W(x + dir.x * 14, y + dir.y * 14);
      const mm = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: r.proposed ? 0.5 : 0.95 });
      flat(15, 15, mm, p.x, p.z, 0.22, Math.atan2(-dir.x, -dir.y));
    });
  });

  // ── Airfield markings ───────────────────────────────────────────────────
  // Concrete taxiways with asphalt shoulders and double edge lines, filleted (curved) corners at
  // every junction with curved centrelines, runway holding positions (2 solid + 2 dashed lines and a
  // red runway sign), curved stand lead-in lines, stop bars, and painted stand numbers.
  const MARK = { yellow: new THREE.MeshBasicMaterial({ color: 0xe8c33a, side: THREE.DoubleSide }),
    black: new THREE.MeshBasicMaterial({ color: 0x1a1a1a, side: THREE.DoubleSide }),
    white: new THREE.MeshBasicMaterial({ color: 0xf2f2f2, side: THREE.DoubleSide }),
    shoulder: new THREE.MeshStandardMaterial({ color: 0x4a4d52, roughness: 0.95, side: THREE.DoubleSide }),
    concrete: new THREE.MeshStandardMaterial({ color: 0xa3a6a7, roughness: 0.9 }) };
  const TW = 5.5, FILLET = 14, CL_R = 16;           // taxiway half-width (44 m, room for the enlarged aircraft), fillet radius, centreline turn radius
  // flat geometry helpers (plan coordinates in, world geometry out)
  const flatGeo = (tris, y) => {                      // tris: [[x,y],[x,y],[x,y], ...]
    const pos = []; tris.forEach(([x, z]) => { const v = W(x, z); pos.push(v.x, y, v.z); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); return g;
  };
  const ribbon = (pts, width, y) => {                 // polyline → strip of quads
    const tris = [], hw = width / 2;
    const off = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1;
      return [-ty / l * hw, tx / l * hw];
    });
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], o = off[i], u = off[i + 1];
      const A = [p[0] + o[0], p[1] + o[1]], B = [p[0] - o[0], p[1] - o[1]], C = [q[0] + u[0], q[1] + u[1]], D = [q[0] - u[0], q[1] - u[1]];
      tris.push(A, B, C, B, D, C);
    }
    return flatGeo(tris, y);
  };
  const arcPts = (cx, cy, r, a0, a1, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * DEG; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  const seg = ([a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy); return { a, b, dx: dx / len, dy: dy / len, len }; };
  const TWS = L.TAXIWAYS.map(seg), LANES = (L.TAXILANES || []).map(seg);
  const RWS = L.RUNWAYS.filter(r => !r.proposed).map(r => ({ ...seg([[r.x1, r.y1], [r.x2, r.y2]]), id: r.id }));
  // intersection of two (roughly perpendicular) segments → { x, y, ta, tb } (distances along each)
  const cross = (A, B) => {
    if (Math.abs(A.dx * B.dx + A.dy * B.dy) > 0.2) return null;
    const den = A.dx * B.dy - A.dy * B.dx; if (Math.abs(den) < 1e-6) return null;
    const ex = B.a[0] - A.a[0], ey = B.a[1] - A.a[1], ta = (ex * B.dy - ey * B.dx) / den, tb = (ex * A.dy - ey * A.dx) / den;
    if (ta < -0.5 || ta > A.len + 0.5 || tb < -0.5 || tb > B.len + 0.5) return null;
    return { x: A.a[0] + A.dx * ta, y: A.a[1] + A.dy * ta, ta, tb };
  };
  (function taxiways() {
    const conc = [], shoulder = [], yellow = [], black = [], gaps = TWS.map(() => []);
    TWS.forEach(T => {
      const m = [[T.a[0], T.a[1]], [T.b[0], T.b[1]]];
      conc.push(ribbon(m, TW * 2, 0.08)); shoulder.push(ribbon(m, TW * 2 + 5, 0.05));
      black.push(ribbon(m, 0.7, 0.125)); yellow.push(ribbon(m, 0.32, 0.13));      // centreline with black contrast border
    });
    // junctions: fillets + curved centrelines in every quadrant both taxiways continue into
    for (let i = 0; i < TWS.length; i++) for (let j = i + 1; j < TWS.length; j++) {
      const A = TWS[i], B = TWS[j], X = cross(A, B); if (!X) continue;
      gaps[i].push(X.ta); gaps[j].push(X.tb);
      [-1, 1].forEach(sa => [-1, 1].forEach(sb => {
        const roomA = sa > 0 ? A.len - X.ta : X.ta, roomB = sb > 0 ? B.len - X.tb : X.tb;
        if (roomA < FILLET + TW + 1 || roomB < FILLET + TW + 1) return;
        const P = (a, b) => [X.x + A.dx * sa * a + B.dx * sb * b, X.y + A.dy * sa * a + B.dy * sb * b];
        const fan = [P(TW, TW), P(TW + FILLET, TW)];
        for (let k = 1; k <= 10; k++) { const t = (-90 - 90 * k / 10) * DEG; fan.push(P(TW + FILLET + FILLET * Math.cos(t), TW + FILLET + FILLET * Math.sin(t))); }
        const tris = []; for (let k = 1; k < fan.length - 1; k++) tris.push(fan[0], fan[k], fan[k + 1]);
        conc.push(flatGeo(tris, 0.08));
        const arc = []; for (let k = 0; k <= 12; k++) { const t = (-90 - 90 * k / 12) * DEG; arc.push(P(CL_R + CL_R * Math.cos(t), CL_R + CL_R * Math.sin(t))); }
        black.push(ribbon(arc, 0.7, 0.125)); yellow.push(ribbon(arc, 0.32, 0.13));
      }));
    }
    // runway crossings also break the edge lines; holding positions on both sides of each runway
    const holds = [];
    TWS.forEach((T, i) => RWS.forEach(R => {
      const X = cross(T, R); if (!X) return;
      gaps[i].push(X.ta);
      [-1, 1].forEach(s => {
        const room = s > 0 ? T.len - X.ta : X.ta; if (room < 32) return;
        holds.push({ T, X, s, rw: R.id });
      });
    }));
    // double edge lines between junctions
    TWS.forEach((T, i) => {
      const cuts = [...gaps[i]].sort((a, b) => a - b), clear = TW + FILLET + 1;
      let t0 = 0; [...cuts, T.len + clear].forEach(c => {
        const t1 = Math.min(T.len, c - clear);
        if (t1 - t0 > 2) [-1, 1].forEach(side => [TW - 0.25, TW - 0.75].forEach(o => {
          const nx = -T.dy * side * o, ny = T.dx * side * o;
          yellow.push(ribbon([[T.a[0] + T.dx * t0 + nx, T.a[1] + T.dy * t0 + ny], [T.a[0] + T.dx * t1 + nx, T.a[1] + T.dy * t1 + ny]], 0.18, 0.13));
        }));
        t0 = Math.max(t0, c + clear);
      });
    });
    // holding position markings (runway side dashed, taxiway side solid) + red runway signs
    const signMats = {};
    holds.forEach(({ T, X, s, rw }) => {
      const nx = -T.dy, ny = T.dx, at = d => [X.x + T.dx * s * d, X.y + T.dy * s * d];
      [24.0, 24.7].forEach(d => { for (let w = -TW + 0.2; w < TW - 0.3; w += 1.5) { const c = at(d); yellow.push(ribbon([[c[0] + nx * w, c[1] + ny * w], [c[0] + nx * (w + 0.9), c[1] + ny * (w + 0.9)]], 0.28, 0.135)); } });
      [25.5, 26.2].forEach(d => { const c = at(d); yellow.push(ribbon([[c[0] - nx * TW, c[1] - ny * TW], [c[0] + nx * TW, c[1] + ny * TW]], 0.28, 0.135)); });
      if (!signMats[rw]) {
        const t = canvasTex(256, 96, (c, w, h) => { c.fillStyle = '#c8102e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#fff'; c.font = 'bold 54px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(rw.replace('/', '-'), w / 2, h / 2 + 2); });
        signMats[rw] = [MARK.black, MARK.black, MARK.black, MARK.black, new THREE.MeshBasicMaterial({ map: t }), new THREE.MeshBasicMaterial({ map: t })];
      }
      const c = at(27), side = TW + 3.5, q = W(c[0] + nx * side, c[1] + ny * side);
      const sign = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.5, 0.25), signMats[rw]);
      sign.position.set(q.x, 1.6, q.z); sign.rotation.y = Math.atan2(T.dx * s, T.dy * s); world.add(sign);
    });
    world.add(new THREE.Mesh(mergeGeometries(shoulder), MARK.shoulder));
    const cm = new THREE.Mesh(mergeGeometries(conc), mats.taxiway); cm.receiveShadow = true; world.add(cm);
    // planar UVs so the concrete texture tiles evenly over straights and fillets
    const pa = cm.geometry.attributes.position, uv = new Float32Array(pa.count * 2);
    for (let k = 0; k < pa.count; k++) { uv[k * 2] = pa.getX(k) / 24; uv[k * 2 + 1] = pa.getZ(k) / 24; }
    cm.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    world.add(new THREE.Mesh(mergeGeometries(black), MARK.black), new THREE.Mesh(mergeGeometries(yellow), MARK.yellow));
  })();

  // apron taxilanes (painted on the apron): centreline + curved joins where lanes meet
  (function lanes() {
    const yellow = [];
    LANES.forEach(Ln => yellow.push(ribbon([Ln.a, Ln.b], 0.4, 0.12)));
    const all = [...LANES, ...TWS];
    for (let i = 0; i < LANES.length; i++) for (let j = 0; j < all.length; j++) {
      if (j < LANES.length && j <= i) continue;
      const A = LANES[i], B = all[j], X = cross(A, B); if (!X) continue;
      [-1, 1].forEach(sa => [-1, 1].forEach(sb => {
        const roomA = sa > 0 ? A.len - X.ta : X.ta, roomB = sb > 0 ? B.len - X.tb : X.tb, R = 10;
        if (roomA < R || roomB < R) return;
        const P = (a, b) => [X.x + A.dx * sa * a + B.dx * sb * b, X.y + A.dy * sa * a + B.dy * sb * b], arc = [];
        for (let k = 0; k <= 10; k++) { const t = (-90 - 90 * k / 10) * DEG; arc.push(P(R + R * Math.cos(t), R + R * Math.sin(t))); }
        yellow.push(ribbon(arc, 0.4, 0.12));
      }));
    }
    world.add(new THREE.Mesh(mergeGeometries(yellow), MARK.yellow));
  })();

  // stands: curved lead-in line from the nearest lane, stop bar, and the painted stand number
  (function stands() {
    const yellow = [], white = [];
    const STANDS = [...L.GATES, ...L.REMOTE];
    const lanesForLead = [...LANES, ...TWS];
    STANDS.forEach(g => {
      const P = [g.x, g.y], n = [g.nx, g.ny];
      let best = null;
      lanesForLead.forEach(Ln => {
        if (Math.abs(Ln.dx * n[0] + Ln.dy * n[1]) > 0.2) return;
        // solve P + n·dd = Ln.a + Ldir·t
        const cr = (ax, ay, bx, by) => ax * by - ay * bx, den = cr(n[0], n[1], Ln.dx, Ln.dy); if (Math.abs(den) < 1e-6) return;
        const ex = Ln.a[0] - P[0], ey = Ln.a[1] - P[1], dd = cr(ex, ey, Ln.dx, Ln.dy) / den, t = cr(ex, ey, n[0], n[1]) / den;
        if (dd < 30 || dd > 85 || t < 0 || t > Ln.len) return;
        if (!best || dd < best.d) best = { d: dd, t, Ln };
      });
      const along = k => [P[0] + n[0] * k, P[1] + n[1] * k];
      if (best) {
        const R = Math.max(4, Math.min(12, best.d - 27)), Ln = best.Ln, H = [Ln.a[0] + Ln.dx * best.t, Ln.a[1] + Ln.dy * best.t];
        yellow.push(ribbon([along(1), along(best.d - R)], 0.35, 0.12));
        [-1, 1].forEach(sd => {
          const room = sd > 0 ? Ln.len - best.t : best.t; if (room < R) return;
          const tx = Ln.dx * sd, ty = Ln.dy * sd, Q = along(best.d - R), C = [Q[0] + tx * R, Q[1] + ty * R], arc = [];
          for (let k = 0; k <= 10; k++) { const f = (Math.PI / 2) * k / 10; arc.push([C[0] - tx * R * Math.cos(f) + n[0] * R * Math.sin(f), C[1] - ty * R * Math.cos(f) + n[1] * R * Math.sin(f)]); }
          yellow.push(ribbon(arc, 0.35, 0.12));
        });
      } else yellow.push(ribbon([along(1), along(32)], 0.35, 0.12));
      // stop bar (nose-wheel position) with a short perpendicular tick
      const sb = along(3.2), px = -n[1], py = n[0];
      yellow.push(ribbon([[sb[0] - px * 1.6, sb[1] - py * 1.6], [sb[0] + px * 1.6, sb[1] + py * 1.6]], 0.4, 0.125));
      // safety line around the stand (white, where the aircraft wings sweep) for contact gates
      if (!g.remote) [-1, 1].forEach(sd => { const o = 10.5 * sd; white.push(ribbon([[P[0] + px * o + n[0] * 2, P[1] + py * o + n[1] * 2], [P[0] + px * o + n[0] * 8, P[1] + py * o + n[1] * 8]], 0.2, 0.12)); });
    });
    world.add(new THREE.Mesh(mergeGeometries(yellow), MARK.yellow), new THREE.Mesh(mergeGeometries(white), MARK.white));
    // painted stand numbers: yellow on black, upright for the pilot taxiing in toward the building
    const COLS = 16, CW = 128, CH = 64, rows = Math.ceil(STANDS.length / COLS);
    const atlas = canvasTex(COLS * CW, rows * CH, (c) => {
      c.textAlign = 'center'; c.textBaseline = 'middle';
      STANDS.forEach((g, i) => {
        const x = (i % COLS) * CW, y = Math.floor(i / COLS) * CH;
        c.fillStyle = '#141414'; c.fillRect(x + 4, y + 6, CW - 8, CH - 12);
        c.fillStyle = '#f2c230'; c.font = `bold ${String(g.num).length > 3 ? 40 : 46}px Inter, Arial`; c.fillText(String(g.num), x + CW / 2, y + CH / 2 + 2);
      });
    });
    const pos = [], uv = [], idx = [];
    STANDS.forEach((g, i) => {
      const dist = g.remote ? 28 : 29, c = W(g.x + g.nx * dist, g.y + g.ny * dist);
      const f = new THREE.Vector3(-g.nx, 0, -g.ny), r = new THREE.Vector3(g.ny, 0, -g.nx), hw = 2.6, hh = 1.3, y = 0.14;
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      const base = pos.length / 3, u0 = (i % COLS) / COLS, v0 = 1 - (Math.floor(i / COLS) + 1) / rows, du = 1 / COLS, dv = 1 / rows;
      corners.forEach(([a, b]) => {
        pos.push(c.x + r.x * hw * a + f.x * hh * b, y, c.z + r.z * hw * a + f.z * hh * b);
        uv.push(u0 + du * (a + 1) / 2, v0 + dv * (b + 1) / 2);
      });
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    });
    const ng = new THREE.BufferGeometry();
    ng.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ng.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ng.setIndex(idx);
    atlas.anisotropy = 8;
    world.add(new THREE.Mesh(ng, new THREE.MeshBasicMaterial({ map: atlas, side: THREE.DoubleSide, transparent: true })));
  })();

  // ── Buildings ────────────────────────────────────────────────────────────
  const buildingGroup = new THREE.Group(); world.add(buildingGroup);
  const zoneMeshes = {};
  const addZoneMesh = (zone, mesh) => { mesh.userData.zone = zone; mesh.castShadow = true; mesh.receiveShadow = true; buildingGroup.add(mesh); (zoneMeshes[zone] = zoneMeshes[zone] || []).push(mesh); };

  function densify(pts, step) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / step));
      for (let k = 0; k < n; k++) out.push([x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n]);
    }
    out.push(pts[pts.length - 1]); return out;
  }
  // Ribbon terminal: glass walls both sides, curved asymmetric wing roof with eaves, glass end caps
  function buildRibbon(b) {
    const P = densify(b.pts, 6), N = P.length, CS = 14, eave = b.pier ? 0.8 : 1.6;
    const len = []; let acc = 0; P.forEach((p, i) => { if (i) acc += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); len.push(acc); });
    const total = acc, straight = b.pts.length === 2;
    const frames = P.map((p, i) => {
      const a = P[Math.max(0, i - 1)], c = P[Math.min(N - 1, i + 1)];
      const tx = c[0] - a[0], ty = c[1] - a[1], tl = Math.hypot(tx, ty) || 1;
      return { x: p[0], y: p[1], nx: -ty / tl, ny: tx / tl };
    });
    const hw = b.w / 2, H = b.h;
    const roofY = (u, s) => {               // u: -eave..w+eave across, s: 0..total along
      const taper = straight && !b.pier && !b.noTaper ? 0.72 + 0.28 * Math.sin(Math.PI * s / total) : 1;
      const k = u / b.w;
      if (k < 0 || k > 1) return H - 0.25;
      return H + b.crest * taper * Math.pow(Math.sin(Math.PI * k), 0.62) * (1.12 - 0.24 * k);
    };
    // roof
    const rp = [], ruv = [], ri = [];
    for (let i = 0; i < N; i++) {
      const f = frames[i];
      for (let j = 0; j <= CS; j++) {
        const u = -eave + (b.w + 2 * eave) * j / CS, off = u - hw;
        const v = W(f.x + f.nx * off, f.y + f.ny * off);
        rp.push(v.x, roofY(u, len[i]), v.z); ruv.push(len[i] / 24, (u + eave) / (b.w + 2 * eave));
      }
    }
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < CS; j++) {
      const a = i * (CS + 1) + j, c = a + CS + 1; ri.push(a, c, a + 1, a + 1, c, c + 1);
    }
    const rg = new THREE.BufferGeometry();
    rg.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(ruv, 2));
    rg.setIndex(ri); rg.computeVertexNormals();
    addZoneMesh(b.zone, new THREE.Mesh(rg, zoneMat(b.zone, 'roof')));
    // glass walls (slightly inset under the eaves, leaning in at the top)
    const gp = [], guv = [], gi = []; let base = 0;
    [-1, 1].forEach(side => {
      for (let i = 0; i < N; i++) {
        const f = frames[i];
        const lo = W(f.x + f.nx * side * hw, f.y + f.ny * side * hw), hi = W(f.x + f.nx * side * (hw - 0.4), f.y + f.ny * side * (hw - 0.4));
        gp.push(lo.x, 0, lo.z, hi.x, H, hi.z); guv.push(len[i] / 10, 0, len[i] / 10, 1);
      }
      for (let i = 0; i < N - 1; i++) { const a = base + i * 2; gi.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      base += N * 2;
    });
    // end caps
    [0, N - 1].forEach(i => {
      const f = frames[i], start = gp.length / 3;
      for (let j = 0; j <= 8; j++) {
        const u = b.w * j / 8, off = u - hw, v = W(f.x + f.nx * off, f.y + f.ny * off);
        gp.push(v.x, 0, v.z, v.x, roofY(u, len[i]) - 0.05, v.z); guv.push(u / 10, 0, u / 10, 1);
      }
      for (let j = 0; j < 8; j++) { const a = start + j * 2; gi.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    });
    const gg = new THREE.BufferGeometry();
    gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(guv, 2));
    gg.setIndex(gi); gg.computeVertexNormals();
    addZoneMesh(b.zone, new THREE.Mesh(gg, zoneMat(b.zone, 'glass')));
  }
  // T6: semicircular glass hall with a domed lens roof and a landside curb canopy
  function buildHalfDisc(b) {
    const RS = 14, AS = 48, R = b.r, H = b.h, eave = 2.5;
    const rp = [], ruv = [], ri = [];
    for (let j = 0; j <= RS; j++) {
      const rr = (R + eave) * j / RS;
      for (let k = 0; k <= AS; k++) {
        const a = (-90 + 180 * k / AS) * DEG, v = W(b.cx + rr * Math.cos(a), b.cy + rr * Math.sin(a));
        const y = rr > R ? H - 0.3 : H + b.crest * Math.pow(1 - Math.pow(rr / R, 2), 0.55);
        rp.push(v.x, y, v.z); ruv.push(k / AS * 18, rr / (R + eave));
      }
    }
    for (let j = 0; j < RS; j++) for (let k = 0; k < AS; k++) { const a = j * (AS + 1) + k, c = a + AS + 1; ri.push(a, a + 1, c, a + 1, c + 1, c); }
    const rg = new THREE.BufferGeometry();
    rg.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(ruv, 2));
    rg.setIndex(ri); rg.computeVertexNormals();
    addZoneMesh(b.zone, new THREE.Mesh(rg, zoneMat(b.zone, 'roof')));
    const gp = [], guv = [], gi = [];
    for (let k = 0; k <= AS * 2; k++) {                          // curved airside façade
      const a = (-90 + 180 * k / (AS * 2)) * DEG, v = W(b.cx + R * Math.cos(a), b.cy + R * Math.sin(a)), s = R * Math.PI * k / (AS * 2);
      gp.push(v.x, 0, v.z, v.x, H, v.z); guv.push(s / 10, 0, s / 10, 1);
    }
    for (let k = 0; k < AS * 2; k++) { const a = k * 2; gi.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const start = gp.length / 3;
    for (let j = 0; j <= 40; j++) {                              // flat landside façade (west)
      const t = -R + 2 * R * j / 40, v = W(b.cx, b.cy + t), rr = Math.abs(t);
      gp.push(v.x, 0, v.z, v.x, H + b.crest * Math.pow(1 - Math.pow(rr / R, 2), 0.55) - 0.05, v.z); guv.push((t + R) / 10, 0, (t + R) / 10, 1);
    }
    for (let j = 0; j < 40; j++) { const a = start + j * 2; gi.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const gg = new THREE.BufferGeometry();
    gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(guv, 2));
    gg.setIndex(gi); gg.computeVertexNormals();
    addZoneMesh(b.zone, new THREE.Mesh(gg, zoneMat(b.zone, 'glass')));
    // (T6's kerb canopy is part of the landside build: departures deck + canopy)
  }
  // Cargo terminal: a long flat-roofed shed with truck docks along the back, a roof sign, and
  // loading positions along the airside (south) face
  const signTex = (text, w = 2048, h = 256, bg = '#f4f5f6', fg = '#0f2747') => canvasTex(w, h, c => {
    c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `900 ${Math.round(h * 0.62)}px Inter, Arial`; c.fillText(text, w / 2, h / 2 + 4);
  });
  function buildBox(b) {
    const w = b.x2 - b.x1, d = b.y2 - b.y1, c = W((b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, b.h, d), new THREE.MeshStandardMaterial({ color: 0xc9ced3, roughness: 0.7, metalness: 0.2 }));
    body.position.set(c.x, b.h / 2, c.z); addZoneMesh(b.zone, body);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 2, 0.5, d + 2), zoneMat(b.zone, 'roof')); roof.position.set(c.x, b.h + 0.25, c.z); addZoneMesh(b.zone, roof);
    // glazed band along the airside face and a row of loading doors
    const band = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 1.2, 0.3), zoneMat(b.zone, 'glass')); band.position.set(c.x, b.h - 1.2, c.z + d / 2 + 0.1); addZoneMesh(b.zone, band);
    const doors = [], docks = [];
    for (let x = b.x1 + 8; x < b.x2 - 4; x += 9) {
      const g = new THREE.BoxGeometry(5, 3.2, 0.3), q = W(x, b.y2); g.translate(q.x, 1.6, q.z + 0.12); doors.push(g);
      const k = new THREE.BoxGeometry(3, 2.4, 1.6), r = W(x, b.y1); k.translate(r.x, 1.2, r.z - 0.8); docks.push(k);
    }
    world.add(new THREE.Mesh(mergeGeometries(doors), new THREE.MeshStandardMaterial({ color: 0x5b6470, roughness: 0.6, metalness: 0.4 })));
    world.add(new THREE.Mesh(mergeGeometries(docks), new THREE.MeshStandardMaterial({ color: 0x8a939c, roughness: 0.8 })));
    if (b.sign) {
      const fs = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.32, 1.6), new THREE.MeshBasicMaterial({ map: signTex(b.sign, 2048, 160, '#0f2747', '#ffffff') }));
      fs.position.set(c.x, b.h - 3, c.z + d / 2 + 0.3); world.add(fs);
    }
  }
  // Maintenance hangar: an arched roof over a long rectangular plan, doors along the airside (south)
  // face, the airline's logo on the roof and above the doors
  const logoTex = airline => {
    const t = canvasTex(1024, 512, c => {
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, 1024, 512);
      if (airline === 'JAL') {
        c.fillStyle = '#C8102E'; c.beginPath(); c.arc(250, 256, 180, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(250, 256, 150, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#C8102E'; c.beginPath(); c.moveTo(130, 300); c.quadraticCurveTo(250, 120, 380, 190); c.quadraticCurveTo(260, 200, 170, 330); c.closePath(); c.fill();
        c.font = '900 230px Inter, Arial'; c.textBaseline = 'middle'; c.fillText('JAL', 470, 268);
      }
    });
    if (airline === 'ANA') {
      const img = new Image(); img.onload = () => {
        const cv = t.image, c = cv.getContext('2d'); c.fillStyle = '#ffffff'; c.fillRect(0, 0, cv.width, cv.height);
        const sx = img.width * 0.1, sy = img.height * 0.18, sw = img.width * 0.83, sh = img.height * 0.4;   // the ANA wordmark + tail block
        const k = Math.min(cv.width * 0.92 / sw, cv.height * 0.9 / sh); c.drawImage(img, sx, sy, sw, sh, (cv.width - sw * k) / 2, (cv.height - sh * k) / 2, sw * k, sh * k);
        t.needsUpdate = true;
      };
      img.src = 'assets/ana-logo.png';
    }
    return t;
  };
  function buildHangar(b) {
    const w = b.x2 - b.x1, d = b.y2 - b.y1, c = W((b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2), wallH = b.h * 0.55, rise = b.h - wallH;
    const walls = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, d), new THREE.MeshStandardMaterial({ color: 0xe3e6e9, roughness: 0.6, metalness: 0.25 }));
    walls.position.set(c.x, wallH / 2, c.z); addZoneMesh(b.zone, walls);
    // arched roof: half-cylinder along the long axis, flattened to the roof rise
    const arch = new THREE.CylinderGeometry(d / 2, d / 2, w, 32, 1, true, -Math.PI / 2, Math.PI);
    arch.rotateZ(Math.PI / 2); arch.scale(1, rise / (d / 2), 1);
    const roof = new THREE.Mesh(arch, zoneMat(b.zone, 'roof')); roof.position.set(c.x, wallH, c.z); addZoneMesh(b.zone, roof);
    [-1, 1].forEach(sd => {                        // arched gable ends
      const sh = new THREE.Shape(); sh.moveTo(-d / 2, 0); sh.absellipse(0, 0, d / 2, rise, Math.PI, 0, true); sh.lineTo(-d / 2, 0);
      const g = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24), walls.material); g.rotation.y = Math.PI / 2; g.position.set(c.x + sd * w / 2, wallH, c.z); addZoneMesh(b.zone, g);
    });
    // door bays along the south face (dark panels with frames)
    const bays = Math.max(3, Math.round(w / 48)), bw = w / bays, doors = [];
    for (let i = 0; i < bays; i++) { const g = new THREE.BoxGeometry(bw - 2.5, wallH - 1, 0.4), q = W(b.x1 + bw * (i + 0.5), b.y2); g.translate(q.x, (wallH - 1) / 2, q.z + 0.2); doors.push(g); }
    world.add(new THREE.Mesh(mergeGeometries(doors), new THREE.MeshStandardMaterial({ color: 0x1f242b, roughness: 0.9 })));   // doors open: dark interior
    const lt = logoTex(b.airline);
    const roofLogo = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.42, d * 0.62), new THREE.MeshBasicMaterial({ map: lt }));
    roofLogo.rotation.x = -Math.PI / 2; roofLogo.position.set(c.x, b.h + 0.35, c.z); world.add(roofLogo);
  }
  // Sky bridge (T3 ↔ satellite): an enclosed glass walkway on a shallow arch, high enough for widebodies to taxi
  // underneath (like Hong Kong's), white steel arch below the deck, glass lift / stair cores at both ends
  function buildSkyBridge(b) {
    const A = W(...b.a), B = W(...b.b), len = A.distanceTo(B), ang = Math.atan2(B.x - A.x, B.z - A.z), K = 24;
    const hAt = t => b.h + 1.3 * Math.sin(Math.PI * t), pt = t => A.clone().lerp(B, t);
    const deck = [], steel = [];
    for (let i = 0; i < K; i++) {
      const t0 = i / K, t1 = (i + 1) / K, p0 = pt(t0), p1 = pt(t1), y0 = hAt(t0), y1 = hAt(t1);
      const seg = Math.hypot(len / K, y1 - y0), pitch = Math.atan2(y1 - y0, len / K), mid = p0.clone().add(p1).multiplyScalar(0.5);
      const g = new THREE.BoxGeometry(b.w * 0.62, 2.1, seg + 0.05); g.rotateX(-pitch); g.rotateY(ang); g.translate(mid.x, (y0 + y1) / 2 + 1.05, mid.z); deck.push(g.toNonIndexed());
      const f = new THREE.BoxGeometry(b.w * 0.8, 0.35, seg + 0.05); f.rotateX(-pitch); f.rotateY(ang); f.translate(mid.x, (y0 + y1) / 2 - 0.1, mid.z); steel.push(f.toNonIndexed());
    }
    // the arch under the deck: springs from the ground beside each end, rises to just under mid-span
    const archPts = Array.from({ length: 33 }, (_, i) => { const t = i / 32, q = pt(t); return new THREE.Vector3(q.x, Math.max(0, (b.h - 0.6) * Math.pow(Math.sin(Math.PI * t), 0.55)), q.z); });
    [-1, 1].forEach(sd => {
      const off = new THREE.Vector3(Math.cos(ang), 0, -Math.sin(ang)).multiplyScalar(sd * b.w * 0.32);
      steel.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archPts.map(v => v.clone().add(off))), 48, 0.32, 6).toNonIndexed());
    });
    for (let i = 2; i < K - 1; i += 2) {                       // hangers from arch to deck
      const t = i / K, q = pt(t), top = hAt(t) - 0.1, bot = Math.max(0, (b.h - 0.6) * Math.pow(Math.sin(Math.PI * t), 0.55));
      if (top - bot < 0.3) continue;
      const c = new THREE.CylinderGeometry(0.08, 0.08, top - bot, 4); c.translate(q.x, (top + bot) / 2, q.z); steel.push(c.toNonIndexed());
    }
    [A, B].forEach(q => { const c = new THREE.BoxGeometry(4.2, b.h + 2.4, 4.2); c.rotateY(ang); c.translate(q.x, (b.h + 2.4) / 2, q.z); deck.push(c.toNonIndexed()); });
    addZoneMesh(b.zone, new THREE.Mesh(mergeGeometries(deck), zoneMat(b.zone, 'glass')));
    const sm = new THREE.Mesh(mergeGeometries(steel), new THREE.MeshStandardMaterial({ color: 0xf2f4f6, roughness: 0.45, metalness: 0.5 }));
    sm.castShadow = true; addZoneMesh(b.zone, sm);
  }
  L.BUILDINGS.forEach(b => ({ halfdisc: buildHalfDisc, box: buildBox, hangar: buildHangar, skybridge: buildSkyBridge, deck: () => {} }[b.kind] || buildRibbon)(b));

  // jet bridges (one per contact gate, beside the nose door)
  (function () {
    const geos = [];
    L.GATES.forEach(g => {
      if (g.restricted || g.noBridge) return;
      const side = 1.25, a = W(g.x - g.ny * side, g.y + g.nx * side), ang = Math.atan2(g.nx, g.ny);
      const tube = new THREE.BoxGeometry(1.0, 0.95, 5.6); tube.translate(0, 1.55, 2.8); tube.rotateY(ang); tube.translate(a.x, 0, a.z);
      const leg = new THREE.CylinderGeometry(0.12, 0.12, 1.1, 6); leg.translate(0, 0.55, 4.6); leg.rotateY(ang); leg.translate(a.x, 0, a.z);
      const cab = new THREE.CylinderGeometry(0.75, 0.75, 1.1, 10); cab.translate(0, 1.55, 0.2); cab.rotateY(ang); cab.translate(a.x, 0, a.z);
      geos.push(tube.toNonIndexed(), leg.toNonIndexed(), cab.toNonIndexed());
    });
    const m = new THREE.Mesh(mergeGeometries(geos), mats.bridge); m.castShadow = true; m.receiveShadow = true; world.add(m);
  })();

  // control tower + landside roads/parking
  const landLamps = [], nightMats = [], approachPts = [], greenPts = [], stopPts = [], rabbitSeqs = [], holdGroups = [];
  // clickable landside / support buildings: mesh.userData.info = { title, tag, rows: [...] | () => [...] }
  const depsToday = () => state.plan ? state.plan.items.reduce((n, it) => n + (it.kind === 'dep' || (it.kind === 'arr' && it.turn && it.turn.kind === 'dep') ? 1 : 0), 0) : 0;
  let demandNow = () => 0.5;
  const infoMeshes = [], info = (mesh, data) => { mesh.userData.info = data; infoMeshes.push(mesh); return mesh; };   // landside street lamps (world xyz) · [material, day emissive, night emissive]
  // Rooftop observation decks (kind 'deck'): a timber walkway on posts above the roof along a centreline, glass
  // balustrades both sides, a white fascia down to the roof, glass lift / stair pavilions, rail lights at night
  (function () {
    const decks = L.BUILDINGS.filter(b => b.kind === 'deck'); if (!decks.length) return;
    const timber = new THREE.MeshStandardMaterial({ color: 0xb08d63, roughness: 0.8 });
    const white = new THREE.MeshStandardMaterial({ color: 0xeef0f2, roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide });
    const rail = new THREE.MeshStandardMaterial({ color: 0xbfe0f2, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.45, side: THREE.DoubleSide, emissive: 0x9fd4ff, emissiveIntensity: 0 });
    const pav = new THREE.MeshStandardMaterial({ color: 0x9cc7e6, roughness: 0.1, metalness: 0.6, transparent: true, opacity: 0.7, emissive: 0xfff1d0, emissiveIntensity: 0 });
    nightMats.push([rail, 0, 0.35], [pav, 0, 0.6]);
    const labelled = {};
    decks.forEach(b => {
      const P = []; b.pts.forEach((p, i) => { if (!i) return P.push(p); const q = b.pts[i - 1], n = Math.max(1, Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 4)); for (let k = 1; k <= n; k++) P.push([q[0] + (p[0] - q[0]) * k / n, q[1] + (p[1] - q[1]) * k / n]); });
      const F = P.map((p, i) => { const a = P[Math.max(0, i - 1)], c = P[Math.min(P.length - 1, i + 1)], tx = c[0] - a[0], ty = c[1] - a[1], l = Math.hypot(tx, ty) || 1; return { x: p[0], y: p[1], nx: -ty / l, ny: tx / l }; });
      const hw = b.w / 2, top = b.h, strip = (off0, off1, y0, y1) => {      // a quad strip along the deck between two offsets / heights
        const pos = []; F.forEach(f => { const a = W(f.x + f.nx * off0, f.y + f.ny * off0), c = W(f.x + f.nx * off1, f.y + f.ny * off1); pos.push(a.x, y0, a.z, c.x, y1, c.z); });
        const idx = []; for (let i = 0; i < F.length - 1; i++) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
      };
      const deck = info(new THREE.Mesh(strip(-hw, hw, top, top), timber), { title: b.name, tag: 'Rooftop · open to all', rows: [
        'Free open-air viewing deck on the roof, reached by the glass lift and stair pavilions',
        b.zone === 't6' ? 'Follows the curve of the hall: views over T4 / T5 and the international low-cost aprons' : 'Faces T3 and the north–south runways: watch the domestic and Asia banks',
        'Open 06:30–22:00 · closed in high winds and lightning'] });
      deck.receiveShadow = true; world.add(deck);
      const fac = []; [-hw, hw].forEach(o => fac.push(strip(o, o, b.base - 0.5, top).toNonIndexed()));
      world.add(new THREE.Mesh(mergeGeometries(fac), white));
      const rl = []; [-hw + 0.2, hw - 0.2].forEach(o => rl.push(strip(o, o, top, top + 1.1).toNonIndexed()));
      world.add(new THREE.Mesh(mergeGeometries(rl), rail));
      // end walls where the deck stops
      const ends = []; [b.end && b.end.includes('a') ? 0 : -1, b.end && b.end.includes('b') ? F.length - 1 : -1].forEach(i => { if (i < 0) return;
        const f = F[i], a = W(f.x - f.nx * hw, f.y - f.ny * hw), c = W(f.x + f.nx * hw, f.y + f.ny * hw);
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([a.x, b.base - 0.5, a.z, c.x, b.base - 0.5, c.z, a.x, top + 1.1, a.z, c.x, top + 1.1, c.z], 3)); g.setIndex([0, 1, 2, 1, 3, 2]); g.computeVertexNormals(); ends.push(g.toNonIndexed()); });
      if (ends.length) world.add(new THREE.Mesh(mergeGeometries(ends), white));
      // lift / stair pavilions, benches + coin telescopes along the rail facing the apron (the +n side)
      const pv = [], furn = [];
      (b.pavilions || []).forEach(t => { const f = F[Math.round(t * (F.length - 1))], q = W(f.x - f.nx * hw * 0.45, f.y - f.ny * hw * 0.45), g = new THREE.BoxGeometry(Math.min(5, b.w * 0.4), 2.4, 5); g.rotateY(Math.atan2(f.nx, f.ny)); g.translate(q.x, top + 1.2, q.z); pv.push(g.toNonIndexed()); });
      for (let i = 3; i < F.length - 3; i += 4) { const f = F[i], q = W(f.x + f.nx * (hw - 1.4), f.y + f.ny * (hw - 1.4)), g = new THREE.BoxGeometry(i % 8 === 3 ? 0.3 : 2.2, i % 8 === 3 ? 1.2 : 0.45, 0.6);
        g.rotateY(Math.atan2(f.nx, f.ny) + Math.PI / 2); g.translate(q.x, top + (i % 8 === 3 ? 0.6 : 0.25), q.z); furn.push(g.toNonIndexed()); }
      if (pv.length) world.add(info(new THREE.Mesh(mergeGeometries(pv), pav), deck.userData.info));
      if (furn.length) world.add(new THREE.Mesh(mergeGeometries(furn), new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.6, metalness: 0.4 })));
      for (let i = 0; i < F.length; i += 3) [-hw + 0.2, hw - 0.2].forEach(o => { const q = W(F[i].x + F[i].nx * o, F[i].y + F[i].ny * o); landLamps.push(q.x, top + 0.2, q.z); });
    });
  })();
  (function () {
    const LS = L.LANDSIDE, p = W(...LS.tower);
    // air traffic control tower (~120 m) on top of the approach-control centre
    const base = new THREE.Mesh(new THREE.BoxGeometry(46, 5, 26), new THREE.MeshStandardMaterial({ color: 0xd5d9dd, roughness: 0.6 })); base.position.set(p.x, 2.5, p.z + 4);
    const baseRoof = new THREE.Mesh(new THREE.BoxGeometry(47, 0.5, 27), roofMatBase); baseRoof.position.set(p.x, 5.25, p.z + 4);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.4, 27, 20), mats.concrete); shaft.position.set(p.x, 18.5, p.z);
    const cab = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 4.2, 4, 20), glassMatBase.clone()); cab.position.set(p.x, 34, p.z);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(6.1, 6.1, 0.8, 20), roofMatBase); cap.position.set(p.x, 36.4, p.z);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 6, 6), mats.concrete); mast.position.set(p.x, 39.8, p.z);
    [base, baseRoof, shaft, cab, cap, mast].forEach(m => { m.castShadow = true; m.receiveShadow = true; world.add(m); });
    [base, shaft, cab].forEach(m => info(m, { title: 'Air traffic control tower', tag: 'ATC', rows: () => ['About 120 m tall, on top of the approach-control centre', 'Flow: ' + (state.flowNorth ? 'north / west' : 'south / east'), 'Fire & rescue, radar and the weather station share the compound'] }));
    // ── ATC compound (two grass fields south of T4): main compound with the tower + the facilities that have to sit
    //    beside it, support compound across the 420 taxiway, staff car park; fenced, gates on the access road ──
    const [tx, ty] = LS.tower, A = LS.atc, C = A.main, S = A.support, RY = A.roadY;
    const box = (cx, cy, w, d, h, mat, y0 = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), q = W(cx, cy); m.position.set(q.x, y0 + h / 2, q.z); m.castShadow = true; m.receiveShadow = true; world.add(m); return m; };
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xd9dde1, roughness: 0.65 }), darkMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.6, metalness: 0.3 });
    const padMat = new THREE.MeshStandardMaterial({ color: 0x8d9296, roughness: 0.95 });
    const pad = R => { const m = new THREE.Mesh(new THREE.PlaneGeometry(R.x2 - R.x1, R.y2 - R.y1), padMat); m.rotation.x = -Math.PI / 2; const c = W((R.x1 + R.x2) / 2, (R.y1 + R.y2) / 2); m.position.set(c.x, 0.06, c.z); m.receiveShadow = true; world.add(m); };
    pad(C); pad(S);
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0xaab2ba, transparent: true, opacity: 0.45, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.5 });
    const posts = [];
    const fenceRun = (x1, y1, x2, y2) => {
      const a = W(x1, y1), b = W(x2, y2), len = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5);
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(len, 2.2), fenceMat); pl.position.set(mid.x, 1.1, mid.z); pl.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); world.add(pl);
      const n = Math.max(1, Math.round(len / 6));
      for (let i = 0; i <= n; i++) { const g = new THREE.CylinderGeometry(0.12, 0.12, 2.5, 5), q = a.clone().lerp(b, i / n); g.translate(q.x, 1.25, q.z); posts.push(g); }
    };
    const red = new THREE.MeshStandardMaterial({ color: 0xc8102e });
    // main compound: gate on the west side where the access road comes up from under the 420 taxiway
    fenceRun(C.x1, C.y1, C.x2, C.y1); fenceRun(C.x2, C.y1, C.x2, C.y2); fenceRun(C.x2, C.y2, C.x1, C.y2);
    fenceRun(C.x1, C.y2, C.x1, RY + 7); fenceRun(C.x1, RY - 7, C.x1, C.y1);
    [-7, 7].forEach(o => box(C.x1, RY + o, 1, 1, 3, red)); box(C.x1 + 9, RY - 9, 4, 3, 2.6, wallMat);                // gate posts + gatehouse
    // support compound: gate on its south side, onto the access road
    const gx = (S.x1 + S.x2) / 2;
    fenceRun(S.x1, S.y1, S.x2, S.y1); fenceRun(S.x2, S.y1, S.x2, S.y2); fenceRun(S.x1, S.y2, S.x1, S.y1);
    fenceRun(S.x1, S.y2, gx - 8, S.y2); fenceRun(gx + 8, S.y2, S.x2, S.y2);
    [-8, 8].forEach(o => box(gx + o, S.y2, 1, 1, 3, red));
    world.add(new THREE.Mesh(mergeGeometries(posts), darkMat));
    // compound driveway from the gate to the tower and the fire station
    const drive = new THREE.Mesh(new THREE.PlaneGeometry(C.x2 - C.x1 - 30, 6), new THREE.MeshStandardMaterial({ color: 0x3f4247, roughness: 0.9 }));
    drive.rotation.x = -Math.PI / 2; const dq = W((C.x1 + C.x2 - 30) / 2, RY); drive.position.set(dq.x, 0.09, dq.z); world.add(drive);
    // airport fire & rescue station: doors face the 09L parallel, so crews reach every runway within 3 minutes
    info(box(tx + 47, C.y2 - 22, 44, 20, 5.5, wallMat), { title: 'Fire & rescue station', tag: 'Main', rows: ['Main station: crash tenders face the runway taxiway', 'With 3 satellite stations, every runway end is reached within 3 minutes'] }); box(tx + 47, C.y2 - 22, 45, 21, 0.5, roofMatBase, 5.5);
    const doors = []; for (let i = 0; i < 5; i++) { const g = new THREE.BoxGeometry(6.4, 4.2, 0.3), q = W(tx + 29 + i * 9, C.y2 - 11.8); g.translate(q.x, 2.1, q.z); doors.push(g); }
    world.add(new THREE.Mesh(mergeGeometries(doors), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5 })));
    box(tx + 74, C.y2 - 30, 3, 3, 12, new THREE.MeshStandardMaterial({ color: 0xb91c1c }));                            // hose-drying tower
    // approach radar (ASR) on a lattice mast, with its equipment shelter (north-east corner)
    box(C.x2 - 16, C.y1 + 16, 3, 3, 16, darkMat); box(C.x2 - 16, C.y1 + 16, 9, 1.6, 1.4, new THREE.MeshStandardMaterial({ color: 0xf1f5f9 }), 16.4);
    box(C.x2 - 32, C.y1 + 16, 10, 8, 3.2, wallMat);
    // weather station: met office + radome + instrument enclosure (south-west)
    box(C.x1 + 34, C.y2 - 18, 26, 16, 4.2, wallMat); box(C.x1 + 34, C.y2 - 18, 27, 17, 0.4, roofMatBase, 4.2);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.4, 20, 14), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })), mq = W(C.x1 + 52, C.y2 - 22); dome.position.set(mq.x, 7.6, mq.z); dome.castShadow = true; world.add(dome);
    box(C.x1 + 52, C.y2 - 22, 2.6, 2.6, 4.8, wallMat);
    box(C.x1 + 22, C.y1 + 16, 8, 8, 1.2, new THREE.MeshStandardMaterial({ color: 0xe5e7eb }));                        // instrument enclosure
    box(C.x1 + 24, C.y1 + 18, 0.3, 0.3, 6, darkMat);                                                                  // anemometer mast
    // support compound: substation + standby generators (the tower never goes dark), equipment workshop, antenna farm
    box(S.x2 - 30, S.y1 + 22, 26, 16, 3.6, wallMat);
    [0, 1, 2].forEach(i => box(S.x2 - 40 + i * 9, S.y1 + 44, 6, 3.4, 2.4, new THREE.MeshStandardMaterial({ color: 0x6b7280 })));
    box(gx - 10, S.y1 + 24, 64, 24, 4.6, wallMat); box(gx - 10, S.y1 + 24, 65, 25, 0.4, roofMatBase, 4.6);
    [[S.x1 + 18, S.y1 + 14], [S.x1 + 36, S.y1 + 30], [S.x1 + 18, S.y1 + 44]].forEach(([x, y]) => { box(x, y, 0.8, 0.8, 9, darkMat); box(x, y, 3, 3, 0.3, darkMat, 9); });
    // staff car park (west field, south of the access road)
    const P = A.lot, lot = new THREE.Mesh(new THREE.PlaneGeometry(P.w, P.d), new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.95 })), lq = W(P.x, P.y);
    lot.rotation.x = -Math.PI / 2; lot.position.set(lq.x, 0.08, lq.z); world.add(lot);
    const bays = []; for (let x = P.x - P.w / 2 + 2; x <= P.x + P.w / 2 - 2; x += 4.5) [-1, 1].forEach(sd => { const g = new THREE.PlaneGeometry(0.25, 9); g.rotateX(-Math.PI / 2); const q = W(x, P.y + sd * 7); g.translate(q.x, 0.1, q.z); bays.push(g); });
    world.add(new THREE.Mesh(mergeGeometries(bays), new THREE.MeshBasicMaterial({ color: 0xffffff })));
    const cars = [], rc = rng(5), cg = new THREE.BoxGeometry(0.5, 0.55, 1.15);
    for (let x = P.x - P.w / 2 + 4; x <= P.x + P.w / 2 - 3; x += 4.5) [-1, 1].forEach(sd => { if (rc() < 0.7) cars.push([x, P.y + sd * 7]); });
    const cm = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.3 }), cars.length), m4 = new THREE.Matrix4(), cc = new THREE.Color();
    cars.forEach(([x, y], i) => { const q = W(x, y); m4.makeTranslation(q.x, 0.38, q.z); cm.setMatrixAt(i, m4); cm.setColorAt(i, cc.setHex([0xf2f2f2, 0x1f2937, 0x9ca3af, 0x1e3a8a][Math.floor(rc() * 4)])); });
    world.add(cm);
    // the tower stands on the approach-control centre (built above); lamps for the compounds at night
    [[C.x1 + 10, C.y1 + 4], [C.x2 - 4, C.y1 + 4], [C.x2 - 4, C.y2 - 4], [C.x1 + 10, C.y2 - 4], [S.x1 + 4, S.y1 + 4], [S.x2 - 4, S.y1 + 4], [P.x - P.w / 2, P.y], [P.x + P.w / 2, P.y]]
      .forEach(([x, y]) => { const q = W(x, y); landLamps.push(q.x, 4, q.z); box(x, y, 0.3, 0.3, 4, darkMat); });
    LS.roads.forEach(([a, b]) => strip(a, b, 9, mats.road, 0.08, 40));
    LS.parking.forEach(([x, y]) => {
      const g = new THREE.Mesh(new THREE.BoxGeometry(36, 5, 60), mats.concrete); const q = W(x, y); g.position.set(q.x, 2.5, q.z); g.castShadow = true; g.receiveShadow = true; world.add(g);
    });
  })();

  // ── Airfield detail: approach lights, runway-holding positions (markings, stop bars, signs), blast fences ──
  (function () {
    const box = (cx, cy, w, d, h, mat, y0 = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), q = W(cx, cy); m.position.set(q.x, y0 + h / 2, q.z); world.add(m); return m; };
    const pads = (L.LANDSIDE.service || {}).deice || [];
    const inPad = (x, y) => pads.some(P => x > P.x1 - 4 && x < P.x2 + 4 && y > P.y1 - 4 && y < P.y2 + 4);
    const posts = [];
    // approach lights: a centre row every 30 m out to 600 m (cut short before a de-icing pad or another runway), a crossbar
    // at 300 m, and a green threshold bar across the runway end
    L.RUNWAYS.forEach(r => {
      const ends = [[r.x1, r.y1, r.x1 - r.x2, r.y1 - r.y2], [r.x2, r.y2, r.x2 - r.x1, r.y2 - r.y1]];
      ends.forEach(([ex, ey, dx, dy]) => {
        const l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, px = -uy, py = ux, seq = [];
        rabbitSeqs.push({ end: ex === r.x1 && ey === r.y1 ? 0 : 1, pts: seq });
        for (let k = -3; k <= 3; k++) greenPts.push(...W(ex + px * k * 2.2, ey + py * k * 2.2).toArray().map((v, i) => i === 1 ? 0.45 : v));
        for (let s = 7.5; s <= 150; s += 7.5) {
          const x = ex + ux * s, y = ey + uy * s;
          if (inPad(x, y) || L.RUNWAYS.some(o => o !== r && (o.x1 === o.x2 ? Math.abs(x - o.x1) < 22 && y > Math.min(o.y1, o.y2) && y < Math.max(o.y1, o.y2) : Math.abs(y - o.y1) < 22 && x > Math.min(o.x1, o.x2) && x < Math.max(o.x1, o.x2)))) break;
          { const c = W(x, y); seq.unshift([c.x, c.z]); }
          const row = s === 75 ? [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5] : [-1, 0, 1];
          row.forEach(k => { const q = W(x + px * k * (s === 75 ? 1.6 : 0.8), y + py * k * (s === 75 ? 1.6 : 0.8)); approachPts.push(q.x, 0.9, q.z); if (k === 0 || s === 75) posts.push([q.x, q.z]); });
        }
      });
    });
    const pg = new THREE.BoxGeometry(0.18, 0.8, 0.18), pm = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ color: 0x9aa3ab, roughness: 0.6 }), posts.length), m4 = new THREE.Matrix4();
    posts.forEach(([x, z], i) => { m4.makeTranslation(x, 0.4, z); pm.setMatrixAt(i, m4); }); world.add(pm);
    // runway-holding positions: wherever a taxiway meets a runway, 80 m before the runway centreline on each approach side
    const yel = new THREE.MeshBasicMaterial({ color: 0xfacc15 }), red = new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.5 });
    const texCache = {}, signMat = txt => texCache[txt] || (texCache[txt] = new THREE.MeshBasicMaterial({ map: signTex(txt, 512, 128, '#c8102e', '#ffffff') }));
    const HOLD = 20, TWH = 5.5;
    L.TAXIWAYS.forEach(([a, b]) => L.RUNWAYS.forEach(r => {
      const tV = a[0] === b[0], rV = r.x1 === r.x2; if (tV === rV) return;
      const cx = tV ? a[0] : r.x1, cy = tV ? r.y1 : a[1];
      const tMin = tV ? Math.min(a[1], b[1]) : Math.min(a[0], b[0]), tMax = tV ? Math.max(a[1], b[1]) : Math.max(a[0], b[0]), c = tV ? cy : cx;
      const rMin = rV ? Math.min(r.y1, r.y2) : Math.min(r.x1, r.x2), rMax = rV ? Math.max(r.y1, r.y2) : Math.max(r.x1, r.x2), rc = rV ? cy : cx;
      if (c < tMin - 1 || c > tMax + 1 || rc < rMin - 1 || rc > rMax + 1) return;
      const name = r.id.replace('/', '-');
      [-1, 1].forEach(sd => {
        if ((sd < 0 && c - HOLD < tMin - 1) || (sd > 0 && c + HOLD > tMax + 1)) return;   // taxiway doesn't come from this side
        const hx = tV ? cx : cx + sd * HOLD, hy = tV ? cy + sd * HOLD : cy;
        // two solid + two dashed yellow bars across the taxiway (solid on the runway side)
        [0, 0.7].forEach(o => box(tV ? hx : hx - sd * o, tV ? hy - sd * o : hy, tV ? TWH * 2 : 0.3, tV ? 0.3 : TWH * 2, 0.02, yel, 0.13));
        [1.6, 2.3].forEach(o => { for (let k = -2; k <= 2; k++) box(tV ? hx + k * 2.2 : hx - sd * o, tV ? hy - sd * o : hy + k * 2.2, tV ? 1.2 : 0.3, tV ? 0.3 : 1.2, 0.02, yel, 0.13); });
        { const c = W(hx, hy); holdGroups.push({ x: c.x, z: c.z, i0: stopPts.length / 3, n: 5 }); }
        for (let k = -2; k <= 2; k++) { const q = W(tV ? hx + k * 2.4 : hx, tV ? hy : hy + k * 2.4); stopPts.push(q.x, 0.35, q.z); }
        // red mandatory sign beside the taxiway (both faces)
        const sx = tV ? hx - (TWH + 3) : hx, sy = tV ? hy : hy - (TWH + 3);
        const s = box(sx, sy, tV ? 3.2 : 0.35, tV ? 0.35 : 3.2, 0.9, red, 0.25);
        [1, -1].forEach(f => { const pl = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.75), signMat(name)), q = W(sx + (tV ? 0 : f * 0.19), sy + (tV ? f * 0.19 : 0));
          pl.position.set(q.x, 0.7, q.z); pl.rotation.y = tV ? (f > 0 ? 0 : Math.PI) : (f > 0 ? Math.PI / 2 : -Math.PI / 2); world.add(pl); });
      });
    }));
    // blast fences behind each runway end, split around the approach-light row
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0x8b949c, roughness: 0.55, metalness: 0.5 });
    L.RUNWAYS.forEach(r => [[r.x1, r.y1, r.x1 - r.x2, r.y1 - r.y2], [r.x2, r.y2, r.x2 - r.x1, r.y2 - r.y1]].forEach(([ex, ey, dx, dy]) => {
      const l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, fx = ex + ux * 30, fy = ey + uy * 30;
      if (inPad(fx, fy)) return;
      [-1, 1].forEach(sd => { const ox = -uy * sd * 15, oy = ux * sd * 15, horiz = Math.abs(uy) > 0.5;
        const g = box(fx + ox, fy + oy, horiz ? 20 : 0.6, horiz ? 0.6 : 20, 2.4, fenceMat); g.rotation[horiz ? 'x' : 'z'] = (horiz ? -uy : ux) * 0.35; g.castShadow = true; });
    }));
  })();
  const railOverlay = new THREE.Group(); world.add(railOverlay);
  const railLabels = [];
  let railAnim = null, carAnim = null;
  // ── West landside (beside T6) ────────────────────────────────────────────
  // Elevated expressway loop (anticlockwise on the map) with a ground road underneath, ramps between the two,
  // a two-level kerb at T6 (departures deck above, arrivals + bus/taxi pickup below), level bridges from the
  // expressway into the car parks, glass skywalks tying car parks, hotels, station and T6 together, and a
  // packed block of landside buildings inside the loop.
  (function () {
    const LS = L.LANDSIDE; if (!LS.loop) return;
    const { x1, x2, y1, y2, r } = LS.loop, EH = LS.deckH, WALK = LS.walkH;
    const arcP = (cx, cy, a0, a1) => arcPts(cx, cy, r, a0, a1, 14);
    const loop = [[x2, y2 - r], [x2, y1 + r], ...arcP(x2 - r, y1 + r, 0, -90).slice(1), [x1 + r, y1], ...arcP(x1 + r, y1 + r, -90, -180).slice(1),
      [x1, y2 - r], ...arcP(x1 + r, y2 - r, 180, 90).slice(1), [x2 - r, y2], ...arcP(x2 - r, y2 - r, 90, 0).slice(1), [x2, y2 - r]];
    const bez = (a, c, b, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; });
    const offset = (pts, o) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; return [p[0] - ty / l * o, p[1] + tx / l * o]; });
    const cumLen = pts => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return c; };
    const dens = (pts, step = 4) => densify(pts, step);
    // two polylines (same point count) with heights → triangle strip geometry
    const strip3 = (P, Q, yP, yQ) => {
      const pos = [];
      for (let i = 0; i < P.length - 1; i++) {
        const a = W(...P[i]), b = W(...Q[i]), c = W(...P[i + 1]), d = W(...Q[i + 1]);
        const ya = yP[i], yb = yQ[i], yc = yP[i + 1], yd = yQ[i + 1];
        pos.push(a.x, ya, a.z, b.x, yb, b.z, c.x, yc, c.z, b.x, yb, b.z, d.x, yd, d.z, c.x, yc, c.z);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
    };
    const asphalt = new THREE.MeshStandardMaterial({ color: 0x34373c, roughness: 0.92, side: THREE.DoubleSide, emissive: 0xffb45a, emissiveIntensity: 0 });
    nightMats.push([asphalt, 0, 0.16]);
    const concrete = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, roughness: 0.85, side: THREE.DoubleSide });
    const deckSide = new THREE.MeshStandardMaterial({ color: 0xb4b9bf, roughness: 0.8, side: THREE.DoubleSide });
    const roadG = [], lineG = [], sideG = [], pierG = [];
    // a road: pts (plan), width, lanes, height profile h(s) (s = distance along); elevated parts get a deck, walls and piers
    // ── car traffic: lanes registered by road() (set curTraf just before the call), animated in real time; how many cars
    //    are out depends on the flight plan — drop-offs build up 2½–1 h before each departure bank, pick-ups after arrivals ──
    let curTraf = null; const carRoutes = [];
    const TF = (side, kind, v, w = 1, extra = {}) => { curTraf = { side, kind, v, w, ...extra }; };
    const addTraffic = (pts, hs, width, lanes, tf) => {
      const list = tf.twoWay ? [[-width / 4, false], [width / 4, true]] : Array.from({ length: lanes }, (_, k) => [-width / 2 + width * (k + 0.5) / lanes, false]);
      list.forEach(([o, rev], li) => {
        let P = offset(pts, o), H = hs.slice(); if (rev) { P = P.slice().reverse(); H.reverse(); }
        const c = cumLen(P), len = c[c.length - 1]; if (len < 20) return;
        const N = Math.ceil(len / 2) + 1, xs = new Float32Array(N), ys = new Float32Array(N), zs = new Float32Array(N), yaw = new Float32Array(N), vis = new Uint8Array(N);
        let j = 1;
        for (let k = 0; k < N; k++) {
          const sv = Math.min(len, k * 2); while (j < c.length - 1 && c[j] < sv) j++;
          const t = (sv - c[j - 1]) / Math.max(1e-6, c[j] - c[j - 1]), x = P[j - 1][0] + (P[j][0] - P[j - 1][0]) * t, y = P[j - 1][1] + (P[j][1] - P[j - 1][1]) * t, h = H[j - 1] + (H[j] - H[j - 1]) * t;
          const w = W(x, y); xs[k] = w.x; ys[k] = h; zs[k] = w.z; vis[k] = h > -0.3 ? 1 : 0;
        }
        for (let k = 0; k < N; k++) { const a = Math.min(k, N - 2); yaw[k] = Math.atan2(xs[a + 1] - xs[a], zs[a + 1] - zs[a]); }
        carRoutes.push({ xs, ys, zs, yaw, vis, N, len, v: tf.v * (1 + li * 0.07), w: tf.w, side: tf.side, kind: tf.kind, bus: !!tf.bus, truck: !!tf.truck, slots: Math.max(1, Math.floor(len / 7)), seed: (carRoutes.length * 0.137) % 1 });
      });
    };
    const noPier = [];                       // predicates on plan points: no expressway piers there (rail, sidings…)
    const road = (raw, width, lanes, h = () => 0.09, piers = true) => {
      const pts = dens(raw), cum = cumLen(pts), hs = cum.map(s => h(s, cum[cum.length - 1]));
      if (curTraf) { addTraffic(pts, hs, width, lanes, curTraf); curTraf = null; }
      const Lft = offset(pts, -width / 2), Rgt = offset(pts, width / 2), n = pts.length - 1;
      const sl = (A, i) => A.slice(i, i + 2), segOk = i => hs[i] > -3 || hs[i + 1] > -3, allOk = hs.every(v => v > -3);
      const put = (G, A, B, ya, yb) => { if (allOk) G.push(strip3(A, B, ya, yb)); else for (let i = 0; i < n; i++) if (segOk(i)) G.push(strip3(sl(A, i), sl(B, i), sl(ya, i), sl(yb, i))); };
      put(roadG, Lft, Rgt, hs, hs);
      const line = (o, w, dash) => {
        const c = offset(pts, o), a = offset(c, -w / 2), b = offset(c, w / 2), y = hs.map(v => v + 0.03);
        if (!dash) return put(lineG, a, b, y, y);
        for (let i = 0; i < n; i++) if (Math.floor(cum[i] / 5) % 2 === 0 && segOk(i)) lineG.push(strip3(sl(a, i), sl(b, i), sl(y, i), sl(y, i)));
      };
      [-1, 1].forEach(sd => line(sd * (width / 2 - 0.7), 0.3, false));
      for (let k = 1; k < lanes; k++) line(-width / 2 + width * k / lanes, 0.25, true);
      if (width >= 5) { let nx = 0, sd = 1; pts.forEach((p, i) => { if (cum[i] < nx || hs[i] < -0.3) return; nx = cum[i] + (width >= 11 ? 22 : 18); sd = -sd;
        const q = offset([pts[Math.max(0, i - 1)], p, pts[Math.min(n, i + 1)]], sd * (width / 2 - 0.4))[1], w = W(...q); landLamps.push(w.x, hs[i] + 2.6, w.z); }); }
      if (Math.max(...hs) < 0.5 && Math.min(...hs) > -0.1) return;
      const lo = hs.map(v => Math.max(0.09, v - 0.9)), hi = hs.map(v => v + 0.7), top = hs.map(() => 0.4);
      if (hs.every(v => v > 0.5)) sideG.push(strip3(Lft, Rgt, lo, lo), strip3(Lft, Lft, lo, hi), strip3(Rgt, Rgt, lo, hi));
      else for (let i = 0; i < n; i++) {
        if (hs[i] > 0.5 || hs[i + 1] > 0.5) sideG.push(strip3(sl(Lft, i), sl(Rgt, i), sl(lo, i), sl(lo, i)), strip3(sl(Lft, i), sl(Lft, i), sl(lo, i), sl(hi, i)), strip3(sl(Rgt, i), sl(Rgt, i), sl(lo, i), sl(hi, i)));
        else if ((hs[i] < -0.1 || hs[i + 1] < -0.1) && segOk(i)) sideG.push(strip3(sl(Lft, i), sl(Lft, i), sl(hs, i), sl(top, i)), strip3(sl(Rgt, i), sl(Rgt, i), sl(hs, i), sl(top, i)));   // cutting walls
      }
      if (!piers) return;
      let next = 0;
      pts.forEach((p, i) => {
        if (cum[i] < next || hs[i] < 1.6 || noPier.some(f => f(p))) return; next = cum[i] + 26;
        const w = W(...p), ph = hs[i] - 0.9;
        const col = new THREE.CylinderGeometry(1.1, 1.3, ph, 10); col.translate(w.x, ph / 2, w.z); pierG.push(col.toNonIndexed());
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], ang = Math.atan2(b[0] - a[0], b[1] - a[1]);
        const cap = new THREE.BoxGeometry(width * 0.8, 0.8, 2.2); cap.rotateY(ang + Math.PI / 2); cap.translate(w.x, ph - 0.4, w.z); pierG.push(cap.toNonIndexed());
      });
    };
    // height profile along a polyline: keys = [[predicate on plan point, height], …] in route order, eased between
    const profile = (raw, keys) => {
      const pts = dens(raw), cum = cumLen(pts), ks = keys.map(([f, h]) => [cum[Math.max(0, pts.findIndex(f))], h]);
      return s => { if (s <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (s <= ks[i][0]) return ks[i - 1][1] + (ks[i][1] - ks[i - 1][1]) * THREE.MathUtils.smoothstep(s, ks[i - 1][0], ks[i][0]); return ks[ks.length - 1][1]; };
    };
    const rrect = (x1, x2, y1, y2, r) => { const a = (cx, cy, a0, a1) => arcPts(cx, cy, r, a0, a1, 14);
      return [[x2, y2 - r], [x2, y1 + r], ...a(x2 - r, y1 + r, 0, -90).slice(1), [x1 + r, y1], ...a(x1 + r, y1 + r, -90, -180).slice(1),
        [x1, y2 - r], ...a(x1 + r, y2 - r, 180, 90).slice(1), [x2 - r, y2], ...a(x2 - r, y2 - r, 90, 0).slice(1), [x2, y2 - r]]; };
    const sCurve = (a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * (1 - Math.cos(Math.PI * t)) / 2]; });
    const sCurveV = (a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * (1 - Math.cos(Math.PI * t)) / 2, a[1] + (b[1] - a[1]) * t]; });
    const box = (cx, cy, w, d, h, mat, y0 = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), q = W(cx, cy); m.position.set(q.x, y0 + h / 2, q.z); m.castShadow = true; m.receiveShadow = true; world.add(m); return m; };
    const flatH = v => () => v;
    const rampH = (h0, h1, s0, s1) => (s, L) => { const a = s0 * L, b = s1 * L; return h0 + (h1 - h0) * THREE.MathUtils.clamp((s - a) / Math.max(1, b - a), 0, 1); };
    const sub = (pts, a, b) => { const c = cumLen(pts), out = []; pts.forEach((p, i) => { if (c[i] >= a && c[i] <= b) out.push(p); }); return out; };

    // 1. elevated expressway: loop + inbound (from the west, easing into the south side) + outbound (off the west side)
    TF('west', 'all', 7); road(loop, 13, 3, flatH(EH));
    const yi = LS.expressIn.y, yo = LS.expressOut.y;
    TF('west', 'all', 7.5); road([[LS.expressIn.fromX, yi], ...sCurve([x1 - 160, yi], [x1 + r + 55, y2])], 13, 3, flatH(EH));
    TF('west', 'all', 7.5); road([...bez([x1, (y1 + y2) / 2 + 40], [x1 - 4, y2 - 60], [x1 - 70, y2 - 20]), ...bez([x1 - 70, y2 - 20], [x1 - 100, y2 + 10], [x1 - 110, yo]).slice(1), [LS.expressOut.fromX, yo]], 13, 3, flatH(EH));
    // 2. ground road under the loop + slip ramps between the two levels (down on the south side, up on the north side)
    TF('west', 'all', 3, 0.5); road(loop, 11, 2, flatH(0.09), false);
    const sLoop = dens(loop), cl = cumLen(sLoop);
    const southStart = cl[sLoop.findIndex(p => Math.abs(p[1] - y2) < 0.5 && p[0] < x2 - r + 0.5)] || 0;
    TF('west', 'all', 3, 0.4); road(offset(sub(sLoop, southStart, southStart + (x2 - x1 - 2 * r) - 2), -12), 7, 1, rampH(EH, 0.09, 0.1, 0.9));        // off-ramp (south side, inside)
    const northStart = cl[sLoop.findIndex(p => Math.abs(p[1] - y1) < 0.5)] || 0;
    TF('west', 'all', 3, 0.4); road(offset(sub(sLoop, northStart, northStart + (x2 - x1 - 2 * r) - 2), -12), 7, 1, rampH(0.09, EH, 0.1, 0.9));          // on-ramp (north side, inside)
    // 3. T6 kerb, three levels: 1F arrivals road + bus/taxi pickup (ground) · 2F express rail station · 3F departures road
    //    The departures road is a branch of the expressway: where the loop turns north at its south-east corner the
    //    branch carries straight on east, then sweeps north in a wide curve along T6; past T6 it sweeps west and
    //    merges back into the top of the loop the same way.
    const K = LS.kerb, KR = K.r;
    const kerbRoad = [[x2 - r - 25, y2], [K.x - KR, y2], ...arcPts(K.x - KR, K.y2, KR, 90, 0, 16).slice(1), [K.x, K.y1],
      ...arcPts(K.x - KR, K.y1, KR, 0, -90, 16).slice(1), [x2 - r - 25, y1]];
    TF('west', 'dep', 3.5, 1.2); road(kerbRoad, 13, 3, flatH(EH), false);
    // its own piers: kept clear of the rail viaduct and the ground roads (single columns under the curves, platform columns along T6)
    dens(kerbRoad, 26).forEach(p => { if (Math.abs(p[0] - LS.rail.x) < 14 || (p[0] > K.x - 12 && p[1] > K.y1 && p[1] < K.y2) || p[0] < x2 - r) return; box(p[0], p[1], 1.6, 1.6, EH - 0.9, concrete); });
    for (let y = K.y1 + 5; y < K.y2; y += 30) box(K.x - 6.5, y, 1.2, 1.2, EH - 0.9, concrete);
    TF('west', 'arr', 3, 1.2); road([[K.x, K.y2 + 45], [K.x, K.y1 - 45]], 12, 2);                                                                         // 1F arrivals (ground, under the deck)
    TF('west', 'arr', 2, 0.9, { bus: true }); road([[K.pickX, K.y2], [K.pickX, K.y1]], 8, 1);                                                                            // bus / taxi pickup lane
    road([[x2, K.y2 + 5], [K.x - 30, K.y2 + 45], [K.x, K.y2 + 45]], 9, 2); road([[K.x, K.y1 - 45], [K.x - 30, K.y1 - 45], [x2, K.y1 - 5]], 9, 2);   // ground links to the road under the loop
    road([[K.pickX, K.y2], [K.x - 4, K.y2 + 30]], 6, 1); road([[K.pickX, K.y1], [K.x - 4, K.y1 - 30]], 6, 1);
    // 3F departures platform (between the kerb and T6) + canopy
    const pW = K.t6x - (K.x + 7);
    box(K.x + 7 + pW / 2, (K.y1 + K.y2) / 2, pW, K.y2 - K.y1, 0.6, concrete, EH - 0.6);
    for (let y = K.y1 + 10; y < K.y2; y += 30) box(K.x + 7 + pW / 2, y, 1.4, 1.4, EH - 0.6, concrete);
    box((K.x - 7 + K.t6x) / 2, (K.y1 + K.y2) / 2, K.t6x - K.x + 7, K.y2 - K.y1 - 10, 0.35, roofMatBase, EH + 2.5);
    for (let y = K.y1 + 15; y < K.y2; y += 45) box(K.x + 8, y, 0.6, 0.6, 2.5, concrete, EH);
    box(K.pickX - 6, (K.y1 + K.y2) / 2, 3, K.y2 - K.y1, 0.25, concrete);                                                       // 1F arrivals kerb island
    // 4. ground streets inside the loop
    LS.streets.forEach(st => { TF('west', 'all', 2.5, 0.45, { twoWay: true }); road(st, 8, 2); });
    // elevated bridges from the expressway straight into the car parks (level 3)
    LS.garages.filter(g => g.bridge).forEach(g => road(g.bridge, 7, 1, flatH(EH), false));
    world.add(new THREE.Mesh(mergeGeometries(roadG), asphalt), new THREE.Mesh(mergeGeometries(lineG), MARK.white),
      new THREE.Mesh(mergeGeometries(sideG), deckSide), new THREE.Mesh(mergeGeometries(pierG), concrete));

    // 4b. express rail line: in from the west at ground level beside the expressway, up onto a viaduct, round the
    //     loop's south-east corner into the 2F station at T6, on north and back down to the ground, a right turn
    //     into a tunnel under the whole airfield, up again east of the domestic hall, round into an elevated
    //     terminus beside it, then a tail track (to reverse) and storage sidings.
    {
      const R = LS.rail, TH = R.h, bedMat = new THREE.MeshStandardMaterial({ color: 0x8a8378, roughness: 1, side: THREE.DoubleSide });
      const railMat = new THREE.MeshStandardMaterial({ color: 0x5b6168, roughness: 0.4, metalness: 0.8 });
      const bedG = [], railG = [], wallG = [], colG = [];
      // the route, as plan points
      const X = R.x, E = R.east;
      const west = [[R.fromX, R.y], [X - R.r1, R.y], ...arcPts(X - R.r1, R.y - R.r1, R.r1, 90, 0, 18).slice(1)];        // in along the south, round into northbound
      const north = [[X, R.y - R.r1], [X, R.portalW[1] + R.r2], ...arcPts(X + R.r2, R.portalW[1] + R.r2, R.r2, 180, 270, 16).slice(1)];   // north past the station, right turn east
      const tunnel = [[X + R.r2, R.portalW[1]], [E.x - E.r, R.portalW[1]]];
      const east = [...arcPts(E.x - E.r, R.portalW[1] + E.r, E.r, 270, 360, 16), [E.x, E.tailY]];                         // up, right turn south, terminus, tail track
      const route = dens([...west, ...north.slice(1), ...tunnel.slice(1), ...east.slice(1)], 3);
      const cum = cumLen(route), Ltot = cum[cum.length - 1];
      const sAt = (pred) => cum[route.findIndex(pred)];
      const sRiseW = sAt(p => p[0] > R.riseFromX), sUpW = sAt(p => p[0] > R.riseToX);
      const sDownN0 = sAt(p => Math.abs(p[0] - X) < 0.01 && p[1] < R.dropFromY), sDownN1 = sAt(p => Math.abs(p[0] - X) < 0.01 && p[1] < R.dropToY);
      const sPortW = sAt(p => p[1] <= R.portalW[1] + 0.01 && p[0] >= X + R.r2 - 0.01);
      const sPortE = sAt(p => p[0] >= E.portalX), sUpE = sAt(p => p[1] > E.upY && p[0] >= E.x - 0.01);
      const sDownE0 = sAt(p => p[1] > E.dropFromY && p[0] >= E.x - 0.01), sDownE1 = sAt(p => p[1] > E.dropToY && p[0] >= E.x - 0.01);
      const lerp = (a, b, t) => a + (b - a) * THREE.MathUtils.smoothstep(t, 0, 1);
      const hAt = s => {
        if (s < sRiseW) return 0.15;
        if (s < sUpW) return lerp(0.15, TH, (s - sRiseW) / (sUpW - sRiseW));
        if (s < sDownN0) return TH;
        if (s < sDownN1) return lerp(TH, 0.15, (s - sDownN0) / (sDownN1 - sDownN0));
        if (s < sPortW - 40) return 0.15;
        if (s < sPortW) return lerp(0.15, -4, (s - sPortW + 40) / 40);                                            // cutting down into the tunnel
        if (s < sPortE) return -4;
        if (s < sPortE + 40) return lerp(-4, 0.15, (s - sPortE) / 40);
        if (s < sUpE) return lerp(0.15, TH, (s - sPortE - 40) / Math.max(1, sUpE - sPortE - 40));
        if (s < sDownE0) return TH;
        if (s < sDownE1) return lerp(TH, 0.15, (s - sDownE0) / (sDownE1 - sDownE0));
        return 0.15;
      };
      const hs = cum.map(hAt);
      // double track: two rails per track at ±R.gauge from the track centre, tracks at ±R.sep from the route
      const trackway = (pts, h, tracks) => {
        const half = tracks.length > 1 ? R.sep + 3 : 3;
        const a = offset(pts, -half), b = offset(pts, half), hb = h.map(v => v + 0.02);
        const vis = i => h[i] > -0.5;
        for (let i = 0; i < pts.length - 1; i++) if (vis(i) || vis(i + 1)) bedG.push(strip3(a.slice(i, i + 2), b.slice(i, i + 2), hb.slice(i, i + 2), hb.slice(i, i + 2)));
        tracks.forEach(o => [-R.gauge, R.gauge].forEach(g => {
          const c = offset(pts, o + g), c1 = offset(c, -0.18), c2 = offset(c, 0.18), hr = h.map(v => v + 0.22);
          for (let i = 0; i < pts.length - 1; i++) if (vis(i) || vis(i + 1)) railG.push(strip3(c1.slice(i, i + 2), c2.slice(i, i + 2), hr.slice(i, i + 2), hr.slice(i, i + 2)));
        }));
        // elevated: deck edges + piers; in the cutting: retaining walls up to the ground
        let next = 0;
        for (let i = 0; i < pts.length - 1; i++) {
          const v = h[i];
          if (v > 0.9) {
            wallG.push(strip3(a.slice(i, i + 2), a.slice(i, i + 2), [v - 0.8, h[i + 1] - 0.8], [v + 0.6, h[i + 1] + 0.6]), strip3(b.slice(i, i + 2), b.slice(i, i + 2), [v - 0.8, h[i + 1] - 0.8], [v + 0.6, h[i + 1] + 0.6]));
            wallG.push(strip3(a.slice(i, i + 2), b.slice(i, i + 2), [v - 0.8, h[i + 1] - 0.8], [v - 0.8, h[i + 1] - 0.8]));
            if (cumL[i] >= next && v > 1.6) { next = cumL[i] + 24; const w = W(...pts[i]), c = new THREE.CylinderGeometry(1, 1.2, v - 0.8, 10); c.translate(w.x, (v - 0.8) / 2, w.z); colG.push(c.toNonIndexed()); }
          } else if (v < -0.1) {
            wallG.push(strip3(a.slice(i, i + 2), a.slice(i, i + 2), [v, h[i + 1]], [0.4, 0.4]), strip3(b.slice(i, i + 2), b.slice(i, i + 2), [v, h[i + 1]], [0.4, 0.4]));
          }
        }
      };
      let cumL = cum;
      trackway(route, hs, [-R.sep, R.sep]);
      // tunnel portals
      [sPortW, sPortE].forEach(s => {
        const i = cum.findIndex(c => c >= s), p = route[i], q = route[Math.min(i + 1, route.length - 1)], w = W(...p), ang = Math.atan2(W(...q).x - w.x, W(...q).z - w.z);
        const g = new THREE.BoxGeometry(2 * R.sep + 10, 3.2, 3); g.rotateY(ang); g.translate(w.x, 0.6, w.z); colG.push(g.toNonIndexed());
      });
      // storage sidings past the terminus: a ladder off the tail track, buffer stops at the ends
      const sid = [];
      for (let k = 1; k <= R.sidings; k++) {
        const sd = k % 2 ? 1 : -1, n = Math.ceil(k / 2), xx = E.x + sd * (R.sep + n * 8), y0 = E.sidingY + n * 12;
        sid.push([[E.x + sd * R.sep, y0], [xx, y0 + n * 8 + 10], [xx, E.tailY]]);
      }
      sid.forEach(pts => { const d = dens(pts, 3); cumL = cumLen(d); trackway(d, d.map(() => 0.15), [0]); });
      [...sid.map(s => s[2][0]), E.x - R.sep, E.x + R.sep].forEach(xx => box(xx, E.tailY + 1.5, 4, 1.2, 1.2, new THREE.MeshStandardMaterial({ color: 0xdc2626 })));
      // stations: side platforms + roof, 2F (T6) and the terminus
      const hm = m => { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0'); };
      const nextAt = off => { const m = nowMinutesJST().min, t = Math.ceil((m - off) / 15) * 15 + off; return hm(t) + ' (in ' + Math.round(t - m) + ' min)'; };
      const stationAt = (cx, y0, y1n, data) => {
        [-1, 1].forEach(sd => box(cx + sd * (R.sep + 6), (y0 + y1n) / 2, 6, y1n - y0, 0.5, concrete, TH));
        info(box(cx, (y0 + y1n) / 2, 2 * R.sep + 18, y1n - y0 + 6, 0.3, roofMatBase, TH + 1.5), data);
        for (let y = y0 + 8; y < y1n; y += 24) [-1, 1].forEach(sd => box(cx + sd * (R.sep + 8.2), y, 0.6, 0.6, 1.5, concrete, TH + 0.5));
      };
      stationAt(X, R.stationY[0], R.stationY[1], { title: 'Express · T6 station', tag: 'Rail', rows: () => ['Next to T1 · T2: ' + nextAt(8.5), 'Next to the city: ' + nextAt(13), 'A train every 15 minutes each way · 2½-minute stop', '2F: between arrivals (1F) and departures (3F)'] });
      stationAt(E.x, E.stationY[0], E.stationY[1], { title: 'Express · T1 · T2 terminus', tag: 'Rail', rows: () => ['Next departure (T6 and the city): ' + nextAt(3.5), 'Next arrival: ' + nextAt(0.5), 'Trains reverse here; spare sets wait in the sidings'] });
      // highlighted like the people mover: a glowing amber line along the whole route (on the deck, on the
      // ground, and over the tunnel), station rings and labels (follows the People mover toggle)
      {
        const ga = offset(route, -1.2), gb = offset(route, 1.2), gh = hs.map(v => v > -0.5 ? v + 0.34 : 0.27);
        const glow = new THREE.Mesh(strip3(ga, gb, gh, gh), new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.6, depthWrite: false, fog: false, side: THREE.DoubleSide }));
        glow.renderOrder = 2; railOverlay.add(glow);
        [[X, R.stationY, 'Express · T6'], [E.x, E.stationY, 'Express · T1 · T2']].forEach(([x, [y0, y1n], name]) => {
          const q = W(x, (y0 + y1n) / 2), ring = new THREE.Mesh(new THREE.RingGeometry(14, 16.5, 40), new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.7, depthWrite: false, fog: false, side: THREE.DoubleSide }));
          ring.rotation.x = -Math.PI / 2; ring.position.set(q.x, TH + 1.95, q.z); railOverlay.add(ring);
          const el = document.createElement('div'); el.className = 't3d-mover-label t3d-express-label'; el.textContent = '🚄 ' + name;
          const o = new CSS2DObject(el); o.position.set(q.x, TH + 3, q.z); railOverlay.add(o); railLabels.push(o);
        });
      }
      world.add(new THREE.Mesh(mergeGeometries(bedG), bedMat), new THREE.Mesh(mergeGeometries(railG), railMat),
        new THREE.Mesh(mergeGeometries(wallG), deckSide), new THREE.Mesh(mergeGeometries(colG), concrete));
      // trains: 10-car sets, white with a blue band; eastbound on one track, westbound on the other.
      // Each set runs west end → T6 (2 min stop) → terminus (turns back, 8 min) → T6 → west end, every 15 minutes.
      const carGeo = new THREE.BoxGeometry(1.15, 1.05, 6.1), bandTex = canvasTex(64, 64, c => { c.fillStyle = '#f4f6f8'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#1d4ed8'; c.fillRect(0, 34, 64, 8); c.fillStyle = '#1f2937'; c.fillRect(0, 18, 64, 10); });
      const carMat = new THREE.MeshBasicMaterial({ map: bandTex, fog: false });                              // unlit: stands out like the people mover
      const paths = [R.sep, -R.sep].map(o => ({ pts: offset(route, o).map((p, i) => W(p[0], p[1]).setY(hs[i] + 0.25 + 0.55)), cum }));
      const sT6 = sAt(p => Math.abs(p[0] - X) < 0.01 && p[1] < (R.stationY[0] + R.stationY[1]) / 2), sEnd = sAt(p => p[1] > (E.stationY[0] + E.stationY[1]) / 2 && p[0] >= E.x - 0.01);
      const sets = Array.from({ length: R.sets }, (_, k) => { const g = new THREE.Group(); for (let c = 0; c < 10; c++) { const m = new THREE.Mesh(carGeo, carMat); m.castShadow = true; g.add(m); } world.add(g);
        const el = document.createElement('div'); el.className = 't3d-mover-label t3d-express-label t3d-stop-tag'; const tag = new CSS2DObject(el); g.add(tag); return { g, k, el, tag }; });
      // a train every 15 minutes each way: west end → T6 (2½ min stop) → terminus (3 min stop, reverses) → T6 → west end
      const RUN1 = 6, DW = 2.5, RUN2 = 7, TURN = 3, HEAD = 15, CYCLE = HEAD * R.sets;     // minutes; the rest of the cycle is layover off the map
      const ease = (t) => THREE.MathUtils.smootherstep(t, 0, 1);
      const posOf = (path, s, out) => { const c = path.cum; let i = c.findIndex(v => v >= s); if (i <= 0) i = 1; const t = (s - c[i - 1]) / Math.max(1e-6, c[i] - c[i - 1]); return out.copy(path.pts[i - 1]).lerp(path.pts[i], THREE.MathUtils.clamp(t, 0, 1)); };
      const p0 = new THREE.Vector3(), p1 = new THREE.Vector3();
      const fmt = m => { const sec = Math.max(0, Math.round(m * 60)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };
      railAnim = tmin => {
        const labelsOn = railOverlay.visible && mover.labelsOn !== false;
        railLabels.forEach(o => { o.visible = labelsOn; });
        sets.forEach(({ g, k, el, tag }) => {
          const t = ((tmin - k * HEAD) % CYCLE + CYCLE) % CYCLE;
          const ph = [RUN1, DW, RUN2, TURN, RUN2, DW, RUN1]; let acc = 0, i = 0; while (i < ph.length && t >= acc + ph[i]) acc += ph[i++];
          const u = i < ph.length ? (t - acc) / ph[i] : 1;
          let s, dir, stop = null;
          switch (i) {
            case 0: s = ease(u) * sT6; dir = 1; break;
            case 1: s = sT6; dir = 1; stop = 'T6'; break;
            case 2: s = sT6 + ease(u) * (sEnd - sT6); dir = 1; break;
            case 3: s = sEnd; dir = -1; stop = 'T1 · T2'; break;
            case 4: s = sEnd - ease(u) * (sEnd - sT6); dir = -1; break;
            case 5: s = sT6; dir = -1; stop = 'T6'; break;
            case 6: s = sT6 - ease(u) * sT6; dir = -1; break;
            default: s = -1; dir = -1;                                                                              // layover beyond the west end
          }
          const path = paths[dir > 0 ? 0 : 1];
          g.children.forEach((m, c) => {
            if (!m.isMesh) return;
            const sc = s - dir * (c * 6.3 + 3);
            if (s < 0 || sc < 0 || sc > Ltot) { m.visible = false; return; }
            posOf(path, sc, p0); posOf(path, Math.max(0, Math.min(Ltot, sc + dir * 1)), p1);
            m.visible = p0.y > 0.2; m.position.copy(p0); m.lookAt(p1);
          });
          tag.visible = !!stop && labelsOn;
          if (stop) { tag.position.copy(g.children[4].position).add(new THREE.Vector3(0, 2.2, 0)); el.textContent = '⏸ Stopping · ' + stop + ' · departs in ' + fmt(ph[i] * (1 - u)); }
        });
      };
      // trains stabled in the sidings
      sid.slice(0, Math.min(4, sid.length)).forEach(pts => { const xx = pts[2][0]; for (let c = 0; c < 10; c++) { const m = new THREE.Mesh(carGeo, carMat), w = W(xx, E.tailY - 8 - c * 6.3); m.position.set(w.x, 0.95, w.z); world.add(m); } });
    }

    // 5. buildings — one district builder, used for the west (T6) and the east (domestic hall) landsides
    const district = (D, where) => {
    const dark = new THREE.MeshStandardMaterial({ color: 0x23272d, roughness: 0.9, emissive: 0xffe2a8, emissiveIntensity: 0 });          // car-park decks: lit at night
    const glass = new THREE.MeshStandardMaterial({ color: 0x9cc7e6, roughness: 0.1, metalness: 0.6, transparent: true, opacity: 0.55, side: THREE.DoubleSide, emissive: 0xfff1d0, emissiveIntensity: 0 });
    nightMats.push([dark, 0, 0.45], [glass, 0, 0.55]);
    // window glow: a separate emissive map with just the lit windows (a few by day, many at night)
    const litTex = (rows, cols, seed, band) => canvasTex(256, 256, c => { c.fillStyle = '#000'; c.fillRect(0, 0, 256, 256); const r = rng(seed);
      for (let yy = 0; yy < rows; yy++) for (let xx = 0; xx < cols; xx++) if (r() < 0.55) { c.fillStyle = r() < 0.5 ? '#ffe2a0' : '#fff6e0'; band ? c.fillRect(xx * 32 + 2, yy * 32 + 9, 28, 14) : c.fillRect(xx * 32 + 4, yy * 32 + 6, 24, 18); } });
    const pTex = canvasTex(128, 128, c => { c.fillStyle = '#1d4ed8'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#fff'; c.font = '900 100px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', 64, 70); });
    const vehCols = [0xf2f2f2, 0x1f2937, 0x9ca3af, 0xb91c1c, 0x1e3a8a, 0xd1d5db, 0x374151];
    const vehicles = [], rv = rng(31);       // [x, y, h, len, wid, hgt, colour, rotY]
    (D.garages || []).forEach((g, gi) => {
      const FH = EH / 3, H = g.floors * FH;
      for (let f = 0; f <= g.floors; f++) box(g.x, g.y, g.w, g.d, 0.35, concrete, f * FH);
      info(box(g.x, g.y, g.w - 1.6, g.d - 1.6, H, dark), { title: 'Car park P' + (gi + 1) + ' · ' + where, tag: 'Parking', rows: () => {
        const sp = Math.round(g.w * g.d * 16 / 30 * g.floors / 10) * 10, f = Math.round(40 + 55 * demandNow(where === 'T6' ? 'west' : 'east'));
        return [g.floors + ' levels · about ' + sp.toLocaleString() + ' spaces', f + '% full right now', g.bridge ? 'Ramp bridge straight off the expressway into level 3' : 'Entrance from the inner streets', 'Skywalk to the terminal']; } });
      [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([sx, sy]) => box(g.x + sx * (g.w / 2 - 0.3), g.y + sy * (g.d / 2 - 0.3), sx ? 0.6 : g.w, sy ? 0.6 : g.d, 0.8, concrete, H + 0.35));
      const sx = g.signX || 1, sign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: pTex })), sq = W(g.x + sx * (g.w / 2 + 0.05), g.y);
      sign.position.set(sq.x, H - 1.4, sq.z); sign.rotation.y = sx * Math.PI / 2; world.add(sign);
      for (let xx = g.x - g.w / 2 + 2.5; xx < g.x + g.w / 2 - 2; xx += 1.5) for (const yy of [g.y - g.d / 4, g.y + g.d / 4]) for (const o of [-2.1, 2.1])
        if (rv() < 0.72) vehicles.push([xx, yy + o, H + 0.35, 1.15, 0.5, 0.55, vehCols[Math.floor(rv() * vehCols.length)], Math.PI / 2]);
    });
    (D.hotels || []).forEach((h, k) => {
      const FH = 1.9, H = h.floors * FH;
      box(h.x, h.y, h.w, h.d, 3.6, concrete); box(h.x, h.y, h.w + 1, h.d + 1, 0.4, roofMatBase, 3.6);
      const tex = canvasTex(256, 256, c => {
        c.fillStyle = h.tint; c.fillRect(0, 0, 256, 256);
        for (let yy = 0; yy < 8; yy++) for (let xx = 0; xx < 8; xx++) { c.fillStyle = (xx * 7 + yy * 3 + k) % 5 ? 'rgba(20,30,45,.55)' : 'rgba(255,226,160,.85)'; c.fillRect(xx * 32 + 4, yy * 32 + 6, 24, 18); }
      });
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set((h.w - 16) / 8, h.floors / 8);
      const lt = litTex(8, 8, 50 + k, false); lt.wrapS = lt.wrapT = THREE.RepeatWrapping; lt.repeat.copy(tex.repeat);
      const hm = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: lt, emissive: 0xffffff, emissiveIntensity: 0.05, roughness: 0.25, metalness: 0.5 }); nightMats.push([hm, 0.05, 1.1]);
      info(box(h.x, h.y, h.w - 16, h.d - 14, H, hm, 4), { title: 'Airport hotel · ' + where, tag: 'Hotel', rows: [h.floors + ' floors · about ' + (Math.round(h.floors * ((h.w - 16) + (h.d - 14)) * 2 * 4 / 4.5 / 10) * 10).toLocaleString() + ' rooms', 'Skywalk to the terminal and the rail station'] });
      box(h.x, h.y, h.w - 15, h.d - 13, 0.6, roofMatBase, 4 + H);
      box(h.x + 4, h.y, (h.w - 16) * 0.4, (h.d - 14) * 0.45, 1.8, concrete, 4.6 + H);
    });
    // office towers (ribbon windows) and airline headquarters (podium + tower + logo crown)
    const officeTower = (o, k, y0 = 0) => {
      const FH = 1.6, H = o.floors * FH;
      const tex = canvasTex(256, 256, c => { c.fillStyle = o.tint || '#a9b8c6'; c.fillRect(0, 0, 256, 256);
        for (let yy = 0; yy < 8; yy++) { c.fillStyle = 'rgba(18,28,42,.62)'; c.fillRect(0, yy * 32 + 8, 256, 16); c.fillStyle = 'rgba(255,230,170,.7)'; for (let xx = 0; xx < 8; xx++) if ((xx * 5 + yy * 3 + k) % 7 === 0) c.fillRect(xx * 32 + 2, yy * 32 + 9, 28, 14); } });
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(o.w / 10, o.floors / 8);
      const lt = litTex(8, 8, 90 + k, true); lt.wrapS = lt.wrapT = THREE.RepeatWrapping; lt.repeat.copy(tex.repeat);
      const om = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: lt, emissive: 0xffffff, emissiveIntensity: 0.04, roughness: 0.2, metalness: 0.55 }); nightMats.push([om, 0.04, 0.9]);
      info(box(o.x, o.y, o.w, o.d, H, om, y0), o.airline ? { title: o.airline + ' headquarters', tag: o.airline, rows: [o.floors + ' floors · head office and operations control centre'] } : { title: 'Office building', tag: 'Offices', rows: [o.floors + ' floors · airline, logistics and airport-company offices'] });
      box(o.x, o.y, o.w + 0.8, o.d + 0.8, 0.5, roofMatBase, y0 + H);
      box(o.x - o.w * 0.15, o.y, o.w * 0.3, o.d * 0.4, 1.4, concrete, y0 + H + 0.5);
      return H;
    };
    (D.offices || []).forEach((o, k) => officeTower(o, k));
    (D.hq || []).forEach((h, k) => {
      box(h.x, h.y, h.w + 36, h.d + 36, 4.5, concrete); box(h.x, h.y, h.w + 37, h.d + 37, 0.4, roofMatBase, 4.5);
      box(h.x, h.y + h.d / 2 + 18.2, h.w + 20, 0.2, 3.2, glass, 0.4);                                  // glazed lobby front
      const H = officeTower({ ...h, tint: h.airline === 'JAL' ? '#d6dbe0' : '#9fb7d4' }, k + 3, 4.9);
      const lt = logoTex(h.airline), top = 4.9 + H;
      [[0, 1], [Math.PI, -1]].forEach(([ry, sd]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(h.w * 0.8, h.w * 0.4), new THREE.MeshBasicMaterial({ map: lt })), q = W(h.x, h.y + sd * (h.d / 2 + 0.15));
        m.position.set(q.x, top - h.w * 0.2 - 0.6, q.z); m.rotation.y = ry; world.add(m); });
      const rl = new THREE.Mesh(new THREE.PlaneGeometry(h.w * 0.8, h.w * 0.4), new THREE.MeshBasicMaterial({ map: lt })), q = W(h.x, h.y);
      rl.rotation.x = -Math.PI / 2; rl.position.set(q.x, top + 0.6, q.z); world.add(rl);
    });
    // landscaped ends of the loop: trees, kept off the streets and the slip ramps
    if (D.parks && D.loop1) {
      const Lp = D.loop1, tp = [], rt = rng(21);
      const inside = (x, y) => { const cx = Math.min(Math.max(x, Lp.x1 + Lp.r), Lp.x2 - Lp.r), cy = Math.min(Math.max(y, Lp.y1 + Lp.r), Lp.y2 - Lp.r); return Math.hypot(x - cx, y - cy) < Lp.r - 13; };
      const noTree = (x, y) => (D === LS.east && LS.facilities ? LS.facilities.training.flatMap(t => [t.main, t.sim]) : []).some(b => Math.abs(x - b.x) < b.w / 2 + 5 && Math.abs(y - b.y) < b.d / 2 + (b.h ? 15 : 5));
      const onStreet = (x, y) => (D.streets || []).some(([a, b]) => a[0] === b[0] ? Math.abs(x - a[0]) < 7 : Math.abs(y - a[1]) < 7);
      D.parks.forEach(P => { for (let i = 0; i < 900; i++) { const x = P.x1 + rt() * (P.x2 - P.x1), y = P.y1 + rt() * (P.y2 - P.y1);
        if (inside(x, y) && !onStreet(x, y) && !noTree(x, y) && y > Lp.y1 + 22 && y < Lp.y2 - 22 && !(D.fuel && Math.abs(x - D.fuel.x) < 20 && Math.abs(y - D.fuel.y) < 14) && !(D.taxi && Math.abs(x - D.taxi.x) < D.taxi.w / 2 + 3 && Math.abs(y - D.taxi.y) < D.taxi.d / 2 + 3)) tp.push([x, y, 1.4 + rt() * 1.4]); } });
      const tg = new THREE.ConeGeometry(1, 1, 7); tg.translate(0, 0.5, 0);
      const tm = new THREE.InstancedMesh(tg, new THREE.MeshStandardMaterial({ color: 0x2f5a2c, roughness: 1 }), tp.length), m4t = new THREE.Matrix4();
      tp.forEach(([x, y, k], i) => { const w = W(x, y); m4t.compose(new THREE.Vector3(w.x, 0, w.z), new THREE.Quaternion(), new THREE.Vector3(k, k * 2.4, k)); tm.setMatrixAt(i, m4t); });
      tm.castShadow = true; world.add(tm);
    }
    // station / ground-transport centre, offices, rental cars: low blocks with glazed fronts
    (D.blocks || []).forEach(b => {
      info(box(b.x, b.y, b.w, b.d, b.h, concrete), ({ station: { title: 'Ground transport centre', rows: ['Ticketing and waiting area for limousine buses, taxis and hire cars'] }, office: { title: 'Airport offices', rows: ['Airport company and airline staff offices'] }, rental: { title: 'Rental car centre', rows: ['Counters for the rental companies; the cars wait in the lot next door'] }, mall: { title: 'Shopping & dining arcade', rows: ['Shops, restaurants and a supermarket for passengers, hotel guests and staff'] } })[b.kind] ? { tag: where, ...({ station: { title: 'Ground transport centre', rows: ['Ticketing and waiting area for limousine buses, taxis and hire cars'] }, office: { title: 'Airport offices', rows: ['Airport company and airline staff offices'] }, rental: { title: 'Rental car centre', rows: ['Counters for the rental companies; the cars wait in the lot next door'] }, mall: { title: 'Shopping & dining arcade', rows: ['Shops, restaurants and a supermarket for passengers, hotel guests and staff'] } })[b.kind] } : { title: 'Building', rows: [] }); box(b.x, b.y, b.w + 1, b.d + 1, 0.4, roofMatBase, b.h);
      box(b.x + (b.face || 1) * (b.w / 2 + 0.05), b.y, 0.2, b.d * 0.8, b.h * 0.6, glass, 0.4);
      if (b.lot) { const lot = b.lot; box(lot.x, lot.y, lot.w, lot.d, 0.06, new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.95 }));
        for (let xx = lot.x - lot.w / 2 + 2; xx < lot.x + lot.w / 2 - 1; xx += 1.5) for (let yy = lot.y - lot.d / 2 + 3; yy < lot.y + lot.d / 2 - 2; yy += 5) if (rv() < 0.8) vehicles.push([xx, yy, 0.1, 1.15, 0.5, 0.55, b.kind === 'rental' ? [0xf2f2f2, 0x9ca3af, 0x1f2937][Math.floor(rv() * 3)] : vehCols[Math.floor(rv() * 7)], Math.PI / 2]); }
    });
    // bus terminal: sawtooth bays both sides under a long canopy, with buses
    const B = D.bus; if (B) {
    box(B.x, B.y, B.w, B.d, 0.06, new THREE.MeshStandardMaterial({ color: 0x4b4f55, roughness: 0.95 }));
    box(B.x, B.y, 8, B.d - 6, 0.5, concrete);                                                                                    // passenger island
    info(box(B.x, B.y, 16, B.d - 4, 0.35, roofMatBase, 3.2), { title: 'Bus terminal · ' + where, tag: 'Buses', rows: () => [Math.floor((B.d - 10) / 12) * 2 + ' bays', 'Limousine buses to central Tokyo, Yokohama and the suburbs', 'Departures every ' + (demandNow(where === 'T6' ? 'west' : 'east') > 0.6 ? '3–5' : '10–15') + ' minutes right now'] });
    for (let y = B.y - B.d / 2 + 6; y < B.y + B.d / 2 - 4; y += 12) { box(B.x, y, 0.5, 0.5, 3.2, concrete);
      [-1, 1].forEach(sd => { vehicles.push([B.x + sd * 9.5, y, 0.1, 3.0, 0.65, 0.8, sd > 0 ? 0x0b3d91 : 0xe5e7eb, 0.35 * sd]); }); } }
    // taxi pool + fuel station
    const T = D.taxi; if (T) { info(box(T.x, T.y, T.w, T.d, 0.06, new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.95 })), { title: 'Taxi pool · ' + where, tag: 'Taxis', rows: ['Taxis queue here and are called forward to the arrivals kerb'] });
    for (let xx = T.x - T.w / 2 + 2; xx < T.x + T.w / 2 - 1; xx += 1.5) for (let yy = T.y - T.d / 2 + 3; yy < T.y + T.d / 2 - 2; yy += 4) vehicles.push([xx, yy, 0.1, 1.1, 0.5, 0.5, rv() < 0.5 ? 0x111827 : 0xfacc15, Math.PI / 2]); }
    const F = D.fuel; if (F) { info(box(F.x, F.y, F.w, F.d, 0.35, new THREE.MeshStandardMaterial({ color: 0xf3f4f6 }), 2.6), { title: 'Fuel station · ' + where, tag: 'Cars', rows: ['Petrol, diesel and fast EV chargers for taxis, buses and passengers'] });
    [-1, 1].forEach(sx => [-1, 1].forEach(sy => box(F.x + sx * F.w / 3, F.y + sy * F.d / 4, 0.5, 0.5, 2.6, concrete)));
    box(F.x - F.w / 2 - 5, F.y, 7, 5, 2.2, concrete); }
    const vg = new THREE.BoxGeometry(1, 1, 1), vm = new THREE.InstancedMesh(vg, new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.3 }), vehicles.length);
    const m4 = new THREE.Matrix4(), cc = new THREE.Color();
    vehicles.forEach(([x, y, h, l, wd, ht, col, ry], i) => { const w = W(x, y); m4.compose(new THREE.Vector3(w.x, h + ht / 2, w.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(l, ht, wd)); vm.setMatrixAt(i, m4); vm.setColorAt(i, cc.setHex(col)); });
    vm.castShadow = true; world.add(vm);
    // 6. skywalks: enclosed glass corridors above the roads, tying car parks, hotels, station and T6 together
    const walkG = [], postG = [];
    D.walks.forEach(([a, b, hh = WALK]) => {
      const WALK_ = hh, A = W(...a), Bp = W(...b), len = A.distanceTo(Bp), mid = A.clone().add(Bp).multiplyScalar(0.5), ang = Math.atan2(Bp.x - A.x, Bp.z - A.z);
      const g = new THREE.BoxGeometry(3.2, 1.3, len); g.rotateY(ang); g.translate(mid.x, WALK_ + 0.65, mid.z); walkG.push(g.toNonIndexed());
      const n = Math.max(1, Math.floor(len / 30));
      for (let i = 1; i < n; i++) { const p = A.clone().lerp(Bp, i / n), c = new THREE.CylinderGeometry(0.35, 0.35, WALK_, 6); c.translate(p.x, WALK_ / 2, p.z); postG.push(c.toNonIndexed()); }
    });
    const wm = new THREE.Mesh(mergeGeometries(walkG), glass); world.add(wm);
    D.walks.forEach(([a, b, hh = WALK]) => { const A = W(...a), Bp = W(...b), len = A.distanceTo(Bp), mid = A.clone().add(Bp).multiplyScalar(0.5), ang = Math.atan2(Bp.x - A.x, Bp.z - A.z);
      const g = new THREE.BoxGeometry(3.6, 0.25, len); g.rotateY(ang); g.translate(mid.x, hh + 1.4, mid.z); postG.push(g.toNonIndexed()); });
    world.add(new THREE.Mesh(mergeGeometries(postG), concrete));
    };
    district(LS, 'T6');
    // ── Tunnel expressway + east landside (beside the domestic hall) ──────────
    // A third way slides off the inbound expressway at its first curve, runs on east, comes down to the ground and
    // dives into a tunnel beside the grass fields south of T4, runs under the whole airfield and comes up south-east
    // of the domestic hall. There it climbs into a second elevated loop (clockwise): a departures branch along the
    // hall (3F, arrivals on 1F, the express rail station between), merging back, then a right turn into the big
    // customer loop — and at that corner a second way carries straight on, comes down to the ground and, at the
    // taxiway level below the ANA hangar, turns right into a smaller office loop alongside it.
    {
      const EL = LS.east, TR = LS.tunnelRoad, L1 = EL.loop1, L2 = EL.loop2, KE = EL.kerb;
      roadG.length = 0; lineG.length = 0; sideG.length = 0; pierG.length = 0;
      noPier.push(p => Math.abs(p[0] - LS.rail.east.x) < 30 && p[1] > 0 && p[1] < 760);
      // eastbound: off the inbound → tunnel → up into the east loop's west side
      const eb = [[TR.from, LS.expressIn.y], ...sCurve([TR.slideFrom, LS.expressIn.y], [TR.slideTo, TR.y]).slice(1), [TR.downX, TR.y],
        ...sCurve([TR.downX, TR.y], [TR.portalW - 30, TR.yE]).slice(1), [L1.x1 - 60, TR.yE], ...arcPts(L1.x1 - 60, TR.yE - 60, 60, 90, 0, 14).slice(1), [L1.x1, L1.y2 - L1.r]];
      TF('east', 'all', 7.5, 0.9); road(eb, 13, 3, profile(eb, [[() => true, EH], [p => p[0] > TR.slideTo + 100, EH], [p => p[0] > TR.downX - 40, 0.09], [p => p[0] > TR.portalW - 50, 0.09], [p => p[0] > TR.portalW, -4.5],
        [p => p[0] > TR.portalE, -4.5], [p => p[0] > TR.portalE + 40, 0.09], [p => p[0] > L1.x1 - 1 && p[1] < L1.y2 - L1.r + 30, EH]]));
      // westbound: off the east loop's south side → tunnel → back west to the start
      const wb = [[L1.x2 - L1.r - 20, L1.y2], ...sCurve([L1.x2 - L1.r - 20, L1.y2], [L1.x1 + 60, TR.yW]).slice(1), [TR.portalW + 10, TR.yW],
        ...sCurve([TR.portalW - 50, TR.yW], [TR.downX - 60, TR.yWest]), [TR.flyFrom, TR.yWest],
        // flyover: up over the rail line and the inbound viaduct, down into the gap beside the outbound, then merge into it
        ...sCurve([TR.flyFrom, TR.yWest], [TR.gapTo, TR.gapY]).slice(1), [TR.mergeFrom, TR.gapY], ...sCurve([TR.mergeFrom, TR.gapY], [TR.mergeTo, LS.expressOut.y + 3]).slice(1)];
      noPier.push(p => p[0] < TR.flyFrom && p[0] > TR.gapTo - 30 && p[1] > TR.gapY - 8 && p[1] < LS.rail.y + 12);   // no piers on the rail / inbound
      TF('east', 'all', 7.5, 0.9); road(wb, 13, 3, profile(wb, [[() => true, EH], [p => p[0] < L1.x1 + 195, EH], [p => p[0] < L1.x1 + 80, 0.09], [p => p[0] < TR.portalE + 40, 0.09], [p => p[0] < TR.portalE, -4.5],
        [p => p[0] < TR.portalW, -4.5], [p => p[0] < TR.portalW - 40, 0.09], [p => p[0] < TR.flyFrom + 240, 0.09], [p => p[0] < TR.flyFrom + 20, TR.flyH],
        [p => p[0] < TR.gapTo - 30, TR.flyH], [p => p[0] < TR.mergeFrom + 30, EH]]));
      // portals (concrete headwalls) + the tunnel on the map (follows the People mover toggle)
      [[TR.portalW, TR.yE], [TR.portalE, TR.yE], [TR.portalW, TR.yW], [TR.portalE, TR.yW]].forEach(([x, y]) => box(x, y, 2.5, 17, 3.4, concrete, -1));
      [TR.yE, TR.yW].forEach(y => { const dg = []; for (let x = TR.portalW; x < TR.portalE; x += 16) { const g = new THREE.PlaneGeometry(9, 2.4), q = W(x + 4.5, y); g.rotateX(-Math.PI / 2); g.translate(q.x, 0.27, q.z); dg.push(g); }
        railOverlay.add(new THREE.Mesh(mergeGeometries(dg), new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.4, depthWrite: false, fog: false }))); });
      // east loop (elevated, clockwise) + ground road under it + slip ramps
      const loopE = rrect(L1.x1, L1.x2, L1.y1, L1.y2, L1.r).reverse();
      TF('east', 'all', 7); road(loopE, 13, 3, flatH(EH));
      TF('east', 'all', 3, 0.5); road(loopE, 11, 2, flatH(0.09), false);
      road([[L1.x2 - L1.r - 10, L1.y2 - 12], [L1.x1 + L1.r + 10, L1.y2 - 12]], 7, 1, rampH(EH, 0.09, 0.1, 0.9));
      road([[L1.x1 + L1.r + 10, L1.y1 + 12], [L1.x2 - L1.r - 10, L1.y1 + 12]], 7, 1, rampH(0.09, EH, 0.1, 0.9));
      // the straight-on way at the first corner: down to the ground, then the office loop (ground level, clockwise)
      const straight = [[L1.x1, L1.y1 + L1.r], [L1.x1, L2.y2 - L2.r]];
      TF('east', 'all', 5, 0.5); road(straight, 13, 3, profile(straight, [[() => true, EH], [p => p[1] < L1.y1 + 50, EH], [p => p[1] < L2.y2 - L2.r + 16, 0.09]]));
      TF('east', 'all', 4, 0.45); road(rrect(L2.x1, L2.x2, L2.y1, L2.y2, L2.r).reverse(), 13, 3);
      // ramp by ANA HQ: off the office loop's east side, down past the corner and up onto the big loop's east side
      if (EL.ramp) { const rp = [[L2.x2, L2.y2 - L2.r - 10], ...sCurveV([L2.x2, L2.y2 - L2.r], [L1.x2, L1.y1 + L1.r + 70]), [L1.x2, L1.y1 + L1.r + 100]];
        TF('east', 'all', 4, 0.4); road(rp, 9, 2, profile(rp, [[() => true, 0.09], [p => p[1] > L2.y2 - 30, 0.09], [p => p[1] > L1.y1 + L1.r + 20, EH]])); }
      // one-lane access road to air traffic control: off the third way (eastbound) at ground level, through the median
      // between the two carriageways and over their tunnels, under the 150 and 420 taxiway links into the compounds
      {
        const ay = LS.atc.roadY, acc = [[-152, TR.y + 6], [-135, 722], [-120, 740], [-100, 763], [-80, 785], [-60, 805], [-40, 822], [-20, 831], [0, ay], [LS.atc.main.x1 + 30, ay]];
        const dip = (x0, x1) => [[p => p[0] > x0 - 22, 0.09], [p => p[0] > x0, -2.4], [p => p[0] > x1, -2.4], [p => p[0] > x1 + 22, 0.09]];
        TF('east', 'all', 2.5, 0.15, { bus: true }); road(acc, 5, 1, profile(acc, [[() => true, 0.09], ...dip(139, 161), ...dip(409, 431)]));
        [139, 161, 409, 431].forEach(x => box(x, ay, 1.4, 8, 2.8, concrete, -2.4));                                         // underpass headwalls
        road([[(LS.atc.support.x1 + LS.atc.support.x2) / 2, LS.atc.support.y2], [(LS.atc.support.x1 + LS.atc.support.x2) / 2, ay]], 5, 1);   // support compound gate
        road([[LS.atc.lot.x, ay], [LS.atc.lot.x, LS.atc.lot.y - LS.atc.lot.d / 2]], 5, 1);                                     // staff car park
      }
      // domestic hall kerb: 3F departures branch (S-curves off and back onto the loop's west side), 1F arrivals + pickup
      const dep = [[L1.x1, KE.y2 + KE.sS + 30], ...sCurveV([L1.x1, KE.y2 + KE.sS], [KE.x, KE.y2]), ...sCurveV([KE.x, KE.y1], [L1.x1, KE.y1 - KE.sN]).slice(0), [L1.x1, KE.y1 - KE.sN - 12]];
      noPier.push(p => p[0] < KE.x + 12 && p[1] > KE.y1 - 5 && p[1] < KE.y2 + 5);
      TF('east', 'dep', 3.5, 1.2); road(dep, 13, 3, flatH(EH));
      for (let y = KE.y1 + 5; y < KE.y2; y += 30) box(KE.x + 6.5, y, 1.2, 1.2, EH - 0.9, concrete);
      TF('east', 'arr', 3, 1.2); road([[KE.x, KE.y2 + 25], [KE.x, KE.y1 - 25]], 12, 2);                                                                   // 1F arrivals
      TF('east', 'arr', 2, 0.9, { bus: true }); road([[KE.pickX, KE.y1], [KE.pickX, KE.y2]], 8, 1);                                                                      // bus / taxi pickup
      road([[KE.x, KE.y2 + 25], [KE.x + 30, KE.y2 + 25], [L1.x1, KE.y2 - 15]], 9, 2); road([[L1.x1, KE.y1 + 15], [KE.x + 30, KE.y1 - 25], [KE.x, KE.y1 - 25]], 9, 2);
      road([[KE.pickX, KE.y2], [KE.x + 4, KE.y2 + 25]], 6, 1); road([[KE.pickX, KE.y1], [KE.x + 4, KE.y1 - 25]], 6, 1);
      const pW = (KE.x - 7) - KE.face, my = (KE.y1 + KE.y2) / 2;
      box(KE.face + pW / 2, my, pW, KE.y2 - KE.y1, 0.6, concrete, EH - 0.6);
      for (let y = KE.y1 + 10; y < KE.y2; y += 30) box(KE.face + pW / 2, y, 1.4, 1.4, EH - 0.6, concrete);
      box((KE.face + KE.x + 7) / 2, my, KE.x + 7 - KE.face, KE.y2 - KE.y1 - 10, 0.35, roofMatBase, EH + 2.5);
      for (let y = KE.y1 + 15; y < KE.y2; y += 45) box(KE.x - 8, y, 0.6, 0.6, 2.5, concrete, EH);
      box(KE.pickX + 6, my, 3, KE.y2 - KE.y1, 0.25, concrete);
      EL.streets.forEach(st => { TF('east', 'all', 2.5, 0.45, { twoWay: true }); road(st, 8, 2); });
      EL.garages.filter(g => g.bridge).forEach(g => road(g.bridge, 7, 1, flatH(EH), false));
      world.add(new THREE.Mesh(mergeGeometries(roadG), asphalt), new THREE.Mesh(mergeGeometries(lineG), MARK.white),
        new THREE.Mesh(mergeGeometries(sideG), deckSide), new THREE.Mesh(mergeGeometries(pierG), concrete));
      district(EL, 'T1 · T2');
    }
    // ── Cargo / hangar service road, truck yard, fuel farm, de-icing pads ─────
    {
      roadG.length = 0; lineG.length = 0; sideG.length = 0; pierG.length = 0;   // (the block above already drew its roads)
      const SV = LS.service, RY = SV.y;
      // service road: off the ground road under the T6 loop, north to the truck yard, then east behind the cargo terminal
      // and the hangars (underpasses beneath every taxiway link it meets) to the office loop on the east side
      const feeder = [[SV.feederX, LS.loop.y1], [SV.feederX, SV.yard.y2 + 4]];
      TF('cargo', 'all', 3, 0.8, { twoWay: true, truck: true, bus: true }); road(feeder, 9, 2);
      const svc = [[SV.yard.x2, RY], ...SV.east];
      const dips = SV.under.flatMap(([a, b]) => [[p => p[0] > a - 20, 0.09], [p => p[0] > a, -2.6], [p => p[0] > b, -2.6], [p => p[0] > b + 20, 0.09]]);
      TF('cargo', 'all', 3.2, 0.8, { twoWay: true, truck: true, bus: true }); road(svc, 9, 2, profile(svc, [[() => true, 0.09], ...dips]));
      SV.under.forEach(([a, b]) => [a, b].forEach(x => box(x, RY, 1.4, 11, 3, concrete, -2.6)));             // underpass headwalls
      // truck yard (marshalling) + freight forwarders' warehouses
      const Y = SV.yard, lotMat = new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.95 });
      info(box((Y.x1 + Y.x2) / 2, (Y.y1 + Y.y2) / 2, Y.x2 - Y.x1, Y.y2 - Y.y1, 0.07, lotMat), { title: 'Truck yard', tag: 'Cargo', rows: ['Trucks wait here for a dock slot at the cargo terminal', 'Busiest at night, when the freighters arrive and leave'] });
      SV.forwarders.forEach(w => { info(box(w.x, w.y, w.w, w.d, w.h, new THREE.MeshStandardMaterial({ color: 0xd4d8dc, roughness: 0.7 })), { title: 'Freight forwarders', tag: 'Cargo', rows: ['Warehouses where shipments are packed onto pallets before going to the cargo terminal'] }); box(w.x, w.y, w.w + 1, w.d + 1, 0.4, roofMatBase, w.h);
        for (let yy = w.y - w.d / 2 + 5; yy < w.y + w.d / 2 - 3; yy += 7) box(w.x + w.w / 2 + 0.6, yy, 1.2, 4, 2.2, new THREE.MeshStandardMaterial({ color: 0x8a939c })); });
      const trucks = [], rt = rng(61), tcol = [0xf8fafc, 0xe5e7eb, 0x9ca3af, 0x1e3a8a, 0xb91c1c, 0x0f766e];
      for (let x = Y.x1 + 30; x < Y.x2 - 4; x += 2.4) for (const yy of [Y.y1 + 14, Y.y1 + 34, Y.y2 - 30, Y.y2 - 12]) if (rt() < 0.65) trucks.push([x, yy, 0, tcol[Math.floor(rt() * tcol.length)]]);
      // trucks backed up to the cargo terminal's landside docks
      const cg = L.BUILDINGS.find(b => b.zone === 'cargo');
      for (let x = cg.x1 + 8; x < cg.x2 - 4; x += 9) if (rt() < 0.7) trucks.push([x, cg.y1 - 3.6, Math.PI / 2, tcol[Math.floor(rt() * tcol.length)]]);
      const tm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.3 }), trucks.length * 2);
      const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), cc = new THREE.Color(), Yax = new THREE.Vector3(0, 1, 0);
      trucks.forEach(([x, y, ry, col], i) => { const w = W(x, y), dz = ry ? 0 : 1, dx = ry ? 1 : 0; qq.setFromAxisAngle(Yax, ry ? 0 : Math.PI / 2);
        // trailer (along y when docked, along x in the yard) + cab
        const tw = W(x, y), cw = ry ? W(x, y - 2.3) : W(x - 2.3, y);
        m4.compose(new THREE.Vector3(tw.x, 0.55, tw.z), new THREE.Quaternion().setFromAxisAngle(Yax, ry ? 0 : Math.PI / 2), new THREE.Vector3(0.62, 0.95, 3.4)); tm.setMatrixAt(i * 2, m4); tm.setColorAt(i * 2, cc.setHex(col));
        m4.compose(new THREE.Vector3(cw.x, 0.45, cw.z), new THREE.Quaternion().setFromAxisAngle(Yax, ry ? 0 : Math.PI / 2), new THREE.Vector3(0.62, 0.8, 0.9)); tm.setMatrixAt(i * 2 + 1, m4); tm.setColorAt(i * 2 + 1, cc.setHex(0xe2e8f0)); });
      tm.castShadow = true; world.add(tm);
      // hangar staff car parks along the service road
      const staff = [];
      SV.staffLots.forEach(P => { box((P.x1 + P.x2) / 2, P.y, P.x2 - P.x1, 7, 0.07, lotMat); for (let x = P.x1 + 1.5; x < P.x2 - 1; x += 1.5) if (rt() < 0.75) staff.push([x, P.y]); });
      const sm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.55, 1.15), new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.3 }), staff.length);
      staff.forEach(([x, y], i) => { const w = W(x, y); m4.makeTranslation(w.x, 0.35, w.z); sm.setMatrixAt(i, m4); sm.setColorAt(i, cc.setHex(tcol[Math.floor(rt() * tcol.length)])); }); world.add(sm);
      // fuel farm: bunded tank groups, pump house, truck loading rack; feeds the stand hydrants by underground pipeline
      const FF = SV.fuelFarm, white = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5, metalness: 0.3 });
      box((FF.x1 + FF.x2) / 2, (FF.y1 + FF.y2) / 2, FF.x2 - FF.x1, FF.y2 - FF.y1, 0.06, new THREE.MeshStandardMaterial({ color: 0x9a9585, roughness: 1 }));
      const cols = 4, rows = 2, cw = (FF.x2 - FF.x1 - 70) / cols, rh = (FF.y2 - FF.y1) / rows;
      for (let rI = 0; rI < rows; rI++) for (let cI = 0; cI < cols; cI++) {
        const cx = FF.x1 + 70 + cw * (cI + 0.5), cy = FF.y1 + rh * (rI + 0.5), R = Math.min(cw, rh) * 0.36, w = W(cx, cy);
        const t = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 6, 28), white); t.position.set(w.x, 3, w.z); t.castShadow = true; world.add(t);
        info(t, { title: 'Fuel farm', tag: 'Jet fuel', rows: () => { const n = depsToday(); return ['8 tanks · about 160,000 m³ of jet fuel (about a week\'s supply)', 'Today\'s ' + n + ' departures will burn about ' + Math.round(n * 55 / 1000) + ',000 t', 'Feeds the stand hydrants by underground pipeline; fuel trucks fill at the loading rack']; } });
        const roof = new THREE.Mesh(new THREE.ConeGeometry(R + 0.2, 1.4, 28), white); roof.position.set(w.x, 6.7, w.z); world.add(roof);
        [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([sx, sy]) => box(cx + sx * cw / 2, cy + sy * rh / 2, sx ? 0.8 : cw, sy ? 0.8 : rh, 0.9, concrete));   // bund walls
      }
      box(FF.x1 + 22, FF.y1 + 30, 26, 16, 3.6, concrete); box(FF.x1 + 22, FF.y1 + 30, 27, 17, 0.4, roofMatBase, 3.6);       // pump house
      box(FF.x1 + 22, FF.y2 - 32, 30, 14, 0.4, roofMatBase, 3.2);                                                            // loading rack canopy
      [-10, 0, 10].forEach(o => box(FF.x1 + 22 + o, FF.y2 - 32, 0.6, 0.6, 3.2, concrete));
      road([[SV.feederX, SV.yard.y1], [SV.feederX, FF.y2 + (SV.fuelRing || 0)]], 7, 1);
      // fuel farm ring road, loading-rack spur, and the airside fuel road for the bowsers (through a security gate)
      if (SV.fuelRing) {
        const o = SV.fuelRing, r = [[FF.x1 - o, FF.y2 + o], [FF.x2 + o, FF.y2 + o], [FF.x2 + o, FF.y1 - o], [FF.x1 - o, FF.y1 - o], [FF.x1 - o, FF.y2 + o]];
        road(r, 6, 2, undefined, false);
        road([[FF.x1 - o, SV.fuelRack.y], [FF.x1 + 40, SV.fuelRack.y]], 6, 1, undefined, false);
        for (let k = 0; k < 3; k++) box(FF.x1 + 12 + k * 10, SV.fuelRack.y, 1.1, 3.6, 1.2, new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.5 }));   // bowsers filling at the rack
      }
      if (SV.fuelRoad) {
        TF('cargo', 'all', 3, 0.15, { twoWay: true, truck: true }); road(SV.fuelRoad, 7, 2, undefined, false);
        const [gx, gy] = SV.fuelGate, gm = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 });
        info(box(gx + 7, gy, 5, 6, 2.6, gm), { title: 'Airside security gate', tag: 'Fuel', rows: ['Fuel bowsers from the fuel farm are checked here before they drive onto the apron', 'Hydrant dispensers and bowsers then follow the apron service roads to the stands'] });
        box(gx + 7, gy, 5.6, 6.6, 0.3, roofMatBase, 2.6); box(gx, gy, 9, 0.35, 0.35, new THREE.MeshBasicMaterial({ color: 0xf8fafc }), 1.1);   // barrier arm
      }
      // cargo terminal: truck court at the landside docks + the airside vehicle gate at the west end
      if (SV.cargoCourt) {
        const C = SV.cargoCourt; box((C.x1 + C.x2) / 2, (C.y1 + C.y2) / 2, C.x2 - C.x1, C.y2 - C.y1, 0.08, lotMat);
        for (let x = C.x1 + 6; x < C.x2 - 2; x += 9) box(x + 4.5, (C.y1 + C.y2) / 2, 0.25, C.y2 - C.y1 - 1, 0.1, MARK.white);   // dock bay lines
        TF('cargo', 'all', 2, 0.1, { twoWay: true, truck: true }); road(SV.cargoGate, 7, 2, undefined, false);
        const [a, b] = SV.cargoGate;
        info(box(a[0] - 7, (a[1] + b[1]) / 2, 5, 5, 2.6, new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 })), { title: 'Cargo airside gate', tag: 'Cargo', rows: ['ULD tractors, dollies and cargo staff between the landside road and the cargo apron', 'Trucks stay landside at the docks behind the terminal'] });
      }
      // link road between the JAL and ANA hangars, crossing the taxiway link at grade (stop bars both sides)
      if (SV.hangarLink) {
        const H = SV.hangarLink; road([[H.x1, H.y], [H.x2, H.y]], 5, 2, undefined, false);
        H.cross.forEach(x => box(x, H.y, 0.5, 5, 0.12, MARK.white));
        H.cross.forEach((x, i) => { const sx = x + (i ? 2.5 : -2.5); box(sx, H.y - 3.4, 0.25, 0.25, 2.2, new THREE.MeshStandardMaterial({ color: 0x9ca3af })); box(sx, H.y - 3.4, 1.2, 0.2, 1.2, new THREE.MeshBasicMaterial({ color: 0xdc2626 }), 2.2); });
      }
      // de-icing pads by the runway ends: bays with spray trucks, a control booth and glycol tanks
      const padMat = new THREE.MeshStandardMaterial({ color: 0x7c8287, roughness: 0.9 }), yel = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      const truckMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 });
      SV.deice.forEach(P => {
        const cx = (P.x1 + P.x2) / 2, cy = (P.y1 + P.y2) / 2, wv = P.x2 - P.x1, hv = P.y2 - P.y1, vert = hv > wv;
        info(box(cx, cy, wv, hv, 0.1, padMat), { title: 'De-icing pad', tag: 'Winter ops', rows: () => { const t = state.weather ? state.weather.temp : null; return [P.bays + ' bays · aircraft are sprayed here on the way to the runway', t == null ? 'Used when it\'s near freezing' : t <= 3 ? 'In use now — it\'s ' + Math.round(t) + '°C' : 'Not needed now — it\'s ' + Math.round(t) + '°C (used at 3°C and below)']; } });
        for (let k = 0; k < P.bays; k++) {
          const bx = vert ? cx : P.x1 + wv * (k + 0.5) / P.bays, by = vert ? P.y1 + hv * (k + 0.5) / P.bays : cy, bw = vert ? wv - 10 : wv / P.bays - 8, bh = vert ? hv / P.bays - 8 : hv - 10;
          [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([sx, sy]) => box(bx + sx * bw / 2, by + sy * bh / 2, sx ? 0.5 : bw, sy ? 0.5 : bh, 0.03, yel, 0.1));
          [-1, 1].forEach(sd => { const tx = vert ? bx + sd * (bw / 2 - 3) : bx + sd * (bw / 2 - 4), ty = vert ? by + sd * (bh / 2 - 4) : by + sd * (bh / 2 - 3);
            box(tx, ty, 1.2, 3.0, 1.2, truckMat, 0.1); box(tx, ty + (vert ? 0 : 0.6), 0.35, 2.6, 0.35, truckMat, 2.2); box(tx, ty, 0.9, 0.9, 0.8, new THREE.MeshStandardMaterial({ color: 0xe5e7eb }), 1.3); });              // truck + boom
        }
        const bxo = vert ? P.x2 + 6 : P.x1 + 8, byo = vert ? P.y1 + 8 : P.y2 + 6;
        box(bxo, byo, 4, 4, 2.4, concrete); box(bxo, byo, 4.4, 4.4, 1.3, new THREE.MeshStandardMaterial({ color: 0x9cc7e6, transparent: true, opacity: 0.7 }), 2.4);
        [0, 1].forEach(i => { const g = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 4, 16), white), q = W(bxo + (vert ? 0 : 6 + i * 4), byo + (vert ? 6 + i * 4 : 0)); g.position.set(q.x, 2, q.z); world.add(g); });
      });
    }
    [[roadG, asphalt], [lineG, MARK.white], [sideG, deckSide], [pierG, concrete]].forEach(([G, m]) => { if (G.length) world.add(new THREE.Mesh(mergeGeometries(G), m)); });
    // ── Support facilities: satellite fire stations, flight kitchen, baggage centre, ground-equipment depots, engine
    //    run-up pen, government offices + utilities by the office loop, staff car parks, staff bus stops ──
    {
      roadG.length = 0; lineG.length = 0; sideG.length = 0; pierG.length = 0;
      const SP = LS.support, wall = new THREE.MeshStandardMaterial({ color: 0xd9dde1, roughness: 0.65 }), redM = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5 });
      const lotM = new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.95 }), padM = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.9 });
      const bld = (x, y, w, d, h, data, mat = wall) => { const m = box(x, y, w, d, h, mat); box(x, y, w + 1, d + 1, 0.4, roofMatBase, h); return data ? info(m, data) : m; };
      const vehicles = [], rv = rng(83), add = (x, y, l, wd, ht, col, ry = 0) => vehicles.push([x, y, l, wd, ht, col, ry]);
      // fire stations: doors toward the taxiway they drive out onto, a concrete apron to it
      SP.fire.forEach(f => {
        const ew = f.face === 'e' || f.face === 'w', s = f.face === 'e' || f.face === 's' ? 1 : -1, w = ew ? 22 : 40, d = ew ? 40 : 22;
        bld(f.x, f.y, w, d, 5.5, { title: 'Fire & rescue station', tag: 'Satellite', rows: ['Crash tenders on the taxiway in seconds', 'Covers ' + f.covers, 'Every runway end within 3 minutes, with the main station by ATC'] });
        for (let k = -2; k <= 2; k++) box(ew ? f.x + s * (w / 2 + 0.15) : f.x + k * 7.5, ew ? f.y + k * 7.5 : f.y + s * (d / 2 + 0.15), ew ? 0.3 : 6, ew ? 6 : 0.3, 4.2, redM);
        box(ew ? f.x - s * 6 : f.x + 14, ew ? f.y - 14 : f.y - s * 6, 3, 3, 11, redM);                                             // hose tower
        const ax = ew ? (f.x + s * w / 2 + f.apron * s / 2) : f.x, ay = ew ? f.y : (f.y + s * d / 2 + f.apron * s / 2);
        box(ax, ay, ew ? f.apron : w, ew ? d : f.apron, 0.08, padM);
        for (let k = -1; k <= 1; k++) add(ew ? f.x + s * (w / 2 + 3) : f.x + k * 9, ew ? f.y + k * 9 : f.y + s * (d / 2 + 3), 2.4, 0.75, 0.9, 0xdc2626, ew ? Math.PI / 2 : 0);
      });
      // east support area (south of T1, west of where the third way comes up): access road off the T1 arrivals road
      noPier.push(p => Math.abs(p[0] - SP.eastRoad[0][0]) < 9 && p[1] > 495 && p[1] < 790);
      TF('east', 'all', 2.5, 0.35, { twoWay: true, bus: true }); road(SP.eastRoad, 7, 2);
      const K = SP.kitchen; bld(K.x, K.y, K.w, K.d, 5, { title: 'Flight kitchen', tag: 'Catering', rows: () => { const n = depsToday(); return ['About ' + (n * 220).toLocaleString() + ' meals for today\'s ' + n + ' departures', 'Catering trucks load here and drive straight to the stands']; } });
      for (let x = K.x - K.w / 2 + 5; x < K.x + K.w / 2 - 3; x += 7) { box(x, K.y + K.d / 2 + 0.8, 3.4, 1.6, 2.4, wall); if (rv() < 0.6) add(x, K.y + K.d / 2 + 3, 1.4, 0.6, 1.2, 0xf8fafc, 0); }
      const B = SP.baggage; bld(B.x, B.y, B.w, B.d, 6.5, { title: 'Baggage sorting centre', tag: 'Baggage', rows: ['Early bags and transfer bags for T1 · T2 and T3', 'Linked to the terminals by a conveyor tunnel'] });
      // ground-equipment depots: a lot full of tugs, carts, loaders and buses, plus a workshop
      SP.depots.forEach(G => {
        box(G.x, G.y, G.w, G.d, 0.07, lotM); bld(G.sx, G.sy, G.sw, G.sd, 4.2, { title: 'Ground equipment depot', tag: 'GSE', rows: ['Tugs, baggage carts, belt loaders, catering trucks and apron buses park and get serviced here between turnarounds'] });
        for (let x = G.x - G.w / 2 + 2; x < G.x + G.w / 2 - 1; x += 2.2) for (let y = G.y - G.d / 2 + 3; y < G.y + G.d / 2 - 2; y += 5) {
          const r = rv(); if (r < 0.3) continue;
          if (r < 0.5) add(x, y, 0.8, 0.45, 0.45, 0xf5f5f4); else if (r < 0.7) add(x, y, 0.85, 0.5, 0.4, 0x1e3a8a); else if (r < 0.85) add(x, y, 2.2, 0.45, 0.5, 0x6b7280); else add(x, y, 1.7, 0.95, 0.45, 0xfacc15);
        }
      });
      road([[SP.depots[0].x, SP.depots[0].y + SP.depots[0].d / 2], [SP.depots[0].x, LS.atc.roadY]], 6, 1);                 // west depot ↔ ATC access road
      // engine run-up pen beside the hangars: three blast walls, open to a stub taxiway from the runway-5 parallel
      const RU = SP.runup, taxM = new THREE.MeshStandardMaterial({ color: 0x8e9499, roughness: 0.9 });
      box(RU.x, (RU.y + RU.d / 2 + RU.stubTo) / 2, 11, RU.stubTo - (RU.y + RU.d / 2), 0.1, taxM);
      box(RU.x, (RU.y + RU.d / 2 + RU.stubTo) / 2, 0.3, RU.stubTo - (RU.y + RU.d / 2), 0.02, new THREE.MeshBasicMaterial({ color: 0xfacc15 }), 0.11);
      box(RU.x, RU.y, RU.w, RU.d, 0.1, taxM);
      const bw = new THREE.MeshStandardMaterial({ color: 0x7b848c, roughness: 0.6, metalness: 0.4 });
      info(box(RU.x, RU.y - RU.d / 2, RU.w, 1.2, 4.5, bw), { title: 'Engine run-up pen', tag: 'Maintenance', rows: ['Blast-walled pad for full-power engine tests after hangar work, away from the terminals'] });
      [-1, 1].forEach(sd => box(RU.x + sd * RU.w / 2, RU.y, 1.2, RU.d, 4.5, bw));
      // government offices + utilities beside the office loop, on their own access road
      TF('east', 'all', 2.5, 0.25, { twoWay: true, bus: true }); road(SP.northRoad[0], 8, 2);
      TF('east', 'all', 2.5, 0.2, { twoWay: true }); road(SP.northRoad[1], 8, 2);
      SP.gov.forEach((g, k) => { const m = box(g.x, g.y, g.w, g.d, g.floors * 1.6, new THREE.MeshStandardMaterial({ color: g.tint, roughness: 0.4, metalness: 0.3 })); box(g.x, g.y, g.w + 1, g.d + 1, 0.4, roofMatBase, g.floors * 1.6);
        box(g.x, g.y + g.d / 2 + 0.1, g.w * 0.9, 0.2, g.floors * 1.6 - 1, new THREE.MeshStandardMaterial({ color: 0x9cc7e6, roughness: 0.15, metalness: 0.6, emissive: 0xfff1d0, emissiveIntensity: 0 }), 0.5);
        info(m, { title: g.name, tag: 'Government', rows: g.rows }); });
      const U = SP.utilities, white = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5, metalness: 0.3 }), steel = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.5, metalness: 0.6 });
      const P = U.power; bld(P.x, P.y, P.w, P.d, 8, { title: 'Power & heat plant', tag: 'Utilities', rows: ['Gas turbines making electricity, heating and cooling for the terminals', 'Backed up by the grid and the substation next door'] });
      [-1, 1].forEach(sd => { const st = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 22, 14), white), q = W(P.x + sd * P.w / 4, P.y - P.d / 2 + 6); st.position.set(q.x, 11, q.z); st.castShadow = true; world.add(st); });
      for (let k = 0; k < 4; k++) box(P.x - P.w / 2 + 10 + k * 14, P.y + P.d / 2 - 8, 10, 10, 4, steel);                     // cooling units
      const S = U.substation; box(S.x, S.y, S.w, S.d, 0.08, new THREE.MeshStandardMaterial({ color: 0xa8a29e, roughness: 1 }));
      info(box(S.x - S.w / 2 + 10, S.y, 14, 10, 3.5, wall), { title: 'Electrical substation', tag: 'Utilities', rows: ['Two independent grid feeds, so no terminal or runway light goes dark'] });
      for (let x = S.x - S.w / 2 + 24; x < S.x + S.w / 2 - 4; x += 10) for (let y = S.y - S.d / 2 + 8; y < S.y + S.d / 2 - 4; y += 12) { box(x, y, 4, 3, 3.2, steel); box(x, y, 0.4, 0.4, 7, steel); }
      const Wt = U.water; bld(Wt.x - Wt.w / 2 + 12, Wt.y, 20, 16, 4, { title: 'Water treatment works', tag: 'Utilities', rows: ['Treats the airport\'s waste water and recycles it for toilets, cooling and irrigation'] });
      [0, 1, 2].forEach(i => { const t = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 2.2, 32), new THREE.MeshStandardMaterial({ color: 0x4f7a8c, roughness: 0.3 })), q = W(Wt.x + 2 + i * 20, Wt.y + (i % 2 ? 10 : -8)); t.position.set(q.x, 1.1, q.z); world.add(t);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(9, 0.4, 6, 32), concrete); rim.rotation.x = Math.PI / 2; rim.position.set(q.x, 2.2, q.z); world.add(rim); });
      const Ws = U.waste; bld(Ws.x, Ws.y, Ws.w, Ws.d, 7, { title: 'Waste & recycling centre', tag: 'Utilities', rows: ['Sorts and recycles waste from the aircraft cabins, terminals and hotels', 'Burns what can\'t be recycled for heat'] });
      { const st = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.6, 20, 14), white), q = W(Ws.x + Ws.w / 2 - 6, Ws.y - Ws.d / 2 + 6); st.position.set(q.x, 10, q.z); world.add(st); }
      // staff car parks + staff bus stops (the staff shuttles run on the service roads)
      SP.staffLots.forEach(Lt => { info(box(Lt.x, Lt.y, Lt.w, Lt.d, 0.07, lotM), { title: 'Staff car park', tag: 'Staff', rows: ['Staff shuttles run from here to the terminals, cargo area and hangars'] });
        for (let x = Lt.x - Lt.w / 2 + 1.5; x < Lt.x + Lt.w / 2 - 1; x += 1.5) for (let y = Lt.y - Lt.d / 2 + 3; y < Lt.y + Lt.d / 2 - 2; y += 5) if (rv() < 0.7) add(x, y, 1.15, 0.5, 0.55, [0xf2f2f2, 0x1f2937, 0x9ca3af, 0x1e3a8a, 0xb91c1c][Math.floor(rv() * 5)], Math.PI / 2); });
      SP.busStops.forEach(([x, y]) => { info(box(x, y, 5, 1.6, 0.25, roofMatBase, 2.4), { title: 'Staff bus stop', tag: 'Staff', rows: ['Staff shuttle every 10 minutes, around the clock'] }); box(x - 2.2, y, 0.25, 0.25, 2.4, concrete); box(x + 2.2, y, 0.25, 0.25, 2.4, concrete); });
      // driveways: every building off the main roads gets its own access road
      (SP.drives || []).forEach(d => { TF('east', 'all', 2.5, 0.06, { twoWay: true }); road(d, 6, 2, undefined, false); });
      const vg = new THREE.BoxGeometry(1, 1, 1), vm = new THREE.InstancedMesh(vg, new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.3 }), vehicles.length), m4 = new THREE.Matrix4(), cc = new THREE.Color(), Yv = new THREE.Vector3(0, 1, 0);
      vehicles.forEach(([x, y, l, wd, ht, col, ry], i) => { const w = W(x, y); m4.compose(new THREE.Vector3(w.x, ht / 2 + 0.1, w.z), new THREE.Quaternion().setFromAxisAngle(Yv, ry), new THREE.Vector3(wd, ht, l)); vm.setMatrixAt(i, m4); vm.setColorAt(i, cc.setHex(col)); });
      vm.castShadow = true; world.add(vm);
      [[roadG, asphalt], [lineG, MARK.white], [sideG, deckSide], [pierG, concrete]].forEach(([G, m]) => { if (G.length) world.add(new THREE.Mesh(mergeGeometries(G), m)); });
    }
    // ── Extra facilities: airline training centres, operations centre + airport HQ, VIP buildings, mail + courier hubs,
    //    crew hotels, business jet centre, fire training ground, snow depot, heliport, aircraft wash pad ──
    if (LS.facilities) {
      roadG.length = 0; lineG.length = 0; sideG.length = 0; pierG.length = 0;
      const F = LS.facilities, rf = rng(57), vehicles = [], add = (x, y, l, wd, ht, col, ry = 0) => vehicles.push([x, y, l, wd, ht, col, ry]);
      const wallM = new THREE.MeshStandardMaterial({ color: 0xd9dde1, roughness: 0.65 }), lotM = new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.95 });
      const padM = new THREE.MeshStandardMaterial({ color: 0xa3a8ad, roughness: 0.9 }), steelM = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.5, metalness: 0.6 });
      const whiteM = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45, metalness: 0.2 }), yelM = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      const glassF = new THREE.MeshStandardMaterial({ color: 0x9cc7e6, roughness: 0.15, metalness: 0.6, emissive: 0xfff1d0, emissiveIntensity: 0 }); nightMats.push([glassF, 0, 0.5]);
      const cyl = (x, y, r, h, mat, y0 = 0, seg = 24) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat), q = W(x, y); m.position.set(q.x, y0 + h / 2, q.z); m.castShadow = true; world.add(m); return m; };
      // windowed block (offices, hotels): window grid or ribbon windows, lit at night
      const winMat = (tint, seed, ribbon, w, floors) => {
        const tex = canvasTex(256, 256, c => { c.fillStyle = tint; c.fillRect(0, 0, 256, 256);
          for (let yy = 0; yy < 8; yy++) { if (ribbon) { c.fillStyle = 'rgba(18,28,42,.62)'; c.fillRect(0, yy * 32 + 8, 256, 16); }
            else for (let xx = 0; xx < 8; xx++) { c.fillStyle = 'rgba(20,30,45,.55)'; c.fillRect(xx * 32 + 4, yy * 32 + 6, 24, 18); } } });
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(Math.max(1, w / 10), Math.max(1, floors / 8));
        const lt = canvasTex(256, 256, c => { c.fillStyle = '#000'; c.fillRect(0, 0, 256, 256); const r = rng(seed);
          for (let yy = 0; yy < 8; yy++) for (let xx = 0; xx < 8; xx++) if (r() < 0.5) { c.fillStyle = r() < 0.5 ? '#ffe2a0' : '#fff6e0'; c.fillRect(xx * 32 + 4, yy * 32 + 8, 24, 16); } });
        lt.wrapS = lt.wrapT = THREE.RepeatWrapping; lt.repeat.copy(tex.repeat);
        const m = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: lt, emissive: 0xffffff, emissiveIntensity: 0.04, roughness: 0.25, metalness: 0.5 }); nightMats.push([m, 0.04, 1.0]); return m;
      };
      const tower = (o, FH, data, ribbon = true, y0 = 0) => { const H = o.floors * FH; info(box(o.x, o.y, o.w, o.d, H, winMat(o.tint || '#a9b8c6', Math.round(Math.abs(o.x * 7 + o.y)), ribbon, o.w, o.floors), y0), data); box(o.x, o.y, o.w + 0.8, o.d + 0.8, 0.5, roofMatBase, y0 + H); return H; };
      const shed = (x, y, w, d, h, data, mat = wallM) => { const m = box(x, y, w, d, h, mat); box(x, y, w + 1, d + 1, 0.4, roofMatBase, h); return data ? info(m, data) : m; };
      const sign = (text, x, y, w, h, y0, rotY = 0, bg = '#0f2747', fg = '#ffffff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: signTex(text, 2048, 200, bg, fg) })), q = W(x, y); m.position.set(q.x, y0, q.z); m.rotation.y = rotY; world.add(m); return m; };
      const roofLogo = (airline, x, y, w, y0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.MeshBasicMaterial({ map: logoTex(airline) })), q = W(x, y); m.rotation.x = -Math.PI / 2; m.position.set(q.x, y0, q.z); world.add(m); };
      const drive = (pts, w = 6) => { TF('east', 'all', 2.5, 0.06, { twoWay: true }); road(pts, w, 2, undefined, false); };

      // airline training centres: classroom / cabin-crew tower on a podium + a simulator hall with the simulator bays on the roof
      (F.training || []).forEach(T => {
        const M = T.main, S = T.sim, ana = T.airline === 'ANA';
        box(M.x, M.y, M.w, M.d, 4, wallM); box(M.x, M.y, M.w + 1, M.d + 1, 0.4, roofMatBase, 4);
        box(M.x, M.y + M.d / 2 + 0.1, M.w * 0.9, 0.2, 3, glassF, 0.4); box(M.x, M.y - M.d / 2 - 0.1, M.w * 0.9, 0.2, 3, glassF, 0.4);
        const H = tower({ x: M.x, y: M.y, w: M.w * 0.7, d: M.d * 0.5, floors: M.floors, tint: ana ? '#9fb7d4' : '#d6dbe0' }, 1.7,
          { title: T.airline + ' training centre', tag: T.airline, rows: ['Pilot, cabin crew, engineer and ground staff training for ' + T.airline + ' group', 'Cabin mock-ups with real doors and slides, a ditching pool and a fire trainer', 'Crews of ' + (ana ? 'T2 and the T3 north half' : 'T1 and the T3 south half') + ' are a few minutes away'] }, true, 4.4);
        roofLogo(T.airline, M.x, M.y, M.w * 0.6, 4.4 + H + 0.6);
        sign(T.airline + ' TRAINING CENTER', M.x, M.y + M.d / 2 + 0.3, M.w * 0.8, M.w * 0.08, 3.2, 0, ana ? '#13448f' : '#ffffff', ana ? '#ffffff' : '#c8102e');
        shed(S.x, S.y, S.w, S.d, S.h, { title: T.airline + ' flight simulator hall', tag: T.airline, rows: [S.bays + ' full-flight simulators: ' + (ana ? '787, 777, A320 / A321 and Dash 8' : '787, A350, 737 and E190'), 'Each sits on a six-legged motion platform under its own bay', 'Runs day and night: pilots train every six months'] });
        for (let i = 0; i < S.bays; i++) { const cols = S.bays / 2, cx = S.x - S.w / 2 + 8 + (i % cols) * ((S.w - 16) / (cols - 1)), cy = S.y + (i < cols ? -1 : 1) * S.d / 4;
          box(cx, cy, 8, 9, 3.2, whiteM, S.h + 0.4); box(cx, cy, 4, 4, 1.2, steelM, S.h + 3.6); }
        roofLogo(T.airline, S.x, S.y, S.w * 0.35, S.h + 5);
        // a fuselage section outside: the cabin-crew evacuation trainer
        const fx = S.x, fy = S.y + (S.y < 300 ? S.d / 2 + 9 : -S.d / 2 - 9), fu = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 16, 20), whiteM), q = W(fx, fy);
        fu.rotation.z = Math.PI / 2; fu.position.set(q.x, 1.6, q.z); fu.castShadow = true; info(fu, { title: 'Evacuation trainer', tag: T.airline, rows: ['A real fuselage section: cabin crew practise opening doors and sliding out in smoke'] }); world.add(fu);
      });

      // airport operations centre + airport company HQ on the new east drive
      if (F.aoc) {
        const A = F.aoc, ex = F.eastDrive[1][0];
        TF('east', 'all', 2.5, 0.15, { twoWay: true, bus: true }); road(F.eastDrive, 8, 2, undefined, false);
        const hh = tower({ ...A.hq, tint: '#8fa6bd' }, 1.6, { title: 'Airport company headquarters', tag: 'Airport', rows: [A.hq.floors + ' floors · the company that owns and runs the airport', 'Planning, engineering, finance and the shops and car parks business'] });
        sign('TOKYO MEGA HUB', A.hq.x, A.hq.y + A.hq.d / 2 + 0.6, A.hq.w * 0.9, A.hq.w * 0.1, hh - 2, 0);
        const O = A.ops, oh = O.floors * 1.7;
        info(box(O.x, O.y, O.w, O.d, oh, wallM), { title: 'Airport operations centre', tag: 'Airport', rows: ['24-hour control room: gate and stand allocation, the airfield, baggage, trains and terminal systems', 'Security control room watching every camera on the site', 'Emergency coordination centre for the fire service, police and airlines'] });
        box(O.x, O.y, O.w + 1, O.d + 1, 0.4, roofMatBase, oh);
        [[0, 1], [0, -1]].forEach(([, sd]) => box(O.x, O.y + sd * (O.d / 2 + 0.1), O.w * 0.94, 0.2, oh * 0.5, glassF, oh * 0.35));
        [[1, 0], [-1, 0]].forEach(([sd]) => box(O.x + sd * (O.w / 2 + 0.1), O.y, 0.2, O.d * 0.94, oh * 0.5, glassF, oh * 0.35));
        [[-20, -25], [8, -28], [28, 20]].forEach(([dx, dy], i) => { box(O.x + dx, O.y + dy, 1, 1, 3, steelM, oh + 0.4); const d = new THREE.Mesh(new THREE.SphereGeometry(i === 2 ? 4 : 2.6, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), whiteM), q = W(O.x + dx, O.y + dy); d.position.set(q.x, oh + 0.4, q.z); world.add(d); });
        box(O.x, 456, O.w, 20, 0.07, lotM);
        for (let x = O.x - O.w / 2 + 2; x < O.x + O.w / 2 - 1; x += 1.5) for (const y of [451, 461]) if (rf() < 0.7) add(x, y, 1.15, 0.5, 0.55, [0xf2f2f2, 0x1f2937, 0x9ca3af, 0x1e3a8a][Math.floor(rf() * 4)], Math.PI / 2);
        drive([[A.hq.x + A.hq.w / 2, A.hq.y], [ex - 3, A.hq.y]]); drive([[O.x + O.w / 2, O.y], [ex - 3, O.y]]); drive([[O.x + O.w / 2, 456], [ex - 3, 456]]);
      }

      // VIP / state guest buildings: a low stone pavilion in a walled garden, with a motorcade porch toward the road
      (F.vip || []).forEach(V => {
        const rx = V.where === 'T6' ? F.westStreet[1][0] : F.eastDrive[1][0], s = Math.sign(rx - V.x);
        const stone = new THREE.MeshStandardMaterial({ color: 0xe7e2d6, roughness: 0.7 }), lawn = new THREE.MeshStandardMaterial({ color: 0x4f7d3a, roughness: 1 });
        box(V.x, V.y, V.w + 16, V.d + 16, 0.08, lawn); [[0, 1], [0, -1]].forEach(([, sd]) => box(V.x, V.y + sd * (V.d / 2 + 8), V.w + 16, 0.5, 1.4, stone));
        box(V.x - s * (V.w / 2 + 8), V.y, 0.5, V.d + 16, 1.4, stone);
        info(box(V.x, V.y, V.w, V.d, 3.4, stone), { title: 'VIP & state guest building · ' + V.where, tag: 'VIP', rows: ['For heads of state, royalty and government delegations', 'Motorcades drive in here and straight out to the aircraft on the apron', 'Reception rooms, private lounges and a press room'] });
        box(V.x, V.y, V.w + 8, V.d + 8, 0.7, new THREE.MeshStandardMaterial({ color: 0xb9b2a4, roughness: 0.6, metalness: 0.2 }), 3.4); box(V.x, V.y, V.w * 0.4, V.d * 0.4, 0.3, glassF, 4.1);
        sign('VIP', V.x + s * (V.w / 2 + 0.3), V.y, V.d * 0.3, V.d * 0.1, 2.6, s * Math.PI / 2, '#1f2937', '#e7d9b0');
        [[0, 1], [0, -1]].forEach(([, sd]) => box(V.x, V.y + sd * (V.d / 2 + 0.1), V.w * 0.9, 0.2, 2.6, glassF, 0.4));
        const px = V.x + s * (V.w / 2 + 6); box(px, V.y, 12, 16, 0.5, stone, 3.2); [-6, 6].forEach(o => box(px + s * 5, V.y + o, 0.6, 0.6, 3.2, stone));
        box(px, V.y, 12, 14, 0.06, lotM); for (let k = 0; k < 3; k++) add(px - s * 2 + k * s * 0 , V.y - 4 + k * 4, 1.5, 0.55, 0.55, 0x111827, Math.PI / 2);
        drive([[px + s * 6, V.y], [rx - s * 3.5, V.y]]);
      });

      // west street: mail + courier hubs along it, then the crew hotels and the T6 VIP building
      if (F.westStreet) { TF('west', 'all', 2.5, 0.2, { twoWay: true, truck: true }); road(F.westStreet, 8, 2, undefined, false); }
      const sy = F.westStreet ? F.westStreet[0][1] : 28;
      (F.couriers || []).forEach(Cr => {
        const top = Cr.y - Cr.d / 2, fg = { DHL: '#d40511', UPS: '#ffb500' }[Cr.by] || '#ffffff';
        shed(Cr.x, Cr.y, Cr.w, Cr.d, 6.5, { title: Cr.name, tag: 'Mail & courier', rows: ['Run by ' + Cr.by, ...Cr.rows] });
        box(Cr.x, Cr.y, Cr.w + 1.2, Cr.d + 1.2, 0.5, new THREE.MeshStandardMaterial({ color: Cr.col, roughness: 0.6 }), 4.8);
        sign(Cr.by.toUpperCase(), Cr.x, top - 0.7, Cr.w * 0.55, Cr.w * 0.06, 3.4, Math.PI, Cr.col, fg);
        box(Cr.x, (top + sy + 4) / 2, Cr.w, top - sy - 4, 0.07, lotM);
        for (let x = Cr.x - Cr.w / 2 + 4; x < Cr.x + Cr.w / 2 - 3; x += 6) { box(x, top - 0.8, 3.2, 1.6, 2.4, wallM); if (rf() < 0.6) add(x, top - 5, 4.2, 1.0, 1.3, rf() < 0.5 ? 0xf8fafc : new THREE.Color(Cr.col).getHex()); }
      });
      (F.crewHotels || []).forEach((h, k) => {
        box(h.x, h.y, h.w, h.d, 3.6, wallM); box(h.x, h.y, h.w + 1, h.d + 1, 0.4, roofMatBase, 3.6);
        tower({ x: h.x, y: h.y, w: h.w - 14, d: h.d - 12, floors: h.floors, tint: h.tint }, 1.9, { title: 'Crew hotel ' + (k + 1) + ' · T6 side', tag: 'Hotel', rows: [h.floors + ' floors · about ' + (Math.round(h.floors * ((h.w - 14) + (h.d - 12)) * 2 / 4.5 / 10) * 10) + ' rooms', 'Pilots and cabin crew resting between flights (ANA, JAL and the foreign airlines)', 'Quiet, blackout rooms; crew buses to every terminal around the clock'] }, false, 3.6);
        const rx = F.westStreet[1][0], s = Math.sign(rx - h.x); drive([[h.x + s * h.w / 2, h.y], [rx - s * 4, h.y]]);
        add(h.x + s * (h.w / 2 + 3), h.y - 6, 3.2, 1.0, 1.2, 0x0b3d91, 0); add(h.x + s * (h.w / 2 + 3), h.y + 6, 3.2, 1.0, 1.2, 0xe5e7eb, 0);
      });
      if (F.westStreet) { const [ex, ey] = F.westStreet[F.westStreet.length - 1]; const m = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 0.12, 28), asphalt), q = W(ex, ey); m.position.set(q.x, 0.1, q.z); world.add(m); }   // turning circle

      // business jet centre: terminal (FBO), two hangars and nose-in stands for private jets
      if (F.bizjet) {
        const B = F.bizjet, P = B.pad;
        box((P.x1 + P.x2) / 2, (P.y1 + P.y2) / 2, P.x2 - P.x1, P.y2 - P.y1, 0.1, new THREE.MeshStandardMaterial({ color: 0x8e9398, roughness: 0.9 }));
        const f = B.fbo; info(box(f.x, f.y, f.w, f.d, 3.4, glassF), { title: 'Business jet terminal', tag: 'Business aviation', rows: ['Private and corporate jets, with their own customs, immigration and security', 'Passengers are driven airside through the west security gate, right up to the aircraft', 'Lounges, crew rest and flight planning'] });
        box(f.x, f.y, f.w + 4, f.d + 4, 0.5, roofMatBase, 3.4); sign('BUSINESS AVIATION', f.x, f.y + f.d / 2 + 2.2, f.w * 0.9, f.w * 0.08, 3.1, 0);
        B.hangars.forEach(H => { info(box(H.x, H.y, H.w, H.d, 6, wallM), { title: 'Business jet hangar', tag: 'Business aviation', rows: ['Heated hangar space and maintenance for visiting private jets'] });
          const a = new THREE.Mesh(new THREE.CylinderGeometry(H.w / 2, H.w / 2, H.d, 24, 1, false, -Math.PI / 2, Math.PI), roofMatBase), q = W(H.x, H.y); a.rotation.x = Math.PI / 2; a.scale.set(1, 1, 0.18); a.position.set(q.x, 6, q.z); world.add(a);
          box(H.x, H.y + H.d / 2 + 0.1, H.w * 0.85, 0.3, 5, new THREE.MeshStandardMaterial({ color: 0x5b6470, roughness: 0.6, metalness: 0.4 })); });
        // simple jet: slim fuselage, swept wings, rear engines and a T-tail (nose toward local +z)
        const jg = [], j = (g, x, y, z) => { g.translate(x, y, z); jg.push(g); };
        { const b = new THREE.CylinderGeometry(0.34, 0.3, 6.2, 12); b.rotateX(Math.PI / 2); j(b, 0, 0.9, 0); const n = new THREE.ConeGeometry(0.34, 1.1, 12); n.rotateX(Math.PI / 2); j(n, 0, 0.9, 3.65);
          const wg = new THREE.ExtrudeGeometry(wingShape(7.2, 1.5, 0.6, 0.9), { depth: 0.08, bevelEnabled: false }); wg.rotateX(Math.PI / 2); j(wg, 0, 0.7, 0.1);
          [-1, 1].forEach(sd => { const e = new THREE.CylinderGeometry(0.22, 0.2, 1.2, 10); e.rotateX(Math.PI / 2); j(e, sd * 0.6, 1.15, -2); });
          j(new THREE.BoxGeometry(0.08, 1.4, 0.9), 0, 1.7, -2.7); const tp = new THREE.ExtrudeGeometry(wingShape(2.6, 0.8, 0.4, 0.4), { depth: 0.06, bevelEnabled: false }); tp.rotateX(Math.PI / 2); j(tp, 0, 2.4, -2.8); }
        const jet = mergeGeometries(jg.map(g => g.index ? g.toNonIndexed() : g)), spots = [];
        B.rows.forEach(y => { for (let i = 0; i < B.n; i++) { const x = B.x0 + i * B.dx; box(x, y + 3, 0.25, 8, 0.02, yelM, 0.11); box(x, y - 1.6, 3, 0.25, 0.02, yelM, 0.11); if (rf() < 0.72) spots.push([x, y + 2]); } });
        const jm = new THREE.InstancedMesh(jet, whiteM, spots.length), m4 = new THREE.Matrix4(), qq = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
        spots.forEach(([x, y], i) => { const q = W(x, y); m4.compose(new THREE.Vector3(q.x, 0, q.z), qq, new THREE.Vector3(1, 1, 1)); jm.setMatrixAt(i, m4); }); jm.castShadow = true;
        info(jm, { title: 'Business jet stands', tag: 'Business aviation', rows: [B.rows.length * B.n + ' stands for private jets (Gulfstream, Global, Falcon and smaller)', spots.length + ' jets parked right now'] }); world.add(jm);
        add(f.x - 8, f.y + f.d / 2 + 6, 1.6, 0.6, 0.55, 0x111827, Math.PI / 2); add(f.x - 2, f.y + f.d / 2 + 6, 1.6, 0.6, 0.55, 0x111827, Math.PI / 2);
      }

      // fire training ground: a scorched pad with a steel mock-up aircraft, a smoke house, water tanks and a control room
      if (F.fireTraining) {
        const FT = F.fireTraining; TF('cargo', 'all', 2, 0.03, { twoWay: true, truck: true }); road(FT.road, 6, 2, undefined, false);
        box(FT.x, FT.y, FT.w, FT.d, 0.1, new THREE.MeshStandardMaterial({ color: 0x45474b, roughness: 1 }));
        const burnt = new THREE.MeshStandardMaterial({ color: 0x3f4349, roughness: 0.7, metalness: 0.5 });
        const fu = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 18, 18), burnt), q = W(FT.x - 8, FT.y); fu.rotation.x = Math.PI / 2; fu.position.set(q.x, 2, q.z); fu.castShadow = true; world.add(fu);
        info(fu, { title: 'Fire training ground', tag: 'Fire & rescue', rows: ['A steel mock-up aircraft set alight with clean-burning gas for crash, fuel and engine fire drills', 'Crews from all four fire stations train here every week', 'Smoke is filtered and the water and foam are caught and treated'] });
        box(FT.x - 8, FT.y, 16, 2.4, 0.2, burnt, 1.8); [-1, 1].forEach(sd => cyl(FT.x - 8 + sd * 4, FT.y - 1, 0.7, 1.8, burnt, 1));
        box(FT.x - 8, FT.y + 8, 0.2, 3, 3, burnt, 2); box(FT.x - 8, FT.y + 8.5, 5, 1.2, 0.15, burnt, 4.4);
        shed(FT.x + FT.w / 2 - 14, FT.y - FT.d / 2 + 10, 18, 12, 4, { title: 'Fire training control room', tag: 'Fire & rescue', rows: ['Instructors light and stop each fire from here'] });
        box(FT.x - FT.w / 2 + 12, FT.y - FT.d / 2 + 14, 10, 10, 12, new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.8 }));   // smoke house
        [0, 1].forEach(i => cyl(FT.x + FT.w / 2 - 10, FT.y + 12 + i * 16, 5, 7, whiteM));
        for (let k = 0; k < 3; k++) add(FT.x + 18 + k * 9, FT.y + FT.d / 2 - 12, 3, 1.1, 1.3, 0xdc2626, 0);
      }

      // snow clearing depot: a long garage, ploughs and sweepers on the yard, de-icer tanks, a stub onto the taxiway
      if (F.snow) {
        const S = F.snow; road(S.stub, 9, 2, undefined, false);
        shed(S.x, S.y, S.w, S.d, 7, { title: 'Snow clearing depot', tag: 'Airfield', rows: ['Snow ploughs, high-speed runway sweepers, blowers and de-icer spray trucks', 'Clears a runway in about 15 minutes, crews on standby all winter', 'Stocks runway de-icer (no salt on an airfield: it corrodes aircraft)'] });
        for (let x = S.x - S.w / 2 + 6; x < S.x + S.w / 2 - 4; x += 9) box(x, S.y + S.d / 2 + 0.1, 6, 0.3, 5, new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6 }));
        box(S.lot.x, S.lot.y, S.lot.w, S.lot.d, 0.07, lotM);
        for (let x = S.lot.x - S.lot.w / 2 + 4; x < S.lot.x + S.lot.w / 2 - 3; x += 5) for (const y of [S.lot.y - 6, S.lot.y + 6]) if (rf() < 0.7) add(x, y, 3.2, 1.2, 1.3, rf() < 0.5 ? 0xf59e0b : 0xfacc15, 0);
        [0, 1].forEach(i => cyl(S.x + S.w / 2 + 8, S.y - 6 + i * 12, 4, 8, whiteM));
      }

      // heliport: two pads, a small terminal + hangar, a parked helicopter, a drive to the service road
      if (F.heli) {
        const Hh = F.heli, pt = canvasTex(256, 256, c => { c.fillStyle = '#8c9298'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#facc15'; c.lineWidth = 12; c.beginPath(); c.arc(128, 128, 110, 0, Math.PI * 2); c.stroke();
          c.fillStyle = '#ffffff'; c.font = '900 150px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('H', 128, 136); });
        Hh.pads.forEach(([x, y]) => { cyl(x, y, Hh.r, 0.3, padM, 0, 40); const m = new THREE.Mesh(new THREE.CircleGeometry(Hh.r - 0.3, 40), new THREE.MeshBasicMaterial({ map: pt })), q = W(x, y); m.rotation.x = -Math.PI / 2; m.position.set(q.x, 0.32, q.z); world.add(m);
          for (let a = 0; a < 12; a++) { const p = W(x + Math.cos(a / 12 * Math.PI * 2) * Hh.r, y + Math.sin(a / 12 * Math.PI * 2) * Hh.r); landLamps.push(p.x, 0.5, p.z); } });
        const bl = Hh.bld; shed(bl.x, bl.y, bl.w, bl.d, 5, { title: 'Heliport', tag: 'Helicopters', rows: ['Two helipads with a small terminal and hangar', 'Air ambulance (doctor heli), police, news and VIP helicopters', 'Helicopter shuttle to central Tokyo in about 20 minutes'] });
        box(bl.x - bl.w / 2 - 0.1, bl.y, 0.3, bl.d * 0.8, 4.2, new THREE.MeshStandardMaterial({ color: 0x5b6470, roughness: 0.6, metalness: 0.4 }));
        box((Hh.pads[0][0] + bl.x) / 2, bl.y, bl.x - Hh.pads[0][0], 4, 0.1, padM); box(Hh.pads[0][0], bl.y, 4, Hh.pads[1][1] - Hh.pads[0][1], 0.1, padM);
        const hg = [], hj = (g, x, y, z) => { g.translate(x, y, z); hg.push(g.index ? g.toNonIndexed() : g); };
        { const b = new THREE.SphereGeometry(1, 16, 12); b.scale(0.9, 0.9, 1.6); hj(b, 0, 1.2, 0.4); const tb = new THREE.CylinderGeometry(0.15, 0.25, 4, 8); tb.rotateX(Math.PI / 2); hj(tb, 0, 1.5, -2.6);
          hj(new THREE.BoxGeometry(0.1, 1.1, 0.7), 0, 2, -4.4); hj(new THREE.BoxGeometry(9, 0.05, 0.35), 0, 2.4, 0.3); hj(new THREE.BoxGeometry(0.35, 0.05, 9), 0, 2.4, 0.3);
          [-1, 1].forEach(sd => hj(new THREE.BoxGeometry(0.1, 0.1, 2.6), sd * 0.8, 0.1, 0.4)); }
        const heli = new THREE.Mesh(mergeGeometries(hg), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4, metalness: 0.3 })), hq = W(...Hh.pads[1]); heli.position.set(hq.x, 0.3, hq.z); heli.rotation.y = 0.6; heli.castShadow = true;
        info(heli, { title: 'Doctor helicopter', tag: 'Helicopters', rows: ['Air ambulance on standby, with a doctor on board'] }); world.add(heli);
        drive(Hh.drive);
      }

      // aircraft wash pad beside the west de-icing pads: wash gantries, drains, a water-recycling building
      if (F.wash) {
        const Wp = F.wash, cx = (Wp.x1 + Wp.x2) / 2, cy = (Wp.y1 + Wp.y2) / 2, w = Wp.x2 - Wp.x1, d = Wp.y2 - Wp.y1;
        info(box(cx, cy, w, d, 0.1, padM), { title: 'Aircraft wash pad', tag: 'Maintenance', rows: ['Aircraft are towed here to be washed and have their engines rinsed (cleaner engines burn less fuel)', 'Every drop of wash water is caught by the drains and recycled', 'Beside the de-icing pads and their drainage'] });
        for (let y = Wp.y1 + 6; y < Wp.y2; y += 12) box(cx, y, w - 4, 0.6, 0.03, new THREE.MeshStandardMaterial({ color: 0x1f2937 }), 0.11);
        [cy - d / 4, cy + d / 4].forEach(gy => { box(Wp.x1 + 2, gy, 1, 1, 9, steelM); box(Wp.x2 - 2, gy, 1, 1, 9, steelM); box(cx, gy, w - 3, 1.2, 1.2, steelM, 9);
          for (let x = Wp.x1 + 5; x < Wp.x2 - 4; x += 4) box(x, gy, 0.5, 0.5, 0.8, new THREE.MeshStandardMaterial({ color: 0x0ea5e9 }), 8.2); });
        shed(Wp.x1 - 9, Wp.y1 + 12, 12, 16, 4, { title: 'Wash water recycling', tag: 'Maintenance', rows: ['Filters and reuses the wash water'] });
        add(Wp.x1 + 8, Wp.y2 - 6, 2.6, 1, 1.1, 0x2563eb, 0); add(Wp.x1 + 14, Wp.y2 - 6, 2.6, 1, 1.1, 0x2563eb, 0);
      }

      const vg = new THREE.BoxGeometry(1, 1, 1), vm = new THREE.InstancedMesh(vg, new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.3 }), Math.max(1, vehicles.length)), m4v = new THREE.Matrix4(), cc = new THREE.Color(), Yv = new THREE.Vector3(0, 1, 0);
      vehicles.forEach(([x, y, l, wd, ht, col, ry], i) => { const p = W(x, y); m4v.compose(new THREE.Vector3(p.x, ht / 2 + 0.1, p.z), new THREE.Quaternion().setFromAxisAngle(Yv, ry), new THREE.Vector3(wd, ht, l)); vm.setMatrixAt(i, m4v); vm.setColorAt(i, cc.setHex(col)); });
      vm.count = vehicles.length; vm.castShadow = true; world.add(vm);
      [[roadG, asphalt], [lineG, MARK.white], [sideG, deckSide], [pierG, concrete]].forEach(([G, m]) => { if (G.length) world.add(new THREE.Mesh(mergeGeometries(G), m)); });
    }
    // cars: one instanced mesh, a fixed slot per ~7 units of lane; a slot is filled when its hash is under the demand
    {
      const total = carRoutes.reduce((a, r) => a + r.slots, 0);
      const carMat = new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.3, emissive: 0xfff2cc, emissiveIntensity: 0 }); nightMats.push([carMat, 0, 0.32]);
      const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), carMat, total); im.frustumCulled = false; im.castShadow = true; world.add(im);
      const cols = [0xf2f2f2, 0x1f2937, 0x9ca3af, 0xb91c1c, 0x1e3a8a, 0xd1d5db, 0x374151, 0xf8fafc, 0x111827, 0xfacc15], cc = new THREE.Color(), rc = rng(77);
      let idx = 0; carRoutes.forEach(r => { r.base = idx; for (let i = 0; i < r.slots; i++) im.setColorAt(idx++, cc.setHex(r.bus && i % 3 === 0 ? (rc() < 0.5 ? 0x0b3d91 : 0xe5e7eb) : cols[Math.floor(rc() * cols.length)])); });
      // demand by side (west = T6 / T4 / T5, east = domestic hall / T3) and kind, per minute of the day, from the plan
      let dem = null;
      const buildDemand = plan => {
        const mk = () => ({ dep: new Float32Array(1440), arr: new Float32Array(1440) }), D = { west: mk(), east: mk(), cargo: mk() };
        const sideOf = it => it.pool === 'cargo' ? 'cargo' : /dom|asia/.test(it.pool || '') ? 'east' : /na|long|lcc/.test(it.pool || '') ? 'west' : null;
        const add = (arr, a, b, k = 1) => { for (let m = a; m < b; m++) arr[((m % 1440) + 1440) % 1440] += k / (b - a); };
        plan.items.forEach(it => {
          const sd = sideOf(it); if (!sd) return;
          if (it.kind === 'arr') { add(D[sd].arr, Math.round(it.t) + 15, Math.round(it.t) + 75); if (it.turn && it.turn.kind === 'dep') add(D[sd].dep, Math.round(it.turn.t) - 150, Math.round(it.turn.t) - 60); }
          else if (it.kind === 'dep') add(D[sd].dep, Math.round(it.t) - 150, Math.round(it.t) - 60);
        });
        Object.values(D).forEach(o => Object.values(o).forEach(a => { const mx = Math.max(...a) || 1; for (let i = 0; i < 1440; i++) a[i] /= mx; }));
        return D;
      };
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), sc = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), zero = new THREE.Matrix4().makeScale(0, 0, 0);
      demandNow = side => { const D = dem && dem.D[side], b = ((Math.floor(nowMinutesJST().min) % 1440) + 1440) % 1440; return D ? (D.dep[b] + D.arr[b]) / 2 : 0.5; };
      carAnim = (minOfDay) => {
        if (state.plan && (!dem || dem.plan !== state.plan)) dem = { plan: state.plan, D: buildDemand(state.plan) };
        const b = ((Math.floor(minOfDay) % 1440) + 1440) % 1440, now = performance.now() / 1000;
        carRoutes.forEach(r => {
          const D = dem ? dem.D[r.side] : null, v = !D ? 0.3 : r.kind === 'dep' ? D.dep[b] : r.kind === 'arr' ? D.arr[b] : (D.dep[b] + D.arr[b]) / 2;
          const d = THREE.MathUtils.clamp(r.w * (0.08 + 0.85 * v), 0, 1), sp = r.len / r.slots;
          for (let i = 0; i < r.slots; i++) {
            const id = r.base + i;
            if ((i * 0.6180339887 + r.seed) % 1 >= d) { im.setMatrixAt(id, zero); continue; }
            const sv = (i * sp + r.v * now) % r.len, f = sv / 2, k = Math.min(r.N - 2, Math.floor(f)), t = f - k;
            if (!r.vis[k]) { im.setMatrixAt(id, zero); continue; }
            const bus = r.bus && i % 3 === 0, trk = !bus && r.truck && i % 2 === 0;
            pos.set(r.xs[k] + (r.xs[k + 1] - r.xs[k]) * t, r.ys[k] + (r.ys[k + 1] - r.ys[k]) * t + (bus ? 0.5 : trk ? 0.55 : 0.36), r.zs[k] + (r.zs[k + 1] - r.zs[k]) * t);
            q.setFromAxisAngle(Y, r.yaw[k]); sc.set(bus ? 0.65 : trk ? 0.62 : 0.5, bus ? 0.84 : trk ? 0.95 : 0.55, bus ? 3.0 : trk ? 3.6 : 1.15);
            m.compose(pos, q, sc); im.setMatrixAt(id, m);
          }
        });
        im.instanceMatrix.needsUpdate = true;
      };
    }
  })();

  // people mover — runs underground, so it's drawn as a glowing map overlay with live trains
  const mover = { trains: [], group: new THREE.Group() };
  world.add(mover.group);
  (function () {
    const lineMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, depthWrite: false, fog: false });
    const geos = [];
    L.MOVER.lines.forEach(([p1, p2]) => {
      const a = W(...p1), b = W(...p2), len = a.distanceTo(b), ang = Math.atan2(b.x - a.x, b.z - a.z);
      const g = new THREE.PlaneGeometry(2.4, len); g.rotateX(-Math.PI / 2); g.rotateY(ang); g.translate((a.x + b.x) / 2, 0.26, (a.z + b.z) / 2); geos.push(g);
    });
    L.MOVER.stations.forEach(st => { const q = W(st.x, st.y), g = new THREE.CircleGeometry(4.5, 24); g.rotateX(-Math.PI / 2); g.translate(q.x, 0.28, q.z); geos.push(g); });
    const m = new THREE.Mesh(mergeGeometries(geos.map(g => g.toNonIndexed())), lineMat); m.renderOrder = 2; mover.group.add(m);
    const trainMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, fog: false });
    // each train shuttles along its line stopping 1 minute at every station on it
    L.MOVER.lines.forEach(([p1, p2], i) => {
      const t = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.6, 12), trainMat); mover.group.add(t);
      const a = W(...p1), b = W(...p2), len = a.distanceTo(b), dirV = b.clone().sub(a).normalize();
      const stops = L.MOVER.stations.map(st => { const q = W(st.x, st.y), s = q.clone().sub(a).dot(dirV); return { name: st.name, s: THREE.MathUtils.clamp(s, 0, len), off: q.distanceTo(a.clone().addScaledVector(dirV, s)) }; })
        .filter(o => o.off < 4).sort((x, y) => x.s - y.s);
      const order = [...stops, ...stops.slice(1, -1).reverse()], v = len / (i ? 3 : 9), segs = []; let T = 0;
      order.forEach((st, k) => { const nx = order[(k + 1) % order.length];
        segs.push({ t0: T, t1: T + 1, s0: st.s, s1: st.s, stop: st.name }); T += 1;
        const dt = Math.max(0.4, Math.abs(nx.s - st.s) / v); segs.push({ t0: T, t1: T + dt, s0: st.s, s1: nx.s, stop: null }); T += dt; });
      const el = document.createElement('div'); el.className = 't3d-mover-label t3d-stop-tag'; const tag = new CSS2DObject(el); tag.position.set(0, 2.2, 0); t.add(tag);
      mover.trains.push({ mesh: t, a, b, len, segs, T, phase: i * 5, tag, el });
    });
    L.MOVER.stations.filter(st => !st.inBuilding).forEach(st => {
      const el = document.createElement('div'); el.className = 't3d-mover-label'; el.textContent = '🚇 ' + st.name;
      const o = new CSS2DObject(el), q = W(st.x, st.y); o.position.set(q.x, 1, q.z); mover.group.add(o);
    });
  })();

  // apron / runway lights (night)
  const lights = new THREE.Group(); world.add(lights);
  (function () {
    const edge = [], apron = [];
    L.RUNWAYS.forEach(r => {
      if (r.proposed) return;
      const a = W(r.x1, r.y1), b = W(r.x2, r.y2), len = a.distanceTo(b), d = b.clone().sub(a).normalize(), n = new THREE.Vector3(-d.z, 0, d.x);
      for (let s = 0; s <= len; s += 15) [-8, 8].forEach(o => { const p = a.clone().addScaledVector(d, s).addScaledVector(n, o); edge.push(p.x, 0.4, p.z); });
    });
    [...L.GATES].forEach((g, i) => { if (i % 3) return; const p = W(g.x + g.nx * 30, g.y + g.ny * 30); apron.push(p.x, 9, p.z); });
    const pts = (arr, color, size) => {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
      return new THREE.Points(g, new THREE.PointsMaterial({ color, size, sizeAttenuation: true, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    };
    const blue = [];
    L.TAXIWAYS.forEach(([p1, p2]) => { const a = W(...p1), b = W(...p2), len = a.distanceTo(b), d = b.clone().sub(a).normalize(), n = new THREE.Vector3(-d.z, 0, d.x);
      for (let s = 0; s <= len; s += 12) [-3.6, 3.6].forEach(o => { const p = a.clone().addScaledVector(d, s).addScaledVector(n, o); blue.push(p.x, 0.35, p.z); }); });
    lights.add(pts(edge, 0xfff3d6, 2.2), pts(apron, 0xffd9a0, 7), pts(blue, 0x3b82f6, 1.6), pts(landLamps, 0xffcf80, 3.4), pts(approachPts, 0xfff7e0, 2.6), pts(greenPts, 0x22c55e, 2.4));
    { const st = pts(stopPts, 0xff2d2d, 2.6), rb = pts(new Array(rabbitSeqs.length * 3).fill(0), 0xffffff, 7); st.frustumCulled = rb.frustumCulled = false;
      lights.add(st, rb); lights.userData.stop = st; lights.userData.rabbit = rb; }
    lights.children.forEach((p, i) => { if (i === 0 || p.material.color.getHex() === 0xfff7e0 || p.material.color.getHex() === 0x22c55e || p === lights.userData.stop || p === lights.userData.rabbit) p.userData.lowVis = true; });
    const star = []; const r = rng(7);
    for (let i = 0; i < 1500; i++) { const th = r() * Math.PI * 2, ph = Math.acos(r()), R = 9000; star.push(R * Math.sin(ph) * Math.cos(th), R * Math.cos(ph), R * Math.sin(ph) * Math.sin(th)); }
    const stars = pts(star, 0xffffff, 14); stars.material.sizeAttenuation = false; stars.material.size = 1.6; stars.name = 'stars'; scene.add(stars);
    lights.userData.stars = stars;
  })();

  // weather: cloud deck + precipitation
  const cloudTex = canvasTex(512, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h); const r = rng(11);
    for (let i = 0; i < 260; i++) {
      const x = r() * w, y = r() * h, rad = 20 + r() * 70, g = c.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g;
      c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill();
    }
  }, true);
  const clouds = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  clouds.rotation.x = -Math.PI / 2; clouds.position.y = 520; cloudTex.repeat.set(5, 5); scene.add(clouds);
  const precip = (function () {
    const N = 6000, g = new THREE.BufferGeometry(), p = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { p[i * 3] = (Math.random() - 0.5) * 900; p[i * 3 + 1] = Math.random() * 300; p[i * 3 + 2] = (Math.random() - 0.5) * 900; }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xcfd8e3, size: 1.1, transparent: true, opacity: 0.6, depthWrite: false }));
    m.visible = false; scene.add(m); return m;
  })();

  // ── Aircraft models ──────────────────────────────────────────────────────
  //    Lofted fuselage (rounded nose with cockpit windscreen, cabin window line, upswept tail cone), airfoil-section
  //    wings with sweep, dihedral, a trailing-edge kink and winglets or raked tips, nacelles with fan faces, spinners,
  //    exhaust cones and pylons, belly fairing, tailplane, landing gear (a separate mesh, hidden once airborne) and
  //    navigation lights. Family details: 747 upper-deck hump, A380 double deck, MD-11 tail engine, turboprops with a
  //    high wing, T-tail and propellers; freighters have no cabin windows.
  const geoCache = {};
  function wingShape(span, cr, ct, sweep) {
    const s = new THREE.Shape(), a = cr / 2 - sweep;
    s.moveTo(-span / 2, a - ct); s.lineTo(-span / 2, a); s.lineTo(0, cr / 2); s.lineTo(span / 2, a); s.lineTo(span / 2, a - ct); s.lineTo(0, -cr / 2); s.closePath();
    return s;
  }
  const AC_FAM = { '748': 'b747', '74F': 'b747', '74Y': 'b747', '388': 'a380', 'M1F': 'md11', 'DH4': 'prop', 'AT4': 'prop', 'AT7': 'prop' };
  const AC_WINGLET = new Set(['32Q', '320', '321', '32N', '7M8', '738', '739', '333', '332', '339', '33F', '35K', '359', '76F', '763', 'M1F', '74Y', 'E90', 'E70', '223', '388']);
  const AC_RAKED = new Set(['779', '778', '78J', '789', '788', '77W', '77L', '77F', '748']);
  const AC_SIX = new Set(['779', '778', '77W', '772', '77L', '77F', '773', '35K']);
  const AC_FREIGHT = new Set(['74F', '74Y', '77F', '76F', 'M1F', '33F']);
  const V_CAB = f => 0.02 + 0.46 * f, V_OTH = f => 0.52 + 0.46 * f;   // skin texture: lower half = cabin windows, upper half = nose
  const BLANK_UV = [0.12, 0.75];
  function acSkinTex(rows) {
    return canvasTex(128, 512, (c, w, h) => {
      const Y = v => h * (1 - v);
      c.fillStyle = '#f7f8fa'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#26313d';                                   // cabin windows, 4 per tile (tile = 0.5 units along the body)
      rows.forEach(a => [a, 360 - a].forEach(b => { const y = Y(V_CAB(b / 360));
        for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(i * 32 + 10, y - 3.5, 12, 7, 3.5); c.fill(); } }));
      c.fillStyle = '#18202a';                                   // cockpit windscreen panes (u: 0 at the nose tip → 1 at the cabin)
      [[5, 24], [27, 44], [47, 60]].forEach(([a0, a1]) => [[a0, a1], [360 - a1, 360 - a0]].forEach(([p, q]) => {
        const y0 = Y(V_OTH(q / 360)), y1 = Y(V_OTH(p / 360)); c.fillRect(w * 0.36, y0, w * 0.15, y1 - y0); }));
    }, true);
  }
  function loft(secs, radial) {                                  // secs: {z, y, rx, ry, k: 'c' cabin | 'n' nose (u) | 't' plain}
    const pos = [], uv = [], idx = [], n = radial + 1;
    secs.forEach(s => { for (let j = 0; j <= radial; j++) { const f = j / radial, a = f * Math.PI * 2;
      pos.push(s.rx * Math.sin(a), s.y + s.ry * Math.cos(a), s.z);
      if (s.k === 'c') uv.push(s.z / 0.5, V_CAB(f)); else if (s.k === 'n') uv.push(s.u, V_OTH(f)); else uv.push(BLANK_UV[0], BLANK_UV[1]); } });
    for (let i = 0; i < secs.length - 1; i++) for (let j = 0; j < radial; j++) { const a = i * n + j, b = a + n; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    g.computeVertexNormals();
    const N = g.attributes.normal, v = new THREE.Vector3();
    for (let i = 0; i < secs.length; i++) { const a = i * n, b = a + radial; v.set(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); }
    g.userData.keepUV = true;
    return g;
  }
  const AIRFOIL = [[0, 0], [0.02, 0.5], [0.1, 0.85], [0.3, 1], [0.6, 0.78], [0.85, 0.38], [1, 0.03], [1, -0.03], [0.85, -0.1], [0.6, -0.28], [0.3, -0.5], [0.1, -0.45], [0.02, -0.3]];
  function wingLoft(secs, sd) {                                  // secs: [{x, y, z (leading edge), c (chord), t (thickness)}] root → tip
    const pos = [], idx = [], n = AIRFOIL.length;
    secs.forEach(s => AIRFOIL.forEach(([u, w]) => pos.push(sd * s.x, s.y + w * s.t / 2, s.z - u * s.c)));
    for (let i = 0; i < secs.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = a + n, a1 = i * n + (j + 1) % n, b1 = a1 + n; idx.push(a, b, a1, b, b1, a1); }
    const tc = pos.length / 3, last = (secs.length - 1) * n, s = secs[secs.length - 1];
    pos.push(sd * s.x, s.y, s.z - s.c * 0.4);
    for (let j = 0; j < n; j++) idx.push(last + j, tc, last + (j + 1) % n);
    if (sd < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }
  function winglet(tip, h, sd, down) {
    const c = tip.c * 0.95, s = new THREE.Shape(), b = -h * 0.4;
    s.moveTo(0, 0); s.lineTo(-c * 0.6, h); s.lineTo(-c * 0.95, h); s.lineTo(-c, 0);
    if (down) { s.lineTo(-c * 0.8, b); s.lineTo(-c * 0.55, b); }
    s.closePath();
    const d = 0.06, g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
    g.rotateY(-Math.PI / 2); g.translate(d / 2, 0, 0); g.rotateZ(-sd * 12 * DEG); g.translate(sd * tip.x, tip.y, tip.z);
    return g;
  }
  function nacelle(R, nl) {
    const P = [[0.6, -0.5], [0.8, -0.44], [0.93, -0.25], [1, 0.02], [0.99, 0.3], [0.93, 0.46], [0.86, 0.5], [0.8, 0.47]].map(([r, y]) => new THREE.Vector2(r * R, y * nl));
    const g = new THREE.LatheGeometry(P, 20); g.rotateX(Math.PI / 2); return g;
  }
  function aircraftGeometry(key) {
    if (geoCache[key]) return geoCache[key];
    const sp = SPECS[key], len = sp.L, S = sp.S, fam = AC_FAM[key] || 'twin', prop = fam === 'prop', nb = S < 10 && !prop;
    const R = sp.r * 1.12, RY = fam === 'a380' ? R * 1.2 : R, freight = AC_FREIGHT.has(key);
    const nose = Math.min(len * 0.11, R * 2.7), tailL = len * 0.25, zN = len / 2 - nose, zT = -len / 2 + tailL;
    const body = [], tailG = [], grey = [], dark = [], lights = [], gear = [];
    const tailY = u => R * 0.6 * Math.pow(u, 1.4), tailF = u => 1 - 0.86 * Math.pow(u, 1.5);
    const tU = z => Math.min(1, Math.max(0, (zT - z) / tailL));
    const topAt = z => tailY(tU(z)) + RY * tailF(tU(z)), centreAt = z => tailY(tU(z));
    const gearY = RY + (prop ? 0.36 : nb ? 0.34 : (fam === 'a380' || fam === 'b747') ? 0.62 : 0.55), ground = -gearY;

    // fuselage: tail tip → tail cone → cabin → nose
    const secs = [{ z: -len / 2 - 0.02, y: tailY(1), rx: 0, ry: 0, k: 't' }];
    for (let i = 10; i >= 0; i--) { const u = i / 10; secs.push({ z: zT - u * tailL, y: tailY(u), rx: R * tailF(u), ry: RY * tailF(u), k: 't' }); }
    const cab = freight ? 't' : 'c';
    secs.push({ z: zT, y: 0, rx: R, ry: RY, k: cab }, { z: zN, y: 0, rx: R, ry: RY, k: cab }, { z: zN, y: 0, rx: R, ry: RY, k: 'n', u: 1 });
    for (let i = 1; i <= 12; i++) { const q = i / 12, f = q >= 1 ? 0 : Math.pow(1 - Math.pow(q, 2.3), 1 / 2.3);
      secs.push({ z: zN + q * nose, y: -RY * 0.22 * Math.pow(q, 1.6), rx: R * f, ry: RY * f, k: 'n', u: 1 - q }); }
    body.push(loft(secs, 24));
    if (fam === 'b747') {                                         // upper-deck hump
      const zR = len / 2 - len * (key === '748' ? 0.37 : 0.31), zF = len / 2 - nose * 0.8, hs = [];
      for (let i = 0; i <= 16; i++) { const q = i / 16;
        const h = q < 0.4 ? (1 - Math.cos(Math.PI * q / 0.4)) / 2 : q < 0.85 ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow((q - 0.85) / 0.15, 2)));
        hs.push({ z: zR + q * (zF - zR), y: R * 0.42, rx: R * 0.72 * Math.sqrt(h), ry: R * 0.96 * h, k: 't' }); }
      body.push(loft(hs, 20));
    }

    // wing
    const W = prop ? { sw: 2, cr: len * 0.11, ck: 0.97, ct: 0.55, dih: 1, y: RY * 0.9, z: len / 2 - len * 0.42 }
      : fam === 'a380' ? { sw: 33.5, cr: len * 0.25, ck: 0.55, ct: 0.15, dih: 5, y: -RY * 0.55, z: len / 2 - len * 0.33 }
      : fam === 'b747' ? { sw: 37.5, cr: len * 0.2, ck: 0.58, ct: 0.18, dih: 7, y: -RY * 0.5, z: len / 2 - len * 0.35 }
      : nb ? { sw: 25, cr: len * 0.2, ck: 0.62, ct: 0.24, dih: 6, y: -RY * 0.55, z: len / 2 - len * 0.38 }
      : { sw: fam === 'md11' ? 35 : 31, cr: len * 0.21, ck: 0.56, ct: 0.17, dih: 6, y: -RY * 0.5, z: len / 2 - len * 0.37 };
    const semi = S / 2, tS = Math.tan(W.sw * DEG), tD = Math.tan(W.dih * DEG);
    const leZ = x => W.z - x * tS, wY = x => W.y + x * tD, raked = AC_RAKED.has(key);
    const wsec = [{ x: 0, c: W.cr, t: W.cr * 0.13 }, { x: semi * 0.33, c: W.cr * W.ck, t: W.cr * W.ck * 0.11 },
      { x: semi * (raked ? 0.9 : 1), c: W.cr * W.ct, t: Math.max(0.04, W.cr * W.ct * 0.1) }];
    if (raked) wsec.push({ x: semi, c: W.cr * W.ct * 0.45, t: 0.035, back: W.cr * W.ct * 0.5 });
    wsec.forEach(s => { s.y = wY(s.x); s.z = leZ(s.x) - (s.back || 0); });
    [1, -1].forEach(sd => grey.push(wingLoft(wsec, sd)));
    const tip = wsec[wsec.length - 1];
    if (AC_WINGLET.has(key)) [1, -1].forEach(sd => tailG.push(winglet(tip, key === '388' ? S * 0.03 : S * 0.055, sd, key === '388' || key === '7M8')));
    if (!prop) { const bf = new THREE.SphereGeometry(1, 20, 12); bf.scale(R * 0.9, RY * 0.42, W.cr * 0.7); bf.translate(0, -RY * 0.62, W.z - W.cr * 0.45); body.push(bf); }

    // engines
    function engine(x, yc, zc, Re, nl) {
      const n = nacelle(Re, nl); n.translate(x, yc, zc); body.push(n);
      const fan = new THREE.CircleGeometry(Re * 0.8, 20); fan.translate(x, yc, zc + nl * 0.44); dark.push(fan);
      const sn = new THREE.ConeGeometry(Re * 0.22, Re * 0.4, 12); sn.rotateX(Math.PI / 2); sn.translate(x, yc, zc + nl * 0.46); grey.push(sn);
      const ex = new THREE.ConeGeometry(Re * 0.5, Re * 0.9, 14); ex.rotateX(-Math.PI / 2); ex.translate(x, yc, zc - nl * 0.5 - Re * 0.3); grey.push(ex);
    }
    const Re = sp.eng * (prop ? 0.62 : 0.84);
    if (!prop) {
      const nl = Re * (nb ? 4.4 : 4.1), st = fam === 'b747' ? [0.36, 0.63] : fam === 'a380' ? [0.37, 0.65] : [nb ? 0.34 : 0.33];
      st.forEach(f => [1, -1].forEach(sd => {
        const x = semi * f, wy = wY(x) - 0.02, zc = leZ(x) + nl * (nb ? 0.12 : 0.08);
        let yc = wy - Re * 0.92; if (yc - Re < ground + 0.12) yc = ground + 0.12 + Re;
        engine(sd * x, yc, zc, Re, nl);
        const ph = Math.max(0.05, wy + 0.06 - (yc + Re * 0.6)), py = new THREE.BoxGeometry(Re * 0.2, ph, nl * 0.75);
        py.translate(sd * x, yc + Re * 0.6 + ph / 2, zc - nl * 0.1); grey.push(py);
      }));
    } else {
      const pr = key === 'DH4' ? 0.52 : 0.49, nl = W.cr * 1.9, x = Math.max(semi * 0.3, R + pr + 0.1);
      [1, -1].forEach(sd => {
        const zf = leZ(x) + Re * 2.0, zc = zf - nl / 2, yc = wY(x) - Re * 0.35;
        const n = nacelle(Re, nl); n.translate(sd * x, yc, zc); body.push(n);
        const hub = new THREE.ConeGeometry(Re * 0.45, Re * 1.1, 12); hub.rotateX(Math.PI / 2); hub.translate(sd * x, yc, zf + Re * 0.45); grey.push(hub);
        for (let b = 0; b < 6; b++) { const bl = new THREE.BoxGeometry(0.1, pr, 0.03); bl.translate(0, pr / 2, 0); bl.rotateZ(b * Math.PI / 3 + (sd > 0 ? 0.3 : 0.8)); bl.translate(sd * x, yc, zf + Re * 0.15); dark.push(bl); }
      });
      if (key !== 'DH4') [1, -1].forEach(sd => { const sp_ = new THREE.SphereGeometry(1, 16, 10); sp_.scale(R * 0.32, RY * 0.3, len * 0.09); sp_.translate(sd * R * 0.92, -RY * 0.62, len / 2 - len * 0.52); body.push(sp_); });
    }

    // fin + tailplane (fin UVs are the shape's own coordinates, for the tail art)
    const finH = len * (nb || prop ? 0.17 : 0.15), fz0 = -len / 2 + 0.2, fz1 = fz0 + len * 0.19;
    let finBase = topAt(fz0 + 0.15 * (fz1 - fz0)) - 0.05;
    if (fam === 'md11') { const nl = Re * 4, zc = fz0 + nl * 0.45 + 0.1, yc = topAt(zc) + Re * 0.75; engine(0, yc, zc, Re, nl); finBase = yc + Re * 0.7; }
    const fs = new THREE.Shape(); fs.moveTo(fz1, 0); fs.lineTo(fz0 + len * 0.1, finH); fs.lineTo(fz0 + len * 0.04, finH); fs.lineTo(fz0, 0); fs.closePath();
    const fd = 0.14, fin = new THREE.ExtrudeGeometry(fs, { depth: fd, bevelEnabled: false });
    { const nA = fin.attributes.normal, uA = fin.attributes.uv; for (let i = 0; i < uA.count; i++) if (nA.getZ(i) < -0.5) uA.setX(i, fz0 + fz1 + 0.01 - uA.getX(i)); }   // far side reads the right way round
    fin.rotateY(-Math.PI / 2); fin.translate(fd / 2, finBase, 0); fin.userData.keepUV = true;
    tailG.push(fin);
    const st = prop ? { semi: S * 0.13, sw: 8, cr: len * 0.075, ct: 0.6, dih: 0, z: fz0 + len * 0.1 + 0.05, y: finBase + finH - 0.04 }
      : { semi: S * 0.17, sw: 33, cr: len * 0.1, ct: 0.36, dih: 7, z: -len / 2 + len * 0.15 };
    if (!prop) st.y = centreAt(st.z - st.cr * 0.5) + RY * 0.05;
    const ssec = [{ x: 0, c: st.cr, t: st.cr * 0.1 }, { x: st.semi, c: st.cr * st.ct, t: Math.max(0.03, st.cr * st.ct * 0.09) }];
    ssec.forEach(s => { s.y = st.y + s.x * Math.tan(st.dih * DEG); s.z = st.z - s.x * Math.tan(st.sw * DEG); });
    [1, -1].forEach(sd => grey.push(wingLoft(ssec, sd)));

    // landing gear
    const TYRE = [0.1, 0.11, 0.12], STRUT = [0.8, 0.82, 0.85];
    const wheelSet = (x, z, wr, axles) => {
      const yc = ground + wr, pair = wr * 0.62;
      for (let a = 0; a < axles; a++) { const za = z + (a - (axles - 1) / 2) * wr * 2.3;
        [-1, 1].forEach(s => { const w = new THREE.CylinderGeometry(wr, wr, wr * 0.75, 12); w.rotateZ(Math.PI / 2); w.translate(x + s * pair, yc, za); gear.push([w, TYRE]); }); }
      if (axles > 1) { const bg = new THREE.BoxGeometry(0.07, 0.07, wr * 2.3 * (axles - 1) + wr); bg.translate(x, yc, z); gear.push([bg, STRUT]); }
      return yc;
    };
    const strut = (x, z, y0, y1, rr) => { const s = new THREE.CylinderGeometry(rr, rr, Math.max(0.02, y1 - y0), 8); s.translate(x, (y0 + y1) / 2, z); gear.push([s, STRUT]); };
    const nwr = nb || prop ? 0.1 : 0.13, zNG = len / 2 - Math.min(nose * 1.15, len * 0.13);
    strut(0, zNG, wheelSet(0, zNG, nwr, 1), -RY * 0.7, 0.045);
    const mwr = nb || prop ? 0.14 : 0.17, zMG = W.z - W.cr * 0.62;
    const main = (x, z, axles, top) => strut(x, z, wheelSet(x, z, mwr, axles), top ?? (x === 0 ? -RY * 0.7 : Math.min(wY(Math.abs(x)), -RY * 0.4)), 0.06);
    if (fam === 'b747') [1, -1].forEach(s => { main(s * R * 0.55, zMG - 0.5, 2); main(s * R * 1.5, zMG + 0.35, 2); });
    else if (fam === 'a380') [1, -1].forEach(s => { main(s * R * 0.6, zMG - 0.6, 3); main(s * R * 1.55, zMG + 0.4, 2); });
    else if (fam === 'md11') { [1, -1].forEach(s => main(s * R * 1.45, zMG, 2)); main(0, zMG - 0.3, 1); }
    else if (prop) {
      if (key === 'DH4') { const x = Math.max(semi * 0.3, R + 0.62); [1, -1].forEach(s => main(s * x, leZ(x) - W.cr * 0.55, 1, wY(x) - Re * 1.1)); }
      else [1, -1].forEach(s => main(s * R * 0.92, len / 2 - len * 0.52, 1, -RY * 0.6));
    }
    else [1, -1].forEach(s => main(s * R * (nb ? 1.3 : 1.45), zMG, nb ? 1 : AC_SIX.has(key) ? 3 : 2));

    // navigation lights: red on the left (+x) wing tip, green on the right, white tail, red beacons top and belly
    const navL = (x, y, z, col) => { const s = new THREE.SphereGeometry(0.09, 8, 6); s.translate(x, y, z); lights.push([s, col]); };
    navL(tip.x + 0.04, tip.y, tip.z - tip.c * 0.2, [1, 0.12, 0.1]); navL(-tip.x - 0.04, tip.y, tip.z - tip.c * 0.2, [0.15, 1, 0.3]);
    navL(0, tailY(1), -len / 2 - 0.08, [1, 1, 1]);
    navL(0, RY + 0.04, W.z - W.cr * 0.2, [1, 0.15, 0.1]); navL(0, -RY - 0.04, W.z + W.cr * 0.5, [1, 0.15, 0.1]);

    const prep = (e, uvDef) => {
      const [g0, col] = Array.isArray(e) ? e : [e, null];
      const keep = g0.userData.keepUV, g = g0.index ? g0.toNonIndexed() : g0;
      if (!g.attributes.normal) g.computeVertexNormals();
      const n = g.attributes.position.count;
      if (!keep || !g.attributes.uv) { const a = new Float32Array(n * 2); for (let i = 0; i < n; i++) { a[i * 2] = uvDef[0]; a[i * 2 + 1] = uvDef[1]; } g.setAttribute('uv', new THREE.BufferAttribute(a, 2)); }
      const c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.set(col || [1, 1, 1], i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(c, 3));
      return g;
    };
    const mergeList = (arr, uvDef) => mergeGeometries(arr.map(e => prep(e, uvDef)));
    const finBg = [fz0 + 0.12 * (fz1 + 0.01 - fz0), finH * 0.1];
    const geo = mergeGeometries([mergeList(body, BLANK_UV), mergeList(tailG, finBg), mergeList(grey, [0, 0]), mergeList(dark, [0, 0]), mergeList(lights, [0, 0])], true);
    geo.userData = { finX0: fz0, finX1: fz1 + 0.01, finH, gearY, a380: fam === 'a380', gear: mergeList(gear, [0, 0]) };
    return (geoCache[key] = geo);
  }
  // ── Real tail liveries: per airline, the fin colour plus its emblem (cropped from the logo file; crop = [x0, y0, x1, y1]
  //    as fractions of the image), optionally recoloured (tint), or a painted design (paint). sz = emblem size as a share
  //    of the fin; full = the logo file is itself the whole tail art. ──
  const T_ = 'assets/tails/', O_ = 'assets/oneworld/';
  const TAIL_ART = {
    'ANA': { paint: (c, w, h) => { c.fillStyle = '#0b3d91'; c.fillRect(0, 0, w, h); c.fillStyle = '#2e7bd6'; c.fillRect(0, h * 0.74, w, h * 0.07);
      c.save(); c.translate(w * 0.42, h * 0.46); c.rotate(-0.95); c.fillStyle = '#fff'; c.font = 'italic 900 ' + Math.round(h * 0.2) + 'px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ANA', 0, 0); c.restore(); } },
    'JAL': { bg: '#ffffff', src: O_ + 'jal.svg', crop: [0.12, 0.12, 0.88, 0.88], sz: 0.62 },
    // Star Alliance (emblem squares already in assets/)
    'United Airlines': { bg: '#1a2c5b', src: 'assets/united.png', full: true }, 'Lufthansa': { bg: '#05164d', src: 'assets/lufthansa.png', crop: [0.05, 0.05, 0.95, 0.95], sz: 0.6 },
    'SWISS': { bg: '#e2001a', src: 'assets/swiss.png', crop: [0.1, 0.12, 0.9, 0.88], sz: 0.62 }, 'Turkish Airlines': { bg: '#c8102e', src: 'assets/turkish.png', crop: [0.05, 0.05, 0.95, 0.95], sz: 0.62 },
    'Air Canada': { bg: '#111111', src: 'assets/air-canada.png', crop: [0.37, 0.17, 0.63, 0.83], sz: 0.6 }, 'Austrian Airlines': { bg: '#d81e05', src: 'assets/austrian.png', crop: [0.1, 0.25, 0.9, 0.75], sz: 0.66, knock: '#ffffff' },
    'Air New Zealand': { bg: '#111111', src: 'assets/air-new-zealand.png', crop: [0.12, 0.12, 0.88, 0.88], sz: 0.6 }, 'LOT Polish Airlines': { bg: '#11397e', src: 'assets/lot-polish.png', crop: [0, 0, 1, 1], sz: 0.66 },
    'Air India': { bg: '#b71c1c', src: 'assets/air-india.png', full: true }, 'Thai Airways': { bg: '#5b2c83', src: 'assets/thai-airways.webp', full: true },
    'Singapore Airlines': { bg: '#0b2a5b', src: 'assets/singapore-airlines.webp', full: true }, 'EVA Air': { bg: '#ffffff', src: 'assets/eva-air.png', crop: [0.2, 0.2, 0.8, 0.8], sz: 0.66, keyOut: true },
    'Air China': { bg: '#ffffff', src: 'assets/air-china.png', crop: [0.1, 0.1, 0.9, 0.9], sz: 0.62 }, 'ITA Airways': { bg: '#0047bb', src: 'assets/ita-airways.png', full: true },
    'Asiana Airlines': { bg: '#ffffff', src: 'assets/asiana.png', crop: [0.05, 0.05, 0.95, 0.95], sz: 0.7 },
    // oneworld (tail-art SVGs on white)
    'American Airlines': { bg: '#ffffff', src: O_ + 'american-airlines.svg', crop: [0.1, 0.1, 0.9, 0.9], sz: 0.7 }, 'British Airways': { bg: '#ffffff', src: O_ + 'british-airways.svg', crop: [0.1, 0.1, 0.9, 0.9], sz: 0.72 },
    'Iberia': { bg: '#ffffff', src: O_ + 'iberia.svg', crop: [0.1, 0.1, 0.9, 0.9], sz: 0.7 }, 'Finnair': { bg: '#ffffff', src: O_ + 'finnair.svg', crop: [0.1, 0.1, 0.9, 0.9], sz: 0.66 },
    'Qatar Airways': { bg: '#5c0632', src: O_ + 'qatar-airways.svg', crop: [0.12, 0.12, 0.88, 0.88], sz: 0.7, knock: '#ffffff' }, 'Qantas': { bg: '#ffffff', src: O_ + 'qantas.svg', crop: [0.1, 0.1, 0.9, 0.9], sz: 0.75 },
    'Fiji Airways': { bg: '#ffffff', src: O_ + 'fiji-airways.svg', crop: [0.1, 0.1, 0.9, 0.9], sz: 0.75 }, 'WestJet': { bg: '#ffffff', src: O_ + 'westjet.svg', crop: [0.1, 0.1, 0.9, 0.9], sz: 0.7 },
    'Hawaiian Airlines (Alaska)': { bg: '#ffffff', src: O_ + 'hawaiian-airlines.svg', crop: [0.1, 0.1, 0.9, 0.9], sz: 0.75 }, 'Cathay Pacific': { bg: '#ffffff', src: O_ + 'cathay-pacific.svg', crop: [0.1, 0.1, 0.9, 0.9], sz: 0.75 },
    'Malaysia Airlines': { bg: '#ffffff', src: O_ + 'malaysia-airlines.svg', crop: [0.1, 0.1, 0.9, 0.9], sz: 0.72 }, 'SriLankan Airlines': { bg: '#ffffff', src: O_ + 'srilankan-airlines.svg', crop: [0.1, 0.1, 0.9, 0.9], sz: 0.75 },
    // painted tails
    'Emirates': { paint: (c, w, h) => { c.fillStyle = '#00843d'; c.fillRect(0, 0, w, h * 0.42); c.fillStyle = '#fff'; c.fillRect(0, h * 0.42, w, h * 0.18); c.fillStyle = '#111'; c.fillRect(0, h * 0.6, w, h * 0.4); c.fillStyle = '#d71920'; c.fillRect(w * 0.7, 0, w * 0.3, h); } },
    'Delta Air Lines': { paint: (c, w, h) => { c.fillStyle = '#0b1f4d'; c.fillRect(0, 0, w, h); c.fillStyle = '#e01933'; c.beginPath(); c.moveTo(w * 0.15, h * 0.62); c.lineTo(w * 0.42, h * 0.12); c.lineTo(w * 0.7, h * 0.62); c.fill();
      c.fillStyle = '#9b1631'; c.beginPath(); c.moveTo(w * 0.42, h * 0.12); c.lineTo(w * 0.7, h * 0.62); c.lineTo(w * 0.47, h * 0.62); c.fill(); } },
    'Air France': { paint: (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.save(); c.translate(w * 0.5, h * 0.5); c.rotate(-0.55); c.fillStyle = '#002157'; c.fillRect(-w, -h * 0.07, w * 2, h * 0.22); c.fillStyle = '#e30613'; c.fillRect(-w, h * 0.2, w * 2, h * 0.05); c.fillRect(-w, -h * 0.16, w * 2, h * 0.04); c.restore(); } },
    'FedEx Express': { paint: (c, w, h) => { c.fillStyle = '#4d148c'; c.fillRect(0, 0, w, h); c.font = '900 ' + Math.round(h * 0.2) + 'px Arial'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('Fed', w * 0.12, h * 0.48); c.fillStyle = '#ff6200'; c.fillText('Ex', w * 0.12 + c.measureText('Fed').width, h * 0.48); } },
    'UPS Airlines': { paint: (c, w, h) => { c.fillStyle = '#351c15'; c.fillRect(0, 0, w, h); const x = w * 0.42, y = h * 0.45, s = w * 0.2; c.fillStyle = '#ffb500'; c.beginPath(); c.moveTo(x - s, y - s); c.quadraticCurveTo(x, y - s * 1.25, x + s, y - s); c.lineTo(x + s, y + s * 0.2); c.quadraticCurveTo(x + s, y + s, x, y + s * 1.3); c.quadraticCurveTo(x - s, y + s, x - s, y + s * 0.2); c.fill();
      c.fillStyle = '#351c15'; c.font = '900 ' + Math.round(s * 0.8) + 'px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ups', x, y + s * 0.15); } },
    // downloaded logos (assets/tails/<IATA>.png): emblem crops, or the wordmark in white on the tail colour
    'Korean Air': { bg: '#ffffff', src: T_ + 'KE.png', crop: [0, 0.36, 0.2, 0.64], sz: 0.55 }, 'KLM Royal Dutch Airlines': { bg: '#00a1de', src: T_ + 'KL.png', crop: [0.02, 0.36, 0.34, 0.64], sz: 0.6, tint: '#ffffff' },
    'China Airlines': { bg: '#ffffff', src: T_ + 'CI.png', crop: [0.02, 0.42, 0.15, 0.58], sz: 0.55 }, 'China Eastern Airlines': { bg: '#ffffff', src: T_ + 'MU.png', crop: [0.01, 0.38, 0.2, 0.62], sz: 0.55 },
    'China Southern Airlines': { bg: '#1a7cc7', src: T_ + 'CZ.png', crop: [0.01, 0.37, 0.21, 0.63], sz: 0.6 }, 'Etihad Airways': { bg: '#bd8b4b', src: T_ + 'EY.png', crop: [0, 0.3, 1, 0.7], sz: 0.62, tint: '#ffffff' },
    'Vietnam Airlines': { bg: '#00366b', src: T_ + 'VN.png', crop: [0.02, 0.43, 0.15, 0.55], sz: 0.5, tint: '#d4a63a' }, 'Philippine Airlines': { bg: '#ffffff', src: T_ + 'PR.png', crop: [0.03, 0.4, 0.22, 0.56], sz: 0.6 },
    'Garuda Indonesia': { bg: '#00586a', src: T_ + 'GA.png', crop: [0.8, 0.42, 1, 0.56], sz: 0.6, tint: '#ffffff' }, 'Hainan Airlines': { bg: '#ffffff', src: T_ + 'HU.png', crop: [0.02, 0.38, 0.22, 0.62], sz: 0.6 },
    'Xiamen Airlines': { bg: '#3da7e3', src: T_ + 'MF.png', crop: [0.02, 0.43, 0.22, 0.57], sz: 0.6, tint: '#ffffff' }, 'Sichuan Airlines': { bg: '#ffffff', src: T_ + '3U.png', crop: [0.02, 0.38, 0.25, 0.62], sz: 0.6 },
    'Shenzhen Airlines': { bg: '#d71920', src: T_ + 'ZH.png', crop: [0.83, 0.36, 1, 0.64], sz: 0.6, tint: '#ffffff' }, 'Shanghai Airlines': { bg: '#ffffff', src: T_ + 'FM.png', crop: [0.8, 0.38, 1, 0.6], sz: 0.6 },
    'Juneyao Air': { bg: '#6b1530', src: T_ + 'HO.png', crop: [0.02, 0.4, 0.18, 0.6], sz: 0.55 }, 'Spring Airlines': { bg: '#6cb33f', src: T_ + '9C.png', crop: [0, 0.38, 0.2, 0.62], sz: 0.6, tint: '#ffffff' },
    'Spring Japan': { bg: '#6cb33f', src: T_ + 'IJ.png', crop: [0, 0.38, 0.17, 0.62], sz: 0.6, tint: '#ffffff' }, 'Starlux Airlines': { bg: '#3a3330', src: T_ + 'JX.png', crop: [0, 0.38, 0.22, 0.6], sz: 0.6 },
    'El Al': { bg: '#ffffff', src: T_ + 'LY.png', crop: [0, 0.38, 1, 0.62], sz: 0.75, band: '#0d3b8c' }, 'EgyptAir': { bg: '#13294b', src: T_ + 'MS.png', crop: [0.84, 0.38, 1, 0.62], sz: 0.6, tint: '#c9a227' },
    'Aeromexico': { bg: '#0b2343', src: T_ + 'AM.png', crop: [0, 0.38, 0.15, 0.62], sz: 0.6, tint: '#ffffff' }, 'SAS Scandinavian Airlines': { bg: '#0b2a8a', src: T_ + 'SK.png', crop: [0, 0.28, 1, 0.72], sz: 0.7 },
    'MIAT Mongolian Airlines': { bg: '#0055a5', src: T_ + 'OM.png', crop: [0, 0.36, 0.33, 0.62], sz: 0.6, tint: '#ffffff' }, 'Biman Bangladesh Airlines': { bg: '#ffffff', src: T_ + 'BG.png', crop: [0.02, 0.38, 0.2, 0.62], sz: 0.55 },
    'Air Macau': { bg: '#ffffff', src: T_ + 'NX.png', crop: [0.02, 0.36, 0.22, 0.64], sz: 0.55 }, 'Air Busan': { bg: '#1d3e93', src: T_ + 'BX.png', crop: [0, 0.25, 1, 0.75], sz: 0.75, tint: '#ffffff' },
    'Air Seoul': { bg: '#2fb5a5', src: T_ + 'RS.png', crop: [0, 0.35, 1, 0.65], sz: 0.75, tint: '#ffffff' }, 'Jin Air': { bg: '#ffffff', src: T_ + 'LJ.png', crop: [0, 0.38, 0.22, 0.62], sz: 0.6 },
    "Jeju Air": { bg: '#ff5000', src: T_ + '7C.png', crop: [0, 0.3, 1, 0.7], sz: 0.78, tint: '#ffffff' }, "T'way Air (Trinity Airways)": { bg: '#d7282f', src: T_ + 'TW.png', crop: [0, 0.3, 1, 0.7], sz: 0.75, tint: '#ffffff' },
    'Eastar Jet': { bg: '#ffffff', src: T_ + 'ZE.png', crop: [0, 0.35, 1, 0.65], sz: 0.75 }, 'Aero K': { bg: '#ffffff', src: T_ + 'RF.png', crop: [0, 0.3, 1, 0.7], sz: 0.75 },
    'Air Premia': { bg: '#00205b', src: T_ + 'YP.png', crop: [0, 0.38, 1, 0.62], sz: 0.55, tint: '#ffffff' }, 'Peach': { bg: '#d6006f', src: T_ + 'MM.png', crop: [0, 0.28, 1, 0.72], sz: 0.75, tint: '#ffffff' },
    'Jetstar Japan': { bg: '#1d1d1b', src: T_ + 'GK.png', crop: [0.76, 0.36, 1, 0.64], sz: 0.6 }, 'Jetstar Airways': { bg: '#1d1d1b', src: T_ + 'JQ.png', crop: [0.76, 0.36, 1, 0.64], sz: 0.6 },
    'ZIPAIR Tokyo': { bg: '#1f2a2c', src: T_ + 'ZG.png', crop: [0, 0.35, 1, 0.65], sz: 0.75, tint: '#ffffff' }, 'HK Express': { bg: '#6c2c91', src: T_ + 'UO.png', crop: [0, 0.35, 1, 0.65], sz: 0.75, tint: '#ffffff' },
    'Greater Bay Airlines': { bg: '#2aa7a4', src: T_ + 'HB.png', crop: [0, 0.32, 0.2, 0.64], sz: 0.6, tint: '#ffffff' }, 'Scoot': { bg: '#ffe600', src: T_ + 'TR.png', crop: [0.05, 0.1, 0.95, 0.9], sz: 0.75 },
    'AirAsia X': { paint: (c, w, h) => { c.fillStyle = '#e30613'; c.fillRect(0, 0, w, h); c.save(); c.translate(w * 0.42, h * 0.47); c.rotate(-0.25); c.fillStyle = '#fff'; c.font = 'italic 900 ' + Math.round(h * 0.15) + 'px "Brush Script MT", "Segoe Script", Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AirAsia', 0, 0); c.restore(); } }, 'Thai AirAsia': { paint: (c, w, h) => { c.fillStyle = '#e30613'; c.fillRect(0, 0, w, h); c.save(); c.translate(w * 0.42, h * 0.47); c.rotate(-0.25); c.fillStyle = '#fff'; c.font = 'italic 900 ' + Math.round(h * 0.15) + 'px "Brush Script MT", "Segoe Script", Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AirAsia', 0, 0); c.restore(); } },
    'Thai AirAsia X': { paint: (c, w, h) => { c.fillStyle = '#e30613'; c.fillRect(0, 0, w, h); c.save(); c.translate(w * 0.42, h * 0.47); c.rotate(-0.25); c.fillStyle = '#fff'; c.font = 'italic 900 ' + Math.round(h * 0.15) + 'px "Brush Script MT", "Segoe Script", Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AirAsia', 0, 0); c.restore(); } }, 'Philippines AirAsia': { paint: (c, w, h) => { c.fillStyle = '#e30613'; c.fillRect(0, 0, w, h); c.save(); c.translate(w * 0.42, h * 0.47); c.rotate(-0.25); c.fillStyle = '#fff'; c.font = 'italic 900 ' + Math.round(h * 0.15) + 'px "Brush Script MT", "Segoe Script", Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AirAsia', 0, 0); c.restore(); } },
    'Cebu Pacific': { bg: '#ffffff', src: T_ + '5J.png', crop: [0, 0.36, 0.3, 0.6], sz: 0.6 }, 'VietJet Air': { bg: '#e5002b', src: T_ + 'VJ.png', crop: [0, 0.35, 1, 0.65], sz: 0.8, tint: '#ffd600' },
    'Thai VietJet Air': { bg: '#e5002b', src: T_ + 'VZ.png', crop: [0, 0.35, 1, 0.65], sz: 0.8, tint: '#ffd600' }, 'Thai Lion Air': { bg: '#ffffff', src: T_ + 'SL.png', crop: [0.44, 0.33, 0.64, 0.67], sz: 0.6 },
    'Tigerair Taiwan': { bg: '#ffffff', src: T_ + 'IT.png', crop: [0, 0.28, 1, 0.72], sz: 0.78 }, 'Batik Air Malaysia': { bg: '#a5141c', src: T_ + 'OD.png', crop: [0, 0.3, 1, 0.7], sz: 0.78, tint: '#ffffff' },
    'Atlas Air': { bg: '#ffffff', src: T_ + '5Y.png', crop: [0.55, 0.25, 1, 0.75], sz: 0.65 }, 'Kalitta Air': { bg: '#ffffff', src: T_ + 'K4.png', crop: [0, 0.4, 1, 0.6], sz: 0.8 },
    'Ethiopian Airlines': { paint: (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); [['#078930', 0.18], ['#fcdd09', 0.34], ['#da121a', 0.5]].forEach(([col, y]) => { c.save(); c.translate(w * 0.5, h * y); c.rotate(-0.85); c.fillStyle = col; c.fillRect(-w, -h * 0.07, w * 2, h * 0.14); c.restore(); }); } },
    'Air Tahiti Nui': { bg: '#2f7bc4', src: T_ + 'TN.png', crop: [0.82, 0.4, 1, 0.62], sz: 0.6 }, 'Tianjin Airlines': { bg: '#ffffff', src: T_ + 'GS.png', crop: [0, 0.4, 0.2, 0.62], sz: 0.55 },
    'Royal Brunei Airlines': { bg: '#f7d417', src: T_ + 'BI.png', crop: [0.43, 0.27, 0.53, 0.43], sz: 0.5 }, 'Uzbekistan Airways': { bg: '#ffffff', src: T_ + 'HY.png', crop: [0, 0.38, 0.22, 0.62], sz: 0.55 },
    'Air Astana': { bg: '#1c2b64', src: T_ + 'KC.png', crop: [0, 0.38, 0.2, 0.62], sz: 0.55, tint: '#c9a46a' }, 'China Cargo Airlines': { bg: '#ffffff', src: T_ + 'CK.png', crop: [0, 0.36, 0.26, 0.64], sz: 0.6 },
    'Nippon Cargo Airlines': { bg: '#0a2c6b', src: T_ + 'KZ.png', crop: [0, 0.26, 1, 0.62], sz: 0.7, tint: '#ffffff' }, 'Air Hong Kong': { bg: '#ffffff', src: T_ + 'LD.png', crop: [0, 0.38, 1, 0.62], sz: 0.66 },
  };
  Object.assign(TAIL_ART, { 'ANA Wings': TAIL_ART.ANA, 'ANA Cargo': TAIL_ART.ANA, 'JAL Cargo': TAIL_ART.JAL, 'J-Air': TAIL_ART.JAL, 'JTA': TAIL_ART.JAL,
    'Cathay Cargo': TAIL_ART['Cathay Pacific'], 'Atlas Air (for JAL)': TAIL_ART['Atlas Air'], 'Atlas Air (for NCA)': TAIL_ART['Atlas Air'] });
  const imgCache = {};
  const loadImg = src => imgCache[src] || (imgCache[src] = new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; }));
  // texture laid over the fin's rectangle (u: rear → front, v: root → tip); finAsp = fin width / height in world units
  function tailTexture(art, finAsp) {
    const W2 = 512, H2 = 512;
    const t = canvasTex(W2, H2, (c, w, h) => { if (art.paint) art.paint(c, w, h); else { c.fillStyle = art.bg || '#334155'; c.fillRect(0, 0, w, h); }
      if (art.band) { c.fillStyle = art.band; c.fillRect(0, h * 0.7, w, h * 0.06); c.fillRect(0, h * 0.8, w, h * 0.03); } });
    if (art.src) loadImg(art.src).then(im => {
      if (!im) return;
      const c = t.image.getContext('2d'), iw = im.naturalWidth || 256, ih = im.naturalHeight || 256;
      if (art.full) {                                       // the image is the whole tail: stretch over the upper fin, keeping it square in world units
        const ww = W2 * 0.9, hh = Math.min(H2, ww * finAsp); c.drawImage(im, W2 * 0.06, 0, ww, hh);
      } else {
        const [x0, y0, x1, y1] = art.crop || [0, 0, 1, 1], sw = (x1 - x0) * iw, sh = (y1 - y0) * ih;
        let src = im, sx = x0 * iw, sy = y0 * ih;
        if (art.knock || art.keyOut) {
          const o = document.createElement('canvas'); o.width = Math.max(1, Math.round(sw)); o.height = Math.max(1, Math.round(sh)); const oc = o.getContext('2d'); oc.drawImage(im, sx, sy, sw, sh, 0, 0, o.width, o.height);
          const d = oc.getImageData(0, 0, o.width, o.height), px = d.data, tc = art.knock ? new THREE.Color(art.knock) : null;
          for (let i = 0; i < px.length; i += 4) { const lum = (0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2]) / 255, a = Math.max(0, Math.min(1, art.knock ? (0.88 - lum) / 0.2 : (0.86 - lum) / 0.06));
            if (tc) { px[i] = tc.r * 255; px[i + 1] = tc.g * 255; px[i + 2] = tc.b * 255; } px[i + 3] = px[i + 3] * a; }
          oc.putImageData(d, 0, 0); src = o; sx = 0; sy = 0;
        } else if (art.tint) { const o = document.createElement('canvas'); o.width = Math.max(1, sw); o.height = Math.max(1, sh); const oc = o.getContext('2d'); oc.drawImage(im, sx, sy, sw, sh, 0, 0, sw, sh); oc.globalCompositeOperation = 'source-in'; oc.fillStyle = art.tint; oc.fillRect(0, 0, sw, sh); src = o; sx = 0; sy = 0; }
        // fit into the widest part of the upper fin: box sz × fin width, aspect kept in world units (canvas y is stretched by finAsp)
        const k = art.sz || 0.6, maxW = W2 * k * 0.82, maxH = H2 * k * 0.95, wAsp = sw / sh;
        let dw = maxW, dh = dw / wAsp * finAsp; if (dh > maxH) { dh = maxH; dw = dh * wAsp / finAsp; }
        c.drawImage(src, sx, sy, sw, sh, W2 * 0.43 - dw / 2, H2 * 0.47 - dh / 2, dw, dh);
      }
      t.needsUpdate = true;
    });
    return t;
  }
  const liveryCache = {};
  function tailMaterial(livery, key, airline) {
    const art = TAIL_ART[airline] || TAIL_ART[livery], k = (art ? (TAIL_ART[airline] ? airline : livery) : livery) + '|' + key;
    if (liveryCache[k]) return liveryCache[k];
    const geo = aircraftGeometry(key), { finX0, finX1, finH } = geo.userData;
    let m;
    if (art) {
      const t = tailTexture(art, (finX1 - finX0) / finH);
      t.repeat.set(1 / (finX1 - finX0), 1 / finH); t.offset.set(-finX0 / (finX1 - finX0), 0);
      m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.35, metalness: 0.1 });
    } else if (livery === 'JAL') {           // white fin with a red circle
      const t = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#C8102E'; c.beginPath(); c.arc(w * 0.47, h * 0.42, w * 0.21, 0, Math.PI * 2); c.fill(); });
      t.repeat.set(1 / (finX1 - finX0), 1 / finH); t.offset.set(-finX0 / (finX1 - finX0), 0);
      m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.35, metalness: 0.1 });
    } else if (livery === 'ANA') {    // navy fin with a lighter blue band
      const t = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#0B3D91'; c.fillRect(0, 0, w, h); c.fillStyle = '#2E7BD6'; c.fillRect(0, h * 0.58, w, h * 0.1); });
      t.repeat.set(1 / (finX1 - finX0), 1 / finH); t.offset.set(-finX0 / (finX1 - finX0), 0);
      m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.35, metalness: 0.1 });
    } else {
      m = new THREE.MeshStandardMaterial({ color: livery, roughness: 0.4, metalness: 0.1 });
    }
    return (liveryCache[k] = m);
  }
  function makeAircraft(key, livery, airline) {
    const geo = aircraftGeometry(key);
    if (!mats.acSkin) {
      mats.acSkin = new THREE.MeshStandardMaterial({ map: acSkinTex([78]), metalness: 0.15, roughness: 0.35 });
      mats.acSkin2 = new THREE.MeshStandardMaterial({ map: acSkinTex([96, 50]), metalness: 0.15, roughness: 0.35 });
    }
    const mesh = new THREE.Mesh(geo, [geo.userData.a380 ? mats.acSkin2 : mats.acSkin, tailMaterial(livery, key, airline), mats.acGrey, mats.acDark, mats.acLights]);
    mesh.castShadow = true;
    const gear = new THREE.Mesh(geo.userData.gear, mats.acGear); gear.castShadow = true; mesh.add(gear);
    const g = new THREE.Group(); g.add(mesh); mesh.position.y = geo.userData.gearY;
    g.scale.setScalar(acScale);
    return g;
  }

  // ── Timetable → who is at which gate, and runway movements ────────────────
  const gateByNum = {}; [...L.GATES, ...L.REMOTE].forEach(g => { gateByNum[g.num] = g; });
  const PARTNER_TAILS = ['#1b3a6b', '#6b0f1a', '#0e5e4d', '#7a5c00', '#3a2a6e', '#8a1c1c', '#005b96', '#2f2f2f'];
  const LCC_TAILS = ['#e4007f', '#ffcc00', '#ff6a00', '#00a19a', '#d6001c', '#5a2d82', '#0099d8', '#f47b20'];
  function poolFor(carrier, dest, e) {
    if (e.domestic) return carrier + '|dom';
    const N = G('NETWORK'), r = N ? N.regionOf(dest) : 'eu';
    if (r === 'asia' || r === 'sa') return carrier + '|asia';
    if (r === 'na' || r === 'latam') return carrier + '|na';
    return carrier + '|long';
  }
  // ── De-icing: in freezing weather a departure whose taxi route runs past a de-icing pad pulls into one of its
  //    bays, is sprayed for DEICE_DWELL minutes, then carries on to the runway ──
  const DEICE_DWELL = 5;
  const deiceOn = () => { const w = state.weather; if (!w) return false; const c = w.code; return w.temp <= 3 || (c >= 71 && c <= 77) || c === 85 || c === 86 || c === 66 || c === 67; };
  const DEICE_PADS = ((L.LANDSIDE.service || {}).deice || []).map(P => {
    const vert = (P.y2 - P.y1) > (P.x2 - P.x1), bays = [];
    for (let k = 0; k < P.bays; k++) { const t = (k + 0.5) / P.bays; bays.push(vert ? [(P.x1 + P.x2) / 2, P.y1 + (P.y2 - P.y1) * t] : [P.x1 + (P.x2 - P.x1) * t, (P.y1 + P.y2) / 2]); }
    return { x1: P.x1, x2: P.x2, y1: P.y1, y2: P.y2, bays };
  });
  function alongDist(path, s) {
    const { pts, cum } = path; s = Math.max(0, Math.min(path.L, s)); let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
    const A = pts[lo], B = pts[hi], seg = cum[hi] - cum[lo] || 1, t = Math.min(1, Math.max(0, (s - cum[lo]) / seg));
    return { x: A[0] + (B[0] - A[0]) * t, y: A[1] + (B[1] - A[1]) * t, h: Math.atan2(B[0] - A[0], B[1] - A[1]) };
  }
  const easeIO = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
  function deiceDetour(path, seed) {
    if (!path || !DEICE_PADS.length) return null;
    let best = null;
    path.pts.forEach((p, i) => {
      if (path.cum[i] < 40 || path.cum[i] > path.L - 140) return;
      DEICE_PADS.forEach(P => { const d = Math.hypot(Math.max(P.x1 - p[0], 0, p[0] - P.x2), Math.max(P.y1 - p[1], 0, p[1] - P.y2)); if (d < 40 && (!best || d < best.d)) best = { d, i, P }; });
    });
    if (!best) return null;
    const bay = best.P.bays[seed % best.P.bays.length], s0 = path.cum[best.i];
    let j = best.i; while (j < path.pts.length - 1 && path.cum[j] < s0 + 90) j++;
    const p = TAXI.smooth([...path.pts.slice(0, best.i + 1), bay, ...path.pts.slice(j)]);
    let k = 0, bd = Infinity; p.pts.forEach((q, i) => { const d = Math.hypot(q[0] - bay[0], q[1] - bay[1]); if (d < bd) { bd = d; k = i; } });
    p.stopS = p.cum[k]; return p;
  }
  const outRoute = (gate, rwy, half, seed) => { const p = TAXI.route('out', gate, rwy, half); return state.deice ? (deiceDetour(p, seed) || p) : p; };
  function buildPlan(jstDate) {
    const dow = jstDate.getUTCDay(), items = [];
    const scheds = [['ANA', G('SCHEDULE') || {}], ['JAL', G('JAL_SCHEDULE') || {}]], AP = G('AIRPORTS') || {}, AC = G('ACFT') || {};
    scheds.forEach(([carrier, S]) => Object.entries(S).forEach(([dest, e]) => {
      e.outDeps.forEach((dep, i) => {
        const ac = e.ac[i] ?? e.ac[0], spec = ACFT_SPEC[ac] || '789', no = e.nos[i] || e.nos[0];
        const pool = poolFor(carrier, dest, e), city = AP[dest] ? AP[dest].city : dest;
        const ground = e.domestic ? 50 : 95;
        if (!e.days || e.days.includes(dow)) items.push({ id: no + 'D', kind: 'dep', carrier, livery: carrier, spec, pool, no, dest, city, acName: AC[ac]?.name || SPECS[spec].name, t: dep, s: dep - ground, e: dep });
        // inbound: arrives inArrs[i]; the outbound it returns from left `rot` minutes earlier
        const arr = e.inArrs[i]; let rot = cyc(arr - dep); while (rot < 2 * e.dur) rot += 1440;
        const depDow = ((dow - Math.floor((dep + rot) / 1440)) % 7 + 7) % 7;
        const inNo = no.replace(/\d+$/, n => String(+n + 1));
        if (!e.days || e.days.includes(depDow)) items.push({ id: inNo + 'A', kind: 'arr', carrier, livery: carrier, spec, pool, no: inNo, dest, city, acName: AC[ac]?.name || SPECS[spec].name, t: arr, s: arr, e: arr + 40 });
      });
    }));
    // foreign carriers from the real timetable (js/partners.js), parked in their alliance's area:
    // Star → ANA side, oneworld → JAL side, SkyTeam / unaligned → their own gates; T4 = Americas, T5 = EMEA + Oceania
    const toMin = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
    // Asian carriers + LCCs (js/partners-asia.js): Japanese LCC domestic flights sit with their parent
    // (Peach → T2 with ANA, Jetstar Japan / Spring Japan → T1 with JAL); international LCCs → T6
    const ASIA = G('PARTNERS_ASIA') || [];
    [...(G('PARTNERS') || []), ...ASIA].forEach(p => {
      if (!SPECS[p.ac]) return;
      const pool = p.domestic ? (p.parent === 'JAL' ? 'JAL' : 'ANA') + '|dom'
        : p.lcc ? 'lcc'
        : ({ star: 'ANA', oneworld: 'JAL', skyteam: 'skyteam' }[p.alliance] || 'other') + '|' + (p.region || 'asia');
      const arr = toMin(p.arr), dep = toMin(p.dep), days = p.arrDays || [0, 1, 2, 3, 4, 5, 6];
      const base = { carrier: p.al, livery: p.tail || '#6b7280', spec: p.ac, pool, dest: p.from, city: p.city, acName: p.acName || SPECS[p.ac].name,
        airline: p.airline, alliance: p.alliance, partner: true,
        // ZIPAIR's 787s rotate across its network: pair with the next ZIPAIR departure to anywhere (fleet pairing)
        pairKey: p.al === 'ZG' ? undefined : p.al + p.inNo };
      if (days.includes(dow)) items.push({ ...base, id: p.inNo + 'A', kind: 'arr', no: p.inNo, t: arr, s: arr, e: arr + 40 });
      if (days.includes(((dow - (p.depNextDay ? 1 : 0)) % 7 + 7) % 7)) items.push({ ...base, id: p.outNo + 'D', kind: 'dep', no: p.outNo, t: dep, s: dep - 95, e: dep });
    });
    // freighters (js/cargo.js) → the cargo terminal north of T5; each row is one rotation, paired by pairKey
    (G('CARGO') || []).forEach(c => {
      if (!SPECS[c.ac]) return;
      const base = { carrier: c.carrier, livery: c.tail || '#4b5563', spec: c.ac, pool: 'cargo', dest: c.from, city: c.city, acName: SPECS[c.ac].name,
        airline: c.airline, cargo: true, cargoGroup: c.group, partner: true, pairKey: 'cargo|' + c.al + c.inNo };
      const arr = toMin(c.arr), dep = toMin(c.dep);
      if (c.arrDays.includes(dow)) items.push({ ...base, id: c.inNo + 'A', kind: 'arr', no: c.inNo, t: arr, s: arr, e: arr + 40 });
      if (c.depDays.includes(dow)) items.push({ ...base, id: c.outNo + 'D' + (c.inNo === c.outNo ? 'x' : ''), kind: 'dep', no: c.outNo, t: dep, s: dep - 95, e: dep });
    });
    // ANA / JAL's real Haneda domestic network (js/domestic.js): ANA → T2, JAL → T1. Arrivals and departures
    // are paired below by carrier + aircraft type, so an aircraft can come in from one city and leave for another.
    (G('DOMESTIC') || []).forEach((f, k) => {
      if (!SPECS[f.ac]) return;
      const t = toMin(f.time), base = { carrier: f.carrier, livery: f.carrier, spec: f.ac, pool: f.carrier + '|dom', no: f.no, dest: f.dest, city: f.city,
        acName: f.acName || SPECS[f.ac].name, airline: f.op || f.carrier, id: f.no + (f.kind === 'dep' ? 'D' : 'A') + k };
      items.push(f.kind === 'dep' ? { ...base, kind: 'dep', t, s: t - 50, e: t } : { ...base, kind: 'arr', t, s: t, e: t + 40 });
    });
    // illustrative traffic (deterministic per day) so the remaining gates aren't empty
    const R = rng(hash('day' + jstDate.toISOString().slice(0, 10)));
    const synth = (pool, n, specs, tails, label) => {
      for (let k = 0; k < n; k++) {
        const t = Math.floor(R() * 1440), spec = specs[Math.floor(R() * specs.length)], dur = 55 + Math.floor(R() * 70);
        items.push({ id: pool + k, kind: 'other', carrier: 'other', livery: tails[Math.floor(R() * tails.length)], spec, pool, no: label, dest: '', city: '', acName: SPECS[spec].name, t, s: t, e: t + dur, synthetic: true });
      }
    };
    // Asian partners aren't in partners.js yet; long-haul / Americas partner gates now come from the real timetable
    const hasP = (G('PARTNERS') || []).length > 0, regs = ASIA.length ? [] : hasP ? ['asia'] : ['asia', 'na', 'long'];
    regs.forEach(r => { synth('skyteam|' + r, 14, ['77W', '333', '359'], PARTNER_TAILS, 'SkyTeam carrier (illustrative)'); synth('other|' + r, 10, ['77W', '333'], PARTNER_TAILS, 'Independent carrier (illustrative)'); });
    regs.forEach(r => { synth('ANA|' + r, 8, ['77W', '333'], PARTNER_TAILS, 'Star Alliance partner (illustrative)'); synth('JAL|' + r, 6, ['77W', '333'], PARTNER_TAILS, 'oneworld partner (illustrative)'); });
    if (!ASIA.length) synth('lcc', 95, ['320', '320', '32Q'], LCC_TAILS, 'Low-cost carrier (illustrative)');
    // turnarounds: pair each arrival with the next departure of the same carrier/type from the same
    // gate pool. Quick turns (≤ 3 h) stay on the gate; longer stays are towed to a remote stand
    // after arrival and towed back 95 min before departure, so contact gates are free for the banks.
    const TOW_AFTER = 180;
    const deps = items.filter(i => i.kind === 'dep').sort((x, y) => x.t - y.t), used = new Set(), stays = [];
    items.filter(i => i.kind === 'arr').sort((x, y) => x.t - y.t).forEach(arr => {
      let best = null, bestGap = 1e9;
      deps.forEach(d => {
        if (arr.pairKey) {             // partner rotations: the published return flight, however long the stay
          if (!used.has(d) && d.pairKey === arr.pairKey) { const gap = cyc(d.t - arr.t); if (gap >= 45 && gap < bestGap) { best = d; bestGap = gap; } }
          return;
        }
        if (used.has(d) || d.carrier !== arr.carrier || d.spec !== arr.spec || d.pool !== arr.pool) return;
        const gap = cyc(d.t - arr.t);
        if (gap >= (arr.pool.endsWith('|dom') ? 40 : 75) && gap <= 780 && gap < bestGap) { best = d; bestGap = gap; }
      });
      if (!best) return;
      used.add(best); arr.turn = best;
      if (bestGap <= TOW_AFTER) { arr.e = arr.t + bestGap; best.merged = true; }
      else stays.push({ ...arr, id: arr.id + 'S', kind: 'stay', s: arr.t + 40, e: arr.t + bestGap - 95, arrItem: arr });
    });
    for (let i = items.length - 1; i >= 0; i--) if (items[i].merged) items.splice(i, 1);
    // gate assignment, in priority order: (1) ANA/JAL flights at their home side, spilling to the rest
    // of the terminal, then the remote apron nearest that terminal; (2) long stays keep their
    // arrival gate, or move to another gate free for the whole stay, else are towed remote; (3) illustrative partner traffic fills what's left
    const occ = {};                                   // gate → [intervals]
    const free = (gate, it) => {
      const g = gateByNum[gate]; if (!g || g.restricted) return false;
      if ((occ[gate] || []).some(o => winOverlap(o, it))) return false;
      return !(L.GATE_CONFLICTS[gate] || []).some(n2 => (occ[n2] || []).some(o => winOverlap(o, it)));
    };
    const take = (it, gate) => { it.gate = gate; (occ[gate] = occ[gate] || []).push(it); };
    // nearest remote stands first: T3 → its pocket; domestic → beside the T1/T2 hall; then the east apron
    // closest first: T4/T5/T6 → beside T6, then the west apron; T3 → between its piers, then outside them
    // (own side first), then the east apron; domestic → beside the T1/T2 hall
    const REMOTE_ORDER = { asia: ['t3n', 't3s', 'east', 'dom'], 'JAL|asia': ['t3s', 't3n', 'east', 'dom'],
      dom: ['dom', 'east'], na: ['t56', 'west'], long: ['t56', 'west'], lcc: ['t56', 'west'], cargo: ['cargo'] };
    const remoteFor = it => {
      const k = it.pool.split('|')[1] || it.pool; let order = REMOTE_ORDER[it.pool] || REMOTE_ORDER[k] || ['t56', 'west'];
      // ANA / JAL aircraft parked between flights can also use their own hangar apron
      // (long layovers of 5 h+, e.g. overnight, go there first — as at a real home base)
      if (it.kind === 'stay' && !it.cargo && (it.carrier === 'ANA' || it.carrier === 'JAL')) {
        const hg = it.carrier === 'ANA' ? 'hgana' : 'hgjal';
        const bay = it.carrier === 'ANA' ? 'bayana' : 'bayjal';
        order = cyc(it.e - it.s) >= 300 ? (hash(it.id) % 3 === 0 ? [bay, hg, ...order] : [hg, ...order]) : [...order, hg];
      }
      return order.flatMap(area => L.REMOTE.filter(r => r.area === area));
    };
    const tryList = (it, list, spread) => {
      const start = spread ? hash(it.dest || it.id) % Math.max(1, list.length) : 0;
      for (let k = 0; k < list.length; k++) { const gn = list[(start + k) % list.length]; if (free(gn, it)) return gn; }
      return null;
    };
    // heavy maintenance: two ANA and two JAL aircraft (from today's fleet types) in the hangar all day
    ['ANA', 'JAL'].forEach(c => {
      const specs = [...new Set(items.filter(i => i.carrier === c && !i.partner && !i.cargo).map(i => i.spec))].sort();
      const bays = L.REMOTE.filter(r => r.area === (c === 'ANA' ? 'bayana' : 'bayjal'));
      [0, 1].forEach(k => {
        if (!specs.length || !bays[k * 3]) return;
        const spec = specs[(hash(jstDate.toISOString().slice(0, 10) + c) + k * 5) % specs.length];
        const it = { id: c + 'CHK' + k, kind: 'check', carrier: c, livery: c, spec, pool: c + '|dom', no: c + ' maintenance', acName: SPECS[spec].name, airline: c, s: 0, e: 1440, check: 'Heavy maintenance (C-check)' };
        take(it, bays[k * 3].num); items.push(it);
      });
    });
    const real = items.filter(i => !i.synthetic && i.kind !== 'check').sort((a, b) => (a.partner ? 1 : 0) - (b.partner ? 1 : 0) || a.s - b.s);   // ANA/JAL first
    real.forEach(it => {
      const home = L.POOLS[it.pool] || [];
      let gate = null;
      // the gate the booking pages show for this flight (js/flights.js), if it's free
      const gOut = G('nrtGateOut'), gIn = G('nrtGateIn'), gJal = G('jalGateLabel');
      let label = '';
      try { if (!it.partner) label = it.carrier === 'JAL' ? gJal('', it.dest) : it.kind === 'dep' ? gOut(it.dest) : gIn(it.dest, false); } catch (e) { /* older flights.js */ }
      const pref = +((label || '').match(/Gate (\d+)/) || [])[1];
      if (pref && home.includes(pref) && free(pref, it)) gate = pref;
      if (gate == null) gate = tryList(it, home, true);
      if (gate == null) gate = tryList(it, (L.SPILL || {})[it.pool] || [], false);
      if (gate == null) gate = tryList(it, remoteFor(it).map(r => r.num), false);
      if (gate != null) take(it, gate);
    });
    // long stays: stay on the arrival gate until another flight needs it, then tow (10 min before) to
    // another contact gate free for the rest of the stay, else the nearest remote stand
    const needAt = (gate, st) => {                     // minutes into the stay when this gate is next needed
      let first = st.e - st.s;
      [gate, ...(L.GATE_CONFLICTS[gate] || [])].forEach(gn => (occ[gn] || []).forEach(o => {
        if (o === st.arrItem || o.arrItem === st.arrItem) return;
        if (inWin(st.s, o.s, o.e)) first = 0;
        else { const d = cyc(o.s - st.s); if (d < first) first = d; }
      }));
      return first;
    };
    stays.sort((a, b) => a.s - b.s).forEach(st => {
      const g0 = st.arrItem.gate, len = st.e - st.s;
      let keep = (g0 != null && !gateByNum[g0].remote) ? needAt(g0, st) - 10 : 0;
      if (keep >= len - 10) { take(st, g0); st.towed = false; items.push(st); return; }   // the gate is free all stay
      let rest = st;
      if (keep >= 20) {                                 // part 1: on the arrival gate until it's needed
        const a1 = { ...st, id: st.id + '1', e: st.s + keep, towAt: st.s + keep };
        take(a1, g0); items.push(a1);
        rest = { ...st, id: st.id + '2', s: st.s + keep };
        a1.next = rest;
      }
      let gate = tryList(rest, [...(L.POOLS[rest.pool] || []), ...((L.SPILL || {})[rest.pool] || [])], false);
      if (gate == null) gate = tryList(rest, remoteFor(rest).map(r => r.num), false);
      if (gate != null) { take(rest, gate); rest.towed = true; items.push(rest); }
    });
    items.filter(i => i.synthetic).sort((a, b) => a.s - b.s).forEach(it => {
      const gate = tryList(it, [...(L.POOLS[it.pool] || []), ...((L.SPILL || {})[it.pool] || [])], true);
      if (gate != null) take(it, gate);
    });
    // movements for every scheduled flight: landing → taxi in to its stand, and pushback → taxi out →
    // line up → take-off. Taxi time comes from the actual route length.
    const moves = [];
    items.forEach(it => {
      if (it.synthetic || it.kind === 'stay' || it.gate == null) return;
      if (it.kind === 'arr') {
        const rwy = hash(it.no) % 3, path = TAXI.route('in', it.gate, rwy, SPECS[it.spec].L * acScale / 2), dur = path ? taxiMinutes(path.L) : 6;
        const acc = TAXI.runwayAccess('landing', rwy);
        const rm = { ...it, id: it.id + 'R', phase: 'landing', s: it.t - dur - 3.5, e: it.t - dur, rwy, exitAt: acc ? acc.s - 14 : null };
        moves.push(rm);
        if (path) moves.push({ ...it, id: it.id + 'T', phase: 'taxiin', s: it.t - dur, e: it.t, rwy, _path: path, _pathKey: 'taxiin|' + state.flowNorth + '|' + acScale.toFixed(2), rwyMove: rm, gateItem: it });
        else rm.solo = true;
      }
      const dep = it.kind === 'dep' ? it : it.turn && it.turn.merged ? it.turn : null;
      if (dep) {
        const rwy = hash(dep.no) % 3, path = outRoute(it.gate, rwy, SPECS[it.spec].L * acScale / 2, hash(dep.no)), dur = path ? taxiMinutes(path.L) + (path.stopS != null ? DEICE_DWELL : 0) : 8;
        const acc = TAXI.runwayAccess('takeoff', rwy), base = { ...dep, gate: it.gate, spec: it.spec, livery: it.livery, acName: it.acName };
        const rm = { ...base, id: dep.id + 'R', phase: 'takeoff', s: dep.t + dur, e: dep.t + dur + 4.5, rwy, lineupAt: acc ? acc.s + 14 : 40 };
        if (path) moves.push({ ...base, id: dep.id + 'T', phase: 'taxiout', s: dep.t, e: dep.t + dur, rwy, _path: path, _pathKey: 'taxiout|' + state.flowNorth + '|' + acScale.toFixed(2) + '|' + !!state.deice, rwyMove: rm, gateItem: it });
        else rm.solo = true;
        moves.push(rm);
      }
    });
    deconflict(moves);
    return { items: items.filter(i => i.gate != null), moves, unparked: items.filter(i => i.gate == null && !i.synthetic).map(i => i.no + ' ' + i.kind + ' ' + i.pool) };
  }

  // ── Taxi routing ─────────────────────────────────────────────────────────
  // A graph of the taxiway + apron taxilane network (nodes at every junction), shortest paths from
  // each runway's exit / entry point to every stand, and smoothed (filleted) paths the aircraft
  // follow: landing → rollout → runway exit → taxi in → stand; pushback → taxi out → line up → take-off.
  // runways each phase can use (indexes into L.RUNWAYS): take-off 16R · 09R · 09N, landing 16L · 09L · 09N (09N mixed)
  const RWY_IDX = { takeoff: [0, 3, 4], landing: [1, 2, 4] };
  const TAXI = (function () {
    const nodes = [], key = {}, adj = [], adjIn = [], edges = [], rwyEdges = [];
    // one-way flow on the dual taxiways (+1 = toward increasing x / y): no head-on meetings
    const ONE_WAY_H = { 720: 1, 750: -1, '-20': 1, '-50': -1 }, ONE_WAY_V = { 660: -1, 690: 1, 920: 1, 950: -1 };
    const nodeAt = (x, y) => { const k = Math.round(x * 2) + ',' + Math.round(y * 2); if (key[k] == null) { key[k] = nodes.length; nodes.push([x, y]); adj.push([]); adjIn.push([]); } return key[k]; };
    const segs = [...L.TAXIWAYS.map(s => ({ a: s[0], b: s[1], tw: true })), ...(L.TAXILANES || []).map(s => ({ a: s[0], b: s[1] }))];
    // apron lanes that stop short of the lane they lead to: join each loose end to the nearest lane (≤ 60)
    const near = (p, skip) => { let best = null; segs.forEach((T, ti) => { if (ti === skip) return;
      const dx = T.b[0] - T.a[0], dy = T.b[1] - T.a[1], l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - T.a[0]) * dx + (p[1] - T.a[1]) * dy) / l2));
      const q = [T.a[0] + dx * t, T.a[1] + dy * t], d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (!best || d < best.d) best = { d, q }; }); return best; };
    segs.slice().forEach((S, si) => { if (S.tw) return; [S.a, S.b].forEach(p => { const n = near(p, si); if (n && n.d > 1.5 && n.d <= 60) segs.push({ a: p, b: n.q, link: true }); }); });
    segs.forEach((S, si) => {
      const [ax, ay] = S.a, dx = S.b[0] - ax, dy = S.b[1] - ay, len = Math.hypot(dx, dy); if (len < 1) return;
      const ts = [0, 1];
      segs.forEach((T, ti) => {
        if (ti === si) return;
        const ex = T.b[0] - T.a[0], ey = T.b[1] - T.a[1], el = Math.hypot(ex, ey), den = dx * ey - dy * ex;
        if (Math.abs(den) > 1e-9 && el > 1) {
          const qx = T.a[0] - ax, qy = T.a[1] - ay, t = (qx * ey - qy * ex) / den, u = (qx * dy - qy * dx) / den;
          if (t > -1.5 / len && t < 1 + 1.5 / len && u > -1.5 / el && u < 1 + 1.5 / el) ts.push(Math.min(1, Math.max(0, t)));
        }
        [T.a, T.b].forEach(p => {                       // lane ends touching this segment (T-junctions, collinear joins)
          const t = ((p[0] - ax) * dx + (p[1] - ay) * dy) / (len * len); if (t <= 0 || t >= 1) return;
          if (Math.hypot(p[0] - ax - dx * t, p[1] - ay - dy * t) < 1.5) ts.push(t);
        });
      });
      ts.sort((p, q) => p - q); let prev = null;
      const way = !S.tw ? 0 : Math.abs(dy) < 0.5 ? (ONE_WAY_H[ay] || 0) * Math.sign(dx) : Math.abs(dx) < 0.5 ? (ONE_WAY_V[ax] || 0) * Math.sign(dy) : 0;   // +1 a→b only, −1 b→a only
      ts.forEach(t => {
        const n = nodeAt(ax + dx * t, ay + dy * t);
        const mx = (nodes[n][0] + (prev != null ? nodes[prev][0] : nodes[n][0])) / 2, my = (nodes[n][1] + (prev != null ? nodes[prev][1] : nodes[n][1])) / 2;
        const onApron = S.tw || S.link || (L.APRONS || []).some(r => mx >= r.x1 - 3 && mx <= r.x2 + 3 && my >= r.y1 - 3 && my <= r.y2 + 3);   // apron lanes never cross the runway strip
        if (prev != null && prev !== n && onApron) {
          // crossing a runway costs a lot, so routes go round the runway ends whenever there's a way
          const P = nodes[prev], Q = nodes[n], ex = Q[0] - P[0], ey = Q[1] - P[1];
          const crosses = L.RUNWAYS.some(r => {
            const rx = r.x2 - r.x1, ry = r.y2 - r.y1, den = ex * ry - ey * rx; if (Math.abs(den) < 1e-9) return false;
            const qx = r.x1 - P[0], qy = r.y1 - P[1], u = (qx * ry - qy * rx) / den, v = (qx * ey - qy * ex) / den;
            return u > 0.01 && u < 0.99 && v > 0 && v < 1;
          });
          const d = Math.hypot(ex, ey) + (crosses ? 4000 : 0);
          if (way >= 0) { adj[prev].push([n, d]); adjIn[n].push([prev, d]); }
          if (way <= 0) { adj[n].push([prev, d]); adjIn[prev].push([n, d]); }
          edges.push([prev, n]); if (S.tw) rwyEdges.push([prev, n]);
        }
        prev = n;
      });
    });
    const dist2 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    // where a stand's lead-in line meets the lane in front of it (same rule as the painted lead-in lines)
    const footCache = {};
    function standFoot(g) {
      if (footCache[g.num]) return footCache[g.num];
      let best = null;
      edges.forEach(([i, j]) => {
        const A = nodes[i], B = nodes[j], l = dist2(A, B), lx = (B[0] - A[0]) / l, ly = (B[1] - A[1]) / l;
        if (Math.abs(lx * g.nx + ly * g.ny) > 0.2) return;
        const cr = (ax, ay, bx, by) => ax * by - ay * bx, den = cr(g.nx, g.ny, lx, ly); if (Math.abs(den) < 1e-6) return;
        const ex = A[0] - g.x, ey = A[1] - g.y, dd = cr(ex, ey, lx, ly) / den, t = cr(ex, ey, g.nx, g.ny) / den;
        if (dd < 25 || dd > 95 || t < -0.5 || t > l + 0.5) return;
        if (!best || dd < best.dd) best = { dd, i, j, p: [g.x + g.nx * dd, g.y + g.ny * dd] };
      });
      if (!best) {                                      // no lane straight ahead: push back clear of the stand (K), then a painted link to the nearest lane (Q)
        const K = [g.x + g.nx * 34, g.y + g.ny * 34];
        edges.forEach(([i, j]) => {
          const A = nodes[i], B = nodes[j], dx = B[0] - A[0], dy = B[1] - A[1], t = Math.max(0, Math.min(1, ((K[0] - A[0]) * dx + (K[1] - A[1]) * dy) / (dx * dx + dy * dy || 1)));
          const p = [A[0] + dx * t, A[1] + dy * t], d = dist2(p, K);
          if (!best || d < best.d) best = { d, dd: 34, k: K, i, j, p };
        });
      }
      return (footCache[g.num] = best);
    }
    function dijkstra(src, A = adj) {                  // src: a point on edge i–j; A = adjacency (adjIn searches backwards)
      const n = nodes.length, dist = new Float64Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1), done = new Uint8Array(n);
      dist[src.i] = dist2(src.p, nodes[src.i]); dist[src.j] = dist2(src.p, nodes[src.j]);
      const heap = [[dist[src.i], src.i], [dist[src.j], src.j]];
      const push = e => { heap.push(e); let k = heap.length - 1; while (k) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
      const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
      heap.sort((a, b) => a[0] - b[0]);
      while (heap.length) {
        const [d, u] = pop(); if (done[u]) continue; done[u] = 1;
        A[u].forEach(([v, w]) => { if (d + w < dist[v]) { dist[v] = d + w; prev[v] = u; push([dist[v], v]); } });
      }
      return { dist, prev };
    }
    // runway exit (landing) / entry (take-off) point: where a taxiway crosses the runway centreline
    const access = {};
    function runwayAccess(phase, idx) {
      const k = phase + '|' + idx + '|' + state.flowNorth; if (access[k]) return access[k];
      const r = L.RUNWAYS[RWY_IDX[phase][idx]];
      const a = state.flowNorth ? [r.x1, r.y1] : [r.x2, r.y2], b = state.flowNorth ? [r.x2, r.y2] : [r.x1, r.y1];
      const len = dist2(a, b), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, cr = [];
      rwyEdges.forEach(([i, j]) => {
        const A = nodes[i], B = nodes[j], ex = B[0] - A[0], ey = B[1] - A[1], den = ux * ey - uy * ex; if (Math.abs(den) < 1e-6) return;
        const qx = A[0] - a[0], qy = A[1] - a[1], s = (qx * ey - qy * ex) / den, u = (qx * uy - qy * ux) / den;
        if (u < 0 || u > 1 || s < 5 || s > len - 5) return;
        cr.push({ s, i, j, p: [a[0] + ux * s, a[1] + uy * s] });
      });
      cr.sort((p, q) => p.s - q.s);
      const pick = phase === 'takeoff' ? cr[0] : (cr.find(c => c.s >= len * 0.42) || cr[cr.length - 1]);
      return (access[k] = { ...pick, u: [ux, uy], tree: null });
    }
    // filleted polyline → { pts, cum, L }
    function smooth(raw, R = 16) {
      const P = raw.filter((p, k) => !k || dist2(p, raw[k - 1]) > 0.5), out = [P[0]];
      for (let k = 1; k < P.length - 1; k++) {
        const A = P[k - 1], B = P[k], C = P[k + 1], la = dist2(A, B), lc = dist2(B, C), r = Math.min(R, la / 2, lc / 2);
        const p0 = [B[0] + (A[0] - B[0]) / la * r, B[1] + (A[1] - B[1]) / la * r], p2 = [B[0] + (C[0] - B[0]) / lc * r, B[1] + (C[1] - B[1]) / lc * r];
        for (let q = 0; q <= 8; q++) { const t = q / 8, s = 1 - t; out.push([s * s * p0[0] + 2 * s * t * B[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * B[1] + t * t * p2[1]]); }
      }
      out.push(P[P.length - 1]);
      const pts = out.filter((p, k) => !k || dist2(p, out[k - 1]) > 0.05), cum = [0];
      for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + dist2(pts[k], pts[k - 1]));
      return { pts, cum, L: cum[cum.length - 1] };
    }
    // taxi path between a runway access point and a stand. dir 'in' = runway → stand, 'out' = stand → runway
    function route(dir, gateNum, rwy, half = 30) {
      const acc = runwayAccess(dir === 'in' ? 'landing' : 'takeoff', rwy), g = gateByNum[gateNum]; if (!acc || !g) return null;
      if (!acc.tree) acc.tree = dijkstra(acc, dir === 'in' ? adj : adjIn);   // in: runway → stands; out: stands → runway (reverse search)
      const f = standFoot(g); if (!f) return null;
      const { dist, prev } = acc.tree, di = dist[f.i] + dist2(f.p, nodes[f.i]), dj = dist[f.j] + dist2(f.p, nodes[f.j]);
      if (!isFinite(Math.min(di, dj))) return null;      // not connected: never draw a straight jump across the airfield
      let u = di <= dj ? f.i : f.j; const chain = [];
      while (u >= 0) { chain.push(nodes[u]); const nx = prev[u]; u = nx; }
      // chain runs stand-side → runway-side; drop the far node if the access point lies between it and its neighbour
      const [ux, uy] = acc.u, onRwy = acc.p;
      let pts = [...(f.k ? [f.k] : []), f.p, ...chain, onRwy];
      if (dir === 'in') {
        const stand = [g.x + g.nx * (3 + half), g.y + g.ny * (3 + half)];
        pts = [[onRwy[0] - ux * 14, onRwy[1] - uy * 14], ...pts.reverse(), stand];
      } else pts = [...pts, [onRwy[0] + ux * 14, onRwy[1] + uy * 14]];
      return smooth(pts);
    }
    return { route, runwayAccess, standFoot, nodes, edges, footCache, adj, adjIn, dijkstra, smooth, links: segs.filter(x => x.link) };
  })();
  // paint the lead-in lines the stand markings couldn't draw (no lane square in front of the stand within 30–85)
  (function () {
    const geos = [];
    [...L.GATES, ...L.REMOTE].forEach(g => {
      if (g.restricted) return;
      const f = TAXI.standFoot(g); if (!f) return;
      if (f.k) geos.push(ribbon([[g.x + g.nx * 31, g.y + g.ny * 31], f.k, f.p], 0.35, 0.12));
      else if (f.dd > 85 || f.dd < 30) geos.push(ribbon([[g.x + g.nx * Math.min(31, f.dd), g.y + g.ny * Math.min(31, f.dd)], f.p], 0.35, 0.12));
    });
    TAXI.links.forEach(k => geos.push(ribbon([k.a, k.b], 0.35, 0.12)));          // painted joins for lanes that stopped short
    if (geos.length) world.add(new THREE.Mesh(mergeGeometries(geos), MARK.yellow));
  })();
  // time to taxi a path (plan units are 4 m; ~9 m/s average including turns), minutes
  const taxiMinutes = L => Math.min(18, Math.max(2.5, L * 4 / 9 / 60));
  // position + heading at fraction p of a smoothed path (accelerate / slow down over the first/last 10 %)
  function alongPath(path, p) {
    const a = 0.1, v = 1 / (1 - a), s = (p < a ? v * p * p / (2 * a) : p > 1 - a ? 1 - v * (1 - p) * (1 - p) / (2 * a) : v * (p - a / 2)) * path.L;
    const { pts, cum } = path; let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
    const A = pts[lo], B = pts[hi], seg = cum[hi] - cum[lo] || 1, t = Math.min(1, Math.max(0, (s - cum[lo]) / seg));
    return { x: A[0] + (B[0] - A[0]) * t, y: A[1] + (B[1] - A[1]) * t, h: Math.atan2(B[0] - A[0], B[1] - A[1]) };
  }

  // Ground traffic separation: walk the day's taxi movements in time order and give each the smallest
  // hold (departures wait longer at the gate before pushback; arrivals land a little earlier and wait
  // at their stand) so no two taxiing aircraft come within SEP of each other, and runway use on each
  // runway is spaced at least RWY_GAP minutes apart.
  function deconflict(moves) {
    const CELL = 40, SEP = 32, STEP = 1 / 6, NB = Math.round(1440 / STEP), RWY_GAP = 1.2;
    const grid = new Map(), rwyTimes = {};
    const tb = t => ((Math.round(t / STEP) % NB) + NB) % NB;
    const cellKey = (x, y, b) => Math.floor(x / CELL) + ',' + Math.floor(y / CELL) + ',' + b;
    // candidate timing for move m on runway r with offset off (min): { s, e, path, dur, rwyT }
    const plan = (m, r, off) => {
      const half = SPECS[m.spec].L * acScale / 2, path = r === m.rwy ? m._path : TAXI.route(m.phase === 'taxiin' ? 'in' : 'out', m.gate, r, half);
      if (!path) return null;
      const dur = taxiMinutes(path.L);
      if (m.phase === 'taxiout') { const s0 = m.t0 + off; return { r, off, path, dur, s: s0, e: s0 + dur, rwyT: s0 + dur + 0.5 }; }
      const e0 = m.tg + off; return { r, off, path, dur, s: e0 - dur, e: e0, rwyT: e0 - dur - 1.05 };
    };
    const samples = (m, c) => {
      const out = [], n = Math.max(1, Math.round(c.dur / STEP)), L = c.path.L, near = 3 + SPECS[m.spec].L * acScale / 2 + 36;
      for (let k = 0; k <= n; k++) {
        const p = k / n; if (m.phase === 'taxiin' && p * L > L - near) continue;     // final turn into the stand: neighbouring stands are close by design
        if (m.phase === 'taxiout' && p * L < 20) continue;                             // pushback spot on the stand's own lane
        const q = alongPath(c.path, p); out.push([q.x, q.y, tb(c.s + k * c.dur / n)]);
      }
      return out;
    };
    const conflicts = (pts) => {
      let c = 0;
      for (const [x, y, b] of pts) {
        const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL); let hit = false;
        for (let i = -1; i <= 1 && !hit; i++) for (let j = -1; j <= 1 && !hit; j++) {
          const arr = grid.get((cx + i) + ',' + (cy + j) + ',' + b); if (!arr) continue;
          for (const o of arr) if (Math.hypot(o[0] - x, o[1] - y) < SEP) { hit = true; break; }
        }
        if (hit) c++;
      }
      return c;
    };
    const rwyClash = (key, t) => (rwyTimes[key] || []).some(u => Math.abs(cyc(t - u + 720) - 720) < RWY_GAP);
    moves.filter(m => m._path).forEach(m => { m.t0 = m.s; m.tg = m.e; });
    moves.filter(m => m._path).sort((a, b) => a.s - b.s).forEach(m => {
      const sign = m.phase === 'taxiout' ? 1 : -1, maxD = m.phase === 'taxiout' ? 15 : 10, ph = m.rwyMove.phase;
      let best = null;
      for (let d = 0; d <= maxD && !(best && best.c === 0); d += 0.5) {
        [m.rwy, ...[0, 1, 2].filter(r => r !== m.rwy)].forEach(r => {
          const c = plan(m, r, sign * d); if (!c) return;
          c.pts = samples(m, c); c.c = conflicts(c.pts) + (rwyClash(RWY_IDX[ph][r], c.rwyT) ? 100 : 0);
          c.score = c.c * 1000 + d + c.dur * 0.25;                                     // fewest conflicts, then least delay, then shortest taxi
          if (!best || c.score < best.score) best = c;
        });
      }
      if (!best) return;
      const rm = m.rwyMove, acc = TAXI.runwayAccess(ph, best.r);
      m.rwy = rm.rwy = best.r; m._path = best.path; m.s = best.s; m.e = best.e; m._conf = best.c;
      if (ph === 'takeoff') { rm.s = best.e; rm.e = best.e + 4; rm.lineupAt = acc ? acc.s + 14 : 40; }
      else { rm.e = best.s; rm.s = best.s - 3.5; rm.exitAt = acc ? acc.s - 14 : null; }
      const gi = m.gateItem;
      if (best.off) {
        if (ph === 'takeoff') { gi.pushAt = (gi.kind === 'dep' ? gi.t : gi.turn.t) + best.off; gi.e += best.off; }   // holds at the gate, pushes back later
        else gi.s += best.off;                                                                                      // lands earlier, waits on its stand
      }
      best.pts.forEach(([x, y, b]) => { const k = cellKey(x, y, b); (grid.get(k) || grid.set(k, []).get(k)).push([x, y]); });
      (rwyTimes[RWY_IDX[ph][best.r]] = rwyTimes[RWY_IDX[ph][best.r]] || []).push(best.rwyT);   // keyed by runway: 09N's take-offs and landings share one queue
    });
  }

  // ── Terminal capacity read, computed from the day's plan ─────────────────
  // peak contact-gate occupancy (sampled every 5 min), remote stands used by that terminal's flights,
  // flights per day, and which airlines actually use the terminal, grouped by alliance
  const HOME_ZONE = pool => pool === 'cargo' ? 'cargo' : pool.endsWith('|dom') ? (pool.startsWith('JAL') ? 't1' : 't2')
    : pool === 'lcc' ? 't6' : pool.endsWith('|na') ? 't4' : pool.endsWith('|long') ? 't5' : 't3';
  const ALLIANCE_LABEL = { star: 'Star Alliance', oneworld: 'Oneworld', skyteam: 'SkyTeam' };
  function zoneStats(plan) {
    const out = {}, zoneOfGate = {};
    L.GATES.forEach(g => { zoneOfGate[g.num] = g.zone; });
    Object.keys(L.ZONES).forEach(z => { out[z] = { gates: L.GATES.filter(g => g.zone === z && !g.restricted).length, peak: 0, peakAt: 0, remoteAtPeak: 0, remotePeak: 0, flights: 0, airlines: {} }; });
    plan.items.forEach(it => {
      if (it.kind === 'check') return;
      const z = typeof it.gate === 'number' ? zoneOfGate[it.gate] : HOME_ZONE(it.pool), o = out[z]; if (!o) return;
      if (it.kind !== 'stay') o.flights += it.turn ? 2 : 1;
      const name = it.airline || (it.carrier === 'ANA' ? 'ANA' : it.carrier === 'JAL' ? 'JAL' : null); if (!name) return;
      const grp = it.cargo ? (it.cargoGroup || 'Freighters') : it.lcc || z === 't6' ? 'LCC' : (z === 't1' || z === 't2') ? 'Domestic' : (it.carrier === 'ANA' ? 'Star Alliance' : it.carrier === 'JAL' ? 'Oneworld' : ALLIANCE_LABEL[it.alliance] || 'Independent');
      (o.airlines[grp] = o.airlines[grp] || new Set()).add(name);
    });
    // operating hours only: aircraft parked overnight on remote stands are normal and don't make a terminal 'full'
    // hangar aprons: how many ANA / JAL aircraft are parked there at once (all day)
    const areaOf = {}; L.REMOTE.forEach(r => { areaOf[r.num] = r.area; });
    const HG = { hgana: 'hgana', hgjal: 'hgjal', bayana: 'hgana', bayjal: 'hgjal' };
    ['hgana', 'hgjal'].forEach(z => { if (out[z]) { out[z].parked = 0; out[z].parkedAt = 0; out[z].heavy = 0; out[z].overnight = 0; } });
    plan.items.forEach(it => { const a = areaOf[it.gate]; if (a === 'bayana' || a === 'bayjal') { const o = out[HG[a]]; if (o) { if (it.kind === 'check') o.heavy++; else o.overnight++; } } });
    for (let t = 0; t < 1440; t += 5) {
      const n = {}; plan.items.forEach(it => { const a = HG[areaOf[it.gate]]; if (a && inWin(t, it.s, it.e)) n[a] = (n[a] || 0) + 1; });
      Object.entries(n).forEach(([a, k]) => { if (out[a] && k > out[a].parked) { out[a].parked = k; out[a].parkedAt = t; } });
    }
    for (let t = 300; t < 1380; t += 5) {
      const used = {}, rem = {};
      plan.items.forEach(it => {
        if (!inWin(t, it.s, it.e)) return;
        if (typeof it.gate === 'number') { const z = zoneOfGate[it.gate]; used[z] = (used[z] || 0) + 1; }
        // aircraft just parked between flights (towed stays) on remote stands are normal; count only flights
        // that board or arrive at a remote stand because no contact gate was free
        else if (it.kind !== 'stay' && it.kind !== 'check') { const z = HOME_ZONE(it.pool); rem[z] = (rem[z] || 0) + 1; }
      });
      Object.entries(out).forEach(([z, o]) => {
        const u = used[z] || 0, r = rem[z] || 0;
        if (u > o.peak || (u === o.peak && r > o.remoteAtPeak)) { o.peak = u; o.peakAt = t; o.remoteAtPeak = r; }
        o.remotePeak = Math.max(o.remotePeak, r);
      });
    }
    Object.values(out).forEach(o => {
      const ratio = o.peak / Math.max(1, o.gates);
      o.status = ratio >= 0.97 && o.remotePeak > 0 ? 'over' : ratio >= 0.8 || o.remotePeak > 0 ? 'tight' : 'ok';
      Object.keys(o.airlines).forEach(k => { o.airlines[k] = [...o.airlines[k]].sort((a, b) => (a === 'ANA' || a === 'JAL' ? -1 : b === 'ANA' || b === 'JAL' ? 1 : a.localeCompare(b))); });
    });
    return out;
  }

  // runway geometry for movements: [departure runways], [arrival runways], each with flow direction
  function runwayFor(phase, idx) {
    const r = L.RUNWAYS[RWY_IDX[phase][idx]];
    // RUNWAYS run x1,y1 → x2,y2 in the north/west flow; reverse for south/east flow
    const a = state.flowNorth ? W(r.x1, r.y1) : W(r.x2, r.y2), b = state.flowNorth ? W(r.x2, r.y2) : W(r.x1, r.y1);
    return { a, b, id: r.id, dir: b.clone().sub(a).normalize(), len: a.distanceTo(b) };
  }

  const aircraftGroup = new THREE.Group(); world.add(aircraftGroup);
  // aircraft are drawn larger than life (×1.3) and grow a little more as the camera pulls back
  let acScale = 1.3;
  const active = new Map();        // id → { obj, it }
  function nowMinutesJST() { const d = new Date(state.simTime + 9 * 3600000); return { min: d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60, date: d }; }
  function visibleCarrier(it) { return state.filter === 'all' || it.carrier === state.filter; }

  function placeGround(obj, it, min) {
    const g = gateByNum[it.gate], sp = SPECS[it.spec];
    let back = 0;
    const depT = it.pushAt != null ? it.pushAt : it.kind === 'dep' ? it.t : it.turn ? it.turn.t : null;
    if (depT != null && cyc(depT - min) < 4) {                                              // pushback onto the lane in the last 4 min
      const f = TAXI.standFoot(g), d0 = 3 + sp.L * acScale / 2;
      back = (1 - cyc(depT - min) / 4) * (f ? Math.max(8, f.dd - d0) : 22);
    }
    const d = 3 + sp.L * acScale / 2 + back, p = W(g.x + g.nx * d, g.y + g.ny * d);
    obj.position.set(p.x, 0, p.z);
    obj.rotation.set(0, Math.atan2(-g.nx, -g.ny), 0);                                        // nose toward the building
  }
  function placeTaxi(obj, it, min) {
    const key = it.phase + '|' + state.flowNorth + '|' + acScale.toFixed(2) + (it.phase === 'taxiout' ? '|' + !!state.deice : '');
    if (!it._path || it._pathKey !== key) { const half = SPECS[it.spec].L * acScale / 2; it._path = it.phase === 'taxiin' ? TAXI.route('in', it.gate, it.rwy, half) : outRoute(it.gate, it.rwy, half, hash(it.no)); it._pathKey = key; }
    it._spraying = false;
    if (!it._path) return;
    // live yielding: if another taxiing aircraft is just ahead, hold (fall a little behind schedule),
    // then catch up — never by more than a third of the remaining taxi time, so it still arrives on time
    const dt = it._lastMin == null ? 0 : cyc(min - it._lastMin + 720) - 720; it._lastMin = min;
    if (dt < 0 || dt > 2) it._lag = 0;
    let lag = it._lag || 0;
    if (dt > 0) {
      const h = obj.rotation.y, fx = Math.sin(h), fz = Math.cos(h);
      let blocked = false;
      active.forEach(({ obj: o, it: x }) => {
        if (blocked || o === obj || !(x.phase === 'taxiin' || x.phase === 'taxiout' || x.phase === 'takeoff') || o.position.y > 1) return;
        const vx = o.position.x - obj.position.x, vz = o.position.z - obj.position.z, d = Math.hypot(vx, vz);
        if (d > 1 && d < 30 && (vx * fx + vz * fz) > d * 0.7) blocked = true;
      });
      const room = Math.max(0, cyc(it.e - min) * 0.33);
      lag = blocked ? Math.min(room, lag + dt) : Math.max(0, Math.min(room, lag - dt * 0.6));
      it._lag = lag;
    }
    const el = cyc(min - it.s) - lag, T = it.e - it.s, P = it._path; let q;
    if (P.stopS != null) {                                   // taxi → de-icing bay (sprayed for DEICE_DWELL min) → runway
      const M = Math.max(0.5, T - DEICE_DWELL), tA = M * P.stopS / P.L;
      if (el < tA) q = alongDist(P, P.stopS * easeIO(el / tA));
      else if (el < tA + DEICE_DWELL) { q = alongDist(P, P.stopS - 0.5); it._spraying = true; }
      else q = alongDist(P, P.stopS + (P.L - P.stopS) * easeIO((el - tA - DEICE_DWELL) / Math.max(0.1, M - tA)));
    } else q = alongPath(P, Math.min(1, Math.max(0, el / T)));
    const w = W(q.x, q.y);
    obj.position.set(w.x, 0, w.z); obj.rotation.set(0, q.h, 0); obj.children[0].rotation.x = 0; obj.children[0].children[0].visible = true;
  }
  function placeMove(obj, it, min) {
    if (it.phase === 'taxiin' || it.phase === 'taxiout') return placeTaxi(obj, it, min);
    const rw = runwayFor(it.phase, it.rwy), p = Math.min(1, Math.max(0, cyc(min - it.s) / (it.e - it.s)));
    let dist, alt;
    if (it.phase === 'takeoff') {
      // lined up and holding for the first minute, then the take-off roll and climb-out
      const d0 = it.lineupAt ?? 40, hold = 0.5 / (it.e - it.s);
      if (p < hold) { dist = d0; alt = 0; }
      else if (p < hold + (1 - hold) * 0.33) { const q = (p - hold) / ((1 - hold) * 0.33); dist = d0 + q * q * rw.len * 0.5; alt = 0; }
      else { const q = (p - hold - (1 - hold) * 0.33) / ((1 - hold) * 0.67); dist = d0 + rw.len * 0.5 + q * 2600; alt = Math.pow(q, 1.25) * 230; }
    } else {
      const dE = it.exitAt ?? rw.len * 0.5;
      if (p < 0.7) { const q = p / 0.7; dist = 60 - (1 - q) * 2200; alt = Math.max(0, (60 - dist) * Math.tan(3 * DEG)); }
      else { const q = (p - 0.7) / 0.3; dist = 60 + (1 - (1 - q) * (1 - q)) * (dE - 60); alt = 0; }
    }
    const pos = rw.a.clone().addScaledVector(rw.dir, dist);
    obj.position.set(pos.x, alt, pos.z);
    const pitch = alt > 0 ? (it.phase === 'takeoff' ? -9 : 2.5) * DEG : 0;
    obj.rotation.set(0, Math.atan2(rw.dir.x, rw.dir.z), 0);
    obj.children[0].rotation.x = pitch; obj.children[0].children[0].visible = alt < 12;
  }

  // ── Ground service vehicles at the stands, following each turnaround ─────
  // After block-in: belt loaders + baggage tractors/carts (cargo: main-deck loader + ULD dollies), stairs + bus at
  // remote stands, catering trucks; before departure: fuel truck under the right wing, loading, then the pushback
  // tug at the nose. Vehicles sit on the aircraft's right (service) side; passengers use the left.
  const gse = (function () {
    const MAX = 6000, im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.25 }), MAX);
    im.frustumCulled = false; im.castShadow = true; im.count = 0; world.add(im);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), pos = new THREE.Vector3(), sc = new THREE.Vector3(), cc = new THREE.Color();
    const C = { tug: 0xf5f5f4, cart: 0x9ca3af, cover: 0x1e3a8a, belt: 0x6b7280, cater: 0xf8fafc, fuel: 0xe5e7eb, fuelBand: 0xdc2626, push: 0xfacc15, stairs: 0xf1f5f9, bus: 0x0b3d91, gpu: 0x4b5563, kloader: 0xf59e0b, uld: 0xcbd5e1 };
    let n = 0;
    // one box in the aircraft frame: a = metres-ish back from the nose, b = to the right, size [len, wid, ht], z0 = height of its base
    const put = (F, a, b, len, wid, ht, col, yaw = 0, z0 = 0, pitch = 0) => {
      if (n >= MAX) return;
      pos.set(F.nx - F.fx * a + F.rx * b, z0 + ht / 2, F.nz - F.fz * a + F.rz * b);
      e.set(pitch, F.ry + yaw, 0, 'YXZ'); q.setFromEuler(e); sc.set(wid, ht, len);
      m.compose(pos, q, sc); im.setMatrixAt(n, m); im.setColorAt(n, cc.setHex(col)); n++;
    };
    const train = (F, a0, b, k, uld) => {                                   // tractor + k carts (or ULD dollies) along the fuselage
      put(F, a0, b, 0.8, 0.45, 0.45, C.tug);
      for (let i = 0; i < k; i++) { const a = a0 + 1.05 + i * 1.0; put(F, a, b, 0.85, 0.5, 0.12, C.cart, 0, 0.12); if (uld) put(F, a, b, 0.75, 0.62, 0.45, C.uld, 0, 0.24); else put(F, a, b, 0.75, 0.46, 0.3, C.cover, 0, 0.24); }
    };
    const beltLoader = (F, a, fw, sill) => put(F, a, fw + 1.2, 2.2, 0.4, 0.18, C.belt, Math.PI / 2 + 0.25, sill * 0.45, -Math.atan2(sill, 2.2) * 0.8);
    function update(min, active, gateByNum) {
      n = 0;
      active.forEach(({ obj, it }) => {
        if (it.phase || it.kind === 'check' || !obj.visible) return;
        const sp = SPECS[it.spec]; if (!sp) return;
        const Lp = sp.L * acScale, fw = sp.r * acScale + 0.2, span = sp.S * acScale, ry = obj.rotation.y;
        const fx = Math.sin(ry), fz = Math.cos(ry), F = { ry, fx, fz, rx: -fz, rz: fx, nx: obj.position.x + fx * (Lp / 2 + 0.6), nz: obj.position.z + fz * (Lp / 2 + 0.6) };
        const depT = it.pushAt != null ? it.pushAt : it.kind === 'dep' ? it.t : it.turn ? it.turn.t : null;
        const since = cyc(min - it.s), toDep = depT != null ? cyc(depT - min) : 9999, arrived = it.kind === 'arr' && since < 30;
        const remote = typeof it.gate === 'string', cargo = it.pool === 'cargo', sill = sp.r * acScale * 1.3;
        if (toDep < 6) { put(F, -1.6, 0, 1.7, 0.95, 0.45, C.push, 0); return; }                                 // pushback tug only
        put(F, 1.0, -fw - 0.7, 0.6, 0.4, 0.4, C.gpu);                                                         // ground power unit
        const loading = depT != null && toDep < 40 && toDep >= 8;
        if (arrived || loading) {
          if (cargo) {                                                                                         // main-deck loader at the left rear door + ULD dollies
            put(F, 0.72 * Lp, -fw - 1.4, 2.2, 1.0, 0.5, C.kloader, 0, 0); put(F, 0.72 * Lp, -fw - 1.4, 1.8, 0.9, 0.2, C.kloader, 0, sill * 0.9);
            train(F, 0.72 * Lp - 4, -fw - 4.2, 4, true); train(F, 0.25 * Lp - 2, fw + 3.6, 3, true); beltLoader(F, 0.25 * Lp, fw, sill);
          } else {
            beltLoader(F, 0.27 * Lp, fw, sill); train(F, 0.27 * Lp - 1.5, fw + 3.4, Lp > 15 ? 4 : 3);
            beltLoader(F, 0.7 * Lp, fw, sill); train(F, 0.7 * Lp - 1.5, fw + 3.4, Lp > 15 ? 3 : 2);
          }
        }
        if (!cargo && (arrived ? since >= 8 : loading && toDep >= 25)) {                                        // catering trucks, body raised to the door sill
          [0.1 * Lp + 1, 0.86 * Lp].forEach(a => { put(F, a, fw + 1.6, 1.4, 0.6, 0.5, C.cater, Math.PI / 2); put(F, a, fw + 1.5, 1.2, 0.62, 0.7, C.cater, Math.PI / 2, sill * 0.75); });
        }
        if (depT != null && toDep < 55 && toDep >= 20) { put(F, 0.45 * Lp, 0.3 * span, 2.6, 0.62, 0.7, C.fuel); put(F, 0.45 * Lp, 0.3 * span, 2.62, 0.64, 0.12, C.fuelBand, 0, 0.45); }
        if (remote && !cargo && (arrived && since < 20 || depT != null && toDep < 30 && toDep >= 8)) {           // stairs + apron bus on the left
          put(F, 0.1 * Lp + 0.5, -fw - 1.0, 1.7, 0.5, sill, C.stairs, -Math.PI / 2, 0, 0);
          put(F, 0.32 * Lp, -fw - 6, 3.0, 0.7, 0.8, C.bus); if (Lp > 15) put(F, 0.6 * Lp, -fw - 6, 3.0, 0.7, 0.8, C.bus);
        }
      });
      im.count = n; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }
    return { update };
  })();
  // ── Support traffic: catering trucks from the flight kitchen, fuel bowsers from the fuel farm and baggage trains
  //    from the sorting centre drive to the stands along the taxiway network, timed to each turnaround ──
  const supportFleet = (function () {
    const SP = L.LANDSIDE.support, SV = L.LANDSIDE.service; if (!SP || !SV) return null;
    const N = TAXI.nodes, nb = N.map(() => []);
    TAXI.edges.forEach(([i, j]) => { const d = Math.hypot(N[i][0] - N[j][0], N[i][1] - N[j][1]); nb[i].push([j, d]); nb[j].push([i, d]); });
    const nearest = (x, y) => { let b = -1, bd = Infinity; N.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < bd && nb[i].length) { bd = d; b = i; } }); return b; };
    const tree = src => {
      const dist = new Float64Array(N.length).fill(Infinity), prev = new Int32Array(N.length).fill(-1), h = [[0, src]]; dist[src] = 0;
      while (h.length) {
        let mi = 0; for (let k = 1; k < h.length; k++) if (h[k][0] < h[mi][0]) mi = k;
        const [d, u] = h[mi]; h[mi] = h[h.length - 1]; h.pop(); if (d > dist[u]) continue;
        nb[u].forEach(([v, w]) => { if (d + w < dist[v]) { dist[v] = d + w; prev[v] = u; h.push([d + w, v]); } });
      }
      return { dist, prev };
    };
    const FF = SV.fuelFarm, K = SP.kitchen, B = SP.baggage;
    const src = {
      cater: { p: [K.x, K.y - K.d / 2 - 4] }, bag: { p: [B.x, B.y - B.d / 2 - 4] },
      fuel: SV.fuelRoad ? { p: SV.fuelRoad[SV.fuelRoad.length - 1], pre: [[FF.x1 + 30, SV.fuelRack.y], [FF.x1 - SV.fuelRing, SV.fuelRack.y], [FF.x1 - SV.fuelRing, FF.y1 - SV.fuelRing], [FF.x2 + SV.fuelRing, FF.y1 - SV.fuelRing], ...SV.fuelRoad.slice(0, -1)] } : { p: [FF.x2 + 6, (FF.y1 + FF.y2) / 2] },
    };
    Object.values(src).forEach(s => { s.n = nearest(...s.p); s.t = tree(s.n); });
    const cache = {};
    const offsetPts = (P, o) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * o, p[1] + (b[0] - a[0]) / l * o]; });
    function pathTo(kind, gnum) {
      const key = kind + gnum; if (key in cache) return cache[key];
      const g = gateByNum[gnum], S = src[kind], f = g && TAXI.standFoot(g); if (!f) return (cache[key] = null);
      const t = S.t, u0 = t.dist[f.i] <= t.dist[f.j] ? f.i : f.j; if (!isFinite(t.dist[u0])) return (cache[key] = null);
      const chain = []; for (let u = u0; u >= 0; u = t.prev[u]) chain.push(N[u]);
      chain.reverse();
      const park = [g.x + g.nx * 22 - g.ny * 9, g.y + g.ny * 22 + g.nx * 9];
      const mid = offsetPts(chain, 4.5);
      const p = TAXI.smooth([...(S.pre || []), S.p, ...mid, ...(f.k ? [f.k] : []), f.p, park], 8);
      return (cache[key] = p.L > 30 ? p : null);
    }
    const SPEED = 110;                                    // plan units per minute (~26 km/h)
    let trips = [], planRef = null;
    function build() {
      planRef = state.plan; trips = [];
      planRef.items.forEach(it => {
        if (typeof it.gate !== 'number' || !gateByNum[it.gate] || it.kind === 'check') return;
        const dur = cyc(it.e - it.s); if (dur < 25) return;
        const visit = (kind, a, b) => { const P = pathTo(kind, it.gate); if (!P) return; const tr = Math.min(25, P.L / SPEED); trips.push({ kind, P, it, s: cyc(a - tr), e: cyc(a), dir: 1 }, { kind, P, it, s: cyc(b), e: cyc(b + tr), dir: -1 }); };
        const dep = it.kind === 'dep' || it.turn, arr = it.kind === 'arr' || it.kind === 'stay';
        visit('cater', it.s + Math.min(10, dur * 0.2), it.s + Math.min(10, dur * 0.2) + Math.min(22, dur * 0.4));
        if (dep && dur > 60) visit('fuel', it.e - 55, it.e - 20);
        const P = pathTo('bag', it.gate);
        if (P && P.L < 2200) { if (arr) visit('bag', it.s + 3, it.s + 24); if (dep) visit('bag', it.e - 45, it.e - 14); }
      });
    }
    const MAX = 5000, im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.25 }), MAX);
    im.frustumCulled = false; im.castShadow = true; im.count = 0; world.add(im);
    const mist = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xffb066, size: 1.3, transparent: true, opacity: 0.75, depthWrite: false }));
    mist.geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(3 * 2400), 3)); mist.frustumCulled = false; world.add(mist);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), sc = new THREE.Vector3(), cc = new THREE.Color(), Yv = new THREE.Vector3(0, 1, 0);
    let n = 0;
    const put = (x, z, h, a, b, len, wid, ht, col, y0 = 0) => {   // a = forward offset, b = right offset (in the vehicle frame)
      if (n >= MAX) return; const fx = Math.sin(h), fz = Math.cos(h);
      pos.set(x + fx * a - fz * b, y0 + ht / 2 + 0.05, z + fz * a + fx * b); q.setFromAxisAngle(Yv, h); sc.set(wid, ht, len);
      m.compose(pos, q, sc); im.setMatrixAt(n, m); im.setColorAt(n, cc.setHex(col)); n++;
    };
    function update(min) {
      if (!state.plan) return;
      if (state.plan !== planRef) build();
      n = 0;
      trips.forEach(t => {
        if (!inWin(min, t.s, t.e) || !visibleCarrier(t.it)) return;
        const u = cyc(min - t.s) / (cyc(t.e - t.s) || 1), s = (t.dir > 0 ? easeIO(u) : 1 - easeIO(u)) * t.P.L, r = alongDist(t.P, s), w = W(r.x, r.y), h = r.h + (t.dir > 0 ? 0 : Math.PI);
        if (t.kind === 'cater') { put(w.x, w.z, h, 0.9, 0, 0.7, 0.62, 0.62, 0x1e3a8a); put(w.x, w.z, h, -0.35, 0, 1.6, 0.66, 0.85, 0xf8fafc, 0.25); }
        else if (t.kind === 'fuel') { put(w.x, w.z, h, 1.1, 0, 0.6, 0.62, 0.62, 0xdc2626); put(w.x, w.z, h, -0.4, 0, 2.0, 0.6, 0.62, 0xe5e7eb, 0.2); }
        else { put(w.x, w.z, h, 1.6, 0, 0.8, 0.45, 0.45, 0xf5f5f4); for (let k = 0; k < 3; k++) put(w.x, w.z, h, 0.6 - k * 1.0, 0, 0.85, 0.5, 0.42, 0x1e3a8a, 0.1); }
      });
      // de-icing: two spray trucks at the wingtips and a mist of fluid while an aircraft sits in a bay
      const mp = mist.geometry.attributes.position.array; let k = 0;
      active.forEach(({ obj, it }) => {
        if (!it._spraying || !obj.visible) return; const sp = SPECS[it.spec]; if (!sp) return;
        const span = sp.S * acScale, Lp = sp.L * acScale, h = obj.rotation.y;
        [-1, 1].forEach(sd => { put(obj.position.x, obj.position.z, h, -Lp * 0.05, sd * (span / 2 + 1.5), 2.0, 0.8, 0.9, 0xf97316); put(obj.position.x, obj.position.z, h, -Lp * 0.05, sd * (span / 2 + 0.8), 0.3, 0.3, 2.6, 0xf97316, 0.9); });
        for (let i = 0; i < 300 && k < 2400; i++, k++) {
          const a = (Math.random() - 0.5) * Lp, b = (Math.random() - 0.5) * span, fx = Math.sin(h), fz = Math.cos(h);
          mp[k * 3] = obj.position.x + fx * a - fz * b; mp[k * 3 + 1] = 1.5 + Math.random() * 5; mp[k * 3 + 2] = obj.position.z + fz * a + fx * b;
        }
      });
      mist.geometry.setDrawRange(0, k); mist.geometry.attributes.position.needsUpdate = true;
      im.count = n; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }
    return { update, trips: () => trips.length };
  })();
  // ── Airfield light animation: sequenced flashers ("rabbit") running in toward the threshold of the runways in use,
  //    and stop bars that switch off while an aircraft is cleared across / onto the runway ──
  function airfieldAnim(nowMs) {
    const R = lights.userData.rabbit, S = lights.userData.stop; if (!R || !S) return;
    const ra = R.geometry.attributes.position.array, ph = (nowMs % 500) / 500;
    rabbitSeqs.forEach((sq, k) => {
      const on = sq.end === (state.flowNorth ? 0 : 1), p = sq.pts[Math.min(sq.pts.length - 1, Math.floor(ph * sq.pts.length))];
      ra[k * 3] = p[0]; ra[k * 3 + 1] = on ? 1.1 : -50; ra[k * 3 + 2] = p[1];
    });
    R.geometry.attributes.position.needsUpdate = true;
    if (nowMs - (airfieldAnim.last || 0) < 200) return; airfieldAnim.last = nowMs;
    const sa = S.geometry.attributes.position.array, movers = [];
    active.forEach(({ obj, it }) => { if (it.phase === 'taxiout' || it.phase === 'taxiin' || it.phase === 'takeoff') movers.push(obj.position); });
    holdGroups.forEach(hg => {
      const clear = movers.some(p => Math.abs(p.x - hg.x) < 26 && Math.abs(p.z - hg.z) < 26);
      for (let i = hg.i0; i < hg.i0 + hg.n; i++) sa[i * 3 + 1] = clear ? -50 : 0.35;
    });
    S.geometry.attributes.position.needsUpdate = true;
  }

  // ── Sound (off until the user turns it on): airport hum, jet roar from take-offs / landings near the camera,
  //    a whine from taxiing aircraft, and rain. All synthesised; no audio files. ──
  const sound = (function () {
    let ctx = null, gHum, gJet, gTaxi, gRain, on = false;
    const noise = (c, brown) => { const b = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = b.getChannelData(0); let l = 0;
      for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { l = (l + 0.02 * w) / 1.02; d[i] = l * 3.5; } else d[i] = w; }
      const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.start(); return s; };
    const chain = (src, type, f, q) => { const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; if (q) fl.Q.value = q; const g = ctx.createGain(); g.gain.value = 0; src.connect(fl).connect(g).connect(ctx.destination); return g; };
    function start() {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (!gHum) { gHum = chain(noise(ctx, true), 'lowpass', 300); gJet = chain(noise(ctx, true), 'lowpass', 900); gTaxi = chain(noise(ctx, false), 'bandpass', 3200, 6); gRain = chain(noise(ctx, false), 'highpass', 2500); }
      ctx.resume();
    }
    function set(v) { on = v; if (v) start(); else if (ctx) [gHum, gJet, gTaxi, gRain].forEach(g => g && g.gain.setTargetAtTime(0, ctx.currentTime, 0.2)); }
    function update() {
      if (!on || !ctx) return;
      let jet = 0, taxi = 0; const c = camera.position;
      active.forEach(({ obj, it }) => {
        if (!it.phase) return; const d = c.distanceTo(obj.position);
        if (it.phase === 'takeoff' || it.phase === 'landing') jet += (it.phase === 'takeoff' ? 1 : 0.55) * Math.max(0, 1 - d / 1600) ** 2;
        else taxi += Math.max(0, 1 - d / 500) ** 2;
      });
      const zoom = Math.max(0, 1 - c.y / 1800), t = ctx.currentTime;
      gHum.gain.setTargetAtTime(0.05 + 0.06 * zoom, t, 0.5);
      gJet.gain.setTargetAtTime(Math.min(0.9, jet * 0.9), t, 0.4);
      gTaxi.gain.setTargetAtTime(Math.min(0.08, taxi * 0.05), t, 0.4);
      gRain.gain.setTargetAtTime(precip.visible && precip.userData.speed > 60 ? 0.07 : 0, t, 0.8);
    }
    return { set, update, get on() { return on; } };
  })();
  function refreshTraffic() {
    const { min, date } = nowMinutesJST();
    const dayKey = date.toISOString().slice(0, 10);
    if (dayKey !== state.dayKey) { state.dayKey = dayKey; state.plan = buildPlan(date); state.zoneStats = zoneStats(state.plan); opts.onZoneStats && opts.onZoneStats(state.zoneStats, date); active.forEach(a => aircraftGroup.remove(a.obj)); active.clear(); }
    const want = new Map();
    state.plan.items.forEach(it => { if (inWin(min, it.s, it.e) && visibleCarrier(it)) want.set(it.id, it); });
    state.plan.moves.forEach(it => { if (inWin(min, it.s, it.e) && visibleCarrier(it)) want.set(it.id, it); });
    active.forEach((a, id) => { if (!want.has(id)) { aircraftGroup.remove(a.obj); active.delete(id); } });
    want.forEach((it, id) => {
      if (!active.has(id)) { const obj = makeAircraft(it.spec, it.livery, it.airline || it.carrier); obj.userData.flight = it; aircraftGroup.add(obj); active.set(id, { obj, it }); }
    });
    active.forEach(({ obj, it }) => (it.phase ? placeMove : placeGround)(obj, it, min));
    gse.update(min, active, gateByNum);
    // HUD counts
    let ana = 0, jal = 0, oth = 0, mv = 0;
    active.forEach(({ it }) => { if (it.phase) mv++; else if (it.carrier === 'ANA') ana++; else if (it.carrier === 'JAL') jal++; else oth++; });
    opts.onTraffic && opts.onTraffic({ ana, jal, other: oth, moving: mv, min, live: state.live, weather: state.weather });
  }

  // ── Sun, sky, night lighting ─────────────────────────────────────────────
  function updateSky() {
    const { el, az } = sunPosition(new Date(state.simTime), NRT.lat, NRT.lon);
    const phi = (90 - el) * DEG, theta = az * DEG;
    const dir = new THREE.Vector3(Math.sin(phi) * Math.sin(theta), Math.cos(phi), -Math.sin(phi) * Math.cos(theta));
    const cc = state.weather ? state.weather.cloud / 100 : 0.2;
    [sky, envSky].forEach(s => {
      const u = s.material.uniforms;
      u.sunPosition.value.copy(dir);
      u.turbidity.value = 4 + cc * 8; u.rayleigh.value = 1.2 + cc * 1.5 - (el < 5 ? 0 : 0);
      u.mieCoefficient.value = 0.004 + cc * 0.01; u.mieDirectionalG.value = 0.82;
    });
    const day = THREE.MathUtils.clamp((el + 6) / 16, 0, 1);         // 0 = night, 1 = full day
    sun.position.copy(dir.clone().multiplyScalar(2400)); sun.target.position.set(0, 0, 0);
    sun.intensity = Math.max(0, day) * (2.4 - cc * 1.5);
    sun.color.setHSL(0.09, 0.6 - day * 0.45, 0.62 + day * 0.3);
    sun.castShadow = el > 1;
    hemi.intensity = 0.18 + day * (0.45 + cc * 0.2);
    hemi.color.setHSL(0.6, 0.5, 0.35 + day * 0.5);
    renderer.toneMappingExposure = 0.5 + day * 0.15;
    flood.intensity = (1 - day) * 0.9;
    const night = 1 - day;
    Object.values(zoneMats).forEach(m => {
      m.emissive.setHex(night > 0.35 ? 0xffffff : 0x000000);
      m.emissiveIntensity = night * (m.map === tex.glass ? 1.6 : 0.7);
    });
    const lowVis = (state.weather?.visibility ?? 25000) < 2500;
    lights.children.forEach(p => { p.visible = night > 0.3 || (lowVis && p.userData.lowVis); });
    { const ap = lights.children.find(p => p.material.color.getHex() === 0xfff7e0); if (ap) ap.material.size = lowVis ? 3.4 : 2.6; }
    if (lights.userData.rabbit) lights.userData.rabbit.material.size = lowVis ? 9 : 7;
    { const c = state.weather?.code, snowy = (c >= 71 && c <= 77) || c === 85 || c === 86;               // snow lies on the grass
      if (mats.grass.userData.snowy !== snowy) { mats.grass.userData.snowy = snowy;
        mats.grass.map = snowy ? (tex.snowField || (tex.snowField = canvasTex(256, 256, (cx, w, h) => { noise(cx, w, h, '#e4e9ee', 0.05, 9000); }, true))) : tex.grass; mats.grass.needsUpdate = true; } }
    nightMats.forEach(([m, d, n]) => { m.emissiveIntensity = d + (n - d) * THREE.MathUtils.smoothstep(night, 0.2, 0.8); });
    lights.userData.stars.visible = night > 0.6 && cc < 0.85;
    const fogCol = new THREE.Color().setHSL(0.58, 0.25 - cc * 0.15, 0.08 + day * (0.7 - cc * 0.2));
    scene.fog.color.copy(fogCol);
    const vis = state.weather?.visibility ?? 25000;
    scene.fog.density = THREE.MathUtils.clamp(0.35 / (vis / L.M_PER_UNIT), 0.00024, 0.004);   // always some haze, so the land beyond the airport fades out   // vis 7 km ≈ light haze, 500 m ≈ thick fog
    clouds.userData.base = cc * 0.75 * (0.4 + day * 0.6);
    clouds.material.color.setScalar(0.25 + day * 0.75);
    // re-light reflections when the sky changes noticeably
    const key = Math.round(el) + '|' + Math.round(az / 5) + '|' + Math.round(cc * 10);
    if (key !== lastEnvKey) {
      lastEnvKey = key; if (envRT) envRT.dispose();
      envRT = pmrem.fromScene(envScene); scene.environment = envRT.texture;
      scene.environmentIntensity = 0.25 + day * 0.75;
    }
    opts.onSun && opts.onSun({ el, az });
  }

  // ── Live weather (Open-Meteo, no key) ────────────────────────────────────
  const WX = { 0: 'Clear', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast', 45: 'Fog', 48: 'Rime fog', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
    61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Freezing rain', 67: 'Freezing rain', 71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains',
    80: 'Rain showers', 81: 'Rain showers', 82: 'Violent showers', 85: 'Snow showers', 86: 'Snow showers', 95: 'Thunderstorm', 96: 'Thunderstorm, hail', 99: 'Thunderstorm, hail' };
  async function loadWeather() {
    try {
      const u = `https://api.open-meteo.com/v1/forecast?latitude=${NRT.lat}&longitude=${NRT.lon}&current=temperature_2m,weather_code,cloud_cover,visibility,wind_speed_10m,wind_direction_10m,precipitation&wind_speed_unit=kn&timezone=Asia%2FTokyo`;
      const j = await (await fetch(u)).json(), c = j.current;
      state.liveWeather = { temp: c.temperature_2m, code: c.weather_code, text: WX[c.weather_code] || '—', cloud: c.cloud_cover, visibility: c.visibility,
        windKt: c.wind_speed_10m, windDir: c.wind_direction_10m, precip: c.precipitation };
      applyWeather();
    } catch (e) { opts.onWeather && opts.onWeather(null); }
  }
  // weather presets for the "Weather" picker (wind stays live, so the runway flow doesn't jump around)
  const WX_PRESETS = { clear: { code: 0, cloud: 5, visibility: 30000 }, rain: { code: 63, cloud: 95, visibility: 6000, precip: 4 }, fog: { code: 45, cloud: 100, visibility: 400 },
    snow: { code: 73, cloud: 100, visibility: 1500, temp: -2, precip: 2 }, storm: { code: 95, cloud: 100, visibility: 3000, precip: 9 } };
  function applyWeather() {
    const base = state.liveWeather || { temp: 12, code: 1, cloud: 20, visibility: 25000, windKt: 5, windDir: 320, precip: 0 }, ov = WX_PRESETS[state.wxPreset];
    const w = ov ? { ...base, ...ov, temp: ov.temp ?? base.temp } : { ...base };
    w.text = WX[w.code] || '—'; w.preset = ov ? state.wxPreset : null; state.weather = w;
    // land and take off into the wind: a wind from the south/east sector flips the flow
    const wd = w.windDir; state.flowNorth = !(wd > 100 && wd < 260);
    const code = w.code, rain = (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95, snow = (code >= 71 && code <= 77) || code === 85 || code === 86;
    precip.visible = rain || snow; state.storm = code >= 95;
    precip.material.color.setHex(snow ? 0xffffff : 0xcfd8e3); precip.material.size = snow ? 1.1 : 1.0; precip.userData.speed = snow ? 25 : code >= 95 ? 220 : 160;
    const dz = deiceOn(); if (dz !== !!state.deice) { state.deice = dz; state.dayKey = null; }   // rebuild the day's plan with / without de-icing stops
    updateSky(); opts.onWeather && opts.onWeather(state.weather, state.flowNorth);
  }

  // ── Labels ───────────────────────────────────────────────────────────────
  const zoneLabels = [];
  const labelPos = {};
  L.BUILDINGS.forEach(b => {
    if (!b.label) return;
    let x, y;
    if (b.labelAt) [x, y] = b.labelAt; else if (b.x1 != null) { x = (b.x1 + b.x2) / 2; y = b.y2 + 10; } else { x = b.pts.reduce((s, p) => s + p[0], 0) / b.pts.length; y = b.pts.reduce((s, p) => s + p[1], 0) / b.pts.length; }
    labelPos[b.zone] = labelPos[b.zone] || [x, y];
    const el = document.createElement('button'); el.className = 't3d-zone-label'; el.textContent = b.label; el.dataset.zone = b.zone;
    el.addEventListener('click', ev => { ev.stopPropagation(); selectZone(b.zone, true); });
    const o = new CSS2DObject(el); const p = W(x, y); o.position.set(p.x, b.h + (b.crest || 0) + 5, p.z); scene.add(o); zoneLabels.push(o);
  });
  const gateLabels = new THREE.Group(); scene.add(gateLabels);
  [...L.GATES, ...L.REMOTE].forEach(g => {
    const el = document.createElement('div'); el.className = 't3d-gate-label' + (g.remote ? ' remote' : ''); el.textContent = g.num;
    const o = new CSS2DObject(el); const p = W(g.x + g.nx * 6, g.y + g.ny * 6); o.position.set(p.x, 3, p.z); gateLabels.add(o);
  });
  gateLabels.children.forEach(o => { o.visible = false; }); gateLabels.userData.on = false;

  // ── Interaction ──────────────────────────────────────────────────────────
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let downAt = null;
  labelRenderer.domElement.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
  labelRenderer.domElement.addEventListener('pointerup', e => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hitA = ray.intersectObjects(aircraftGroup.children, true)[0];
    if (hitA) { let o = hitA.object; while (o && !o.userData.flight) o = o.parent; if (o) { opts.onSelectFlight && opts.onSelectFlight(describe(o.userData.flight)); return; } }
    const hitI = ray.intersectObjects(infoMeshes, false)[0];
    if (hitI) { const d = hitI.object.userData.info; opts.onSelectFlight && opts.onSelectFlight({ place: true, title: d.title, tag: d.tag || '', rows: typeof d.rows === 'function' ? d.rows() : (d.rows || []) }); return; }
    const hitB = ray.intersectObjects(buildingGroup.children, false)[0];
    if (hitB) selectZone(hitB.object.userData.zone, false);
    else opts.onSelectFlight && opts.onSelectFlight(null);
  });
  function describe(it) {
    const g = gateByNum[it.gate];
    const hgName = it.carrier === 'ANA' ? 'ANA Hangar' : 'JAL Hangar', inBay = g && (g.area === 'bayana' || g.area === 'bayjal');
    if (it.kind === 'check') return { no: it.carrier + ' · in maintenance', carrier: it.carrier, synthetic: false, aircraft: it.acName, airline: it.airline,
      route: 'Out of service today — a spare aircraft covers its flights', time: '', where: hgName + ' · bay ' + it.gate + ' · ' + it.check, next: '' };
    if (it.kind === 'stay') {
      const d = it.turn, gl = n => (gateByNum[n]?.remote ? 'remote stand ' : 'gate ') + n;
      if (inBay) return { no: it.no, carrier: it.carrier, synthetic: false, aircraft: it.acName, airline: it.airline, alliance: it.alliance,
        route: `Between flights: arrived from ${it.city} (${it.dest}), next ${d.city} (${d.dest})`, time: `Departs ${hhmm(d.t)} JST`,
        where: `${hgName} · bay ${it.gate} · routine overnight check (A-check), towed back before departure`, next: '' };
      let where = it.next ? `Parked at gate ${it.gate} · towed to ${gl(it.next.gate)} at ${hhmm(it.towAt)} when the gate is needed`
        : it.towed ? (g && g.remote ? 'Towed to remote stand ' + it.gate : 'Towed to gate ' + it.gate + ' · ' + (L.ZONES[g?.zone]?.short || ''))
        : 'Parked at gate ' + it.gate + ' · ' + (L.ZONES[g?.zone]?.short || '');
      return { no: it.no + ' → ' + d.no, carrier: it.carrier, synthetic: false, aircraft: it.acName, airline: it.airline, alliance: it.alliance, tail: it.partner ? it.livery : '',
        route: `Between flights: arrived from ${it.city} (${it.dest}), next ${d.city} (${d.dest})`,
        time: `Departs ${hhmm(d.t)} JST` + (it.towed || it.next ? ` · on its departure gate from ${hhmm(d.t - 95)}` : ''),
        where, next: '' };
    }
    const rwId = ph => runwayFor(ph, it.rwy).id.split('/')[state.flowNorth ? 1 : 0];
    const where = it.phase === 'taxiin' ? 'Taxiing in from runway ' + rwId('landing') + ' to ' + (g && g.remote ? 'remote stand ' : 'gate ') + it.gate
      : it.phase === 'taxiout' ? 'Taxiing out from ' + (g && g.remote ? 'remote stand ' : 'gate ') + it.gate + ' to runway ' + rwId('takeoff')
      : it.phase ? (it.phase === 'takeoff' ? 'Lining up / taking off · runway ' : 'Landing · runway ') + rwId(it.phase)
      : (g && g.remote ? 'Remote stand ' + it.gate : 'Gate ' + it.gate + ' · ' + (L.ZONES[g?.zone]?.short || ''));
    return {
      no: it.no, carrier: it.carrier, synthetic: !!it.synthetic, aircraft: it.acName, airline: it.airline, alliance: it.alliance, tail: it.partner ? it.livery : '',
      route: it.synthetic ? '' : it.kind === 'dep' || it.phase === 'takeoff' ? `Tokyo → ${it.city} (${it.dest})` : `${it.city} (${it.dest}) → Tokyo`,
      time: it.synthetic ? '' : (it.kind === 'dep' || it.phase === 'takeoff' ? 'Departs ' : 'Arrives ') + hhmm(it.t) + ' JST',
      where,
      next: it.turn ? `Turns as ${it.turn.no} → ${it.turn.city} (${it.turn.dest}) · departs ${hhmm(it.turn.t)} JST` : '',
    };
  }
  function setHighlight(zone) {
    Object.entries(zoneMats).forEach(([k, m]) => {
      const z = k.split('|')[0];
      m.color.setHex(z === zone ? (k.endsWith('roof') ? ACCENT : 0xcfe3ff) : 0xffffff);   // selected: tinted roof + bluer glass
      if (z === zone && k.endsWith('roof')) m.color.lerp(new THREE.Color(0xffffff), 0.12);
    });
    zoneLabels.forEach(o => o.element.classList.toggle('active', o.element.dataset.zone === zone));
  }
  function selectZone(zone, fly) {
    state.selectedZone = zone; setHighlight(zone);
    opts.onSelectZone && opts.onSelectZone(zone);
    if (fly) flyToZone(zone);
  }

  // camera fly-to
  let flight = null;
  function flyTo(pos, target, ms = 1300) { if (fly.on) setFly(false); flight = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: target, start: performance.now(), ms }; }
  const VIEWS = {
    overview: () => flyTo(new THREE.Vector3(-330, 980, 1180), new THREE.Vector3(0, 0, 0)),
    plan: () => flyTo(new THREE.Vector3(0, 2650, -80), new THREE.Vector3(0, 0, -140)),
    lswest: () => flyTo(new THREE.Vector3(-760, 330, 260), new THREE.Vector3(-1010, 0, -90)),
    lseast: () => flyTo(new THREE.Vector3(1320, 360, 300), new THREE.Vector3(1060, 0, -90)),
    express: () => flyTo(new THREE.Vector3(150, 1500, 1050), new THREE.Vector3(150, 0, -150)),
    atc: () => flyTo(new THREE.Vector3(-300, 200, 640), new THREE.Vector3(-430, 0, 405)),
    fuel: () => flyTo(new THREE.Vector3(-880, 260, -540), new THREE.Vector3(-1090, 0, -790)),
    support: () => flyTo(new THREE.Vector3(1230, 300, -470), new THREE.Vector3(1220, 0, -740)),
    deice: () => flyTo(new THREE.Vector3(-25, 230, -560), new THREE.Vector3(-25, 0, -680)),
    training: () => viewAt(1940, 370, 520, 380), aoc: () => viewAt(2215, 400, 260, 240), couriers: () => viewAt(-330, 70, 200, 200),
    crew: () => viewAt(-500, 320, 260, 250), bizjet: () => viewAt(190, 70, 170, 170), heli: () => viewAt(1700, -145, 120, 120),
    firetrain: () => viewAt(-545, -250, 150, 150), snow: () => viewAt(1585, -390, 130, 130), wash: () => viewAt(160, 1005, 140, 150),
  };
  function viewAt(x, y, h, back) { const q = W(x, y); flyTo(new THREE.Vector3(q.x, h, q.z + back), q); }
  function zoneBox(zone) {
    const box = new THREE.Box3(); (zoneMeshes[zone] || []).forEach(m => box.expandByObject(m)); return box;
  }
  function flyToZone(zone) {
    const box = zoneBox(zone); if (box.isEmpty()) return;
    const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3()), r = Math.max(s.x, s.z) * 0.85 + 60;
    flyTo(new THREE.Vector3(c.x - r * 0.35, r * 0.75, c.z + r * 0.9), new THREE.Vector3(c.x, 0, c.z));
  }

  // ── Departures board + search ────────────────────────────────────────────
  const hhmmB = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const termOf = gnum => { const g = gateByNum[gnum]; if (!g) return 'Remote'; return ({ t1: 'T1', t2: 'T2', t3: 'T3', t4: 'T4', t5: 'T5', t6: 'T6', cargo: 'Cargo' })[g.zone] || (g.zone || '').toUpperCase() || 'Remote'; };
  function board(term = 'all') {
    const now = nowMinutesJST().min, nextTrains = (off, k = 3) => { const out = []; let t = Math.ceil((now - off) / 15) * 15 + off; for (let i = 0; i < k; i++, t += 15) out.push({ t: hhmmB(t), in: Math.round(t - now) }); return out; };
    const flights = [];
    if (state.plan) state.plan.moves.forEach(m => {
      if (m.phase !== 'taxiout' || m.synthetic || !visibleCarrier(m)) return;
      const dt = cyc(m.t - now + 30) - 30; if (dt < -15 || dt > 90) return;
      const T = termOf(m.gate); if (term !== 'all' && T !== term) return;
      const tk = cyc(now - m.s) < cyc(m.e - m.s) && inWin(now, m.s, m.e);
      flights.push({ t: hhmmB(m.t), dt, no: m.no, carrier: m.carrier, city: m.city, dest: m.dest, gate: m.gate, term: T,
        status: tk ? 'Taxiing' : dt < -2 ? 'Departed' : dt < 10 ? 'Final call' : dt < 35 ? 'Boarding' : 'On time' });
    });
    flights.sort((a, b) => a.dt - b.dt);
    return { now: hhmmB(now), express: { t6City: nextTrains(13), t6T12: nextTrains(8.5), t12: nextTrains(3.5) }, flights: flights.slice(0, 14), deice: !!state.deice };
  }
  const VIEW_NAMES = { overview: 'Overview', t1: 'Terminal 1', t2: 'Terminal 2', t3: 'Terminal 3', t4: 'Terminal 4', t5: 'Terminal 5', t6: 'Terminal 6', cargo: 'Cargo terminal',
    hgana: 'ANA hangar', hgjal: 'JAL hangar', lswest: 'T6 landside', lseast: 'T1 · T2 landside', express: 'Express rail', atc: 'Air traffic control', fuel: 'Fuel farm', deice: 'De-icing pads', support: 'Support & utilities',
    training: 'Training centres', aoc: 'Operations centre', couriers: 'Mail & couriers', crew: 'Crew hotels & VIP', bizjet: 'Business jets', heli: 'Heliport', firetrain: 'Fire training ground', snow: 'Snow depot', wash: 'Aircraft wash pad' };
  function search(q) {
    q = (q || '').trim().toLowerCase(); const nq = q.replace(/\s+/g, ''); if (nq.length < 2 && !/^\d+$/.test(nq)) return [];
    const out = [], seen = new Set(), add = r => { const k = r.label.toLowerCase(); if (!seen.has(k) && out.length < 9) { seen.add(k); out.push(r); } };
    const gm = q.match(/^(?:gate\s*)?(\d{1,3})$/); if (gm && gateByNum[+gm[1]]) add({ kind: 'gate', label: 'Gate ' + gm[1], sub: termOf(+gm[1]), ref: +gm[1] });
    Object.entries(VIEW_NAMES).forEach(([k, v]) => { if (v.toLowerCase().includes(q) || k === nq) add({ kind: 'view', label: v, sub: 'View', ref: k }); });
    if (state.plan) {
      const now = nowMinutesJST().min, live = new Set([...active.values()].map(a => a.it.no));
      [...state.plan.moves, ...state.plan.items].forEach(it => {
        if (!it.no || it.synthetic || !it.no.toLowerCase().replace(/\s+/g, '').includes(nq)) return;
        const dep = it.phase === 'taxiout' || it.kind === 'dep', where = live.has(it.no) ? 'On the airfield now' : (dep ? 'Departs ' : 'Arrives ') + hhmmB(it.t) + ' · gate ' + it.gate;
        if (live.has(it.no) || it.phase === 'taxiout' || (it.kind === 'arr' && !it.phase)) add({ kind: 'flight', label: it.no + ' · ' + (it.city || ''), sub: where, ref: it.no, gate: it.gate });
      });
    }
    infoMeshes.forEach((m, i) => { const d = m.userData.info; if ((d.title + ' ' + (d.tag || '')).toLowerCase().includes(q)) add({ kind: 'place', label: d.title, sub: d.tag || 'Place', ref: i }); });
    return out;
  }
  function go(r) {
    const near = (x, z, d = 70) => flyTo(new THREE.Vector3(x + d * 0.6, d * 1.1, z + d), new THREE.Vector3(x, 0, z));
    if (r.kind === 'view') return VIEWS[r.ref] ? VIEWS[r.ref]() : flyToZone(r.ref);
    if (r.kind === 'gate') { const g = gateByNum[r.ref]; const p = W(g.x + g.nx * 25, g.y + g.ny * 25); return near(p.x, p.z); }
    if (r.kind === 'flight') {
      const a = [...active.values()].find(a => a.it.no === r.ref);
      if (a) { const p = a.obj.position; near(p.x, p.z, a.obj.position.y > 20 ? 260 : 80); opts.onSelectFlight && opts.onSelectFlight(describe(a.it)); return; }
      const g = gateByNum[r.gate]; if (g) { const p = W(g.x + g.nx * 25, g.y + g.ny * 25); near(p.x, p.z); } return;
    }
    if (r.kind === 'place') { const m = infoMeshes[r.ref], p = new THREE.Vector3(); m.updateWorldMatrix(true, false); new THREE.Box3().setFromObject(m).getCenter(p); near(p.x, p.z, 120);
      const d = m.userData.info; opts.onSelectFlight && opts.onSelectFlight({ place: true, title: d.title, tag: d.tag || '', rows: typeof d.rows === 'function' ? d.rows() : (d.rows || []) }); }
  }

  // ── Loop ─────────────────────────────────────────────────────────────────
  let last = performance.now(), lastTraffic = 0, lastSky = 0, running = true;
  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h); labelRenderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container); resize();
  new IntersectionObserver(es => { running = es[0].isIntersecting; if (running) { last = performance.now(); requestAnimationFrame(tick); } }).observe(container);

  // ── Free-fly mode: glide anywhere. Drag to look, W A S D / arrows to fly, Space / E up, Q / C down, Shift faster,
  //    scroll (or pinch) to glide forward / back, F to toggle, Esc to leave. Speed grows with height. ──
  const fly = { on: false, yaw: 0, pitch: -0.3, vel: new THREE.Vector3(), keys: new Set(), pad: new Set(), ptrs: new Map(), pinch: 0 };
  const flyEl = labelRenderer.domElement, fwd = new THREE.Vector3(), side = new THREE.Vector3(), want = new THREE.Vector3();
  function setFly(on) {
    on = !!on; if (on === fly.on) return; fly.on = on; controls.enabled = !on; flight = null; fly.keys.clear(); fly.pad.clear(); fly.ptrs.clear();
    const d = new THREE.Vector3(); camera.getWorldDirection(d);
    if (on) { fly.yaw = Math.atan2(d.x, d.z); fly.pitch = Math.asin(THREE.MathUtils.clamp(d.y, -1, 1)); fly.vel.set(0, 0, 0); }
    else {                                                     // hand back to orbit: pivot on the ground point ahead
      if (camera.position.y < 12) camera.position.y = 12;
      const t = d.y < -0.08 ? Math.min(camera.position.y / -d.y, 1400) : 350; controls.target.copy(camera.position).addScaledVector(d, t); controls.target.y = 0;
    }
    container.classList.toggle('t3d-flying', on); container.dispatchEvent(new CustomEvent('t3dfly', { detail: on }));
  }
  const typing = e => /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '');
  const FLY_KEYS = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', Space: 'u', KeyE: 'u', KeyQ: 'd', KeyC: 'd', ShiftLeft: 'x', ShiftRight: 'x' };
  window.addEventListener('keydown', e => {
    if (typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'KeyF') { setFly(!fly.on); e.preventDefault(); return; }
    if (!fly.on) return;
    if (e.code === 'Escape') { setFly(false); return; }
    if (FLY_KEYS[e.code]) { fly.keys.add(FLY_KEYS[e.code]); e.preventDefault(); }
  });
  window.addEventListener('keyup', e => { if (FLY_KEYS[e.code]) fly.keys.delete(FLY_KEYS[e.code]); });
  window.addEventListener('blur', () => fly.keys.clear());
  const flySpeed = () => THREE.MathUtils.clamp(camera.position.y * 1.1, 25, 900) * (fly.keys.has('x') || fly.pad.has('x') ? 3 : 1);
  flyEl.addEventListener('pointerdown', e => { if (!fly.on) return; fly.ptrs.set(e.pointerId, [e.clientX, e.clientY]); fly.pinch = 0; });
  flyEl.addEventListener('pointermove', e => {
    if (!fly.on || !fly.ptrs.has(e.pointerId)) return;
    const [px, py] = fly.ptrs.get(e.pointerId); fly.ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (fly.ptrs.size === 1) { fly.yaw -= (e.clientX - px) * 0.0032; fly.pitch = THREE.MathUtils.clamp(fly.pitch - (e.clientY - py) * 0.0032, -1.5, 1.2); }
    else if (fly.ptrs.size === 2) {                                      // pinch: spread to glide forward, squeeze to back off
      const [a, b] = [...fly.ptrs.values()], dd = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (fly.pinch) { camera.getWorldDirection(fwd); fly.vel.addScaledVector(fwd, (dd - fly.pinch) * flySpeed() * 0.02); } fly.pinch = dd;
    }
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => flyEl.addEventListener(t, e => { fly.ptrs.delete(e.pointerId); fly.pinch = 0; }));
  flyEl.addEventListener('wheel', e => { if (!fly.on) return; e.preventDefault(); camera.getWorldDirection(fwd); fly.vel.addScaledVector(fwd, -Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 120) * flySpeed() * 0.012); }, { passive: false });
  function flyStep(dt) {
    const k = new Set([...fly.keys, ...fly.pad]), sp = flySpeed();
    fwd.set(Math.sin(fly.yaw) * Math.cos(fly.pitch), Math.sin(fly.pitch), Math.cos(fly.yaw) * Math.cos(fly.pitch));
    side.set(-Math.cos(fly.yaw), 0, Math.sin(fly.yaw));
    want.set(0, 0, 0);
    if (k.has('f')) want.add(fwd); if (k.has('b')) want.sub(fwd); if (k.has('r')) want.sub(side); if (k.has('l')) want.add(side);
    if (k.has('u')) want.y += 1; if (k.has('d')) want.y -= 1;
    if (want.lengthSq()) { want.normalize().multiplyScalar(sp); fly.vel.lerp(want, 1 - Math.exp(-dt * 3.5)); }
    else fly.vel.multiplyScalar(Math.exp(-dt * 1.6));                 // glide to a stop
    camera.position.addScaledVector(fly.vel, dt);
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -4000, 4000); camera.position.z = THREE.MathUtils.clamp(camera.position.z, -3600, 3600);
    camera.position.y = THREE.MathUtils.clamp(camera.position.y, 2.5, 2600);
    camera.lookAt(camera.position.x + fwd.x, camera.position.y + fwd.y, camera.position.z + fwd.z);
    controls.target.set(camera.position.x + Math.sin(fly.yaw) * 150, 0, camera.position.z + Math.cos(fly.yaw) * 150);
  }

  function tick(now) {
    if (!running) return;
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    state.simTime = state.live ? Date.now() : state.simTime + dt * 1000 * state.speed;
    if (fly.on) flyStep(dt);
    else {
    if (flight) {
      const k = Math.min(1, (now - flight.start) / flight.ms), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      camera.position.lerpVectors(flight.p0, flight.p1, e); controls.target.lerpVectors(flight.t0, flight.t1, e);
      if (k >= 1) flight = null;
    }
    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -1380, 1400); controls.target.z = THREE.MathUtils.clamp(controls.target.z, -880, 640); controls.target.y = 0;
    controls.update();
    }
    if (now - lastTraffic > (state.speed > 1 && !state.live ? 50 : 250)) { lastTraffic = now; refreshTraffic(); }
    else { const m = nowMinutesJST().min; active.forEach(({ obj, it }) => { if (it.phase) placeMove(obj, it, m); }); }   // smooth motion between refreshes
    if (now - lastSky > 2000 || (!state.live && state.speed > 1 && now - lastSky > 300)) { lastSky = now; updateSky(); }
    // people mover trains (ping-pong between the end stations)
    const tmin = state.simTime / 60000;
    if (railAnim) railAnim(tmin);
    airfieldAnim(now); if (supportFleet) supportFleet.update(nowMinutesJST().min); if (now - (sound.last || 0) > 100) { sound.last = now; sound.update(); }
    if (state.storm && Math.random() < 0.004) { hemi.intensity += 2.5; setTimeout(() => updateSky(), 90); }
    if (carAnim) carAnim(nowMinutesJST().min);
    mover.trains.forEach(t => {
      const tt = ((tmin + t.phase) % t.T + t.T) % t.T, sg = t.segs.find(g => tt < g.t1) || t.segs[t.segs.length - 1];
      const sv = sg.stop ? sg.s0 : sg.s0 + (sg.s1 - sg.s0) * THREE.MathUtils.smootherstep((tt - sg.t0) / (sg.t1 - sg.t0), 0, 1);
      const p = t.a.clone().lerp(t.b, sv / t.len);
      t.mesh.position.set(p.x, 0.5, p.z); t.mesh.rotation.y = Math.atan2(t.b.x - t.a.x, t.b.z - t.a.z);
      t.tag.visible = !!sg.stop && mover.group.visible && !!mover.labelsOn;
      if (sg.stop) t.el.textContent = '⏸ Stopping · ' + sg.stop;
    });
    if (precip.visible) {
      const a = precip.geometry.attributes.position, sp = (precip.userData.speed || 120) * dt;
      for (let i = 0; i < a.count; i++) { let y = a.getY(i) - sp; if (y < 0) y += 300; a.setY(i, y); }
      a.needsUpdate = true; precip.position.set(controls.target.x, 0, controls.target.z);
    }
    cloudTex.offset.x += dt * 0.0006 * (state.weather?.windKt || 6);
    const dist = camera.position.distanceTo(controls.target);
    // the cloud deck fades out as the camera climbs toward it, so plan view stays clear
    clouds.material.opacity = (clouds.userData.base || 0) * THREE.MathUtils.clamp((420 - camera.position.y) / 220, 0, 1);
    const sc = 1.3 * THREE.MathUtils.clamp(1 + (dist - 450) / 1400, 1, 1.55);
    if (Math.abs(sc - acScale) > 0.01) { acScale = sc; active.forEach(({ obj }) => obj.scale.setScalar(acScale)); }
    const ml = mover.group.visible && dist < 750;
    if (ml !== mover.labelsOn) { mover.labelsOn = ml; mover.group.children.forEach(o => { if (o.isCSS2DObject) o.visible = ml; }); }
    const gl = state.gateLabels && dist < 700;
    if (gl !== gateLabels.userData.on) { gateLabels.userData.on = gl; gateLabels.children.forEach(o => { o.visible = gl; }); }
    renderer.render(scene, camera); labelRenderer.render(scene, camera);
    requestAnimationFrame(tick);
  }

  updateSky(); refreshTraffic(); loadWeather(); setInterval(loadWeather, 15 * 60000);
  requestAnimationFrame(tick);
  if (opts.initialZone) { setHighlight(opts.initialZone); }

  // ── Public API ───────────────────────────────────────────────────────────
  return {
    view: name => (VIEWS[name] ? VIEWS[name]() : flyToZone(name)),
    selectZone: (z, fly = true) => selectZone(z, fly),
    setFilter: f => { state.filter = f; refreshTraffic(); },
    setGateLabels: on => { state.gateLabels = on; },
    setMover: on => { mover.group.visible = on; railOverlay.visible = on; mover.labelsOn = null; },
    setLive: () => { state.live = true; state.speed = 1; updateSky(); refreshTraffic(); },
    setSpeed: s => { if (state.live) { state.live = false; } state.speed = s; },
    setTime: ms => { state.simTime = ms; state.live = false; state.speed = 0; updateSky(); refreshTraffic(); },   // jump to an exact moment (deep links)
    setMinute: m => {                         // jump to a JST minute of the current sim day
      const d = new Date(state.simTime + 9 * 3600000); d.setUTCHours(0, 0, 0, 0);
      state.simTime = d.getTime() - 9 * 3600000 + m * 60000; state.live = false; updateSky(); refreshTraffic();
    },
    get state() { return state; },
    _tailArt: TAIL_ART, _tailTexture: (a, asp) => tailTexture(a, asp), _makeAircraft: (k, l, a) => makeAircraft(k, l, a), _SPECS: SPECS,
    setFly: on => setFly(on), get flying() { return fly.on; }, flyPad: (k, down) => { if (down) fly.pad.add(k); else fly.pad.delete(k); },
    lookAt: (px, py, pz, tx, tz) => flyTo(new THREE.Vector3(px, py, pz), new THREE.Vector3(tx, 0, tz), 900),
    _taxi: TAXI, _along: alongPath, _scene: scene,
    setWeather: preset => { state.wxPreset = WX_PRESETS[preset] ? preset : null; applyWeather(); refreshTraffic(); },
    setSound: on => sound.set(on),
    board, search, go,
  };
}
