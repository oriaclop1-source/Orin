import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const mob = () => innerWidth < 900;

/* ---------- products (examples) ---------- */
const P = [
  { id: 'shoe', name: 'ORBIT One', note: 'Knit runner', price: 129, img: '' },
  { id: 'hd', name: 'Loop Hoodie', note: 'Heavy fleece · Sand', price: 78, img: 'img/hoodie-dune-1.jpg', tag: 'New' },
  { id: 'te', name: 'Base Tee', note: 'Organic cotton · Stone', price: 32, img: 'img/tee-stone.jpg' },
  { id: 'jg', name: 'Stride Jogger', note: 'Tapered · Black', price: 64, img: 'img/jogger.jpg', tag: 'Best seller' },
  { id: 'cp', name: 'Six Panel Cap', note: 'Washed twill', price: 28, img: 'img/cap.jpg' },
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
  const tot = bag.reduce((s, b) => s + b.price, 0);
  $('#bt').textContent = '$' + tot;
}
function add(p, extra = {}) { bag.push({ ...p, ...extra }); renderBag(); toast(`${p.name} added`); }
document.addEventListener('click', e => {
  const a = e.target.closest('[data-add]'); if (a) { add(P.find(p => p.id === a.dataset.add)); }
  const r = e.target.closest('[data-rm]'); if (r) { bag.splice(+r.dataset.rm, 1); renderBag(); }
});
$('#bagb').onclick = () => openBag(true); $('#bx').onclick = $('#scrim').onclick = () => openBag(false);
$('#co').onclick = () => toast('Demo store · checkout comes at launch');
renderBag();

/* sizes + add shoe */
let size = null, variant = 'midnight';
const SW = { midnight: '#1e2a44', beach: '#d9c3a5', street: '#c8452f' };
$$('#sizes button').forEach(b => b.onclick = () => { $$('#sizes button').forEach(x => x.classList.remove('on')); b.classList.add('on'); size = b.textContent; $('#msg').textContent = ''; });
$('#addShoe').onclick = () => {
  if (!size) { $('#msg').textContent = 'Pick a size first'; return; }
  add(P[0], { note: `${variant[0].toUpperCase() + variant.slice(1)} · US ${size}`, sw: SW[variant] });
};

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
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { renderer = null; }

const sections = $$('#story .sc');
const words = $$('#big span');
const glows = ['rgba(240,120,80,.32)', 'rgba(139,124,246,.30)', 'rgba(59,108,246,.28)', 'rgba(240,80,110,.28)', null];
const VG = { midnight: 'rgba(59,108,246,.34)', beach: 'rgba(230,190,140,.34)', street: 'rgba(240,80,60,.36)' };

/* keyframes: [rotX, rotY, rotZ, x, y, scale] per story section. Model: length on X, height Y; +Z = side view */
const KD = [
  [0.30, -0.62, 0.08, 0.45, 0.12, 0.86],
  [0.06, 0.00, 0.04, 1.20, 0.05, 0.84],
  [0.10, Math.PI, -0.04, -1.20, 0.00, 0.86],
  [-1.42, 0.10, 0.12, 1.15, 0.05, 0.80],
  [0.28, -0.62 + Math.PI * 2, 0.06, 0.00, 0.30, 0.78],
];
const KM = [
  [0.32, -0.62, 0.10, 0.00, 0.95, 0.62],
  [0.06, 0.00, 0.05, 0.00, 1.05, 0.64],
  [0.10, Math.PI, -0.04, 0.00, 1.05, 0.64],
  [-1.42, 0.10, 0.12, 0.00, 1.00, 0.62],
  [0.28, -0.62 + Math.PI * 2, 0.06, 0.00, 1.15, 0.60],
];

let progress = 0, sec = -1;
function readScroll() {
  const vh = innerHeight, top = sections[0].offsetTop;
  progress = clamp((scrollY - top) / vh, 0, sections.length - 1);
  // past story: fade 3D out
  const end = sections[sections.length - 1].offsetTop + sections[sections.length - 1].offsetHeight;
  const out = clamp((scrollY + vh * .35 - end) / (vh * .4), 0, 1);
  cv.style.opacity = $('#big').style.opacity = $('#hs').style.opacity = 1 - out;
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
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, .01, 50);
  cam.position.set(0, 0, 6);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(2, 3, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffb48a, 1.2); rim.position.set(-3, 1, -2); scene.add(rim);

  const rig = new THREE.Group(); scene.add(rig);      // position/scale
  const spin = new THREE.Group(); rig.add(spin);      // rotation
  // soft contact shadow
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const g = sc.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -.85; rig.add(shadow);

  let model = null, gltf = null, variants = [];
  const HS = []; // knit (outer side), foam (inner side), outsole — found by raycast on load
  let S = 1;

  new GLTFLoader().load('shoe.glb', g2 => {
    gltf = g2; model = g2.scene;
    const box = new THREE.Box3().setFromObject(model), c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
    model.updateMatrixWorld(true);
    const rc = new THREE.Raycaster(), hit = (o, d) => { rc.set(o, d); const h = rc.intersectObject(model, true)[0]; return h ? h.point.clone() : o.clone(); };
    const L = sz.x, Hh = sz.y;
    HS.push(hit(new THREE.Vector3(c.x - L * .08, c.y + Hh * .12, c.z + 1), new THREE.Vector3(0, 0, -1)));
    HS.push(hit(new THREE.Vector3(c.x - L * .30, box.min.y + Hh * .14, c.z - 1), new THREE.Vector3(0, 0, 1)));
    HS.push(hit(new THREE.Vector3(c.x + L * .22, box.min.y - 1, c.z), new THREE.Vector3(0, 1, 0)));
    model.position.sub(c);
    S = 3.1 / sz.x; spin.scale.setScalar(S);
    model.traverse(o => { if (o.isMesh) { o.frustumCulled = false; } });
    spin.add(model);
    variants = (g2.userData.gltfExtensions?.KHR_materials_variants?.variants || []).map(v => v.name);
    target = 100;
    renderer.compile(scene, cam);
  }, e => { if (e.total) target = Math.min(96, e.loaded / e.total * 100); else target = Math.min(90, target + 10); },
  () => { target = 100; });

  async function setVariant(name) {
    variant = name; document.body.style.setProperty('--glow', VG[name]);
    if (!gltf) return;
    const idx = variants.indexOf(name);
    const jobs = [];
    gltf.scene.traverse(o => {
      const ext = o.isMesh && o.userData.gltfExtensions?.KHR_materials_variants; if (!ext) return;
      o.userData.orig ??= o.material;
      const m = ext.mappings.find(m => m.variants.includes(idx));
      jobs.push(m ? gltf.parser.getDependency('material', m.material).then(mat => { o.material = mat; gltf.parser.assignFinalMaterial(o); }) : (o.material = o.userData.orig));
    });
    await Promise.all(jobs);
    pop = 1;
  }
  let pop = 0;
  $$('#sw button').forEach(b => b.onclick = () => { $$('#sw button').forEach(x => x.classList.remove('on')); b.classList.add('on'); setVariant(b.dataset.v); });

  // pointer parallax
  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });

  // drag to spin in hero & colorway
  let drag = null, extra = 0, vel = 0;
  addEventListener('pointerdown', e => { if (sec === 0 || sec === 4) { if (e.target.closest('button,a,.call,.buy')) return; drag = e.clientX; } });
  addEventListener('pointermove', e => { if (drag !== null) { vel = (e.clientX - drag) * .01; extra += vel; drag = e.clientX; } });
  addEventListener('pointerup', () => drag = null);

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    cam.fov = w / h < .8 ? 42 : 30; cam.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  const cur = KD[0].slice(), v3 = new THREE.Vector3(), hg = [$('#h1'), $('#h2'), $('#h3')];
  const lines = hg.map(x => $('line', x)), dots = hg.map(x => $$('circle', x));
  const clock = new THREE.Clock();
  let auto = 0;

  function frame() {
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
    lenis?.raf(t * 1000);
    const K = mob() ? KM : KD;
    const i = Math.floor(progress), f = ease(progress - i), a = K[i], b = K[Math.min(i + 1, K.length - 1)];
    for (let k = 0; k < 6; k++) cur[k] = lerp(cur[k], lerp(a[k], b[k], f), .12);
    mx = lerp(mx, tx, .06); my = lerp(my, ty, .06);
    const idle = sec === 0 || sec === 4 ? 1 : 0;
    auto += dt * .25 * idle * (drag === null ? 1 : 0);
    if (drag === null) { extra += vel; vel *= .94; }
    const back = idle ? 0 : 1; // ease extra rotation back to keyframes during the tech scenes
    extra = lerp(extra, Math.round(extra / (Math.PI * 2)) * Math.PI * 2, .06 * back);
    auto = lerp(auto, Math.round(auto / (Math.PI * 2)) * Math.PI * 2, .06 * back);
    pop = lerp(pop, 0, .08);
    spin.rotation.set(cur[0] + my * .25 + Math.sin(t * .9) * .03, cur[1] + mx * .5 + extra + Math.sin(auto) * .35, cur[2]);
    rig.position.set(cur[3] * (cam.aspect > 1 ? cam.aspect * .55 : 1), cur[4] + Math.sin(t * 1.2) * .04, 0);
    rig.scale.setScalar(cur[5] * (1 + pop * .08));
    shadow.material.opacity = clamp(1 - Math.abs(cur[0]) * 1.2, 0, 1) * .9;
    shadow.position.y = -.85 - Math.sin(t * 1.2) * .04;
    renderer.render(scene, cam);

    // hotspots
    if (model) {
      const W = innerWidth, H = innerHeight;
      hg.forEach((el, k) => {
        const on = clamp(1 - Math.abs(progress - (k + 1)) * 3, 0, 1);
        el.style.opacity = on;
        if (on <= 0) return;
        v3.copy(HS[k]); model.localToWorld(v3); v3.project(cam);
        const x = (v3.x * .5 + .5) * W, y = (-v3.y * .5 + .5) * H;
        dots[k].forEach(c => { c.setAttribute('cx', x); c.setAttribute('cy', y); });
        const box = $('.call', sections[k + 1]).getBoundingClientRect();
        const ex = mob() ? x + (x < W / 2 ? 40 : -40) : (box.right < x ? box.right + 24 : box.left - 24), ey = mob() ? box.top - 14 : box.top + box.height * .35;
        lines[k].setAttribute('x1', x); lines[k].setAttribute('y1', y); lines[k].setAttribute('x2', ex); lines[k].setAttribute('y2', ey);
      });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
} else {
  target = 100;
  cv.remove();
  const f = t => { lenis?.raf(t); requestAnimationFrame(f); }; requestAnimationFrame(f);
}
