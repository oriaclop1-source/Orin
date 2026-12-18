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

/* ---------- products (examples) ---------- */
const P = [
  { id: 'w', name: 'MERIDIAN Field', note: 'Chronograph', price: 249, img: '' },
  { id: 'bp', name: 'Trail Pack 20L', note: 'Waxed canvas', price: 119, img: 'img/backpack.jpg', tag: 'New' },
  { id: 'jk', name: 'Field Jacket', note: 'Cotton twill · Olive', price: 148, img: 'img/jacket-cotton.jpg' },
  { id: 'cr', name: 'Heavy Crew', note: 'Brushed fleece', price: 68, img: 'img/crew.jpg', tag: 'Best seller' },
  { id: 'bg', name: 'Day Bag', note: 'Leather trim', price: 89, img: 'img/bag.jpg' },
];
$('#grid').innerHTML = P.slice(1).map(p => `
  <article class="card rv"><div class="ph" data-tilt>${p.tag ? `<span class="tag">${p.tag}</span>` : ''}
  <img src="${p.img}" alt="${p.name}" loading="lazy" width="800" height="1000"><button class="add" data-add="${p.id}">Add +</button></div>
  <div class="ci">${p.name}<span>$${p.price}</span></div><small>${p.note}</small></article>`).join('');

/* ---------- bag ---------- */
let bag = [];
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1800); };
const openBag = o => { $('#bag').classList.toggle('on', o); $('#scrim').classList.toggle('on', o); };
function renderBag() {
  $('#bn').textContent = bag.length;
  $('#bl').innerHTML = bag.length ? bag.map((b, i) => `<div class="bi"><div class="th" style="background-image:url('${b.img || ''}')${b.img ? '' : ';background:' + b.sw}"></div><div>${b.name}<small>${b.note}</small></div><div>$${b.price} <button data-rm="${i}" aria-label="Remove">✕</button></div></div>`).join('') : '<p style="padding:30px 0;color:#6f675d">Your bag is empty.</p>';
  $('#bt').textContent = '$' + bag.reduce((s, b) => s + b.price, 0);
}
function add(p, extra = {}) { bag.push({ ...p, ...extra }); renderBag(); toast(`${p.name} added`); }
document.addEventListener('click', e => {
  const a = e.target.closest('[data-add]'); if (a) add(P.find(p => p.id === a.dataset.add));
  const r = e.target.closest('[data-rm]'); if (r) { bag.splice(+r.dataset.rm, 1); renderBag(); }
});
$('#bagb').onclick = () => openBag(true); $('#bx').onclick = $('#scrim').onclick = () => openBag(false);
$('#co').onclick = () => toast('Demo store · checkout comes at launch');
renderBag();

let size = null, variant = 'Midnight Gold', vname = 'Gold';
const SWC = { 'Midnight Gold': '#d8b25e', 'Surgical White': '#e9e7ea', 'Commerce Green': '#2d5433', 'Khronos Red': '#c9221f' };
$$('#sizes button').forEach(b => b.onclick = () => { $$('#sizes button').forEach(x => x.classList.remove('on')); b.classList.add('on'); size = b.textContent; $('#msg').textContent = ''; });
$('#addMain').onclick = () => { if (!size) { $('#msg').textContent = 'Pick a strap size first'; return; } add(P[0], { note: `${vname} · strap ${size}`, sw: SWC[variant] }); };

/* ---------- live time (local or a city) ---------- */
let tz = '', tzLabel = 'LOCAL';
const FIX = new URLSearchParams(location.search).get('t')?.split(':').map(Number);
function nowParts() {
  if (FIX) return { h: FIX[0], m: FIX[1], s: FIX[2] };
  const d = new Date();
  if (!tz) return { h: d.getHours(), m: d.getMinutes(), s: d.getSeconds() + d.getMilliseconds() / 1000 };
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' }).formatToParts(d);
  const g = t => +f.find(x => x.type === t).value;
  return { h: g('hour'), m: g('minute'), s: g('second') + d.getMilliseconds() / 1000 };
}
const p2 = n => String(Math.floor(n)).padStart(2, '0');
setInterval(() => { const t = nowParts(); $('#clk').textContent = `${tzLabel} ${p2(t.h)}:${p2(t.m)}:${p2(t.s)}`; }, 250);
$$('#cities button').forEach(b => b.onclick = () => { $$('#cities button').forEach(x => x.classList.remove('on')); b.classList.add('on'); tz = b.dataset.tz; tzLabel = b.textContent.toUpperCase(); spinHands = 1; toast(`Hands set to ${b.textContent}`); });
let spinHands = 0;

/* ---------- reveal / counters / tilt ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target);
  $$('[data-c]', e.target).forEach(el => { const to = +el.dataset.c, t0 = performance.now();
    const f = t => { const k = clamp((t - t0) / 1400, 0, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
}), { threshold: .15 });
$$('.rv').forEach(el => io.observe(el));
$$('[data-tilt]').forEach(el => {
  el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.classList.add('t'); el.style.setProperty('--ry', (x - .5) * 14 + 'deg'); el.style.setProperty('--rx', (.5 - y) * 14 + 'deg'); el.style.setProperty('--gx', x * 100 + '%'); el.style.setProperty('--gy', y * 100 + '%'); });
  el.addEventListener('pointerleave', () => { el.classList.remove('t'); el.style.setProperty('--rx', 0); el.style.setProperty('--ry', 0); });
});

/* ---------- smooth scroll ---------- */
let lenis = null;
if (window.Lenis && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  lenis = new Lenis({ lerp: .09, smoothWheel: true });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t, { duration: 1.6 }); } }));
}

/* ---------- loader ---------- */
let shown = 0, target = 0;
const ldTick = () => { shown += (target - shown) * .12; $('#ldn').textContent = Math.round(shown); $('#ldb').style.width = shown + '%'; if (shown < 99.5) requestAnimationFrame(ldTick); else finish(); };
requestAnimationFrame(ldTick);
let finished = false;
function finish() { if (finished) return; finished = true; $('#ldn').textContent = 100; $('#ld').classList.add('out'); document.documentElement.classList.add('ready'); document.body.classList.add('ready'); }
setTimeout(() => { target = 100; }, 9000); // never hang

/* ---------- three.js stage ---------- */
const cv = $('#gl');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { renderer = null; }

const sections = $$('#story .sc');
const words = $$('#big span');
const glows = ['rgba(216,178,94,.30)', 'rgba(62,207,142,.22)', 'rgba(139,124,246,.28)', 'rgba(59,108,246,.30)', null];
const VG = { 'Midnight Gold': 'rgba(216,178,94,.34)', 'Surgical White': 'rgba(220,225,235,.26)', 'Commerce Green': 'rgba(62,160,90,.32)', 'Khronos Red': 'rgba(240,60,50,.34)' };

/* keyframes per scene: [rotX, rotY, rotZ, x, y, scale, explode, camZ]. Dial faces +Z. */
const KD = [
  [0.18, -0.55, -0.10, 0.42, 0.02, 1.00, 0, 6],
  [0.02, -0.08, 0.00, 0.62, 0.00, 1.00, 0, 3.4],   // macro on the dial
  [0.30, -0.95, 0.05, -0.55, 0.00, 0.80, 1, 6],     // exploded
  [0.10, -Math.PI / 2 + 0.35, 0.00, 0.70, 0.00, 0.95, 0, 6], // side: buttons
  [0.16, -0.40 + TAU, -0.06, 0.00, 0.20, 0.82, 0, 6],
];
const KM = [
  [0.18, -0.55, -0.10, 0.00, 0.95, 0.80, 0, 6],
  [0.02, -0.08, 0.00, 0.00, 0.80, 0.95, 0, 4.2],
  [0.30, -0.95, 0.05, 0.30, 1.10, 0.44, 1, 6],
  [0.10, -Math.PI / 2 + 0.35, 0.00, 0.00, 1.00, 0.72, 0, 6],
  [0.16, -0.40 + TAU, -0.06, 0.00, 1.25, 0.66, 0, 6],
];

let progress = 0, sec = -1;
function readScroll() {
  const vh = innerHeight, top = sections[0].offsetTop;
  progress = clamp((scrollY - top) / vh, 0, sections.length - 1);
  const last = sections[sections.length - 1], end = last.offsetTop + last.offsetHeight;
  const out = clamp((scrollY + vh * .35 - end) / (vh * .4), 0, 1);
  cv.style.opacity = $('#big').style.opacity = $('#hs').style.opacity = $('#tags').style.opacity = 1 - out;
  $('#nav').classList.toggle('light', out > .6);
  const s = Math.round(progress);
  if (s !== sec) {
    sec = s;
    sections.forEach((el, i) => el.classList.toggle('on', i === s));
    words.forEach((w, i) => w.classList.toggle('hide', i !== s));
    document.body.style.setProperty('--glow', glows[s] || VG[variant]);
  }
}
addEventListener('scroll', readScroll, { passive: true });
readScroll();

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, .05, 100);
  cam.position.set(0, 0, 6);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(2, 3, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffd9a0, 1.6); rim.position.set(-3, 1.5, -2); scene.add(rim);

  const rig = new THREE.Group(); scene.add(rig);
  const spin = new THREE.Group(); rig.add(spin);

  let model = null, gltf = null, variants = [], S = 1;
  const parts = [];          // {obj, base:Vector3, dir:Vector3}
  const hands = {};          // pivots
  const TAGP = [];           // tag anchor objects
  const HS = [];             // hotspot anchors (local points on objects)

  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  loader.load('watch.glb', g2 => {
    gltf = g2; model = g2.scene;
    // pivot on the watch head (bezel), not the strap loop
    const bez = model.getObjectByName('Bezel_Frame');
    const hb = new THREE.Box3().setFromObject(bez), c = hb.getCenter(new THREE.Vector3()), hs = hb.getSize(new THREE.Vector3());
    model.position.sub(c);
    S = 1.9 / Math.max(hs.x, hs.y); spin.scale.setScalar(S);
    spin.add(model);
    model.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
    // light, clear glass (cheaper than transmission and reads better)
    const glass = model.getObjectByName('Glass_Face');
    if (glass) glass.material = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.02, transparent: true, opacity: 0.12, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false });

    // hands: rotate hours/minutes around the seconds pivot (dial centre)
    const secN = model.getObjectByName('Hand_Seconds');
    for (const n of ['Hand_Hours', 'Hand_Minutes']) {
      const h = model.getObjectByName(n), piv = new THREE.Object3D();
      piv.position.copy(secN.position); piv.quaternion.copy(secN.quaternion);
      h.parent.add(piv); piv.attach(h); hands[n] = piv;
    }
    hands.Hand_Seconds = secN;
    // exploded view: layers along the dial axis (+Z), buttons outward
    const ex = { Glass_Face: [0, 0, 2.2], Hands: [0, 0, 1.55], Watch_Face: [0, 0, 0.95], Bezel_Frame: [0, 0, 0.2], Button_Metal: [1, 0, 0.2], Button_Plastic: [1.2, 0, 0.3], Backplate: [0, 0, -1.0], Band_Plastic: [0, 0, -1.7], Band_Carbon_Fiber: [0, 0, -2.1], Clasp: [0, -.4, -2.4] };
    const unit = hs.x * .6;
    for (const [n, d] of Object.entries(ex)) { const o = model.getObjectByName(n); if (o) parts.push({ obj: o, base: o.position.clone(), dir: new THREE.Vector3(...d).multiplyScalar(unit) }); }
    for (const n of ['Glass_Face', 'Hands', 'Bezel_Frame', 'Band_Carbon_Fiber']) TAGP.push(model.getObjectByName(n));
    // hotspots: dial centre, bezel edge, caseback
    const ctr = new THREE.Vector3(); secN.getWorldPosition(ctr); model.worldToLocal(ctr);
    HS.push(ctr.clone());
    HS.push(new THREE.Vector3(hb.max.x - c.x, 0, 0).add(new THREE.Vector3(0, 0, 0)).add(c).sub(c).add(new THREE.Vector3(c.x, c.y, c.z)));
    const back = model.getObjectByName('Button_Metal'); const bb = new THREE.Box3().setFromObject(back).getCenter(new THREE.Vector3());
    model.updateMatrixWorld(true); HS.push(model.worldToLocal(bb.clone()));
    variants = (g2.userData.gltfExtensions?.KHR_materials_variants?.variants || []).map(v => v.name);
    setVariant(variant);
    target = 100;
  }, e => { if (e.total) target = Math.min(96, e.loaded / e.total * 100); else target = Math.min(90, target + 10); }, () => { target = 100; });

  async function setVariant(name) {
    variant = name; if (sec === 4) document.body.style.setProperty('--glow', VG[name]);
    if (!gltf) return;
    const idx = variants.indexOf(name), jobs = [];
    gltf.scene.traverse(o => {
      const ext = o.isMesh && o.userData.gltfExtensions?.KHR_materials_variants; if (!ext) return;
      o.userData.orig ??= o.material;
      const m = ext.mappings.find(m => m.variants.includes(idx));
      jobs.push(m ? gltf.parser.getDependency('material', m.material).then(mat => { o.material = mat; gltf.parser.assignFinalMaterial(o); }) : (o.material = o.userData.orig));
    });
    await Promise.all(jobs); pop = 1;
  }
  let pop = 0;
  $$('#sw button').forEach(b => b.onclick = () => { $$('#sw button').forEach(x => x.classList.remove('on')); b.classList.add('on'); vname = b.dataset.n; setVariant(b.dataset.v); });

  let tx = 0, ty = 0, mx = 0, my = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
  let drag = null, extra = 0, vel = 0;
  addEventListener('pointerdown', e => { if ((sec === 0 || sec === 4) && !e.target.closest('button,a,.call,.buy,.sw,.cities')) drag = e.clientX; });
  addEventListener('pointermove', e => { if (drag !== null) { vel = (e.clientX - drag) * .01; extra += vel; drag = e.clientX; } });
  addEventListener('pointerup', () => drag = null);

  function resize() { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < .8 ? 42 : 30; cam.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();

  const cur = KD[0].slice(), v3 = new THREE.Vector3(), hg = [$('#h1'), $('#h2'), $('#h3')];
  const lines = hg.map(x => $('line', x)), dots = hg.map(x => $$('circle', x)), tags = $$('.tg');
  const ang = { h: 0, m: 0, s: 0 };
  const clock = new THREE.Clock();
  let auto = 0;
  const show = [1, 0, 3]; // hotspot k shows in scene show[k] (k=1 unused); scene 2 uses tags

  function frame() {
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
    lenis?.raf(performance.now());
    const K = mob() ? KM : KD;
    const i = Math.floor(progress), f = ease(progress - i), a = K[i], b = K[Math.min(i + 1, K.length - 1)];
    for (let k = 0; k < 8; k++) cur[k] = lerp(cur[k], lerp(a[k], b[k], f), .1);
    mx = lerp(mx, tx, .06); my = lerp(my, ty, .06);
    const idle = sec === 0 || sec === 4;
    auto += dt * .3 * (idle && drag === null ? 1 : 0);
    if (drag === null) { extra += vel; vel *= .94; }
    if (!idle) { extra = lerp(extra, Math.round(extra / TAU) * TAU, .06); auto = lerp(auto, Math.round(auto / TAU) * TAU, .06); }
    pop = lerp(pop, 0, .08);
    spin.rotation.set(cur[0] + my * .2 + Math.sin(t * .8) * .02, cur[1] + mx * .45 + extra + Math.sin(auto) * .3, cur[2]);
    rig.position.set(cur[3] * (cam.aspect > 1 ? cam.aspect * .6 : 1), cur[4] + Math.sin(t * 1.1) * .03, 0);
    rig.scale.setScalar(cur[5] * (1 + pop * .06));
    cam.position.z = cur[7];
    for (const p of parts) p.obj.position.copy(p.base).addScaledVector(p.dir, ease(clamp(cur[6], 0, 1)));

    // live hands (clockwise = +Y on the hand pivots)
    if (model) {
      const tm = nowParts();
      const ts = tm.s / 60 * TAU, tmn = (tm.m + tm.s / 60) / 60 * TAU, th = ((tm.h % 12) + tm.m / 60) / 12 * TAU;
      const k = spinHands ? .08 : 1;
      const near = (c, t) => c + ((((t - c) % TAU) + TAU * 1.5) % TAU - TAU / 2);
      ang.s = lerp(ang.s, near(ang.s, ts), k); ang.m = lerp(ang.m, near(ang.m, tmn), k); ang.h = lerp(ang.h, near(ang.h, th), k);
      if (spinHands && Math.abs(near(ang.m, tmn) - ang.m) < .002 && Math.abs(near(ang.h, th) - ang.h) < .002) spinHands = 0;
      hands.Hand_Seconds.rotation.set(0, ang.s, 0);
      hands.Hand_Minutes.rotation.set(0, ang.m - (10 / 60) * TAU, 0);           // model rests at 10:10
      hands.Hand_Hours.rotation.set(0, ang.h - ((10 + 10 / 60) / 12) * TAU, 0);
    }
    renderer.render(scene, cam);

    if (model) {
      const W = innerWidth, H = innerHeight;
      hg.forEach((el, k) => {
        const on = clamp(1 - Math.abs(progress - show[k]) * 3, 0, 1) * (k === 1 ? 0 : 1);
        el.style.opacity = on; if (on <= 0) return;
        v3.copy(HS[k]); model.localToWorld(v3); v3.project(cam);
        const x = (v3.x * .5 + .5) * W, y = (-v3.y * .5 + .5) * H;
        dots[k].forEach(c => { c.setAttribute('cx', x); c.setAttribute('cy', y); });
        const box = $('.call', sections[show[k]]).getBoundingClientRect();
        const ex = mob() ? x + (x < W / 2 ? 40 : -40) : (box.right < x ? box.right + 24 : box.left - 24), ey = mob() ? box.top - 14 : box.top + box.height * .35;
        lines[k].setAttribute('x1', x); lines[k].setAttribute('y1', y); lines[k].setAttribute('x2', ex); lines[k].setAttribute('y2', ey);
      });
      const ton = clamp(1 - Math.abs(progress - 2) * 3, 0, 1);
      tags.forEach((tg, k) => {
        tg.style.opacity = ton; if (ton <= 0) return;
        TAGP[k].getWorldPosition(v3);
        const bx = new THREE.Box3().setFromObject(TAGP[k]); bx.getCenter(v3); v3.project(cam);
        const x = (v3.x * .5 + .5) * W, y = (-v3.y * .5 + .5) * H;
        tg.style.transform = `translate(${clamp(x + (mob() ? -40 : 40), 8, W - tg.offsetWidth - 8)}px,${y - 16}px)`;
      });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
} else {
  target = 100; cv.remove();
  const f = t => { lenis?.raf(t); requestAnimationFrame(f); }; requestAnimationFrame(f);
}
