import * as THREE from './vendor/three.module.min.js';

const cv = document.getElementById('gl');
const H = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { H.classList.add('no3d'); }

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0e0d0c, 7.5, 13.5);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  cam.position.set(0, 0, 11);

  const ring = new THREE.Group();
  const tilt = new THREE.Group();
  tilt.add(ring); scene.add(tilt);
  tilt.rotation.set(0.12, 0, -0.1);

  const imgs = (cv.dataset.imgs || '').split(',');
  const N = imgs.length, R = 3.3, gap = 0.07, theta = Math.PI * 2 / N - gap;
  const panelW = R * theta, panelH = panelW * 1.3;
  const loader = new THREE.TextureLoader();
  const mats = [];
  imgs.forEach((n, i) => {
    const tex = loader.load('img/' + n + '.jpg', t => {
      const a = t.image.width / t.image.height, pa = panelW / panelH;
      if (a > pa) { t.repeat.set(pa / a, 1); t.offset.set((1 - pa / a) / 2, 0); }
      else { t.repeat.set(1, a / pa); t.offset.set(0, (1 - a / pa) / 2); }
      t.needsUpdate = true;
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const g = new THREE.CylinderGeometry(R, R, panelH, 28, 1, true, i * (theta + gap), theta);
    const m = new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide, transparent: true, opacity: 0 });
    const mesh = new THREE.Mesh(g, m);
    const back = new THREE.MeshBasicMaterial({ color: 0xd8c9ad, side: THREE.BackSide, transparent: true, opacity: 0, wireframe: false });
    back.userData.back = true; mesh.add(new THREE.Mesh(g, back)); mats.push(back);
    mesh.userData.phase = i * 0.7;
    ring.add(mesh); mats.push(m);
  });

  // thin sand ring lines for depth
  const lineMat = new THREE.LineBasicMaterial({ color: 0xd8c9ad, transparent: true, opacity: 0.0 });
  [-1, 1].forEach(s => {
    const pts = [];
    for (let k = 0; k <= 128; k++) { const a = k / 128 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * (R + 0.35), s * (panelH / 2 + 0.28), Math.sin(a) * (R + 0.35))); }
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat);
    tilt.add(l);
  });

  let W = 0, Hh = 0, mobile = false;
  function size() {
    const r = cv.getBoundingClientRect(); W = r.width; Hh = r.height;
    renderer.setSize(W, Hh, false);
    cam.aspect = W / Hh; cam.updateProjectionMatrix();
    mobile = W < 760;
    tilt.position.set(mobile ? 0 : -3.1, mobile ? 2.0 : 0.35, 0);
    const s = mobile ? 0.56 : 0.8; tilt.scale.setScalar(s);
  }
  size(); addEventListener('resize', size);

  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  let lastY = scrollY, vel = 0;
  addEventListener('scroll', () => { vel += (scrollY - lastY) * 0.00035; lastY = scrollY; }, { passive: true });

  let visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(cv);

  const t0 = performance.now();
  const ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) return;
    const t = (now - t0) / 1000;
    const intro = ease((t - 0.9) / 1.8);
    mats.forEach((m, i) => { const o = ease((t - 0.9 - i * 0.035) / 1.1); m.opacity = m.userData.back ? o * 0.06 : o; });
    lineMat.opacity = 0.35 * intro;
    tilt.position.z = (1 - intro) * -6;
    vel *= 0.92;
    ring.rotation.y += (reduce ? 0 : 0.0022) + vel + (1 - intro) * 0.02;
    ring.children.forEach(c => { c.position.y = Math.sin(t * 0.8 + c.userData.phase) * 0.06; });
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    cam.position.x = mx * 0.7; cam.position.y = -my * 0.45;
    cam.lookAt(tilt.position.x * 0.35, tilt.position.y * 0.5, 0);
    // fade + lift as the intro scrolls away
    const p = Math.min(1, scrollY / (Hh || 1));
    cv.style.opacity = 1 - p * 0.9;
    tilt.rotation.x = 0.12 + p * 0.5;
    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);
  H.classList.add('has3d');
}
