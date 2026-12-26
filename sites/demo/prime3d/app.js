import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeJersey } from './jersey.js';
import { PRODUCTS } from './products.js';

const WA = '972502174441';
const cv = document.getElementById('gl');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
R.setPixelRatio(Math.min(devicePixelRatio, 2));
R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = .95;
R.outputColorSpace = THREE.SRGBColorSpace;
const S = new THREE.Scene();
S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
S.environmentIntensity = .55;
const C = new THREE.PerspectiveCamera(30, 1, .1, 50); C.position.set(0, 0, 8.4);
const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(2.5, 3, 5); S.add(key);
const fill = new THREE.DirectionalLight(0xffffff, .5); fill.position.set(-3, 0, 4); S.add(fill);
const rimA = new THREE.PointLight(0xff2a3a, 30, 14); rimA.position.set(-3.2, 1.5, -2); S.add(rimA);
const rimB = new THREE.PointLight(0xff2a3a, 22, 14); rimB.position.set(3.2, -1, -2); S.add(rimB);

const J = makeJersey();
const pivot = new THREE.Group(); pivot.add(J.group); S.add(pivot);
// soft floor shadow
const sh = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })();
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, .7), new THREE.MeshBasicMaterial({ map: sh, transparent: true, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.75; S.add(shadow);

/* ---------- UI state ---------- */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const nameIn = $('#nm'), numIn = $('#no'), sizeIn = $('#sz');
let cur = 0;
const lumOf = hx => { const n = parseInt(hx.slice(1), 16); return (.2126 * (n >> 16) + .7152 * (n >> 8 & 255) + .0722 * (n & 255)) / 255; };
function setProduct(i) {
  cur = i; const p = PRODUCTS[i];
  J.setSt({ base: p.base, alt: p.alt || p.ink, trim: p.ink, ink: p.ink, pat: p.pat || 'plain' });
  const L = lumOf(p.base), g = (L > .8 || L < .2) ? p.ink : p.base;
  rimA.color.set(g); rimB.color.set(g);
  document.documentElement.style.setProperty('--glow', g);
  $$('#pp button').forEach((b, k) => b.classList.toggle('on', k === i));
  $$('.pname').forEach(n => n.textContent = p.t);
  $('#pprice').textContent = '₪' + p.pr;
  $('#plink').href = p.url;
  wa();
}
function wa() {
  const p = PRODUCTS[cur];
  const msg = `היי, הגעתי מהאתר 👕\nחולצה: ${p.t}\nמידה: ${sizeIn.value}\nשם על הגב: ${J.state.name || '-'}\nמספר: ${J.state.num || '-'}\n${p.url}`;
  $$('.wa').forEach(a => a.href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`);
}
$('#pp').innerHTML = PRODUCTS.map((p, i) => `<button type="button" aria-label="${p.t}" title="${p.t}"><img src="${p.img}" alt="" loading="lazy" width="120" height="150"></button>`).join('');
$$('#pp button').forEach((b, i) => b.addEventListener('click', () => { setProduct(i); spin(0); }));
nameIn.addEventListener('input', () => { J.set('name', nameIn.value.slice(0, 12)); wa(); spin(Math.PI); });
numIn.addEventListener('input', () => { numIn.value = numIn.value.replace(/\D/g, '').slice(0, 2); J.set('num', numIn.value || '0'); wa(); spin(Math.PI); });
sizeIn.addEventListener('change', wa);

/* ---------- drag to spin (with inertia) ---------- */
let dragY = 0, vel = 0, dragging = false, lx = 0, target = null;
cv.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; vel = 0; target = null; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (!dragging) return; const d = (e.clientX - lx) / 140; lx = e.clientX; dragY += d; vel = d; });
cv.addEventListener('pointerup', () => dragging = false);
cv.addEventListener('pointercancel', () => dragging = false);
function spin(to) { // turn the shirt to show its back when typing
  const base = Math.round((dragY - to) / (Math.PI * 2)) * Math.PI * 2;
  target = base + to;
}

/* ---------- scroll keyframes: [rotY, rotX, x, y, scale] ---------- */
const KD = [[.35, .05, -1.45, -.1, 1.12], [Math.PI - .3, .05, 1.4, -.05, 1.15], [Math.PI + .25, .02, -1.5, -.05, 1.15], [-.25, .05, -1.3, -.1, 1.05]];
const KM = [[-.35, .05, 0, .45, .7], [Math.PI + .3, .05, 0, .45, .72], [Math.PI - .2, .02, 0, .75, .62], [.25, .05, 0, .5, .66]];
const lerpK = (K, p) => { const i = Math.min(K.length - 2, Math.floor(p)), f = THREE.MathUtils.smoothstep(p - i, 0, 1); return K[i].map((v, n) => v + (K[i + 1][n] - v) * f); };

let mob = false;
function size() { const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix(); mob = w < 760; }
addEventListener('resize', size); size();
const track = $('#track');
const words = $$('.giant span'), panes = $$('.pane');
let sp = 0; const clock = new THREE.Clock();
let mx = 0, my = 0; addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });

async function start() {
  try { await Promise.all([document.fonts.load('400 100px Anton'), document.fonts.load('800 100px Heebo')]); } catch (e) {}
  setProduct(0);
  document.documentElement.classList.add('ready');
  R.setAnimationLoop(() => {
    const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime;
    const r = track.getBoundingClientRect();
    const tp = Math.min(3, Math.max(0, -r.top / innerHeight));
    sp += (tp - sp) * (1 - Math.exp(-dt * 6));
    const k = lerpK(mob ? KM : KD, sp);
    if (!dragging) { if (target !== null) { dragY += (target - dragY) * (1 - Math.exp(-dt * 6)); vel = 0; } else { dragY += vel; vel *= .94; } }
    pivot.rotation.set(k[1] + my * .06, k[0] + dragY + mx * .2 + Math.sin(t * .6) * .05, 0);
    pivot.position.set(k[2], k[3] + Math.sin(t * .9) * .04, 0);
    pivot.scale.setScalar(k[4]);
    shadow.position.x = k[2]; shadow.scale.setScalar(k[4]);
    shadow.position.y = (k[3] - 1.65 * k[4]);
    J.tick(t);
    const si = Math.min(3, Math.round(sp));
    words.forEach((w, i) => w.classList.toggle('on', i === si));
    panes.forEach((w, i) => w.classList.toggle('on', i === si));
    R.render(S, C);
  });
}
start();

/* ---------- bits ---------- */
$$('.tilt').forEach(c => {
  c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`; });
  c.addEventListener('pointerleave', () => c.style.transform = '');
});
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href'); if (id.length < 2) return;
  const el = document.querySelector(id); if (!el) return; e.preventDefault();
  const y = id === '#make' ? track.offsetTop + innerHeight * 2 : el.getBoundingClientRect().top + scrollY;
  scrollTo({ top: y, behavior: 'smooth' });
}));
