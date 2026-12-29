import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const mob = () => innerWidth < 900;
const TAU = Math.PI * 2;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

/* ---------- toast / reserve ---------- */
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2400); };
$('#res').onclick = () => toast('Concept demo · reservations are not open');

/* ---------- accessibility ---------- */
const A = JSON.parse(localStorage.getItem('strata-a11y') || '[]');
A.forEach(c => root.classList.add(c));
$$('.a11y-panel [data-a]').forEach(b => {
  b.setAttribute('aria-pressed', A.includes(b.dataset.a));
  b.onclick = () => { const on = root.classList.toggle(b.dataset.a); b.setAttribute('aria-pressed', on);
    localStorage.setItem('strata-a11y', JSON.stringify($$('.a11y-panel [data-a]').filter(x => root.classList.contains(x.dataset.a)).map(x => x.dataset.a))); };
});
$('#a11yb').onclick = () => { const p = $('#a11yp'), o = p.hidden; p.hidden = !o; $('#a11yb').setAttribute('aria-expanded', o); };
addEventListener('keydown', e => { if (e.key === 'Escape') { $('#a11yp').hidden = true; $('#a11yb').setAttribute('aria-expanded', false); } });

/* ---------- smooth scroll ---------- */
let lenis = null;
if (window.Lenis && !RM) {
  lenis = new Lenis({ lerp: .085, smoothWheel: true });
}
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); lenis ? lenis.scrollTo(t, { duration: 2.2 }) : t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); }));

/* ---------- magnetic buttons (mouse only, max ~8px) ---------- */
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !RM) $$('.mag').forEach(b => {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; b.style.transform = `translate(${x * 16}px,${y * 12}px)`; });
  b.addEventListener('pointerleave', () => { b.style.transform = ''; });
});

/* ---------- loader ---------- */
let shown = 0, target = 0, finished = false;
const ldTick = () => { shown += (target - shown) * .1; $('#ldn').textContent = Math.round(shown); $('#ldb').style.width = shown + '%'; if (shown < 99.5) requestAnimationFrame(ldTick); else finish(); };
requestAnimationFrame(ldTick);
function finish() { if (finished) return; finished = true; $('#ldn').textContent = 100; setTimeout(() => $('#ld').classList.add('out'), 150); }
setTimeout(() => { target = 100; }, 12000); // never hang

/* ---------- stars ---------- */
const st = $('#stars');
function drawStars() {
  const d = Math.min(devicePixelRatio, 2), w = st.width = innerWidth * d, h = st.height = innerHeight * d, c = st.getContext('2d');
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 520; i++) {
    const r = rnd() < .92 ? .5 + rnd() * .7 : 1.1 + rnd() * .9;
    c.globalAlpha = .25 + rnd() * .75; c.fillStyle = rnd() < .12 ? '#cfe6ff' : '#fff';
    c.beginPath(); c.arc(rnd() * w, rnd() * h * .85, r * d, 0, TAU); c.fill();
  }
}
drawStars();

/* ---------- altimeter tape ---------- */
const tape = $('#tape'), TK = [];
for (let i = 0; i < 31; i++) { const t = document.createElement('i'); tape.appendChild(t); TK.push(t); }

/* ---------- scenes ---------- */
const sections = $$('#story .sc');
const words = $$('#big span');
const ALT = [0, 10000, 20000, 30000, 36000];
const SKY = [ // top, bottom, halo
  ['#22355a', '#f2a35b', [255, 154, 60, .45]],
  ['#1c4886', '#8cc0ea', [255, 226, 180, .38]],
  ['#0e2858', '#3d74b3', [159, 211, 255, .36]],
  ['#06132c', '#163563', [159, 211, 255, .30]],
  ['#010207', '#071530', [255, 154, 60, .32]],
];
const STARS = [0, 0, 0, .35, 1], EARTH = [0, 0, 0, .25, 1];
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const rgb = a => `rgb(${a.map(Math.round).join(',')})`;

let progress = 0, sec = -1, alt = 0;
function readScroll() {
  const vh = innerHeight, y = scrollY, T = sections.map(el => el.offsetTop);
  let pi = 0; while (pi < T.length - 2 && y >= T[pi + 1]) pi++;
  progress = clamp(pi + (y - T[pi]) / (T[pi + 1] - T[pi]), 0, sections.length - 1);
  const last = sections[sections.length - 1], end = last.offsetTop + last.offsetHeight;
  const out = clamp((scrollY + vh * .3 - end) / (vh * .45), 0, 1);
  for (const el of [$('#gl'), $('#big'), $('#halo'), $('#hud')]) el.style.opacity = 1 - out;
  $('#nav').classList.toggle('solid', out > .5);
  document.body.classList.toggle('top-demo', scrollY < 30);
  const s = Math.round(progress);
  if (s !== sec) { sec = s; sections.forEach((el, i) => el.classList.toggle('on', i === s)); words.forEach((w, i) => w.classList.toggle('hide', i !== s)); }
  // sky
  const i = Math.floor(progress), f = progress - i, j = Math.min(i + 1, 4);
  const a = SKY[i], b = SKY[j];
  root.style.setProperty('--top', rgb(mix(hex(a[0]), hex(b[0]), f)));
  root.style.setProperty('--bot', rgb(mix(hex(a[1]), hex(b[1]), f)));
  const g = mix(a[2], b[2], f); root.style.setProperty('--glow', `rgba(${g.slice(0, 3).map(Math.round).join(',')},${g[3].toFixed(3)})`);
  root.style.setProperty('--stars', lerp(STARS[i], STARS[j], f).toFixed(3));
  root.style.setProperty('--earth', lerp(EARTH[i], EARTH[j], f).toFixed(3));
  alt = lerp(ALT[i], ALT[j], f);
  if (!RM) { st.style.transform = `translateY(${-progress * 18}px)`; $('#big').style.transform = `translateY(${-(progress % 1) * 40}px)`; }
}
addEventListener('scroll', readScroll, { passive: true });
addEventListener('resize', () => { drawStars(); readScroll(); });
readScroll();

/* ISA standard atmosphere: real numbers, live */
const fmt = n => Math.round(n).toLocaleString('en-US');
let altShown = 0;
function hud() {
  altShown = lerp(altShown, alt, .12);
  const ft = altShown, m = ft * .3048;
  const T = m < 11000 ? 15 - .0065 * m : -56.5;
  const P = m < 11000 ? Math.pow(1 - 2.25577e-5 * m, 5.25588) : .2234 * Math.exp(-(m - 11000) / 6341.6);
  $('#alt').textContent = fmt(Math.round(ft / 10) * 10);
  $('#oat').textContent = (T > 0 ? '+' : T < 0 ? '−' : '') + Math.abs(T).toFixed(1);
  $('#air').textContent = Math.round(P * 100);
  const base = Math.round(ft / 500) * 500;
  TK.forEach((t, k) => { const v = base + (k - 15) * 500, y = 150 - (v - ft) / 500 * 10; t.style.top = y + 'px'; t.classList.toggle('l', v % 5000 === 0); });
}

/* ---------- three.js ---------- */
const cv = $('#gl');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { renderer = null; }

/* keyframes per scene: [rotX, rotY, rotZ, x, y, scale, explode, camZ] (helmet faces +Z) */
const KD = [
  [0.04, -0.45, 0, 0.00, -0.12, 1.00, 0, 6.2],
  [0.10, -0.28, 0, -0.42, -0.60, 1.00, 0, 2.9],   // macro on the goggles
  [0.20, -0.85, 0, 0.52, -0.06, 0.80, 1, 6.6],    // exploded
  [0.02, -1.52, 0, 0.55, -0.06, 0.92, 0, 6.3],    // side profile
  [0.05, -0.30 + TAU, 0, -0.50, -0.08, 0.98, 0, 6.2],
];
const KM = [
  [0.04, -0.45, 0, 0, 0.92, 0.80, 0, 7.4],
  [0.10, -0.28, 0, 0, 0.02, 1.00, 0, 3.4],
  [0.20, -0.85, 0, 0, 0.86, 0.66, 1, 7.6],
  [0.02, -1.52, 0, 0, 1.02, 0.62, 0, 7.6],
  [0.05, -0.30 + TAU, 0, 0, 0.92, 0.70, 0, 7.6],
];
const KEY = [[255, 196, 140], [255, 244, 228], [214, 232, 255], [200, 224, 255], [255, 214, 170]];

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, mob() ? 1.75 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, .05, 100);
  cam.position.set(0, 0, 6);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .8;
  const key = new THREE.DirectionalLight(0xffc48c, 2.2); key.position.set(2.5, 3, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fd3ff, 2.4); rim.position.set(-3.5, 2, -3); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffffff, .35); fill.position.set(-2, -1, 3); scene.add(fill);

  const rig = new THREE.Group(); scene.add(rig);
  const spin = new THREE.Group(); rig.add(spin);
  let model = null, leather = null, lensObj = null;
  const parts = [], TAGO = [];

  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  loader.load('helmet.glb', g => {
    model = g.scene;
    const bb = new THREE.Box3().setFromObject(model), c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3());
    model.position.sub(c);
    spin.scale.setScalar(2.15 / sz.y);
    spin.add(model);
    const by = n => { let f = null; model.traverse(o => { if (!f && o.isMesh && o.name.startsWith(n)) f = o; }); return f; };
    const ex = { LeatherParts: [0, .17, -.07], GlassPlastic: [0, .11, .24], Lenses: [0, .13, .38], Hose: [.13, -.07, .27], MetalParts: [-.22, .02, 0], RubberWood: [0, -.06, 0] };
    for (const [n, d] of Object.entries(ex)) { const o = by(n); if (!o) continue; parts.push({ obj: o, base: o.position.clone(), dir: new THREE.Vector3(...d) }); TAGO.push(o); }
    model.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; });
    leather = by('LeatherParts')?.material || null;
    lensObj = by('Lenses');
    if (lensObj) { const m = lensObj.material; m.transmission = 0; m.transparent = true; m.opacity = .55; m.roughness = .04; m.metalness = 0; m.envMapIntensity = 1.6; m.depthWrite = false; m.needsUpdate = true; }
    target = 100;
  }, e => { target = e.total ? Math.min(96, e.loaded / e.total * 100) : Math.min(90, target + 8); }, () => { target = 100; toast('3D model could not load'); });

  /* leather colourways */
  const want = new THREE.Color(1, 1, 1); let pop = 0;
  $$('#sw button').forEach(b => b.onclick = () => {
    $$('#sw button').forEach(x => x.setAttribute('aria-pressed', x === b)); want.set(b.dataset.c); pop = 1;
  });

  /* drag to turn (hero + last scene) */
  let drag = null, extra = 0, vel = 0, auto = 0;
  cv.addEventListener('pointerdown', e => { if (sec === 0 || sec === 4) { drag = e.clientX; vel = 0; } });
  addEventListener('pointermove', e => { if (drag !== null) { vel = (e.clientX - drag) * .008; extra += vel; drag = e.clientX; } }, { passive: true });
  addEventListener('pointerup', () => drag = null); addEventListener('pointercancel', () => drag = null);

  function resize() { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < .8 ? 40 : 30; cam.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();

  const cur = KD[0].slice(), v3 = new THREE.Vector3(), bx = new THREE.Box3(), kc = new THREE.Color();
  const ptags = $$('.tg.pt'), lt = $('#t-lens'), halo = $('#halo');
  const clock = new THREE.Clock();

  function place(el, obj, on, dx) {
    el.style.opacity = on; if (on <= 0) return;
    bx.setFromObject(obj).getCenter(v3); v3.project(cam);
    const W = innerWidth, H = innerHeight, x = (v3.x * .5 + .5) * W, y = (-v3.y * .5 + .5) * H;
    el.style.transform = `translate(${clamp(x + dx, 8, W - el.offsetWidth - 8)}px,${clamp(y - 16, 70, H - 50)}px)`;
  }

  function frame() {
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
    lenis?.raf(performance.now());
    hud();
    const K = mob() ? KM : KD;
    const i = Math.floor(progress), f = ease(progress - i), a = K[i], b = K[Math.min(i + 1, K.length - 1)];
    const k = RM ? 1 : .085;
    for (let n = 0; n < 8; n++) cur[n] = lerp(cur[n], lerp(a[n], b[n], f), k);
    const idle = sec === 0 || sec === 4;
    if (!RM && idle && drag === null) auto += dt * .25;
    if (drag === null) { extra += vel; vel *= .94; }
    if (!idle) { extra = lerp(extra, Math.round(extra / TAU) * TAU, .05); auto = lerp(auto, 0, .05); }
    pop = lerp(pop, 0, .07);
    spin.rotation.set(cur[0] + (RM ? 0 : Math.sin(t * .7) * .015), cur[1] + extra + Math.sin(auto) * .35, cur[2]);
    rig.position.set(cur[3] * (cam.aspect > 1 ? cam.aspect * .62 : 1), cur[4] + (RM ? 0 : Math.sin(t * .9) * .025), 0);
    rig.scale.setScalar(cur[5] * (1 + pop * .05));
    cam.position.z = cur[7];
    const e = ease(clamp(cur[6], 0, 1));
    for (const p of parts) p.obj.position.copy(p.base).addScaledVector(p.dir, e);
    // light follows the climb
    const ki = Math.min(Math.floor(progress), 3), kf = progress - ki, kk = mix(KEY[ki], KEY[ki + 1], kf);
    key.color.setRGB(kk[0] / 255, kk[1] / 255, kk[2] / 255, THREE.SRGBColorSpace);
    if (leather) { leather.color.lerp(want, .08); }
    renderer.render(scene, cam);

    // halo follows the helmet
    rig.getWorldPosition(v3); v3.project(cam);
    halo.style.left = (v3.x * .5 + .5) * 100 + '%'; halo.style.top = (-v3.y * .5 + .5) * 100 + '%';

    if (model) {
      const ton = clamp(1 - Math.abs(progress - 2) * 3, 0, 1);
      ptags.forEach((tg, n) => TAGO[n] && place(tg, TAGO[n], ton * (mob() && n === 2 ? 0 : 1), mob() ? (n % 2 ? 26 : -tg.offsetWidth - 26) : 34));
      if (lensObj) place(lt, lensObj, clamp(1 - Math.abs(progress - 1) * 3, 0, 1) * (mob() ? 0 : 1), 120);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
} else {
  target = 100; cv.remove(); $('#big span').textContent = 'STRATA';
  const f = t => { lenis?.raf(t); hud(); requestAnimationFrame(f); }; requestAnimationFrame(f);
}
