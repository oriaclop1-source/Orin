import * as THREE from 'three';

await document.fonts.load('900 100px R', 'אב10'); await document.fonts.load('900 100px R', 'PRIME NOAM');
const W = 1080, H = 1920;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const sm = x => x * x * (3 - 2 * x);
const eo = x => 1 - Math.pow(1 - x, 3);
const lerp = (a, b, k) => a + (b - a) * k;
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
function ctex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
scene.background = ctex(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fa9df'); gr.addColorStop(0.5, '#f4cf9c'); gr.addColorStop(1, '#ffe6bd'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
scene.fog = new THREE.Fog(0xf2d6aa, 35, 95);

const hemi = new THREE.HemisphereLight(0xfff0d8, 0x4d6e3f, 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffd29a, 2.7); sun.position.set(-14, 16, 14); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 80 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; scene.add(sun);

const M = (c, r = 0.85, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });
function box(w, h, d, mat, x = 0, y = 0, z = 0, parent = scene) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
function sph(r, mat, x, y, z, parent = scene) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }

// ---------- world ----------
const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), M(0x4e9a37)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
box(200, 0.1, 10, M(0x34466a, 0.6), 0, 0.05, 3);           // road
box(200, 0.22, 0.4, M(0xe9e4d8), 0, 0.11, -1.8);           // curb
box(200, 0.18, 2.6, M(0xd8d2c4), 0, 0.09, -3.3);           // sidewalk
for (let x = -100; x < 100; x += 6) box(3, 0.12, 0.25, M(0xf3e7b0), x, 0.11, 3);
box(200, 0.12, 0.4, M(0xe9e4d8), 0, 0.06, 8.2);

function house(x, z, wall, roof, shutter, door) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(9, 6.4, 7, M(wall), 0, 3.2, 0, g);
  const sh = new THREE.Shape(); sh.moveTo(-5.2, 0); sh.lineTo(5.2, 0); sh.lineTo(0, 3.4); sh.lineTo(-5.2, 0);
  const rg = new THREE.ExtrudeGeometry(sh, { depth: 8, bevelEnabled: false }); const r = new THREE.Mesh(rg, M(roof, 0.7)); r.position.set(0, 6.4, -4); r.castShadow = r.receiveShadow = true; g.add(r);
  const white = M(0xf7f3ea), glass = M(0xbfd9ee, 0.2, { metalness: 0.1 });
  for (const wx of [-2.7, 2.7]) for (const wy of [2.2, 5.0]) {
    if (wx > 0 && wy < 3) continue;
    box(1.9, 1.7, 0.2, white, wx, wy, 3.55, g); box(1.6, 1.4, 0.22, glass, wx, wy, 3.56, g);
    box(0.08, 1.4, 0.26, white, wx, wy, 3.57, g); box(1.6, 0.08, 0.26, white, wx, wy, 3.57, g);
    box(0.45, 1.8, 0.15, M(shutter), wx - 1.25, wy, 3.58, g); box(0.45, 1.8, 0.15, M(shutter), wx + 1.25, wy, 3.58, g);
    if (wy < 3) { box(2.0, 0.35, 0.5, M(0x7a4a2c), wx, wy - 1.05, 3.8, g); const cs = [0xe86a8a, 0x8a5be0, 0x5bbf4a, 0xf2d24a]; for (let i = 0; i < 7; i++) sph(0.15, M(cs[i % 4]), wx - 0.85 + i * 0.28, wy - 0.78, 3.8, g); }
  }
  box(1.6, 2.8, 0.2, M(door), 2.7, 1.4, 3.55, g); box(0.15, 0.15, 0.2, M(0xd8b04a, 0.3, { metalness: 0.6 }), 3.2, 1.4, 3.7, g);
  box(3.2, 0.2, 1.8, white, 2.7, 3.1, 4.3, g); box(0.25, 3.0, 0.25, white, 1.3, 1.5, 5.0, g); box(0.25, 3.0, 0.25, white, 4.1, 1.5, 5.0, g);
  box(1.2, 4, 1.2, M(0xa8553a), -3.2, 7.5, -1, g);
}
house(-19, -16, 0xd4cbb8, 0x8c4a2f, 0xc8402a, 0x2f6e5a);
house(-7, -16, 0x3b3a42, 0x6f3524, 0xd2452c, 0x2a7a8a);
house(5, -16, 0xc9a98a, 0x4b4f5a, 0x2f5f9a, 0x8a2b2b);
house(17, -16, 0xe8e2d4, 0x6a3a2a, 0x3d8a4a, 0x334a7a);
house(29, -16, 0x9db0c4, 0x4b3a30, 0xf0f0f0, 0x6a2a2a);
house(-31, -16, 0xc78f6a, 0x4b4f5a, 0xf0f0f0, 0x2a4a6a);

const leaf = M(0x5fb43a, 0.95), leaf2 = M(0x4c9e2e, 0.95), trunk = M(0x6b4a33);
function blobTree(x, z, s = 1) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.35 * s, 0.45 * s, 4 * s), trunk); c.position.set(x, 2 * s, z); c.castShadow = true; scene.add(c); [[0, 5.2, 0, 2.3], [1.4, 4.6, 0.4, 1.8], [-1.3, 4.7, 0.2, 1.8], [0.3, 6.3, -0.3, 1.7], [0, 4.4, 1.2, 1.6]].forEach(([a, b, d, r], i) => sph(r * s, i % 2 ? leaf2 : leaf, x + a * s, b * s, z + d * s)); }
function pine(x, z, s = 1) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * s, 0.3 * s, 2 * s), trunk); c.position.set(x, s, z); c.castShadow = true; scene.add(c); for (let i = 0; i < 3; i++) { const k = new THREE.Mesh(new THREE.ConeGeometry((2.4 - i * 0.6) * s, 3 * s, 8), M(0x2f5a34, 0.95)); k.position.set(x, (2.6 + i * 1.6) * s, z); k.castShadow = true; scene.add(k); } }
blobTree(9.5, -8.5, 1); blobTree(-12.5, -9, 0.9); blobTree(22, -9.5, 1.1); blobTree(-25, -9, 1);
pine(-3.5, -10, 1.1); pine(12, -11, 0.9); pine(-17, -11, 1);
for (const [x, z, r] of [[-9, -6.4, 0.9], [-8, -6.6, 0.7], [6, -6.5, 0.9], [7.2, -6.3, 0.7], [15, -6.5, 0.8], [-20, -6.5, 0.9]]) sph(r, leaf2, x, r * 0.6, z);
blobTree(-14, 13, 1.1); blobTree(14, 13, 1);

// ---------- characters ----------
const faceCache = {};
function faceTex(skin, expr) {
  const key = skin + expr; if (faceCache[key]) return faceCache[key];
  const t = ctex(1024, 326, (g, w, h) => {
    g.fillStyle = '#' + skin.toString(16).padStart(6, '0'); g.fillRect(0, 0, w, h);
    const cx = 512, ey = 140; g.fillStyle = '#1a1a1a'; g.strokeStyle = '#1a1a1a'; g.lineCap = 'round';
    const eye = (x, rx, ry) => { g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + rx * 0.3, ey - ry * 0.35, rx * 0.35, 0, 7); g.fill(); g.fillStyle = '#1a1a1a'; };
    if (expr === 'happy') { g.lineWidth = 11; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 58, ey + 8, 20, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } g.fillStyle = '#5a1a1a'; g.beginPath(); g.arc(cx, 200, 48, 0, Math.PI); g.closePath(); g.fill(); g.fillStyle = '#e86a6a'; g.beginPath(); g.arc(cx, 228, 24, Math.PI, 0); g.fill(); g.fillStyle = 'rgba(240,110,110,.35)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 100, 195, 26, 14, 0, 0, 7); g.fill(); } return; }
    if (expr === 'surprised') { g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 58, ey, 26, 30, 0, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); } g.fillStyle = '#1a1a1a'; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 58, ey + 4, 12, 0, 7); g.fill(); } g.lineWidth = 8; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 35, 92); g.quadraticCurveTo(cx + s * 58, 78, cx + s * 82, 92); g.stroke(); } g.beginPath(); g.ellipse(cx, 225, 20, 26, 0, 0, 7); g.fill(); return; }
    eye(cx - 58, 15, 22); eye(cx + 58, 15, 22); g.lineWidth = 9;
    if (expr === 'sad') { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 35, 98); g.lineTo(cx + s * 82, 112); g.stroke(); } g.beginPath(); g.arc(cx, 245, 36, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); g.fillStyle = '#6fb6ff'; g.beginPath(); g.ellipse(cx + 66, 185, 7, 12, 0, 0, 7); g.fill(); }
    else { g.beginPath(); g.arc(cx, 185, 40, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
  });
  faceCache[key] = t; return t;
}
function jerseyTex(back) {
  return ctex(512, 512, (g, w, h) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#7cc0f2'; g.fillRect(i * 64, 0, 64, h); }
    g.fillStyle = '#1b2a4a'; g.fillRect(0, 0, w, 26);
    if (!back) { g.beginPath(); g.moveTo(190, 0); g.lineTo(256, 70); g.lineTo(322, 0); g.fill(); }
    g.textAlign = 'center'; g.lineJoin = 'round';
    if (back) { g.font = '900 64px R'; g.lineWidth = 12; g.strokeStyle = '#1b2a4a'; g.strokeText('NOAM', 256, 120); g.fillStyle = '#fff'; g.fillText('NOAM', 256, 120); }
    g.font = back ? '900 260px R' : '900 150px R'; g.lineWidth = back ? 22 : 16; g.strokeStyle = '#1b2a4a';
    g.strokeText('10', back ? 256 : 256, back ? 390 : 300); g.fillStyle = '#ffffff'; g.fillText('10', 256, back ? 390 : 300);
    g.fillStyle = '#1b2a4a'; g.fillRect(0, h - 22, w, 22);
  });
}
function makeChar({ skin = 0xf2c84b, shirt = 0x9aa2ac, pants = 0x2b3040, hair = null, cap = null, long = false }) {
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g); g.scale.setScalar(0.55); scene.add(root);
  const skinM = M(skin, 0.7), pantM = M(pants), shirtM = M(shirt);
  const torso = box(2, 2, 1, shirtM, 0, 3, 0, g);
  const faceM = new THREE.MeshStandardMaterial({ map: faceTex(skin, 'neutral'), roughness: 0.7 });
  const head = new THREE.Group(); head.position.set(0, 4.62, 0); g.add(head);
  const hm = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.2, 40, 1, false, -Math.PI, Math.PI * 2), [faceM, skinM, skinM]); hm.castShadow = true; head.add(hm);
  if (hair) { const hM = M(hair, 0.9); box(1.42, 0.42, 1.42, hM, 0, 0.62, -0.05, head); box(1.42, 0.9, 0.35, hM, 0, 0.2, -0.6, head); box(0.3, 0.55, 1.2, hM, 0.62, 0.3, -0.1, head); box(0.3, 0.55, 1.2, hM, -0.62, 0.3, -0.1, head); if (long) box(1.5, 1.8, 0.4, hM, 0, -0.4, -0.62, head); }
  if (cap) { const cM = M(cap, 0.6); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.68, 0.45, 32), cM); c.position.y = 0.72; c.castShadow = true; head.add(c); box(1.1, 0.08, 0.8, cM, 0, 0.55, 0.85, head); }
  const limb = (x, y, top, bottom, isLeg) => { const p = new THREE.Group(); p.position.set(x, y, 0); g.add(p); if (isLeg) { box(1, 1.8, 1, bottom, 0, -0.9, 0, p); box(1.02, 0.25, 1.08, M(0x1a1a1a), 0, -1.88, 0.04, p); } else { box(1.02, 0.8, 1.02, top, 0, -0.35, 0, p); box(0.98, 1.25, 0.98, bottom, 0, -1.35, 0, p); } return p; };
  const la = limb(-1.5, 3.95, shirtM, skinM), ra = limb(1.5, 3.95, shirtM, skinM);
  const ll = limb(-0.5, 2.0, null, pantM, true), rl = limb(0.5, 2.0, null, pantM, true);
  return { root, g, torso, head, faceM, skin, la, ra, ll, rl, shirtM };
}
function setFace(c, e) { c.faceM.map = faceTex(c.skin, e); c.faceM.needsUpdate = true; }
function pose(c, { walk = 0, phase = 0, up = 0, tilt = 0, wave = 0 }) {
  const s = Math.sin(phase) * walk;
  c.la.rotation.set(s * 0.8, 0, lerp(0, -2.6, up)); c.ra.rotation.set(-s * 0.8, 0, lerp(0, 2.6, up) + wave);
  c.ll.rotation.x = -s * 0.8; c.rl.rotation.x = s * 0.8; c.head.rotation.x = tilt;
  c.g.position.y = Math.abs(Math.sin(phase)) * 0.12 * walk;
}

const hero = makeChar({ skin: 0xf2c84b, shirt: 0x9aa2ac, pants: 0x30384a, hair: 0x3a2617 });
const jerseyMats = (() => { const side = M(0x7cc0f2); return [side, side, M(0x1b2a4a), side, new THREE.MeshStandardMaterial({ map: jerseyTex(false), roughness: 0.6 }), new THREE.MeshStandardMaterial({ map: jerseyTex(true), roughness: 0.6 })]; })();
const plainMat = hero.torso.material;
function wearJersey(on) { hero.torso.material = on ? jerseyMats : plainMat; const sl = on ? jerseyMats[0] : plainMat; hero.la.children[0].material = sl; hero.ra.children[0].material = sl; }

const npcs = [
  { c: makeChar({ skin: 0xe0ac69, shirt: 0xf4f1ea, pants: 0x262a33, hair: 0xe8b83a, long: true }), p: [-3.2, -3.5], face0: 0.2, turnAt: 1.5, ring: [-2.4, -2.5] },
  { c: makeChar({ skin: 0xf2c84b, shirt: 0xe2457a, pants: 0x2a3550, cap: 0xd8322a }), p: [2.6, -3.9], face0: 1.2, turnAt: 2.9, ring: [2.4, -2.5] },
  { c: makeChar({ skin: 0xc68642, shirt: 0x2a9d8f, pants: 0x3a3a3a, cap: 0xd8322a }), p: [4.4, -3.1], face0: -1.6, turnAt: 3.2, ring: [-1.5, -4.9] },
  { c: makeChar({ skin: 0xf1c27d, shirt: 0xf2a33a, pants: 0x223355, hair: 0x7a4a22 }), p: [-0.6, -6.0], face0: 0.0, turnAt: 2.6, ring: [1.5, -4.9] },
  { c: makeChar({ skin: 0x8d5524, shirt: 0x6a4cc2, pants: 0x222222, hair: 0x111111 }), p: [7.5, -4.6], face0: -0.8, turnAt: 3.6, ring: [3.6, -4.0] },
];

// package
const pkg = new THREE.Group(); scene.add(pkg);
const labelT = ctex(256, 256, (g) => { g.fillStyle = '#c99a5b'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e8d3a8'; g.fillRect(108, 0, 40, 256); g.fillStyle = '#111'; g.font = '900 54px R'; g.textAlign = 'center'; g.fillText('PRIME', 128, 150); });
const cardM = M(0xc99a5b), labelM = new THREE.MeshStandardMaterial({ map: labelT, roughness: 0.9 });
box(1.3, 1.0, 1.3, [cardM, cardM, cardM, cardM, labelM, cardM], 0, 0.5, 0, pkg);
const lid = box(1.4, 0.18, 1.4, M(0xb88a4e), 0, 1.08, 0, pkg);

// particles
const dot = ctex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,240,180,.9)'); r.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const NS = 160, spark = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ map: dot, size: 0.22, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
spark.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NS * 3), 3)); scene.add(spark);
const sr = rng(7), sp = Array.from({ length: NS }, () => [sr() * 6.28, 0.4 + sr() * 1.3, sr() * 0.6, 0.6 + sr() * 1.6, sr()]);
const NC = 220, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.12, 0.2), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NC); scene.add(conf);
const cr = rng(3), cp = Array.from({ length: NC }, () => [(cr() - 0.5) * 12, -3 + (cr() - 0.5) * 8, cr() * 3, 1.2 + cr() * 1.5, cr() * 6, cr() * 6]);
const cols = [0x7cc0f2, 0xffffff, 0xffd400, 0xff4d6d, 0x4ade80].map(c => new THREE.Color(c)); for (let i = 0; i < NC; i++) conf.setColorAt(i, cols[i % 5]);
const tmpO = new THREE.Object3D();

const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 200);

// ---------- captions ----------
const caps = [
  [0.15, 0.85, 'בעיר'], [0.85, 1.5, 'הזאת...'], [1.6, 2.2, 'החולצה'], [2.2, 2.7, 'שלך'], [2.7, 3.3, 'קובעת'], [3.3, 4.0, 'מי אתה.'],
  [4.2, 4.9, 'נועם'], [4.9, 5.6, 'תמיד'], [5.6, 6.3, 'היה'], [6.3, 7.4, 'שקוף.', 1],
  [7.6, 8.3, 'עד'], [8.3, 8.9, 'שיום'], [8.9, 9.5, 'אחד...'], [9.5, 10.3, 'הוא לבש'], [10.3, 11.1, 'את ה־10', 1],
  [11.2, 11.8, 'וכל'], [11.8, 12.4, 'העיר'], [12.4, 13.3, 'השתגעה 🔥', 1],
];
const out = document.getElementById('out'), ctx = out.getContext('2d');
function txt(s, x, y, size, fill = '#fff', stroke = '#000', lw = 0.16, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.font = `900 ${size}px R, "Noto Color Emoji"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl'; ctx.lineJoin = 'round';
  if (stroke) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowOffsetY = size * 0.06; ctx.shadowBlur = 8; ctx.lineWidth = size * lw; ctx.strokeStyle = stroke; ctx.strokeText(s, 0, 0); ctx.shadowColor = 'transparent'; }
  ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}

// ---------- timeline ----------
window.renderAt = function (t) {
  // hero
  let hx = 0, hrot = 0, walk = 0, tilt = 0, up = 0, jump = 0, expr = 'neutral';
  if (t < 4) { hx = lerp(-8.5, 0, clamp(t / 3.9)); hrot = lerp(Math.PI / 2, 0, sm(seg(t, 3.6, 4.1))); walk = 1 - seg(t, 3.7, 4.0); tilt = 0.12; expr = t > 2.2 ? 'sad' : 'neutral'; }
  else if (t < 7.5) { hrot = 0; tilt = lerp(0.12, 0.42, sm(seg(t, 4.2, 5.5))); expr = 'sad'; }
  else if (t < 11) { tilt = lerp(0.42, -0.05, sm(seg(t, 8.2, 8.5))); expr = t < 8.3 ? 'sad' : t < 9.6 ? 'surprised' : 'happy'; hrot = t > 9.5 ? sm(seg(t, 9.5, 10.3)) * Math.PI * 2 : 0; up = sm(seg(t, 10.2, 10.5)); }
  else { expr = 'happy'; up = 1 - sm(seg(t, 12.8, 13.2)) * 0.7; jump = t < 12.9 ? Math.abs(Math.sin((t - 11) * 6.5)) * 0.7 : 0; hrot = sm(seg(t, 12.9, 13.5)) * Math.PI; tilt = 0; }
  hero.root.position.set(hx, jump, -3.3); hero.root.rotation.y = hrot; setFace(hero, expr);
  pose(hero, { walk, phase: t * 9, up, tilt });
  wearJersey(t >= 9.55);

  // npcs
  for (const [i, n] of npcs.entries()) {
    const c = n.c; let x = n.p[0], z = n.p[1], r = n.face0, w = 0, nup = 0, j = 0, e = 'neutral';
    if (t < 11) { r = lerp(n.face0, Math.PI, sm(seg(t, n.turnAt, n.turnAt + 0.4))); if (t > 9.6) { r = lerp(Math.PI, Math.atan2(hx - x, -3.3 - z), sm(seg(t, 9.8 + i * 0.1, 10.3 + i * 0.1))); e = 'surprised'; } }
    else {
      const k = sm(seg(t, 11.0 + i * 0.06, 12.0 + i * 0.06)); x = lerp(n.p[0], n.ring[0], k); z = lerp(n.p[1], n.ring[1], k);
      const dx = n.ring[0] - n.p[0], dz = n.ring[1] - n.p[1];
      r = k < 0.95 ? Math.atan2(dx, dz) : Math.atan2(-x, -3.3 - z); w = k < 0.95 ? 1 : 0; e = k < 0.95 ? 'surprised' : 'happy';
      if (k >= 0.95) { nup = 1; j = Math.abs(Math.sin((t - 12) * 7 + i)) * 0.55; }
    }
    c.root.position.set(x, j, z); c.root.rotation.y = r; setFace(c, e); pose(c, { walk: w, phase: t * 11 + i, up: nup });
  }

  // package
  pkg.visible = t > 7.5 && t < 9.7;
  const drop = eo(seg(t, 7.55, 8.2)); const bounce = t > 8.2 ? Math.abs(Math.sin((t - 8.2) * 12)) * 0.4 * Math.max(0, 1 - (t - 8.2) * 3) : 0;
  pkg.position.set(0.2, lerp(18, 0, drop) + bounce, -1.4); pkg.rotation.y = 0.35 + (1 - drop) * 2;
  const lo = seg(t, 8.9, 9.4); lid.position.set(lo * 1.4, 1.08 + lo * 3 - lo * lo * 1.5, lo * 0.4); lid.rotation.set(lo * 2, 0, -lo * 3);
  pkg.scale.setScalar(1 - sm(seg(t, 9.4, 9.65)));

  // sparkles
  const sOn = seg(t, 8.9, 9.1) * (1 - seg(t, 10.6, 11.2)); const pos = spark.geometry.attributes.position.array;
  for (let i = 0; i < NS; i++) { const [a, rad, ph, sp2, o] = sp[i]; const tt = (t * sp2 * 0.5 + o) % 1; const ang = a + t * 1.5; const c0 = t < 9.5 ? [0.2, 0.6, -1.4] : [hx, 0.2, -3.3]; pos[i * 3] = c0[0] + Math.cos(ang) * rad; pos[i * 3 + 1] = c0[1] + tt * 3.2; pos[i * 3 + 2] = c0[2] + Math.sin(ang) * rad; }
  spark.geometry.attributes.position.needsUpdate = true; spark.material.opacity = sOn; spark.visible = sOn > 0.01;

  // confetti
  conf.visible = t > 11.1;
  for (let i = 0; i < NC; i++) { const [x, z, o, sp2, r1, r2] = cp[i]; const y = 9 - ((t - 11.1) * sp2 + o * 3) % 9; tmpO.position.set(x + Math.sin(t * 2 + r1) * 0.4, y, z); tmpO.rotation.set(t * 3 + r1, t * 2 + r2, 0); tmpO.updateMatrix(); conf.setMatrixAt(i, tmpO.matrix); }
  conf.instanceMatrix.needsUpdate = true;

  // light mood
  const dim = sm(seg(t, 4.0, 5.0)) * (1 - sm(seg(t, 9.3, 9.8)));
  sun.intensity = lerp(2.7, 1.2, dim); sun.color.setHex(0xffd29a).lerp(new THREE.Color(0x9fb4e0), dim); hemi.intensity = lerp(1.15, 0.75, dim);

  // camera
  let cp0, lk;
  if (t < 4) { cp0 = [hx + 2.2, 2.1, 5.5]; lk = [hx + 0.6, 1.5, -3.3]; }
  else if (t < 7.5) { const k = sm(seg(t, 4, 7.5)); cp0 = [lerp(1.4, 0.3, k), lerp(2.4, 2.3, k), lerp(5.0, 1.9, k)]; lk = [0, lerp(1.6, 1.95, k), -3.3]; }
  else if (t < 11) { const k = sm(seg(t, 7.5, 11)); cp0 = [lerp(-2.4, 1.8, k), lerp(1.9, 2.2, k), lerp(4.6, 4.4, k)]; lk = [0, lerp(1.3, 1.6, k), -2.6]; }
  else if (t < 13.3) { const a = lerp(0.5, -0.35, sm(seg(t, 11, 13.3))); cp0 = [Math.sin(a) * 8, 3.4, -3.3 + Math.cos(a) * 8]; lk = [0, 1.3, -3.6]; }
  else { const k = sm(seg(t, 13.3, 15)); cp0 = [lerp(-0.6, 0.3, k), lerp(2.9, 2.6, k), lerp(4.4, 3.3, k)]; lk = [0, 1.75, -3.3]; }
  camera.position.set(...cp0); camera.lookAt(...lk);
  renderer.render(scene, camera);

  // ---------- 2D composite ----------
  ctx.drawImage(renderer.domElement, 0, 0);
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  const fl = t < 9.55 ? seg(t, 9.35, 9.55) : 1 - seg(t, 9.55, 9.9); if (fl > 0) { ctx.fillStyle = `rgba(255,252,235,${fl})`; ctx.fillRect(0, 0, W, H); }
  for (const [a, b, s, hl] of caps) if (t >= a && t < b) { const p = eo(seg(t, a, a + 0.13)); txt(s, W / 2, 1180, 130, hl ? '#ffd400' : '#fff', '#000', 0.16, 0.6 + 0.4 * p + 0.08 * Math.sin(p * Math.PI)); }
  if (t >= 13.3) {
    const k = eo(seg(t, 13.3, 13.7)), k2 = eo(seg(t, 13.6, 14.0)), k3 = eo(seg(t, 13.9, 14.3));
    const g2 = ctx.createLinearGradient(0, 0, 0, 700); g2.addColorStop(0, `rgba(0,0,0,${0.55 * k})`); g2.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, 700);
    txt('PRIME JERSEY', W / 2, 330, 118, '#fff', '#000', 0.14, k);
    ctx.save(); ctx.globalAlpha = k2; ctx.translate(W / 2, 480); ctx.scale(0.7 + 0.3 * k2, 0.7 + 0.3 * k2); ctx.fillStyle = '#ffd400'; ctx.beginPath(); ctx.roundRect(-290, -75, 580, 150, 75); ctx.fill(); ctx.restore();
    if (k2 > 0) txt('3+1 מתנה 🎁', W / 2, 486, 96 * (0.7 + 0.3 * k2), '#111', null);
    if (k3 > 0) txt('לינק בביו 👕', W / 2, 1560, 110, '#fff', '#000', 0.16, 0.6 + 0.4 * k3);
  }
  return out.toDataURL('image/jpeg', 0.92);
};
window.dbgScene = scene;
window.ready = true;
