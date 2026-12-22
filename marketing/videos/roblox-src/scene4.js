import * as THREE from 'three';
import { RoundedBoxGeometry } from './node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from './node_modules/three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from './node_modules/three/examples/jsm/postprocessing/RenderPass.js';
import { BokehPass } from './node_modules/three/examples/jsm/postprocessing/BokehPass.js';
import { OutputPass } from './node_modules/three/examples/jsm/postprocessing/OutputPass.js';
await document.fonts.load('900 100px R', 'אב10'); await document.fonts.load('900 100px R', 'PRIME NOAM');
const WORDS = await (await fetch('v3/words.json')).json();
const TL = await (await fetch('v3/timeline.json')).json(); const S = TL.S;

const W = 1080, H = 1920, X0 = 100;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const sm = x => x * x * (3 - 2 * x);
const eo = x => 1 - Math.pow(1 - x, 3);
const lerp = (a, b, k) => a + (b - a) * k;
const L3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const PHOTO = {}; { const ld = new THREE.TextureLoader(); for (const k of ['psg', 'juve', 'brazil', 'united', 'arsenal', 'newc']) { const t = await ld.loadAsync(`kits/${k}_c.jpg`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; PHOTO[k] = t; } }
function rbox(w, h, d, mat, x = 0, y = 0, z = 0, parent = scene, r = 0.12) { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
function ctex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const grad = (stops) => ctex(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const skyDay = grad([[0, '#7fa9df'], [0.5, '#f4cf9c'], [1, '#ffe6bd']]);
const skyNight = ctex(512, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#050a1e'); gr.addColorStop(0.6, '#13214a'); gr.addColorStop(1, '#2a3566'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rng(9); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; g.fillRect(r() * w, r() * h * 0.6, r() < 0.1 ? 3 : 1.6, r() < 0.1 ? 3 : 1.6); } g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(380, 150, 34, 0, 7); g.fill(); });

const hemi = new THREE.HemisphereLight(0xfff0d8, 0x4d6e3f, 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffd29a, 2.7); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; scene.add(sun); scene.add(sun.target);
const rim = new THREE.DirectionalLight(0xbfd8ff, 1.2); rim.position.set(10, 8, -14); scene.add(rim);
const porch = new THREE.PointLight(0xffa04a, 0, 16, 1.6); porch.position.set(-4.3, 2.7, -11.2); scene.add(porch);
const glass = new THREE.MeshStandardMaterial({ color: 0xbfd9ee, roughness: 0.2, metalness: 0.1, emissive: 0xffc46b, emissiveIntensity: 0 });
const fogDay = new THREE.Fog(0xf2d6aa, 35, 95), fogNight = new THREE.Fog(0x101a3a, 18, 75);
function setEnv(night, cx = 0) {
  scene.background = night ? skyNight : skyDay; scene.fog = night ? fogNight : fogDay;
  hemi.color.setHex(night ? 0x6a7fc0 : 0xfff0d8); hemi.groundColor.setHex(night ? 0x1a2030 : 0x4d6e3f); hemi.intensity = night ? 0.85 : 1.15;
  sun.color.setHex(night ? 0x9fb4ff : 0xffd29a); sun.intensity = night ? 1.1 : 2.7;
  sun.position.set(cx - 14, 16, 14); sun.target.position.set(cx, 0, 0);
  porch.intensity = night ? 60 : 0; glass.emissiveIntensity = night ? 0.9 : 0;
}

const M = (c, r = 0.85, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });
function box(w, h, d, mat, x = 0, y = 0, z = 0, parent = scene) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
function sph(r, mat, x, y, z, parent = scene) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }

// ---------- street ----------
const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 300), M(0x4e9a37)); ground.rotation.x = -Math.PI / 2; ground.position.x = 50; ground.receiveShadow = true; scene.add(ground);
box(130, 0.1, 10, M(0x34466a, 0.6), 0, 0.05, 3); box(130, 0.22, 0.4, M(0xe9e4d8), 0, 0.11, -1.8); box(130, 0.18, 2.6, M(0xd8d2c4), 0, 0.09, -3.3);
for (let x = -64; x < 64; x += 6) box(3, 0.12, 0.25, M(0xf3e7b0), x, 0.11, 6.5);
function house(x, z, wall, roof, shutter, door) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(9, 6.4, 7, M(wall), 0, 3.2, 0, g);
  const sh = new THREE.Shape(); sh.moveTo(-5.2, 0); sh.lineTo(5.2, 0); sh.lineTo(0, 3.4); sh.lineTo(-5.2, 0);
  const r = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 8, bevelEnabled: false }), M(roof, 0.7)); r.position.set(0, 6.4, -4); r.castShadow = r.receiveShadow = true; g.add(r);
  const white = M(0xf7f3ea);
  for (const wx of [-2.7, 2.7]) for (const wy of [2.2, 5.0]) {
    if (wx > 0 && wy < 3) continue;
    box(1.9, 1.7, 0.2, white, wx, wy, 3.55, g); box(1.6, 1.4, 0.22, glass, wx, wy, 3.56, g);
    box(0.08, 1.4, 0.26, white, wx, wy, 3.57, g); box(1.6, 0.08, 0.26, white, wx, wy, 3.57, g);
    box(0.45, 1.8, 0.15, M(shutter), wx - 1.25, wy, 3.58, g); box(0.45, 1.8, 0.15, M(shutter), wx + 1.25, wy, 3.58, g);
    if (wy < 3) { box(2.0, 0.35, 0.5, M(0x7a4a2c), wx, wy - 1.05, 3.8, g); const cs = [0xe86a8a, 0x8a5be0, 0x5bbf4a, 0xf2d24a]; for (let i = 0; i < 7; i++) sph(0.15, M(cs[i % 4]), wx - 0.85 + i * 0.28, wy - 0.78, 3.8, g); }
  }
  box(1.6, 2.8, 0.2, M(door), 2.7, 1.4, 3.55, g); box(0.15, 0.15, 0.2, M(0xd8b04a, 0.3, { metalness: 0.6 }), 3.2, 1.4, 3.7, g);
  box(3.2, 0.2, 1.8, white, 2.7, 3.1, 4.3, g); box(0.25, 3.0, 0.25, white, 1.3, 1.5, 5.0, g); box(0.25, 3.0, 0.25, white, 4.1, 1.5, 5.0, g);
  box(0.3, 0.3, 0.3, new THREE.MeshBasicMaterial({ color: 0xffe2a8 }), 2.7, 2.85, 4.3, g);
  box(1.2, 4, 1.2, M(0xa8553a), -3.2, 7.5, -1, g);
}
house(-19, -16, 0xd4cbb8, 0x8c4a2f, 0xc8402a, 0x2f6e5a); house(-7, -16, 0x3b3a42, 0x6f3524, 0xd2452c, 0x2a7a8a);
house(5, -16, 0xc9a98a, 0x4b4f5a, 0x2f5f9a, 0x8a2b2b); house(17, -16, 0xe8e2d4, 0x6a3a2a, 0x3d8a4a, 0x334a7a);
house(29, -16, 0x9db0c4, 0x4b3a30, 0xf0f0f0, 0x6a2a2a); house(-31, -16, 0xc78f6a, 0x4b4f5a, 0xf0f0f0, 0x2a4a6a);
const leaf = M(0x5fb43a, 0.95), leaf2 = M(0x4c9e2e, 0.95), trunk = M(0x6b4a33);
function blobTree(x, z, s = 1) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.35 * s, 0.45 * s, 4 * s), trunk); c.position.set(x, 2 * s, z); c.castShadow = true; scene.add(c); [[0, 5.2, 0, 2.3], [1.4, 4.6, 0.4, 1.8], [-1.3, 4.7, 0.2, 1.8], [0.3, 6.3, -0.3, 1.7], [0, 4.4, 1.2, 1.6]].forEach(([a, b, d, r], i) => sph(r * s, i % 2 ? leaf2 : leaf, x + a * s, b * s, z + d * s)); }
function pine(x, z, s = 1) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * s, 0.3 * s, 2 * s), trunk); c.position.set(x, s, z); c.castShadow = true; scene.add(c); for (let i = 0; i < 3; i++) { const k = new THREE.Mesh(new THREE.ConeGeometry((2.4 - i * 0.6) * s, 3 * s, 8), M(0x2f5a34, 0.95)); k.position.set(x, (2.6 + i * 1.6) * s, z); k.castShadow = true; scene.add(k); } }
blobTree(9.5, -8.5); blobTree(-12.5, -9, 0.9); blobTree(22, -9.5, 1.1); blobTree(-25, -9); pine(-1.5, -10, 1.1); pine(12, -11, 0.9); pine(-17, -11);
for (const [x, z, r] of [[-9, -6.4, 0.9], [-8, -6.6, 0.7], [6, -6.5, 0.9], [7.2, -6.3, 0.7], [15, -6.5, 0.8], [-20, -6.5, 0.9]]) sph(r, leaf2, x, r * 0.6, z);
blobTree(-14, 13, 1.1); blobTree(24, 13); pine(-26, 12);

// ---------- goals ----------
const netT = ctex(256, 256, (g) => { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; for (let i = 0; i <= 256; i += 21.3) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } });
netT.wrapS = netT.wrapT = THREE.RepeatWrapping;
function goal(x, z, rot, w, h, d) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g);
  const pm = M(0xffffff, 0.4); const post = (px, pz, ph) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, ph, 12), pm); c.position.set(px, ph / 2, pz); c.castShadow = true; g.add(c); };
  post(0, -w / 2, h); post(0, w / 2, h); const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, w, 12), pm); bar.rotation.x = Math.PI / 2; bar.position.set(0, h, 0); g.add(bar);
  const nm = (rw, rh) => { const t = netT.clone(); t.needsUpdate = true; t.repeat.set(rw, rh); return new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: 0.85 }); };
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 12, 6), nm(w, h)); back.rotation.y = Math.PI / 2; back.position.set(d, h / 2, 0); g.add(back);
  for (const s of [-1, 1]) { const sd = new THREE.Mesh(new THREE.PlaneGeometry(d, h), nm(d, h)); sd.position.set(d / 2, h / 2, s * w / 2); g.add(sd); }
  const top = new THREE.Mesh(new THREE.PlaneGeometry(d, w), nm(d, w)); top.rotation.x = Math.PI / 2; top.position.set(d / 2, h, 0); g.add(top);
  return { g, back, d };
}
const streetGoal = goal(14.6, 3, 0, 4, 2.2, 1.4);

// ---------- pitch ----------
for (let i = 0; i < 10; i++) box(4, 0.04, 28, M(i % 2 ? 0x4fa33a : 0x5bb545, 0.95), X0 - 18 + i * 4, 0.02, 0);
const lineM = M(0xf4f4f4, 0.6); const ln = (w, d, x, z) => box(w, 0.03, d, lineM, x, 0.05, z);
ln(40.2, 0.15, X0, -13); ln(40.2, 0.15, X0, 13); ln(0.15, 26, X0 - 20, 0); ln(0.15, 26, X0 + 20, 0); ln(0.15, 26, X0, 0);
for (const s of [-1, 1]) { ln(0.15, 12, X0 + s * 14, 0); ln(6, 0.15, X0 + s * 17, -6); ln(6, 0.15, X0 + s * 17, 6); }
const ring = new THREE.Mesh(new THREE.RingGeometry(3.3, 3.45, 64), lineM); ring.rotation.x = -Math.PI / 2; ring.position.set(X0, 0.06, 0); scene.add(ring);
const goalR = goal(X0 + 20, 0, 0, 6, 2.4, 1.8); const goalL = goal(X0 - 20, 0, Math.PI, 6, 2.4, 1.8); goalR.g.visible = goalL.g.visible = false;
for (let i = 0; i < 5; i++) box(44, (i + 1) * 0.6, 1.2, M(i % 2 ? 0x8b93a6 : 0x9aa2b5), X0, (i + 1) * 0.3, -15.5 - i * 1.2);
box(44, 0.8, 0.3, M(0x1b2a4a), X0, 0.4, -14.6);
const NCR = 5 * 40, crowdB = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, 0.7, 0.35), M(0xffffff), NCR), crowdH = new THREE.InstancedMesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), M(0xf2c84b, 0.7), NCR);
scene.add(crowdB, crowdH); const crR = rng(11), crowd = [];
const crC = [0xd7263d, 0x7cc0f2, 0xffffff, 0xffd400, 0x1b2a4a, 0x2a9d8f].map(c => new THREE.Color(c));
for (let i = 0; i < NCR; i++) { const tier = i % 5, k = Math.floor(i / 5); crowd.push([X0 - 20.5 + k * 1.05 + crR() * 0.2, (tier + 1) * 0.6, -15.5 - tier * 1.2, crR() * 6]); crowdB.setColorAt(i, crC[Math.floor(crR() * 6)]); }
const tmpO = new THREE.Object3D();
function updCrowd(t, hype) { for (let i = 0; i < NCR; i++) { const [x, y, z, p] = crowd[i]; const b = hype * Math.abs(Math.sin(t * 9 + p)) * 0.35 + Math.sin(t * 2 + p) * 0.03; tmpO.position.set(x, y + 0.35 + b, z); tmpO.rotation.set(0, 0, 0); tmpO.updateMatrix(); crowdB.setMatrixAt(i, tmpO.matrix); tmpO.position.y += 0.55; tmpO.updateMatrix(); crowdH.setMatrixAt(i, tmpO.matrix); } crowdB.instanceMatrix.needsUpdate = crowdH.instanceMatrix.needsUpdate = true; }
updCrowd(0, 0);

// ---------- characters ----------
const faceCache = {};
function faceTex(skin, expr) {
  const key = skin + expr; if (faceCache[key]) return faceCache[key];
  const wide = faceTexWide(skin, expr); const t2 = ctex(512, 512, (g) => { g.fillStyle = '#' + skin.toString(16).padStart(6, '0'); g.fillRect(0, 0, 512, 512); g.drawImage(wide.image, 302, 0, 420, 326, 0, 70, 512, 397); if (expr !== 'mystery' && expr !== 'happy' && expr !== 'laugh') { g.fillStyle = 'rgba(240,110,110,.32)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * 150, 310, 40, 22, 0, 0, 7); g.fill(); } } }); faceCache[key] = t2; return t2;
}
const faceCacheW = {};
function faceTexWide(skin, expr) {
  const key = skin + expr; if (faceCacheW[key]) return faceCacheW[key];
  const t = ctex(1024, 326, (g, w, h) => {
    g.fillStyle = '#' + skin.toString(16).padStart(6, '0'); g.fillRect(0, 0, w, h);
    const cx = 512, ey = 140; g.fillStyle = '#1a1a1a'; g.strokeStyle = '#1a1a1a'; g.lineCap = 'round';
    if (expr === 'mystery') { g.shadowColor = '#b9a6ff'; g.shadowBlur = 30; g.fillStyle = '#efe9ff'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 60, ey, 30, 13, s * 0.25, 0, 7); g.fill(); } return; }
    const eye = (x, rx, ry) => { g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + rx * 0.3, ey - ry * 0.35, rx * 0.35, 0, 7); g.fill(); g.fillStyle = '#1a1a1a'; };
    if (expr === 'happy' || expr === 'laugh') { g.lineWidth = 11; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 58, ey + 8, 20, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } g.fillStyle = '#5a1a1a'; g.beginPath(); g.arc(cx, 195, expr === 'laugh' ? 58 : 48, 0, Math.PI); g.closePath(); g.fill(); g.fillStyle = '#e86a6a'; g.beginPath(); g.arc(cx, 228, 24, Math.PI, 0); g.fill(); g.fillStyle = 'rgba(240,110,110,.35)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 100, 195, 26, 14, 0, 0, 7); g.fill(); } return; }
    if (expr === 'surprised') { g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 58, ey, 26, 30, 0, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); } g.fillStyle = '#1a1a1a'; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 58, ey + 4, 12, 0, 7); g.fill(); } g.lineWidth = 8; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 35, 92); g.quadraticCurveTo(cx + s * 58, 78, cx + s * 82, 92); g.stroke(); } g.beginPath(); g.ellipse(cx, 225, 20, 26, 0, 0, 7); g.fill(); return; }
    if (expr === 'determined') { g.lineWidth = 10; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 30, 112); g.lineTo(cx + s * 85, 96); g.stroke(); } eye(cx - 58, 15, 18); eye(cx + 58, 15, 18); g.lineWidth = 9; g.beginPath(); g.moveTo(cx - 35, 205); g.quadraticCurveTo(cx + 10, 220, cx + 40, 198); g.stroke(); return; }
    if (expr === 'neutral') { g.beginPath(); g.ellipse(cx - 46, 118, 13, 30, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx + 46, 118, 13, 30, 0, 0, 7); g.fill(); } else { eye(cx - 58, 15, 22); eye(cx + 58, 15, 22); } g.lineWidth = 9;
    if (expr === 'sad') { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 35, 98); g.lineTo(cx + s * 82, 112); g.stroke(); } g.beginPath(); g.arc(cx, 245, 36, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); g.fillStyle = '#6fb6ff'; g.beginPath(); g.ellipse(cx + 66, 185, 7, 12, 0, 0, 7); g.fill(); }
    else { g.lineWidth = 12; g.beginPath(); g.arc(cx, 150, 78, Math.PI * 0.22, Math.PI * 0.78); g.stroke(); }
  });
  faceCacheW[key] = t; return t;
}
const KIT = {
  brazil:  { base: '#f9d71c', dark: '#e2b800', trim: '#0b8a3e', sleeve: '#f9d71c', cuff: '#0b8a3e', ink: '#0b8a3e', outline: '#f9d71c', collar: 'crew' },
  arsenal: { base: '#e10a14', dark: '#b30008', trim: '#ffffff', sleeve: '#ffffff', cuff: '#e10a14', ink: '#ffffff', outline: '#8a0006', collar: 'crew', spons: ['PRIME', 'JERSEY'], sCol: '#ffffff' },
  united:  { base: '#1f56c6', dark: '#163f99', trim: '#ffffff', sleeve: '#1f56c6', cuff: '#ffffff', ink: '#ffffff', outline: '#0c2460', collar: 'v', vtrim: '#c8102e', spons: ['PRIME'], sCol: '#ffffff' },
  psg:     { base: '#141418', dark: '#0a0a0c', trim: '#1e1e24', sleeve: '#141418', cuff: '#2a2a30', ink: '#ffffff', outline: '#000000', collar: 'crew', spons: ['PRIME', 'JERSEY'], sCol: '#ffffff' },
  juve:    { base: '#f7a8c4', dark: '#e88eb0', trim: '#111111', sleeve: '#f7a8c4', cuff: '#111111', ink: '#111111', outline: '#f7a8c4', collar: 'v', vtrim: '#111111', oval: true },
  newc:    { base: '#ffffff', dark: '#e9e9e9', trim: '#111111', sleeve: '#ffffff', cuff: '#111111', ink: '#ffffff', outline: '#111111', collar: 'crew', spons: ['PRIME'], sCol: '#111111', sBox: '#ffd400' },
};
function star(g, cx, cy, R, r, rot) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, q = i % 2 ? r : R; g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } g.closePath(); g.fill(); }
const fabR = rng(77);
function fabric(g, w, h, k = 0.06) {
  const img = g.getImageData(0, 0, w, h), d = img.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, n = ((x + y) % 4 < 2 ? 1 : -1) * 5 + (fabR() - 0.5) * 10; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(img, 0, 0);
  const sh = g.createLinearGradient(0, 0, w, 0); sh.addColorStop(0, `rgba(0,0,0,${k * 2})`); sh.addColorStop(0.18, 'rgba(0,0,0,0)'); sh.addColorStop(0.82, 'rgba(0,0,0,0)'); sh.addColorStop(1, `rgba(0,0,0,${k * 2})`); g.fillStyle = sh; g.fillRect(0, 0, w, h);
  const hl = g.createLinearGradient(0, 0, 0, h); hl.addColorStop(0, 'rgba(255,255,255,.08)'); hl.addColorStop(1, 'rgba(0,0,0,.12)'); g.fillStyle = hl; g.fillRect(0, 0, w, h);
}
function pattern(g, kit, K, w, h, side) {
  g.fillStyle = K.base; g.fillRect(0, 0, w, h);
  if (kit === 'newc') { const sw = w / 9; for (let i = 0; i < 9; i += 2) { g.fillStyle = '#121212'; g.fillRect(i * sw + sw, 0, sw, h); } g.fillStyle = '#5bb8e6'; for (let i = 0; i < 9; i += 2) { g.fillRect(i * sw + sw - 3, 0, 3, h); } }
  if (kit === 'united') { for (let x = 0; x < w; x += 22) { g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x, 0, 9, h); } }
  if (kit === 'arsenal' && !side) { g.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < h; y += 40) g.fillRect(0, y, w, 2); }
  if (kit === 'psg' && !side) { g.fillStyle = '#7d7d85'; g.fillRect(w / 2 - 70, 0, 140, h); g.fillStyle = '#9a9aa2'; g.fillRect(w / 2 - 70, 0, 10, h); g.fillRect(w / 2 + 60, 0, 10, h); g.fillStyle = '#141418'; for (let y = 120; y < h; y += 64) g.fillRect(w / 2 - 70, y, 140, 8); }
  if (kit === 'brazil') { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,255,255,.08)'); gr.addColorStop(1, 'rgba(0,0,0,.06)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); if (side) { g.fillStyle = K.trim; g.fillRect(w * 0.42, 0, w * 0.16, h); } }
  if (kit === 'arsenal' && side) { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h * 0.42); }
}
function jerseyMats({ kit, num = '', name = '' }) {
  const K = KIT[kit], S = 1024;
  const front = ctex(S, S, (g, w, h) => {
    pattern(g, kit, K, w, h, false);
    if (kit === 'juve') { g.save(); g.translate(w * 0.56, h * 0.62); g.rotate(-0.2); g.fillStyle = '#151515'; star(g, 0, 0, 620, 250, -Math.PI / 2); g.fillStyle = K.base; star(g, 0, 0, 470, 190, -Math.PI / 2); g.restore(); }
    if (kit === 'arsenal') { g.fillStyle = '#fff'; g.fillRect(0, 0, 70, h * 0.4); g.fillRect(w - 70, 0, 70, h * 0.4); }
    // collar
    g.fillStyle = K.trim;
    if (K.collar === 'crew') { g.beginPath(); g.ellipse(w / 2, -40, 230, 150, 0, 0, Math.PI); g.fill(); g.fillStyle = kit === 'newc' ? '#ffffff' : K.base; g.beginPath(); g.ellipse(w / 2, -40, 190, 112, 0, 0, Math.PI); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(w / 2, -40, 180, 100, 0, 0, Math.PI); g.fill(); }
    else { g.beginPath(); g.moveTo(w / 2 - 210, 0); g.lineTo(w / 2, 230); g.lineTo(w / 2 + 210, 0); g.fill(); if (K.vtrim) { g.fillStyle = K.vtrim; g.beginPath(); g.moveTo(w / 2 - 180, 0); g.lineTo(w / 2, 200); g.lineTo(w / 2 + 180, 0); g.fill(); } g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.moveTo(w / 2 - 160, 0); g.lineTo(w / 2, 175); g.lineTo(w / 2 + 160, 0); g.fill(); }
    // crest placeholder (generic shield) + maker dot
    const cx = w * 0.7, cy = h * 0.27; g.fillStyle = kit === 'brazil' ? '#1d3f9e' : (kit === 'newc' ? '#111' : '#ffffff'); g.beginPath(); g.moveTo(cx - 48, cy - 56); g.lineTo(cx + 48, cy - 56); g.lineTo(cx + 48, cy + 6); g.quadraticCurveTo(cx + 48, cy + 50, cx, cy + 70); g.quadraticCurveTo(cx - 48, cy + 50, cx - 48, cy + 6); g.closePath(); g.fill();
    g.fillStyle = kit === 'brazil' ? '#f9d71c' : (kit === 'newc' ? '#fff' : K.base); g.font = '900 52px R'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P', cx, cy);
    if (kit === 'brazil') { g.fillStyle = '#0b8a3e'; for (let i = 0; i < 5; i++) star(g, cx - 48 + i * 24, cy - 84, 11, 5, -Math.PI / 2); }
    g.fillStyle = kit === 'newc' ? '#111' : (kit === 'brazil' ? '#0b8a3e' : '#ffffff'); g.beginPath(); g.arc(w * 0.3, h * 0.25, 22, 0, 7); g.fill();
    // sponsor
    if (K.oval) { g.fillStyle = '#c8102e'; g.beginPath(); g.ellipse(w / 2, h * 0.52, 300, 95, 0, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 10; g.stroke(); g.fillStyle = '#fff'; g.font = '900 120px R'; g.fillText('PRIME', w / 2, h * 0.525); }
    else if (K.spons) { if (K.sBox) { g.fillStyle = K.sBox; g.fillRect(w / 2 - 300, h * 0.46, 600, 140); } g.fillStyle = K.sCol; g.font = '900 150px R'; g.fillText(K.spons[0], w / 2, h * 0.53); if (K.spons[1]) { g.font = '900 76px R'; g.fillText(K.spons[1], w / 2, h * 0.64); } }
    if (kit === 'brazil' && num) { g.lineJoin = 'round'; g.font = '900 230px R'; g.fillStyle = K.ink; g.fillText(num, w / 2, h * 0.6); }
    g.fillStyle = K.trim; g.fillRect(0, h - 34, w, 34);
    fabric(g, w, h);
  });
  const back = ctex(S, S, (g, w, h) => {
    pattern(g, kit, K, w, h, false);
    if (kit === 'arsenal') { g.fillStyle = '#fff'; g.fillRect(0, 0, 70, h * 0.4); g.fillRect(w - 70, 0, 70, h * 0.4); }
    g.fillStyle = K.trim; g.beginPath(); g.ellipse(w / 2, -40, 230, 110, 0, 0, Math.PI); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = K.outline;
    const plate = kit === 'newc' || kit === 'psg';
    if (name) { g.font = '900 120px R'; g.lineWidth = 16; g.strokeText(name, w / 2, h * 0.22); g.fillStyle = K.ink; g.fillText(name, w / 2, h * 0.22); }
    if (num) { g.font = '900 520px R'; g.lineWidth = 30; g.strokeText(num, w / 2, h * 0.6); g.fillStyle = K.ink; g.fillText(num, w / 2, h * 0.6); if (plate) { g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.4)'; } }
    g.fillStyle = K.trim; g.fillRect(0, h - 34, w, 34); fabric(g, w, h);
  });
  const sideT = ctex(256, 512, (g, w, h) => { pattern(g, kit, K, w, h, true); fabric(g, w, h, 0.03); });
  const sleeveT = ctex(256, 256, (g, w, h) => { g.fillStyle = K.sleeve; g.fillRect(0, 0, w, h); if (kit === 'newc') { for (let i = 0; i < 4; i++) { g.fillStyle = '#121212'; g.fillRect(i * 64 + 32, 0, 32, h); } } g.fillStyle = K.cuff; g.fillRect(0, h - 46, w, 46); if (kit === 'united') { g.fillStyle = '#c8102e'; g.fillRect(0, h - 58, w, 12); } if (kit === 'arsenal') { g.fillStyle = '#ffffff'; g.fillRect(0, h - 30, w, 10); } fabric(g, w, h, 0.03); });
  const mk = (t) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 });
  const frontM = PHOTO[kit] ? new THREE.MeshStandardMaterial({ map: PHOTO[kit], roughness: 0.6 }) : null;
  const sideM = mk(sideT), topM = M(new THREE.Color(K.trim).getHex());
  return { side: mk(sleeveT), arr: [sideM, sideM, topM, topM, frontM || mk(front), mk(back)] };
}
window.showcase = function (back) {
  for (const c of chars) c.root.visible = false; pkg.visible = ball.visible = spark.visible = conf.visible = aura.visible = false;
  setEnv(false, X0); wear10(true); updCrowd(0, 0);
  const row = [gk, m1, hero, n9, n7, m2]; row.forEach((c, i) => put(c, X0 - 6.25 + i * 2.5, 0, back ? Math.PI : 0, { face: 'neutral' }));
  cam([X0, 2.0, 15], [X0, 1.55, 0]); camera.fov = 29; camera.aspect = 2; camera.updateProjectionMatrix(); renderer.setSize(2400, 1200); renderer.render(scene, camera);
  const d = renderer.domElement.toDataURL('image/jpeg', 0.92); renderer.setSize(W, H); camera.fov = 42; camera.aspect = W / H; camera.updateProjectionMatrix(); return d;
};
const chars = [];
function makeChar({ skin = 0xf2c84b, shirt = null, plain = 0x9aa2ac, pants = 0x2b3040, hair = null, cap = null, long = false, glow = false, armLow = null }) {
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g); g.scale.setScalar(0.55); scene.add(root);
  const skinM = M(skin, 0.7), pantM = M(pants);
  const sh = shirt ? jerseyMats(shirt) : { side: M(plain), arr: M(plain) };
  const torso = rbox(2, 2, 1, sh.arr, 0, 3, 0, g, 0.1);
  const faceM = glow ? new THREE.MeshBasicMaterial({ map: faceTex(skin, 'mystery') }) : new THREE.MeshStandardMaterial({ map: faceTex(skin, 'neutral'), roughness: 0.7 });
  const head = new THREE.Group(); head.position.set(0, 4.62, 0); g.add(head);
  const hm = new THREE.Mesh(new RoundedBoxGeometry(1.3, 1.22, 1.22, 4, 0.24), [skinM, skinM, skinM, skinM, faceM, skinM]); hm.castShadow = true; head.add(hm);
  if (hair) { const hM = M(hair, 0.75); rbox(1.46, 0.5, 1.4, hM, 0, 0.62, -0.04, head, 0.2); rbox(1.46, 1.0, 0.4, hM, 0, 0.2, -0.56, head, 0.15); rbox(0.3, 0.6, 1.2, hM, 0.66, 0.3, -0.1, head, 0.12); rbox(0.3, 0.6, 1.2, hM, -0.66, 0.3, -0.1, head, 0.12); rbox(1.2, 0.28, 0.3, hM, 0.05, 0.5, 0.55, head, 0.12); if (long) rbox(1.55, 1.8, 0.42, hM, 0, -0.4, -0.6, head, 0.15); }
  if (cap) { const cM = M(cap, 0.6); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.68, 0.45, 32), cM); c.position.y = 0.72; c.castShadow = true; head.add(c); box(1.1, 0.08, 0.8, cM, 0, 0.55, 0.85, head); }
  const lowM = armLow ? M(armLow, 0.6) : skinM;
  const limb = (x, y, isLeg) => { const p = new THREE.Group(); p.position.set(x, y, 0); g.add(p); if (isLeg) { rbox(1, 1.8, 1, pantM, 0, -0.9, 0, p, 0.1); rbox(1.04, 0.28, 1.1, M(0x1a1a1a), 0, -1.86, 0.04, p, 0.08); } else { rbox(1.02, 0.8, 1.02, sh.side, 0, -0.35, 0, p, 0.1); rbox(0.98, 1.25, 0.98, lowM, 0, -1.35, 0, p, 0.12); } return p; };
  const c = { root, g, torso, head, faceM, skin, la: limb(-1.5, 3.95), ra: limb(1.5, 3.95), ll: limb(-0.5, 2.0, true), rl: limb(0.5, 2.0, true), glow };
  chars.push(c); return c;
}
function kickA(k) { if (k <= 0 || k >= 1) return 0; if (k < 0.4) return lerp(0, 0.9, sm(k / 0.4)); if (k < 0.6) return lerp(0.9, -1.5, eo((k - 0.4) / 0.2)); return lerp(-1.5, 0, sm((k - 0.6) / 0.4)); }
function put(c, x, z, rot, o = {}) {
  const { y = 0, walk = 0, phase = 0, up = 0, tilt = 0, kick = 0, point = 0, spread = 0, fall = 0, sit = 0, face = 'neutral', roll = 0, fwd = 0 } = o;
  c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(-fall * 1.45, rot, 0, 'YXZ'); c.g.rotation.z = roll;
  if (!c.glow) { c.faceM.map = faceTex(c.skin, face); }
  const s = Math.sin(phase) * walk;
  c.la.rotation.set(s * 0.9 - fwd * 1.5, 0, lerp(0, -2.6, up) - spread * 1.4); c.ra.rotation.set(-s * 0.9 - Math.max(point, fwd) * 1.5, 0, lerp(0, 2.6, up) + spread * 1.4);
  c.ll.rotation.set(-s * 0.9 - sit * 1.5, 0, 0); c.rl.rotation.set(s * 0.9 + kickA(kick) - sit * 1.5, 0, 0); c.head.rotation.x = tilt;
  c.g.position.y = Math.abs(Math.sin(phase)) * 0.12 * walk - sit * 0.9;
}

const hero = makeChar({ skin: 0xf2c84b, shirt: { kit: 'brazil', num: '10', name: 'HUSS' }, pants: 0x1b2440 });
function wear10() {}
// props
const pkg = new THREE.Group(); scene.add(pkg);
const labelT = ctex(256, 256, (g) => { g.fillStyle = '#c99a5b'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e8d3a8'; g.fillRect(108, 0, 40, 256); g.fillStyle = '#111'; g.font = '900 54px R'; g.textAlign = 'center'; g.fillText('PRIME', 128, 150); });
const cardM = M(0xc99a5b), labelM = new THREE.MeshStandardMaterial({ map: labelT, roughness: 0.9 });
box(1.3, 1.0, 1.3, [cardM, cardM, cardM, cardM, labelM, cardM], 0, 0.5, 0, pkg);
const lid = box(1.4, 0.18, 1.4, M(0xb88a4e), 0, 1.08, 0, pkg);
const note = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.5), new THREE.MeshStandardMaterial({ map: ctex(256, 180, (g) => { g.fillStyle = '#fbf6e8'; g.fillRect(0, 0, 256, 180); g.fillStyle = '#7a1020'; g.font = '900 120px R'; g.textAlign = 'center'; g.fillText('?', 128, 140); }), roughness: 0.9 }));
note.rotation.x = -Math.PI / 2; note.rotation.z = 0.3; note.position.set(0, 0.1, 0); lid.add(note);
const ballT = ctex(512, 256, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#111'; for (let i = 0; i < 14; i++) { const x = (i % 7) * 75 + (Math.floor(i / 7) ? 37 : 0) + 10, y = Math.floor(i / 7) * 120 + 60; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 - 1.57; g.lineTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26); } g.fill(); } });
const ball = new THREE.Mesh(new THREE.SphereGeometry(0.22, 32, 20), new THREE.MeshStandardMaterial({ map: ballT, roughness: 0.5 })); ball.castShadow = true; scene.add(ball);
const dot = ctex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,240,180,.9)'); r.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const NS = 180, spark = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ map: dot, size: 0.22, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
spark.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NS * 3), 3)); scene.add(spark);
const sr = rng(7), sp = Array.from({ length: NS }, () => [sr() * 6.28, 0.4 + sr() * 1.3, sr(), 0.6 + sr() * 1.6, sr()]);
function sparks(t, c, op) { spark.visible = op > 0.01; spark.material.opacity = op; const p = spark.geometry.attributes.position.array; for (let i = 0; i < NS; i++) { const [a, rad, , s2, o] = sp[i]; const tt = (t * s2 * 0.5 + o) % 1, ang = a + t * 1.5; p[i * 3] = c[0] + Math.cos(ang) * rad; p[i * 3 + 1] = c[1] + tt * 3.4; p[i * 3 + 2] = c[2] + Math.sin(ang) * rad; } spark.geometry.attributes.position.needsUpdate = true; }
const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0xffd76a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(aura);
const NC = 260, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.12, 0.2), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NC); scene.add(conf);
const cr = rng(3), cp = Array.from({ length: NC }, () => [(cr() - 0.5) * 14, (cr() - 0.5) * 10, cr() * 3, 1.2 + cr() * 1.5, cr() * 6, cr() * 6]);
const cols = [0x7cc0f2, 0xffffff, 0xffd400, 0xff4d6d, 0x4ade80].map(c => new THREE.Color(c)); for (let i = 0; i < NC; i++) conf.setColorAt(i, cols[i % 5]);
function confetti(t, cx, cz) { conf.visible = true; for (let i = 0; i < NC; i++) { const [x, z, o, s2, r1, r2] = cp[i]; const y = 9 - (t * s2 + o * 3) % 9; tmpO.position.set(cx + x + Math.sin(t * 2 + r1) * 0.4, y, cz + z); tmpO.rotation.set(t * 3 + r1, t * 2 + r2, 0); tmpO.updateMatrix(); conf.setMatrixAt(i, tmpO.matrix); } conf.instanceMatrix.needsUpdate = true; }

const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 250);
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H); composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 5, aperture: 0.004, maxblur: 0.008 }); composer.addPass(bokeh); composer.addPass(new OutputPass());
let FOCUS = 5;
const cam = (p, l) => { camera.position.set(...p); camera.lookAt(...l); FOCUS = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
function render3d() { bokeh.uniforms.focus.value = FOCUS; bokeh.uniforms.aperture.value = FOCUS < 8 ? 0.004 : 0.0012; composer.render(); }
const arc = (a, b, k, h) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * h, lerp(a[2], b[2], k)];

// beanie for hero
{ const bM = M(0x1d47b8, 0.9), h = new THREE.Group(); hero.head.add(h); h.scale.set(1.06, 0.72, 1.06); h.position.y = 0.18;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.7, 0.62, 32), bM); top.position.y = 0.62; top.castShadow = true; h.add(top);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.66, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), bM); dome.position.y = 0.92; h.add(dome);
  const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.26, 32), M(0x1a3f9e, 0.9)); fold.position.y = 0.42; h.add(fold);
  const st = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: ctex(64, 64, g => { g.fillStyle = '#ffd400'; star(g, 32, 34, 30, 12, -Math.PI / 2); }), transparent: true })); st.position.set(0, 0.52, 0.735); h.add(st); }
const kevin = makeChar({ skin: 0xe0ac69, shirt: { kit: 'arsenal', num: '7' }, pants: 0xf2f2f2, hair: 0x111111 });
const linda = makeChar({ skin: 0xf1c27d, shirt: { kit: 'juve', num: '11' }, pants: 0x2f3b66, hair: 0xe8b83a, long: true });
const granny = makeChar({ skin: 0xf3d1a8, shirt: { kit: 'united', num: '9' }, pants: 0x55505a, hair: 0xd9d9d9, long: true });
{ const gm = M(0x111111, 0.4); for (const sx of [-0.28, 0.28]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 24), gm); r.position.set(sx, 0.05, 0.66); granny.head.add(r); } box(0.2, 0.04, 0.04, gm, 0, 0.05, 0.66, granny.head); }
const mayor = makeChar({ skin: 0xc68642, shirt: { kit: 'newc', num: '4' }, pants: 0x111111 });
{ const tm = M(0x111111, 0.5); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.0, 24), tm); c.position.y = 1.15; mayor.head.add(c); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.08, 24), tm); br.position.y = 0.65; mayor.head.add(br); }
const KITS = ['psg', 'arsenal', 'juve', 'united', 'newc', 'psg', 'united', 'juve'];
const SKINS = [0x8d5524, 0xf1c27d, 0xe0ac69, 0xc68642, 0xf2c84b, 0xffdbac, 0x8d5524, 0xe0ac69];
const HAIRS = [0x111111, 0x7a4a22, null, 0x222222, 0xc0752a, null, 0x111111, 0xe8b83a];
const extras = KITS.map((k, i) => makeChar({ skin: SKINS[i], shirt: { kit: k, num: String([2, 5, 8, 3, 6, 14, 21, 17][i]) }, pants: [0x111111, 0xf2f2f2, 0x2f3b66][i % 3], hair: HAIRS[i], cap: HAIRS[i] ? null : [0xd8322a, 0x2f6fd6][i % 2], long: i === 7 }));
const cast = [kevin, linda, granny, mayor, ...extras];
// party hats
const hatT = ctex(128, 128, g => { const c = ['#ff4d6d', '#ffd400', '#4ade80', '#7cc0f2', '#c084fc']; for (let i = 0; i < 8; i++) { g.fillStyle = c[i % 5]; g.fillRect(0, i * 16, 128, 16); } g.fillStyle = '#fff'; for (let i = 0; i < 20; i++) { g.beginPath(); g.arc((i * 37) % 128, (i * 53) % 128, 5, 0, 7); g.fill(); } });
for (const c of cast.concat([hero])) { const hat = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.1, 24), new THREE.MeshStandardMaterial({ map: hatT, roughness: 0.6 })); hat.position.set(0.1, 1.15, 0); hat.rotation.z = -0.15; c.head.add(hat); const pom = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), M(0xffffff)); pom.position.y = 0.58; hat.add(pom); c.hat = hat; }
// bunting + party lights
const flagCols = [0xff4d6d, 0xffd400, 0x4ade80, 0x7cc0f2, 0xc084fc, 0xff8a1f];
const party = new THREE.Group(); scene.add(party);
function bunting(x0, x1, y, z, n) { for (let i = 0; i < n; i++) { const k = i / (n - 1), x = lerp(x0, x1, k), yy = y - Math.sin(k * Math.PI) * 0.6; const f = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 3), new THREE.MeshBasicMaterial({ color: flagCols[i % 6] })); f.position.set(x, yy - 0.22, z); f.rotation.z = Math.PI; party.add(f); } }
const lightBulbs = [];
function lights(x0, x1, y, z, n) { for (let i = 0; i < n; i++) { const k = i / (n - 1); const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: flagCols[i % 6] })); b.position.set(lerp(x0, x1, k), y - Math.sin(k * Math.PI) * 0.5, z); party.add(b); lightBulbs.push(b); } }
for (const hx of [-31, -19, -7, 5, 17, 29]) { bunting(hx - 4.5, hx + 4.5, 4.6, -12.2, 12); lights(hx - 4.5, hx + 4.5, 6.2, -12.3, 16); }
// ================= JERSEY story =================
goalR.g.visible = goalL.g.visible = true;
// shirt swapping
const tornT = ctex(512, 512, (g, w, h) => {
  g.fillStyle = '#8b9098'; g.fillRect(0, 0, w, h); fabric(g, w, h, 0.08);
  g.fillStyle = 'rgba(70,60,40,.28)'; for (const [x, y, r] of [[140, 330, 60], [380, 180, 44], [300, 420, 50], [90, 120, 30]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0.4, 0, 7); g.fill(); }
  g.fillStyle = '#6c7179'; g.beginPath(); g.ellipse(w / 2, -20, 120, 70, 0, 0, Math.PI); g.fill();
  const hole = (x, y, s) => { g.fillStyle = '#2a2c31'; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = s * (0.6 + ((i * 7) % 5) / 8); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8); } g.closePath(); g.fill(); g.strokeStyle = '#b4b8bf'; g.lineWidth = 3; g.stroke(); };
  hole(360, 330, 34); hole(150, 210, 22); hole(250, 470, 40); hole(420, 90, 16);
  g.fillStyle = '#5f86a8'; g.fillRect(60, 380, 70, 60); g.strokeStyle = '#ddd'; g.setLineDash([6, 6]); g.lineWidth = 3; g.strokeRect(60, 380, 70, 60); g.setLineDash([]);
});
const tornSideT = ctex(128, 128, (g, w, h) => { g.fillStyle = '#8b9098'; g.fillRect(0, 0, w, h); fabric(g, w, h, 0.05); g.fillStyle = '#2a2c31'; g.beginPath(); g.arc(70, 90, 12, 0, 7); g.fill(); });
const tornM = { arr: new THREE.MeshStandardMaterial({ map: tornT, roughness: 0.95 }), side: new THREE.MeshStandardMaterial({ map: tornSideT, roughness: 0.95 }) };
const plainM = (c) => ({ arr: M(c, 0.95), side: M(c, 0.95) });
function kitOf(c) { if (!c.kitM) c.kitM = { arr: c.torso.material, side: c.la.children[0].material }; return c.kitM; }
function wear(c, m) { kitOf(c); c.torso.material = m.arr; c.la.children[0].material = m.side; c.ra.children[0].material = m.side; }
const friends = [extras[1], extras[2], extras[3]];
const friendPlain = [plainM(0x7d8590), plainM(0x9b8f80), plainM(0x6f7a6c)];
[hero, ...cast].forEach(kitOf);
// banner on stands
const banner = new THREE.Mesh(new THREE.PlaneGeometry(16, 2.0), new THREE.MeshBasicMaterial({ map: ctex(1024, 128, g => { g.fillStyle = '#111'; g.fillRect(0, 0, 1024, 128); g.fillStyle = '#ffd400'; g.font = '900 92px R'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PRIME CUP', 512, 68); }) })); banner.position.set(X0, 5.2, -21.6); scene.add(banner);
// porch step + phone
const step = box(3.4, 0.45, 1.4, M(0xe9e4d8), 7.7, 0.22, -10.9);
const phoneM = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.5, 0.04), new THREE.MeshBasicMaterial({ color: 0xbfe0ff })); scene.add(phoneM);
const phoneGlow = new THREE.PointLight(0x9fd0ff, 0, 4, 1.5); scene.add(phoneGlow);
note.visible = false;
const HX = 3, DX = 7.7, DZ = -10.9;
const wAt = (word, li) => { for (const w of WORDS) if (w[0] >= S[li] - 0.01 && w[2].startsWith(word)) return w[0]; return S[li]; };

const IMG = {}; await Promise.all([['logo', 'site/logo.png'], ['home', 'site/b_full.png'], ['prod', 'site/prod_full.png']].map(([k, s]) => new Promise(r => { const im = new Image(); im.onload = r; im.src = s; IMG[k] = im; })));
function logoCircle(x, y, r) { const o = ctx; o.save(); o.beginPath(); o.arc(x, y, r, 0, 7); o.fillStyle = '#fff'; o.fill(); o.clip(); o.drawImage(IMG.logo, x - r * 1.05, y - r * 1.05, r * 2.1, r * 2.1); o.restore(); o.save(); o.lineWidth = r * 0.08; o.strokeStyle = '#fff'; o.beginPath(); o.arc(x, y, r, 0, 7); o.stroke(); o.restore(); }
// ---------- helpers ----------
function cap(s, x, y, size, fill, scale) {
  const o = document.getElementById('out').getContext('2d'); o.save(); o.translate(x, y); o.scale(scale, scale); o.font = `900 ${size}px R`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.direction = 'rtl'; o.lineJoin = 'round'; o.miterLimit = 2;
  o.fillStyle = 'rgba(0,0,0,.55)'; o.fillText(s, 0, size * 0.07); o.lineWidth = size * 0.24; o.strokeStyle = '#000'; o.strokeText(s, 0, 0); o.fillStyle = fill; o.fillText(s, 0, 0); o.restore(); }
const out = document.getElementById('out'), ctx = out.getContext('2d');
function txt(s, x, y, size, fill = '#fff', stroke = '#000', lw = 0.16, scale = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale); ctx.font = `900 ${size}px R, "Noto Color Emoji"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl'; ctx.lineJoin = 'round';
  if (stroke) { ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowOffsetY = size * 0.05; ctx.shadowBlur = 10; ctx.lineWidth = size * lw; ctx.strokeStyle = stroke; ctx.strokeText(s, 0, 0); ctx.shadowColor = 'transparent'; }
  ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
function dance(c, x, z, rot, t, i = 0, o = {}) { const b = Math.sin(t * 8 + i); put(c, x, z, rot + Math.sin(t * 3 + i) * 0.35, { up: 0.55 + 0.45 * b, y: Math.abs(Math.sin(t * 8 + i)) * 0.18, face: 'happy', tilt: -0.1, ...o }); c.la.rotation.z -= b * 0.4; c.ra.rotation.z -= b * 0.4; }
function hats(on, list = cast) { for (const c of list) c.hat.visible = on; }
function env(night, cx, lightsOn = false, windows = night ? 0.9 : 0) { setEnv(night, cx); party.visible = lightsOn; glass.emissiveIntensity = windows; }
function laugh(c, x, z, rot, t, i) { put(c, x, z, rot, { point: 1, face: 'laugh', tilt: -0.15 + Math.sin(t * 16 + i) * 0.06, y: Math.abs(Math.sin(t * 14 + i)) * 0.06 }); }

// 2D jersey icon for the phone
const KC = { brazil: ['#f9d71c', '#0b8a3e'], arsenal: ['#e10a14', '#ffffff'], juve: ['#f7a8c4', '#111111'], united: ['#1f56c6', '#ffffff'], newc: ['#ffffff', '#111111'], psg: ['#141418', '#7d7d85'] };
function shirt2d(x, y, s, kit) {
  const [a, b] = KC[kit]; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const path = () => { ctx.beginPath(); ctx.moveTo(-30, -60); ctx.quadraticCurveTo(0, -40, 30, -60); ctx.lineTo(80, -38); ctx.lineTo(100, 0); ctx.lineTo(66, 16); ctx.lineTo(58, 0); ctx.lineTo(58, 70); ctx.lineTo(-58, 70); ctx.lineTo(-58, 0); ctx.lineTo(-66, 16); ctx.lineTo(-100, 0); ctx.lineTo(-80, -38); ctx.closePath(); };
  path(); ctx.fillStyle = a; ctx.fill(); ctx.save(); path(); ctx.clip();
  if (kit === 'newc') { ctx.fillStyle = b; for (let i = -3; i < 4; i += 2) ctx.fillRect(i * 16 - 8, -70, 16, 150); }
  if (kit === 'arsenal') { ctx.fillStyle = b; ctx.fillRect(-110, -70, 52, 100); ctx.fillRect(58, -70, 52, 100); }
  if (kit === 'psg') { ctx.fillStyle = b; ctx.fillRect(-12, -70, 24, 150); }
  if (kit === 'juve') { ctx.fillStyle = b; star(ctx, 8, 18, 46, 18, -Math.PI / 2); ctx.fillStyle = a; star(ctx, 8, 18, 34, 13, -Math.PI / 2); }
  if (kit === 'brazil') { ctx.fillStyle = b; ctx.font = '900 54px R'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('10', 0, 24); }
  if (kit === 'united' || kit === 'arsenal' || kit === 'psg') { ctx.fillStyle = kit === 'united' ? '#fff' : (kit === 'psg' ? '#fff' : '#fff'); ctx.font = '900 26px R'; ctx.textAlign = 'center'; ctx.fillText('PRIME', 0, 14); }
  ctx.restore(); ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(-30, -60); ctx.quadraticCurveTo(0, -40, 30, -60); ctx.quadraticCurveTo(0, -30, -30, -60); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.35)'; path(); ctx.stroke(); ctx.restore();
}
function bubble(x, y, w, h, col, me, text, k) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, k * 2); ctx.translate(x + (me ? w : 0), y); ctx.scale(0.6 + 0.4 * eo(Math.min(1, k * 2)), 0.6 + 0.4 * eo(Math.min(1, k * 2))); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(me ? -w : 0, 0, w, h, 30); ctx.fill(); ctx.restore();
  ctx.save(); ctx.globalAlpha = Math.min(1, k * 2); txt(text, x + w / 2, y + h / 2 + 2, 40, me ? '#fff' : '#111', null); ctx.restore();
}
function phone(mode, u, slide = 1) {
  const PX = 210, PW = 660, PH = 1240, PY = 300 + (1 - eo(slide)) * 1700;
  ctx.fillStyle = `rgba(0,0,0,${0.55 * slide})`; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 50; ctx.fillStyle = '#0b0b0f'; ctx.beginPath(); ctx.roundRect(PX, PY, PW, PH, 80); ctx.fill(); ctx.restore();
  const sx = PX + 22, sy = PY + 22, sw = PW - 44, sh = PH - 44;
  ctx.save(); ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 62); ctx.clip();
  if (mode === 'site') {
    const img = u < 1.1 ? IMG.home : IMG.prod; const scr = u < 1.1 ? sm(seg(u, 0.2, 1.0)) * 300 : sm(seg(u, 1.2, 1.9)) * 520;
    const sc = sw / img.width; ctx.drawImage(img, 0, scr / sc, img.width, sh / sc, sx, sy, sw, sh);
    if (u > 1.9 && u < 2.7) { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.roundRect(sx + 40, sy + sh - 200, sw - 80, 120, 60); ctx.fill(); txt('הוספה לסל 🛒', sx + sw / 2, sy + sh - 138, 50, '#fff', null); const tp = seg(u, 2.2, 2.5); if (tp > 0) { ctx.save(); ctx.globalAlpha = 1 - tp; ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(sx + sw / 2, sy + sh - 140, 30 + tp * 90, 0, 7); ctx.fill(); ctx.restore(); } }
    if (u >= 2.7) { const k = eo(seg(u, 2.7, 3.0)); ctx.fillStyle = `rgba(0,0,0,${0.6 * k})`; ctx.fillRect(sx, sy, sw, sh); ctx.save(); ctx.translate(sx + sw / 2, sy + sh / 2); ctx.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(-270, -250, 540, 500, 50); ctx.fill(); ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(0, -120, 80, 0, 7); ctx.fill(); ctx.restore();
      if (k > 0.3) { txt('✔', sx + sw / 2, sy + sh / 2 - 115, 90, '#fff', null); txt('ההזמנה התקבלה!', sx + sw / 2, sy + sh / 2 + 20, 54, '#111', null); txt('4 חולצות · הרביעית מתנה 🎁', sx + sw / 2, sy + sh / 2 + 100, 34, '#444', null); txt('משלוח חינם 🚚', sx + sw / 2, sy + sh / 2 + 160, 34, '#1f8f4a', null); } }
  } else {
    const g = ctx.createLinearGradient(0, sy, 0, sy + sh); g.addColorStop(0, '#1b2140'); g.addColorStop(1, '#07080f'); ctx.fillStyle = g; ctx.fillRect(sx, sy, sw, sh);
    logoCircle(sx + 95, sy + 125, 50); txt('PRIME JERSEY', sx + sw / 2 + 55, sy + 130, 52, '#fff', null);
    txt('חולצות כדורגל · עונת 26/27', sx + sw / 2, sy + 200, 32, '#9fb0d8', null);
    const kits = ['brazil', 'arsenal', 'juve', 'united', 'newc', 'psg'];
    kits.forEach((k, i) => { const cx = sx + sw / 2 + ((i % 2) ? -150 : 150), cy = sy + 360 + Math.floor(i / 2) * 230; ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.roundRect(cx - 135, cy - 100, 270, 205, 26); ctx.fill(); const bob = Math.sin(u * 3 + i) * 5; shirt2d(cx, cy + bob, 0.95, k); });
    logoCircle(sx + sw - 60, sy + 430, 36); ctx.fillStyle = '#ff2d55'; ctx.beginPath(); ctx.arc(sx + sw - 60, sy + 468, 14, 0, 7); ctx.fill(); txt('+', sx + sw - 60, sy + 468, 24, '#fff', null);
    for (let i = 0; i < 3; i++) { const iy = sy + 520 + i * 130; ctx.fillStyle = 'rgba(255,255,255,.9)'; txt(['❤', '💬', '↗'][i], sx + sw - 60, iy, 52, '#fff', null); txt(['48K', '2.1K', '9K'][i], sx + sw - 60, iy + 52, 26, '#fff', null); }
    if (mode === 'deal') {
      const k = eo(seg(u, 0, 0.35)), pulse = 1 + Math.sin(u * 9) * 0.04;
      ctx.fillStyle = `rgba(0,0,0,${0.55 * k})`; ctx.fillRect(sx, sy, sw, sh);
      ctx.save(); ctx.translate(sx + sw / 2, sy + 520); ctx.scale(k * pulse, k * pulse); ctx.fillStyle = '#ffd400'; ctx.beginPath(); ctx.arc(0, 0, 210, 0, 7); ctx.fill(); ctx.restore();
      if (k > 0.05) { txt('3+1', sx + sw / 2, sy + 490, 170 * k * pulse, '#111', null); txt('הרביעית מתנה 🎁', sx + sw / 2, sy + 610, 44 * k, '#111', null); }
      const k2 = eo(seg(u, 1.4, 1.8)); if (k2 > 0) { ctx.save(); ctx.globalAlpha = k2; ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.roundRect(sx + 80, sy + 830, sw - 160, 120, 60); ctx.fill(); ctx.restore(); txt('משלוח חינם 🚚', sx + sw / 2, sy + 893, 56, '#fff', null, 0, 0.7 + 0.3 * k2); }
    }
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(sx, sy + sh - 120, sw, 120); txt('primejersey.il', sx + sw / 2, sy + sh - 60, 34, '#fff', null);
  }
  ctx.restore();
  ctx.fillStyle = '#0b0b0f'; ctx.beginPath(); ctx.roundRect(PX + PW / 2 - 90, PY + 34, 180, 40, 20); ctx.fill();
}
function sitPhone(t, face = 'neutral') {
  put(hero, DX, DZ + 0.2, 0, { sit: 1, y: 0.45, face, tilt: 0.35 }); hero.la.rotation.set(-1.1, 0, 0.35); hero.ra.rotation.set(-1.1, 0, -0.35);
  phoneM.visible = true; phoneM.position.set(DX, 1.55, DZ + 0.95); phoneM.rotation.set(-0.5, Math.PI, 0); phoneGlow.intensity = 6; phoneGlow.position.set(DX, 1.7, DZ + 1.3);
}

// ---------- shots: [start, fn(u, t)] ----------
const PITCH_LINE = [extras[0], extras[4], extras[5], extras[6], extras[7], mayor];
const SH = [
  // 0 hook: laughed at
  [S[0], (u, t) => { env(false, 0); wear(hero, tornM); put(hero, HX, -3.2, 0, { face: u < 0.5 ? 'neutral' : 'sad' }); laugh(kevin, HX - 2.0, -4.6, 0.5, t, 0); laugh(linda, HX + 2.1, -4.8, -0.5, t, 1); laugh(extras[0], HX - 3.2, -2.2, 1.1, t, 2); laugh(extras[4], HX + 3.0, -2.0, -1.1, t, 3);
    const k = sm(seg(u, 0, 3.3)); cam([HX + lerp(0.2, 0.6, k), lerp(2.3, 3.4, k), lerp(-0.4, 5.5, k)], [HX, lerp(2.15, 1.6, k), -3.4]); }],
  // 1 the tournament
  [S[1], (u, t) => { env(false, X0); updCrowd(t, 0.8); PITCH_LINE.forEach((c, i) => put(c, X0 - 8 + i * 3.2, -6 + (i % 2) * 2, 0.2, { walk: 1, phase: t * 8 + i })); const k = sm(seg(u, 0, 2.6)); cam([lerp(X0 - 26, X0 - 10, k), lerp(16, 8, k), lerp(24, 18, k)], [X0, 1, -6]); }],
  // 2 new jerseys
  [S[2], (u, t) => { env(false, X0); updCrowd(t, 0.6); PITCH_LINE.forEach((c, i) => put(c, X0 - 7.5 + i * 3, -6, 0, { face: 'happy', up: Math.sin(t * 3 + i) > 0.3 ? 1 : 0 })); const k = sm(seg(u, 0, 2.6)); cam([lerp(X0 - 6, X0 + 6, k), 2.6, 3.2], [lerp(X0 - 5, X0 + 5, k), 1.6, -6]); }],
  // 3 kevin red/white
  [S[3], (u, t) => { env(false, X0); updCrowd(t, 0.4); const r = u < 1.3 ? 0 : sm(seg(u, 1.3, 1.9)) * Math.PI; put(kevin, X0, -6, r, { up: u < 1.3 ? 1 : 0, face: 'happy', y: Math.abs(Math.sin(t * 6)) * 0.1 }); cam([X0 + 0.4, 2.0, -1.6], [X0, 1.7, -6]); }],
  // 4 linda pink star
  [S[4], (u, t) => { env(false, X0); updCrowd(t, 0.4); const r = lerp(Math.PI, 0, sm(seg(u, 0, 1.0))); put(linda, X0 + 4, -6, r, { face: 'happy', point: u > 1.1 ? 1 : 0 }); cam([X0 + 3.6, 2.0, -1.7], [X0 + 4, 1.7, -6]); }],
  // 5 even grandma
  [S[5], (u, t) => { env(false, X0); updCrowd(t, 1); dance(granny, X0 - 4, -6, 0, t, 0, { y: Math.abs(Math.sin(t * 10)) * 0.3 }); granny.root.rotation.y = u > 1.2 ? (u - 1.2) * 9 : 0; cam([X0 - 3.2, 2.8, 1.4], [X0 - 4, 1.5, -6]); }],
  // 6 and me? grey torn
  [S[6], (u, t) => { env(false, X0); updCrowd(t, 0.1); wear(hero, tornM); put(hero, X0 - 10, 4, 0.3, { face: 'sad', tilt: u > 1.2 ? 0.25 : 0 }); const k = sm(seg(u, 0, 3)); cam([X0 - 10 + lerp(0.6, 1.0, k), lerp(2.4, 2.1, k), lerp(9.4, 8.4, k)], [X0 - 10, lerp(1.8, 1.6, k), 4]); }],
  // 7 kevin: you're not playing
  [S[7], (u, t) => { env(false, X0); updCrowd(t, 0.2); wear(hero, tornM); put(hero, X0 - 10, 4, Math.PI - 0.3, { face: 'sad' }); if (u < 1.8) put(kevin, X0 - 9.6, 1.6, 0.2, { point: 1, face: 'determined' }); else laugh(kevin, X0 - 9.6, 1.6, 0.2, t, 0); laugh(linda, X0 - 7.6, 1.2, -0.3, t, 1); laugh(extras[5], X0 - 11.8, 1.0, 0.4, t, 2); cam([X0 - 13.2, 2.6, 6.2], [X0 - 9.6, 1.6, 1.8]); }],
  // 8 walking home sad (night)
  [S[8], (u, t) => { env(true, 0, false, 0.9); wear(hero, tornM); put(hero, lerp(-6, 0, seg(u, 0, 2.7)), -2.6, Math.PI / 2, { walk: 0.6, phase: t * 6, face: 'sad', tilt: 0.25 }); const hx = hero.root.position.x; cam([hx + 4.5, 1.9, 3.2], [hx, 1.4, -2.6]); }],
  // 9 tiktok
  [S[9], (u, t) => { env(true, 0, false, 0.9); wear(hero, tornM); sitPhone(t, u > 1.5 ? 'surprised' : 'sad'); const k = sm(seg(u, 0, 1.5)); cam([DX + lerp(2.5, 0.8, k), lerp(2.0, 1.9, k), DZ + lerp(5, 3.2, k)], [DX, 1.45, DZ]); PHONE = ['tiktok', u, seg(u, 0.9, 1.5)]; }],
  [S[10], (u, t) => { env(true, 0, false, 0.9); wear(hero, tornM); sitPhone(t, 'surprised'); cam([DX + 0.8, 1.9, DZ + 3.2], [DX, 1.45, DZ]); PHONE = ['deal', u, 1]; }],
  [S[11], (u, t) => { env(true, 0, false, 0.9); wear(hero, tornM); sitPhone(t, 'happy'); cam([DX + 0.8, 1.9, DZ + 3.2], [DX, 1.45, DZ]); PHONE = ['site', u, 1]; }],
  // 12 knock at the door (day)
  [S[12], (u, t) => { env(false, 0); const drop = seg(u, 0.2, 0.8); pkg.visible = true; pkg.position.set(DX, Math.max(0, 6 * (1 - drop * drop)) + (drop >= 1 ? Math.abs(Math.sin(seg(u, 0.8, 1.2) * Math.PI)) * 0.25 * (1 - seg(u, 0.8, 1.2)) : 0), DZ + 1.1); pkg.rotation.y = 0.3; lid.position.y = 1.08; lid.rotation.set(0, 0, 0);
    wear(hero, tornM); if (u > 1.3) put(hero, lerp(DX - 4, DX - 1.3, seg(u, 1.3, 2.6)), DZ + 1.3, Math.PI / 2, { walk: u < 2.6 ? 1 : 0, phase: t * 9, face: 'surprised' }); cam([DX - 0.8, 2.4, DZ + 7], [DX - 0.6, 1.0, DZ + 1]); }],
  // 13 open the box: wow
  [S[13], (u, t) => { env(false, 0); pkg.visible = true; pkg.position.set(DX, 0, DZ + 1.1); pkg.rotation.y = 0.3; const o = sm(seg(u, 1.0, 1.6)); lid.position.y = 1.08 + o * 2.5; lid.rotation.set(o * 1.2, 0, o * 0.8);
    wear(hero, tornM); put(hero, DX - 1.3, DZ + 1.6, Math.PI / 2 - 0.4, { face: u > 1.3 ? 'surprised' : 'neutral', fwd: u < 1.0 ? 1 : 0, spread: u > 1.6 ? 0.7 : 0 });
    if (u > 1.2) { const a = seg(u, 1.2, 1.8); aura.visible = true; aura.position.set(DX, 1.6, DZ + 1.1); aura.scale.setScalar(1 + a * 4 + Math.sin(t * 6) * 0.2); aura.material.opacity = 0.9; sparks(t, [DX, 0.9, DZ + 1.1], a); }
    const k = sm(seg(u, 0, 3)); cam([DX + lerp(3.4, 2.8, k), lerp(2.0, 1.8, k), DZ + lerp(6.0, 5.2, k)], [DX - 0.6, 1.3, DZ + 1.3]); }],
  // 14 one for me, three for friends
  [S[14], (u, t) => { env(false, 0); const sw = wAt('ושלוש', 14) - S[14] + 0.2; wear(hero, kitOf(hero));
    friends.forEach((c, i) => { const on = u > sw + i * 0.25; wear(c, on ? kitOf(c) : friendPlain[i]); const x = HX - 2.4 + i * 2.4 + (i > 0 ? 1.6 : 0); if (on) dance(c, x, -4.6, 0, t, i); else put(c, x, -4.6, 0, { face: 'sad' }); });
    if (u < sw) put(hero, HX + 1.2, -2.8, 0, { up: 1, face: 'happy', y: Math.abs(Math.sin(t * 7)) * 0.2 }); else dance(hero, HX + 1.2, -2.8, 0, t, 5);
    if (u > sw - 0.1 && u < sw + 1.2) { const a = seg(u, sw - 0.1, sw + 1.2); aura.visible = true; aura.position.set(HX + 1, 1.8, -4.4); aura.scale.setScalar(3 + a * 6); aura.material.opacity = 1 - a; sparks(t, [HX + 1, 0.4, -4.4], 1 - a); }
    const k = sm(seg(u, 0, 3.5)); cam([HX + 1, lerp(2.6, 3.2, k), lerp(4.5, 6.8, k)], [HX + 1, 1.6, -3.8]); }],
  // 15 arrive: silence
  [S[15], (u, t) => { env(false, X0); updCrowd(t, 0); hero.kitM && wear(hero, kitOf(hero)); const z0 = lerp(10, 5, seg(u, 0, 3)); [hero, ...friends].forEach((c, i) => { wear(c, kitOf(c)); put(c, X0 + [0, -1.4, 1.4, -2.8][i] + (i === 3 ? 0 : 0), z0 + (i === 0 ? 0.9 : 0), 0, { walk: 0.8, phase: t * 5 + i, face: 'determined' }); });
    PITCH_LINE.slice(0, 4).forEach((c, i) => put(c, X0 - 8 + i * 5, -3, 0, { face: 'surprised' })); put(kevin, X0 + 5, -1.5, -0.3, { face: 'surprised' });
    cam([X0 - 0.6, 1.5, z0 + 11], [X0 - 0.6, 1.6, z0 - 2]); }],
  // 16 kevin: where did you buy it?
  [S[16], (u, t) => { env(false, X0); updCrowd(t, 0); put(kevin, X0, -6, 0, { face: 'surprised', point: u > 0.8 ? 1 : 0 }); cam([X0 + 0.4, 2.1, -1.8], [X0, 1.8, -6]); }],
  // 17 link in bio
  [S[17], (u, t) => { env(false, X0); updCrowd(t, 0.3); wear(hero, kitOf(hero)); put(hero, X0 - 4, -6, 0.15, { face: u > 0.5 ? 'happy' : 'determined', point: u > 0.7 && u < 1.8 ? 1 : 0 }); hero.ra.rotation.z = u > 0.7 && u < 1.8 ? 0.6 : 0; cam([X0 - 3.6, 2.1, -1.8], [X0 - 4, 1.8, -6]); }],
  // 18 final: kick from midfield
  [S[18], (u, t) => { env(false, X0); updCrowd(t, 0.5); wear(hero, kitOf(hero)); const kt = wAt('בעטתי', 18) - S[18] + 0.25; const kk = seg(u, kt - 0.5, kt + 0.25); put(hero, lerp(X0 - 3, X0 - 0.6, seg(u, 0, kt - 0.4)), 0, Math.PI / 2, { walk: u < kt - 0.4 ? 1 : 0, phase: t * 10, kick: kk, face: 'determined' }); friends.forEach((c, i) => { wear(c, kitOf(c)); put(c, X0 - 6 - i * 1.5, -4 + i * 3, Math.PI / 2, { face: 'determined' }); });
    const bk = seg(u, kt, S[19] - S[18] + 0.15); ball.visible = true; ball.position.set(...(u < kt ? [hero.root.position.x + 0.55, 0.22, 0.25] : arc([X0, 0.22, 0.25], [X0 + 19.6, 1.6, 0.8], bk, 5))); ball.rotation.z = -t * 10;
    put(mayor, X0 + 19, lerp(0, -1.8, seg(u, kt + 0.6, S[19] - S[18])), -Math.PI / 2, { face: 'determined', spread: 0.5 });
    if (u < kt + 0.15) cam([hero.root.position.x - 4.2, 2.2, 7.0], [hero.root.position.x + 1.5, 1.3, 0]); else { const cb = sm(seg(u, kt + 0.15, kt + 1.4)); cam([lerp(X0 - 3, X0 + 6, cb), lerp(2.0, 3.6, cb), lerp(5, 12, cb)], [ball.position.x, ball.position.y, ball.position.z]); } }],
  // 19 GOAL
  [S[19], (u, t) => { env(false, X0); updCrowd(t, 1.3); const g = seg(u, 0, 0.3); ball.visible = true; ball.position.set(lerp(X0 + 19.6, X0 + 21.5, g), lerp(1.6, 1.3, g) - (u > 0.4 ? seg(u, 0.4, 0.9) * 1.1 : 0), 0.8); goalR.back.position.x = goalR.d + Math.sin(seg(u, 0.15, 0.8) * Math.PI) * 0.6;
    put(mayor, X0 + 19, -2.2, -Math.PI / 2, { roll: -1.4, y: 0.4, face: 'surprised' });
    if (u < 1.0) cam([X0 + 14.5, 1.8, 6.5], [X0 + 20.2, 1.3, 0.6]); else { [hero, ...friends].forEach((c, i) => { wear(c, kitOf(c)); dance(c, X0 + 6 + i * 1.8, -1 + (i % 2), -0.3, t, i, { y: Math.abs(Math.sin(t * 9 + i)) * 0.6 }); }); confetti(t, X0 + 8, -1); const k = sm(seg(u, 1.0, 2.5)); cam([X0 + 8.5, lerp(2.4, 3.4, k), lerp(5.2, 7.5, k)], [X0 + 8.5, 1.5, -0.5]); } }],
  // 20-21 street party, everyone in jerseys
  [S[20], (u, t) => { env(true, 0, true, 1.1); hats(true); hats(true, [hero]); [hero, ...cast].forEach(c => wear(c, kitOf(c))); dance(hero, HX, -3.6, 0, t, 0);
    [kevin, linda, granny, mayor, ...friends, extras[0]].forEach((c, i) => dance(c, HX - 4.2 + (i % 4) * 2.8 + (i > 3 ? 1.4 : 0) - (i % 4 > 1 ? 0 : 0), -4.9 - (i > 3 ? 1.7 : 0), 0, t, i + 1));
    confetti(t, HX, -4); const k = sm(seg(u, 0, 6)); cam([HX, lerp(2.6, 3.4, k), lerp(3.0, 6.8, k)], [HX, 1.7, -4.4]); }],
];
let PHONE = null;
window.DUR = TL.total + 2.2;
const END = S[21];
const BRAND = { 'פריים': ['PRIME', '#ffd400'], "ג'רזי": ['JERSEY', '#ffd400'], "ג'רזי.": ['JERSEY', '#ffd400'], 'הוס!': ['הוס!', '#fff'], 'גול!': ['גול!', '#ffd400'] };
window.renderAt = function (t) {
  for (const c of chars) c.root.visible = false; for (const c of cast.concat([hero])) c.hat.visible = false;
  pkg.visible = ball.visible = spark.visible = conf.visible = aura.visible = phoneM.visible = false; phoneGlow.intensity = 0; party.visible = false; PHONE = null;
  goalR.back.position.x = goalR.d; [hero, ...cast].forEach(c => wear(c, kitOf(c))); friends.forEach((c, i) => wear(c, friendPlain[i]));
  let si = 0; for (let i = 0; i < SH.length; i++) if (t >= SH[i][0]) si = i;
  SH[si][1](t - SH[si][0], t);
  render3d();
  ctx.drawImage(renderer.domElement, 0, 0);
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (PHONE) phone(PHONE[0], PHONE[1], PHONE[2]);
  // captions
  let cw = null; for (const w of WORDS) if (t >= w[0] && t < w[1]) cw = w;
  if (cw && t < END + 0.01) { const p = eo(seg(t, cw[0], cw[0] + 0.1)); const w0 = cw[2].replace(/[,.?:!]$/, m => m === '!' ? '!' : ''); const b = BRAND[cw[2]] || BRAND[w0]; const big = b && (b[0] === 'הוס!' || b[0] === 'גול!');
    const y = PHONE ? 1640 : 1180; const s = b ? b[0] : w0.replace(/[,.?:!…]/g, ''); cap(s, W / 2, y, big ? 150 : 112, b ? b[1] : '#fff', 0.9 + 0.1 * p); }
  // tiny lower-third during shopping lines
  if (t >= END) { const u = t - END, k = eo(seg(u, 0, 0.4)), k2 = eo(seg(u, 0.3, 0.7)), k3 = eo(seg(u, 0.7, 1.1)), k4 = eo(seg(u, 1.1, 1.5));
    const g2 = ctx.createLinearGradient(0, 0, 0, 900); g2.addColorStop(0, `rgba(0,0,0,${0.65 * k})`); g2.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, 900);
    if (k > 0) { ctx.save(); ctx.globalAlpha = k; logoCircle(W / 2, 125, 105); ctx.restore(); }
    txt('PRIME JERSEY', W / 2, 300, 104, '#fff', '#000', 0.14, k);
    ctx.save(); ctx.globalAlpha = k2; ctx.translate(W / 2, 450); ctx.scale(0.7 + 0.3 * k2, 0.7 + 0.3 * k2); ctx.fillStyle = '#ffd400'; ctx.beginPath(); ctx.roundRect(-400, -72, 800, 144, 72); ctx.fill(); ctx.restore();
    if (k2 > 0) { const sc = 0.7 + 0.3 * k2; txt('הרביעית מתנה', W / 2 + 90 * sc, 456, 76 * sc, '#111', null); txt('3+1', W / 2 - 255 * sc, 456, 84 * sc, '#d10000', null); }
    if (k3 > 0) txt('משלוח חינם לכל הארץ 🚚', W / 2, 590, 62, '#fff', '#000', 0.16, 0.6 + 0.4 * k3);
    if (k4 > 0) { const pl = 1 + Math.sin(u * 7) * 0.05; txt('👕 לינק בביו', W / 2, 1500, 110, '#ffd400', '#000', 0.14, (0.6 + 0.4 * k4) * pl); txt('איזו חולצה אתם לוקחים? 👇', W / 2, 1650, 60, '#fff', '#000', 0.16, 0.6 + 0.4 * k4); } }
  return out.toDataURL('image/jpeg', 0.92);
};
window.ready = true;
