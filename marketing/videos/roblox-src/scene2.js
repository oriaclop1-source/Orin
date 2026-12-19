import * as THREE from 'three';
await document.fonts.load('900 100px R', 'אב10'); await document.fonts.load('900 100px R', 'PRIME NOAM');
const WORDS = await (await fetch('words.json')).json();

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
const cam = (p, l) => { camera.position.set(...p); camera.lookAt(...l); };
const arc = (a, b, k, h) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * h, lerp(a[2], b[2], k)];


// ================= HUSS story =================
// beanie for hero
{ const bM = M(0x1d47b8, 0.9), h = hero.head;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.7, 0.62, 32), bM); top.position.y = 0.62; top.castShadow = true; h.add(top);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.66, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), bM); dome.position.y = 0.92; h.add(dome);
  const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.26, 32), M(0x1a3f9e, 0.9)); fold.position.y = 0.42; h.add(fold);
  const st = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: ctex(64, 64, g => { g.fillStyle = '#ffd400'; star(g, 32, 34, 30, 12, -Math.PI / 2); }), transparent: true })); st.position.set(0, 0.52, 0.735); h.add(st); }
const kevin = makeChar({ skin: 0xe0ac69, shirt: { kit: 'arsenal', num: '7' }, pants: 0xf2f2f2, hair: 0x111111 });
const linda = makeChar({ skin: 0xf1c27d, shirt: { kit: 'juve', num: '11' }, pants: 0x2f3b66, hair: 0xe8b83a, long: true });
const granny = makeChar({ skin: 0xf3d1a8, shirt: { kit: 'united', num: '9' }, pants: 0x55505a, hair: 0xd9d9d9, long: true });
{ const gm = M(0x111111, 0.4); for (const sx of [-0.28, 0.28]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 24), gm); r.position.set(sx, 0.05, 0.64); granny.head.add(r); } box(0.2, 0.04, 0.04, gm, 0, 0.05, 0.64, granny.head); }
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
// guitar
const guitar = new THREE.Group(); { const gw = M(0x8a4b22, 0.5); const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.25, 24), gw); b1.rotation.x = Math.PI / 2; guitar.add(b1); const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.25, 24), gw); b2.rotation.x = Math.PI / 2; b2.position.set(0.55, 0.15, 0); guitar.add(b2); box(1.6, 0.16, 0.12, M(0x3a2414), 1.5, 0.35, 0, guitar); const hole = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), M(0x1a1a1a)); hole.position.set(0.1, 0, 0.13); guitar.add(hole); guitar.position.set(-0.2, 2.7, 0.75); guitar.rotation.z = 0.35; kevin.g.add(guitar); }

// basketball
const bbT = ctex(256, 128, g => { g.fillStyle = '#e8741c'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#2a1408'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 64); g.lineTo(256, 64); g.moveTo(64, 0); g.lineTo(64, 128); g.moveTo(192, 0); g.lineTo(192, 128); g.stroke(); g.beginPath(); g.ellipse(128, 64, 40, 64, 0, 0, 7); g.stroke(); });
const bball = new THREE.Mesh(new THREE.SphereGeometry(0.27, 32, 20), new THREE.MeshStandardMaterial({ map: bbT, roughness: 0.7 })); bball.castShadow = true; scene.add(bball);
// court on the pitch
const XC = X0, court = new THREE.Group(); scene.add(court);
box(30, 0.06, 16, M(0x2f5fbf, 0.6), XC, 0.07, 0, court);
for (const sx of [-1, 1]) { box(5.6, 0.065, 4.8, M(0xe8741c, 0.6), XC + sx * 12.2, 0.075, 0, court); const arcM = new THREE.Mesh(new THREE.RingGeometry(6.6, 6.75, 48, 1, sx > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI), lineM); arcM.rotation.x = -Math.PI / 2; arcM.position.set(XC + sx * 14.6, 0.11, 0); court.add(arcM); }
box(0.12, 0.07, 16, lineM, XC, 0.11, 0, court); { const r = new THREE.Mesh(new THREE.RingGeometry(1.8, 1.92, 48), lineM); r.rotation.x = -Math.PI / 2; r.position.set(XC, 0.115, 0); court.add(r); }
function hoop(x, dir) { const g = new THREE.Group(); g.position.set(x, 0, 0); court.add(g); box(0.25, 4.2, 0.25, M(0x555a66, 0.4), dir * 1.4, 2.1, 0, g); box(0.15, 1.3, 2.0, M(0xffffff, 0.3), dir * 1.0, 3.6, 0, g); box(0.16, 0.5, 0.7, M(0xd8322a, 0.4), dir * 0.99, 3.4, 0, g);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.04, 8, 24), M(0xe8741c, 0.3)); rim.rotation.x = Math.PI / 2; rim.position.set(dir * 0.5, 3.1, 0); g.add(rim);
  const net = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.26, 0.55, 16, 1, true), new THREE.MeshBasicMaterial({ map: netT, transparent: true, side: THREE.DoubleSide, depthWrite: false })); net.position.set(dir * 0.5, 2.8, 0); g.add(net); return [x + dir * 0.5, 3.1, 0]; }
const RIM = hoop(XC + 14.2, -1); hoop(XC - 14.2, 1);
const banner = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.8), new THREE.MeshBasicMaterial({ map: ctex(1024, 132, g => { g.fillStyle = '#ffd400'; g.fillRect(0, 0, 1024, 132); g.fillStyle = '#d8322a'; g.font = '900 92px R'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SUMMER PARTY', 512, 70); }) })); banner.position.set(XC, 5.6, -18.2); scene.add(banner);
// bunting + party lights
const flagCols = [0xff4d6d, 0xffd400, 0x4ade80, 0x7cc0f2, 0xc084fc, 0xff8a1f];
const party = new THREE.Group(); scene.add(party);
function bunting(x0, x1, y, z, n) { for (let i = 0; i < n; i++) { const k = i / (n - 1), x = lerp(x0, x1, k), yy = y - Math.sin(k * Math.PI) * 0.6; const f = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 3), new THREE.MeshBasicMaterial({ color: flagCols[i % 6] })); f.position.set(x, yy - 0.22, z); f.rotation.z = Math.PI; party.add(f); } }
const lightBulbs = [];
function lights(x0, x1, y, z, n) { for (let i = 0; i < n; i++) { const k = i / (n - 1); const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: flagCols[i % 6] })); b.position.set(lerp(x0, x1, k), y - Math.sin(k * Math.PI) * 0.5, z); party.add(b); lightBulbs.push(b); } }
for (const hx of [-31, -19, -7, 5, 17, 29]) { bunting(hx - 4.5, hx + 4.5, 4.6, -12.2, 12); lights(hx - 4.5, hx + 4.5, 6.2, -12.3, 16); }
const courtParty = new THREE.Group(); scene.add(courtParty); for (let i = 0; i < 3; i++) { for (let k = 0; k < 18; k++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.5, 3), new THREE.MeshBasicMaterial({ color: flagCols[(k + i) % 6] })); f.position.set(XC - 18 + k * 2.1, 6.8 - Math.sin(k / 17 * Math.PI) * 0.8, -12 + i * 0.01); f.rotation.z = Math.PI; courtParty.add(f); } }
// pool, pizza table, fishbowl
const pool = new THREE.Group(); scene.add(pool); box(6.4, 0.25, 4.0, M(0xf1efe8, 0.6), 17, 0.12, -8.3, pool); box(5.8, 0.27, 3.4, new THREE.MeshStandardMaterial({ color: 0x3fb8e8, roughness: 0.1, metalness: 0.1, emissive: 0x0a4a6a, emissiveIntensity: 0.6 }), 17, 0.14, -8.3, pool);
const floatRing = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.15, 12, 24), M(0xff4d6d, 0.5)); floatRing.rotation.x = Math.PI / 2; floatRing.position.set(18.6, 0.35, -7.6); pool.add(floatRing);
const pizzaT = ctex(256, 256, g => { g.fillStyle = '#d99a3e'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#e8c24a'; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.fill(); g.fillStyle = '#c0392b'; for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 30 + (i * 37) % 70; g.beginPath(); g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 12, 0, 7); g.fill(); } });
const pizzaG = new THREE.Group(); scene.add(pizzaG); box(3.2, 0.15, 2.0, M(0x8a5a33), -19, 1.3, -8.0, pizzaG); for (const [lx, lz] of [[-1.4, -0.8], [1.4, -0.8], [-1.4, 0.8], [1.4, 0.8]]) box(0.15, 1.3, 0.15, M(0x6a4528), -19 + lx, 0.65, -8 + lz, pizzaG);
for (const px of [-19.8, -18.2]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.06, 32), [M(0xd99a3e), new THREE.MeshStandardMaterial({ map: pizzaT }), M(0xd99a3e)]); p.position.set(px, 1.41, -8); pizzaG.add(p); }
const fishG = new THREE.Group(); scene.add(fishG); box(2.0, 0.15, 1.4, M(0xf1efe8), 5, 1.3, -8.0, fishG); for (const [lx, lz] of [[-0.85, -0.55], [0.85, -0.55], [-0.85, 0.55], [0.85, 0.55]]) box(0.12, 1.3, 0.12, M(0xd8d2c4), 5 + lx, 0.65, -8 + lz, fishG);
const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 20), new THREE.MeshStandardMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.35, roughness: 0.05 })); bowl.position.set(5, 1.85, -8); fishG.add(bowl);
const fish = new THREE.Group(); { const fb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10), M(0xff8a1f, 0.4)); fb.scale.set(1.4, 1, 0.7); fish.add(fb); const tail = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.18, 3), M(0xff8a1f, 0.4)); tail.rotation.z = Math.PI / 2; tail.position.x = -0.23; fish.add(tail); const fhat = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 12), new THREE.MeshStandardMaterial({ map: hatT })); fhat.position.y = 0.17; fish.add(fhat); } fish.position.set(5, 1.85, -8); fishG.add(fish);

// ---------- helpers ----------
const out = document.getElementById('out'), ctx = out.getContext('2d');
function txt(s, x, y, size, fill = '#fff', stroke = '#000', lw = 0.16, scale = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale); ctx.font = `900 ${size}px R, "Noto Color Emoji"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl'; ctx.lineJoin = 'round';
  if (stroke) { ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowOffsetY = size * 0.05; ctx.shadowBlur = 10; ctx.lineWidth = size * lw; ctx.strokeStyle = stroke; ctx.strokeText(s, 0, 0); ctx.shadowColor = 'transparent'; }
  ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
function dance(c, x, z, rot, t, i = 0, o = {}) { const b = Math.sin(t * 8 + i); put(c, x, z, rot + Math.sin(t * 3 + i) * 0.35, { up: 0.55 + 0.45 * b, y: Math.abs(Math.sin(t * 8 + i)) * 0.18, face: 'happy', tilt: -0.1, ...o }); c.la.rotation.z -= b * 0.4; c.ra.rotation.z -= b * 0.4; }
function hats(on, list = cast) { for (const c of list) c.hat.visible = on; }
function dribble(c, x, z, rot, t, o = {}) { const ph = t * 7.5; put(c, x, z, rot, { walk: o.walk || 0, phase: t * 9, face: o.face || 'determined', ...o }); c.ra.rotation.x = -0.9 + Math.sin(ph) * 0.3; const d = Math.abs(Math.cos(ph)); const fx = Math.sin(rot), fz = Math.cos(rot), rx = Math.cos(rot), rz = -Math.sin(rot); bball.visible = true; bball.position.set(x + fx * 0.55 + rx * 0.75, 0.27 + d * 1.0, z + fz * 0.55 + rz * 0.75); bball.rotation.x = ph; }
let partyOn = false;
function env(night, cx, lightsOn, windows = night ? 0.9 : 0) { setEnv(night, cx); party.visible = lightsOn; glass.emissiveIntensity = windows; if (lightsOn) lightBulbs.forEach((b, i) => b.visible = true); }
const W2 = (a) => WORDS.find(w => w[2] === a);

// ---------- shots: [start, fn(u, t)] ----------
const HX = 3; // hero home spot on street
const SH = [
  [0.0, (u, t) => { env(true, 0, true); hats(true); dance(kevin, -18, -8.5, 0, t, 0); dance(linda, -20.5, -8.2, 0.3, t, 1); dance(extras[0], 16, -7.0, 0, t, 2); dance(extras[1], 18.5, -7.3, -0.3, t, 3); dance(extras[2], 4.5, -7.2, 0.2, t, 4); dance(extras[3], 7, -7.6, -0.2, t, 5);
    const k = sm(seg(u, 0, 2.3)); cam([lerp(-14, -2, k), lerp(9, 5.5, k), 16], [lerp(-10, 0, k), 2, -8]); }],
  [2.3, (u, t) => { env(true, 0, false); hats(false); put(hero, HX, -3.2, 0.2, { face: 'neutral' }); cam([HX + 0.4, 2.35, 0.5], [HX, 2.1, -3.2]); }],
  [3.35, (u, t) => { env(true, 0, false); dribble(hero, HX, 2.5, 0.6, t); cam([HX + 2.4, 1.6, 6.4], [HX, 1.3, 2.5]); }],
  [4.75, (u, t) => { env(true, 0, true); hats(true); [kevin, linda, extras[4], extras[5], extras[6]].forEach((c, i) => dance(c, -10 + i * 1.6, -7.5 - (i % 2), 0, t, i)); const k = sm(seg(u, 0, 2.7)); cam([lerp(-12, -6, k), 2.4, 2], [-7, 2.2, -9]); }],
  [7.45, (u, t) => { env(true, 0, true); hats(true); pool.visible = true; [extras[0], extras[1], linda].forEach((c, i) => dance(c, 15.5 + i * 1.4, -8.3 + (i % 2) * 0.6, 0.2, t, i, { y: -0.75 + Math.abs(Math.sin(t * 6 + i)) * 0.2 })); dance(kevin, 13.2, -6.2, 0.6, t, 3); cam([13.5, 4.2, 0.2], [17, 0.6, -8]); }],
  [8.4, (u, t) => { env(true, 0, true); hats(true); [extras[2], extras[3], granny].forEach((c, i) => dance(c, -20.4 + i * 1.4, -6.6, 0, t, i)); cam([-19, 3.8, -1.2], [-19, 1.4, -7.8]); }],
  [9.45, (u, t) => { env(true, 0, true); hats(true); put(mayor, 7.2, -8.6, -0.5, { face: 'happy', up: 0.6 }); dance(extras[4], 2.9, -8.7, 0.4, t, 1); fish.position.set(5 + Math.sin(t * 2) * 0.2, 1.85 + Math.sin(t * 5) * 0.05, -8); fish.rotation.y = Math.cos(t * 2) > 0 ? 0 : Math.PI; const k = sm(seg(u, 0, 2.4)); cam([lerp(5.0, 5.0, k), lerp(2.5, 2.2, k), lerp(-4.6, -5.6, k)], [5, 1.7, -8]); }],
  [12.15, (u, t) => { env(true, 0, true, 0.3); hats(true); const k = sm(seg(u, 0, 2)); cam([lerp(-6, 6, k), 7, 12], [lerp(-6, 6, k), 1, -6]); [kevin, linda, extras[1], extras[2]].forEach((c, i) => dance(c, -6 + i * 4, -7.8, 0, t, i)); }],
  [14.25, (u, t) => { env(true, 0, false); hats(false); put(hero, HX, -3.2, 0, { face: 'surprised', spread: u < 0.8 ? sm(seg(u, 0, 0.3)) * 0.6 : 0 }); cam([HX - 0.3, 2.4, 0.3], [HX, 2.2, -3.2]); }],
  [15.0, (u, t) => { env(true, 0, true); hats(true); for (let i = 0; i < 6; i++) dance(extras[i], -28 + i * 11, -7.5, 0, t, i); const k = sm(seg(u, 0, 2.4)); cam([lerp(-20, 15, k), 12, 18], [lerp(-15, 12, k), 1, -8]); }],
  [17.55, (u, t) => { env(true, 0, true); hats(true, [kevin]); dance(kevin, -7, -7.5, 0, t, 0); cam([-6.4, 2.4, -3.4], [-7, 1.8, -7.5]); }],
  [20.55, (u, t) => { env(true, 0, true); hats(true, [linda]); dance(linda, 17, -7.0, 0, t, 2); cam([17.6, 2.4, -2.9], [17, 1.8, -7]); }],
  [23.15, (u, t) => { env(true, 0, true); hats(true, [granny]); dance(granny, -19, -6.4, 0, t, 1, { y: Math.abs(Math.sin(t * 10)) * 0.25 }); granny.root.rotation.y = t * 4; cam([-14.8, 3.4, -1.2], [-19, 1.7, -6.6]); }],
  [25.65, (u, t) => { env(true, 0, false); hats(false); put(hero, HX, -3.2, 0, { face: 'determined' }); cam([HX + 0.2, 2.35, 0.5], [HX, 2.1, -3.2]); }],
  [26.35, (u, t) => { env(true, 0, false); dribble(hero, HX, 2.5, -0.5, t); cam([HX - 2.0, 1.2, 6.0], [HX, 1.4, 2.5]); }],
  [28.05, (u, t) => { const k = seg(u, 0, 1.5); env(k < 0.5, 0, false); dribble(hero, HX + Math.sin(t * 2) * 2, 2.5, Math.PI / 2 * Math.sign(Math.cos(t * 2)), t, { walk: 1 }); cam([HX, 4, 9.5], [HX, 1, 2.5]); }],
  [29.55, (u, t) => { env(true, 0, false); dribble(hero, HX, 2.5, 0.3, t); cam([HX + 0.5, 0.6, 4.4], [HX, 1.6, 2.5]); }],
  // big party: court
  [31.0, (u, t) => { env(false, X0, false); courtParty.visible = true; updCrowd(t, 0.6); hats(true); cast.forEach((c, i) => dance(c, XC - 9 + i * 1.8, -9.5 - (i % 2), 0, t, i)); const k = sm(seg(u, 0, 2.7)); cam([lerp(XC - 20, XC - 8, k), lerp(14, 9, k), 22], [XC, 1, -3]); }],
  [33.75, (u, t) => { env(false, X0, false); courtParty.visible = true; updCrowd(t, 0.6); hats(true); cast.forEach((c, i) => dance(c, XC - 9 + i * 1.8, -9.5 - (i % 2), 0, t, i)); cam([XC + 6, 3, 8], [XC - 2, 3, -14]); }],
  [36.05, (u, t) => { env(false, X0, false); courtParty.visible = true; updCrowd(t, 0.6); hats(true); cast.slice(0, 6).forEach((c, i) => dance(c, XC - 4.5 + i * 1.8, -9.5, 0, t, i)); const k = sm(seg(u, 0, 1.8)); cam([lerp(XC - 4, XC + 4, k), 2.4, -4.5], [lerp(XC - 4, XC + 4, k), 2.4, -9.5]); }],
  [37.95, (u, t) => { env(false, X0, false); courtParty.visible = true; updCrowd(t, 0.5); hats(true); hats(false, [hero]); put(hero, lerp(XC - 15, XC - 9, seg(u, 0, 1.2)), 2, Math.PI / 2, { walk: u < 1.2 ? 1 : 0, phase: t * 9, face: 'neutral' });
    cast.forEach((c, i) => put(c, XC - 9 + i * 1.8, -9.5 - (i % 2), -0.6, { point: u > 1.0 ? 1 : 0, face: u > 1.0 ? 'laugh' : 'happy', y: u > 1 ? Math.abs(Math.sin(t * 14 + i)) * 0.07 : 0 })); cam([XC - 13, 3, 11], [XC - 6, 1.6, -3]); }],
  [40.05, (u, t) => { env(false, X0, false); courtParty.visible = true; hats(true); put(kevin, XC - 3, -7, -0.8, { point: 1, face: 'laugh', tilt: -0.15 + Math.sin(t * 16) * 0.05 }); put(linda, XC - 1.3, -7.8, -0.9, { face: 'laugh', tilt: -0.2 }); cam([XC - 4.8, 2.4, -3.4], [XC - 2.8, 2.0, -7]); }],
  [42.1, (u, t) => { env(false, X0, false); courtParty.visible = true; updCrowd(t, 0.3); hats(false, [hero]); const k = seg(u, 0, 0.9); put(hero, XC - 8, 2, Math.PI / 2 - 0.5, { face: 'determined', fwd: k > 0.8 ? 1 : 0 }); put(extras[0], XC - 3, -1, -Math.PI / 2 - 0.4, { fwd: k < 0.3 ? 1 : 0, face: 'neutral' }); bball.visible = true; bball.position.set(...(k < 1 ? arc([XC - 3.4, 1.8, -0.8], [XC - 7.5, 1.9, 1.9], k, 0.8) : [XC - 7.4, 1.9, 2.2])); cam([XC - 10.5, 2.4, 6.5], [XC - 6, 1.6, 1]); }],
  [43.75, (u, t) => { env(false, X0, false); courtParty.visible = true; updCrowd(t, 0.2); hats(false, [hero]); const k = seg(u, 0, 0.7); put(hero, XC + 11.5, 0.2, Math.PI / 2, { up: k > 0.2 ? 1 : 0, y: Math.sin(Math.min(1, k * 1.4) * Math.PI) * 0.9, face: 'determined' }); bball.visible = true; bball.position.set(...(k < 1 ? arc([XC + 11.7, 3.0, 0.2], RIM, k, 1.2) : [RIM[0], lerp(3.1, 0.3, seg(u, 0.7, 1.1)), 0])); cam([XC + 8.5, 2.2, 4.5], [XC + 12.6, 2.8, 0]); }],
  [44.55, (u, t) => { env(false, X0, false); courtParty.visible = true; updCrowd(t, 0.1); hats(false, [hero]); const cyc = (u * 1.3) % 1; put(hero, XC + 8 + Math.sin(u) * 1.5, Math.cos(u * 1.3) * 3, Math.PI / 2, { up: cyc > 0.6 ? 1 : 0, face: 'determined', y: cyc > 0.6 ? Math.sin((cyc - 0.6) / 0.4 * Math.PI) * 0.6 : 0 }); bball.visible = true; bball.position.set(...arc([hero.root.position.x + 0.3, 2.6, hero.root.position.z], RIM, cyc, 1.5)); cam([XC + 2, 5, 12], [XC + 10, 1.5, 0]); }],
  [47.05, (u, t) => { env(false, X0, false); courtParty.visible = true; hats(true); cast.slice(0, 6).forEach((c, i) => put(c, XC - 4.5 + i * 1.8, -9.5, 0.4, { face: 'surprised' })); cam([XC, 2.6, -2.6], [XC, 2.0, -9.5]); }],
  [48.15, (u, t) => { env(false, X0, false); courtParty.visible = true; updCrowd(t, 0); hats(true); cast.forEach((c, i) => put(c, XC - 9 + i * 1.8, -9.5 - (i % 2), 0.4, { face: 'surprised' })); const k = sm(seg(u, 0, 1.5)); cam([XC + 12, lerp(4, 6, k), 14], [XC, 2, -10]); }],
  [49.75, (u, t) => { env(false, X0, false); courtParty.visible = true; hats(true, [kevin]); hats(false, [hero]); const k = sm(seg(u, 0, 1.3)); put(kevin, lerp(XC + 4, XC + 7.6, k), 0.4, Math.PI / 2, { walk: k < 1 ? 1 : 0, phase: t * 9, face: 'surprised' }); put(hero, XC + 9.2, 0.3, -Math.PI / 2, { face: 'neutral' }); cam([XC + 8.4, 2.1, 5.6], [XC + 8.4, 1.6, 0.3]); }],
  [52.75, (u, t) => { env(false, X0, false); courtParty.visible = true; hats(false, [hero]); put(hero, XC + 9.2, 0.3, -Math.PI / 2 + 0.4, { face: 'determined' }); cam([XC + 6.6, 2.45, 1.6], [XC + 9.2, 2.4, 0.3]); }],
  // next night: silent town
  [56.4, (u, t) => { env(true, 0, false, 0); hats(false); put(hero, lerp(-8, -2, seg(u, 0, 4.5)), -3.2, Math.PI / 2, { walk: 1, phase: t * 8, face: 'neutral' }); const hx = hero.root.position.x; cam([hx + 4, 2.2, 3], [hx, 1.5, -3.2]); }],
  [60.2, (u, t) => { env(true, 0, false, 0); hats(false); put(hero, lerp(-2, 1, seg(u, 0, 2.6)), -3.2, Math.PI / 2, { walk: 1, phase: t * 8, face: 'surprised' }); cam([-1, 9, 14], [0, 1, -8]); }],
  [63.0, (u, t) => { env(true, 0, false, 0); hats(false); put(hero, 1.2, -3.2, 0.4, { face: 'surprised' }); cam([1.6, 2.35, 0.4], [1.2, 2.1, -3.2]); }],
  [63.75, (u, t) => { env(true, 0, false, sm(seg(u, 0, 1.5)) * 1.2); hats(false); const k = sm(seg(u, 0, 2.5)); cam([lerp(-6, 6, k), 4.5, 4], [lerp(-6, 6, k), 4, -12]); }],
  [66.35, (u, t) => { env(true, 0, false, 1.2); dribble(extras[0], 5, -7.5, 0.3, t, { face: 'determined' }); WIN = 1; cam([5.4, 1.9, -3.0], [5, 1.4, -7.5]); }],
  [67.05, (u, t) => { env(true, 0, false, 1.2); hats(false); put(kevin, -7, -7.5, 0.15, { face: 'determined', point: 0.6 }); guitar.visible = true; kevin.ra.rotation.set(-0.6 + Math.sin(t * 18) * 0.25, 0, 0.3); kevin.la.rotation.set(-1.3, 0, -0.6); WIN = 1; cam([-6.7, 2.1, -3.2], [-7, 1.6, -7.5]); }],
  [69.05, (u, t) => { env(true, 0, false, 1.2); hats(false); const c = (u * 1.6) % 1; put(linda, 17, -7.5, 0.2, { kick: c, point: c > 0.5 ? 1 : 0, face: 'determined' }); WIN = 1; cam([17.4, 2.0, -3.0], [17, 1.4, -7.5]); }],
  [70.65, (u, t) => { env(true, 0, false, 1.2); hats(false); const p = Math.abs(Math.sin(t * 5)); put(granny, -19, -7.5, Math.PI / 2, { fall: -1, fwd: 1, y: 0.55 + p * 0.3, face: 'determined' }); WIN = 1; cam([-17.4, 1.6, -4.0], [-19, 0.8, -7.5]); }],
  [72.45, (u, t) => { env(true, 0, false, 1.2); const k = sm(seg(u, 0, 1.8)); cam([lerp(-12, 12, k), 10, 14], [lerp(-12, 12, k), 1, -9]); }],
  [74.25, (u, t) => { env(true, 0, false, 1.2); hats(false); [extras[1], extras[2], extras[3], extras[4]].forEach((c, i) => { const p = i % 2 ? Math.abs(Math.sin(t * 5 + i)) : 0; if (i % 2) put(c, -4 + i * 3, -7.5, Math.PI / 2, { fall: -1, fwd: 1, y: 0.55 + p * 0.3, face: 'determined' }); else dribble(c, -4 + i * 3, 0.5 + i, 0.4, t + i, { face: 'determined' }); }); cam([3, 4, 9], [1, 1, -3]); }],
  [76.65, (u, t) => { env(true, 0, false, 1.2); hats(false); put(hero, HX, -3.2, 0, { face: 'happy' }); cam([HX + 0.2, 2.35, 0.5], [HX, 2.1, -3.2]); }],
  [77.55, (u, t) => { env(true, 0, false, 1.2); hats(false); put(hero, HX, -3.2, 0.2, { face: 'sad', tilt: 0.3 }); const k = sm(seg(u, 0, 2.3)); cam([HX + 2, lerp(2.4, 3.6, k), lerp(2, 7, k)], [HX, 1.4, -3.2]); }],
  [79.95, (u, t) => { env(true, 0, false, 1.2); hats(false); put(hero, HX, -3.2, -0.3, { face: 'determined' }); cam([HX - 0.3, 2.35, 0.5], [HX, 2.1, -3.2]); }],
  // payoff: party in jerseys + end card
  [81.15, (u, t) => { env(true, 0, true, 1.2); hats(true); hats(true, [hero]); dance(hero, HX, -3.6, 0, t, 0); const PP = [[-3.4, -4.4], [-1.8, -4.9], [1.8, -4.9], [3.4, -4.4], [-2.6, -6.3], [-0.8, -6.6], [0.8, -6.6], [2.6, -6.3]]; [kevin, linda, granny, mayor, extras[0], extras[1], extras[3], extras[6]].forEach((c, i) => dance(c, HX + PP[i][0], PP[i][1], 0, t, i + 1)); const k = sm(seg(u, 0, 4)); cam([HX, lerp(2.4, 3.4, k), lerp(2.5, 6.5, k)], [HX, 1.7, -4.4]); }],
];
let WIN = 0;
window.DUR = 85.2;
window.renderAt = function (t) {
  for (const c of chars) c.root.visible = false; for (const c of cast.concat([hero])) c.hat.visible = false;
  pkg.visible = ball.visible = spark.visible = conf.visible = aura.visible = bball.visible = guitar.visible = false; court.visible = true; courtParty.visible = false; party.visible = false; pool.visible = true; WIN = 0;
  crowdB.visible = crowdH.visible = true;
  let si = 0; for (let i = 0; i < SH.length; i++) if (t >= SH[i][0]) si = i;
  SH[si][1](t - SH[si][0], t);
  if (WIN) { porch.intensity = 45; porch.position.set(camera.position.x, 3.2, camera.position.z - 1.5); } else { porch.position.set(-4.3, 2.7, -11.2); }
  if (t > 81.15) confetti(t, HX, -4);
  renderer.render(scene, camera);
  ctx.drawImage(renderer.domElement, 0, 0);
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (WIN) { ctx.save(); ctx.fillStyle = '#0c0f1c'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.roundRect(110, 360, W - 220, 1120, 18); ctx.fill('evenodd'); ctx.fillStyle = '#e9e3d4'; ctx.fillRect(W / 2 - 9, 360, 18, 1120); ctx.fillRect(110, 900, W - 220, 18); ctx.lineWidth = 26; ctx.strokeStyle = '#e9e3d4'; ctx.strokeRect(110, 360, W - 220, 1120); ctx.restore(); }
  // scoreboard during the game
  if (t > 42 && t < 49.7) { const pts = t < 44.55 ? 0 : Math.min(50, Math.floor(seg(t, 44.55, 46.9) * 50)); ctx.save(); ctx.fillStyle = 'rgba(10,12,20,.88)'; ctx.beginPath(); ctx.roundRect(W / 2 - 300, 230, 600, 150, 24); ctx.fill(); ctx.restore(); txt('GUEST', W / 2 - 160, 270, 40, '#ffd400', null); txt('HOME', W / 2 + 160, 270, 40, '#ffd400', null); txt('0', W / 2 - 160, 335, 80, '#ff4d4d', null); txt(String(pts), W / 2 + 160, 335, 80, '#ff4d4d', null); }
  // captions: one word at a time
  let cw = null; for (const w of WORDS) if (t >= w[0] && t < w[1]) cw = w;
  if (t >= 81.15 && t < 82.6) cw = [81.15, 82.6, 'מסיבה 🎉'];
  if (cw && t < 82.6) { const p = eo(seg(t, cw[0], cw[0] + 0.1)); const big = cw[2] === 'הוס!'; txt(cw[2], W / 2, 1150, big ? 120 : 92, '#fff', '#111', 0.12, 0.75 + 0.25 * p); }
  if (t >= 82.4) { const u = t - 82.4, k = eo(seg(u, 0, 0.4)), k2 = eo(seg(u, 0.3, 0.7)), k3 = eo(seg(u, 0.7, 1.1));
    const g2 = ctx.createLinearGradient(0, 0, 0, 760); g2.addColorStop(0, `rgba(0,0,0,${0.6 * k})`); g2.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, 760);
    txt('PRIME JERSEY', W / 2, 300, 118, '#fff', '#000', 0.14, k);
    ctx.save(); ctx.globalAlpha = k2; ctx.translate(W / 2, 450); ctx.scale(0.7 + 0.3 * k2, 0.7 + 0.3 * k2); ctx.fillStyle = '#ffd400'; ctx.beginPath(); ctx.roundRect(-290, -72, 580, 144, 72); ctx.fill(); ctx.restore();
    if (k2 > 0) txt('3+1 מתנה 🎁', W / 2, 456, 92 * (0.7 + 0.3 * k2), '#111', null);
    if (k3 > 0) txt('לינק בביו 👕', W / 2, 600, 80, '#fff', '#000', 0.16, 0.6 + 0.4 * k3); }
  return out.toDataURL('image/jpeg', 0.92);
};
window.ready = true;
