import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const cv = document.getElementById('gl');
const story = document.querySelector('.story');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let R;
try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { R = null; }
if (!R) { story.classList.add('no3d'); }
else {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  R.outputColorSpace = THREE.SRGBColorSpace;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 100);
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(4, 6, 5); scene.add(key);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xdfe3e8, .7));

  // Apple-style studio floor: soft contact shadow on a light grey sweep
  const mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 6), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false,
    map: mk(128, 256, g => { const gr = g.createRadialGradient(64, 128, 8, 64, 128, 124); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 256); }) }));
  sh.rotation.x = -Math.PI / 2; sh.position.set(0, .003, .24); scene.add(sh);

  // the road under the car: lane dashes in the 3 brand colors (stop · ready · go)
  const road = new THREE.Group(); scene.add(road);
  const cols = [0xff5a4f, 0xffad1f, 0x16b873], dashMat = cols.map(c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0 }));
  const dashes = [];
  for (let i = 0; i < 14; i++) for (const x of [-1.55, 1.55]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.09, .7), dashMat[0]); m.rotation.x = -Math.PI / 2; m.position.set(x, .004, -10 + i * 1.6); road.add(m); dashes.push(m);
  }

  const paint = new THREE.MeshPhysicalMaterial({ color: 0xff5a4f, metalness: .35, roughness: .28, clearcoat: 1, clearcoatRoughness: .04 });
  const trim = new THREE.MeshPhysicalMaterial({ color: 0x1d1d1f, metalness: .4, roughness: .4, clearcoat: 1 });
  const rimM = new THREE.MeshPhysicalMaterial({ color: 0xd9dce0, metalness: .9, roughness: .25 });
  const C = cols.map(c => new THREE.Color(c));
  const wheels = []; let model = null;
  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load('car.glb', g => {
    model = g.scene; scene.add(model);
    model.traverse(o => {
      if (!o.isMesh) return; o.frustumCulled = false; const n = o.material.name || '';
      if (/^Paint 1/.test(n)) o.material = paint; else if (/^Paint 2/.test(n)) o.material = trim;
      else if (n === 'Rim1') o.material = rimM;
      else if (n === 'Glass') o.material = new THREE.MeshPhysicalMaterial({ color: 0x0b0d12, roughness: .05, transparent: true, opacity: .5, clearcoat: 1 });
    });
    for (const n of ['WheelFrontL', 'WheelFrontR', 'WheelRearL', 'WheelRearR']) { const w = model.getObjectByName(n); if (w) wheels.push({ w, ax: new THREE.Vector3(1, 0, 0).applyQuaternion(w.quaternion.clone().invert()).normalize(), q: w.quaternion.clone() }); }
  }, undefined, () => story.classList.add('no3d'));

  // camera keyframes per chapter: [azimuth, elevation, distance, shiftX]
  const KD = [[2.35, .28, 10.5, .16], [1.57, .06, 10.2, .17], [.62, .22, 9.4, .16], [.15, .14, 9.6, .15], [.85, .35, 11, .12]];
  const KM = [[2.35, .32, 14, 0], [1.57, .1, 13, 0], [.62, .26, 12, 0], [.15, .18, 12, 0], [.85, .4, 13.5, 0]];
  const tgt = new THREE.Vector3(0, .5, .24), cur = KD[0].slice(), col = new THREE.Color(C[0]);
  let W = 1, H = 1, roll = 0, lastSp = 0;
  const size = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; R.setSize(W, H, false); cam.aspect = W / H; cam.fov = cam.aspect < .8 ? 40 : 30; cam.updateProjectionMatrix(); };
  addEventListener('resize', size); size();
  let vis = true; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(story);
  const clock = new THREE.Clock();
  (function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), .05);
    if (!vis) return;
    const sp = window.__sp || 0, P = sp * (KD.length - 1), i = Math.floor(P), f = ease(P - i), mob = innerWidth < 900, K = mob ? KM : KD;
    const a = K[i], b = K[Math.min(i + 1, K.length - 1)], k = RM ? 1 : 1 - Math.pow(.001, dt);
    for (let j = 0; j < 4; j++) cur[j] = lerp(cur[j], lerp(a[j], b[j], f), k);
    // paint goes red -> amber -> green with the story
    const cp = clamp((sp - .25) / .6, 0, 1) * 2, ci = Math.min(1, Math.floor(cp));
    col.copy(C[ci]).lerp(C[Math.min(2, ci + 1)], ease(cp - ci)); paint.color.lerp(col, k);
    const lvl = sp < .4 ? 0 : sp < .62 ? 1 : 2;
    dashMat.forEach((m, j) => m.opacity = lerp(m.opacity, j === lvl ? .95 : 0, k));
    dashes.forEach(d => d.material = dashMat[lvl]);
    // road flows + wheels roll with scroll speed
    const v = (sp - lastSp) * 60; lastSp = sp; roll += RM || window.__still ? 0 : v * 1.4 + dt * .6;
    road.position.z = ((roll * .35) % 1.6 + 1.6) % 1.6;
    wheels.forEach(({ w, ax, q }) => w.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(ax, roll)));
    const az = cur[0], el = cur[1], ds = cur[2];
    cam.position.set(tgt.x + Math.sin(az) * Math.cos(el) * ds, tgt.y + Math.sin(el) * ds, tgt.z + Math.cos(az) * Math.cos(el) * ds);
    cam.lookAt(tgt);
    cam.setViewOffset(W, H, cur[3] * W * (cam.aspect > 1 ? 1 : 0), mob ? H * .2 : 0, W, H);
    R.render(scene, cam);
  })();
}
