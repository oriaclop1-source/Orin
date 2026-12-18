import * as THREE from 'three';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const mob = () => innerWidth < 900;
const TAU = Math.PI * 2;
const D = window.PJ, WA = '972502174441';
const waLink = txt => `https://wa.me/${WA}?text=${encodeURIComponent(txt)}`;
['#wa', '#wa2', '#wa3'].forEach(s => $(s).href = waLink('היי, הגעתי מהאתר ואני רוצה להזמין חולצה'));
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1800); };

/* ---------- product drawer (real options + prices) ---------- */
let cur = null, sel = {};
function priceOf(p) { const v = p.var.find(([o]) => p.opt.every((op, i) => !sel[op.n] || o[i] === sel[op.n])); return v ? v[1] : p.min; }
function renderPD() {
  const p = cur, full = p.opt.every(o => sel[o.n]);
  $('#pdp').textContent = full ? `₪${priceOf(p)}` : `החל מ־₪${p.min}`;
  $('#pdo').innerHTML = p.opt.map(o => `<div class="og"><small>${o.n === 'Size' ? 'מידה' : o.n}</small><div>${o.v.map(v => `<button data-o="${o.n}" data-v="${v}" class="${sel[o.n] === v ? 'on' : ''}">${v}</button>`).join('')}</div></div>`).join('');
  const parts = p.opt.map(o => sel[o.n] ? `${o.n === 'Size' ? 'מידה' : o.n}: ${sel[o.n]}` : '').filter(Boolean).join(' · ');
  $('#pdw').href = waLink(`היי, אני רוצה להזמין: ${p.t}${parts ? ' · ' + parts : ''}${full ? ' · ₪' + priceOf(p) : ''}`);
}
function openPD(h) {
  cur = D.products[h]; if (!cur) return; sel = {};
  $('#pdi').style.backgroundImage = `url('${cur.img}')`; $('#pdt').textContent = cur.t; $('#pdm').textContent = '';
  renderPD(); $('#pd').classList.add('on'); $('#scrim').classList.add('on');
}
const closePD = () => { $('#pd').classList.remove('on'); $('#scrim').classList.remove('on'); };
$('#pdx').onclick = $('#scrim').onclick = closePD;
$('#pdo').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sel[b.dataset.o] = b.dataset.v; renderPD(); });
$('#pdw').addEventListener('click', e => { if (!cur.opt.every(o => sel[o.n])) { e.preventDefault(); $('#pdm').textContent = 'בחרו את כל האפשרויות קודם'; } });
window.SK_OPEN = openPD;

/* ---------- shop grid ---------- */
function tilt(el) {
  el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.classList.add('t'); el.style.setProperty('--ry', (x - .5) * 14 + 'deg'); el.style.setProperty('--rx', (.5 - y) * 14 + 'deg'); el.style.setProperty('--gx', x * 100 + '%'); el.style.setProperty('--gy', y * 100 + '%'); });
  el.addEventListener('pointerleave', () => { el.classList.remove('t'); el.style.setProperty('--rx', 0); el.style.setProperty('--ry', 0); });
}
function showCol(i) {
  $$('#chips button').forEach((b, k) => b.classList.toggle('on', k === i));
  $('#grid').innerHTML = D.cols[i].p.map(h => { const p = D.products[h]; return `<article class="card rv in" data-h="${h}"><div class="ph" data-tilt><img src="${p.img}" alt="${p.t}" loading="lazy" width="640" height="800"><button class="add">פתיחה</button></div><div class="ci">${p.t}<span>₪${p.min}</span></div></article>`; }).join('');
  $$('#grid [data-tilt]').forEach(tilt);
}
$('#chips').innerHTML = D.cols.map((c, i) => `<button>${c.t}</button>`).join('');
const CATS = D.cols.map((c, i) => ({ ...c, i })).filter(c => c.img);
$('#cbento').innerHTML = CATS.map((c, k) => `<div class="cb rv${k < 2 ? ' big' : ''}" data-ci="${c.i}"><img src="${c.img}" alt="${c.t}" loading="lazy" width="900" height="506"><span>${c.n} חולצות</span></div>`).join('');
$$('#cbento .cb').forEach(tilt);
function goCat(i) { showCol(i); const el = $('#shop'); lenis ? lenis.scrollTo(el, { duration: 1.4 }) : el.scrollIntoView({ behavior: 'smooth' }); }
window.goCat = goCat;
$('#cbento').addEventListener('click', e => { const c = e.target.closest('[data-ci]'); if (c) goCat(+c.dataset.ci); });
$$('#chips button').forEach((b, i) => b.onclick = () => showCol(i));
$('#grid').addEventListener('click', e => { const c = e.target.closest('[data-h]'); if (c) openPD(c.dataset.h); });
showCol(0);

/* ---------- reveal / counters / tilt ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target);
  $$('[data-c]', e.target).forEach(el => { const to = +el.dataset.c, t0 = performance.now();
    const f = t => { const k = clamp((t - t0) / 1400, 0, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
}), { threshold: .15 });
$$('.rv').forEach(el => io.observe(el));
window.__io = io;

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

/* ---------- three.js: real jersey photos as 3D cards ---------- */
const cv = $('#gl');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { renderer = null; }
const sections = $$('#story .sc'), words = $$('#big span');
const glows = ['rgba(240,80,110,.26)', 'rgba(139,124,246,.28)', 'rgba(240,80,110,.30)', 'rgba(37,211,102,.20)'];
let progress = 0, sec = -1;
function readScroll() {
  const vh = innerHeight, top = sections[0].offsetTop;
  progress = clamp((scrollY - top) / vh, 0, sections.length - 1);
  const last = sections[sections.length - 1], end = last.offsetTop + last.offsetHeight;
  const out = clamp((scrollY + vh * .35 - end) / (vh * .4), 0, 1);
  cv.style.opacity = $('#big').style.opacity = 1 - out;
  $('#nav').classList.toggle('light', out > .6);
  const s = Math.round(progress);
  if (s !== sec) { sec = s; sections.forEach((el, i) => el.classList.toggle('on', i === s)); words.forEach((w, i) => w.classList.toggle('hide', i !== s)); document.body.style.setProperty('--glow', glows[s]); }
}
addEventListener('scroll', readScroll, { passive: true }); readScroll();

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(35, 1, .1, 60); cam.position.set(0, 0, 8);
  const HERO = ['ברצלונה-חוץ-26-27', 'ryal-mdryd-2026-2027', 'בנפיקה-בית-2026-2027', 'ארסנל-חוץ-2026-2027', 'באיירן-מינכן-חוץ-2026-2027', 'hvltzh-brzyl-hvtz-mvndyal-2026', 'argntynh-hvtz-2026-mvndyal', 'sprd-hvtz-2026', 'בית-ר-ירושלים-2026-חולצת-בית', 'mkby-tl-abyb-byt-25-26', 'ריאל-מדריד-חוץ-2016-2017', 'מנצסטר-יונייטד-בית-2007-2008', 'צלסי-חולצת-בית-19-20', 'shvvdyh'].filter(h => D.products[h]);
  const N = HERO.length, A = .8;
  const tl = new THREE.TextureLoader(); tl.setCrossOrigin('anonymous');
  let loaded = 0;
  const geo = new THREE.PlaneGeometry(A, 1, 16, 16);
  const mkMat = (AA = A) => {
    const u = { map: { value: null }, uImg: { value: 1 }, uO: { value: 0 }, uBend: { value: 0 }, uHi: { value: 0 } };
    const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, side: THREE.DoubleSide, depthWrite: true,
      vertexShader: `uniform float uBend;varying vec2 vUv;void main(){vUv=uv;vec3 p=position;p.z-=uBend*p.x*p.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform sampler2D map;uniform float uImg,uO,uHi;varying vec2 vUv;
        void main(){float A=${AA.toFixed(3)};vec2 uv=vUv;float s=A/uImg;if(s<1.){uv.x=(uv.x-.5)*s+.5;}else{uv.y=(uv.y-.5)/s+.5;}
        vec2 p=(vUv-.5)*vec2(A,1.);vec2 b=vec2(A,1.)*.5-.06;float d=length(max(abs(p)-b,0.))-.06;
        float a=1.-smoothstep(0.,.005,d);vec3 c=texture2D(map,uv).rgb;if(!gl_FrontFacing)c=vec3(.08,.075,.07);
        float edge=1.-smoothstep(0.,.012,abs(d+.004));c=mix(c,vec3(1.),edge*.35*uHi);
        gl_FragColor=vec4(c,a*uO);
        #include <colorspace_fragment>
        }` });
    return { m, u };
  };
  const cards = HERO.map((h, i) => {
    const { m, u } = mkMat();
    tl.load(D.products[h].img, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; u.map.value = t; u.uImg.value = t.image.width / t.image.height; loaded++; target = Math.min(100, 20 + loaded / N * 80); }, undefined, () => { loaded++; target = Math.min(100, 20 + loaded / N * 80); });
    const mesh = new THREE.Mesh(geo, m); mesh.userData = { h, i, u, hov: 0, seed: Math.sin(i * 91.7) * .5 + .5 };
    scene.add(mesh); return mesh;
  });
  target = 20;
  // category banners (16:9) live in their own ring for scene 1
  const CB = .62 * 16 / 9; // width for height .62
  const catGeo = new THREE.PlaneGeometry(1, 1, 16, 8);
  const cats = CATS.map((c, j) => {
    const { m, u } = mkMat(16 / 9);
    tl.load(c.img, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; u.map.value = t; u.uImg.value = t.image.width / t.image.height; });
    const mesh = new THREE.Mesh(catGeo, m); mesh.scale.set(CB, .62, 1);
    mesh.userData = { ci: c.i, j, u, hov: 0, c: { x: 0, y: 0, z: -12, ry: 0, s: 0, o: 0 } };
    scene.add(mesh); return mesh;
  });
  const NC = cats.length;
  // gift badge for the 4th card in the 3+1 row
  const gc = document.createElement('canvas'); gc.width = 512; gc.height = 200; const g = gc.getContext('2d');
  g.fillStyle = '#f0506e'; g.beginPath(); g.roundRect(6, 6, 500, 188, 94); g.fill();
  g.fillStyle = '#fff'; g.font = '900 96px Heebo, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText('+1 מתנה', 256, 106);
  const gtex = new THREE.CanvasTexture(gc); gtex.colorSpace = THREE.SRGBColorSpace;
  const gift = new THREE.Mesh(new THREE.PlaneGeometry(.62, .24), new THREE.MeshBasicMaterial({ map: gtex, transparent: true, depthTest: false }));
  gift.renderOrder = 10; scene.add(gift);
  document.fonts?.ready.then(() => { g.clearRect(0, 0, 512, 200); g.fillStyle = '#f0506e'; g.beginPath(); g.roundRect(6, 6, 500, 188, 94); g.fill(); g.fillStyle = '#fff'; g.font = '900 96px Heebo, sans-serif'; g.fillText('+1 מתנה', 256, 106); gtex.needsUpdate = true; });

  let W = 1, H = 1, vw = 1, vh = 1;
  function resize() { W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); vh = 2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z; vw = vh * cam.aspect; }
  addEventListener('resize', resize); resize();

  // layouts → {x,y,z,rx,ry,rz,s,o,bend}
  const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  let spin = 0, extra = 0, vel = 0;
  function L(scn, i, t) {
    const M = mob();
    if (scn === 0) { // floating explosion (left side; RTL text on the right)
      const cx = M ? 0 : -vw * .27, sx = M ? vw * .45 : vw * .2, sy = M ? vh * .16 : vh * .32;
      return { x: cx + (rnd(i, 1) - .5) * 2 * sx, y: (M ? vh * .17 : -vh * .03) + (rnd(i, 2) - .5) * 2 * sy + Math.sin(t * .6 + i) * .06, z: -3.2 + rnd(i, 3) * 4.6, rx: (rnd(i, 4) - .5) * .5, ry: (rnd(i, 5) - .5) * .9 + Math.sin(t * .4 + i) * .08, rz: (rnd(i, 6) - .5) * .35, s: M ? .9 : 1.25, o: 1, bend: .08 };
    }
    if (scn === 1) { // products drift back while the category ring takes over
      return { x: (rnd(i, 12) - .5) * vw * 1.4, y: (rnd(i, 13) - .5) * vh * 1.2, z: -12, rx: 0, ry: 0, rz: 0, s: 1, o: 0, bend: 0 };
    }
    if (scn === 2) { // 3+1 row
      if (i < 4) { const sp = M ? .5 : 1.25; return { x: (1.5 - i) * sp + (M ? 0 : vw * .16), y: M ? vh * .2 : 0, z: .6, rx: 0, ry: i === 3 ? Math.sin(t * 1.6) * .08 : 0, rz: 0, s: M ? .55 : 1.35, o: 1, bend: .02 }; }
      return { x: (rnd(i, 7) - .5) * vw, y: (rnd(i, 8) - .5) * vh, z: -14, rx: 0, ry: 0, rz: 0, s: 1, o: 0, bend: 0 };
    }
    // 3: neat stack ("order")
    const k = i % N;
    return { x: (M ? 0 : -vw * .2) + (rnd(i, 9) - .5) * .12, y: (M ? vh * .22 : 0) + k * .012, z: -k * .03, rx: -.1, ry: -.25 + (rnd(i, 10) - .5) * .5, rz: (rnd(i, 11) - .5) * .4, s: M ? 1 : 1.5, o: 1, bend: .04 };
  }
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2(-9, -9);
  let hover = null, tx = 0, ty = 0, mx = 0, my = 0, down = null;
  addEventListener('pointermove', e => { pt.set(e.clientX / W * 2 - 1, -(e.clientY / H) * 2 + 1); tx = e.clientX / W - .5; ty = e.clientY / H - .5; if (down !== null && sec === 1) { vel = (e.clientX - down) * .006; extra += vel; down = e.clientX; } }, { passive: true });
  addEventListener('pointerdown', e => { if (!e.target.closest('a,button,.call,#pd,.light,footer')) down = e.clientX; downAt = [e.clientX, e.clientY]; });
  let downAt = [0, 0];
  addEventListener('pointerup', e => {
    const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 8; down = null;
    if (moved || e.target.closest('a,button,#pd,.light,footer') || $('#pd').classList.contains('on')) return;
    pt.set(e.clientX / W * 2 - 1, -(e.clientY / H) * 2 + 1); ray.setFromCamera(pt, cam);
    const hit = ray.intersectObjects(cards.concat(cats).filter(c => c.material.uniforms.uO.value > .5))[0];
    if (hit && cv.style.opacity !== '0') { const d = hit.object.userData; d.h ? openPD(d.h) : goCat(d.ci); }
  });

  const clock = new THREE.Clock(), o = {};
  const keys = ['x', 'y', 'z', 'rx', 'ry', 'rz', 's', 'o', 'bend'];
  cards.forEach(c => c.userData.c = L(0, c.userData.i, 0));
  function frame() {
    const raw = Math.min(clock.getDelta(), .3), t = clock.elapsedTime, sm = q => 1 - Math.pow(1 - q, raw * 60);
    lenis?.raf(performance.now());
    mx = lerp(mx, tx, sm(.05)); my = lerp(my, ty, sm(.05));
    spin = progress * 2.4 + t * .12 + extra; if (down === null) { extra += vel; vel *= .94; }
    const i0 = Math.floor(progress), f = progress - i0, i1 = Math.min(i0 + 1, 3);
    ray.setFromCamera(pt, cam);
    const h = ray.intersectObjects(cards.concat(cats).filter(c => c.material.uniforms.uO.value > .5))[0];
    hover = h && !$('#pd').classList.contains('on') && progress < 3.3 ? h.object : null;
    cv.style.cursor = hover ? 'pointer' : ''; document.body.style.cursor = hover ? 'pointer' : '';
    for (const c of cards) {
      const d = c.userData, st = clamp(f * 1.6 - d.seed * .6, 0, 1), k = ease(st);
      const a = L(i0, d.i, t), b = L(i1, d.i, t);
      for (const q of keys) o[q] = lerp(a[q], b[q], k);
      for (const q of keys) d.c[q] = lerp(d.c[q], o[q], sm(.12));
      d.hov = lerp(d.hov, hover === c ? 1 : 0, sm(.15));
      c.position.set(d.c.x, d.c.y, d.c.z + d.hov * .35);
      c.rotation.set(d.c.rx + my * .15, d.c.ry + mx * .3, d.c.rz);
      c.scale.setScalar(d.c.s * (1 + d.hov * .06));
      d.u.uO.value = d.c.o * (d.u.map.value ? 1 : 0);
      d.u.uBend.value = d.c.bend; d.u.uHi.value = d.hov;
    }
    const cw = clamp(1 - Math.abs(progress - 1) * 1.25, 0, 1); // category ring weight
    for (const c of cats) {
      const d = c.userData, M = mob(), R = M ? 2.2 : 3.9, a = d.j / NC * TAU + spin;
      const tx2 = Math.sin(a) * R + (M ? 0 : -vw * .16), ty2 = (M ? vh * .2 : .15) + Math.sin(a * 2 + t * .5) * .05, tz2 = Math.cos(a) * R - R - .6;
      const k = ease(cw);
      d.c.x = lerp(d.c.x, lerp((d.j % 2 ? 1 : -1) * vw, tx2, k), sm(.12)); d.c.y = lerp(d.c.y, ty2, sm(.12)); d.c.z = lerp(d.c.z, lerp(-14, tz2, k), sm(.12));
      d.c.o = lerp(d.c.o, k, sm(.12));
      d.hov = lerp(d.hov, hover === c ? 1 : 0, sm(.15));
      const sc = (M ? 1.05 : 1.75) * (1 + d.hov * .06);
      c.position.set(d.c.x, d.c.y, d.c.z + d.hov * .3); c.rotation.set(my * .1, a + mx * .2, 0);
      c.scale.set(CB * sc, .62 * sc, 1);
      d.u.uO.value = d.c.o * (d.u.map.value ? 1 : 0); d.u.uBend.value = .1; d.u.uHi.value = d.hov;
      c.visible = d.c.o > .01;
    }
    // gift badge rides on card #4 during the 3+1 scene
    const c4 = cards[3], gw = clamp(1 - Math.abs(progress - 2) * 2.2, 0, 1);
    gift.position.set(c4.position.x, c4.position.y + .62 * c4.scale.x * .82, c4.position.z + .05);
    gift.scale.setScalar(ease(gw) * c4.scale.x * (1 + Math.sin(t * 4) * .04)); gift.visible = gw > .01;
    cam.position.x = mx * .25; cam.position.y = -my * .15; cam.lookAt(0, 0, -1);
    renderer.render(scene, cam);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
} else {
  target = 100; cv.remove();
  const f = t => { lenis?.raf(t); requestAnimationFrame(f); }; requestAnimationFrame(f);
}
