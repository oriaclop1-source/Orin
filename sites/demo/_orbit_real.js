// Shared engine for ORBIT-style business demos (real GLB model, scroll scenes, hotspots, live colors, WhatsApp quote).
// Config comes from window.CFG (written by sites/demo/_orbit_real.py).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const C = window.CFG;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const mob = () => innerWidth < 900;

/* ---------- quote builder -> WhatsApp ---------- */
const pick = { svc: new Set(), sw: C.sw?.[0]?.he || C.sw?.[0]?.label || '' };
function msg() {
  const L = [C.wa_hi];
  if (pick.svc.size) L.push(C.wa_svc + ': ' + [...pick.svc].join(', '));
  if (C.sw?.length) L.push(C.wa_sw + ': ' + pick.sw);
  const n = $('#qn')?.value.trim(), a = $('#qa')?.value.trim();
  if (a) L.push(C.wa_area + ': ' + a);
  if (n) L.push(C.wa_name + ': ' + n);
  return L.join('\n');
}
function upd() {
  const m = msg(); $('#qm').textContent = m;
  $$('[data-wa]').forEach(a => a.href = 'https://wa.me/' + C.wa + '?text=' + encodeURIComponent(m));
}
$$('#qs button').forEach(b => b.onclick = () => { b.classList.toggle('on'); pick.svc[b.classList.contains('on') ? 'add' : 'delete'](b.dataset.s); upd(); });
$$('#qn,#qa').forEach(i => i.oninput = upd);
$$('.tile[data-s]').forEach(t => t.addEventListener('click', () => { const b = $$('#qs button').find(x => x.dataset.s === t.dataset.s); if (b && !b.classList.contains('on')) b.click(); }));
upd();

/* ---------- reveal / counters / tilt ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target);
  $$('[data-c]', e.target).forEach(el => { const to = +el.dataset.c, dec = +(el.dataset.d || 0), t0 = performance.now();
    const f = t => { const k = clamp((t - t0) / 1400, 0, 1); el.textContent = (to * (1 - Math.pow(1 - k, 3))).toFixed(dec); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
}), { threshold: .15 });
$$('.rv').forEach(el => io.observe(el));
$$('[data-tilt]').forEach(el => {
  el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.classList.add('t'); el.style.setProperty('--ry', (x - .5) * 12 + 'deg'); el.style.setProperty('--rx', (.5 - y) * 12 + 'deg'); el.style.setProperty('--gx', x * 100 + '%'); el.style.setProperty('--gy', y * 100 + '%'); });
  el.addEventListener('pointerleave', () => { el.classList.remove('t'); el.style.setProperty('--rx', 0); el.style.setProperty('--ry', 0); });
});

/* ---------- smooth scroll ---------- */
let lenis = null;
if (window.Lenis && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  lenis = new Lenis({ lerp: .09, smoothWheel: true });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t, { duration: 1.6 }); } }));
}

/* ---------- loader ---------- */
let shown = 0, target = 0, finished = false;
const ldTick = () => { shown += (target - shown) * .12; $('#ldn').textContent = Math.round(shown); $('#ldb').style.width = shown + '%'; if (shown < 99.5) requestAnimationFrame(ldTick); else finish(); };
requestAnimationFrame(ldTick);
function finish() { if (finished) return; finished = true; $('#ldn').textContent = 100; $('#ld').classList.add('out'); document.documentElement.classList.add('ready'); document.body.classList.add('ready'); }
setTimeout(() => { target = 100; }, 9000);

/* ---------- stage ---------- */
const cv = $('#gl');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { renderer = null; }
const sections = $$('#story .sc'), words = $$('#big span');
let progress = 0, sec = -1, swGlow = C.sw?.[0]?.glow;
function readScroll() {
  const vh = innerHeight, top = sections[0].offsetTop;
  progress = clamp((scrollY - top) / vh, 0, sections.length - 1);
  const last = sections[sections.length - 1], end = last.getBoundingClientRect().bottom + scrollY;
  const out = clamp((scrollY + vh * .35 - end) / (vh * .4), 0, 1);
  cv.style.opacity = $('#big').style.opacity = $('#hs').style.opacity = 1 - out;
  $('#nav').classList.toggle('lt', out > .6);
  const s = Math.round(progress);
  if (s !== sec) {
    sec = s;
    sections.forEach((el, i) => el.classList.toggle('on', i === s));
    words.forEach((w, i) => w.classList.toggle('hide', i !== s));
    document.body.style.setProperty('--glow', C.glows[s] || swGlow);
  }
}
addEventListener('scroll', readScroll, { passive: true });
readScroll();

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = C.exposure || 1.05;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, .01, 50); cam.position.set(0, 0, 6);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(2, 3, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(new THREE.Color(C.rim || '#ffb48a'), 1.2); rim.position.set(-3, 1, -2); scene.add(rim);
  const rig = new THREE.Group(); scene.add(rig);
  const spin = new THREE.Group(); rig.add(spin);
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const g = sc.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; rig.add(shadow);
  let floorY = -.85;

  let model = null, gltf = null, variants = [], explode = [];
  const HS = [];
  let lamp = null, glowMats = [];

  const ld = new GLTFLoader(); ld.setMeshoptDecoder(MeshoptDecoder);
  ld.load(C.model, g2 => {
    gltf = g2; model = g2.scene;
    model.traverse(o => {
      if (!o.isMesh) return;
      o.frustumCulled = false;
      if (C.hide?.some(h => o.name.includes(h))) o.visible = false;
      if (C.clear?.includes(o.name) || C.clear?.includes(o.material?.name)) o.material = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: .02, transparent: true, opacity: .22, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false });
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      ms.forEach(m => {
        if (C.strip?.some(s => (m.name || '').includes(s))) { m.map = null; m.color.set(C.stripColor || '#111'); m.needsUpdate = true; }
        if (C.glowMat && (m.name || '').includes(C.glowMat)) glowMats.push(m);
      });
    });
    if (C.rot) model.rotation.set(...C.rot);
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model), c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
    const rc = new THREE.Raycaster(), M = Math.max(sz.x, sz.y, sz.z);
    (C.hs || []).forEach(h => {
      const p = new THREE.Vector3(c.x + h[0] * sz.x, c.y + h[1] * sz.y, c.z + h[2] * sz.z), d = new THREE.Vector3(h[3], h[4], h[5]).normalize();
      rc.set(p.clone().addScaledVector(d, -M * 2), d); const hit = rc.intersectObject(model, true).find(x => x.object.visible);
      HS.push(hit ? hit.point.clone() : p);
    });
    // exploded view: meshes slide along axis by their offset from center
    if (C.explode) model.traverse(o => { if (o.isMesh) { const b = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()); explode.push([o, o.position.clone(), new THREE.Vector3().subVectors(b, c)]); } });
    model.position.sub(c);
    const S = (C.fit || 3.1) / (C.fitAxis === 'y' ? sz.y : C.fitAxis === 'max' ? M : sz.x);
    spin.scale.setScalar(S);
    floorY = -sz.y * S / 2 - .02;
    spin.add(model);
    variants = (g2.userData.gltfExtensions?.KHR_materials_variants?.variants || []).map(v => v.name);
    if (C.night) { lamp = new THREE.PointLight(0xffc27a, 0, 6, 1.6); lamp.position.set(0, (C.night.y || 0) * sz.y * S, 0); rig.add(lamp); }
    target = 100; renderer.compile(scene, cam);
    if (C.sw?.length) setSw(0);
  }, e => { if (e.total) target = Math.min(96, e.loaded / e.total * 100); else target = Math.min(90, target + 10); }, () => { target = 100; });

  let pop = 0, night = 0, nightT = 0;
  async function setSw(i) {
    const s = C.sw[i]; pick.sw = s.he || s.label; upd();
    swGlow = s.glow; if (sec === sections.length - 1) document.body.style.setProperty('--glow', s.glow);
    if (!gltf) return;
    if (s.v != null) {
      const idx = variants.indexOf(s.v), jobs = [];
      gltf.scene.traverse(o => {
        const ext = o.isMesh && o.userData.gltfExtensions?.KHR_materials_variants; if (!ext) return;
        o.userData.orig ??= o.material;
        const m = ext.mappings.find(m => m.variants.includes(idx));
        jobs.push(m ? gltf.parser.getDependency('material', m.material).then(mat => { o.material = mat; gltf.parser.assignFinalMaterial(o); }) : (o.material = o.userData.orig));
      });
      await Promise.all(jobs);
    }
    if (s.tint) gltf.scene.traverse(o => { if (!o.isMesh) return; (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => {
      if (!s.tint.some(t => (m.name || '').includes(t[0]))) return;
      const t = s.tint.find(t => (m.name || '').includes(t[0]));
      m.userData.c0 ??= m.color.clone(); m.color.set(t[1]);
      if (t[2] != null && 'transmission' in m) m.transmission = t[2];
      if ('attenuationColor' in m && m.transmission > 0) m.attenuationColor?.set(t[1]);
      m.needsUpdate = true; }); });
    if (s.night != null) nightT = s.night;
    pop = 1;
  }
  $$('#sw button').forEach((b, i) => b.onclick = () => { $$('#sw button').forEach(x => x.classList.remove('on')); b.classList.add('on'); setSw(i); });

  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
  let drag = null, extra = 0, vel = 0;
  const last = sections.length - 1;
  addEventListener('pointerdown', e => { if (sec === 0 || sec === last) { if (e.target.closest('button,a,input,.call,.buy')) return; drag = e.clientX; } });
  addEventListener('pointermove', e => { if (drag !== null) { vel = (e.clientX - drag) * .01; extra += vel; drag = e.clientX; } });
  addEventListener('pointerup', () => drag = null);

  function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < .8 ? 42 : 30; cam.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();

  const cur = C.KD[0].slice(), v3 = new THREE.Vector3(), hg = [$('#h1'), $('#h2'), $('#h3')];
  const lines = hg.map(x => $('line', x)), dots = hg.map(x => $$('circle', x));
  const clock = new THREE.Clock(); let auto = 0, exT = 0;
  function frame() {
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
    lenis?.raf(t * 1000);
    const K = mob() ? C.KM : C.KD;
    const i = Math.floor(progress), f = ease(progress - i), a = K[i], b = K[Math.min(i + 1, K.length - 1)];
    for (let k = 0; k < 6; k++) cur[k] = lerp(cur[k], lerp(a[k], b[k], f), .12);
    mx = lerp(mx, tx, .06); my = lerp(my, ty, .06);
    const idle = sec === 0 || sec === last ? 1 : 0;
    auto += dt * .25 * idle * (drag === null ? 1 : 0);
    if (drag === null) { extra += vel; vel *= .94; }
    const back = idle ? 0 : 1;
    extra = lerp(extra, Math.round(extra / (Math.PI * 2)) * Math.PI * 2, .06 * back);
    auto = lerp(auto, Math.round(auto / (Math.PI * 2)) * Math.PI * 2, .06 * back);
    pop = lerp(pop, 0, .08);
    spin.rotation.set(cur[0] + my * .2 + Math.sin(t * .9) * .025, cur[1] + mx * .45 + extra + Math.sin(auto) * .35, cur[2]);
    rig.position.set(cur[3] * (cam.aspect > 1 ? cam.aspect * .55 : 1), cur[4] + Math.sin(t * 1.2) * .035, 0);
    rig.scale.setScalar(cur[5] * (1 + pop * .06));
    shadow.position.y = floorY - Math.sin(t * 1.2) * .035;
    shadow.material.opacity = clamp(1 - Math.abs(cur[0]) * 1.4, 0, 1) * .9;
    // exploded view during scene C.explode.at
    if (C.explode) {
      exT = lerp(exT, clamp(1 - Math.abs(progress - C.explode.at) * 1.6, 0, 1), .1);
      explode.forEach(([o, p0, d]) => { o.position.copy(p0).addScaledVector(d, exT * C.explode.k); });
    }
    // night / lights on
    if (C.night && lamp) {
      night = lerp(night, nightT, .08);
      lamp.intensity = night * (C.night.i || 6);
      glowMats.forEach(m => { m.emissive?.set(C.night.col || '#ffb35c'); m.emissiveIntensity = night * (C.night.e || 1.2); });
      renderer.toneMappingExposure = (C.exposure || 1.05) * (1 - night * .25);
      document.body.classList.toggle('dim', night > .5);
    }
    renderer.render(scene, cam);
    if (model) {
      const W = innerWidth, H = innerHeight;
      hg.forEach((el, k) => {
        if (!HS[k]) { el.style.opacity = 0; return; }
        const on = clamp(1 - Math.abs(progress - (k + 1)) * 3, 0, 1);
        el.style.opacity = on; if (on <= 0) return;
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
  target = 100; cv.remove();
  const f = t => { lenis?.raf(t); requestAnimationFrame(f); }; requestAnimationFrame(f);
}
