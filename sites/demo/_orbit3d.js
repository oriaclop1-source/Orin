
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const C = window.CFG, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
// loader
let shown = 0, target = 0; const ldN = $('#ld .n'), ldB = $('#ld .bar i');
(function tick() { target = Math.min(100, target + 2.6); shown += (target - shown) * .2; const v = Math.round(shown);
  ldN.textContent = String(v).padStart(3, '0'); ldB.style.width = v + '%';
  if (v >= 100) { setTimeout(() => $('#ld').classList.add('out'), 150); document.body.classList.add('ready'); } else requestAnimationFrame(tick); })();
// reveal + nav
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
$$('.rv').forEach(el => io.observe(el));
const secs = $$('#story .sc'), words = $$('#big span'), cv = $('#gl');
const glows = ['rgba(240,120,80,.30)', 'rgba(139,124,246,.28)', 'rgba(59,108,246,.26)', 'rgba(240,80,110,.26)'];
let prog = 0, cur = -1;
function onScroll() {
  const vh = innerHeight; prog = clamp(scrollY / vh, 0, secs.length - 1);
  const end = secs[secs.length - 1].getBoundingClientRect().bottom + scrollY;
  const out = clamp((scrollY + vh * .4 - end) / (vh * .4), 0, 1);
  cv.style.opacity = $('#big').style.opacity = 1 - out;
  $('#nav').classList.toggle('scr', scrollY > 30); $('#nav').classList.toggle('lt', out > .6);
  const s = Math.round(prog);
  if (s !== cur) { cur = s; secs.forEach((el, i) => el.classList.toggle('on', i === s)); words.forEach((w, i) => w.classList.toggle('hide', i !== s));
    document.body.style.setProperty('--glow', glows[s % 4]); }
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();
// builder
const B = $('.bld');
if (B) { const out = B.querySelector('.msg'), go = B.querySelector('.send');
  const upd = () => { const v = {}; B.querySelectorAll('.grp').forEach(g => v[g.dataset.k] = [...g.querySelectorAll('.chip.on')].map(c => c.textContent).join(', '));
    const t = B.dataset.tpl.replace(/\{(\w+)\}/g, (_, k) => v[k] || '…'); out.textContent = t; if (B.dataset.link) go.href = B.dataset.link + encodeURIComponent(t); };
  B.querySelectorAll('.grp').forEach(g => g.addEventListener('click', e => { const c = e.target.closest('.chip'); if (!c) return;
    g.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === c)); upd(); })); upd(); }

// three
let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { R = null; }
if (R) {
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .01, 50); cam.position.set(0, 0, 7);
  const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(2, 3, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffb48a, 1.4); rim.position.set(-3, 1, -2); scene.add(rim);
  const rig = new THREE.Group(), spin = new THREE.Group(); scene.add(rig); rig.add(spin);
  const P = (o) => new THREE.MeshPhysicalMaterial(Object.assign({ roughness: .3, metalness: 0, clearcoat: .6, clearcoatRoughness: .2 }, o));
  const M = (g, m, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); return k; };
  const B3 = {
    coat() { // glossy paint pebble with water beads — nano coating
      const g = new THREE.IcosahedronGeometry(1.15, 64), p = g.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 1 + .08 * Math.sin(v.x * 3.1) * Math.cos(v.y * 2.7) + .05 * Math.sin(v.z * 4.3); v.multiplyScalar(n); v.y *= .82; p.setXYZ(i, v.x, v.y, v.z); }
      g.computeVertexNormals(); const grp = new THREE.Group();
      grp.add(M(g, P({ color: C.col, metalness: .55, roughness: .18, clearcoat: 1, clearcoatRoughness: .02 })));
      const drop = P({ color: 0xffffff, transmission: 1, roughness: 0, thickness: .4, ior: 1.33, clearcoat: 1 });
      const ray = new THREE.Raycaster(); const tmp = new THREE.Mesh(g); tmp.updateMatrixWorld();
      for (let i = 0; i < 46; i++) { const d = new THREE.Vector3().randomDirection(); if (d.y < -.2) continue; ray.set(d.clone().multiplyScalar(3), d.clone().negate()); const h = ray.intersectObject(tmp)[0]; if (!h) continue;
        const r = .03 + Math.random() * .07, b = M(new THREE.SphereGeometry(r, 24, 16), drop); b.position.copy(h.point).addScaledVector(d, r * .45); b.scale.set(1, .6, 1); b.lookAt(h.point.clone().add(d)); grp.add(b); }
      return grp; },
    paw() { const m = P({ color: C.col, roughness: .45, clearcoat: .4 }), g = new THREE.Group();
      const pad = M(new THREE.SphereGeometry(.72, 64, 48), m, 0, -.35, 0); pad.scale.set(1.15, .9, .55); g.add(pad);
      [[-.78, .38, .2], [-.3, .78, .1], [.3, .78, .1], [.78, .38, .2]].forEach(([x, y, r]) => { const t = M(new THREE.SphereGeometry(.3, 48, 32), m, x, y, 0); t.scale.set(.9, 1.15, .6); t.rotation.z = -x * .5; g.add(t); });
      return g; },
    tooth() { const m = P({ color: 0xf7f3ea, roughness: .2, clearcoat: 1, clearcoatRoughness: .05, sheen: .5 }), g = new THREE.Group();
      const pts = [new THREE.Vector2(0, .62)];
      for (let i = 1; i <= 40; i++) { const t = i / 40; const y = .62 - t * 1.25; const r = t < .25 ? .66 * Math.sin(t / .25 * Math.PI / 2) : .66 - .2 * Math.pow((t - .25) / .75, 1.6); pts.push(new THREE.Vector2(r, y + (t < .25 ? .06 * Math.cos(t / .25 * Math.PI) : 0))); }
      pts.push(new THREE.Vector2(0, -.63)); pts.reverse();
      const crown = M(new THREE.LatheGeometry(pts, 128), m); crown.scale.set(1.1, 1, .9);
      const p = crown.geometry.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (v.y > .4) { const a = Math.atan2(v.z, v.x); v.y -= .07 * (1 - Math.cos(a * 2)) * (v.y - .4) / .22; } p.setXYZ(i, v.x, v.y, v.z); }
      crown.geometry.computeVertexNormals(); g.add(crown);
      [[-.26, .14], [.26, -.14]].forEach(([x, rz]) => { const r = M(new THREE.CapsuleGeometry(.19, 1.0, 12, 32), m, x, -.92, 0); r.scale.set(1, 1, .85); r.rotation.z = rz; const tip = r.geometry.attributes.position; for (let i = 0; i < tip.count; i++) { const yy = tip.getY(i), k = 1 - Math.max(0, -yy) * .55; tip.setX(i, tip.getX(i) * k); tip.setZ(i, tip.getZ(i) * k); } r.geometry.computeVertexNormals(); g.add(r); });
      return g; },
    implant() { // dental implant: titanium fixture + abutment + ceramic crown, explodes on scroll
      const ti = P({ color: 0xb9bec4, metalness: 1, roughness: .26, clearcoat: .3 }), tiD = P({ color: 0x8e949b, metalness: 1, roughness: .35 });
      const g = new THREE.Group(), fix = new THREE.Group(), abt = new THREE.Group(), cr = new THREE.Group();
      // fixture core (tapered) + helical thread
      const core = M(new THREE.CylinderGeometry(.27, .17, 1.5, 64), ti, 0, -.75, 0); fix.add(core);
      fix.add(M(new THREE.SphereGeometry(.17, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), ti, 0, -1.5, 0));
      class Helix extends THREE.Curve { getPoint(t, o = new THREE.Vector3()) { const a = t * Math.PI * 2 * 9, y = -.08 - t * 1.36, r = .3 - t * .1; return o.set(Math.cos(a) * r, y, Math.sin(a) * r); } }
      fix.add(M(new THREE.TubeGeometry(new Helix(), 720, .045, 10, false), ti));
      fix.add(M(new THREE.CylinderGeometry(.31, .3, .1, 64), tiD, 0, -.03, 0));
      // abutment: hex collar + tapered post
      abt.add(M(new THREE.CylinderGeometry(.3, .3, .12, 6), tiD, 0, .08, 0));
      abt.add(M(new THREE.CylinderGeometry(.34, .3, .14, 64), ti, 0, .21, 0));
      abt.add(M(new THREE.CylinderGeometry(.19, .27, .5, 64), ti, 0, .53, 0));
      // crown: deformed sphere — rounded molar, 4 cusps, central fissure, tapered neck onto the abutment
      const cg = new THREE.SphereGeometry(1, 160, 120), cp = cg.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i < cp.count; i++) { v.fromBufferAttribute(cp, i); const a = Math.atan2(v.z, v.x), rr = Math.hypot(v.x, v.z);
        let x = v.x * .56, z = v.z * .5, y = v.y * .36;
        if (v.y < 0) { const k = 1 - .42 * Math.pow(-v.y, 1.4); x *= k; z *= k; y *= 1.15; }
        else { y += .07 * Math.pow(rr, 1.5) * Math.cos(4 * a + .3) * Math.pow(v.y, .6); y -= .085 * Math.pow(1 - rr, 2) * v.y; }
        cp.setXYZ(i, x, y, z); }
      cg.computeVertexNormals();
      const crown = M(cg, P({ color: 0xf6f2ea, roughness: .17, clearcoat: 1, clearcoatRoughness: .05, sheen: .6, sheenColor: 0xffffff }), 0, 1.08, 0); cr.add(crown);
      g.add(fix, abt, cr);
      const base = [fix.position.y, abt.position.y, cr.position.y];
      g.userData.labels = [['IMPLANT · שתל', fix, new THREE.Vector3(0, -.75, 0)], ['ABUTMENT · מחבר', abt, new THREE.Vector3(0, .4, 0)], ['CROWN · כתר', cr, new THREE.Vector3(0, 1.08, 0)]];
      const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
      g.userData.tick = sp => { const ex = ss(.15, .95, sp) * (1 - ss(1.55, 2.35, sp)); const am = innerWidth < 900 ? .62 : 1; fix.position.y = base[0] - ex * .55 * am; cr.position.y = base[2] + ex * .6 * am; return ex; };
      return g; },
    lens() { const g = new THREE.Group(), blk = P({ color: 0x161514, metalness: .7, roughness: .35, clearcoat: .3 }), rub = P({ color: 0x0b0b0b, roughness: .9, clearcoat: 0 });
      const seg = [[.78, .7, .35], [.82, .82, .5], [.8, .8, .32], [.72, .78, .5], [.66, .7, .25]]; let y = -.95;
      seg.forEach(([r1, r2, h], i) => { const m = M(new THREE.CylinderGeometry(r2, r1, h, 96, 1, false), i % 2 ? rub : blk, 0, y + h / 2, 0); y += h; g.add(m);
        if (i % 2) for (let k = 0; k < 48; k++) { const rib = M(new THREE.BoxGeometry(.04, h * .9, .05), blk); const a = k / 48 * Math.PI * 2; rib.position.set(Math.cos(a) * (r1 + .02), y - h / 2, Math.sin(a) * (r1 + .02)); rib.rotation.y = -a; g.add(rib); } });
      g.add(M(new THREE.TorusGeometry(.8, .025, 16, 96), P({ color: C.col, metalness: .2, roughness: .3 }), 0, -.3, 0)).children.at(-1).rotation.x = Math.PI / 2;
      const glass = M(new THREE.CylinderGeometry(.6, .6, .06, 96), P({ color: 0x8fb4ff, transmission: .9, roughness: 0, thickness: .5, ior: 1.6, iridescence: 1, iridescenceIOR: 1.8 }), 0, y + .01, 0); g.add(glass);
      g.rotation.x = Math.PI / 2; const o = new THREE.Group(); o.add(g); return o; },
    pergola() { const g = new THREE.Group(), wood = P({ color: C.col, roughness: .55, clearcoat: .2 }), dark = P({ color: 0x2a2622, roughness: .6 });
      [[-1.2, -.8], [1.2, -.8], [-1.2, .8], [1.2, .8]].forEach(([x, z]) => g.add(M(new THREE.BoxGeometry(.14, 1.9, .14), wood, x, -.05, z)));
      [-.8, .8].forEach(z => g.add(M(new THREE.BoxGeometry(2.8, .16, .12), wood, 0, .95, z)));
      for (let i = 0; i < 13; i++) g.add(M(new THREE.BoxGeometry(.07, .1, 2.1), wood, -1.3 + i * .216, 1.08, 0));
      const deck = new THREE.Group(); for (let i = 0; i < 12; i++) deck.add(M(new THREE.BoxGeometry(2.9, .05, .16), i % 2 ? wood : dark, 0, -1.0, -.95 + i * .172)); g.add(deck);
      return g; }
  };
  const obj = B3[C.obj](); const box = new THREE.Box3().setFromObject(obj), c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
  obj.position.sub(c); spin.add(obj); spin.scale.setScalar(2.4 / Math.max(sz.x, sz.y, sz.z));
  const LB = (obj.userData.labels || []).map(([t, o, off]) => { const d = document.createElement('div'); d.className = 'hs'; const [en, he] = t.split(' · '); d.innerHTML = '<i></i><b><span class=en>' + en + ' · </span>' + he + '</b>'; document.body.appendChild(d); return { d, o, off }; });
  const pv = new THREE.Vector3();
  const KD = [[.25, -.5, .05, -1.25, -.05, 1], [.1, .9, .05, 1.2, 0, .92], [.15, 2.6, -.05, -1.2, 0, .92], [.35, 4.2, .05, 1.2, .05, .95]];
  const KM = [[.25, -.5, .05, 0, -.3, .52], [.1, .9, .05, 0, .8, .5], [.15, 2.6, -.05, 0, .8, .5], [.35, 4.2, .05, 0, .8, .55]];
  let mx = 0, my = 0, tx = 0, ty = 0, drag = null, extra = 0, vel = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; if (drag !== null) { vel = (e.clientX - drag) * .01; extra += vel; drag = e.clientX; } }, { passive: true });
  addEventListener('pointerdown', e => { if (cur === 0 && !e.target.closest('a,button')) drag = e.clientX; });
  addEventListener('pointerup', () => drag = null);
  const size = () => { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
  addEventListener('resize', size); size();
  const clock = new THREE.Clock(); let sp = 0;
  (function loop() { const t = clock.getElapsedTime(); sp += (prog - sp) * .08; const K = innerWidth < 900 ? KM : KD;
    const i = Math.min(Math.floor(sp), K.length - 2), f = sp - i, e = f * f * (3 - 2 * f), a = K[i], b = K[i + 1], k = a.map((v, j) => lerp(v, b[j], e));
    mx += (tx - mx) * .05; my += (ty - my) * .05; if (drag === null) { vel *= .94; extra += vel; }
    spin.rotation.set(k[0] + my * .25, k[1] + t * .15 + mx * .4 + extra, k[2]);
    rig.position.set(k[3], k[4] + Math.sin(t * 1.2) * .05, 0); rig.scale.setScalar(k[5] * (document.body.classList.contains('ready') ? 1 : .6));
    const ex = obj.userData.tick ? obj.userData.tick(sp) : 0;
    if (LB.length) { scene.updateMatrixWorld(); const op = clamp(ex * 1.4 - .3, 0, 1) * parseFloat(cv.style.opacity || 1);
      LB.forEach(L => { pv.copy(L.off); L.o.localToWorld(pv); pv.project(cam); const cx = (pv.x * .5 + .5) * innerWidth, off = Math.min(120, innerWidth * .17), w = L.d.offsetWidth, flip = cx + off + w > innerWidth - 10; L.d.classList.toggle('fl', flip); L.d.style.transform = `translate(${flip ? cx - off - w : cx + off}px,${(-pv.y * .5 + .5) * innerHeight}px) translateY(-50%)`; L.d.style.opacity = op; }); }
    R.render(scene, cam); requestAnimationFrame(loop); })();
}
