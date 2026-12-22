import * as THREE from 'three';
await document.fonts.load('900 100px R', 'אב10'); await document.fonts.load('900 100px R', 'PRIME NOAM');
const TL = await (await fetch('vo/timeline.json')).json();
const LINES = (await (await fetch('vo/lines.json')).json()).map(l => l.text);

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
function ctex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const grad = (stops) => ctex(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const skyDay = grad([[0, '#7fa9df'], [0.5, '#f4cf9c'], [1, '#ffe6bd']]);
const skyNight = ctex(512, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#050a1e'); gr.addColorStop(0.6, '#13214a'); gr.addColorStop(1, '#2a3566'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rng(9); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; g.fillRect(r() * w, r() * h * 0.6, r() < 0.1 ? 3 : 1.6, r() < 0.1 ? 3 : 1.6); } g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(380, 150, 34, 0, 7); g.fill(); });

const hemi = new THREE.HemisphereLight(0xfff0d8, 0x4d6e3f, 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffd29a, 2.7); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; scene.add(sun); scene.add(sun.target);
const porch = new THREE.PointLight(0xffa04a, 0, 16, 1.6); porch.position.set(-4.3, 2.7, -11.2); scene.add(porch);
const glass = new THREE.MeshStandardMaterial({ color: 0xbfd9ee, roughness: 0.2, metalness: 0.1, emissive: 0xffc46b, emissiveIntensity: 0 });
const fogDay = new THREE.Fog(0xf2d6aa, 35, 95), fogNight = new THREE.Fog(0x101a3a, 18, 75);
function setEnv(night, cx = 0) {
  scene.background = night ? skyNight : skyDay; scene.fog = night ? fogNight : fogDay;
  hemi.color.setHex(night ? 0x6a7fc0 : 0xfff0d8); hemi.groundColor.setHex(night ? 0x1a2030 : 0x4d6e3f); hemi.intensity = night ? 0.45 : 1.15;
  sun.color.setHex(night ? 0x9fb4ff : 0xffd29a); sun.intensity = night ? 0.7 : 2.7;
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
const goalR = goal(X0 + 20, 0, 0, 6, 2.4, 1.8); goal(X0 - 20, 0, Math.PI, 6, 2.4, 1.8);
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
  faceCache[key] = t; return t;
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
  const sideM = mk(sideT), topM = M(new THREE.Color(K.trim).getHex());
  return { side: mk(sleeveT), arr: [sideM, sideM, topM, topM, mk(front), mk(back)] };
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
  const torso = box(2, 2, 1, sh.arr, 0, 3, 0, g);
  const faceM = glow ? new THREE.MeshBasicMaterial({ map: faceTex(skin, 'mystery') }) : new THREE.MeshStandardMaterial({ map: faceTex(skin, 'neutral'), roughness: 0.7 });
  const head = new THREE.Group(); head.position.set(0, 4.62, 0); g.add(head);
  const hm = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.2, 40, 1, false, -Math.PI, Math.PI * 2), [faceM, skinM, skinM]); hm.castShadow = true; head.add(hm);
  if (hair) { const hM = M(hair, 0.9); box(1.42, 0.42, 1.42, hM, 0, 0.62, -0.05, head); box(1.42, 0.9, 0.35, hM, 0, 0.2, -0.6, head); box(0.3, 0.55, 1.2, hM, 0.62, 0.3, -0.1, head); box(0.3, 0.55, 1.2, hM, -0.62, 0.3, -0.1, head); if (long) box(1.5, 1.8, 0.4, hM, 0, -0.4, -0.62, head); }
  if (cap) { const cM = M(cap, 0.6); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.68, 0.45, 32), cM); c.position.y = 0.72; c.castShadow = true; head.add(c); box(1.1, 0.08, 0.8, cM, 0, 0.55, 0.85, head); }
  const lowM = armLow ? M(armLow, 0.6) : skinM;
  const limb = (x, y, isLeg) => { const p = new THREE.Group(); p.position.set(x, y, 0); g.add(p); if (isLeg) { box(1, 1.8, 1, pantM, 0, -0.9, 0, p); box(1.02, 0.25, 1.08, M(0x1a1a1a), 0, -1.88, 0.04, p); } else { box(1.02, 0.8, 1.02, sh.side, 0, -0.35, 0, p); box(0.98, 1.25, 0.98, lowM, 0, -1.35, 0, p); } return p; };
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

const hero = makeChar({ skin: 0xf2c84b, plain: 0x9aa2ac, pants: 0x30384a, hair: 0x3a2617 });
const tenMats = jerseyMats({ kit: 'brazil', num: '10', name: 'NOAM' });
const plainTorso = hero.torso.material, plainSleeve = hero.la.children[0].material;
function wear10(on) { hero.torso.material = on ? tenMats.arr : plainTorso; for (const a of [hero.la, hero.ra]) a.children[0].material = on ? tenMats.side : plainSleeve; }
const n7 = makeChar({ skin: 0xe0ac69, shirt: { kit: 'arsenal', num: '7' }, pants: 0xf2f2f2, hair: 0x111111 });
const n9 = makeChar({ skin: 0x8d5524, shirt: { kit: 'united', num: '9' }, pants: 0xf2f2f2, cap: 0x111111 });
const gk = makeChar({ skin: 0xf1c27d, shirt: { kit: 'psg', num: '1' }, pants: 0x111111, hair: 0xc0752a, armLow: 0xff8a1f });
const m1 = makeChar({ skin: 0xe0ac69, shirt: { kit: 'juve', num: '11' }, pants: 0x2f6fd6, hair: 0xe8b83a, long: true });
const m2 = makeChar({ skin: 0xc68642, shirt: { kit: 'newc', num: '4' }, pants: 0x2f6fd6, cap: 0x2f6fd6 });
const myst = makeChar({ skin: 0x0c0c12, plain: 0x0b0b10, pants: 0x0b0b10, hair: 0x050508, glow: true });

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
const cam = (p, l) => { camera.position.set(...p); camera.lookAt(...l); };
const arc = (a, b, k, h) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * h, lerp(a[2], b[2], k)];

// ---------- 2D overlay helpers ----------
const out = document.getElementById('out'), ctx = out.getContext('2d');
function txt(s, x, y, size, fill = '#fff', stroke = '#000', lw = 0.16, scale = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale); ctx.font = `900 ${size}px R, "Noto Color Emoji"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl'; ctx.lineJoin = 'round';
  if (stroke) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowOffsetY = size * 0.06; ctx.shadowBlur = 8; ctx.lineWidth = size * lw; ctx.strokeStyle = stroke; ctx.strokeText(s, 0, 0); ctx.shadowColor = 'transparent'; }
  ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
const sl = rng(21), speedL = Array.from({ length: 40 }, () => [sl() * H, 80 + sl() * 260, sl(), 2 + sl() * 6]);
function speedLines(t, a) { if (a <= 0) return; ctx.save(); for (const [y, len, o, w] of speedL) { const x = ((o + t * 3.5) % 1) * (W + 400) - 200; ctx.globalAlpha = a * 0.55; ctx.fillStyle = '#fff'; ctx.fillRect(W - x, y, len, w); } ctx.restore(); }

// captions: word timing by character weight
const SWAP = { 'שבע,': '7,', 'תשע,': '9,', 'האחד?': 'ה-1?', 'עשר.': '10.', 'עשר': '10', 'שתיים': '2' };
const HL = ['7,', '9,', 'ה-1?', 'נועם.', 'מספר.', 'כוח.', 'צחקו', 'חבילה', 'פתק', '3:0.', '10.', '10', 'כולם.', 'כולם,', 'גול!', 'יחזור.', 'בתגובות.', 'כוח'];
const capWords = [];
LINES.forEach((line, i) => {
  if (i === 9) return;
  let words = line.split(' ').map(w => SWAP[w] || w);
  const j = words.indexOf('שלוש'); if (j >= 0) words.splice(j, 2, '3:0.');
  const chunks = []; for (let k = 0; k < words.length; k++) { let w = words[k]; if (w.replace(/[^\u0590-\u05FF0-9]/g, '').length <= 2 && k + 1 < words.length && !/[.,?!]$/.test(w)) { w = w + ' ' + words[++k]; } chunks.push(w); }
  const tot = chunks.reduce((a, c) => a + c.length + 2, 0); let acc = 0;
  for (const c of chunks) { const a = TL.S[i] + TL.D[i] * acc / tot; acc += c.length + 2; capWords.push([a, TL.S[i] + TL.D[i] * acc / tot + 0.12, c, i]); }
});

// ---------- scenes ----------
const S = TL.S;
const scenes = [
  // 0 hook: row of powered kids
  (u, t) => { setEnv(false); const row = [[n7, -3.4], [n9, -1.7], [gk, 0], [m1, 1.7], [m2, 3.4]];
    row.forEach(([c, x], i) => put(c, x, -3.3, 0, { face: i < 3 ? 'happy' : 'neutral', y: Math.abs(Math.sin(t * 3 + i)) * 0.04, up: i === 0 ? sm(seg(u, 2.6, 2.9)) * 0.5 : 0 }));
    const k = eo(seg(u, 0.1, 3.4)); cam(L3([-3.4, 1.75, -1.6], [0, 2.4, 6.2], k), L3([-3.4, 1.65, -3.3], [0, 1.45, -3.3], k)); },
  // 1 seven dash
  (u, t) => { setEnv(false); let x = -9, z = 3.2, rot = Math.PI / 2, w = 0;
    if (u > 0.8 && u < 1.6) { x = lerp(-9, 34, seg(u, 0.8, 1.5)); w = 1; } else if (u >= 1.6 && u < 2.0) x = 60;
    else if (u >= 2.0) { x = lerp(30, -30, seg(u, 2.0, 2.6)); z = 5.2; rot = -Math.PI / 2; w = 1; }
    put(n7, x, z, rot, { walk: w, phase: t * 22, face: 'determined', tilt: -0.1 });
    [[n9, -2.5], [gk, -0.8], [m1, 1.0], [m2, 2.7]].forEach(([c, nx], i) => { const ang = clamp(Math.atan2(x - nx, z + 3.3), -1.3, 1.3); put(c, nx, -3.4, ang, { face: u > 0.9 ? 'surprised' : 'neutral' }); });
    const lx = clamp(x, -4, 4); cam([lx * 0.3, 1.0, 10.5], [lx, 1.4, 1.5]); },
  // 2 nine never misses
  (u, t) => { setEnv(false); put(n9, 4, 3, Math.PI / 2, { kick: seg(u, 0.9, 1.6), face: u > 2 ? 'happy' : 'determined', up: sm(seg(u, 2.1, 2.4)) });
    const bk = seg(u, 1.13, 1.7); ball.visible = true; ball.position.set(...(bk < 1 ? arc([4.7, 0.22, 3], [15.6, 1.25, 3.5], bk, 0.9) : [15.7 - 0.2 * seg(u, 1.7, 2.3), lerp(1.25, 0.22, seg(u, 1.7, 2.1)), 3.5])); ball.rotation.z = -u * 10;
    streetGoal.back.position.x = streetGoal.d + Math.max(0, Math.sin(seg(u, 1.7, 2.2) * Math.PI)) * 0.35;
    put(m2, 8, -3.3, 0.6, { face: u > 1.8 ? 'surprised' : 'neutral' }); put(m1, 9.5, -3.6, 0.2, { face: u > 1.8 ? 'surprised' : 'neutral' });
    cam(L3([0.4, 2.3, 6.8], [1.0, 2.4, 7.4], sm(seg(u, 0, 3.5))), [10, 1.0, 3]); },
  // 3 keeper
  (u, t) => { setEnv(false); const save = seg(u, 0.75, 1.05);
    put(gk, 14.2, 3, -Math.PI / 2, { y: Math.sin(save * Math.PI) * 0.5, spread: u < 1.1 ? sm(save) : 0, fwd: u >= 1.1 ? 1 : 0, face: u > 1.1 ? 'happy' : 'determined', roll: Math.sin(save * Math.PI) * -0.3 });
    put(n9, 6, 3, Math.PI / 2, { kick: seg(u, 0.2, 0.9), face: u > 1.2 ? 'surprised' : 'determined' });
    const bk = seg(u, 0.43, 0.95); ball.visible = true; ball.position.set(...(bk < 1 ? arc([6.7, 0.22, 3], [13.75, 1.5, 3.0], bk, 0.5) : [13.65, 1.45, 3.0])); ball.rotation.z = -Math.min(u, 0.95) * 10;
    if (u < 2.2) cam([2.6, 2.4, 7.4], [12.5, 1.1, 3]); else { const k = sm(seg(u, 2.2, 4.3)); cam(L3([11.0, 1.7, 3.6], [12.2, 1.85, 3.25], k), [14.2, 1.8, 3]); } },
  // 4 then there's noam
  (u, t) => { setEnv(false); const hx = lerp(-6.5, -4.2, u / 1.9); put(hero, hx, -3.3, Math.PI / 2, { walk: 1, phase: t * 9, tilt: 0.12 });
    cam([hx + 3.4, 2.2, 3.2], [hx, 1.6, -3.3]); },
  // 5 no number no power
  (u, t) => { setEnv(false); const fall = sm(seg(u, 2.7, 3.05)); put(hero, -0.7, 2.2, Math.PI / 2, { kick: seg(u, 2.0, 2.85), fall, face: u < 2.6 ? 'neutral' : u < 3.1 ? 'surprised' : 'sad', up: fall * 0.3 });
    ball.visible = true; ball.position.set(0.1 + seg(u, 2.35, 2.8) * 0.15, 0.22, 2.2);
    if (u < 1.9) cam([0.3, 1.75, 3.9], [-0.7, 1.6, 2.2]); else cam([-1.6, 2.6, 8.8], [-2.0, 0.5, 2.2]); },
  // 6 everyone laughed
  (u, t) => { setEnv(false); const tr = u < 1.5;
    if (tr) { const fall = sm(seg(u, 0.75, 1.05)); put(hero, -0.7, 2.2, Math.PI / 2, { kick: seg(u, 0.1, 0.95), fall, face: fall > 0.3 ? 'sad' : 'determined' }); ball.visible = true; ball.position.set(0.1, 0.22, 2.2); cam([-1.6, 2.6, 8.8], [-2.0, 0.5, 2.2]); }
    else { put(hero, 0, 2.6, 0, { sit: 1, face: 'sad', tilt: 0.35 }); cam(L3([0, 1.2, 5.6], [0, 1.15, 4.6], seg(u, 1.5, 4)), [0, 1.35, 1.2]); }
    if (!tr) [[n7, -1.9, 0.6], [n9, 1.9, 0.6], [gk, 0, -0.3]].forEach(([c, x, z], i) => put(c, x, z, Math.atan2(0 - x, 2.6 - z), { point: 1, face: 'laugh', tilt: -0.15 + Math.sin(t * 16 + i) * 0.05, y: Math.abs(Math.sin(t * 14 + i)) * 0.06 })); },
  // 7 night: package left at the door
  (u, t) => { setEnv(true); const away = seg(u, 1.4, 4.3);
    put(myst, lerp(-4.3, 3, away), lerp(-10.8, -7.5, away), away > 0 ? Math.atan2(7.3, 3.3) : Math.PI, { walk: away > 0 && away < 1 ? 1 : 0, phase: t * 7 });
    pkg.visible = true; pkg.position.set(-4.3, 0, -11.6); pkg.rotation.y = 0.2; lid.position.set(0, 1.08, 0); lid.rotation.set(0, 0, 0); pkg.scale.setScalar(1);
    const k = sm(seg(u, 0, 4.3)); cam(L3([-1.5, 2.3, 5], [-3.2, 1.8, -5], k), [-4.3, 1.0, -11.4]); },
  // 8 no name, only a note
  (u, t) => { setEnv(true); pkg.visible = true; pkg.position.set(-4.3, 0, -11.6); pkg.rotation.y = 0.2; lid.position.set(0, 1.08, 0); lid.rotation.set(0, 0, 0); pkg.scale.setScalar(1);
    const a = lerp(0.9, -0.4, sm(seg(u, 0, 3.6))), r = lerp(2.6, 1.6, sm(seg(u, 0, 3.6))); cam([-4.3 + Math.sin(a) * r, lerp(1.8, 2.4, seg(u, 0, 3.6)), -11.6 + Math.cos(a) * r], [-4.3, 0.9, -11.6]); },
  // 9 the note text
  (u, t) => { setEnv(true); pkg.visible = true; pkg.position.set(-4.3, 0, -11.6); pkg.rotation.y = 0.2; lid.position.set(0, 1.08, 0); lid.rotation.set(0, 0, 0); pkg.scale.setScalar(1); cam([-4.1, 2.6, -11.0], [-4.3, 1.1, -11.6]); },
  // 10 match day, losing 3:0
  (u, t) => { setEnv(false, X0); updCrowd(t, 0.2);
    put(hero, X0 - 1.5, 0.5, 0.3, { face: 'sad', tilt: 0.4 }); put(m1, X0 - 3.2, -0.6, 0.5, { face: 'sad', tilt: 0.35 }); put(m2, X0 + 0.2, -1.2, -0.2, { face: 'sad', tilt: 0.35 });
    put(n7, X0 + 4, 1.5, -0.6, { up: 1, face: 'laugh', y: Math.abs(Math.sin(t * 7)) * 0.5 }); put(n9, X0 + 5.5, -0.5, -0.9, { up: 1, face: 'laugh', y: Math.abs(Math.sin(t * 7 + 1)) * 0.5 });
    put(gk, X0 + 19.2, 0, -Math.PI / 2, { face: 'happy', spread: 0.5 });
    const k = sm(seg(u, 0, 4.2)); cam(L3([X0 - 5, 6.5, 15], [X0 - 1.5, 3.6, 9.5], k), [X0 + 0.5, 1, 0]); },
  // 11 opens the package: number 10
  (u, t) => { setEnv(false, X0); updCrowd(t, 0.1); const fx = TL.D[11] * 0.86; const hx = X0 - 6, hz = 8;
    const on = u >= fx + 0.05; wear10(on);
    put(hero, hx, hz, on ? sm(seg(u, fx + 0.1, fx + 0.9)) * Math.PI * 2 : 0, { face: u < 0.8 ? 'sad' : u < fx ? 'surprised' : 'happy', tilt: u < 0.6 ? 0.35 : 0.05, up: sm(seg(u, fx + 0.9, fx + 1.2)) });
    pkg.visible = u < fx + 0.3; pkg.position.set(hx + 0.1, 0, hz + 1.4); pkg.rotation.y = 0.3; const lo = seg(u, 0.6, 1.1); lid.position.set(lo * 1.4, 1.08 + lo * 3 - lo * lo * 1.5, lo * 0.4); lid.rotation.set(lo * 2, 0, -lo * 3); pkg.scale.setScalar(1 - sm(seg(u, fx, fx + 0.25)));
    sparks(t, u < fx ? [hx + 0.1, 0.6, hz + 1.4] : [hx, 0.2, hz], seg(u, 0.6, 0.9) * (1 - seg(u, fx + 1.6, fx + 2.2)));
    const k = sm(seg(u, 0, 4.8)); cam(L3([hx - 1.8, 1.7, hz + 5.8], [hx + 1.3, 2.0, hz + 5.2], k), [hx, lerp(1.0, 1.5, k), hz]); },
  // 12 ten gives you all powers
  (u, t) => { setEnv(false, X0); wear10(true); updCrowd(t, 0.3); put(hero, X0, 0, 0, { face: 'determined', y: 0.05 * Math.sin(t * 3) });
    aura.visible = true; aura.position.set(X0, 1.5, -0.4); aura.scale.setScalar(4.5 + Math.sin(t * 8) * 0.3); aura.material.opacity = 0.75 * seg(u, 0, 0.5);
    sparks(t, [X0, 0, 0], 1);
    const a = lerp(0.9, -0.5, sm(seg(u, 0, 4.8))); cam([X0 + Math.sin(a) * 4.6, 0.9, Math.cos(a) * 4.6], [X0, 1.55, 0]); },
  // 13 passes everyone and shoots
  (u, t) => { setEnv(false, X0); wear10(true); updCrowd(t, 0.6); const hx = lerp(X0 + 3, X0 + 15, seg(u, 0, 1.6));
    put(hero, hx, 0, Math.PI / 2, { walk: u < 1.6 ? 1 : 0, phase: t * 20, kick: seg(u, 1.55, 2.2), face: 'determined' });
    [[n7, X0 + 8, 0.6], [n9, X0 + 11.5, -0.5]].forEach(([c, x, z]) => { const pass = seg(u, (x - X0 - 3) / 12 * 1.6, (x - X0 - 3) / 12 * 1.6 + 0.35); put(c, x, z, -Math.PI / 2 + pass * 5, { fall: sm(seg(pass, 0.4, 1)), face: 'surprised', spread: pass }); });
    const bk = seg(u, 1.82, 3.0); ball.visible = true; ball.position.set(...(u < 1.82 ? [Math.min(hx + 0.7, X0 + 15.6), 0.22, 0] : arc([X0 + 15.6, 0.22, 0], [X0 + 21.3, 1.7, 1.9], eo(bk), 0.5))); ball.rotation.z = -u * 14;
    const dive = sm(seg(u, 2.2, 2.9)); put(gk, X0 + 19.3, -dive * 1.2, -Math.PI / 2, { y: Math.sin(dive * Math.PI) * 0.7, roll: dive * 1.3, spread: dive, face: 'surprised' });
    goalR.back.position.x = goalR.d + Math.max(0, Math.sin(seg(u, 2.95, 3.3) * Math.PI)) * 0.45;
    if (u < 1.85) cam([hx - 0.6, 2.3, 7.8], [hx + 0.9, 1.0, 0]); else cam(L3([X0 + 23.6, 1.4, 0.8], [X0 + 23.9, 1.3, 0.9], seg(u, 1.85, 3.2)), [X0 + 16, 1.0, 0]); },
  // 14 GOAL
  (u, t) => { setEnv(false, X0); wear10(true); updCrowd(t, 1); confetti(t, X0 + 15, -1);
    ball.visible = true; ball.position.set(X0 + 21.4, 0.22, 1.9); goalR.back.position.x = goalR.d + 0.1 * Math.max(0, 1 - u * 2);
    put(hero, X0 + 15, 0.5, 0.5, { up: 1, face: 'happy', y: Math.abs(Math.sin(t * 7)) * 0.7 });
    put(m1, lerp(X0 + 9, X0 + 13.4, sm(seg(u, 0, 0.9))), 1.6, 1.0, { up: u > 0.9 ? 1 : 0, walk: u < 0.9 ? 1 : 0, phase: t * 16, face: 'happy', y: u > 0.9 ? Math.abs(Math.sin(t * 7 + 1)) * 0.6 : 0 });
    put(m2, lerp(X0 + 9, X0 + 16.4, sm(seg(u, 0, 1.0))), -1.2, -0.2, { up: u > 1 ? 1 : 0, walk: u < 1 ? 1 : 0, phase: t * 16, face: 'happy', y: u > 1 ? Math.abs(Math.sin(t * 7 + 2)) * 0.6 : 0 });
    put(gk, X0 + 18.3, -1.6, -1.2, { fall: 1, face: 'sad' });
    const k = sm(seg(u, 0, 2.6)); cam(L3([X0 + 11.5, 2.2, 7], [X0 + 12.5, 3.0, 8.5], k), [X0 + 15, 1.4, 0]); },
  // 15 cliffhanger: the sender is watching
  (u, t) => { setEnv(true, X0); crowdB.visible = crowdH.visible = false;
    pkg.visible = true; pkg.position.set(X0 - 6, 0, 9.4); pkg.rotation.y = 0.3; lid.position.set(1.2, 0.09, 0.6); lid.rotation.set(0, 0.5, 0); pkg.scale.setScalar(1);
    put(myst, X0 + 2, -19.1, 0, { y: 2.4, tilt: Math.sin(t) * 0.05 });
    if (u < 2.4) cam(L3([X0 - 4.4, 1.8, 12], [X0 - 5.3, 1.6, 10.9], sm(seg(u, 0, 2.4))), [X0 - 6, 0.6, 9.4]); else { const k = sm(seg(u, 2.4, 5.2)); cam(L3([X0 + 2, 5.2, -9], [X0 + 2, 5.0, -16.6], k), [X0 + 2, 4.95, -19.1]); } },
  // 16 end card
  (u, t) => { setEnv(false, X0); wear10(true); updCrowd(t, 0.8); confetti(t, X0, 0);
    put(hero, X0, 0, Math.PI, { up: 0.35 + 0.1 * Math.sin(t * 3), face: 'happy' });
    put(m1, X0 - 2.3, -1.5, Math.PI - 0.3, { up: 1, face: 'happy', y: Math.abs(Math.sin(t * 6)) * 0.4 }); put(m2, X0 + 2.3, -1.5, Math.PI + 0.3, { up: 1, face: 'happy', y: Math.abs(Math.sin(t * 6 + 1)) * 0.4 });
    const k = sm(seg(u, 0, 6.5)); cam(L3([X0 - 0.5, 2.9, 4.6], [X0 + 0.3, 2.6, 3.4], k), [X0, 1.75, 0]); },
];

window.DUR = TL.total;
window.renderAt = function (t) {
  for (const c of chars) c.root.visible = false;
  pkg.visible = ball.visible = spark.visible = conf.visible = aura.visible = false; crowdB.visible = crowdH.visible = true;
  streetGoal.back.position.x = streetGoal.d; goalR.back.position.x = goalR.d; wear10(false);
  let si = 0; for (let i = 0; i < S.length; i++) if (t >= S[i]) si = i;
  const u = t - S[si];
  scenes[si](u, t);
  renderer.render(scene, camera);

  // ---- 2D ----
  let shake = 0; const gS = S[14]; if (t > gS - 0.05 && t < gS + 0.6) shake = (1 - (t - gS) / 0.6) * 18;
  ctx.save(); if (shake > 0) ctx.translate(Math.sin(t * 90) * shake, Math.cos(t * 70) * shake);
  ctx.drawImage(renderer.domElement, -20, -20, W + 40, H + 40); ctx.restore();
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.38)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (si === 1) speedLines(t, (u > 0.8 && u < 1.55) || (u > 2.0 && u < 2.6) ? 1 : 0);
  if (si === 13) speedLines(t, u < 1.6 ? 0.8 : 0);
  const fx = S[11] + TL.D[11] * 0.86; for (const [f, d] of [[fx, 0.35], [S[14] - 0.05, 0.3]]) { const a = t < f ? seg(t, f - 0.12, f) : 1 - seg(t, f, f + d); if (a > 0) { ctx.fillStyle = `rgba(255,252,235,${a})`; ctx.fillRect(0, 0, W, H); } }
  if (si === 10) { const k = eo(seg(u, 0.2, 0.6)); ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = 'rgba(10,16,32,.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - 330, 250 - (1 - k) * 60, 660, 130, 30); ctx.fill(); ctx.restore(); if (k > 0) { txt('נועם', W / 2 + 210, 315, 54, '#fff', null); txt('0 : 3', W / 2, 315, 86, '#fff', null); txt('הכוחות', W / 2 - 205, 315, 54, '#ff8a8a', null); } }
  if (si === 12) { const base = S[12] + TL.D[12] * 0.55; [['7', 250, 760, '#ff4d6d'], ['9', 830, 760, '#ff4d6d'], ['1', 540, 470, '#4ade80']].forEach(([n, x, y, c], i) => { const a = base + i * 0.35, k = eo(seg(t, a, a + 0.2)), m = sm(seg(t, S[13] - 0.6, S[13] - 0.15)); if (k > 0 && m < 1) txt(n, lerp(x, 540, m), lerp(y, 1000, m), 220 * (1 - m * 0.7), c, '#000', 0.14, k); }); }
  if (si === 9) { const k = eo(seg(u, 0, 0.35)); ctx.fillStyle = `rgba(5,8,20,${0.6 * k})`; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(W / 2, 900); ctx.rotate(-0.05); ctx.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k); ctx.globalAlpha = k; ctx.fillStyle = '#fbf6e8'; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.fillRect(-400, -260, 800, 520); ctx.shadowColor = 'transparent'; ctx.restore();
    if (k > 0.05) { txt('אל תפתח', W / 2, 830, 118 * (0.8 + 0.2 * k), '#7a1020', null, 0, 1, -0.05); txt('לפני המשחק הגדול.', W / 2 + 8, 990, 82 * (0.8 + 0.2 * k), '#2a2a2a', null, 0, 1, -0.05); } }
  if (si === 14) { const k = eo(seg(u, 0, 0.25)); txt('גוווול!!!', W / 2, 640, 210, '#ffd400', '#000', 0.14, 0.4 + 0.6 * k + 0.05 * Math.sin(t * 20), -0.06); }
  let cw = null; for (const c of capWords) if (t >= c[0] && t < c[1]) cw = c;
  if (si !== 9 && si !== 14 && cw) { const [a, b, s] = cw;
    const p = eo(seg(t, a, a + 0.13)); const hl = s.split(' ').some(w => HL.includes(w));
    txt(s, W / 2, si === 16 ? 1470 : 1150, s.length > 9 ? 96 : 108, '#fff', '#111', 0.13, 0.6 + 0.4 * p + 0.08 * Math.sin(p * Math.PI));
  }
  if (t < S[1]) { const k = eo(seg(t, 0.1, 0.5)); ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.roundRect(W / 2 - 160, 260, 320, 100, 24); ctx.fill(); ctx.restore(); txt('חלק 1', W / 2, 313, 70, '#fff', null, 0, k); }
  if (si === 16) { const k = eo(seg(u, 0.2, 0.6)), k2 = eo(seg(u, 0.5, 0.9)), k3 = eo(seg(u, 1.0, 1.4));
    const g2 = ctx.createLinearGradient(0, 0, 0, 760); g2.addColorStop(0, `rgba(0,0,0,${0.55 * k})`); g2.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, 760);
    txt('PRIME JERSEY', W / 2, 300, 118, '#fff', '#000', 0.14, k);
    ctx.save(); ctx.globalAlpha = k2; ctx.translate(W / 2, 450); ctx.scale(0.7 + 0.3 * k2, 0.7 + 0.3 * k2); ctx.fillStyle = '#ffd400'; ctx.beginPath(); ctx.roundRect(-290, -72, 580, 144, 72); ctx.fill(); ctx.restore();
    if (k2 > 0) txt('3+1 מתנה 🎁', W / 2, 456, 92 * (0.7 + 0.3 * k2), '#111', null);
    if (k3 > 0) txt('לינק בביו 👕', W / 2, 600, 80, '#fff', '#000', 0.16, 0.6 + 0.4 * k3);
  }
  return out.toDataURL('image/jpeg', 0.92);
};
window.ready = true;
