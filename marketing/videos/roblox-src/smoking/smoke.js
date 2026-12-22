import * as THREE from 'three';
import { RoundedBoxGeometry } from '../node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from '../node_modules/three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from '../node_modules/three/examples/jsm/postprocessing/RenderPass.js';
import { BokehPass } from '../node_modules/three/examples/jsm/postprocessing/BokehPass.js';
import { OutputPass } from '../node_modules/three/examples/jsm/postprocessing/OutputPass.js';
await document.fonts.load('900 100px R', 'אב10'); await document.fonts.load('900 100px R', 'COPD DNA');
const WORDS = await (await fetch('smk/words.json')).json();
const TL = await (await fetch('smk/timeline.json')).json(); const S = TL.S, D = TL.D;
const W = 1080, H = 1920;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const sm = x => x * x * (3 - 2 * x);
const eo = x => 1 - Math.pow(1 - x, 3);
const lerp = (a, b, k) => a + (b - a) * k;
const L3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// word time helper: first word in section `sec` starting with `w` (n-th occurrence)
const at = (sec, w, n = 0) => { let c = 0; for (const x of WORDS) if (x[3] === sec && x[2].replace(/[.,:?!]/g, '').startsWith(w)) { if (c === n) return x[0]; c++; } console.log('MISSING', sec, w); return S[sec]; };

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const M = (c, r = 0.85, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });
function rbox(w, h, d, mat, x = 0, y = 0, z = 0, parent = scene, r = 0.12) { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
function box(w, h, d, mat, x = 0, y = 0, z = 0, parent = scene) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
function sph(r, mat, x, y, z, parent = scene) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
function cyl(r1, r2, h, mat, x, y, z, parent = scene, seg = 24) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
function ctex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const grad = (stops) => ctex(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const skyGrey = grad([[0, '#6b6f73'], [0.6, '#8d8f8c'], [1, '#a5a49b']]);
const skyBlue = grad([[0, '#4f8fe0'], [0.6, '#9cc8f2'], [1, '#fde7b8']]);

const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 120 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; scene.add(sun, sun.target);
const rim = new THREE.DirectionalLight(0xbfd8ff, 0.9); rim.position.set(10, 8, -14); scene.add(rim);
const fogGrey = new THREE.Fog(0x8e8f8b, 14, 70), fogBlue = new THREE.Fog(0xcfe2f2, 40, 140);
function city(clean = 0) { // 0 grey smoky -> 1 clean sunny
  scene.background = clean > 0.5 ? skyBlue : skyGrey; const f = clean > 0.5 ? fogBlue : fogGrey; scene.fog = f;
  f.near = clean > 0.5 ? lerp(14, 40, clean) : 14; f.far = clean > 0.5 ? lerp(70, 140, clean) : 70;
  hemi.color.setHex(0xffffff).lerp(new THREE.Color(0xfff0d8), clean); hemi.groundColor.setHex(0x444444).lerp(new THREE.Color(0x4d6e3f), clean); hemi.intensity = lerp(0.95, 1.15, clean);
  sun.color.setHex(0xd8d8d0).lerp(new THREE.Color(0xffd29a), clean); sun.intensity = lerp(1.2, 2.7, clean);
  sun.position.set(-14, 18, 14); sun.target.position.set(0, 0, 0); rim.intensity = 0.9;
}
function inside(col, fogc, near = 6, far = 40, hi = 1.2) { scene.background = new THREE.Color(fogc); scene.fog = new THREE.Fog(fogc, near, far); hemi.color.setHex(col); hemi.groundColor.setHex(0x401018); hemi.intensity = hi; sun.intensity = 0.8; sun.color.setHex(0xffe0e0); rim.intensity = 0.4; }

// ---------- faces / characters ----------
const faceCache = {};
function faceTex(skin, expr) {
  const key = skin + expr; if (faceCache[key]) return faceCache[key];
  const t = ctex(512, 512, (g, w, h) => {
    g.fillStyle = '#' + skin.toString(16).padStart(6, '0'); g.fillRect(0, 0, w, h);
    const cx = 256, ey = 210; g.fillStyle = '#1a1a1a'; g.strokeStyle = '#1a1a1a'; g.lineCap = 'round';
    const eye = (x, rx, ry) => { g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + rx * 0.3, ey - ry * 0.35, rx * 0.35, 0, 7); g.fill(); g.fillStyle = '#1a1a1a'; };
    const blush = () => { g.fillStyle = 'rgba(240,110,110,.32)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 140, 300, 38, 20, 0, 0, 7); g.fill(); } };
    if (expr === 'villain') { g.shadowColor = '#ff3b3b'; g.shadowBlur = 30; g.fillStyle = '#ff5a5a'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 30, ey - 10); g.lineTo(cx + s * 110, ey - 40); g.lineTo(cx + s * 100, ey + 20); g.closePath(); g.fill(); } g.shadowBlur = 0; g.lineWidth = 12; g.strokeStyle = '#111'; g.beginPath(); g.moveTo(cx - 70, 330); for (let i = 0; i <= 6; i++) g.lineTo(cx - 70 + i * 23, 330 + (i % 2 ? -18 : 0)); g.stroke(); return; }
    if (expr === 'happy') { g.lineWidth = 12; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 70, ey + 8, 24, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } g.fillStyle = '#5a1a1a'; g.beginPath(); g.arc(cx, 290, 56, 0, Math.PI); g.closePath(); g.fill(); g.fillStyle = '#e86a6a'; g.beginPath(); g.arc(cx, 326, 26, Math.PI, 0); g.fill(); blush(); return; }
    if (expr === 'cough') { g.lineWidth = 12; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 40, ey - 10); g.lineTo(cx + s * 95, ey + 10); g.moveTo(cx + s * 40, ey + 20); g.lineTo(cx + s * 95, ey + 10); g.stroke(); } g.fillStyle = '#3a1010'; g.beginPath(); g.ellipse(cx, 320, 34, 40, 0, 0, 7); g.fill(); blush(); return; }
    if (expr === 'surprised') { g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 70, ey, 30, 36, 0, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); } g.fillStyle = '#1a1a1a'; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 70, ey + 4, 14, 0, 7); g.fill(); } g.beginPath(); g.ellipse(cx, 330, 22, 28, 0, 0, 7); g.fill(); return; }
    if (expr === 'determined') { g.lineWidth = 11; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 35, 160); g.lineTo(cx + s * 105, 140); g.stroke(); } eye(cx - 70, 18, 22); eye(cx + 70, 18, 22); g.lineWidth = 10; g.beginPath(); g.moveTo(cx - 45, 320); g.quadraticCurveTo(cx + 10, 338, cx + 50, 312); g.stroke(); blush(); return; }
    if (expr === 'smug') { g.lineWidth = 10; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 40, ey); g.lineTo(cx + s * 100, ey); g.stroke(); } g.beginPath(); g.moveTo(cx - 50, 320); g.quadraticCurveTo(cx + 20, 335, cx + 60, 300); g.stroke(); return; }
    eye(cx - 70, 18, 26); eye(cx + 70, 18, 26); g.lineWidth = 10;
    if (expr === 'sad') { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 40, 150); g.lineTo(cx + s * 100, 168); g.stroke(); } g.beginPath(); g.arc(cx, 360, 44, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); g.fillStyle = '#6fb6ff'; g.beginPath(); g.ellipse(cx + 80, 265, 9, 15, 0, 0, 7); g.fill(); blush(); return; }
    if (expr === 'tired') { g.fillStyle = '#' + skin.toString(16).padStart(6, '0'); g.fillRect(cx - 110, ey - 40, 220, 34); g.strokeStyle = 'rgba(90,60,120,.5)'; g.lineWidth = 8; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 70, ey + 26, 22, 0.2, Math.PI - 0.2); g.stroke(); } g.strokeStyle = '#1a1a1a'; g.lineWidth = 10; g.beginPath(); g.moveTo(cx - 40, 330); g.lineTo(cx + 40, 330); g.stroke(); return; }
    g.lineWidth = 12; g.beginPath(); g.arc(cx, 230, 90, Math.PI * 0.25, Math.PI * 0.75); g.stroke(); blush();
  });
  faceCache[key] = t; return t;
}
const chars = [];
function shirtTex(base, ink, label) { return ctex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(w / 2, -20, 120, 70, 0, 0, Math.PI); g.fill(); if (label) { g.fillStyle = ink; g.font = '900 120px R'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, w / 2, h * 0.55); } const sh = g.createLinearGradient(0, 0, w, 0); sh.addColorStop(0, 'rgba(0,0,0,.15)'); sh.addColorStop(0.2, 'rgba(0,0,0,0)'); sh.addColorStop(0.8, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.15)'); g.fillStyle = sh; g.fillRect(0, 0, w, h); }); }
function makeChar({ skin = 0xf2c84b, shirt = 0x9aa2ac, label = '', ink = '#fff', pants = 0x2b3040, hair = null, long = false, emissive = 0, opacity = 1, face = 'neutral', scale = 0.55 }) {
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g); g.scale.setScalar(scale); scene.add(root);
  const extra = opacity < 1 ? { transparent: true, opacity } : {};
  const skinM = M(skin, 0.7, { emissive, emissiveIntensity: emissive ? 0.25 : 0, ...extra }), pantM = M(pants, 0.85, extra);
  const st = new THREE.MeshStandardMaterial({ map: shirtTex('#' + shirt.toString(16).padStart(6, '0'), ink, label), roughness: 0.8, ...extra }), sideM = M(shirt, 0.8, extra);
  const torso = rbox(2, 2, 1, [sideM, sideM, sideM, sideM, st, sideM], 0, 3, 0, g, 0.1);
  const faceM = new THREE.MeshStandardMaterial({ map: faceTex(skin, face), roughness: 0.7, ...extra });
  const head = new THREE.Group(); head.position.set(0, 4.62, 0); g.add(head);
  const hm = new THREE.Mesh(new RoundedBoxGeometry(1.3, 1.22, 1.22, 4, 0.24), [skinM, skinM, skinM, skinM, faceM, skinM]); hm.castShadow = true; head.add(hm);
  if (hair) { const hM = M(hair, 0.75); rbox(1.46, 0.5, 1.4, hM, 0, 0.62, -0.04, head, 0.2); rbox(1.46, 1.0, 0.4, hM, 0, 0.2, -0.56, head, 0.15); rbox(0.3, 0.6, 1.2, hM, 0.66, 0.3, -0.1, head, 0.12); rbox(0.3, 0.6, 1.2, hM, -0.66, 0.3, -0.1, head, 0.12); rbox(1.2, 0.28, 0.3, hM, 0.05, 0.5, 0.55, head, 0.12); if (long) rbox(1.55, 1.8, 0.42, hM, 0, -0.4, -0.6, head, 0.15); }
  const limb = (x, y, isLeg) => { const p = new THREE.Group(); p.position.set(x, y, 0); g.add(p); if (isLeg) { rbox(1, 1.8, 1, pantM, 0, -0.9, 0, p, 0.1); rbox(1.04, 0.28, 1.1, M(0x1a1a1a), 0, -1.86, 0.04, p, 0.08); } else { rbox(1.02, 0.8, 1.02, sideM, 0, -0.35, 0, p, 0.1); rbox(0.98, 1.25, 0.98, skinM, 0, -1.35, 0, p, 0.12); } return p; };
  const c = { root, g, torso, head, faceM, skin, face0: face, la: limb(-1.5, 3.95), ra: limb(1.5, 3.95), ll: limb(-0.5, 2.0, true), rl: limb(0.5, 2.0, true) };
  chars.push(c); return c;
}
function put(c, x, z, rot, o = {}) {
  const { y = 0, walk = 0, phase = 0, up = 0, tilt = 0, point = 0, spread = 0, face = c.face0, fwd = 0, bend = 0, sit = 0 } = o;
  c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, rot, 0); c.g.rotation.x = bend;
  c.faceM.map = faceTex(c.skin, face);
  const s = Math.sin(phase) * walk;
  c.la.rotation.set(s * 0.9 - fwd * 1.5, 0, lerp(0, -2.6, up) - spread * 1.4); c.ra.rotation.set(-s * 0.9 - Math.max(point, fwd) * 1.5, 0, lerp(0, 2.6, up) + spread * 1.4);
  c.ll.rotation.set(-s * 0.9 - sit * 1.5, 0, 0); c.rl.rotation.set(s * 0.9 - sit * 1.5, 0, 0); c.head.rotation.set(tilt, 0, 0);
  c.g.position.y = Math.abs(Math.sin(phase)) * 0.12 * walk - sit * 0.9;
}
// smoke-to-mouth pose: k cycles 0..1
function smokePose(c, t, i = 0) { const k = Math.max(0, Math.sin(t * 1.3 + i * 1.7)); c.ra.rotation.x = lerp(-0.5, -2.25, sm(k)); c.ra.rotation.z = lerp(0.15, -0.35, sm(k)); }
function cough(c, t, i = 0) { const b = Math.abs(Math.sin(t * 9 + i)); c.g.rotation.x = 0.12 + b * 0.18; c.la.rotation.x = -1.6; c.la.rotation.z = -0.3; c.head.rotation.x = 0.2 + b * 0.15; c.faceM.map = faceTex(c.skin, 'cough'); }

// cigarettes
const cigWhite = M(0xf2efe6, 0.6), cigFilter = M(0xd9893a, 0.7), ember = new THREE.MeshBasicMaterial({ color: 0xff5a1a });
function cigarette(parent, s = 1) { const g = new THREE.Group(); parent.add(g); const a = cyl(0.09 * s, 0.09 * s, 0.9 * s, cigWhite, 0, 0, 0, g, 12); a.rotation.x = Math.PI / 2; const f = cyl(0.092 * s, 0.092 * s, 0.3 * s, cigFilter, 0, 0, -0.6 * s, g, 12); f.rotation.x = Math.PI / 2; const e = cyl(0.093 * s, 0.093 * s, 0.07 * s, ember, 0, 0, 0.48 * s, g, 12); e.rotation.x = Math.PI / 2; g.tip = e; return g; }
// smoke sprite systems
const puffT = ctex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(0.5, 'rgba(235,235,235,.45)'); r.addColorStop(1, 'rgba(220,220,220,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const smokes = [];
function smokeSys(n, color = 0xcfcfcf) { const arr = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color, transparent: true, depthWrite: false, opacity: 0 })); scene.add(s); arr.push(s); } smokes.push(arr); return arr; }
const tmpV = new THREE.Vector3();
function emit(arr, src, t, { rise = 1.6, spread = 0.5, size = 0.6, op = 0.5, speed = 0.35 } = {}) { for (let i = 0; i < arr.length; i++) { const p = (t * speed + i / arr.length) % 1, s = arr[i]; s.visible = true; s.position.set(src[0] + Math.sin(i * 2.3 + t) * spread * p, src[1] + p * rise, src[2] + Math.cos(i * 1.7) * spread * p * 0.6); s.scale.setScalar(size * (0.3 + p * 1.6)); s.material.opacity = op * Math.sin(p * Math.PI); } }
function hideSmoke() { for (const a of smokes) for (const s of a) s.visible = false; }

// ---------- CITY ----------
const city0 = new THREE.Group(); scene.add(city0);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 160), M(0x6f7468)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; city0.add(ground);
const grass = M(0x6f7468);
box(120, 0.1, 9, M(0x3e4046, 0.6), 0, 0.05, 3, city0); box(120, 0.18, 3, M(0xb4b2ab), 0, 0.09, -2.9, city0);
for (let x = -60; x < 60; x += 6) box(3, 0.12, 0.25, M(0xe6e1cf), x, 0.11, 3, city0);
const winT = ctex(256, 512, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let y = 20; y < h; y += 64) for (let x = 20; x < w; x += 64) { g.fillStyle = '#5c6a78'; g.fillRect(x, y, 36, 44); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x, y, 12, 44); } }); winT.wrapS = winT.wrapT = THREE.RepeatWrapping;
const bcols = [0x8a8d91, 0x9c9a94, 0x7b7f86, 0xa49e93, 0x6e7278, 0x9097a0];
const br = rng(5);
for (let i = 0; i < 18; i++) { const x = -48 + i * 5.6, h = 6 + br() * 10, w = 4.6, d = 5; const t = winT.clone(); t.needsUpdate = true; t.repeat.set(w / 3, h / 4);
  const m = new THREE.MeshStandardMaterial({ color: bcols[i % 6], map: t, roughness: 0.9 }); const b = box(w, h, d, m, x, h / 2, -8.5, city0); }
for (let i = 0; i < 14; i++) { const x = -40 + i * 6.3, h = 10 + br() * 14; box(5.5, h, 5, M(bcols[(i + 3) % 6]), x, h / 2, -22, city0); }
// shop (makolet)
const shop = new THREE.Group(); shop.position.set(-9, 0, -4.6); city0.add(shop);
box(5, 0.9, 1.2, M(0x8a6b4a), 0, 0.45, 0, shop); box(5.4, 0.25, 2.4, M(0xc0392b), 0, 3.4, -0.2, shop);
const signT = ctex(512, 128, g => { g.fillStyle = '#1c1c1c'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#ffd400'; g.font = '900 84px R'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText('מכולת', 256, 68); });
const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshBasicMaterial({ map: signT })); sign.position.set(0, 4.0, -0.15); shop.add(sign);
for (let i = 0; i < 6; i++) box(0.35, 0.4, 0.35, M([0xe74c3c, 0xf1c40f, 0x2ecc71][i % 3]), -2 + i * 0.8, 1.1, 0, shop);
// gym sign
const gymT = ctex(512, 128, g => { g.fillStyle = '#123'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#4ade80'; g.font = '900 80px R'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GYM', 256, 68); });
const gym = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.75), new THREE.MeshBasicMaterial({ map: gymT })); gym.position.set(8, 4.2, -5.95); city0.add(gym);
// car
function makeCar(col) { const g = new THREE.Group(); scene.add(g); rbox(3.6, 0.9, 1.8, M(col, 0.4, { metalness: 0.3 }), 0, 0.75, 0, g, 0.25); rbox(2.0, 0.8, 1.6, M(col, 0.4, { metalness: 0.3 }), -0.2, 1.5, 0, g, 0.25); const gl = M(0x223344, 0.1, { metalness: 0.5 }); box(1.7, 0.6, 1.62, gl, -0.2, 1.5, 0, g); for (const [x, z] of [[-1.1, 0.9], [1.1, 0.9], [-1.1, -0.9], [1.1, -0.9]]) { const w = cyl(0.38, 0.38, 0.3, M(0x111111), x, 0.38, z, g); w.rotation.x = Math.PI / 2; } g.exhaust = [-1.9, 0.45, 0.5]; return g; }
const car = makeCar(0xd8b23a), car2 = makeCar(0x3a6ed8), car3 = makeCar(0xb03a3a);
// stairs (for Danny)
const stairs = new THREE.Group(); stairs.position.set(18, 0, -4.5); city0.add(stairs);
for (let i = 0; i < 9; i++) box(2.6, 0.4, 0.7, M(0xb9b5ab), 0, 0.2 + i * 0.4, -i * 0.7, stairs);
box(2.6, 3.6, 0.3, M(0x8f8b83), 1.45, 1.8, -2.8, stairs);
// bin
const bin = new THREE.Group(); bin.position.set(2.5, 0, -1.6); city0.add(bin);
cyl(0.55, 0.45, 1.3, M(0x2f8f4a, 0.5), 0, 0.65, 0, bin); cyl(0.6, 0.6, 0.12, M(0x267a3e, 0.5), 0, 1.32, 0, bin);
// factory
const factory = new THREE.Group(); factory.position.set(-26, 0, -18); city0.add(factory);
box(10, 6, 6, M(0x7a6f66), 0, 3, 0, factory); for (const x of [-3, 0, 3]) cyl(0.6, 0.8, 9, M(0x8a5a4a), x, 7.5, 0, factory);
const factSmoke = [smokeSys(14, 0x777777), smokeSys(14, 0x777777), smokeSys(14, 0x777777)];
// girl's house with window
const ghouse = new THREE.Group(); ghouse.position.set(-18, 0, -5); city0.add(ghouse);
box(7, 6, 5, M(0xe8d8c0), 0, 3, -1.5, ghouse);
// window hole: build wall pieces around a 2x1.6 opening at (0,3)
const room = new THREE.Group(); ghouse.add(room);
box(6.8, 5.8, 0.1, M(0xf7d9e3), 0, 3, -3.8, room); box(6.8, 0.1, 4.6, M(0xc9a98a), 0, 0.3, -1.5, room);
const winFrame = M(0xffffff); box(2.4, 0.15, 0.3, winFrame, 0, 3.85, 1.05, ghouse); box(2.4, 0.15, 0.3, winFrame, 0, 2.15, 1.05, ghouse); box(0.15, 1.85, 0.3, winFrame, -1.15, 3, 1.05, ghouse); box(0.15, 1.85, 0.3, winFrame, 1.15, 3, 1.05, ghouse);
// front wall with hole (4 boxes)
const fw = M(0xe8d8c0); box(7, 2.1, 0.2, fw, 0, 1.05, 1.0, ghouse); box(7, 2.1, 0.2, fw, 0, 4.95, 1.0, ghouse); box(2.3, 1.8, 0.2, fw, -2.35, 3, 1.0, ghouse); box(2.3, 1.8, 0.2, fw, 2.35, 3, 1.0, ghouse);
// the earlier solid box covers hole: replace by making it hollow -> remove first box
ghouse.children[0].visible = false; box(0.2, 6, 5, M(0xe8d8c0), -3.5, 3, -1.5, ghouse); box(0.2, 6, 5, M(0xe8d8c0), 3.5, 3, -1.5, ghouse); box(7, 0.2, 5, M(0xb4544a), 0, 6, -1.5, ghouse);
const roomLight = new THREE.PointLight(0xfff0d0, 8, 8, 1.5); roomLight.position.set(0, 4, -1); ghouse.add(roomLight);

// ---------- characters ----------
const hero = makeChar({ skin: 0xf2c84b, shirt: 0x2f6fd6, pants: 0x1b2440, face: 'neutral' });
{ const bM = M(0x1d1d1f, 0.9), h = new THREE.Group(); hero.head.add(h); h.scale.set(1.06, 0.72, 1.06); h.position.y = 0.18;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.7, 0.62, 32), bM); top.position.y = 0.62; h.add(top); const dome = new THREE.Mesh(new THREE.SphereGeometry(0.66, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), bM); dome.position.y = 0.92; h.add(dome); const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.26, 32), M(0x2a2a2e, 0.9)); fold.position.y = 0.42; h.add(fold); }
const danny = makeChar({ skin: 0xe0ac69, shirt: 0xc0392b, pants: 0x3a3a3a, hair: 0x5a3a22 });
const driver = makeChar({ skin: 0xc68642, shirt: 0xf1c40f, ink: '#111', label: 'TAXI', pants: 0x222222, hair: 0x111111 });
const grocer = makeChar({ skin: 0xf1c27d, shirt: 0xffffff, pants: 0x444444, hair: 0x999999 });
{ box(2.1, 1.6, 0.1, M(0x2e86de), 0, 2.6, 0.56, grocer.g); }
const coach = makeChar({ skin: 0x8d5524, shirt: 0x111111, ink: '#4ade80', label: 'COACH', pants: 0x2b2b2b, hair: 0x111111 });
{ const hb = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.18, 32, 1, true), M(0xff3b3b)); hb.position.y = 0.35; coach.head.add(hb); const db = new THREE.Group(); coach.la.add(db); db.position.set(0, -2.05, 0.2); cyl(0.08, 0.08, 1.2, M(0x999999, 0.3, { metalness: 0.8 }), 0, 0, 0, db).rotation.z = Math.PI / 2; for (const s of [-1, 1]) cyl(0.3, 0.3, 0.2, M(0x222222), s * 0.55, 0, 0, db).rotation.z = Math.PI / 2; }
const girl = makeChar({ skin: 0xffdbac, shirt: 0xf78fb3, pants: 0x6c5ce7, hair: 0x7a4a22, long: true, scale: 0.4 });
const XS = [0xffdbac, 0xc68642, 0xe0ac69, 0x8d5524, 0xf1c27d, 0xf2c84b];
const extras = Array.from({ length: 8 }, (_, i) => makeChar({ skin: XS[i % 6], shirt: [0x7f8c8d, 0x95a5a6, 0x6d6a75, 0x8e7f6f, 0x5d6d7e, 0x9b8f80, 0x707b7c, 0xa39e93][i], pants: [0x222222, 0x3d3d3d, 0x2f3b66][i % 3], hair: [0x111111, 0x7a4a22, 0x333333, null, 0xc0752a, 0x111111, 0x555555, 0xe8b83a][i], long: i === 4 || i === 7 }));
const smokers = [danny, driver, grocer, coach, ...extras];
for (const c of smokers) { const cg = cigarette(c.ra, 1.6); cg.position.set(0.1, -2.0, 0.55); c.cig = cg; c.puff = smokeSys(10); }
// hero's old crumpled pack
const packT = ctex(256, 384, (g, w, h) => { g.fillStyle = '#f3f0ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#b3242a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, 120); g.lineTo(w / 2, 170); g.lineTo(0, 120); g.closePath(); g.fill(); g.fillStyle = '#111'; g.fillRect(14, 250, w - 28, 110); g.fillStyle = '#fff'; g.font = '900 44px R'; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText('העישון', w / 2, 300); g.fillText('מזיק!', w / 2, 345); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 4; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(Math.random() * w, Math.random() * h); g.lineTo(Math.random() * w, Math.random() * h); g.stroke(); } });
const pack = new THREE.Group(); scene.add(pack); pack.scale.setScalar(0.7);
{ const pm = new THREE.MeshStandardMaterial({ map: packT, roughness: 0.8 }); const a = box(0.55, 0.42, 0.22, pm, 0, 0.21, 0, pack); a.rotation.z = 0.12; const b2 = box(0.55, 0.4, 0.22, pm, 0.02, 0.6, 0.01, pack); b2.rotation.z = -0.18; b2.rotation.y = 0.15; }
const packs = Array.from({ length: 5 }, () => pack.clone()); packs.forEach(p => scene.add(p));

// ---------- giant cigarette + villains ----------
const giant = new THREE.Group(); scene.add(giant); giant.position.set(0, 0, 1.5);
const gL = new THREE.Group(), gR = new THREE.Group(); giant.add(gL, gR);
{ const paperT = ctex(512, 128, g => { g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 512, 128); g.fillStyle = 'rgba(0,0,0,.05)'; for (let x = 0; x < 512; x += 16) g.fillRect(x, 0, 2, 128); });
  const pm = new THREE.MeshStandardMaterial({ map: paperT, roughness: 0.7 });
  const half = (grp, s) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 7, 32, 1, true, s > 0 ? 0 : Math.PI, Math.PI), new THREE.MeshStandardMaterial({ map: paperT, roughness: 0.7, side: THREE.DoubleSide })); c.rotation.z = Math.PI / 2; c.castShadow = true; grp.add(c); const f = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 2.2, 32, 1, true, s > 0 ? 0 : Math.PI, Math.PI), new THREE.MeshStandardMaterial({ color: 0xd9893a, roughness: 0.7, side: THREE.DoubleSide })); f.rotation.z = Math.PI / 2; f.position.x = -4.6; grp.add(f); const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 6.9, 32, 1, false, s > 0 ? 0 : Math.PI, Math.PI), M(0x6b4423, 1)); tb.rotation.z = Math.PI / 2; grp.add(tb); };
  half(gL, 1); half(gR, -1); const em = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.3, 32), new THREE.MeshBasicMaterial({ color: 0xff5a1a })); em.rotation.z = Math.PI / 2; em.position.x = 3.6; gL.add(em); }
giant.position.y = 0.76;
const gSmoke = smokeSys(26, 0x9a9a9a);
const nico = makeChar({ skin: 0x8e44ad, shirt: 0x5b2c6f, ink: '#ffd400', label: 'N', pants: 0x2c1a3a, face: 'villain', emissive: 0x8e44ad });
{ const ch = M(0xbbbbbb, 0.3, { metalness: 0.9 }); for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 8, 16), ch); r.position.set(-0.9 + i * 0.36, 2.3, 0.6); r.rotation.y = i % 2 ? Math.PI / 2 : 0; nico.g.add(r); } }
const tar = makeChar({ skin: 0x1b1410, shirt: 0x120d0a, ink: '#a0522d', label: 'זפת', pants: 0x0d0a08, face: 'villain' });
{ const dm = M(0x0f0b08, 0.15, { metalness: 0.2 }); for (let i = 0; i < 7; i++) { const d = sph(0.22, dm, -0.9 + i * 0.3, 1.9 - (i % 3) * 0.3, 0.45, tar.g); d.scale.y = 1.8; } }
const co = makeChar({ skin: 0x9aa3ad, shirt: 0x6c7a89, ink: '#fff', label: 'CO', pants: 0x6c7a89, face: 'villain', opacity: 0.75 });
const coAura = smokeSys(14, 0x9aa3ad);
const villains = [nico, tar, co];

// ---------- NOSE tunnel ----------
const NX = 300; const nose = new THREE.Group(); nose.position.set(NX, 0, 0); scene.add(nose);
const mucT = ctex(512, 512, (g, w, h) => { g.fillStyle = '#d9687a'; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${150 + r() * 80},${40 + r() * 40},${60 + r() * 40},.35)`; g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 40, 6 + r() * 20, r() * 3, 0, 7); g.fill(); } g.strokeStyle = 'rgba(120,20,40,.35)'; g.lineWidth = 3; for (let i = 0; i < 30; i++) { g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 80; y += (r() - 0.5) * 80; g.lineTo(x, y); } g.stroke(); } });
mucT.wrapS = mucT.wrapT = THREE.RepeatWrapping; mucT.repeat.set(4, 6);
const tunnelM = new THREE.MeshStandardMaterial({ map: mucT, roughness: 0.35, side: THREE.BackSide, emissive: 0x401018, emissiveIntensity: 0.4 });
const tunnel = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 80, 48, 1, true), tunnelM); tunnel.rotation.x = Math.PI / 2; tunnel.position.set(0, 4, -30); nose.add(tunnel);
const floorN = box(7.6, 0.2, 80, new THREE.MeshStandardMaterial({ map: mucT, roughness: 0.3, color: 0xffb0c0 }), 0, 0.5, -30, nose);
const noseLight = new THREE.PointLight(0xffd0d8, 40, 30, 1.4); noseLight.position.set(0, 6, 4); nose.add(noseLight);
// guards
const guards = Array.from({ length: 5 }, (_, i) => { const c = makeChar({ skin: 0xfff3e0, shirt: 0xffffff, ink: '#d9687a', label: '+', pants: 0xeeeeee, face: 'determined', scale: 0.42 }); const br2 = new THREE.Group(); c.ra.add(br2); br2.position.set(0, -2.3, 0.4); cyl(0.07, 0.07, 2.6, M(0x8b5a2b), 0, 0, 0, br2); box(0.9, 0.35, 0.3, M(0xf1c40f), 0, -1.3, 0, br2); c.broom = br2; return c; });
// dust & germs
const dustM = M(0x8a6a3a, 0.9), germM = M(0x47c45a, 0.5, { emissive: 0x1a5a20, emissiveIntensity: 0.4 });
const dust = Array.from({ length: 22 }, (_, i) => { const g = new THREE.Group(); nose.add(g); if (i % 3 === 0) { sph(0.22, germM, 0, 0, 0, g); for (let k = 0; k < 6; k++) { const s = cyl(0.025, 0.025, 0.25, germM, 0, 0, 0, g, 6); s.rotation.set(k, k * 2, 0); } } else sph(0.12 + (i % 4) * 0.03, dustM, 0, 0, 0, g); return g; });
// cilia
const NCIL = 300, cilia = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.04, 0.07, 1.1, 6).translate(0, 0.55, 0), M(0xf2a0b0, 0.5), NCIL); nose.add(cilia);
const cil = []; { const r = rng(8); for (let i = 0; i < NCIL; i++) { const z = -14 - (i / NCIL) * 46; const a = Math.PI + (r() - 0.5) * 1.6; cil.push([Math.sin(a) * 3.9, 4 + Math.cos(a) * 3.9, z, a, r() * 6]); } }
const cTmp = new THREE.Object3D();
function updCilia(t, health) { for (let i = 0; i < NCIL; i++) { const [x, y, z, a, p] = cil[i]; cTmp.position.set(x, y, z); const wave = Math.sin(t * 6 - z * 0.6 + p * 0.2) * 0.6 * health; const droop = (1 - health) * 1.2; cTmp.rotation.set(wave + droop, 0, a + Math.PI); cTmp.scale.set(1, lerp(0.35, 1, health), 1); cTmp.updateMatrix(); cilia.setMatrixAt(i, cTmp.matrix); } cilia.instanceMatrix.needsUpdate = true; }
// mucus blobs
const mucusM = M(0xb6c94a, 0.2, { transparent: true, opacity: 0.9 }); const mucus = Array.from({ length: 16 }, (_, i) => { const m = sph(0.4, mucusM, 0, 0, 0, nose); m.scale.y = 0.6; return m; });
const noseSmoke = smokeSys(40, 0x8a8a8a);

// ---------- ALVEOLI ----------
const AX = 600; const alv = new THREE.Group(); alv.position.set(AX, 0, 0); scene.add(alv);
const alvM = new THREE.MeshPhysicalMaterial({ color: 0xff9fb0, roughness: 0.35, transmission: 0.0, transparent: true, opacity: 0.85, clearcoat: 0.5 });
const bronch = cyl(0.6, 0.7, 6, M(0xe98a9c, 0.4), 0, 9, 0, alv);
const sacs = []; { const r = rng(12); for (let i = 0; i < 26; i++) { const th = r() * 6.28, ph = 0.3 + r() * 2.2, rad = 2.4 + r() * 0.6; const x = Math.cos(th) * Math.sin(ph) * rad, y = 4 + Math.cos(ph) * rad, z = Math.sin(th) * Math.sin(ph) * rad; const s = sph(0.95 + r() * 0.35, alvM.clone(), x, y, z, alv); s.base = s.scale.x; s.pos0 = [x, y, z]; sacs.push(s); } }
const core = sph(1.6, M(0xe98a9c, 0.4), 0, 5.2, 0, alv);
const capM = M(0xc0392b, 0.4), capBlue = M(0x5b6fd6, 0.4);
const capCurve = new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => { const a = i / 39 * Math.PI * 4; return new THREE.Vector3(Math.cos(a) * 3.6, 1.2 + i / 39 * 6.4, Math.sin(a) * 3.6); }));
const capT = new THREE.Mesh(new THREE.TubeGeometry(capCurve, 200, 0.28, 12), capM); alv.add(capT);
const o2 = Array.from({ length: 26 }, () => sph(0.16, new THREE.MeshStandardMaterial({ color: 0x3fa9ff, emissive: 0x1a5fb0, emissiveIntensity: 0.6 }), 0, 0, 0, alv));
const co2 = Array.from({ length: 26 }, () => sph(0.16, new THREE.MeshStandardMaterial({ color: 0x9a9a9a, emissive: 0x333333, emissiveIntensity: 0.3 }), 0, 0, 0, alv));
const popFx = smokeSys(30, 0xffc0cc);
const alvLight = new THREE.PointLight(0xffd8e0, 50, 30, 1.3); alvLight.position.set(4, 10, 8); alv.add(alvLight);

// ---------- DOORS ----------
const DX = 900; const doors = new THREE.Group(); doors.position.set(DX, 0, 0); scene.add(doors);
box(30, 0.2, 14, M(0x2a2630, 0.8), 0, 0, 0, doors); box(30, 9, 0.4, M(0x3a3442, 0.9), 0, 4.5, -3, doors);
const doorObjs = []; const DOORX = [-6, 0, 6];
const dlabels = ['COPD', 'סרטן הריאה', 'שחפת'];
for (let i = 0; i < 3; i++) { const hinge = new THREE.Group(); hinge.position.set(DOORX[i] - 1.4, 0, -2.75); doors.add(hinge); const dm = M([0x7a3a2a, 0x5a2a6a, 0x2a4a5a][i], 0.6); const dd = box(2.8, 5.2, 0.25, dm, 1.4, 2.6, 0, hinge); box(0.2, 0.2, 0.3, M(0xd8b04a, 0.3, { metalness: 0.7 }), 2.5, 2.6, 0.2, hinge);
  const lt = ctex(512, 160, g => { g.fillStyle = '#111'; g.fillRect(0, 0, 512, 160); g.strokeStyle = '#ffd400'; g.lineWidth = 8; g.strokeRect(6, 6, 500, 148); g.fillStyle = '#ffd400'; g.font = '900 72px R'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText(dlabels[i], 256, 84); });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.8), new THREE.MeshBasicMaterial({ map: lt })); pl.position.set(DOORX[i], 5.9, -2.75); doors.add(pl);
  const glow = new THREE.PointLight([0xff7a3a, 0xc86bff, 0x4adcff][i], 0, 10, 1.5); glow.position.set(DOORX[i], 2.5, -4.5); doors.add(glow);
  // frame hole: carve by covering wall portion -> back room
  const roomB = new THREE.Group(); roomB.position.set(DOORX[i], 0, -9); doors.add(roomB); box(5.6, 8, 0.2, M(0x1a1420), 0, 4, -3, roomB);
  doorObjs.push({ hinge, glow, roomB }); }
// wall holes: rebuild wall as segments
doors.children[1].visible = false; for (const [x0, x1] of [[-15, -7.4], [-4.6, -1.4], [1.4, 4.6], [7.4, 15]]) box(x1 - x0, 9, 0.4, M(0x3a3442, 0.9), (x0 + x1) / 2, 4.5, -3, doors); for (const x of DOORX) box(2.8, 3.8, 0.4, M(0x3a3442, 0.9), x, 7.1, -3, doors);
// door 1: COPD narrow airway tube
const copd = new THREE.Group(); doorObjs[0].roomB.add(copd); copd.position.set(0, 2.6, 0);
const tubeOuter = cyl(1.3, 1.3, 5, M(0xd9687a, 0.4, { transparent: true, opacity: 0.45 }), 0, 0, 0, copd); tubeOuter.material.side = THREE.DoubleSide;
const swell = cyl(1.0, 1.0, 4.9, M(0xff4d4d, 0.3, { emissive: 0x801010, emissiveIntensity: 0.4, side: THREE.DoubleSide, transparent: true, opacity: 0.7 }), 0, 0, 0, copd, 32);
const copdAir = Array.from({ length: 14 }, () => sph(0.12, new THREE.MeshBasicMaterial({ color: 0xbfe6ff }), 0, 0, 0, copd));
// door 2: cancer cells
const cancer = new THREE.Group(); doorObjs[1].roomB.add(cancer); cancer.position.set(0, 2.4, 0);
const cellM = M(0x9b59b6, 0.35, { emissive: 0x3a1050, emissiveIntensity: 0.4 }); const cells = Array.from({ length: 32 }, (_, i) => { const c = sph(0.38, cellM, 0, 0, 0, cancer); const n = sph(0.15, M(0x2c0a3a), 0.1, 0.05, 0.25, c); return c; });
// door 3: TB bacteria
const tb = new THREE.Group(); doorObjs[2].roomB.add(tb); tb.position.set(0, 2.4, 0);
const bacM = M(0xd35400, 0.4, { emissive: 0x5a2000, emissiveIntensity: 0.3 }); const bacs = Array.from({ length: 16 }, (_, i) => { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.6, 6, 12), bacM); tb.add(b); return b; });
const shield = new THREE.Mesh(new THREE.SphereGeometry(1.9, 32, 20), new THREE.MeshBasicMaterial({ color: 0x4adcff, transparent: true, opacity: 0.25, wireframe: true })); tb.add(shield);

// ---------- camera / post ----------
const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 400);
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H); composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 5, aperture: 0.004, maxblur: 0.008 }); composer.addPass(bokeh); composer.addPass(new OutputPass());
let FOCUS = 5;
const cam = (p, l) => { camera.position.set(...p); camera.lookAt(...l); FOCUS = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
const camL = (p0, p1, l0, l1, k) => cam(L3(p0, p1, sm(k)), L3(l0, l1, sm(k)));

// ---------- 2D overlay helpers ----------
const out = document.getElementById('out'), ctx = out.getContext('2d');
function txt(s, x, y, size, fill = '#fff', stroke = '#000', lw = 0.16, scale = 1, rot = 0, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale); ctx.font = `900 ${size}px R, "Noto Color Emoji"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl'; ctx.lineJoin = 'round';
  if (stroke) { ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowOffsetY = size * 0.05; ctx.shadowBlur = 10; ctx.lineWidth = size * lw; ctx.strokeStyle = stroke; ctx.strokeText(s, 0, 0); ctx.shadowColor = 'transparent'; }
  ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
function chip(s, y, t0, t, bg = '#ffd400', fg = '#111', size = 58, dur = 99) {
  const k = eo(seg(t, t0, t0 + 0.35)), ko = 1 - seg(t, t0 + dur - 0.3, t0 + dur); const a = Math.min(k, ko); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = `900 ${size}px R, "Noto Color Emoji"`; ctx.direction = 'rtl'; const w = ctx.measureText(s).width + size * 1.1, h = size * 1.6;
  ctx.translate(W / 2, y); ctx.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, size * 0.06); ctx.restore();
}
function cap(s, x, y, size, fill, scale) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.font = `900 ${size}px R`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl'; ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillText(s, 0, size * 0.07); ctx.lineWidth = size * 0.24; ctx.strokeStyle = '#000'; ctx.strokeText(s, 0, 0); ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
let GREY = 0, CHIPS = [];
// ======================= SHOTS =======================
const s0 = S[0], s1 = S[1], s2 = S[2], s3 = S[3], s4 = S[4], s5 = S[5], s6 = S[6], s7 = S[7];
const T = {
  driver: at(0, 'הנהג'), grocer: at(0, 'המוכר'), coach: at(0, 'אפילו'), ask: at(0, 'כשאני'), today: at(0, 'אז'),
  tabac: at(1, 'כולם'), only1: at(1, 'אבל'), meet: at(1, 'תכירו'), nico: at(1, 'ניקוטין'), tar: at(1, 'זפת'), co: at(1, 'ופחמן'),
  danny: at(2, 'זה'), mucosa: at(2, 'בכניסה'), smoke2: at(2, 'אבל'), mouth: at(2, 'וכשדני'), cilia: at(2, 'בהמשך'), ciliaKill: at(2, 'העשן', 2), cough: at(2, 'הליחה'),
  alvIn: at(3, 'עמוק'), exch: at(3, 'כאן'), destroy: at(3, 'אבל'), emph: at(3, 'לזה'), stairs: at(3, 'דני'),
  doorsIn: at(4, 'כולם'), d1: at(4, 'דלת'), d2: at(4, 'דלת', 1), d3: at(4, 'דלת', 2), tbBut: at(4, 'אבל', 1),
  passive: at(5, 'זה'), cars: at(5, 'יחד'),
  why: at(6, 'אתם'), once: at(6, 'כי'),
  quit: at(7, 'אז'), what: at(7, 'מה'), t1: at(7, 'לא', 1), t2: at(7, 'לבקש'), t3: at(7, 'לעשות', 1), t4: at(7, 'להתרחק'), t5: at(7, 'לאוורר'), t6: at(7, 'ואם'), last: at(7, 'כולם'),
};
console.log(JSON.stringify(T));
function cityCrowd(t, { smoke = true, face, list = extras } = {}) {
  const spots = [[-6, -3.2, 0.3], [-3.5, -1.8, 0.1], [5.5, -2.5, -0.3], [8.5, -1.4, -0.5], [-10.5, -1.5, 0.5], [11.5, -3.1, -0.2], [-13, -3, 0.4], [14, -1.6, -0.4]];
  list.forEach((c, i) => { const [x, z, r] = spots[i]; put(c, x, z, r, { face: face || (i % 2 ? 'smug' : 'neutral') }); if (smoke) doSmoke(c, t, i); });
}
function doSmoke(c, t, i) { c.cig.visible = true; smokePose(c, t, i); c.cig.tip.getWorldPosition(tmpV); emit(c.puff, [tmpV.x, tmpV.y, tmpV.z], t + i, { rise: 1.4, spread: 0.4, size: 0.35, op: 0.55, speed: 0.4 }); }
function cars(t, on = true) { [car, car2, car3].forEach((c, i) => { c.visible = on; const x = ((t * (4 + i) + i * 30) % 90) - 45; c.position.set(i % 2 ? -x : x, 0, i % 2 ? 1.8 : 4.4); c.rotation.y = i % 2 ? Math.PI : 0; }); }
function factorySmoke(t, op = 0.6) { factSmoke.forEach((a, i) => emit(a, [-26 + (i - 1) * 3, 12, -18], t + i, { rise: 7, spread: 2.5, size: 2.2, op, speed: 0.12 })); }
const SH = [
  // 0: grey city intro
  [s0, (u, t) => { city(0); cityCrowd(t); [danny, coach, grocer, driver].forEach(c => c.root.visible = false); put(hero, 0, 0, 0, { face: 'neutral' }); cars(t); factorySmoke(t);
    put(danny, -1.8, -1.0, 0.3); doSmoke(danny, t, 9); camL([0, 9, 22], [0, 2.4, 7], [0, 3, -4], [0, 1.6, 0], seg(u, 0, 5)); }],
  [s0 + 5.2, (u, t) => { city(0); cityCrowd(t); put(hero, 0, 0, 0, { face: 'determined', tilt: -0.05 }); put(danny, -1.8, -1.0, 0.3); doSmoke(danny, t, 9); cars(t); factorySmoke(t); camL([0.8, 1.7, 4.6], [0.4, 1.7, 3.6], [0, 1.9, 0], [0, 2.0, 0], seg(u, 0, 3)); CHIPS = []; }],
  [T.driver, (u, t) => { city(0); cars(t, false); car.visible = true; car.position.set(0, 0, 2.2); car.rotation.y = 0; put(driver, -0.3, 2.2, 0, { y: 0.35, face: 'smug' }); driver.ll.visible = driver.rl.visible = false; doSmoke(driver, t, 1); cityCrowd(t); camL([3.5, 2.2, 7], [2.5, 2.0, 6.2], [0, 1.6, 2.2], [0, 1.7, 2.2], seg(u, 0, 2)); }],
  [T.grocer, (u, t) => { city(0); cars(t); cityCrowd(t); put(grocer, -9, -5.4, 0, { face: 'smug' }); doSmoke(grocer, t, 2); camL([-8.2, 2.2, 0.5], [-8.8, 2.0, -0.4], [-9, 1.7, -5], [-9, 1.8, -5], seg(u, 0, 2)); }],
  [T.coach, (u, t) => { city(0); cars(t); cityCrowd(t); put(coach, 8, -4.8, -0.2, { face: 'smug' }); coach.la.rotation.x = -1.2 + Math.sin(t * 4) * 0.4; doSmoke(coach, t, 3); camL([6.4, 2.0, -0.6], [7.0, 2.0, -1.2], [8, 1.8, -4.8], [8, 1.9, -4.8], seg(u, 0, 2)); }],
  [T.ask, (u, t) => { city(0); cars(t); cityCrowd(t); put(hero, 0, 0, Math.PI, { face: 'neutral', spread: 0.25 }); [driver, grocer, coach, danny].forEach((c, i) => { put(c, -2.4 + i * 1.6, -2.6, 0.1 * (i - 1.5), { face: 'smug' }); doSmoke(c, t, i); }); driver.ll.visible = driver.rl.visible = true;
    camL([2.2, 2.6, 5.6], [1.2, 2.8, 6.4], [-0.2, 1.6, -2.2], [-0.2, 1.7, -2.2], seg(u, 0, 4)); }],
  [T.today, (u, t) => { city(0); cars(t); cityCrowd(t); put(hero, 0, 0, 0, { face: 'determined', point: sm(seg(u, 0.3, 0.8)) }); put(danny, -1.8, -1.0, 0.3); doSmoke(danny, t, 9); camL([0, 1.9, 3.8], [0, 1.8, 2.6], [0, 1.95, 0], [0, 1.95, 0], seg(u, 0, 4)); }],
  // 1: giant cigarette & villains
  [T.tabac, (u, t) => { city(0); cityCrowd(t); giant.visible = true; giant.rotation.y = 0.2; emit(gSmoke, [0 + Math.cos(0.2) * 3.6, 1.2, 1.5 - Math.sin(0.2) * 3.6], t, { rise: 4, spread: 1.4, size: 1.3, op: 0.5, speed: 0.15 }); put(hero, -3.2, -0.8, 0.5, { face: 'neutral' }); camL([0, 6, 31], [0, 5, 27], [0, 1.2, 1.5], [0, 1.4, 1.5], seg(u, 0, 6)); }],
  [T.only1, (u, t) => { city(0); cityCrowd(t); giant.visible = true; giant.rotation.y = 0.2; const k = eo(seg(t, T.only1 + 2.0, T.only1 + 3.2)); gL.position.z = -k * 0.9; gR.position.z = k * 0.9; gL.rotation.x = -k * 0.5; gR.rotation.x = k * 0.5;
    emit(gSmoke, [0, 1.2 + k, 1.5], t, { rise: 5, spread: 2 + k * 2, size: 1.4 + k, op: 0.45 + k * 0.3, speed: 0.15 }); put(hero, -3.2, -0.8, 0.5, { face: k > 0.3 ? 'surprised' : 'neutral' }); camL([0, 5, 27], [0, 4.2, 22], [0, 1.4, 1.5], [0, 2.0, 1.5], seg(u, 0, 4)); }],
  [T.meet, (u, t) => { city(0); giant.visible = true; giant.rotation.y = 0.2; gL.position.z = -0.9; gR.position.z = 0.9; gL.rotation.x = -0.5; gR.rotation.x = 0.5; emit(gSmoke, [0, 2, 1.5], t, { rise: 5, spread: 3.5, size: 2.2, op: 0.5, speed: 0.15 });
    villains.forEach((c, i) => { const k = eo(seg(t, T.meet + i * 0.25, T.meet + 0.9 + i * 0.25)); put(c, (i - 1) * 2.2, 1.6, 0, { y: lerp(-1, 0.9, k), face: 'villain', up: 0.25 + 0.15 * Math.sin(t * 4 + i) }); });
    co.root.position.y += Math.sin(t * 2) * 0.2; co.coAura = true; co.root.getWorldPosition(tmpV); emit(coAura, [tmpV.x, tmpV.y + 1.5, tmpV.z], t, { rise: 1.5, spread: 1, size: 0.8, op: 0.4, speed: 0.3 });
    const focus = t < T.nico ? null : t < T.tar ? 0 : t < T.co ? 1 : 2; const fx = focus === null ? 0 : (focus - 1) * 2.2;
    if (focus === null) camL([0, 3.6, 13.0], [0, 3.4, 12.0], [0, 2.6, 1.5], [0, 2.7, 1.5], seg(u, 0, 2)); else cam([fx + 0.4, 3.3, 8.2], [fx, 3.0, 1.6]); }],
  // 2: nose
  [T.danny, (u, t) => { city(0); cars(t); cityCrowd(t); put(danny, 0, 0, 0, { face: 'happy' }); doSmoke(danny, t, 2); put(hero, 1.8, 0.3, -0.5, { point: 1 }); camL([0.4, 2.2, 4.2], [0.1, 2.25, 2.6], [0, 2.1, 0], [0, 2.3, 0], seg(u, 0, 2)); }],
  [T.mucosa, (u, t) => { inside(0xffd0d8, 0x5a1020, 8, 55); updCilia(t, 1); guards.forEach((c, i) => { const z = -6 - i * 3.2; put(c, NX + (i % 2 ? 1.6 : -1.6), z, 0, { y: 0.6, face: 'determined' }); c.ra.rotation.x = -0.6 + Math.sin(t * 6 + i) * 0.5; });
    dust.forEach((d, i) => { const p = (t * 0.25 + i / dust.length) % 1; const caught = p > 0.55; d.position.set(Math.sin(i * 2.1) * 2.4 * (caught ? 1.4 : 1), 3.2 + Math.cos(i * 1.3) * 1.8 - (caught ? (p - 0.55) * 4 : 0), lerp(-2, -24, Math.min(p, 0.55))); d.visible = true; d.rotation.set(t * 2 + i, t + i, 0); });
    mucus.forEach(m => m.visible = false); camL([NX, 3.0, 4], [NX, 2.6, 0], [NX, 1.6, -8], [NX, 1.6, -12], seg(u, 0, 8)); }],
  [T.smoke2, (u, t) => { inside(0xffd0d8, 0x5a1020, 8, 55); updCilia(t, 1); const k = seg(t, T.smoke2, T.smoke2 + 3);
    guards.forEach((c, i) => { const z = -6 - i * 3.2; const hit = clamp(k * 1.6 - i * 0.12); put(c, NX + (i % 2 ? 1.6 : -1.6), z, 0, { y: 0.6, face: hit > 0.3 ? 'cough' : 'determined' }); if (hit > 0.3) cough(c, t, i); });
    emit(noseSmoke, [NX, 3.4, lerp(2, -16, k)], t, { rise: 1.2, spread: 3.0, size: 1.1, op: 0.45, speed: 0.25 }); dust.forEach(d => d.visible = false);
    if (t < T.mouth) camL([NX, 2.8, 3], [NX, 2.6, 1], [NX, 1.4, -8], [NX, 1.4, -10], seg(u, 0, 6)); else { const m = seg(t, T.mouth, T.mouth + 3); cam([NX + lerp(0, 1.5, m), lerp(2.6, 5, m), lerp(1, 3, m)], [NX, 1.2, -10]); } }],
  [T.cilia, (u, t) => { inside(0xffd0d8, 0x5a1020, 6, 40); const kill = seg(t, T.ciliaKill, T.ciliaKill + 3); updCilia(t, 1 - kill * 0.9); guards.forEach(c => c.root.visible = false); dust.forEach(d => d.visible = false);
    mucus.forEach((m, i) => { m.visible = true; const p = (t * 0.2 + i / mucus.length) % 1; const z = -16 - i * 2.6; m.position.set(Math.sin(i * 2) * 1.5, 0.9 + Math.cos(i) * 0.4, kill > 0.5 ? z : z + p * 6); m.scale.set(1 + kill * 0.8, 0.6 + kill * 0.3, 1 + kill * 0.8); });
    if (kill > 0) emit(noseSmoke, [NX, 2.6, -21], t, { rise: 1.2, spread: 3.0, size: 1.2, op: 0.4 * kill, speed: 0.2 });
    camL([NX + 1.5, 3.6, -10], [NX - 1, 3.0, -14], [NX, 1.0, -22], [NX, 1.0, -24], seg(u, 0, 8)); }],
  [T.cough, (u, t) => { city(0); cars(t); cityCrowd(t); put(danny, 0, 0, 0); cough(danny, t, 0); const ph = Math.sin(t * 9); emit(danny.puff, [0, 2.3, 0.5], t, { rise: 0.6, spread: 0.8, size: 0.4, op: 0.4, speed: 0.6 }); camL([0.6, 2.0, 3.6], [0.4, 2.1, 3.0], [0, 1.9, 0], [0, 2.0, 0], seg(u, 0, 4)); }],
  // 3: alveoli
  [T.alvIn, (u, t) => { inside(0xffe0e8, 0x3a0a18, 10, 60, 1.0); alvShow(t, 1, 0); camL([AX + 2, 14, 12], [AX + 1, 7, 9], [AX, 7, 0], [AX, 5, 0], seg(u, 0, 6)); }],
  [T.exch, (u, t) => { inside(0xffe0e8, 0x3a0a18, 10, 60, 1.0); alvShow(t, 1, 1); const a = u * 0.25; cam([AX + Math.sin(a) * 8.5, 5.5, Math.cos(a) * 8.5], [AX, 4.8, 0]); }],
  [T.destroy, (u, t) => { inside(0xffe0e8, 0x3a0a18, 10, 60, 1.0); const k = seg(t, T.destroy + 0.5, T.emph); alvShow(t, 1 - k * 0.6, 0.6, k); const a = 1.2 + u * 0.15; cam([AX + Math.sin(a) * 7.5, 6, Math.cos(a) * 7.5], [AX, 4.6, 0]); }],
  [T.stairs, (u, t) => { city(0); cars(t); cityCrowd(t); const k = seg(u, 0, 2.2); const step = Math.min(k * 3.5, 3.2); put(danny, 18, -4.5 - step * 0.7, Math.PI, { y: step * 0.4 + 0.1, walk: k < 1 ? 1 : 0, phase: t * 7, face: 'tired' }); if (k >= 1) { danny.g.rotation.x = 0.45; danny.la.rotation.x = -0.9; danny.ra.rotation.x = -0.9; danny.head.rotation.x = 0.25 + Math.sin(t * 3) * 0.05; }
    camL([15.4, 2.6, -0.6], [15.8, 2.8, -1.2], [18, 1.6, -6], [18, 2.2, -6.6], seg(u, 0, 4)); }],
  // 4: doors
  [T.doorsIn, (u, t) => { city(0); cars(t); cityCrowd(t, { face: 'smug' }); extras.forEach(c => { c.ra.rotation.z = 0.5; }); put(hero, 0, 0.6, Math.PI, { face: 'neutral' }); camL([0, 3, 6], [0, 2.6, 4.8], [0, 1.8, -2], [0, 1.9, -2], seg(u, 0, 4)); }],
  [at(4, 'אבל'), (u, t) => { inside(0xb8a8d8, 0x120e18, 10, 50, 0.7); sun.intensity = 0.5; put(hero, DX, 1.5, Math.PI, { face: 'determined' }); doorObjs.forEach(d => { d.hinge.rotation.y = 0; d.glow.intensity = 0; }); camL([DX, 4, 11], [DX, 3.2, 8.5], [DX, 3, -3], [DX, 3, -3], seg(u, 0, 4)); }],
  ...[0, 1, 2].map(i => [[T.d1, T.d2, T.d3][i], (u, t) => { inside(0xb8a8d8, 0x120e18, 10, 50, 0.7); sun.intensity = 0.5; const t0 = [T.d1, T.d2, T.d3][i]; const k = eo(seg(t, t0 + 0.6, t0 + 1.6));
    doorObjs.forEach((d, j) => { d.hinge.rotation.y = j < i ? -1.9 : j === i ? -1.9 * k : 0; d.glow.intensity = j === i ? 6 * k : 0; }); put(hero, DX + DOORX[i] + 1.8, 0.8, Math.PI - 0.3, { face: 'determined', point: 0.8 });
    if (i === 0) { const n = seg(t, t0 + 2.5, t0 + 6); swell.scale.set(lerp(0.35, 0.95, n), 1, lerp(0.35, 0.95, n)); copdAir.forEach((a, j) => { const p = (t * lerp(0.5, 0.12, n) + j / 14) % 1; a.position.set(Math.sin(j * 2) * lerp(0.6, 0.1, n), lerp(-2.4, 2.4, p), Math.cos(j * 3) * lerp(0.6, 0.1, n)); }); }
    if (i === 1) { const n = Math.floor(1 + seg(t, t0 + 2.5, t0 + 9) * 31); cells.forEach((c, j) => { c.visible = j < n; const r = 0.4 + Math.sqrt(j) * 0.38, a = j * 2.4 + t * 0.3; c.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.8 + 0.4, Math.sin(j * 1.3) * 0.5); const s = 1 + Math.sin(t * 5 + j) * 0.08; c.scale.set(s, 1 / s, 1); }); }
    if (i === 2) { bacs.forEach((b, j) => { const a = j / 16 * 6.28 + t * 0.4; const r = 2.6 + Math.sin(t * 2 + j) * 0.3; b.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.7, Math.sin(a * 2) * 0.4); b.rotation.set(t + j, j, a); }); const weak = seg(t, T.tbBut, T.tbBut + 3); shield.material.opacity = 0.25 * (1 - weak * 0.8); shield.scale.setScalar(1 - weak * 0.15); if (weak > 0.2) bacs.slice(0, 6).forEach((b, j) => { b.position.multiplyScalar(lerp(1, 0.35, weak)); }); }
    const dz = k > 0.5 ? seg(t, t0 + 1.4, t0 + 3) : 0; camL([DX + DOORX[i], 3.6, 7], [DX + DOORX[i], 2.8, -2.0], [DX + DOORX[i], 3, -3], [DX + DOORX[i], 2.6, -9], dz); }]),
  // 5: passive smoking
  [s5, (u, t) => { city(0.1); cars(t); factorySmoke(t); put(danny, -16.5, 2.2, -0.6); doSmoke(danny, t, 1); put(girl, -18, -3.2, 0, { y: 0.4, face: 'neutral' }); const k = seg(u, 1.5, 5);
    emit(noseSmoke, [lerp(-16.5, -18, k), lerp(2.6, 3.0, k), lerp(2.4, -1.0, k)], t, { rise: 0.8, spread: 1.2, size: 1.2, op: 0.5, speed: 0.3 }); if (t > T.passive) cough(girl, t, 0);
    camL([-14, 3.6, 9], [-15.5, 3.4, 6.5], [-17.5, 2.6, 0], [-18, 2.8, -1], seg(u, 0, 5)); }],
  [T.cars, (u, t) => { city(0); cars(t); factorySmoke(t, 0.7); [car, car2, car3].forEach((c, i) => { c.getWorldPosition(tmpV); }); cityCrowd(t); camL([-6, 5, 16], [4, 6, 18], [-12, 5, -14], [0, 4, -14], seg(u, 0, 7)); }],
  // 6: twist
  [s6, (u, t) => { city(0); GREY = 0; cityCrowd(t); put(hero, 0, 0, 0, { face: 'neutral' }); camL([0, 1.9, 4.6], [0, 1.9, 3.6], [0, 1.95, 0], [0, 1.95, 0], seg(u, 0, 4)); }],
  [T.once, (u, t) => { city(0); GREY = seg(u, 0.4, 1.2); cityCrowd(t); const k = eo(seg(u, 0.2, 1.2)); put(hero, 0, 0, 0, { face: 'sad', tilt: 0.25 }); hero.ra.rotation.x = lerp(0, -1.3, k); pack.visible = true; hero.root.updateMatrixWorld(true); tmpV.set(0, -2.3, 0.5); hero.ra.localToWorld(tmpV); pack.position.copy(tmpV); pack.position.y -= 0.3; pack.rotation.set(0.3, 0.2, 0); camL([1.2, 2.4, 5.4], [1.0, 2.1, 4.4], [0.3, 1.8, 0.4], [0.5, 1.6, 0.6], seg(u, 0, 3)); }],
  // 7: quitting
  [s7, (u, t) => { const clean = seg(t, s7 + 3, at(7, 'מה')); city(clean); GREY = 0; const throwers = [hero, danny, driver, grocer, coach];
    throwers.forEach((c, i) => { const x = -4 + i * 2, z = 1.2 + (i % 2) * 0.8; put(c, x, z, Math.atan2(2.5 - x, -1.6 - z), { face: i === 0 || t > s7 + 2 + i * 0.6 ? 'happy' : 'neutral' }); const t0 = s7 + 0.4 + i * 0.6, k = seg(t, t0, t0 + 0.9); c.ra.rotation.x = k > 0 && k < 1 ? lerp(-2.6, -0.8, k) : 0; packs[i].visible = k < 1; const from = [x, 1.9, z], to = [2.5, 1.2, -1.6]; const p = k <= 0 ? from : [lerp(from[0], to[0], k), lerp(from[1], to[1], k) + Math.sin(k * Math.PI) * 1.8, lerp(from[2], to[2], k)]; packs[i].position.set(...p); packs[i].rotation.set(k * 8, k * 5, 0); if (c.cig) c.cig.visible = false; });
    cityCrowd(t, { smoke: clean < 0.3 }); camL([0, 4.5, 11], [0, 5.5, 13], [0, 1.6, -0.5], [0, 2.5, -3], seg(u, 0, 8)); }],
  [T.what, (u, t) => { city(1); extras.forEach((c, i) => { if (i < 6) { const x = -5 + i * 2; put(c, x, -2.6 + (i % 2), 0, { face: 'happy', up: 0.5 + 0.4 * Math.sin(t * 6 + i) }); c.cig.visible = false; } });
    put(hero, 0, 0.5, 0, { face: 'happy', up: sm(seg(t, T.t6, T.t6 + 0.5)) * 0, spread: 0.3 }); put(danny, -2, 0.3, 0.2, { face: 'happy' }); danny.cig.visible = false;
    const run = t > T.t3 && t < T.t4; if (run) { put(coach, -6 + ((t - T.t3) * 4) % 12, 2.4, Math.PI / 2, { walk: 1, phase: t * 9, face: 'happy' }); coach.cig.visible = false; }
    if (t > T.t6) { put(driver, 2.2, 0.4, -0.6, { point: 1, face: 'smug' }); driver.cig.visible = true; hero.root.rotation.y = 0.5; hero.la.rotation.set(-1.5, 0, -0.4); hero.faceM.map = faceTex(hero.skin, 'determined'); }
    camL([0, 2.8, 8], [0, 2.4, 6], [0, 1.8, 0], [0, 1.9, 0], seg(u, 0, 12)); if (t > T.t6) cam([1.3, 2.2, 4.2], [1.0, 1.9, 0.4]); }],
  [T.last, (u, t) => { city(1); [hero, danny, driver, grocer, coach, ...extras.slice(0, 5)].forEach((c, i) => { const x = -4.5 + (i % 5) * 2.25, z = i < 5 ? 0.5 : -1.5; put(c, x, z, 0, { face: 'happy', up: 0.15 }); if (c.cig) c.cig.visible = false; }); camL([0, 2.6, 9], [0, 3.6, 12], [0, 1.9, 0], [0, 2.3, 0], seg(u, 0, 6)); }],
];
function alvShow(t, health, flow, dmg = 0) {
  sacs.forEach((s, i) => { const popped = dmg > 0 && i % 3 === 0 && dmg > (i / sacs.length) * 0.9; const br = 1 + Math.sin(t * 2.2) * 0.06; s.visible = !popped; s.scale.setScalar(s.base * br * (popped ? 0 : 1)); s.material.color.setHex(dmg > 0.3 ? 0xc78a96 : 0xff9fb0); });
  if (dmg > 0) emit(popFx, [0 + AX, 5, 0], t, { rise: 2, spread: 4, size: 0.9, op: 0.35 * dmg, speed: 0.4 });
  o2.forEach((o, i) => { const p = (t * 0.35 + i / o2.length) % 1; o.visible = flow > 0 && !(dmg > 0.4 && i % 2); const s = sacs[i % sacs.length].pos0; const c = capCurve.getPoint((i / o2.length + t * 0.05) % 1); o.position.set(lerp(s[0], c.x, p), lerp(s[1], c.y, p), lerp(s[2], c.z, p)); });
  co2.forEach((o, i) => { const p = (t * 0.35 + i / co2.length + 0.5) % 1; o.visible = flow > 0; const s = sacs[(i + 7) % sacs.length].pos0; const c = capCurve.getPoint((i / co2.length + 0.3 + t * 0.05) % 1); o.position.set(lerp(c.x, s[0], p), lerp(c.y, s[1], p) + p * p * 2, lerp(c.z, s[2], p)); });
}
// concept chips (text, section-relative trigger, duration)
const CH = [
  ['7,000+ כימיקלים ☠️', at(1, '7'), 4, '#ff4d4d', '#fff'],
  ['ניקוטין = ממכר', T.nico, T.tar - T.nico, '#c084fc', '#111'], ['זפת = דביק ומסרטן', T.tar, T.co - T.tar, '#8b5a2b', '#fff'], ['פחמן חד-חמצני = גז רעיל', T.co, s2 - T.co - 0.6, '#9aa3ad', '#111'],
  ['רירית האף: מחממת · מלחלחת · לוכדת', T.mucosa + 1, T.smoke2 - T.mucosa - 1, '#ffd400', '#111'], ['ריסים = מנקים ליחה', T.cilia + 1, T.cough - T.cilia - 1, '#ffd400', '#111'],
  ['נאדיות = שקיקי אוויר', at(3, 'נאדיות'), T.exch - at(3, 'נאדיות'), '#ff9fb0', '#111'], ['🔵 O₂ נכנס לדם  ⚪ CO₂ יוצא', T.exch + 1.5, T.destroy - T.exch - 1.5, '#3fa9ff', '#fff'], ['אמפיזמה = נזק לא הפיך', T.emph, T.stairs - T.emph, '#ff4d4d', '#fff'],
  ['COPD: דרכי נשימה צרות', T.d1 + 1.5, T.d2 - T.d1 - 1.5, '#ff7a3a', '#111'], ['סרטן: תאים מתחלקים בלי שליטה', T.d2 + 3, T.d3 - T.d2 - 3, '#c86bff', '#111'], ['שחפת: חיידק + ריאות חלשות', T.d3 + 2, s5 - T.d3 - 2.5, '#4adcff', '#111'],
  ['עישון כפוי', T.passive, T.cars - T.passive, '#ff4d4d', '#fff'],
];
const TIPS = [['🚫 לא להתחיל', T.t1], ['👨‍⚕️ לבקש עזרה', T.t2], ['⚽ לעשות ספורט', T.t3], ['🌬️ להתרחק מעשן', T.t4], ['🏠 לאוורר את הבית', T.t5], ['✋ להגיד לא', T.t6]];
window.DUR = TL.total + 1.5;
window.renderAt = function (t) {
  for (const c of chars) { c.root.visible = false; c.ll.visible = c.rl.visible = true; if (c.cig) c.cig.visible = false; c.g.rotation.x = 0; }
  hideSmoke(); giant.visible = false; gL.position.set(0, 0, 0); gR.position.set(0, 0, 0); gL.rotation.set(0, 0, 0); gR.rotation.set(0, 0, 0); pack.visible = false; packs.forEach(p => p.visible = false);
  [car, car2, car3].forEach(c => c.visible = false); dust.forEach(d => d.visible = false); mucus.forEach(m => m.visible = false); GREY = 0;
  city0.visible = true;
  let si = 0; for (let i = 0; i < SH.length; i++) if (t >= SH[i][0]) si = i;
  SH[si][1](t - SH[si][0], t);
  const B = camera.position.x; city0.visible = B < 150;
  bokeh.uniforms.focus.value = FOCUS; bokeh.uniforms.aperture.value = FOCUS < 8 ? 0.003 : 0.001; composer.render();
  ctx.filter = GREY > 0 ? `grayscale(${GREY}) sepia(${GREY * 0.35}) contrast(1.05)` : 'none'; ctx.drawImage(renderer.domElement, 0, 0); ctx.filter = 'none';
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${0.35 + GREY * 0.3})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  // title card
  if (t < 4.5) { const k = eo(seg(t, 0.2, 0.8)) * (1 - seg(t, 3.8, 4.5)); txt('כולם בעיר הזאת', W / 2, 330, 96, '#fff', '#000', 0.16, 0.9 + 0.1 * k, 0, k); txt('מעשנים 🚬', W / 2, 450, 110, '#ffd400', '#000', 0.16, 0.9 + 0.1 * k, 0, k); }
  for (const [s, t0, d, bg, fg] of CH) chip(s, 300, t0, t, bg, fg, 56, d);
  if (t >= T.what && t < T.last) { const k0 = eo(seg(t, T.what, T.what + 0.4)); txt('מה אפשר לעשות?', W / 2, 250, 84, '#fff', '#000', 0.16, 0.85 + 0.15 * k0, 0, k0); TIPS.forEach(([s, t0], i) => { if (t >= t0) chip(s, 380 + i * 112, t0, t, i === 5 ? '#ff4d4d' : '#4ade80', i === 5 ? '#fff' : '#111', 48); }); }
  if (t >= T.last) { const k = eo(seg(t, T.last + 1, T.last + 1.6)); txt('עכשיו כולם יודעים', W / 2, 320, 90, '#fff', '#000', 0.16, 0.9 + 0.1 * k, 0, k); txt('מה זה גורם ✅', W / 2, 440, 96, '#4ade80', '#000', 0.16, 0.9 + 0.1 * k, 0, k); }
  // captions
  let cw = null; for (const w of WORDS) if (t >= w[0] && t < w[1] + 0.12) cw = w;
  if (cw) { const p = eo(seg(t, cw[0], cw[0] + 0.1)); const s = cw[2].replace(/[,.?:!…"]/g, ''); const hot = /^(7,000\+|COPD|DNA|ניקוטין|זפת|אמפיזמה|נאדיות|שחפת|לא)$/.test(s); cap(s, W / 2, 1520, hot ? 132 : 112, hot ? '#ffd400' : '#fff', 0.9 + 0.1 * p); }
  return out.toDataURL('image/jpeg', 0.92);
};
window.ready = true;
window.__dbg = function () { const rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(0, -0.15), camera); const hits = rc.intersectObjects(scene.children, true).filter(h => h.object.visible); return JSON.stringify({ cam: camera.position.toArray(), hits: hits.slice(0, 3).map(h => { let o = h.object, path = []; while (o) { path.push(o.type + (o === giant ? '[GIANT]' : '') + (o === city0 ? '[CITY]' : '')); o = o.parent; } return { d: h.distance.toFixed(2), p: h.point.toArray().map(v => v.toFixed(1)), geo: h.object.geometry.type, params: h.object.geometry.parameters, path }; }) }); };
