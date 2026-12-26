import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const Q = new URLSearchParams(location.search);
const STILL = Q.get('still');            // render-only mode for product card shots
const cv = document.getElementById('gl');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: !!STILL });
R.setPixelRatio(Math.min(devicePixelRatio, 2));
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
R.outputColorSpace = THREE.SRGBColorSpace;
const S = new THREE.Scene();
const pm = new THREE.PMREMGenerator(R);
S.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
const C = new THREE.PerspectiveCamera(32, 1, .1, 100); C.position.set(0, 0, 7.2);

// lights: warm key, red rims
const key = new THREE.DirectionalLight(0xfff1dc, 2.6); key.position.set(3, 4, 5); S.add(key);
const rimA = new THREE.PointLight(0xff2a2a, 40, 20); rimA.position.set(-4, 1.5, -2); S.add(rimA);
const rimB = new THREE.PointLight(0xff5a3a, 25, 20); rimB.position.set(4, -1, -1.5); S.add(rimB);
S.add(new THREE.HemisphereLight(0x50202a, 0x080406, .6));

/* ---------- procedural scale texture (height -> normal map) ---------- */
function scaleMaps() {
  const W = 512, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  const cols = 8, rows = 8, cw = W / cols, rh = H / rows;
  for (let r = -1; r <= rows; r++) for (let q = -1; q <= cols; q++) {
    const cx = q * cw + (r % 2 ? cw / 2 : 0), cy = r * rh;
    const g = x.createRadialGradient(cx, cy - rh * .15, 2, cx, cy, cw * .62);
    g.addColorStop(0, '#fff'); g.addColorStop(.7, '#9a9a9a'); g.addColorStop(1, '#000');
    x.fillStyle = g; x.beginPath();
    x.moveTo(cx, cy - rh * .75); x.quadraticCurveTo(cx + cw * .62, cy - rh * .2, cx, cy + rh * .62);
    x.quadraticCurveTo(cx - cw * .62, cy - rh * .2, cx, cy - rh * .75); x.fill();
  }
  const src = x.getImageData(0, 0, W, H).data, out = x.createImageData(W, H), o = out.data;
  const h = (i, j) => src[(((j + H) % H) * W + ((i + W) % W)) * 4] / 255;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const dx = (h(i + 1, j) - h(i - 1, j)) * 3.2, dy = (h(i, j + 1) - h(i, j - 1)) * 3.2;
    const n = new THREE.Vector3(-dx, -dy, 1).normalize(), k = (j * W + i) * 4;
    o[k] = (n.x * .5 + .5) * 255; o[k + 1] = (n.y * .5 + .5) * 255; o[k + 2] = (n.z * .5 + .5) * 255; o[k + 3] = 255;
  }
  x.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
const NM = scaleMaps();

const BLACK = { c: new THREE.Color(0x070607), m: .05, r: .3, env: .55 }, GOLD = { c: new THREE.Color(0xe2a646), m: 1, r: .26, env: 1.25 };
const skin = new THREE.MeshPhysicalMaterial({ color: 0x0c0b0d, metalness: .35, roughness: .32, clearcoat: 1, clearcoatRoughness: .15, normalMap: NM, normalScale: new THREE.Vector2(.9, .9) });
const bodyNM = NM.clone(); bodyNM.repeat.set(26, 1); bodyNM.needsUpdate = true;
const bodyMat = skin.clone(); bodyMat.normalMap = bodyNM;
const headNM = NM.clone(); headNM.repeat.set(5, 3); headNM.needsUpdate = true;
const headMat = skin.clone(); headMat.normalMap = headNM;

/* ---------- body: tube with live-updated vertices ---------- */
const N = 240, SEG = 22;
const rad = t => { // tail tip -> thick middle -> neck
  const a = Math.min(1, t / .55), tail = Math.sin(a * Math.PI / 2) ** .8;
  const neck = 1 - .38 * THREE.MathUtils.smoothstep(t, .88, 1);
  return .02 + .16 * tail * neck;
};
const geo = new THREE.BufferGeometry();
const pos = new Float32Array(N * (SEG + 1) * 3), nor = new Float32Array(pos.length), uv = new Float32Array(N * (SEG + 1) * 2), idx = [];
for (let i = 0; i < N; i++) for (let j = 0; j <= SEG; j++) {
  const k = i * (SEG + 1) + j; uv[k * 2] = i / (N - 1); uv[k * 2 + 1] = j / SEG;
  if (i < N - 1 && j < SEG) { const a = k, b = k + SEG + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
}
geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
geo.setIndex(idx);
const body = new THREE.Mesh(geo, bodyMat);

// head: deformed sphere, eyes, slit pupils
const hg = new THREE.SphereGeometry(1, 48, 32), hp = hg.attributes.position;
for (let i = 0; i < hp.count; i++) {
  let x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i);
  const f = (z + 1) / 2;                       // 0 back -> 1 snout
  const w = .19 * (1 - .45 * f * f), hh = .13 * (1 - .4 * f) * (y > 0 ? 1 : .8);
  hp.setXYZ(i, x * w, y * hh + (y > 0 ? -.02 * f : 0), z * .3);
}
hg.computeVertexNormals();
const head = new THREE.Group(), headMesh = new THREE.Mesh(hg, headMat); head.add(headMesh);
const eyeMat = new THREE.MeshPhysicalMaterial({ color: 0x1fa35a, emissive: 0x0b3d22, metalness: 0, roughness: .04, clearcoat: 1, ior: 1.8, transmission: .25, thickness: .05 });
const pupMat = new THREE.MeshBasicMaterial({ color: 0x050505 });
for (const s of [-1, 1]) {
  const e = new THREE.Mesh(new THREE.SphereGeometry(.042, 24, 16), eyeMat);
  e.scale.set(.7, .9, 1.25); e.position.set(s * .122, .045, .09); e.rotation.y = s * .5; head.add(e);
  const p = new THREE.Mesh(new THREE.SphereGeometry(.043, 12, 8), pupMat);
  p.scale.set(.12, .75, .5); p.position.set(s * .136, .045, .1); p.rotation.y = s * .9; head.add(p);
}


const snake = new THREE.Group(); snake.add(body, head); S.add(snake);

/* ---------- poses ---------- */
const reared = new THREE.CatmullRomCurve3([
  [1.55, -1.05, -.3], [1.2, -1.1, .75], [0, -1.12, 1.15], [-1.3, -1.1, .6], [-1.45, -1.05, -.5], [-.4, -1, -1.1],
  [.9, -.98, -.85], [1.05, -.9, .05], [.35, -.75, .45], [-.45, -.4, .2], [-.6, .05, -.15], [-.15, .45, -.05], [.12, .62, .45], [.08, .62, 1.05]
].map(p => new THREE.Vector3(...p)), false, 'catmullrom', .5);
const RA = reared.getSpacedPoints(N - 1);
const RB = [];
for (let i = 0; i < N; i++) {               // bracelet: 1.6-turn helix around X
  const t = i / (N - 1), th = t * Math.PI * 2 * 1.28 - 1.2, Rr = .84;
  RB.push(new THREE.Vector3((t - .5) * .55, Rr * Math.cos(th), Rr * Math.sin(th)));
}

const P = Array.from({ length: N }, () => new THREE.Vector3());
const T = Array.from({ length: N }, () => new THREE.Vector3());
const tmp = new THREE.Vector3(), nrm = new THREE.Vector3(), bin = new THREE.Vector3();
let lastN = new THREE.Vector3(0, 1, 0);
function build(m, time, grip) {
  const sway = (1 - m) * .08;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    P[i].copy(RA[i]).lerp(RB[i], m);
    if (t > .6) { const w = (t - .6) / .4; P[i].x += Math.sin(time * 1.1 + t * 3) * sway * w; P[i].y += Math.sin(time * .9) * sway * .5 * w; }
    if (grip) { const g = 1 - .06 * grip; P[i].y *= g; P[i].z *= g; }
  }
  for (let i = 0; i < N; i++) T[i].subVectors(P[Math.min(N - 1, i + 1)], P[Math.max(0, i - 1)]).normalize();
  // parallel-transport frames
  nrm.copy(Math.abs(T[0].y) < .9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0));
  nrm.sub(tmp.copy(T[0]).multiplyScalar(nrm.dot(T[0]))).normalize();
  for (let i = 0; i < N; i++) {
    if (i) { nrm.sub(tmp.copy(T[i]).multiplyScalar(nrm.dot(T[i]))).normalize(); }
    bin.crossVectors(T[i], nrm);
    const r = rad(i / (N - 1));
    for (let j = 0; j <= SEG; j++) {
      const a = j / SEG * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), k = (i * (SEG + 1) + j) * 3;
      const nx = nrm.x * ca + bin.x * sa, ny = nrm.y * ca + bin.y * sa, nz = nrm.z * ca + bin.z * sa;
      pos[k] = P[i].x + nx * r; pos[k + 1] = P[i].y + ny * r; pos[k + 2] = P[i].z + nz * r;
      nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz;
    }
  }
  lastN.copy(nrm);
  geo.attributes.position.needsUpdate = true; geo.attributes.normal.needsUpdate = true;
  geo.computeBoundingSphere();
  // head on the tip, facing along the tangent, top following the frame
  const tip = P[N - 1], dir = T[N - 1];
  head.position.copy(tip).addScaledVector(dir, .19);
  const up = tmp.copy(lastN); if (up.y < 0 && m < .5) up.negate();
  const mtx = new THREE.Matrix4().lookAt(new THREE.Vector3(), dir.clone().negate(), up);
  head.quaternion.setFromRotationMatrix(mtx);
  head.scale.setScalar(1 - .08 * m);
}

/* ---------- materials: black -> gold ---------- */
function metal(g) {
  for (const mt of [bodyMat, headMat]) {
    mt.color.copy(BLACK.c).lerp(GOLD.c, g);
    mt.metalness = THREE.MathUtils.lerp(BLACK.m, GOLD.m, g);
    mt.roughness = THREE.MathUtils.lerp(BLACK.r, GOLD.r, g);
    mt.clearcoat = 1 - .7 * g; mt.envMapIntensity = THREE.MathUtils.lerp(BLACK.env, GOLD.env, g);
    mt.normalScale.setScalar(.9 - .35 * g);
  }
}

/* ---------- gems ---------- */
const GEMS = {
  emerald: { c: 0x1fa35a, e: 0x0b3d22, glow: '#1fa35a', name: 'Emerald' },
  ruby: { c: 0xc0122c, e: 0x4a0610, glow: '#c0122c', name: 'Ruby' },
  diamond: { c: 0xeaf2ff, e: 0x2a3340, glow: '#cfd8e6', name: 'Diamond' }
};
function setGem(k) {
  const g = GEMS[k]; if (!g) return;
  eyeMat.color.set(g.c); eyeMat.emissive.set(g.e);
  eyeMat.transmission = k === 'diamond' ? .6 : .25; eyeMat.ior = k === 'diamond' ? 2.4 : 1.8;
  document.documentElement.style.setProperty('--gem', g.glow);
  document.querySelectorAll('[data-gem]').forEach(b => b.classList.toggle('on', b.dataset.gem === k));
  document.querySelectorAll('.gemname').forEach(n => n.textContent = g.name);
}
document.querySelectorAll('[data-gem]').forEach(b => b.addEventListener('click', () => setGem(b.dataset.gem)));

/* ---------- keyframes per scene: [rotX, rotY, rotZ, x, y, scale] ---------- */
const KD = [[.12, -.25, 0, .35, -.25, 1.05], [.25, .6, .1, -.1, -.05, 1.25], [.35, -.55, .15, 1.15, 0, 1.3], [.2, -1.1, .1, .5, 0, 1.6]];
const KM = [[.12, -.25, 0, 0, -.55, .78], [.25, .6, .1, 0, -.25, .82], [.35, -.55, .15, 0, -.4, .85], [.2, -1.1, .1, 0, -.3, 1.2]];
const lerpK = (K, p) => { const i = Math.min(K.length - 2, Math.floor(p)), f = THREE.MathUtils.smoothstep(p - i, 0, 1); return K[i].map((v, n) => v + (K[i + 1][n] - v) * f); };

/* ---------- hotspots ---------- */
const hs = [...document.querySelectorAll('.hs')];
const hsLocal = [() => head.position, () => P[Math.floor(N * .55)], () => P[6]];

/* ---------- size / scroll / input ---------- */
let mob = false;
function size() {
  const w = cv.clientWidth, h = cv.clientHeight;
  R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix(); mob = w < 760;
}
addEventListener('resize', size); size();
const track = document.getElementById('track');
let sp = 0, spS = 0;
function scrollP() { const r = track.getBoundingClientRect(); return THREE.MathUtils.clamp(-r.top / innerHeight, 0, 3); }
let mx = 0, my = 0; addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });

const words = [...document.querySelectorAll('.giant span')], panes = [...document.querySelectorAll('.pane')];
const clock = new THREE.Clock();
setGem(Q.get('gem') || 'emerald');

if (STILL) {           // static product shot
  document.documentElement.classList.add('still');
  setGem(STILL); build(1, 0, 0); metal(1);
  snake.rotation.set(.35, -.55, .15); snake.scale.setScalar(1.5); snake.position.set(0, 0, 0);
  rimA.intensity = 15; rimB.intensity = 10;
  R.render(S, C); document.title = 'ready';
} else {
  R.setAnimationLoop(() => {
    const dt = Math.min(.1, clock.getDelta()), time = clock.elapsedTime;
    sp = scrollP(); spS += (sp - spS) * (1 - Math.exp(-dt * 5));
    const p = spS;
    const m = THREE.MathUtils.smoothstep(p, .25, 1.35), g = THREE.MathUtils.smoothstep(p, .45, 1.15);
    const a = 0;
    build(m, time, a); metal(g);
    const k = lerpK(mob ? KM : KD, p);
    snake.rotation.set(k[0] + my * .08, k[1] + mx * .25, k[2]);
    if (p > 1.2 && p < 2.6) snake.rotation.y += Math.sin(time * .5) * .25;
    snake.position.set(k[3], k[4] + Math.sin(time * .8) * .02, 0); snake.scale.setScalar(k[5]);
    // scene 3: macro dolly onto the head
    const z3 = THREE.MathUtils.smoothstep(p, 2.2, 3);
    if (z3 > 0) {
      const v = head.position.clone().applyEuler(snake.rotation).multiplyScalar(k[5]);
      const tx = mob ? 0 : .55, ty = mob ? .55 : .15;
      snake.position.x += (tx - v.x - snake.position.x) * z3;
      snake.position.y += (ty - v.y - snake.position.y) * z3;
      snake.position.z = (mob ? 1.2 : 2.2) * z3 - v.z * z3;
    }
    rimA.color.set(g > .5 ? 0xff7a3a : 0xff2a2a);
    // giant word + panes
    const si = Math.min(3, Math.round(p));
    words.forEach((w, i) => w.classList.toggle('on', i === si));
    panes.forEach((w, i) => w.classList.toggle('on', i === si));
    // hotspots only in scene 2
    const show = Math.abs(p - 2) < .38;
    hs.forEach((el, i) => {
      el.classList.toggle('on', show);
      if (!show) return;
      const v = hsLocal[i]().clone(); snake.localToWorld(v); v.project(C);
      const x = (v.x * .5 + .5) * cv.clientWidth, y = (-v.y * .5 + .5) * cv.clientHeight;
      el.style.transform = `translate(${x}px,${y}px)`;
      el.classList.toggle('fl', x > cv.clientWidth * .62);
    });
    R.render(S, C);
  });
  // drop loader
  requestAnimationFrame(() => document.documentElement.classList.add('ready'));
}

/* ---------- light section bits ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; io.unobserve(e.target);
  const el = e.target, to = +el.dataset.n, t0 = performance.now();
  const f = now => { const k = Math.min(1, (now - t0) / 1400); el.textContent = Math.round(to * (1 - (1 - k) ** 3)).toLocaleString('en'); if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}), { threshold: .6 });
document.querySelectorAll('[data-n]').forEach(e => io.observe(e));
document.querySelectorAll('.tilt').forEach(c => {
  c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`; });
  c.addEventListener('pointerleave', () => c.style.transform = '');
});
