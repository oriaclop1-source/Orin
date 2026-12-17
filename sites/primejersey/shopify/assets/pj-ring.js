import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js';

// 3D ring of the collection: wide (landscape) photo panels on a cylinder.
// Drag / swipe to spin, mouse parallax, scroll nudges it, pauses off-screen.
const cv = document.getElementById('gl');
const box = document.getElementById('ringBox');
const H = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { H.classList.add('no3d'); }

function start() {
  if (!(renderer && cv && box) || !window.PJ_RING || start.done) return; start.done = true;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xebe8e2, 9.5, 15.5);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  cam.position.set(0, 0.6, 12);

  const ring = new THREE.Group();
  const tilt = new THREE.Group();
  tilt.add(ring); scene.add(tilt);
  tilt.rotation.set(0.1, 0, -0.04);

  const items = window.PJ_RING; const imgs = items.map(x => x.u);
  const N = imgs.length, R = 3.7, gap = 0.05, theta = Math.PI * 2 / N - gap;
  const panelW = R * theta, panelH = panelW;   // square product shots
  const loader = new THREE.TextureLoader(); loader.setCrossOrigin('anonymous');
  const mats = [];
  imgs.forEach((n, i) => {
    const tex = loader.load(n, t => {
      const a = t.image.width / t.image.height, pa = panelW / panelH;
      if (a > pa) { t.repeat.set(pa / a, 1); t.offset.set((1 - pa / a) / 2, 0); }
      else { const r = a / pa; t.repeat.set(1, r); t.offset.set(0, (1 - r) * 0.55); }
      t.needsUpdate = true;
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const g = new THREE.CylinderGeometry(R, R, panelH, 32, 1, true, i * (theta + gap), theta);
    const m = new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide, transparent: true, opacity: 0 });
    const mesh = new THREE.Mesh(g, m);
    const back = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, transparent: true, opacity: 0 });
    back.userData.back = true; mesh.add(new THREE.Mesh(g, back)); mats.push(back);
    mesh.userData.phase = i * 0.7; mesh.userData.h = items[i].h;
    ring.add(mesh); mats.push(m);
  });

  // soft floor shadow
  const sh = new THREE.Mesh(new THREE.CircleGeometry(R * 1.05, 64), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0 }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = -panelH / 2 - 0.45; tilt.add(sh);

  let W = 0, Hh = 0;
  function size() {
    const r = cv.getBoundingClientRect(); W = r.width; Hh = r.height;
    renderer.setSize(W, Hh, false);
    cam.aspect = W / Hh; cam.updateProjectionMatrix();
    const mobile = W < 700;
    tilt.position.set(0, mobile ? -0.55 : -0.75, 0);
    tilt.scale.setScalar(mobile ? Math.min(0.9, Math.max(0.55, W / Hh * 1.05)) : Math.min(1, W / Hh * 0.62));
    tilt.rotation.x = mobile ? 0.16 : 0.1;
  }
  size(); addEventListener('resize', size);

  // drag to spin (horizontal only; vertical swipes still scroll the page)
  let drag = false, lx = 0, spin = 0;
  let moved = 0, dx0 = 0, dy0 = 0;
  box.addEventListener('pointerdown', e => { drag = true; lx = e.clientX; moved = 0; dx0 = e.clientX; dy0 = e.clientY; });
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  box.addEventListener('click', e => {
    if (Math.abs(e.clientX - dx0) > 6 || Math.abs(e.clientY - dy0) > 6) return;
    const r = cv.getBoundingClientRect();
    v2.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, cam);
    const hit = ray.intersectObjects(ring.children, false).find(h => h.object.userData.h && h.face && h.object.material.side === THREE.FrontSide);
    if (hit && window.PJ_OPEN) window.PJ_OPEN(hit.object.userData.h);
  });
  addEventListener('pointerup', () => { drag = false; });
  addEventListener('pointercancel', () => { drag = false; });
  addEventListener('pointermove', e => {
    tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1;
    if (drag) { const dx = e.clientX - lx; lx = e.clientX; spin = dx * -0.0042; ring.rotation.y += spin; }
  }, { passive: true });
  let mx = 0, my = 0, tx = 0, ty = 0;
  let lastY = scrollY, vel = 0;
  addEventListener('scroll', () => { vel += (scrollY - lastY) * 0.00025; lastY = scrollY; }, { passive: true });

  let visible = false, seen = 0;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !seen) seen = performance.now(); }, { rootMargin: '100px' }).observe(cv);

  const ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) return;
    const t = (now - seen) / 1000;
    const intro = ease(t / 1.6);
    mats.forEach((m, i) => { const o = ease((t - i * 0.04) / 1.0); m.opacity = m.userData.back ? o * 0.3 : o; });
    sh.material.opacity = 0.025 * intro;
    tilt.position.z = (1 - intro) * -5;
    vel *= 0.92;
    if (!drag) { spin *= 0.95; ring.rotation.y += spin + (reduce ? 0 : 0.0025) + vel + (1 - intro) * 0.03; }
    ring.children.forEach(c => { c.position.y = Math.sin(t * 0.8 + c.userData.phase) * 0.05; });
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    cam.position.x = mx * 0.8; cam.position.y = 0.6 - my * 0.5;
    cam.lookAt(0, tilt.position.y * 0.6, 0);
    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);
  H.classList.add('has3d');
}
if (window.PJ_RING) start(); else document.addEventListener('pj-ring', start);
