// Fleet hangar — a full-screen 3D maintenance hangar with the airline's real aircraft types inside.
// A drone camera drifts round the hangar between shots (noses, engines, tails, gear, wide views)
// until an aircraft is picked; then it flies in, frames it, and the page's fleet sheet opens beside it.
//
//   createHangar(container, { airline:'ANA'|'JAL', aircraft:[{ id, model, name, type, reg, count, seats }],
//                             onSelect(id), onDeselect() })  →  { select(id), deselect() }
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const DEG = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const smooth = t => t * t * (3 - 2 * t);

// ── Aircraft types (metres) ─────────────────────────────────────────────────
const B777X = { span: 71.8, fold: 64.8, D: 6.2, fam: '777x', cr: 15.8, ct: 2.4, sweep: 31, dih: 6, finH: 12.2, stab: 21.5, eng: { R: 2.05, len: 6.2, x: 0.31 }, axles: 3, track: 5.6, rw: 0.66, rootAt: 0.41 };
const B787 = { span: 60.1, D: 5.77, fam: '787', cr: 13.2, ct: 1.8, sweep: 32, dih: 6.5, finH: 11.0, stab: 19.6, eng: { R: 1.68, len: 5.0, x: 0.33 }, axles: 2, track: 4.9, rw: 0.62, rootAt: 0.42 };
const A350 = { span: 64.75, D: 5.96, fam: 'a350', cr: 14.4, ct: 2.1, sweep: 31.9, dih: 5.5, finH: 11.6, stab: 19.4, eng: { R: 1.86, len: 5.6, x: 0.33 }, axles: 2, track: 5.35, rw: 0.64, rootAt: 0.42 };
const SPECS = {
  '779': { ...B777X, name: 'Boeing 777-9', L: 76.7 },
  '778': { ...B777X, name: 'Boeing 777-8', L: 70.9 },
  '78J': { ...B787, name: 'Boeing 787-10', L: 68.3, finH: 11.3 },
  '789': { ...B787, name: 'Boeing 787-9', L: 62.8 },
  '788': { ...B787, name: 'Boeing 787-8', L: 56.7, finH: 10.6, cr: 12.6 },
  '351': { ...A350, name: 'Airbus A350-1000', L: 73.8, axles: 3, finH: 11.9 },
  '359': { ...A350, name: 'Airbus A350-900', L: 66.8 },
  '321': { name: 'Airbus A321XLR', L: 44.5, span: 35.8, D: 3.95, fam: 'a321', cr: 6.4, ct: 1.5, sweep: 25, dih: 5.1, finH: 6.6, stab: 12.5,
           eng: { R: 1.15, len: 3.6, x: 0.34 }, axles: 1, track: 3.8, rw: 0.58, rootAt: 0.40, belly: 1.0 },
};

const LIVERY = {
  ANA: { navy: '#0B3D91', blue: '#2E7BD6', title: 'ANA', alliance: 'STAR ALLIANCE', wall: 'ANA ENGINEERING', accent: '#0B3D91' },
  JAL: { red: '#C8102E', title: 'JAPAN AIRLINES', alliance: 'oneworld', wall: 'JAL ENGINEERING', accent: '#C8102E' },
};

function canvasTex(w, h, draw, opts = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (opts.flipY === false) t.flipY = false;
  if (opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...opts.repeat); }
  return t;
}
const std = (color, rough = 0.5, metal = 0, env = 0.6, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, envMapIntensity: env, ...extra });

// JAL tsurumaru, simplified: a red disc with a white crane whose wings follow the rim
function drawTsuru(c, x, y, rx, ry) {
  c.save(); c.translate(x, y); c.scale(rx, ry);
  c.fillStyle = '#C8102E'; c.beginPath(); c.arc(0, 0, 1, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#ffffff';
  [-1, 1].forEach(s => {
    c.beginPath(); c.moveTo(0, -0.58);
    c.bezierCurveTo(s * 0.62, -0.72, s * 0.98, -0.2, s * 0.78, 0.42);
    c.bezierCurveTo(s * 0.7, 0.62, s * 0.52, 0.76, s * 0.32, 0.84);
    c.bezierCurveTo(s * 0.62, 0.42, s * 0.6, -0.18, 0, -0.36); c.closePath(); c.fill();
  });
  c.beginPath(); c.ellipse(0, -0.5, 0.11, 0.13, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#C8102E'; c.beginPath(); c.ellipse(0, -0.56, 0.05, 0.045, 0, 0, Math.PI * 2); c.fill();
  c.restore();
}

// ── Wing / fin lofting ──────────────────────────────────────────────────────
const AF_N = 10;
const AF = (() => {
  const up = [];
  for (let i = 0; i <= AF_N; i++) { const x = (1 - Math.cos(Math.PI * i / AF_N)) / 2; up.push([x, 5 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4)]); }
  const ring = [];
  for (let i = AF_N; i >= 0; i--) ring.push([up[i][0], up[i][1]]);       // upper surface, TE → LE
  for (let i = 1; i < AF_N; i++) ring.push([up[i][0], -up[i][1]]);       // lower surface, LE → TE
  return ring;
})();
// section: { le: Vector3, c: chord direction, t: thickness direction, chord, th }
function loft(secs) {
  const m = AF.length, pos = [], uv = [], up = [], lo = [];
  secs.forEach((s, i) => AF.forEach(([x, y]) => {
    const p = s.le.clone().addScaledVector(s.c, x * s.chord).addScaledVector(s.t, y * s.th);
    pos.push(p.x, p.y, p.z); uv.push(x, i / (secs.length - 1));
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
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const AFT = V(0, 0, -1), UP = V(0, 1, 0);

// ── Aircraft model ──────────────────────────────────────────────────────────
function buildAircraft(key, airline, reg, shared) {
  const sp = SPECS[key], Lv = LIVERY[airline];
  const L = sp.L, R = sp.D / 2, wide = sp.fam !== 'a321';
  const noseLen = Math.min(0.11 * L, (sp.fam === 'a350' ? 2.15 : 1.95) * sp.D), tn = 1 - noseLen / L;
  const tailLen = Math.min(0.27 * L, 3.3 * sp.D), tt = tailLen / L;
  const prof = t => {
    if (t > tn) { const k = (t - tn) / (1 - tn); return { r: R * Math.sqrt(Math.max(0, 1 - Math.pow(k, 2.2))), yc: -R * 0.28 * k * k }; }
    if (t < tt) { const k = 1 - t / tt; return { r: R * (1 - 0.86 * Math.pow(k, 1.35)), yc: R * 0.62 * Math.pow(k, 1.6) }; }
    return { r: R, yc: 0 };
  };
  const zOf = t => -L / 2 + t * L;

  // geometry of the wing first: the ride height has to clear the engines
  const b = (sp.fold || sp.span) / 2, x0 = 0.35 * R, tanS = Math.tan(sp.sweep * DEG), tanD = Math.tan(sp.dih * DEG);
  const zw = L / 2 - sp.rootAt * L;                         // wing-root leading edge
  const zLE = x => zw - (x - x0) * tanS;
  let cy = R + (sp.belly || 1.85);
  const wyRel = -0.45 * R;                                  // wing root height relative to the fuselage centre
  const wingY = x => cy + wyRel + (x - x0) * tanD;
  const xe = sp.eng.x * sp.span / 2, eR = sp.eng.R, eLen = sp.eng.len;
  const engDrop = () => wingY(xe) - 0.18 - eR;              // nacelle centre
  if (engDrop() - eR < 0.85) cy += 0.85 - (engDrop() - eR);
  const ye = engDrop(), ze = zLE(xe) + 0.12 * eLen;

  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body);

  // fuselage: lofted circles, nose drooped, tail swept up; uv = (along, around)
  {
    const ts = [];
    for (let i = 0; i <= 26; i++) ts.push(tt * Math.pow(i / 26, 0.9));
    for (let i = 1; i <= 18; i++) ts.push(tt + (tn - tt) * i / 18);
    for (let i = 1; i <= 30; i++) ts.push(tn + (1 - tn) * (1 - Math.pow(1 - i / 30, 1.6)));
    const S = 56, pos = [], uv = [], idx = [];
    ts.forEach(t => { const { r, yc } = prof(t); for (let j = 0; j <= S; j++) { const th = j / S * Math.PI * 2; pos.push(r * Math.sin(th), cy + yc + r * Math.cos(th), zOf(t)); uv.push(t, j / S); } });
    for (let i = 0; i < ts.length - 1; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b2 = a + S + 1; idx.push(a, b2, a + 1, a + 1, b2, b2 + 1); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const tex = bodyTexture(sp, airline, reg, { tn, tt, L, R });
    const mat = std(0xffffff, 0.3, 0.08, 0.55, { map: tex, side: THREE.DoubleSide });
    const fus = new THREE.Mesh(geo, mat); fus.castShadow = true; fus.receiveShadow = true; body.add(fus);
    g.userData.bodyMat = mat;
    const tail = prof(0), apu = new THREE.Mesh(new THREE.CircleGeometry(tail.r, 24), shared.dark);
    apu.position.set(0, cy + tail.yc, -L / 2 - 0.01); apu.rotation.y = Math.PI; body.add(apu);
  }
  // wing-to-body fairing
  {
    const f = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), shared.fairing);
    f.scale.set(R * 0.97, R * 0.45, sp.cr * 0.66); f.position.set(0, cy - 0.6 * R, zw - sp.cr * 0.48); f.castShadow = true; body.add(f);
  }

  // wings (both sides), winglets / folding tips
  const wingGeos = [];
  const tipChord = sp.ct;
  [-1, 1].forEach(s => {
    const xk = R + 0.32 * (b - R), zT0 = zw - sp.cr, ck = zLE(xk) - (zT0 + 0.4);
    const chordAt = x => x <= xk ? sp.cr + (ck - sp.cr) * (x - x0) / (xk - x0) : ck + (tipChord - ck) * (x - xk) / (b - xk);
    const sec = (x, extraAft = 0, chord = chordAt(x), tRatio = null, dy = 0, tdir = UP) => ({
      le: V(s * x, wingY(x) + dy, zLE(x) - extraAft), c: AFT, t: tdir, chord, th: chord * (tRatio ?? (x < xk ? 0.14 - 0.03 * (x - x0) / (xk - x0) : 0.11 - 0.02 * (x - xk) / (b - xk))),
    });
    const main = [sec(x0), sec(xk), sec((xk + b) / 2)];
    if (sp.fam === '787') {
      main.push(sec(b - 3.4, 0, tipChord * 1.35), sec(b, 1.9, tipChord * 0.42, 0.09));
      wingGeos.push(loft(main));
    } else if (sp.fam === '777x') {
      main.push(sec(b, 0, tipChord * 1.2));
      wingGeos.push(loft(main));
      // folded wingtip: stowed upright, as a 777X sits on the ground
      const hingeY = wingY(b), t2 = V(s, 0, 0);
      wingGeos.push(loft([
        { le: V(s * b, hingeY, zLE(b)), c: AFT, t: t2, chord: tipChord * 1.2, th: 0.22 },
        { le: V(s * b, hingeY + 3.4, zLE(b) - 1.7), c: AFT, t: t2, chord: tipChord * 0.45, th: 0.12 },
      ]));
    } else {
      const a350 = sp.fam === 'a350', Rc = a350 ? 1.8 : 0.45, xs = b - Rc;
      main.push(sec(xs, 0, tipChord * (a350 ? 1.2 : 1.0)));
      const curl = a350 ? [22, 46, 70] : [45, 85];
      curl.forEach((ph, i) => {
        const p = ph * DEG, k = (i + 1) / curl.length;
        main.push({ le: V(s * (xs + Rc * Math.sin(p)), wingY(xs) + Rc * (1 - Math.cos(p)), zLE(xs) - k * (a350 ? 1.5 : 0.5)),
          c: AFT, t: V(-s * Math.sin(p), Math.cos(p), 0), chord: tipChord * (a350 ? 1.2 - 0.6 * k : 1.0 - 0.45 * k), th: 0.16 });
      });
      if (!a350) main.push({ le: V(s * b, wingY(xs) + Rc + 2.2, zLE(xs) - 1.6), c: AFT, t: V(-s, 0, 0), chord: tipChord * 0.36, th: 0.1 });
      wingGeos.push(loft(main));
    }
    // flap-track fairings
    [0.36, 0.55, 0.74].forEach(f => {
      const x = f * b, ftf = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), shared.wing);
      ftf.scale.set(0.24, 0.32, wide ? 2.5 : 1.2); ftf.position.set(s * x, wingY(x) - 0.28, zLE(x) - chordAt(x) - (wide ? 0.6 : 0.3)); ftf.castShadow = true; body.add(ftf);
    });
    // navigation lights
    const nl = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), s > 0 ? shared.navRed : shared.navGreen);
    nl.position.set(s * (sp.fold ? b + 0.1 : b), wingY(b) + (sp.fold ? 3.4 : sp.fam === '787' ? 0 : 2), zLE(b) - (sp.fold ? 1.8 : 1.2)); body.add(nl);
  });
  const wingMesh = new THREE.Mesh(mergeGeometries(wingGeos.map(x => x.index ? x.toNonIndexed() : x)), shared.wing);
  wingMesh.castShadow = true; wingMesh.receiveShadow = true; body.add(wingMesh);

  // horizontal stabiliser
  {
    const zs = -L / 2 + 0.155 * L, crs = 0.105 * L, ys = cy + 0.15 * R, x0s = 0.2 * R, half = sp.stab / 2, ts = Math.tan(36 * DEG), td = Math.tan(7 * DEG);
    const geos = [-1, 1].map(s => loft([
      { le: V(s * x0s, ys, zs), c: AFT, t: UP, chord: crs, th: crs * 0.1 },
      { le: V(s * half, ys + (half - x0s) * td, zs - (half - x0s) * ts), c: AFT, t: UP, chord: crs * 0.36, th: crs * 0.035 },
    ]).toNonIndexed());
    const m = new THREE.Mesh(mergeGeometries(geos), shared.wing); m.castShadow = true; body.add(m);
  }
  // vertical fin with livery
  let finTop, finTopZ;
  {
    const zf = -L / 2 + 0.215 * L, crf = 0.19 * L, ctf = 0.075 * L, y0 = cy + 0.72 * R, y1 = cy + 0.86 * R + sp.finH, tf = Math.tan(42 * DEG);
    const secs = [
      { le: V(0, y0, zf), c: AFT, t: V(1, 0, 0), chord: crf, th: crf * 0.1 },
      { le: V(0, (y0 + y1) / 2, zf - (y1 - y0) / 2 * tf), c: AFT, t: V(1, 0, 0), chord: (crf + ctf) / 2, th: (crf + ctf) / 2 * 0.1 },
      { le: V(0, y1, zf - (y1 - y0) * tf), c: AFT, t: V(1, 0, 0), chord: ctf, th: ctf * 0.09 },
    ];
    const geo = loft(secs);
    geo.computeBoundingBox(); const bb = geo.boundingBox, P = geo.attributes.position, U = geo.attributes.uv;
    for (let i = 0; i < P.count; i++) U.setXY(i, (P.getZ(i) - bb.min.z) / (bb.max.z - bb.min.z), (P.getY(i) - bb.min.y) / (bb.max.y - bb.min.y));
    const ext = { zMin: bb.min.z, zMax: bb.max.z, yMin: bb.min.y, yMax: bb.max.y, midZ: zf - (y1 - y0) * 0.5 * tf - (crf + ctf) * 0.25, midY: y0 + (y1 - y0) * 0.55, finH: sp.finH };
    const fin = new THREE.Mesh(geo, [std(0xffffff, 0.32, 0.08, 0.55, { map: finTexture(airline, ext, true) }), std(0xffffff, 0.32, 0.08, 0.55, { map: finTexture(airline, ext, false) })]);
    fin.castShadow = true; body.add(fin);
    finTop = y1; finTopZ = zf - (y1 - y0) * tf - ctf / 2;
    const tl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), shared.navWhite); tl.position.set(0, cy + prof(0).yc, -L / 2 - 0.1); body.add(tl);
  }
  // engines
  [-1, 1].forEach(s => {
    const eng = shared.engine(sp, airline); eng.position.set(s * xe, ye, ze); body.add(eng);
    const top = wingY(xe) - 0.05, ph = top - (ye + eR * 0.6) + 0.5;
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.42, ph, eLen * 0.82), shared.cowl);
    pylon.position.set(s * xe, ye + eR * 0.6 + ph / 2 - 0.2, ze - eLen * 0.18); pylon.castShadow = true; body.add(pylon);
  });
  // landing gear
  {
    const rw = sp.rw, zg = zw - sp.cr * 0.6, add = m => { m.castShadow = true; body.add(m); };
    [-1, 1].forEach(s => {
      const x = s * sp.track, topY = wingY(sp.track) - 0.25;
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, topY - rw, 12), shared.gear); strut.position.set(x, (topY + rw) / 2, zg); add(strut);
      const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, (topY - rw) * 0.8, 8), shared.gear);
      brace.position.set(x - s * 0.5, (topY + rw) / 2 + 0.5, zg - 0.7); brace.rotation.x = 0.5; add(brace);
      const n = sp.axles, pitch = 1.45, spread = n > 1 ? 0.66 : 0.5;
      if (n > 1) { const beam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, pitch * (n - 1) + 0.6), shared.gear); beam.position.set(x, rw, zg); add(beam); }
      for (let k = 0; k < n; k++) [-1, 1].forEach(w => {
        const z = zg + (k - (n - 1) / 2) * pitch;
        const tire = new THREE.Mesh(shared.tireGeo(rw), shared.tire); tire.position.set(x + w * spread, rw, z); add(tire);
        const hub = new THREE.Mesh(shared.hubGeo(rw), shared.gear); hub.position.copy(tire.position); body.add(hub);
      });
      // gear bay door
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.6, sp.cr * 0.32), shared.fairing);
      door.position.set(x + s * 0.55, topY - 0.9, zg + 0.2); add(door);
    });
    const zn = L / 2 - 0.1 * L, rn = wide ? 0.52 : 0.4, topN = cy - R * 0.85;
    const ns = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, topN - rn, 10), shared.gear); ns.position.set(0, (topN + rn) / 2, zn); add(ns);
    [-1, 1].forEach(w => {
      const tire = new THREE.Mesh(shared.tireGeo(rn), shared.tire); tire.position.set(w * 0.34, rn, zn + 0.2); add(tire);
      const hub = new THREE.Mesh(shared.hubGeo(rn), shared.gear); hub.position.copy(tire.position); body.add(hub);
    });
  }
  // beacons
  [[cy + R + 0.08, 0.15], [cy - R - 0.08, -0.15]].forEach(([y]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), shared.navRed); m.position.set(0, y, zw - sp.cr * 0.3); body.add(m); });

  g.userData.spec = sp;
  g.userData.pts = {
    L, R, cy, b: sp.span / 2, nose: V(0, cy, L / 2), center: V(0, cy, 0), eng: V(xe, ye, ze), engR: eR, finTop, finTopZ, wingY: wingY(b * 0.5), zw, track: sp.track, zMainGear: zw - sp.cr * 0.6,
    // collision proxies (local space) the drone keeps out of
    boxes: [
      new THREE.Box3(V(-R - 0.6, 0, -L / 2 - 0.8), V(R + 0.6, cy + R + 0.6, L / 2 + 0.8)),
      new THREE.Box3(V(-sp.span / 2 - 0.8, ye - eR - 0.4, zLE(b) - tipChord * 1.5 - 1), V(sp.span / 2 + 0.8, wingY(b) + 4, Math.max(zw, ze + eLen / 2) + 0.8)),
      new THREE.Box3(V(-sp.stab / 2 - 0.8, cy, -L / 2 - 1.2), V(sp.stab / 2 + 0.8, finTop + 0.8, -L / 2 + 0.33 * L)),
    ],
  };
  return g;
}

// fuselage livery: canvas x = along the body (tail → nose), y = around it (top, +x side, belly, −x side)
function bodyTexture(sp, airline, reg, f) {
  const W = 2048, H = 512, { tn, tt, L, R } = f, sx = W / L, sy = H / (Math.PI * 2 * R);
  const X = t => t * W, Y = (deg, side) => side > 0 ? deg / 360 * H : H - deg / 360 * H;
  const Lv = LIVERY[airline], wide = sp.fam !== 'a321';
  return canvasTex(W, H, (c) => {
    c.fillStyle = '#F5F7F9'; c.fillRect(0, 0, W, H);
    // belly
    c.fillStyle = airline === 'ANA' ? '#D6DBE2' : '#D9DDE2'; c.fillRect(0, Y(122, 1), W, Y(238, 1) - Y(122, 1));
    const sides = [1, -1];
    // ANA cheatline: navy over triton blue, sweeping up at the tail
    if (airline === 'ANA') {
      [[99, 107, Lv.navy], [108.5, 111.5, Lv.blue]].forEach(([a0, a1, col]) => sides.forEach(s => {
        c.fillStyle = col; c.beginPath();
        const lift = t => 34 * Math.pow(clamp((tt + 0.08 - t) / (tt + 0.08), 0, 1), 1.2);
        const t0 = tt * 0.35, t1 = tn + (1 - tn) * 0.12;
        for (let t = t0; t <= t1; t += 0.004) c.lineTo(X(t), Y(a0 - lift(t), s));
        for (let t = t1; t >= t0; t -= 0.004) c.lineTo(X(t), Y(a1 - lift(t), s));
        c.closePath(); c.fill();
      }));
    }
    const text = (str, t, deg, hM, font, color, s) => {
      c.save(); c.translate(X(t), Y(deg, s));
      c.scale(s > 0 ? -sx / sy : sx / sy, s > 0 ? 1 : -1);
      c.font = font.replace('{px}', Math.round(hM * sy) + 'px'); c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(str, 0, 0); c.restore();
    };
    const doorsT = wide ? [tn - 0.02, 0.665, 0.365, tt + 0.025] : [tn - 0.02, 0.56, 0.49, tt + 0.03];
    const winA = wide ? 74 : 70, pitch = 0.53, ww = (sp.fam === '787' ? 0.3 : 0.24) * sx, wh = (sp.fam === '787' ? 0.5 : 0.36) * sy;
    sides.forEach(s => {
      // passenger windows
      c.fillStyle = '#1E2733';
      for (let z = (tt + 0.012) * L; z < (tn - 0.012) * L; z += pitch) {
        const t = z / L; if (doorsT.some(d => Math.abs(d - t) * L < 1.0)) continue;
        const x = X(t), y = Y(winA, s);
        c.beginPath(); c.roundRect(x - ww / 2, y - wh / 2, ww, wh, Math.min(ww, wh) * 0.45); c.fill();
      }
      // doors
      doorsT.forEach((t, i) => {
        const small = !wide && (i === 1 || i === 2), dw = (small ? 0.6 : 1.07) * sx, dh = (small ? 1.0 : 1.9) * sy, x = X(t), y = Y(small ? winA + 2 : 82, s);
        c.strokeStyle = '#9AA3AE'; c.lineWidth = 2; c.beginPath(); c.roundRect(x - dw / 2, y - dh / 2, dw, dh, 6); c.stroke();
        c.fillStyle = '#1E2733'; c.beginPath(); c.roundRect(x - ww / 2, Y(winA, s) - wh / 2, ww, wh, 4); c.fill();
      });
      // flight deck windows (+ the A350's black mask)
      const k = u => X(tn + (1 - tn) * u);
      if (sp.fam === 'a350') { c.fillStyle = '#0E1218'; c.beginPath(); c.moveTo(k(0.3), Y(2, s)); c.lineTo(k(0.56), Y(2, s)); c.lineTo(k(0.6), Y(72, s)); c.lineTo(k(0.28), Y(78, s)); c.closePath(); c.fill(); }
      c.fillStyle = '#16202C';
      [[6, 34], [38, 66]].forEach(([d0, d1]) => { c.beginPath(); c.moveTo(k(0.37), Y(d0, s)); c.lineTo(k(0.52), Y(d0, s)); c.lineTo(k(0.5), Y(d1, s)); c.lineTo(k(0.34), Y(d1, s)); c.closePath(); c.fill(); });
      // titles
      if (airline === 'ANA') text('ANA', 0.79, 50, wide ? 2.5 : 1.8, 'italic 900 {px} Inter, Arial, sans-serif', Lv.navy, s);
      else text('JAPAN AIRLINES', 0.78, 56, wide ? 1.05 : 0.8, '700 {px} Inter, Arial, sans-serif', '#1C1C1C', s);
      text(Lv.alliance, tn - 0.05, 62, 0.32, '700 {px} Inter, Arial, sans-serif', '#6B7480', s);
      text(reg, tt + 0.045, 60, 0.55, '700 {px} Inter, Arial, sans-serif', '#3A424C', s);
    });
  }, { flipY: false });
}
function finTexture(airline, e, mirror) {
  const W = 512, H = 512, zx = z => (z - e.zMin) / (e.zMax - e.zMin) * W, yy = y => H - (y - e.yMin) / (e.yMax - e.yMin) * H;
  const mpx = W / (e.zMax - e.zMin), mpy = H / (e.yMax - e.yMin);
  return canvasTex(W, H, c => {
    if (mirror) { c.translate(W, 0); c.scale(-1, 1); }
    const cx = mirror ? W - zx(e.midZ) : zx(e.midZ), cy = yy(e.midY);
    if (airline === 'JAL') {
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H);
      const r = e.finH * 0.34; drawTsuru(c, cx, cy, r * mpx, r * mpy);
    } else {
      c.fillStyle = '#0B3D91'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#2E7BD6'; c.fillRect(0, H * 0.86, W, H * 0.05);
      c.save(); c.translate(cx, cy); c.scale(mpx / mpy, 1);
      c.font = `italic 900 ${Math.round(e.finH * 0.26 * mpy)}px Inter, Arial, sans-serif`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('ANA', 0, 0); c.restore();
    }
  });
}

// ── Shared parts ────────────────────────────────────────────────────────────
function sharedParts() {
  const S = {
    wing: std(0xC8CED6, 0.42, 0.35, 0.7, { side: THREE.DoubleSide }),
    fairing: std(0xE1E5EA, 0.35, 0.1, 0.55),
    cowl: std(0xF1F3F5, 0.3, 0.1, 0.6),
    lip: std(0xDDE1E6, 0.16, 1.0, 1.0, { side: THREE.DoubleSide }),
    fan: std(0x23272E, 0.35, 0.7, 0.8, { side: THREE.DoubleSide }),
    core: std(0x8E959E, 0.35, 0.8, 0.8, { side: THREE.DoubleSide }),
    gear: std(0xA5ACB4, 0.3, 0.85, 0.9),
    tire: std(0x16171A, 0.88, 0, 0.3),
    dark: std(0x12161C, 0.6, 0.2, 0.4),
    navRed: new THREE.MeshBasicMaterial({ color: 0xff2a2a }), navGreen: new THREE.MeshBasicMaterial({ color: 0x22e06b }), navWhite: new THREE.MeshBasicMaterial({ color: 0xffffff }),
  };
  const tc = {}, hc = {};
  S.tireGeo = r => tc[r] || (tc[r] = new THREE.CylinderGeometry(r, r, 0.5, 24).rotateZ(Math.PI / 2));
  S.hubGeo = r => hc[r] || (hc[r] = new THREE.CylinderGeometry(r * 0.55, r * 0.55, 0.52, 16).rotateZ(Math.PI / 2));
  const engCache = {};
  S.engine = (sp, airline) => {
    const k = sp.name;
    if (!engCache[k]) {
      const { R, len } = sp.eng, h = len / 2, P = (r, y) => new THREE.Vector2(r * R, y);
      const lathe = pts => new THREE.LatheGeometry(pts, 48);
      const parts = new THREE.Group();
      const lip = new THREE.Mesh(lathe([P(0.8, h - 0.7), P(0.84, h - 0.12), P(0.9, h + 0.03), P(0.985, h - 0.12)]), S.lip);
      const cowl = new THREE.Mesh(lathe([P(0.985, h - 0.12), P(1.0, h - 0.55), P(0.995, -h * 0.15), P(0.94, -h * 0.72), P(0.86, -h)]), S.cowl);
      const inner = new THREE.Mesh(lathe([P(0.86, -h), P(0.8, -h * 0.4), P(0.8, h - 0.7)]), S.fan);
      const core = new THREE.Mesh(lathe([P(0.66, -h * 0.55), P(0.64, -h - 0.1), P(0.5, -h - 0.7)]), S.core);
      const plug = new THREE.Mesh(lathe([P(0.44, -h - 0.4), P(0.32, -h - 1.0), P(0.02, -h - 1.5)]), S.dark);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.8 * R, 40), S.fan); face.rotation.x = -Math.PI / 2; face.position.y = h - 0.7;
      const blades = [];
      for (let i = 0; i < 22; i++) { const bl = new THREE.BoxGeometry(0.54 * R, 0.36, 0.06); bl.rotateX(0.6); bl.translate(0.53 * R, 0, 0); bl.applyMatrix4(new THREE.Matrix4().makeRotationY(i / 22 * Math.PI * 2)); blades.push(bl); }
      const fan = new THREE.Mesh(mergeGeometries(blades), S.fan); fan.position.y = h - 0.62;
      const spin = new THREE.Mesh(new THREE.ConeGeometry(0.27 * R, 0.75 * R, 32), S.lip); spin.position.y = h - 0.7 + 0.37 * R;
      [lip, cowl, inner, core, plug, face, fan, spin].forEach(m => { m.castShadow = true; parts.add(m); });
      parts.rotation.x = Math.PI / 2;
      engCache[k] = parts;
    }
    const e = engCache[k].clone(); const holder = new THREE.Group(); holder.add(e); holder.userData.fan = e.children[6]; return holder;
  };
  return S;
}

// ── Hangar ──────────────────────────────────────────────────────────────────
const HW = 330, HD = 214, HH = 44, AISLE = 13;

export function createHangar(container, cfg) {
  const airline = cfg.airline || 'ANA', Lv = LIVERY[airline];
  container.classList.add('hg-stage');
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.82;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);
  const labels = new CSS2DRenderer(); labels.domElement.className = 'hg-labels'; container.appendChild(labels.domElement);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(52, 1, 0.3, 4000);

  // sky + outside world through the open doors
  const sky = new THREE.Mesh(new THREE.SphereGeometry(2500, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: canvasTex(16, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4f86c6'); g.addColorStop(0.45, '#a9c8e8'); g.addColorStop(0.52, '#e7eef5'); g.addColorStop(1, '#8a8f96'); c.fillStyle = g; c.fillRect(0, 0, w, h); }) }));
  scene.add(sky);
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), std(0x9EA3A8, 0.85, 0, 0.3, { map: canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#a3a7ab'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(70,74,80,0.35)'; c.lineWidth = 2;
    for (let i = 0; i <= w; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); }
    c.fillStyle = '#f2c230'; c.fillRect(0, h / 2 - 3, w, 6); }, { repeat: [60, 60] }) }));
  apron.rotation.x = -Math.PI / 2; apron.position.y = -0.05; apron.receiveShadow = true; scene.add(apron);

  // lights
  scene.add(new THREE.HemisphereLight(0xf4f8ff, 0x4a4e55, 0.9));
  const sun = new THREE.DirectionalLight(0xfff8ee, 1.9); sun.position.set(-50, 140, 35); sun.target.position.set(0, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -175, right: 175, top: 120, bottom: -120, near: 10, far: 320 });
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.04; sun.shadow.radius = 3; scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0xdde8ff, 0.55); fill.position.set(160, 40, -60); scene.add(fill);
  const doorLight = new THREE.DirectionalLight(0xfff3dd, 0.9); doorLight.position.set(400, 60, 0); doorLight.target.position.set(0, 0, 0); scene.add(doorLight, doorLight.target);

  // ── building ──
  const shared = sharedParts();
  const bays = [];   // { x, z, dir }
  const rowX = [-118, -40, 40, 118];
  rowX.forEach(x => bays.push({ x, row: -1 }));
  rowX.forEach(x => bays.push({ x, row: 1 }));
  const list = (cfg.aircraft || []).slice(0, 8);
  // fill row A left→right, row B left→right; an odd count leaves the last bay as the engine shop
  const floorTex = canvasTex(2640, 1712, (c, w, h) => {
    const k = w / HW, X = x => (x + HW / 2) * k, Z = z => (z + HD / 2) * k;
    c.fillStyle = '#9EA4AC'; c.fillRect(0, 0, w, h);
    const g = c.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.6); g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0.08)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(90,96,104,0.22)'; c.lineWidth = 1.5;
    for (let x = -HW / 2; x <= HW / 2; x += 6) { c.beginPath(); c.moveTo(X(x), 0); c.lineTo(X(x), h); c.stroke(); }
    for (let z = -HD / 2; z <= HD / 2; z += 6) { c.beginPath(); c.moveTo(0, Z(z)); c.lineTo(w, Z(z)); c.stroke(); }
    // aisle
    c.fillStyle = 'rgba(70,78,88,0.16)'; c.fillRect(0, Z(-AISLE), w, Z(AISLE) - Z(-AISLE));
    c.fillStyle = '#F2C230'; [-AISLE, AISLE].forEach(z => c.fillRect(0, Z(z) - 4, w, 8));
    // safety band round the walls
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.rect(16, 16, w - 32, h - 32); c.clip('evenodd');
    for (let i = -h; i < w + h; i += 28) { c.fillStyle = (i / 28) % 2 ? '#F2C230' : '#1F2328'; c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 14, 0); c.lineTo(i + 14 - h, h); c.lineTo(i - h, h); c.fill(); }
    c.restore();
    bays.forEach((by, i) => {
      const used = i < list.length, x = X(by.x);
      c.strokeStyle = '#F2C230'; c.lineWidth = 5; c.setLineDash([26, 16]);
      c.strokeRect(X(by.x - 37), by.row < 0 ? Z(-HD / 2 + 6) : Z(AISLE + 2), 74 * k, (HD / 2 - AISLE - 8) * k); c.setLineDash([]);
      c.fillStyle = '#F2C230'; c.fillRect(x - 4, by.row < 0 ? Z(-HD / 2 + 8) : Z(AISLE), 8, (HD / 2 - AISLE - 8) * k);
      c.fillStyle = '#D62828'; c.fillRect(x - 40, Z(by.row * (AISLE + 1.2)) - 5, 80, 10);
      c.save(); c.translate(x, Z(by.row * (AISLE + 5))); if (by.row > 0) c.rotate(Math.PI);
      c.fillStyle = 'rgba(255,255,255,0.92)'; c.font = '900 58px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText((used ? 'BAY ' : 'SHOP ') + String(i + 1).padStart(2, '0'), 0, 0); c.restore();
    });
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HW, HD), std(0xffffff, 0.3, 0, 0.35, { map: floorTex }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  // walls (door end open at +x)
  const corr = canvasTex(256, 256, (c, w, h) => { for (let x = 0; x < w; x += 16) { const g = c.createLinearGradient(x, 0, x + 16, 0); g.addColorStop(0, '#d9dde2'); g.addColorStop(0.5, '#f3f5f7'); g.addColorStop(1, '#c9ced5'); c.fillStyle = g; c.fillRect(x, 0, 16, h); } }, { repeat: [40, 6] });
  const wallMat = std(0xb9bfc7, 0.6, 0.2, 0.35, { map: corr });
  const lowMat = std(0x3B4048, 0.7, 0.1, 0.4);
  const wall = (w, h, x, y, z, ry, mat = wallMat) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m); return m; };
  wall(HW, HH, 0, HH / 2, -HD / 2, 0); wall(HW, HH, 0, HH / 2, HD / 2, Math.PI);
  wall(HD, HH, -HW / 2, HH / 2, 0, Math.PI / 2);
  wall(HW, 4, 0, 2, -HD / 2 + 0.05, 0, lowMat); wall(HW, 4, 0, 2, HD / 2 - 0.05, Math.PI, lowMat); wall(HD, 4, -HW / 2 + 0.05, 2, 0, Math.PI / 2, lowMat);
  // door end: a header above a 168 m opening, door leaves stacked at each side
  const DOOR_W = 168, DOOR_H = 31;
  wall(HD, HH - DOOR_H, HW / 2, DOOR_H + (HH - DOOR_H) / 2, 0, -Math.PI / 2);
  wall((HD - DOOR_W) / 2, DOOR_H, HW / 2, DOOR_H / 2, -(DOOR_W / 2 + (HD - DOOR_W) / 4), -Math.PI / 2);
  wall((HD - DOOR_W) / 2, DOOR_H, HW / 2, DOOR_H / 2, (DOOR_W / 2 + (HD - DOOR_W) / 4), -Math.PI / 2);
  const leafMat = std(0xD5DAE0, 0.5, 0.35, 0.6, { map: corr });
  for (let i = 0; i < 4; i++) [-1, 1].forEach(s => { const lf = new THREE.Mesh(new THREE.BoxGeometry(1.2, DOOR_H, 21), leafMat); lf.position.set(HW / 2 - 2 - i * 1.5, DOOR_H / 2, s * (DOOR_W / 2 + 11)); lf.castShadow = true; scene.add(lf); });
  // clerestory windows
  const glow = new THREE.MeshBasicMaterial({ color: 0xdbeafe });
  [-1, 1].forEach(s => { const m = new THREE.Mesh(new THREE.PlaneGeometry(HW - 30, 4.5), glow); m.position.set(0, HH - 7, s * (HD / 2 - 0.1)); m.rotation.y = s > 0 ? Math.PI : 0; scene.add(m); });
  // back-wall branding
  wall(150, 30, -HW / 2 + 0.1, 22, 0, Math.PI / 2, new THREE.MeshStandardMaterial({ roughness: 0.7, envMapIntensity: 0.3, transparent: true, map: canvasTex(1500, 300, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    if (airline === 'JAL') { drawTsuru(c, 150, 150, 120, 120); c.fillStyle = '#1C1C1C'; c.font = '800 120px Inter, Arial'; c.textBaseline = 'middle'; c.fillText('JAL', 300, 120); c.font = '600 46px Inter, Arial'; c.fillStyle = '#4B5563'; c.fillText('ENGINEERING · TOKYO MEGA HUB · HANGAR 3', 304, 215); }
    else { c.fillStyle = Lv.navy; c.font = 'italic 900 190px Inter, Arial'; c.textBaseline = 'middle'; c.fillText('ANA', 20, 125); c.fillStyle = '#2E7BD6'; c.fillRect(24, 228, 420, 12); c.fillStyle = '#4B5563'; c.font = '600 46px Inter, Arial'; c.fillText('ENGINEERING · TOKYO MEGA HUB · HANGAR 3', 470, 130); }
  }) }));
  wall(60, 5, -HW / 2 + 0.1, 8, -70, Math.PI / 2, new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(600, 50, (c, w, h) => { c.fillStyle = '#F2C230'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '900 34px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SAFETY FIRST · FOD WALK EVERY SHIFT', w / 2, h / 2 + 2); }) }));

  // roof + trusses + light panels
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(HW, HD), std(0x2D323A, 0.8, 0.3, 0.4)); roof.rotation.x = Math.PI / 2; roof.position.y = HH; scene.add(roof);
  {
    const steel = std(0x5B6470, 0.5, 0.7, 0.6), unit = new THREE.BoxGeometry(1, 1, 1), mats = [];
    const beam = (a, b, t) => { const d = b.clone().sub(a), len = d.length(); const m = new THREE.Matrix4(); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.normalize());
      m.compose(a.clone().add(b).multiplyScalar(0.5), q, V(t, t, len)); mats.push(m); };
    for (let x = -HW / 2 + 10; x < HW / 2; x += 20) {
      const yb = HH - 5, yt = HH - 0.6;
      beam(V(x, yb, -HD / 2), V(x, yb, HD / 2), 0.55); beam(V(x, yt, -HD / 2), V(x, yt, HD / 2), 0.55);
      for (let z = -HD / 2, i = 0; z < HD / 2 - 1; z += 6, i++) { beam(V(x, yb, z), V(x, yt, z + 6), 0.25); beam(V(x, yb, z), V(x, yt, z), 0.22); }
    }
    for (let z = -HD / 2 + 12; z < HD / 2; z += 24) beam(V(-HW / 2, HH - 3, z), V(HW / 2, HH - 3, z), 0.35);
    const im = new THREE.InstancedMesh(unit, steel, mats.length); mats.forEach((m, i) => im.setMatrixAt(i, m)); scene.add(im);
    const lamps = [], lampGeo = new THREE.BoxGeometry(6, 0.3, 1.6);
    for (let x = -HW / 2 + 20; x < HW / 2 - 5; x += 20) for (let z = -HD / 2 + 12; z < HD / 2 - 5; z += 16) lamps.push(V(x, HH - 5.6, z));
    const lm = new THREE.InstancedMesh(lampGeo, new THREE.MeshBasicMaterial({ color: 0xfafcff }), lamps.length);
    lamps.forEach((p, i) => lm.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p.x, p.y, p.z))); scene.add(lm);
    // gantry crane rails along each row
    [-1, 1].forEach(s => { const r = new THREE.Mesh(new THREE.BoxGeometry(HW - 8, 1.4, 1.0), std(0xE0A800, 0.5, 0.4, 0.5)); r.position.set(0, HH - 7, s * 60); scene.add(r); });
  }

  // ── aircraft ──
  const planes = [];
  const pickables = [];
  list.forEach((a, i) => {
    const by = bays[i], key = SPECS[a.model] ? a.model : '789';
    const g = buildAircraft(key, a.livery || airline, a.reg || 'JA', shared);
    const P = g.userData.pts;
    g.position.set(by.x, 0, by.row * (AISLE + 1.5 + P.L / 2));
    g.rotation.y = by.row < 0 ? 0 : Math.PI;           // noses point at the aisle
    g.userData.acId = a.id; scene.add(g); g.updateMatrixWorld(true);
    g.traverse(o => { if (o.isMesh) o.userData.acId = a.id; });
    const el = document.createElement('button'); el.className = 'hg-tag'; el.type = 'button';
    el.innerHTML = `<b>${a.name}</b><span>${a.type || ''}${a.count ? ` · ${a.count} in fleet` : ''}</span>`;
    el.addEventListener('click', e => { e.stopPropagation(); select(a.id); });
    el.addEventListener('pointerenter', () => setHover(a.id)); el.addEventListener('pointerleave', () => setHover(null));
    const tag = new CSS2DObject(el); tag.position.set(0, P.finTop + 4, -P.L / 2 + 6); g.add(tag);
    const inv = new THREE.Matrix4().copy(g.matrixWorld).invert();
    planes.push({ a, g, P, el, inv });
    pickables.push(g);
  });
  // one more parked outside on the apron, ready to be towed in
  {
    const g = buildAircraft(airline === 'JAL' ? '788' : '788', airline, 'JA', shared);
    g.position.set(HW / 2 + 95, 0, 38); g.rotation.y = -Math.PI / 2 - 0.25; scene.add(g);
  }

  // ── ground equipment, stands, crew ──
  const yellow = std(0xF2B705, 0.5, 0.3, 0.5), grey = std(0x6B7280, 0.6, 0.4, 0.5), red = std(0xC81E1E, 0.45, 0.3, 0.5), navy = std(airline === 'JAL' ? 0x2b2f36 : 0x0B3D91, 0.5, 0.2, 0.5), white = std(0xF3F4F6, 0.45, 0.1, 0.5);
  const box = (w, h, d, mat, x, y, z, parent = scene, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  function scaffold(w, h, d, x, z, ry = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b2]) => box(0.18, h, 0.18, yellow, a * w / 2, h / 2, b2 * d / 2, g));
    for (let y = 2.2; y <= h; y += 2.2) { box(w, 0.12, d, grey, 0, y, 0, g); box(w, 0.08, 0.08, yellow, 0, y + 1.05, d / 2, g); box(w, 0.08, 0.08, yellow, 0, y + 1.05, -d / 2, g); }
    box(0.9, h, 0.12, yellow, w / 2 + 0.5, h / 2, 0, g).rotation.z = -0.35;
    return g;
  }
  function tug(x, z, ry) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    box(2.8, 1.1, 6.2, white, 0, 1.0, 0, g); box(2.4, 0.9, 1.8, navy, 0, 2.0, -1.6, g); box(2.9, 0.14, 6.3, navy, 0, 0.55, 0, g);
    [[-1.2, 1.9], [1.2, 1.9], [-1.2, -1.9], [1.2, -1.9]].forEach(([a, b2]) => { const w = new THREE.Mesh(shared.tireGeo(0.55), shared.tire); w.position.set(a, 0.55, b2); g.add(w); });
    box(0.15, 0.15, 5, grey, 0, 0.7, 5.4, g);
    return g;
  }
  function stairs(x, z, ry, h) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    box(2.6, 1.2, 7.5, white, 0, 1.1, 0, g); box(2.4, 1.0, 2.0, navy, 0, 2.1, -2.6, g);
    const s = box(1.6, 0.3, Math.hypot(h, 6.5), grey, 0, h / 2 + 1, 0.6, g); s.rotation.x = -Math.atan2(h - 1, 6.5);
    box(2.0, 0.2, 2.0, grey, 0, h, 4.0, g); box(0.06, 1.1, 2, yellow, 0.95, h + 0.55, 4.0, g); box(0.06, 1.1, 2, yellow, -0.95, h + 0.55, 4.0, g);
    return g;
  }
  const coneGeo = new THREE.ConeGeometry(0.22, 0.75, 12), coneMat = std(0xFF6A13, 0.5, 0, 0.4);
  const cone = (x, z) => { const m = new THREE.Mesh(coneGeo, coneMat); m.position.set(x, 0.37, z); m.castShadow = true; scene.add(m); };
  function toolCart(x, z, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); box(1.2, 1.0, 0.7, red, 0, 0.75, 0, g); box(1.22, 0.06, 0.72, grey, 0, 1.28, 0, g); for (let i = 0; i < 4; i++) box(1.18, 0.02, 0.02, grey, 0, 0.5 + i * 0.2, 0.36, g); return g; }
  // per-aircraft set dressing
  planes.forEach(({ g, P }, i) => {
    const w = v => g.localToWorld(v.clone());
    if (i % 3 === 0) [-1, 1].forEach(s => { const e = w(V(s * (P.eng.x + P.engR + 2.6), 0, P.eng.z)); scaffold(3.2, P.eng.y + 0.4, 5, e.x, e.z, g.rotation.y); });
    if (i % 3 === 1) { const n = w(V(0, 0, P.L / 2 + 8)); tug(n.x, n.z, g.rotation.y + Math.PI); }
    if (i % 3 === 2) { const t = w(V(-(P.R + 6.2), 0, P.L / 2 - 0.13 * P.L)); stairs(t.x, t.z, g.rotation.y + Math.PI / 2, P.cy - 0.8); }
    if (i % 2 === 1) { const t = w(V(-(P.R * 0.8 + 2.6), 0, -P.L / 2 + 0.12 * P.L)); scaffold(4, P.cy + P.R * 0.7, 8, t.x, t.z, g.rotation.y); }
    [-1, 1].forEach(s => { const e = w(V(s * P.eng.x, 0, P.eng.z + 4)); cone(e.x - 1.2, e.z); cone(e.x + 1.2, e.z); });
    const c2 = w(V(P.R + 5, 0, P.L * 0.1)); toolCart(c2.x, c2.z, i);
  });
  // engine shop in any spare bay
  for (let i = list.length; i < bays.length; i++) {
    const by = bays[i];
    [-14, 6, 24].forEach((dx, k) => {
      const e = shared.engine(SPECS[['351', '359', '788'][k]], airline);
      e.position.set(by.x + dx, 3.2, by.row * (AISLE + 30 + k * 12)); e.rotation.y = Math.PI / 2; scene.add(e);
      box(5.5, 0.4, 3.2, yellow, by.x + dx, 0.6, by.row * (AISLE + 30 + k * 12)); box(0.3, 1.2, 2.4, yellow, by.x + dx - 2, 1.3, by.row * (AISLE + 30 + k * 12)); box(0.3, 1.2, 2.4, yellow, by.x + dx + 2, 1.3, by.row * (AISLE + 30 + k * 12));
    });
    for (let k = 0; k < 6; k++) toolCart(by.x - 30 + k * 4, by.row * (AISLE + 8), 0);
    scaffold(10, 6.6, 4, by.x, by.row * (AISLE + 62));
  }
  // crew: some at work, some walking the aisle
  const crew = [];
  {
    const suit = std(airline === 'JAL' ? 0x2E3440 : 0x1E3A6E, 0.7, 0, 0.4), vest = std(0xFF7A00, 0.5, 0, 0.5, { emissive: 0x331100 }), skin = std(0xE0B48A, 0.7, 0, 0.3), hat = std(0xF8FAFC, 0.35, 0, 0.6);
    const person = () => {
      const g = new THREE.Group();
      const legs = [-0.12, 0.12].map(x => { const l = box(0.15, 0.85, 0.18, suit, x, 0.43, 0, g); return l; });
      box(0.44, 0.62, 0.26, suit, 0, 1.18, 0, g); box(0.46, 0.4, 0.28, vest, 0, 1.24, 0, g);
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), skin); h.position.y = 1.62; g.add(h);
      const ht = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), hat); ht.position.y = 1.66; g.add(ht);
      g.userData.legs = legs; scene.add(g); return g;
    };
    planes.forEach(({ g, P }, i) => {
      const w = v => g.localToWorld(v.clone());
      [[P.eng.x + 2, P.eng.z + 3.5], [-P.track - 2, P.zMainGear + 1], [1.5, P.L / 2 + 3]].slice(0, 1 + (i % 3)).forEach(([x, z]) => {
        const p = person(), q = w(V(x, 0, z)); p.position.set(q.x, 0, q.z); p.rotation.y = Math.random() * 6.28;
      });
    });
    for (let i = 0; i < 6; i++) {
      const p = person(), x0 = -HW / 2 + 20 + Math.random() * (HW - 60), z = (Math.random() - 0.5) * (AISLE * 1.4);
      crew.push({ p, x0, x1: x0 + 30 + Math.random() * 60, z, sp: 1.1 + Math.random() * 0.4, ph: Math.random() * 100 });
    }
  }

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
    renderer.setSize(W, H); labels.setSize(W, H); camera.aspect = W / H; camera.updateProjectionMatrix();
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
    renderer.render(scene, camera); labels.render(scene, camera);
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

  return { select: id => select(id, true), deselect: () => deselect(false), get selected() { return sel; }, scene, camera };
}
