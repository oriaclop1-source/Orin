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

const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2000); };
const openBag = o => { $('#bag').classList.toggle('on', o); $('#scrim').classList.toggle('on', o); if (o) $('#bsum').textContent = `KESTREL R · ${$('#cfg').textContent}`; };
$('#bagb').onclick = $('#book').onclick = () => openBag(true); $('#bx').onclick = $('#scrim').onclick = () => openBag(false);
let day = null;
$$('#days button').forEach(b => b.onclick = () => { $$('#days button').forEach(x => x.classList.remove('on')); b.classList.add('on'); day = b.textContent; });
$('#co').onclick = () => { if (!day) return toast('Pick a day first'); openBag(false); toast(`Demo · ${day} test drive requested`); };

let lightsOn = false;
$('#tog').onclick = () => { lightsOn = !lightsOn; $('#tog').classList.toggle('on', lightsOn); $('#tog').setAttribute('aria-pressed', lightsOn); };
let paint = 'chalk', paintName = 'Chalk', rim = '#1f3c9e', rimName = 'Blue';
const cfgTxt = () => $('#cfg').textContent = `${paintName} · ${rimName} wheels`;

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

/* ---------- three.js stage: the camera flies around a fixed car ---------- */
const cv = $('#gl');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { renderer = null; }

const sections = $$('#story .sc');
const words = $$('#big span');
const glows = ['rgba(120,150,255,.26)', 'rgba(240,80,110,.24)', 'rgba(139,124,246,.28)', 'rgba(255,60,60,.22)', 'rgba(120,150,255,.24)'];

/* camera keyframes: [azimuth, elevation, distance, screenShiftX, doors 0–1, night 0–1]. Car front = +Z. */
const KD = [
  [0.75, 0.16, 9.6, 0.14, 0, 0],
  [1.57, 0.03, 9.8, 0.16, 0, 0],      // side profile
  [0.45, 0.34, 8.6, -0.16, 1, 0],     // doors up
  [2.55, 0.12, 9.2, 0.16, 0, 1],      // rear, night
  [0.85, 0.20, 10.2, 0.00, 0, 0],
];
const KM = [
  [0.75, 0.18, 13.5, 0, 0, 0],
  [1.57, 0.05, 14.0, 0, 0, 0],
  [0.45, 0.36, 12.5, 0, 1, 0],
  [2.55, 0.14, 13.0, 0, 0, 1],
  [0.85, 0.22, 14.5, 0, 0, 0],
];

let progress = 0, sec = -1, lastY = scrollY, wheelV = 0;
function readScroll() {
  const vh = innerHeight, top = sections[0].offsetTop;
  progress = clamp((scrollY - top) / vh, 0, sections.length - 1);
  wheelV += (scrollY - lastY) * .004; lastY = scrollY;
  const last = sections[sections.length - 1], end = last.offsetTop + last.offsetHeight;
  const out = clamp((scrollY + vh * .35 - end) / (vh * .4), 0, 1);
  cv.style.opacity = $('#big').style.opacity = $('#hs').style.opacity = $('#tog').style.opacity = 1 - out;
  $('#tog').style.pointerEvents = out > .5 ? 'none' : '';
  $('#nav').classList.toggle('light', out > .6);
  const s = Math.round(progress);
  if (s !== sec) {
    sec = s;
    sections.forEach((el, i) => el.classList.toggle('on', i === s));
    words.forEach((w, i) => w.classList.toggle('hide', i !== s));
    document.body.style.setProperty('--glow', glows[s]);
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
  const cam = new THREE.PerspectiveCamera(28, 1, .1, 100);
  const envTex = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  scene.environment = envTex;
  const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(3, 5, 4); scene.add(key);
  const rimL = new THREE.DirectionalLight(0x9fb4ff, 1.4); rimL.position.set(-4, 2, -3); scene.add(rimL);

  // floor: soft disc + glowing podium ring + contact shadow
  const mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const floorTex = mk(256, 256, g => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(60,62,70,.9)'); gr.addColorStop(.55, 'rgba(30,30,36,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(5.2, 64), new THREE.MeshBasicMaterial({ map: floorTex, transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0.002; scene.add(floor);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.05, .012, 8, 160), new THREE.MeshBasicMaterial({ color: 0x8b7cf6, transparent: true, opacity: .9 }));
  ring.rotation.x = Math.PI / 2; ring.position.y = .01; scene.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.25, .006, 8, 160), new THREE.MeshBasicMaterial({ color: 0xf3ece0, transparent: true, opacity: .35 }));
  ring2.rotation.x = Math.PI / 2; ring2.position.y = .01; scene.add(ring2);
  const shTex = mk(128, 256, g => { const gr = g.createRadialGradient(64, 128, 10, 64, 128, 120); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 256); });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 5.6), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, .004, .24); scene.add(shadow);

  const car = new THREE.Group(); scene.add(car);
  let model = null, gltf = null, variants = [];
  const wheels = [], doors = [], glowMats = [], HS = [];
  const paint1 = [], paint2 = [], rims = [];
  const chalk = new THREE.MeshPhysicalMaterial({ color: 0x9aa1a6, metalness: .25, roughness: .38, clearcoat: 1, clearcoatRoughness: .06 });
  const carbon = new THREE.MeshPhysicalMaterial({ color: 0x0d0e10, metalness: .4, roughness: .45, clearcoat: 1, clearcoatRoughness: .1 });
  const rimMat = new THREE.MeshPhysicalMaterial({ color: rim, metalness: .85, roughness: .32, clearcoat: .6 });
  const tgt = new THREE.Vector3(0, .55, .24);

  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  loader.load('car.glb', g2 => {
    gltf = g2; model = g2.scene; car.add(model);
    model.traverse(o => {
      if (!o.isMesh) return;
      o.frustumCulled = false;
      const n = o.material.name || '';
      if (/^Paint 1/.test(n)) paint1.push(o); if (/^Paint 2/.test(n)) paint2.push(o);
      if (n === 'Rim1') rims.push(o);
      if (n === 'Glass') o.material = new THREE.MeshPhysicalMaterial({ color: 0x0b0d12, metalness: 0, roughness: .05, transparent: true, opacity: .55, clearcoat: 1, envMapIntensity: 1.5 });
    });
    model.traverse(o => { if (o.isMesh && /light/i.test(o.material.name)) { if (!glowMats.includes(o.material)) { o.material.userData.base = o.material.emissiveIntensity; glowMats.push(o.material); } } });
    for (const n of ['WheelFrontL', 'WheelFrontR', 'WheelRearL', 'WheelRearR']) {
      const w = model.getObjectByName(n); if (!w) continue;
      const ax = new THREE.Vector3(1, 0, 0).applyQuaternion(w.quaternion.clone().invert()).normalize();
      wheels.push({ w, ax });
    }
    for (const n of ['BodyDoorLColor1', 'BodyDoorRColor1']) { const d = model.getObjectByName(n); if (d) doors.push(d); }
    HS.push(new THREE.Vector3(.98, .38, 1.49), new THREE.Vector3(1.1, .9, .4), new THREE.Vector3(0, .96, -1.6));
    variants = (g2.userData.gltfExtensions?.KHR_materials_variants?.variants || []).map(v => v.name);
    applyPaint(); target = 100;
  }, e => { if (e.total) target = Math.min(96, e.loaded / e.total * 100); else target = Math.min(90, target + 10); }, () => { target = 100; });

  async function setVariant(name) {
    const idx = variants.indexOf(name), jobs = [];
    gltf.scene.traverse(o => {
      const ext = o.isMesh && o.userData.gltfExtensions?.KHR_materials_variants; if (!ext) return;
      o.userData.orig ??= o.material;
      const m = ext.mappings.find(m => m.variants.includes(idx));
      jobs.push(m ? gltf.parser.getDependency('material', m.material).then(mat => { o.material = mat; gltf.parser.assignFinalMaterial(o); }) : (o.material = o.userData.orig));
    });
    await Promise.all(jobs);
  }
  let pop = 0;
  async function applyPaint() {
    if (!gltf) return;
    await setVariant(paint === 'chalk' ? 'Carmine Candy' : paint);
    if (paint === 'chalk') { paint1.forEach(o => o.material = chalk); paint2.forEach(o => o.material = carbon); }
    rimMat.color.set(rim); rims.forEach(o => o.material = rimMat);
    pop = 1;
  }
  $$('#paint button').forEach(b => b.onclick = () => { $$('#paint button').forEach(x => x.classList.remove('on')); b.classList.add('on'); paint = b.dataset.p; paintName = b.textContent.trim(); cfgTxt(); applyPaint(); });
  $$('#rims button').forEach(b => b.onclick = () => { $$('#rims button').forEach(x => x.classList.remove('on')); b.classList.add('on'); rim = b.dataset.r; rimName = b.textContent.trim(); cfgTxt(); rimMat.color.set(rim); pop = 1; });

  let tx = 0, ty = 0, mx = 0, my = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
  let drag = null, extra = 0, vel = 0;
  addEventListener('pointerdown', e => { if ((sec === 0 || sec === 4) && !e.target.closest('button,a,.call,.buy,.opts')) drag = e.clientX; });
  addEventListener('pointermove', e => { if (drag !== null) { vel = -(e.clientX - drag) * .008; extra += vel; drag = e.clientX; } });
  addEventListener('pointerup', () => drag = null);

  let W = 1, H = 1;
  function resize() { W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); cam.aspect = W / H; cam.fov = cam.aspect < .8 ? 36 : 28; cam.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();

  const cur = KD[0].slice(), v3 = new THREE.Vector3(), hg = [$('#h1'), $('#h2'), $('#h3')];
  const lines = hg.map(x => $('line', x)), dots = hg.map(x => $$('circle', x));
  const clock = new THREE.Clock();
  let auto = 0, door = 0, night = 0, roll = 0;
  const show = [1, 2, 3];

  function frame() {
    const raw = Math.min(clock.getDelta(), .3), dt = Math.min(raw, .05), t = clock.elapsedTime, sm = q => 1 - Math.pow(1 - q, raw * 60); // frame-rate independent smoothing
    lenis?.raf(performance.now());
    const K = mob() ? KM : KD;
    const i = Math.floor(progress), f = ease(progress - i), a = K[i], b = K[Math.min(i + 1, K.length - 1)];
    for (let k = 0; k < 6; k++) cur[k] = lerp(cur[k], lerp(a[k], b[k], f), sm(.08));
    mx = lerp(mx, tx, .05); my = lerp(my, ty, .05);
    const idle = sec === 0 || sec === 4;
    auto += dt * .12 * (idle && drag === null ? 1 : 0);
    if (drag === null) { extra += vel; vel *= .94; }
    if (!idle) { extra = lerp(extra, 0, .05); auto = lerp(auto, 0, .05); }
    pop = lerp(pop, 0, .06);

    // camera orbit
    const az = cur[0] + extra + auto + mx * .25, el = clamp(cur[1] - my * .08, .01, 1.2), dist = cur[2] * (1 - pop * .03);
    cam.position.set(tgt.x + Math.sin(az) * Math.cos(el) * dist, tgt.y + Math.sin(el) * dist + .05, tgt.z + Math.cos(az) * Math.cos(el) * dist);
    cam.lookAt(tgt);
    const sx = cur[3] * (cam.aspect > 1 ? 1 : 0);
    cam.setViewOffset(W, H, -sx * W, mob() ? H * .1 : 0, W, H);

    // wheels spin with scroll speed (+ a little idle roll on the speed scene)
    wheelV *= .92; roll += wheelV + (sec === 1 ? dt * 2.2 : 0);
    for (const { w, ax } of wheels) { w.userData.r ??= w.quaternion.clone(); w.quaternion.copy(w.userData.r).multiply(new THREE.Quaternion().setFromAxisAngle(ax, roll)); }
    // scissor doors
    door = lerp(door, cur[4], sm(.08));
    doors.forEach(d => d.rotation.x = ease(clamp(door, 0, 1)) * 1.15);
    // night + lights
    night = lerp(night, Math.max(cur[5], lightsOn ? .55 : 0), sm(.06));
    $('#night').style.opacity = night * .85;
    renderer.toneMappingExposure = 1 - night * .35;
    const lit = Math.max(cur[5], lightsOn ? 1 : 0);
    glowMats.forEach(m => m.emissiveIntensity = (m.userData.base ?? 1) * (1 + lit * 14));
    ring.material.opacity = .5 + Math.sin(t * 2) * .2 + night * .3;
    renderer.render(scene, cam);

    if (model) {
      hg.forEach((el, k) => {
        const on = clamp(1 - Math.abs(progress - show[k]) * 3, 0, 1);
        el.style.opacity = on; if (on <= 0) return;
        v3.copy(HS[k]); car.localToWorld(v3); v3.project(cam);
        const x = (v3.x * .5 + .5) * W, y = (-v3.y * .5 + .5) * H;
        dots[k].forEach(c => { c.setAttribute('cx', x); c.setAttribute('cy', y); });
        const box = $('.call', sections[show[k]]).getBoundingClientRect();
        const ex = mob() ? x : (box.right < x ? box.right + 24 : box.left - 24), ey = mob() ? box.top - 14 : box.top + box.height * .35;
        lines[k].setAttribute('x1', x); lines[k].setAttribute('y1', y); lines[k].setAttribute('x2', ex); lines[k].setAttribute('y2', ey);
      });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
} else {
  target = 100; cv.remove();
  const f = t => { lenis?.raf(t); requestAnimationFrame(f); }; requestAnimationFrame(f);
}
