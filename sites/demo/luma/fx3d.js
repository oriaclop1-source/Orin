// store-kit 3D layer (three.js). Loaded as a module; the page works without it.
// 1) Hero: the photo becomes a living "fabric" plane (waves + pointer bulge)
//    with floating product cards orbiting in front (pointer / gyro parallax).
// 2) 360° ring of all products: drag to spin, click a panel to open it.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js';

const C = window.C || {};
const H = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const loader = new THREE.TextureLoader();
const mk = (canvas) => {
  try {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = THREE.SRGBColorSpace; return r;
  } catch (e) { return null; }
};
const ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

// shared pointer (+ phone tilt)
let px = 0, py = 0;
addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; }, { passive: true });
addEventListener('deviceorientation', e => {
  if (e.gamma == null) return; px = Math.max(-1, Math.min(1, e.gamma / 25)); py = Math.max(-1, Math.min(1, (e.beta - 45) / 25));
}, { passive: true });

function visibleWatch(el, cb) { new IntersectionObserver(es => cb(es[0].isIntersecting), { rootMargin: '120px' }).observe(el); }

// rounded-rect image material (cover fit) for floating cards / ring
function cardMat(url, aspect, radius, side) {
  const u = { map: { value: null }, uA: { value: aspect }, uImg: { value: 1 }, uR: { value: radius }, uO: { value: 0 } };
  const m = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, side: side || THREE.FrontSide,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D map;uniform float uA,uImg,uR,uO;varying vec2 vUv;
      void main(){vec2 uv=vUv;float s=uA/uImg;if(s<1.){uv.x=(uv.x-.5)*s+.5;}else{uv.y=(uv.y-.5)/s+.5;}
      vec2 p=(vUv-.5)*vec2(uA,1.);vec2 b=vec2(uA,1.)*.5-uR;float d=length(max(abs(p)-b,0.))-uR;
      float a=1.-smoothstep(0.,.004,d);vec4 c=texture2D(map,uv);gl_FragColor=vec4(c.rgb,a*uO);
      #include <colorspace_fragment>
      }`
  });
  loader.load(url, t => { t.colorSpace = THREE.SRGBColorSpace; u.map.value = t; u.uImg.value = t.image.width / t.image.height; });
  return m;
}

/* ---------- 1. HERO ---------- */
(function hero() {
  const cv = document.getElementById('hgl'); const card = document.querySelector('.hcard');
  if (!cv || !card || !C.hero) return;
  const R = mk(cv); if (!R) return;
  const host = C.split ? cv.parentElement : card;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 50); cam.position.z = 6;
  const geo = new THREE.PlaneGeometry(1, 1, 90, 60);
  const U = { map: { value: null }, uT: { value: 0 }, uM: { value: new THREE.Vector2() }, uA: { value: 1 }, uImg: { value: 1 }, uIn: { value: 0 } };
  const fabric = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: `uniform float uT,uIn;uniform vec2 uM;varying vec2 vUv;varying float vZ;
      void main(){vUv=uv;vec3 p=position;
        float w=sin(p.x*5.+uT*.9)*.018+sin(p.y*7.+uT*1.2+p.x*3.)*.014;
        float d=distance(uv,uM*.5+.5);float bulge=exp(-d*d*14.)*.10;
        p.z+=(w+bulge)*uIn + (1.-uIn)*-.6;vZ=w+bulge;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform sampler2D map;uniform float uA,uImg,uIn;varying vec2 vUv;varying float vZ;
      void main(){vec2 uv=vUv;float s=uA/uImg;if(s<1.){uv.x=(uv.x-.5)*s+.5;}else{uv.y=(uv.y-.5)/s+.5;}
        uv=(uv-.5)*(.96)+.5;vec4 c=texture2D(map,uv);c.rgb*=1.+vZ*2.2;gl_FragColor=vec4(c.rgb,uIn);
        #include <colorspace_fragment>
      }`, transparent: true
  }));
  scene.add(fabric);
  loader.load(C.hero, t => { t.colorSpace = THREE.SRGBColorSpace; U.map.value = t; U.uImg.value = t.image.width / t.image.height; ready = performance.now(); card.classList.add('gl-on'); });

  // floating product cards
  const floats = (C.floats || []).slice(0, 3).map((u, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1, 1, 1), cardMat(u, 0.8, 0.07));
    m.userData = { i, ph: i * 2.1 }; scene.add(m); return m;
  });

  let W = 1, Hh = 1, ready = 0, vis = true, mx = 0, my = 0;
  function size() {
    const r = host.getBoundingClientRect(); W = r.width; Hh = r.height;
    R.setSize(W, Hh, false); cam.aspect = W / Hh; cam.updateProjectionMatrix();
    const vh = 2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z, vw = vh * cam.aspect;
    fabric.scale.set(vw * 1.08, vh * 1.08, 1); U.uA.value = (vw * 1.08) / (vh * 1.08);
    const mob = innerWidth < 700, sc = C.split ? vh * (mob ? 0.2 : 0.22) : mob ? vh * 0.15 : vh * 0.24;
    // RTL: headline on the right, cards float on the left
    const spots = C.split ? [[-vw * .30, vh * .22], [vw * .28, -vh * .18], [-vw * .26, -vh * .26]] : mob ? [[-vw * .33, vh * .0], [-vw * .14, -vh * .12], [vw * .25, vh * .0]] : [[-vw * .31, vh * .14], [-vw * .17, -vh * .12], [-vw * .37, -vh * .02]];
    floats.forEach((f, i) => { f.scale.setScalar(sc * (i === 0 ? 1.15 : 0.9)); f.userData.x = spots[i][0]; f.userData.y = spots[i][1]; f.position.z = 0.6 + i * 0.35; });
    if (mob && floats[2] && !C.split) floats[2].visible = false;
  }
  size(); addEventListener('resize', size);
  visibleWatch(host, v => vis = v);
  (function frame(now) {
    requestAnimationFrame(frame); if (!vis || !ready) return;
    const t = (now - ready) / 1000, inn = ease(t / 1.4);
    mx += (px - mx) * .06; my += (py - my) * .06;
    U.uT.value = reduce ? 0 : t; U.uIn.value = inn; U.uM.value.set(mx, -my);
    fabric.rotation.y = mx * .05; fabric.rotation.x = my * .04;
    floats.forEach((f, i) => {
      const k = ease((t - .5 - i * .18) / 1.1), d = f.userData;
      f.material.uniforms.uO.value = k;
      f.position.x = d.x + mx * (.25 + i * .12); f.position.y = d.y - my * (.18 + i * .1) + Math.sin(t * .9 + d.ph) * .06 - (1 - k) * .8;
      f.rotation.y = -.35 + mx * .35 + Math.sin(t * .6 + d.ph) * .08; f.rotation.x = my * .25; f.rotation.z = Math.sin(t * .5 + d.ph) * .04;
    });
    R.render(scene, cam);
  })(0);
})();

/* ---------- 2. 360° RING ---------- */
(function ring() {
  const cv = document.getElementById('gl'), box = document.getElementById('ringBox');
  if (!cv || !box || !C.ring || !C.ring.length) return;
  const R = mk(cv); if (!R) { box.classList.add('no3d'); return; }
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 60); cam.position.set(0, .7, 12.5);
  const tilt = new THREE.Group(), rg = new THREE.Group(); tilt.add(rg); scene.add(tilt); tilt.rotation.set(.12, 0, -.04);
  const items = C.ring, N = items.length, Rad = Math.max(3.4, N * .42), gap = .06, th = Math.PI * 2 / N - gap;
  const pw = Rad * th, ph = pw * 1.25;
  items.forEach((it, i) => {
    const a = i * (th + gap) + th / 2;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(pw * .96, ph, 1, 1), cardMat(it.u, .96 * pw / ph, .05, THREE.DoubleSide));
    m.position.set(Math.sin(a) * Rad, 0, Math.cos(a) * Rad); m.rotation.y = a; m.userData = { id: it.id, ph: i * .7 };
    rg.add(m);
  });
  let W = 1, Hh = 1;
  function size() {
    const r = cv.getBoundingClientRect(); W = r.width; Hh = r.height; R.setSize(W, Hh, false);
    cam.aspect = W / Hh; cam.updateProjectionMatrix();
    const mob = W < 700; tilt.scale.setScalar(mob ? Math.min(1.05, Math.max(.6, W / Hh * 1.0)) : Math.min(1, W / Hh * .6));
    tilt.position.y = mob ? -.1 : -.5;
  }
  size(); addEventListener('resize', size);
  let drag = false, lx = 0, spin = 0, x0 = 0, y0 = 0, vel = 0, ly = scrollY, vis = false, seen = 0;
  box.addEventListener('pointerdown', e => { drag = true; lx = x0 = e.clientX; y0 = e.clientY; });
  addEventListener('pointerup', () => drag = false); addEventListener('pointercancel', () => drag = false);
  addEventListener('pointermove', e => { if (drag) { const dx = e.clientX - lx; lx = e.clientX; spin = dx * -.0045; rg.rotation.y += spin; } }, { passive: true });
  addEventListener('scroll', () => { vel += (scrollY - ly) * .0003; ly = scrollY; }, { passive: true });
  const ray = new THREE.Raycaster(), v = new THREE.Vector2();
  box.addEventListener('click', e => {
    if (Math.abs(e.clientX - x0) > 6 || Math.abs(e.clientY - y0) > 6) return;
    const r = cv.getBoundingClientRect(); v.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v, cam); const h = ray.intersectObjects(rg.children)[0];
    if (h && window.SK_OPEN) window.SK_OPEN(h.object.userData.id);
  });
  visibleWatch(cv, x => { vis = x; if (x && !seen) seen = performance.now(); });
  let mx = 0, my = 0;
  (function frame(now) {
    requestAnimationFrame(frame); if (!vis) return;
    const t = (now - seen) / 1000, inn = ease(t / 1.6);
    rg.children.forEach((c, i) => { c.material.uniforms.uO.value = ease((t - i * .05) / 1); c.position.y = Math.sin(t * .8 + c.userData.ph) * .06; });
    tilt.position.z = (1 - inn) * -5; vel *= .92;
    if (!drag) { spin *= .95; rg.rotation.y += spin + (reduce ? 0 : .0028) + vel + (1 - inn) * .03; }
    mx += (px - mx) * .05; my += (py - my) * .05; cam.position.x = mx * .8; cam.position.y = .7 - my * .5; cam.lookAt(0, -.2, 0);
    R.render(scene, cam);
  })(0);
  H.classList.add('has3d');
})();
