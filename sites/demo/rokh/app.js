import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const mob = () => innerWidth < 900;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

/* ---------- toast ---------- */
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); };
$$('[data-order]').forEach(b => b.onclick = () => toast('זה קונספט להדגמה · אין עדיין הזמנות'));

/* ---------- accessibility ---------- */
const A = JSON.parse(localStorage.getItem('rokh-a11y') || '[]');
A.forEach(c => root.classList.add(c));
$$('.a11y-panel [data-a]').forEach(b => {
  b.setAttribute('aria-pressed', A.includes(b.dataset.a));
  b.onclick = () => { const on = root.classList.toggle(b.dataset.a); b.setAttribute('aria-pressed', on);
    localStorage.setItem('rokh-a11y', JSON.stringify($$('.a11y-panel [data-a]').filter(x => root.classList.contains(x.dataset.a)).map(x => x.dataset.a))); };
});
$('#a11yb').onclick = () => { const p = $('#a11yp'), o = p.hidden; p.hidden = !o; $('#a11yb').setAttribute('aria-expanded', o); };
addEventListener('keydown', e => { if (e.key === 'Escape') { $('#a11yp').hidden = true; $('#a11yb').setAttribute('aria-expanded', false); } });

/* ---------- smooth scroll ---------- */
let lenis = null;
if (window.Lenis && !RM) lenis = new Lenis({ lerp: .085, smoothWheel: true });
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); lenis ? lenis.scrollTo(t, { duration: 2 }) : t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); }));

/* ---------- magnetic buttons (mouse only, max ~8px) ---------- */
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !RM) $$('.mag').forEach(b => {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; b.style.transform = `translate(${x * 16}px,${y * 12}px)`; });
  b.addEventListener('pointerleave', () => { b.style.transform = ''; });
});

/* ---------- loader ---------- */
let shown = 0, target = 0, finished = false;
const ldTick = () => { shown += (target - shown) * .12; $('#ldn').textContent = Math.round(shown); $('#ldb').style.width = shown + '%'; if (shown < 99.5) requestAnimationFrame(ldTick); else finish(); };
requestAnimationFrame(ldTick);
function finish() { if (finished) return; finished = true; $('#ldn').textContent = 100; setTimeout(() => $('#ld').classList.add('out'), 150); }
setTimeout(() => { target = 100; }, 12000);

/* ---------- parallax ---------- */
const PX = $$('[data-px]');
function parallax() {
  if (RM) return;
  const vh = innerHeight;
  for (const el of PX) { const r = el.parentElement.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) continue;
    const k = (r.top + r.height / 2 - vh / 2) / vh; el.style.transform = `translate3d(0,${k * +el.dataset.px}px,0) scale(1.12)`; }
}

/* ---------- scenes ---------- */
const sections = $$('#story .sc');
const words = $$('#big span');
let progress = 0, sec = -1;
function readScroll() {
  const vh = innerHeight, y = scrollY, T = sections.map(el => el.offsetTop);
  let pi = 0; while (pi < T.length - 2 && y >= T[pi + 1]) pi++;
  progress = clamp(pi + (y - T[pi]) / (T[pi + 1] - T[pi]), 0, sections.length - 1);
  const last = sections[sections.length - 1], end = last.offsetTop + last.offsetHeight;
  const out = clamp((y + vh * .3 - end) / (vh * .45), 0, 1);
  for (const el of [$('#gl'), $('#big')]) el.style.opacity = 1 - out;
  $('#nav').classList.toggle('solid', out > .5);
  document.body.classList.toggle('top-demo', y < 30);
  document.body.dataset.side = ['', 'r', 'l', 'r', 'l'][Math.round(progress)] || '';
  const s = Math.round(progress);
  if (s !== sec) { sec = s; sections.forEach((el, i) => el.classList.toggle('on', i === s)); words.forEach((w, i) => w.classList.toggle('hide', i !== s)); }
  if (!RM) $('#big').style.transform = `translateY(${-(progress % 1) * 40}px)`;
  parallax();
}
addEventListener('scroll', readScroll, { passive: true });
addEventListener('resize', readScroll);
readScroll();

/* ---------- three.js ---------- */
const cv = $('#gl');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { renderer = null; }

/* [azimuth, elevation, distance, tx, ty, tz, shiftX(+ = subject right), explode]
   azimuth 0 = camera on +Z (the front of the sofa). */
const KD = [
  [-.5, .2, 5.4, 0, .32, 0, 0, 0],
  [-.95, .3, 1.35, .35, .5, .05, -.2, 0],
  [.7, .32, 5.6, 0, .55, 0, .17, 1],
  [0, .12, 5.2, 0, .38, 0, -.18, 0],
  [.55, .24, 5.6, 0, .35, 0, .18, 0],
];
const KM = [
  [-.5, .22, 9.4, 0, .32, 0, 0, 0],
  [-.95, .3, 1.7, .35, .5, .05, 0, 0],
  [.7, .34, 10.2, 0, .55, 0, 0, 1],
  [0, .14, 8.6, 0, .38, 0, 0, 0],
  [.55, .26, 9.2, 0, .35, 0, 0, 0],
];
const SY_M = .2;

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, mob() ? 1.6 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, .05, 100);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .7;
  // studio light: warm key spot from the window side, soft shadow on a catcher floor, cool rim
  const key = new THREE.SpotLight(0xfff0dc, 40, 20, .55, .8, 1.4); key.position.set(-2.6, 4.6, 3.2); key.castShadow = true;
  key.shadow.mapSize.set(mob() ? 1024 : 2048, mob() ? 1024 : 2048); key.shadow.bias = -.0005; key.shadow.normalBias = .02; key.shadow.radius = 6;
  key.target.position.set(0, .3, 0); scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xe4ecff, .8); rim.position.set(3, 2.5, -3); scene.add(rim);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: .22 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const P = {}; let ready = false, gltfRef = null;
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  loader.load('sofa.glb', g => {
    gltfRef = g; scene.add(g.scene);
    g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } if (o.isLight) o.visible = false; });
    for (const n of ['GlamVelvetSofa_fabric', 'GlamVelvetSofa_legs', 'GlamVelvetSofa_feet']) { const o = g.scene.getObjectByName(n); if (o) P[n] = { o, y: o.position.y }; }
    ready = true; target = 100;
  }, e => { target = e.total ? Math.min(96, e.loaded / e.total * 100) : Math.min(90, target + 8); }, () => { target = 100; toast('המודל לא נטען'); });

  /* colors: KHR_materials_variants */
  async function setVariant(name) {
    if (!gltfRef) return;
    const ext = gltfRef.userData.gltfExtensions?.KHR_materials_variants; if (!ext) return;
    const vi = ext.variants.findIndex(v => v.name === name);
    const jobs = [];
    gltfRef.scene.traverse(o => {
      const m = o.isMesh && o.userData.gltfExtensions?.KHR_materials_variants; if (!m) return;
      if (!o.userData.orig) o.userData.orig = o.material;
      const map = m.mappings.find(x => x.variants.includes(vi));
      jobs.push(map ? gltfRef.parser.getDependency('material', map.material).then(mt => { o.material = mt; gltfRef.parser.assignFinalMaterial(o); }) : Promise.resolve(o.material = o.userData.orig));
    });
    await Promise.all(jobs);
  }
  $$('.sw button').forEach(b => b.onclick = () => {
    $$('.sw button').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#swn').textContent = b.dataset.he; setVariant(b.dataset.v);
  });

  let drag = null, extra = 0, vel = 0;
  cv.addEventListener('pointerdown', e => { if (sec === 0 || sec === 4) { drag = e.clientX; vel = 0; } });
  addEventListener('pointermove', e => { if (drag !== null) { vel = (e.clientX - drag) * -.006; extra += vel; drag = e.clientX; } }, { passive: true });
  addEventListener('pointerup', () => drag = null); addEventListener('pointercancel', () => drag = null);

  let W = 1, H = 1;
  function resize() { W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); cam.aspect = W / H; cam.fov = cam.aspect < .8 ? 38 : 30; cam.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();

  const cur = KD[0].slice(), tgt = new THREE.Vector3(), v3 = new THREE.Vector3();
  const tags = $$('.tg'), TAGP = [[0, .62, .1], [.95, .12, .3], [-.98, .02, .32]];
  const clock = new THREE.Clock(); let auto = 0, sy = 0;

  function frame() {
    const dt = Math.min(clock.getDelta(), .05);
    lenis?.raf(performance.now());
    const K = mob() ? KM : KD;
    const i = Math.floor(progress), f = ease(progress - i), a = K[i], b = K[Math.min(i + 1, K.length - 1)];
    const k = RM ? 1 : 1 - Math.pow(.92, dt * 60);
    for (let n = 0; n < 8; n++) cur[n] = lerp(cur[n], lerp(a[n], b[n], f), k);
    const idle = sec === 0 || sec === 4;
    if (!RM && idle && drag === null) auto += dt * .07;
    if (drag === null) { extra += vel; vel *= .94; }
    if (!idle) { extra = lerp(extra, 0, .05); auto = lerp(auto, 0, .05); }
    const az = cur[0] + extra + Math.sin(auto) * .3, el = cur[1], d = cur[2];
    tgt.set(cur[3], cur[4], cur[5]);
    cam.position.set(tgt.x + d * Math.sin(az) * Math.cos(el), tgt.y + d * Math.sin(el), tgt.z + d * Math.cos(az) * Math.cos(el));
    cam.lookAt(tgt);
    sy = lerp(sy, mob() ? SY_M : 0, .1);
    cam.setViewOffset(W, H, -cur[6] * W, sy * H, W, H);

    const ex = ease(clamp(cur[7], 0, 1));
    if (ready) {
      P.GlamVelvetSofa_fabric && (P.GlamVelvetSofa_fabric.o.position.y = P.GlamVelvetSofa_fabric.y + ex * .42);
      P.GlamVelvetSofa_legs && (P.GlamVelvetSofa_legs.o.position.y = P.GlamVelvetSofa_legs.y + ex * .1);
      P.GlamVelvetSofa_feet && (P.GlamVelvetSofa_feet.o.position.y = P.GlamVelvetSofa_feet.y - ex * .02);
    }
    renderer.render(scene, cam);

    const ton = clamp(1 - Math.abs(progress - 2) * 3, 0, 1);
    tags.forEach((tg, j) => {
      tg.style.opacity = ton; if (ton <= 0) return;
      const p = TAGP[j]; v3.set(p[0], p[1] + (j === 0 ? ex * .42 : j === 1 ? ex * .1 : 0), p[2]).project(cam);
      const x = (v3.x * .5 + .5) * W, y = (-v3.y * .5 + .5) * H;
      tg.style.transform = `translate(${clamp(x - tg.offsetWidth / 2, 8, W - tg.offsetWidth - 8)}px,${clamp(y - 16, 70, H - 50)}px)`;
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
} else {
  target = 100; cv.remove();
  const f = tm => { lenis?.raf(tm); requestAnimationFrame(f); }; requestAnimationFrame(f);
}
