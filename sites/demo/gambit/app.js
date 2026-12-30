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

/* ---------- toast ---------- */
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); };
$$('[data-order]').forEach(b => b.onclick = () => toast('זה קונספט להדגמה · אין עדיין הזמנות'));

/* ---------- accessibility ---------- */
const A = JSON.parse(localStorage.getItem('gambit-a11y') || '[]');
A.forEach(c => root.classList.add(c));
$$('.a11y-panel [data-a]').forEach(b => {
  b.setAttribute('aria-pressed', A.includes(b.dataset.a));
  b.onclick = () => { const on = root.classList.toggle(b.dataset.a); b.setAttribute('aria-pressed', on);
    localStorage.setItem('gambit-a11y', JSON.stringify($$('.a11y-panel [data-a]').filter(x => root.classList.contains(x.dataset.a)).map(x => x.dataset.a))); };
});
$('#a11yb').onclick = () => { const p = $('#a11yp'), o = p.hidden; p.hidden = !o; $('#a11yb').setAttribute('aria-expanded', o); };
addEventListener('keydown', e => { if (e.key === 'Escape') { $('#a11yp').hidden = true; $('#a11yb').setAttribute('aria-expanded', false); } });

/* ---------- smooth scroll ---------- */
let lenis = null;
if (window.Lenis && !RM) lenis = new Lenis({ lerp: .085, smoothWheel: true });
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); lenis ? lenis.scrollTo(t, { duration: 2 }) : t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); }));

/* ---------- magnetic buttons (mouse only) ---------- */
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !RM) $$('.mag').forEach(b => {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; b.style.transform = `translate(${x * 16}px,${y * 12}px)`; });
  b.addEventListener('pointerleave', () => { b.style.transform = ''; });
});

/* ---------- loader ---------- */
let shown = 0, target = 0, finished = false;
const ldTick = () => { shown += (target - shown) * .1; $('#ldn').textContent = Math.round(shown); $('#ldb').style.width = shown + '%'; if (shown < 99.5) requestAnimationFrame(ldTick); else finish(); };
requestAnimationFrame(ldTick);
function finish() { if (finished) return; finished = true; $('#ldn').textContent = 100; setTimeout(() => $('#ld').classList.add('out'), 150); }
setTimeout(() => { target = 100; }, 14000);

/* ---------- parallax on the craft photos ---------- */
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
const moves = $$('#moves b');
let progress = 0, sec = -1;
function readScroll() {
  const vh = innerHeight, y = scrollY, T = sections.map(el => el.offsetTop);
  let pi = 0; while (pi < T.length - 2 && y >= T[pi + 1]) pi++;
  progress = clamp(pi + (y - T[pi]) / (T[pi + 1] - T[pi]), 0, sections.length - 1);
  const last = sections[sections.length - 1], end = last.offsetTop + last.offsetHeight;
  const out = clamp((y + vh * .3 - end) / (vh * .45), 0, 1);
  for (const el of [$('#gl'), $('#big'), $('#spot')]) el.style.opacity = 1 - out;
  $('#nav').classList.toggle('solid', out > .5);
  document.body.classList.toggle('top-demo', y < 30);
  document.body.dataset.side = ['', 'r', 'r', 'r', 'l'][Math.round(progress)] || '';
  const s = Math.round(progress);
  if (s !== sec) { sec = s; sections.forEach((el, i) => el.classList.toggle('on', i === s)); words.forEach((w, i) => w.classList.toggle('hide', i !== s)); }
  if (!RM) $('#big').style.transform = `translateY(${-(progress % 1) * 36}px)`;
  parallax();
}
addEventListener('scroll', readScroll, { passive: true });
addEventListener('resize', readScroll);
readScroll();

/* ---------- three.js ---------- */
const cv = $('#gl');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { renderer = null; }

/* camera keyframes per scene: [azimuth, elevation, distance, tx, ty, tz, shiftX, explode, play]
   azimuth PI = camera on White's side. shiftX moves the subject on screen (+ = to the right). */
const KD = [
  [Math.PI + .55, .58, 7.6, 0, -.35, 0, -.17, 0, 0],
  [Math.PI + .62, .22, 2.7, -.17, .5, -1.23, -.3, 0, 0],
  [Math.PI - .95, .40, 9.8, 0, .4, 0, -.16, 1, 0],
  [Math.PI, 1.12, 6.6, 0, 0, -.05, -.21, 0, 0],
  [Math.PI + .6, .62, 7.2, 0, .05, 0, .27, 0, 1],
];
const KM = [
  [Math.PI + .55, .66, 14, 0, .05, 0, 0, 0, 0],
  [Math.PI + .5, .2, 2.8, -.17, .5, -1.23, 0, 0, 0],
  [Math.PI - .95, .44, 13.5, 0, .45, 0, 0, 1, 0],
  [Math.PI, 1.2, 11.5, 0, 0, -.05, 0, 0, 0],
  [Math.PI + .6, .7, 13, 0, .05, 0, 0, 0, 1],
];
const SHIFTY_M = [.2, .22, .2, .2, .2]; // phone: subject sits in the upper half

const FX = { a: .219, b: .156, c: .094, d: .031, e: -.031, f: -.094, g: -.156, h: -.219 };
const sq = s => [FX[s[0]], -.219 + (+s[1] - 1) * .0625];
const START = {
  Castle_W1: 'a1', Knight_W1: 'b1', Bishop_W1: 'c1', Queen_W: 'd1', King_W: 'e1', Bishop_W2: 'f1', Knight_W2: 'g1', Castle_W2: 'h1',
  Castle_B2: 'a8', Knight_B2: 'b8', Bishop_B2: 'c8', Queen_B: 'd8', King_B: 'e8', Bishop_B1: 'f8', Knight_B1: 'g8', Castle_B1: 'h8',
};
'abcdefgh'.split('').forEach((f, i) => { START['Pawn_Body_W' + (i + 1)] = f + '2'; START['Pawn_Body_B' + (8 - i)] = f + '7'; });
// Italian Game: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5
const PLY = [['Pawn_Body_W5', 'e4'], ['Pawn_Body_B4', 'e5'], ['Knight_W2', 'f3'], ['Knight_B2', 'c6'], ['Bishop_W2', 'c4'], ['Bishop_B1', 'c5']];
const TIER = n => n.startsWith('Pawn') ? .09 : n.startsWith('King') ? .36 : n.startsWith('Queen') ? .3 : n.startsWith('Castle') ? .16 : n.startsWith('Knight') ? .2 : .25;

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, mob() ? 1.6 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, .05, 200);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .45;
  // studio lighting: warm key spot with soft shadows, cool-neutral rim, low fill
  const key = new THREE.SpotLight(0xffe0b5, 80, 30, .5, .6, 1.6); key.position.set(1.6, 7.5, -3.2); key.castShadow = true;
  key.shadow.mapSize.set(mob() ? 1024 : 2048, mob() ? 1024 : 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .02; key.shadow.radius = 4;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xdfe8ff, 1.1); rim.position.set(-4, 3, 5); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffd7a8, .35); fill.position.set(3, 1.5, -6); scene.add(fill);

  const board = new THREE.Group(); scene.add(board);
  const S = 5.6; board.scale.setScalar(S);
  const P = {}; let ready = false;

  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  loader.load('chess.glb', g => {
    const m = g.scene; board.add(m);
    // re-tone the marble/glass set to wood + brass (multiplies the baked textures)
    const TONE = { White: 0xe2c49a, Black: 0x6b4128, Chessboard: 0x9a6a42 };
    m.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
      const mt = o.material, n = mt.name || '';
      if (n.startsWith('Pawn_Top')) { o.material = new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 1, roughness: .28, normalMap: mt.normalMap || null }); return; }
      const k = n === 'Chessboard' ? 'Chessboard' : n.endsWith('White') ? 'White' : 'Black';
      mt.color.setHex(TONE[k]); if (k === 'Chessboard') { mt.envMapIntensity = .15; mt.roughness = .85; } mt.roughness = Math.max(mt.roughness, .55); mt.needsUpdate = true; });
    for (const [n, s] of Object.entries(START)) {
      const o = m.getObjectByName(n); if (!o) continue;
      const [x, z] = sq(s); o.position.x = x; o.position.z = z;
      P[n] = { o, home: o.position.clone(), r: Math.random() * TAU };
    }
    ready = true; target = 100;
  }, e => { target = e.total ? Math.min(96, e.loaded / e.total * 100) : Math.min(90, target + 6); }, () => { target = 100; toast('המודל לא נטען'); });

  let drag = null, extra = 0, vel = 0;
  cv.addEventListener('pointerdown', e => { if (sec === 0 || sec === 4) { drag = e.clientX; vel = 0; } });
  addEventListener('pointermove', e => { if (drag !== null) { vel = (e.clientX - drag) * -.006; extra += vel; drag = e.clientX; } }, { passive: true });
  addEventListener('pointerup', () => drag = null); addEventListener('pointercancel', () => drag = null);

  let W = 1, H = 1;
  function resize() { W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); cam.aspect = W / H; cam.fov = cam.aspect < .8 ? 38 : 30; cam.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();

  const cur = KD[0].slice(), tgt = new THREE.Vector3(), v3 = new THREE.Vector3();
  const tags = $$('.tg'), TAGN = ['King_W', 'Queen_W', 'Castle_W1', 'Bishop_W2', 'Knight_W2', 'Pawn_Body_W5'];
  const clock = new THREE.Clock(); let auto = 0, sy = 0;

  function frame() {
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
    lenis?.raf(performance.now());
    const K = mob() ? KM : KD;
    const i = Math.floor(progress), f = ease(progress - i), a = K[i], b = K[Math.min(i + 1, K.length - 1)];
    const k = RM ? 1 : 1 - Math.pow(.92, dt * 60);
    for (let n = 0; n < 9; n++) cur[n] = lerp(cur[n], lerp(a[n], b[n], f), k);
    // play is driven straight from scroll inside scene 3 (no smoothing lag on the moves)
    const play = clamp((progress - 2.75) / .7, 0, 1) * PLY.length;
    const idle = sec === 0 || sec === 4;
    if (!RM && idle && drag === null) auto += dt * .06;
    if (drag === null) { extra += vel; vel *= .94; }
    if (!idle) { extra = lerp(extra, 0, .05); auto = lerp(auto, 0, .05); }
    const az = cur[0] + extra + Math.sin(auto) * .25, el = cur[1], d = cur[2];
    tgt.set(cur[3], cur[4], cur[5]);
    cam.position.set(tgt.x + d * Math.sin(az) * Math.cos(el), tgt.y + d * Math.sin(el), tgt.z + d * Math.cos(az) * Math.cos(el));
    cam.lookAt(tgt);
    sy = lerp(sy, mob() ? lerp(SHIFTY_M[i], SHIFTY_M[Math.min(i + 1, 4)], f) : 0, .1);
    cam.setViewOffset(W, H, -cur[6] * W, sy * H, W, H);

    if (ready) {
      const ex = ease(clamp(cur[7], 0, 1));
      for (const [n, p] of Object.entries(P)) {
        p.o.position.copy(p.home);
        // exploded view: tiers by piece type, slight outward drift, slow spin
        if (ex > 0) { p.o.position.y += TIER(n) * ex * .6; p.o.position.x *= 1 + ex * .25; p.o.position.z *= 1 + ex * .25; p.o.rotation.y = ex * (p.r * .3 + Math.sin(t * .5 + p.r) * .15); }
        else p.o.rotation.y = 0;
      }
      PLY.forEach(([n, to], j) => {
        const tt = clamp(play - j, 0, 1); if (tt <= 0 || !P[n]) return;
        const e2 = ease(tt), [x, z] = sq(to), p = P[n];
        p.o.position.x = lerp(p.home.x, x, e2); p.o.position.z = lerp(p.home.z, z, e2); p.o.position.y = p.home.y + Math.sin(Math.PI * tt) * .06;
      });
      moves.forEach((li, j) => li.classList.toggle('on', play > j + .5));
    }
    renderer.render(scene, cam);

    if (ready) {
      const ton = clamp(1 - Math.abs(progress - 2) * 3, 0, 1);
      tags.forEach((tg, j) => {
        tg.style.opacity = ton; if (ton <= 0) return;
        P[TAGN[j]].o.getWorldPosition(v3); v3.y += .25; v3.project(cam);
        const x = (v3.x * .5 + .5) * W, y = (-v3.y * .5 + .5) * H;
        tg.style.transform = `translate(${clamp(x - tg.offsetWidth / 2, 8, W - tg.offsetWidth - 8)}px,${clamp(y - 30, 70, H - 50)}px)`;
      });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
} else {
  target = 100; cv.remove();
  const f = tm => { lenis?.raf(tm); requestAnimationFrame(f); }; requestAnimationFrame(f);
}
