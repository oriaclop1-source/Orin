import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const mob = () => innerWidth < 900;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const ils = n => '₪' + n.toLocaleString('he-IL');

/* ---------- toast ---------- */
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); };

/* ---------- accessibility ---------- */
const A = JSON.parse(localStorage.getItem('tzel-a11y') || '[]');
A.forEach(c => root.classList.add(c));
$$('.a11y-panel [data-a]').forEach(b => {
  b.setAttribute('aria-pressed', A.includes(b.dataset.a));
  b.onclick = () => { const on = root.classList.toggle(b.dataset.a); b.setAttribute('aria-pressed', on);
    localStorage.setItem('tzel-a11y', JSON.stringify($$('.a11y-panel [data-a]').filter(x => root.classList.contains(x.dataset.a)).map(x => x.dataset.a))); };
});
$('#a11yb').onclick = () => { const p = $('#a11yp'), o = p.hidden; p.hidden = !o; $('#a11yb').setAttribute('aria-expanded', o); };

/* ---------- products (illustrative) ---------- */
const PRODUCTS = [
  { id: 'tee', name: 'טי כבדה', sub: 'כותנה 240 גרם, גזרה רחבה', price: 129, sizes: ['S', 'M', 'L', 'XL'],
    colors: [['זית', '#6f8a5c', 'img/tee-olive.webp'], ['ים', '#2f8a78', 'img/tee-sea.webp'], ['אבן', '#7d8682', 'img/tee-stone.webp']] },
  { id: 'white', name: 'טי לבנה', sub: 'כותנה 240 גרם, צווארון עבה', price: 119, sizes: ['S', 'M', 'L', 'XL'], img: 'img/tee-white.webp' },
  { id: 'hood', name: 'קפוצ׳ון חול', sub: 'פוטר 380 גרם', price: 289, sizes: ['S', 'M', 'L', 'XL'], img: 'img/hoodie.webp' },
  { id: 'wind', name: 'מעיל רוח', sub: 'ניילון קל, נקפל לכיס', price: 349, sizes: ['S', 'M', 'L', 'XL'], img: 'img/wind.webp' },
  { id: 'jeans', name: 'ג׳ינס רחב', sub: 'דנים כהה 13 אונקיות', price: 299, sizes: ['28', '30', '32', '34'], img: 'img/jeans.webp' },
  { id: 'cap', name: 'כובע לבן', sub: 'רשת מאחור, סגירה מתכווננת', price: 99, sizes: ['אחת'], img: 'img/cap.webp' },
  { id: 'shades', name: 'משקפי צל', sub: 'בוחרים מסגרת ועדשה בתלת־ממד', price: 290, img: 'img/shades.webp', dark: true, to3d: true },
];
const grid = $('#grid');
grid.innerHTML = PRODUCTS.map(p => {
  const img = p.colors ? p.colors[0][2] : p.img;
  const colors = p.colors ? `<div class="opts" role="group" aria-label="צבע">${p.colors.map((c, i) => `<button class="dot" aria-pressed="${!i}" data-c="${i}" aria-label="${c[0]}"><i style="background:${c[1]}"></i></button>`).join('')}</div>` : '';
  const sizes = p.sizes ? `<div class="opts" role="group" aria-label="מידה">${p.sizes.map((s, i) => `<button aria-pressed="${p.sizes.length === 1 || (i === 1)}" data-s="${s}">${s}</button>`).join('')}</div>` : '';
  const btn = p.to3d ? `<a class="btn ghost add" href="#s3">לבחור צבע בתלת־ממד</a>` : `<button class="btn add" data-add="${p.id}">להוסיף לסל</button>`;
  return `<article class="card" data-id="${p.id}"><div class="im${p.dark ? ' dk' : ''}"><img src="${img}" alt="${p.name}" loading="lazy" width="900" height="1125"></div>
  <div class="tl"><h3>${p.name}</h3><span class="pr">${ils(p.price)}</span></div><p class="sub">${p.sub}</p>${colors}${sizes}${btn}</article>`;
}).join('');
grid.addEventListener('click', e => {
  const b = e.target.closest('.opts button'); if (!b) return;
  const g = b.parentElement; $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b));
  if (b.dataset.c) { const card = b.closest('.card'), p = PRODUCTS.find(x => x.id === card.dataset.id); $('img', card).src = p.colors[+b.dataset.c][2]; }
});

/* ---------- bag ---------- */
const BAG = JSON.parse(localStorage.getItem('tzel-bag') || '[]');
const bagEl = $('#bag');
const LOOK = { frame: 'silver', lens: 'smoke' };
const HE = { silver: 'כסף', gold: 'זהב', black: 'שחור', smoke: 'עשן', amber: 'ענבר', green: 'ירוק' };
function renderBag() {
  $('#bagn').textContent = BAG.length;
  $('#bagl').innerHTML = BAG.length ? BAG.map((it, i) => `<li><img src="${it.img}" alt=""><div><b>${it.name}</b><small>${it.opt}</small><button class="rm" data-rm="${i}">להסיר</button></div><span dir="ltr">${ils(it.price)}</span></li>`).join('') : '<li class="empty">הסל ריק.</li>';
  $('#bagt2').textContent = ils(BAG.reduce((s, it) => s + it.price, 0));
  localStorage.setItem('tzel-bag', JSON.stringify(BAG));
}
let lastFocus = null;
function openBag() { lastFocus = document.activeElement; bagEl.classList.add('on'); bagEl.setAttribute('aria-hidden', 'false'); $('#bagb').setAttribute('aria-expanded', 'true'); lenis?.stop(); setTimeout(() => $('#bag .x').focus(), 50); }
function closeBag() { bagEl.classList.remove('on'); bagEl.setAttribute('aria-hidden', 'true'); $('#bagb').setAttribute('aria-expanded', 'false'); lenis?.start(); lastFocus?.focus(); }
$('#bagb').onclick = openBag;
bagEl.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeBag(); const r = e.target.closest('[data-rm]'); if (r) { BAG.splice(+r.dataset.rm, 1); renderBag(); } });
$('[data-checkout]').onclick = () => toast(BAG.length ? 'זה קונספט להדגמה · אין עדיין הזמנות' : 'הסל ריק');
addEventListener('keydown', e => { if (e.key === 'Escape') { if (bagEl.classList.contains('on')) closeBag(); $('#a11yp').hidden = true; $('#a11yb').setAttribute('aria-expanded', false); } });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-add]'); if (!b) return;
  const p = PRODUCTS.find(x => x.id === b.dataset.add); const card = b.closest('.card');
  let opt = '', img = p.img;
  if (p.id === 'shades') opt = `מסגרת ${HE[LOOK.frame]}, עדשת ${HE[LOOK.lens]}`;
  else {
    const s = card && $('.opts button[data-s][aria-pressed=true]', card); const c = card && $('.opts button[data-c][aria-pressed=true]', card);
    if (c) { img = p.colors[+c.dataset.c][2]; opt = p.colors[+c.dataset.c][0] + ' · '; }
    opt += 'מידה ' + (s ? s.dataset.s : p.sizes[0]);
  }
  BAG.push({ name: p.name, opt, price: p.price, img }); renderBag(); openBag();
});
renderBag();
$('#dropf').addEventListener('submit', e => { e.preventDefault(); const v = $('#em').value.trim();
  toast(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? 'קונספט להדגמה · המייל לא נשמר' : 'צריך מייל תקין'); });

/* ---------- smooth scroll ---------- */
let lenis = null;
if (window.Lenis && !RM) lenis = new Lenis({ lerp: .085, smoothWheel: true });
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); lenis ? lenis.scrollTo(t, { duration: 1.8 }) : t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); }));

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
const open = $('.open');
let progress = 0, sec = -1;
function readScroll() {
  const vh = innerHeight, y = scrollY, T = sections.map(el => el.offsetTop);
  let pi = 0; while (pi < T.length - 2 && y >= T[pi + 1]) pi++;
  progress = clamp(pi + (y - T[pi]) / (T[pi + 1] - T[pi]), 0, sections.length - 1);
  const last = sections[sections.length - 1], end = last.offsetTop + last.offsetHeight;
  const out = clamp((y + vh * .3 - end) / (vh * .45), 0, 1);
  const pastOpen = y > open.offsetHeight - 70;
  $('#nav').classList.toggle('solid', out > .5);
  $('#nav').classList.toggle('lt', pastOpen);
  document.body.classList.toggle('top-demo', y < 30);
  const s = Math.round(progress);
  if (s !== sec) { sec = s; sections.forEach((el, i) => el.classList.toggle('on', i === s)); words.forEach((w, i) => w.classList.toggle('hide', i !== s)); }
  if (!RM) { $('#big').style.transform = `translateY(${-(progress % 1) * 40}px)`; $('#stage').style.setProperty('--sx', (progress * -3) + 'vw'); }
  parallax();
}
addEventListener('scroll', readScroll, { passive: true });
addEventListener('resize', readScroll);
readScroll();

/* ---------- three.js ---------- */
const cv = $('#gl');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { renderer = null; }

/* model is scaled x10: 1.5 units wide, front of the frame at z≈0, temples toward -z.
   [azimuth, elevation, distance, tx, ty, tz, shiftX(+ = subject right), explode]; azimuth 0 = camera in front (+z) */
const KD = [
  [-.55, .16, 4.6, 0, .3, -.45, -.18, 0],
  [.42, .05, 2.6, .3, .3, 0, .27, 0],
  [.8, .38, 5.8, 0, .26, -.6, -.12, 1],
  [-.25, .1, 4.4, 0, .3, -.3, .18, 0],
  [-.7, .22, 4.8, 0, .3, -.6, -.17, 0],
];
const KM = [
  [-.55, .18, 6.4, 0, .3, -.45, 0, 0],
  [.42, .05, 3.3, .3, .3, 0, 0, 0],
  [.8, .4, 7.8, 0, .26, -.6, 0, 1],
  [-.25, .12, 6.2, 0, .3, -.3, 0, 0],
  [-.7, .24, 6.8, 0, .3, -.6, 0, 0],
];
const SY_M = .2;
const FRAME = { silver: [0xd3d5d8, 1, .12], gold: [0xd1aa62, 1, .16], black: [0x1b1b1b, .35, .38] };
const LENS = { smoke: 0x0e0e0f, amber: 0x5c2c08, green: 0x14301d };

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, mob() ? 1.6 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, .02, 100);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .85;
  // hard afternoon sun from the upper right + cool sky fill, shadow on a catcher below
  const sun = new THREE.DirectionalLight(0xfff0dc, 3.2); sun.position.set(2.4, 4.2, 2.2); sun.castShadow = true;
  sun.shadow.mapSize.set(mob() ? 1024 : 2048, mob() ? 1024 : 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .01; sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: .5, far: 12 });
  sun.target.position.set(0, 0, -.5); scene.add(sun, sun.target);
  const sky = new THREE.DirectionalLight(0xdfe8ff, .7); sky.position.set(-3, 2, -2); scene.add(sky);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: .2 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -.42; floor.receiveShadow = true; scene.add(floor);

  const group = new THREE.Group(); scene.add(group);
  const P = {}; let ready = false, M = {};
  const loader = new GLTFLoader();
  loader.load('shades.glb', g => {
    g.scene.scale.setScalar(10); group.add(g.scene);
    g.scene.traverse(o => {
      if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; M[o.material.name] = o.material; }
      if (o.name) P[o.name] = { o, p: o.position.clone() };
    });
    if (M.lens_exterior) { M.lens_exterior.iridescence = 0; M.lens_exterior.envMapIntensity = .55; }
    applyLook(); ready = true; target = 100;
  }, e => { target = e.total ? Math.min(96, e.loaded / e.total * 100) : Math.min(90, target + 8); }, () => { target = 100; toast('המודל לא נטען'); });

  function applyLook() {
    const f = FRAME[LOOK.frame];
    if (M.temples) { M.temples.color.setHex(f[0]); M.temples.metalness = f[1]; M.temples.roughness = f[2]; M.temples.needsUpdate = true; }
    for (const n of ['lens_exterior', 'lens_interior']) if (M[n]) M[n].color.setHex(LENS[LOOK.lens]);
    $('#combo').textContent = `${HE[LOOK.frame]} עם עדשת ${HE[LOOK.lens]}`;
  }
  $$('.sw').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b));
    LOOK[g.dataset.k] = b.dataset.v; applyLook();
  }));

  let drag = null, extra = 0, vel = 0;
  cv.addEventListener('pointerdown', e => { if (sec === 0 || sec === 4) { drag = e.clientX; vel = 0; } });
  addEventListener('pointermove', e => { if (drag !== null) { vel = (e.clientX - drag) * -.006; extra += vel; drag = e.clientX; } }, { passive: true });
  addEventListener('pointerup', () => drag = null); addEventListener('pointercancel', () => drag = null);

  let W = 1, H = 1;
  function resize() { W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); cam.aspect = W / H; cam.fov = cam.aspect < .8 ? 38 : 30; cam.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();

  const cur = KD[0].slice(), tgt = new THREE.Vector3(), v3 = new THREE.Vector3();
  const tags = $$('.tg');
  const clock = new THREE.Clock(); let auto = 0, sy = 0, t = 0;

  function frame() {
    const dt = Math.min(clock.getDelta(), .05); t += dt;
    lenis?.raf(performance.now());
    const K = mob() ? KM : KD;
    const i = Math.floor(progress), f = ease(progress - i), a = K[i], b = K[Math.min(i + 1, K.length - 1)];
    const k = RM ? 1 : 1 - Math.pow(.92, dt * 60);
    for (let n = 0; n < 8; n++) cur[n] = lerp(cur[n], lerp(a[n], b[n], f), k);
    const idle = sec === 0 || sec === 4;
    if (!RM && idle && drag === null) auto += dt * .1;
    if (drag === null) { extra += vel; vel *= .94; }
    if (!idle) { extra = lerp(extra, 0, .05); auto = lerp(auto, 0, .05); }
    const az = cur[0] + extra + Math.sin(auto) * .35, el = cur[1], d = cur[2];
    tgt.set(cur[3], cur[4], cur[5]);
    cam.position.set(tgt.x + d * Math.sin(az) * Math.cos(el), tgt.y + d * Math.sin(el), tgt.z + d * Math.cos(az) * Math.cos(el));
    cam.lookAt(tgt);
    sy = lerp(sy, mob() ? SY_M : 0, .1);
    cam.setViewOffset(W, H, -cur[6] * W, sy * H, W, H);
    group.position.y = RM ? 0 : Math.sin(t * 1.1) * .025;

    const ex = ease(clamp(cur[7], 0, 1));
    if (ready) {
      const mv = (n, x, y, z) => { const q = P[n]; if (q) q.o.position.set(q.p.x + x / 10, q.p.y + y / 10, q.p.z + z / 10); };
      mv('LensesExterior', 0, 0, ex * .4); mv('LensesInterior', 0, 0, ex * .3);
      mv('TempleRight', ex * .32, 0, -ex * .15); mv('EarhookRight', ex * .32, 0, -ex * .15);
      mv('TempleLeft', -ex * .32, 0, -ex * .15); mv('EarhookLeft', -ex * .32, 0, -ex * .15);
      mv('Nosepads', 0, -ex * .32, ex * .12);
    }
    renderer.render(scene, cam);

    const ton = clamp(1 - Math.abs(progress - 2) * 3, 0, 1);
    const TAGP = [[.42, .3, .06 + ex * .4], [0, .56, 0], [.78 + ex * .32, .38, -.9 - ex * .15], [0, .12 - ex * .32, .1 + ex * .12]];
    tags.forEach((tg, j) => {
      tg.style.opacity = ton; if (ton <= 0) return;
      const p = TAGP[j]; v3.set(p[0], p[1] + group.position.y, p[2]).project(cam);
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
