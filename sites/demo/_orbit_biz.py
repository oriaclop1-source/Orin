# ORBIT-style outreach demos (Ori praised ORBIT: "האתר מדהים תשתמש בכל הדברים האלה תמיד").
# Dark stage, loader counter, giant word behind a real-time 3D object that turns with scroll,
# floating pill nav, mono "+" labels, coloured checks, cream dot-grid light section, bento, pill buttons.
# Each niche gets its own procedural three.js object. Facts only from the lead batch (d.co.il / the business's Facebook).
import os, html, json
from urllib.parse import quote

HERE = os.path.dirname(os.path.abspath(__file__))
PX = '/tmp/claude-0/s/350300519716/scratchpad/px'
E = html.escape

CSS = r"""
:root{--ink:#0e0d0c;--paper:#f3ece0;--mu:#8d857a;--c1:#8b7cf6;--c2:#f0506e;--c3:#3b6cf6;--grn:#3ecf8e;--e:cubic-bezier(.2,.7,.2,1);--g:clamp(18px,3.2vw,48px);
--sans:'Heebo',system-ui,sans-serif;--mono:'JetBrains Mono',monospace;--serif:'Instrument Serif',serif;--big:'Anton',sans-serif}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{font:400 17px/1.6 var(--sans);background:var(--ink);color:var(--paper);overflow-x:hidden;-webkit-font-smoothing:antialiased}
body:before{content:"";position:fixed;inset:0;z-index:0;pointer-events:none;background:radial-gradient(60% 50% at 50% 55%,var(--glow,rgba(240,120,80,.28)),transparent 70%);transition:background 1s}
img{display:block;max-width:100%}a{color:inherit;text-decoration:none}button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
.w{max-width:1320px;margin-inline:auto;padding-inline:var(--g)}
.lab{font:500 12px/1.3 var(--mono);letter-spacing:.12em;text-transform:uppercase;color:var(--mu);display:inline-flex;gap:10px;align-items:center}
.lab:before{content:"+";color:var(--grn);font-weight:700}
em.s{font:italic 400 1.06em/1 var(--serif);color:var(--acc)}
.btn{display:inline-flex;align-items:center;gap:10px;min-height:52px;padding:0 24px;border-radius:999px;font-weight:700;font-size:16px;background:var(--paper);color:var(--ink);transition:transform .3s var(--e)}
.btn:hover{transform:translateY(-2px)}.btn.ghost{background:transparent;color:var(--paper);box-shadow:inset 0 0 0 1.5px rgba(243,236,224,.45)}.btn.dark{background:var(--ink);color:var(--paper)}
.btn .ar{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--acc);color:#fff;font-size:14px}
.demo{position:relative;z-index:60;background:#000;color:#cfc6b8;text-align:center;font:500 11px/1.4 var(--mono);letter-spacing:.06em;padding:8px 12px}
#ld{position:fixed;inset:0;z-index:100;background:var(--ink);display:flex;flex-direction:column;justify-content:space-between;padding:var(--g);transition:transform 1s cubic-bezier(.8,0,.2,1)}
#ld.out{transform:translateY(-100%)}#ld .top{display:flex;justify-content:space-between;direction:ltr}
#ld .n{font:400 clamp(90px,22vw,300px)/.8 var(--big);align-self:flex-start;direction:ltr;font-variant-numeric:tabular-nums}
#ld .bar{height:2px;background:rgba(243,236,224,.12);position:relative}#ld .bar i{position:absolute;inset:0 0 0 auto;width:0;background:var(--paper);transition:width .2s}
#nav{position:fixed;z-index:50;top:46px;left:50%;transform:translateX(-50%);width:min(1240px,calc(100% - 24px));display:flex;align-items:center;gap:20px;padding:8px 8px 8px 8px;padding-inline-start:22px;border-radius:999px;background:rgba(20,19,17,.55);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:inset 0 0 0 1px rgba(243,236,224,.1);transition:background .4s,color .4s,top .4s}
#nav.scr{top:12px}#nav.lt{background:rgba(255,255,255,.85);color:var(--ink)}
#nav .lg{font-weight:800;font-size:19px;letter-spacing:-.02em;white-space:nowrap}#nav .lg small{display:block;font:500 10px/1 var(--mono);letter-spacing:.14em;opacity:.6;margin-top:3px;direction:ltr;text-align:start}
#nav nav{display:flex;gap:22px;margin-inline-start:auto;font-size:15px;opacity:.85}
#nav .btn{min-height:44px;padding:0 18px;font-size:15px}
#gl{position:fixed;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;transition:opacity .4s}
#big{position:fixed;inset:0;z-index:1;display:grid;place-items:center;pointer-events:none;transition:opacity .4s;direction:ltr}
#big span{grid-area:1/1;font:400 clamp(110px,24vw,380px)/.8 var(--big);letter-spacing:-.01em;color:rgba(243,236,224,.07);-webkit-text-stroke:1px rgba(243,236,224,.16);transition:opacity .7s var(--e),transform .9s var(--e);white-space:nowrap}
#big span.hide{opacity:0;transform:translateY(40px) scale(.96)}
#story{position:relative;z-index:3}
.sc{min-height:100vh;display:flex;align-items:center;padding:130px var(--g) 80px}
.sc .tx{max-width:470px;opacity:.15;transform:translateY(30px);transition:opacity .8s var(--e),transform .8s var(--e)}
.sc.on .tx{opacity:1;transform:none}
.sc.l{justify-content:flex-end}
.sc h2{font-weight:800;font-size:clamp(34px,4.4vw,62px);line-height:1.02;letter-spacing:-.035em;margin:14px 0}
.sc p{color:#cfc6b8;font-size:18px}
.sc ul{list-style:none;margin-top:18px;display:grid;gap:8px}.sc li{display:flex;gap:10px;align-items:center;font-size:16px}
.ck{display:inline-grid;place-items:center;width:18px;height:18px;border-radius:5px;color:#fff;font-size:11px;flex:none}.k1{background:var(--c1)}.k2{background:var(--c2)}.k3{background:var(--c3)}
.hero{flex-direction:column;justify-content:space-between;align-items:stretch;padding-top:150px}
.hero .tx{max-width:none;opacity:1;transform:none}
.hero h1{text-shadow:0 4px 30px rgba(0,0,0,.5);font-weight:900;font-size:clamp(46px,8vw,124px);line-height:.95;letter-spacing:-.045em;max-width:11ch;margin-top:14px}
.hero .sub{display:flex;justify-content:space-between;align-items:end;gap:24px;flex-wrap:wrap}
.hero .sub p{max-width:400px;color:#cfc6b8;font-size:18px}
.hero .cta{display:flex;gap:10px;flex-wrap:wrap}
.fbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 20px;background:#1d1a17;border-radius:999px;padding:13px 24px;font:500 13px/1.3 var(--mono);margin-top:26px;align-self:flex-start;box-shadow:inset 0 0 0 1px rgba(243,236,224,.08)}
.fbar .pl{color:#7be08a;font-size:18px;font-weight:700}.fbar span{display:inline-flex;gap:9px;align-items:center}
.hint{font:500 11px var(--mono);letter-spacing:.12em;color:var(--mu);margin-top:16px}
/* light part */
.light{position:relative;z-index:4;background:var(--paper);color:#1d1a17;border-radius:36px 36px 0 0;padding:100px 0 40px;
background-image:radial-gradient(rgba(29,26,23,.13) 1px,transparent 1.2px);background-size:24px 24px}
.light .lab{color:#6b6359}
.h2{font-weight:800;font-size:clamp(32px,4.4vw,60px);line-height:1.04;letter-spacing:-.035em;margin-top:10px;max-width:16ch}
.sh{display:flex;justify-content:space-between;align-items:end;gap:20px;flex-wrap:wrap;margin-bottom:28px}.sh p{color:#4a443d;max-width:46ch}
.blk{margin-top:110px}.blk:first-child{margin-top:0}
.bento{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:240px;gap:14px}
.tile{position:relative;border-radius:26px;overflow:hidden;background:#d9cfbf;color:#fff}
.tile img{width:100%;height:100%;object-fit:cover;transition:transform .9s var(--e)}.tile:hover img{transform:scale(1.05)}
.tile:after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.62),transparent 55%)}
.tile .tt{position:absolute;inset:auto 20px 18px 20px;z-index:2}.tile b{display:block;font-size:clamp(20px,2vw,28px);font-weight:800;letter-spacing:-.02em;line-height:1.1}
.tile small{font:500 11px var(--mono);letter-spacing:.12em;opacity:.85}
.w2{grid-column:span 2}.t2{grid-row:span 2}
.note{font:500 11px var(--mono);color:#6b6359;margin-top:12px}
.bld{background:var(--ink);color:var(--paper);border-radius:34px;padding:44px;display:grid;grid-template-columns:1fr 1fr;gap:40px}
.bld .h2{color:#fff}.bld p{color:#cfc6b8;margin-top:14px}
.grp{margin-bottom:22px}.grp .lab{margin-bottom:10px;display:flex}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{border:1px solid #3a352f;border-radius:999px;padding:10px 18px;font-size:15px;min-height:44px;color:var(--paper)}
.chip.on{background:var(--acc);border-color:var(--acc);color:#fff}
.msg{background:#1d1a17;border-radius:22px;padding:22px;font-size:16px;min-height:120px;margin:18px 0;white-space:pre-line}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.step{background:#fff;border-radius:26px;padding:28px;min-height:210px;display:flex;flex-direction:column}
.step .n{font:500 12px var(--mono);color:var(--acc);letter-spacing:.14em}.step b{font-size:24px;letter-spacing:-.02em;margin:auto 0 8px;line-height:1.15}.step p{color:#4a443d;font-size:16px}
.quote{background:#fff;border-radius:34px;padding:50px;display:grid;grid-template-columns:auto 1fr;gap:30px}
.quote .qm{font:400 130px/.7 var(--serif);color:var(--acc)}.quote blockquote{font-size:clamp(21px,2.2vw,28px);line-height:1.4;font-weight:500;letter-spacing:-.01em}
.quote cite{display:block;margin-top:16px;font:500 12px var(--mono);color:#6b6359;font-style:normal}
.quotes{display:grid;gap:14px}
.cta2{background:var(--acc);color:#fff;border-radius:34px;padding:60px 46px;display:flex;justify-content:space-between;align-items:end;gap:30px;flex-wrap:wrap}
.cta2 .lab{color:rgba(255,255,255,.8)}.cta2 .lab:before{color:#fff}.cta2 .h2{color:#fff}
.cta2 .tel{font:400 clamp(44px,6vw,84px)/1 var(--big);direction:ltr;display:block}
footer{position:relative;z-index:4;background:var(--ink);color:#c9bfb1;padding:60px 0 26px;overflow:hidden}
.fg{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:30px}footer b{color:#fff;display:block;margin-bottom:10px}footer p{font-size:15px;line-height:1.9}
.giant{font:400 clamp(80px,17vw,260px)/.85 var(--big);color:#22201d;margin-top:50px;white-space:nowrap;direction:ltr}
.cred{border-top:1px solid #2f2a25;margin-top:20px;padding-top:18px;font:500 12px/1.6 var(--mono);color:#8a8074}
.rv{opacity:0;transform:translateY(26px);transition:opacity .9s var(--e),transform .9s var(--e)}.rv.in{opacity:1;transform:none}
.mbar{display:none}
.hs{position:fixed;z-index:3;left:0;top:0;pointer-events:none;font:500 11px/1 var(--mono);letter-spacing:.14em;color:var(--paper);display:flex;align-items:center;gap:10px;direction:ltr;opacity:0;transition:opacity .3s;white-space:nowrap}
.hs.fl{flex-direction:row-reverse}.hs i{width:9px;height:9px;border-radius:50%;background:var(--acc);box-shadow:0 0 0 5px rgba(255,255,255,.12)}.hs b{background:rgba(20,19,17,.7);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);padding:7px 11px;border-radius:999px;font-weight:500;box-shadow:inset 0 0 0 1px rgba(243,236,224,.15)}
@media(max-width:900px){
 #nav nav{display:none}#nav{gap:10px;padding-inline-start:16px}#nav .lg{font-size:16px;min-width:0}#nav .btn .ar{display:none}
 .sc{align-items:flex-end;padding:110px 20px 60px}.sc.l{justify-content:flex-start}
 .sc .tx{background:rgba(14,13,12,.72);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);padding:22px;border-radius:24px}
 .hero .tx{background:none;backdrop-filter:none;padding:0}
 .hs .en{display:none}
 .hero .sub p{text-shadow:0 2px 16px #000,0 0 4px #000}
 .hero{padding-top:130px}.hero h1{font-size:clamp(44px,13vw,70px)}
 .fbar{border-radius:22px}
 .bento{grid-template-columns:1fr 1fr;grid-auto-rows:180px}.t2{grid-row:span 1}
 .bld,.fg,.steps{grid-template-columns:1fr}.bld,.cta2{padding:30px 22px}
 .quote{grid-template-columns:1fr;padding:28px;gap:4px}.quote .qm{font-size:80px}
 .blk{margin-top:80px}
 .mbar{display:flex;gap:8px;position:fixed;bottom:12px;left:12px;right:12px;z-index:60;background:#fff;border-radius:999px;padding:7px;box-shadow:0 10px 40px rgba(0,0,0,.3)}
 .mbar a{flex:1;justify-content:center;min-height:48px}.mbar .btn{background:var(--ink);color:#fff}.mbar .btn.ghost{background:#fff;color:var(--ink);box-shadow:inset 0 0 0 1.5px #ddd}
 footer{padding-bottom:96px}
}
@media(prefers-reduced-motion:reduce){*{transition:none!important}.rv{opacity:1;transform:none}}
"""

# --- 3D: one procedural object per niche ---------------------------------------
JS3D = r"""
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
"""


def tile(img, b, s, cls=''):
    return f'<div class="tile rv {cls}"><img src="img/{img}.jpg" alt="{E(b)} (להמחשה)" loading="lazy"><span class="tt"><small>{s}</small><b>{b}</b></span></div>'


def page(c):
    k = ['k1', 'k2', 'k3']
    nav = ''.join(f'<a href="#{a}">{b}</a>' for a, b in c['nav'])
    words = ''.join(f'<span{" class=hide" if i else ""}>{w}</span>' for i, w in enumerate(c['words']))
    facts = ''.join(f'<span>{t} <i class="ck {k[i % 3]}">✓</i></span>' for i, t in enumerate(c['facts']))
    scenes = ''
    for i, (lab, h, p, li) in enumerate(c['scenes']):
        lis = ''.join(f'<li><i class="ck {k[j % 3]}">✓</i>{x}</li>' for j, x in enumerate(li))
        scenes += f'<section class="sc{" l" if i % 2 == 0 else ""}"><div class="tx"><div class="lab">{lab}</div><h2>{h}</h2><p>{p}</p><ul>{lis}</ul></div></section>'
    contact = c['contact']  # dict: tel, disp, wa (optional), mail (optional)
    send_href = '#'
    if contact.get('wa'):
        link = f'https://wa.me/{contact["wa"]}?text='; send = 'לשלוח בוואטסאפ'
    elif contact.get('mail'):
        link = f'mailto:{contact["mail"]}?body='; send = 'לשלוח במייל'
    else:
        link = ''; send = 'להתקשר למרפאה'; send_href = f'tel:{contact["tel"]}'
    groups = ''.join(f'<div class="grp" data-k="{gk}"><div class="lab">{gn}</div><div class="chips">' + ''.join(f'<button class="chip{" on" if j == 0 else ""}">{o}</button>' for j, o in enumerate(opts)) + '</div></div>' for gk, gn, opts in c['groups'])
    quotes = ''.join(f'<div class="quote rv"><div class="qm">״</div><div><blockquote>{q}</blockquote><cite>— {ct}</cite></div></div>' for q, ct in c['quotes'])
    steps = ''.join(f'<div class="step rv"><span class="n">0{i+1} / {a}</span><b>{b}</b><p>{p}</p></div>' for i, (a, b, p) in enumerate(c['steps']))
    hi = quote(c['hi'])
    wa2 = f'<a class="btn" href="https://wa.me/{contact["wa"]}?text={hi}">וואטסאפ <span class="ar">↗</span></a>' if contact.get('wa') else (f'<a class="btn" href="mailto:{contact["mail"]}">מייל <span class="ar">↗</span></a>' if contact.get('mail') else '')
    mb2 = f'<a class="btn" href="https://wa.me/{contact["wa"]}?text={hi}">וואטסאפ</a>' if contact.get('wa') else (f'<a class="btn" href="mailto:{contact["mail"]}">מייל</a>' if contact.get('mail') else '')
    cfg = json.dumps({'obj': c['obj'], 'col': c['col']})
    return f'''<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>{E(c["title"])}</title><meta name="description" content="{E(c["desc"])}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Heebo:wght@400;500;700;800;900&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
<script type="importmap">{{"imports":{{"three":"https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/"}}}}</script>
<style>:root{{--acc:{c["acc"]}}}{CSS}</style></head><body>
<div class="demo">הצעה לעיצוב מחדש · זה עדיין לא האתר הרשמי</div>
<div id="ld"><div class="top"><span class="lab">{c["giant"]}</span><span class="lab">Loading</span></div><div class="n">000</div><div class="bar"><i></i></div></div>
<header id="nav"><a class="lg" href="#top">{c["logo"]}<small>{c["logo_sub"]}</small></a><nav>{nav}</nav><a class="btn" href="#go">{c["cta"]} <span class="ar">↗</span></a></header>
<div id="big">{words}</div><canvas id="gl" aria-hidden="true"></canvas>
<main id="story">
<section class="sc hero" id="top"><div class="tx"><div class="lab">{c["eyebrow"]}</div><h1>{c["h1"]}</h1></div>
<div><div class="sub"><p>{c["sub"]}</p><div class="cta"><a class="btn" href="#go">{c["cta"]} <span class="ar">↗</span></a><a class="btn ghost" href="tel:{contact["tel"]}">{contact["disp"]}</a></div></div>
<div class="fbar"><span class="pl">+</span>{facts}</div><div class="hint">גוללים · גוררים לסובב</div></div></section>
{scenes}
</main>
<div class="light"><div class="w">
<section class="blk" id="work"><div class="sh"><div><div class="lab">{c["bento_lab"]}</div><h2 class="h2">{c["bento_h"]}</h2></div><p>{c["bento_p"]}</p></div>
<div class="bento">{"".join(tile(*t) for t in c["tiles"])}</div><p class="note">התמונות להמחשה · כאן ייכנסו התמונות שלכם</p></section>
<section class="blk" id="go"><div class="bld rv" data-link="{link}" data-tpl="{E(c["tpl"])}"><div><div class="lab">{c["bld_lab"]}</div><h2 class="h2">{c["bld_h"]}</h2><p>{c["bld_p"]}</p></div>
<div>{groups}<div class="msg"></div><a class="btn send" href="{send_href}" target="_blank" rel="noopener">{send} <span class="ar">↗</span></a></div></div></section>
{f'<section class="blk" id="reviews"><div class="sh"><div><div class="lab">מה אומרים</div><h2 class="h2">{c["q_h"]}</h2></div></div><div class="quotes">{quotes}</div></section>' if quotes else ''}
<section class="blk"><div class="sh"><div><div class="lab">איך זה עובד</div><h2 class="h2">{c["steps_h"]}</h2></div></div><div class="steps">{steps}</div></section>
<section class="blk"><div class="cta2 rv"><div><div class="lab">{c["address"]}</div><h2 class="h2">{c["cta_h"]}</h2></div><div><a class="tel" href="tel:{contact["tel"]}">{contact["disp"]}</a><div style="margin-top:16px">{wa2}</div></div></div></section>
</div></div>
<footer><div class="w"><div class="fg"><div><b>{c["logo"]}</b><p>{c["foot"]}</p></div><div><b>צור קשר</b><p><a href="tel:{contact["tel"]}">{contact["disp"]}</a>{"<br><a href=mailto:" + contact["mail"] + ">" + contact["mail"] + "</a>" if contact.get("mail") else ""}<br>{c["address"]}</p></div>
<div><b>שירותים</b><p>{"<br>".join(c["services"])}</p></div></div><div class="giant">{c["giant"]}</div>
<div class="cred">הצעת עיצוב מאת אורי · סטודיו לאתרים · תמונות להמחשה (Pexels) · אובייקט התלת־ממד נבנה בקוד</div></div></footer>
<div class="mbar"><a class="btn ghost" href="tel:{contact["tel"]}">להתקשר</a>{mb2}</div>
<script>window.CFG={cfg}</script><script type="module" src="../_orbit3d.js"></script>
</body></html>'''


SITES = [
 dict(slug='green-car', obj='coat', col=0x0f5c3a, acc='#1e9e5a',
  title='גרין קאר — ציפוי ננו, פוליש ושטיפה · רעננה', desc='ציפוי ננו, פוליש ווקס, שטיפת רכב ואביזרים. הסדנא 15, אזור התעשייה רעננה. 050-7268816',
  logo='גרין קאר', logo_sub='GREEN CAR · RAANANA', nav=[('work', 'שירותים'), ('go', 'קביעת תור'), ('reviews', 'לקוחות')], cta='לקבוע תור',
  words=['NANO', 'SHINE', 'WAX', 'GREEN'], giant='GREEN CAR',
  eyebrow='ציפוי ננו · פוליש · שטיפה · רעננה', h1='ברק שנשאר <em class="s">גם אחרי הגשם.</em>',
  sub='ציפוי ננו, פוליש ווקס ושטיפה, באזור התעשייה של רעננה. עם פינת קפה בזמן ההמתנה.',
  facts=['4.8 בדפי זהב', '98% ממליצים בפייסבוק', 'ציפוי ננו', 'פינת קפה ו־WIFI'],
  scenes=[('ציפוי ננו', 'המים פשוט <em class="s">מחליקים.</em>', 'שכבה שקופה שמגינה על הצבע. הגשם, האבק והלכלוך לא נתפסים.', ['מגן על הצבע', 'ניקוי קל יותר', 'ברק עמוק']),
          ('פוליש ווקס', 'הצבע <em class="s">חוזר לחיים.</em>', 'פוליש שמוריד שריטות עדינות ודהייה, ווקס שסוגר את הברק.', ['שריטות עדינות', 'דהייה מהשמש', 'גימור מבריק']),
          ('ועוד', 'כל מה <em class="s">שהרכב צריך.</em>', 'שטיפה, ריפודים, מולטימדיה, גגונים ומנשאים, וחנות אביזרים.', ['שטיפת רכב', 'ריפודים ומולטימדיה', 'גגונים ומנשאים'])],
  bento_lab='שירותים', bento_h='מה הרכב <em class="s">צריך היום?</em>', bento_p='השירותים מהפייסבוק ומדפי זהב של גרין קאר.',
  tiles=[('14908957', 'ציפוי ננו', 'NANO COATING', 'w2 t2'), ('14021836', 'פוליש ווקס', 'POLISH & WAX', 'w2'), ('17623850', 'שטיפת רכב', 'WASH', ''),
         ('20042048', 'אביזרים', 'ACCESSORIES', ''), ('17029940', 'ריפודים ומולטימדיה', 'INTERIOR', 'w2'), ('13369577', 'ברק שנשאר', 'FINISH', '')],
  bld_lab='קביעת תור', bld_h='שלוש בחירות, <em class="s">ותור בדרך.</em>', bld_p='בוחרים, ונשלחת הודעה מוכנה לוואטסאפ של גרין קאר.',
  groups=[('t', 'מה עושים', ['ציפוי ננו', 'פוליש ווקס', 'שטיפה', 'ריפודים', 'אביזרים']), ('s', 'סוג רכב', ['פרטי', 'SUV / ג׳יפ', 'מסחרי']), ('w', 'מתי', ['השבוע', 'שבוע הבא', 'הכי מוקדם'])],
  tpl='שלום גרין קאר, אשמח לתאם {t}.\nרכב: {s}.\nמתי: {w}.',
  q_h='לקוחות <em class="s">מספרים.</em>', quotes=[('פניתי לבית העסק לצורך ציפוי ננו למכונית. אדיבים מאוד, מקצועיים ודייקנים, עמדו בזמן ושילמתי מחיר טוב לשירות כזה.', 'אמנון · דפי זהב'),
         ('בבית העסק פינת קפה, WIFI, פינה ליצירת ילדים!', 'מורן · דפי זהב')],
  steps_h='מגיעים, <em class="s">שותים קפה, יוצאים מבריקים.</em>', steps=[('תור', 'קובעים בוואטסאפ', 'בוחרים שירות ומועד.'), ('מגיעים', 'הסדנא 15, רעננה', 'באמצע חניית הקאנטרי, מצד ימין.'), ('יוצאים', 'רכב מבריק', 'בזמן שקבענו, עם קפה בדרך.')],
  address='הסדנא 15, א״ת רעננה', cta_h='הרכב מחכה <em class="s" style="color:#fff">לברק.</em>', hi='שלום גרין קאר, הגעתי מהאתר.',
  foot='גרין קאר — ציפוי ננו, פוליש ווקס, שטיפה ואביזרים. הסדנא 15, אזור התעשייה רעננה.', services=['ציפוי ננו', 'פוליש ווקס', 'שטיפת רכב', 'ריפודים ומולטימדיה', 'גגונים ומנשאים'],
  contact=dict(tel='0507268816', disp='050-7268816', wa='972507268816', mail='greencar98@gmail.com'),
  imgs=['14908957', '14021836', '17623850', '20042048', '17029940', '13369577']),
]


def build(sites):
    from PIL import Image
    for c in sites:
        d = os.path.join(HERE, c['slug']); os.makedirs(os.path.join(d, 'img'), exist_ok=True)
        for i in c['imgs']:
            dst = os.path.join(d, 'img', i + '.jpg')
            if not os.path.exists(dst):
                im = Image.open(os.path.join(PX, i + '.jpg')).convert('RGB'); im.thumbnail((1600, 1600)); im.save(dst, quality=80, optimize=True, progressive=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page(c))
        print('built', c['slug'])
    open(os.path.join(HERE, '_orbit3d.js'), 'w', encoding='utf-8').write(JS3D)


if __name__ == '__main__':
    import _orbit_sites
    build(SITES + _orbit_sites.SITES)
