// Procedural 3D football jersey: an inflated front + back shell built from a jersey silhouette,
// with live canvas-printed designs (name, number, pattern) and a fabric knit normal map.
import * as THREE from 'three';

/* ---------- silhouette (front view, right half; mirrored) ---------- */
const HALF = [
  [0, 1.0], [0.12, 1.04], [0.22, 1.12], [0.3, 1.2],          // neckline
  [0.55, 1.15], [0.82, 1.06],                                  // shoulder
  [1.05, 0.9], [1.28, 0.66],                                   // sleeve top
  [1.2, 0.5], [1.08, 0.36],                                    // cuff
  [0.9, 0.48], [0.74, 0.56],                                   // under-sleeve -> armpit
  [0.71, 0.2], [0.69, -0.3], [0.72, -0.9], [0.75, -1.24],      // side
  [0.4, -1.29], [0, -1.31]                                     // hem
];
function outline() {
  const pts = [...HALF.map(p => new THREE.Vector2(p[0], p[1]))];
  for (let i = HALF.length - 2; i > 0; i--) pts.push(new THREE.Vector2(-HALF[i][0], HALF[i][1]));
  const c = new THREE.SplineCurve([...pts, pts[0]]);
  return c.getSpacedPoints(520);
}
export const OUT = outline();
const BX = { x0: -1.34, x1: 1.34, y0: -1.36, y1: 1.26 };
export const toUV = (x, y) => [(x - BX.x0) / (BX.x1 - BX.x0), (y - BX.y0) / (BX.y1 - BX.y0)];

function insidePoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const a = P[i], b = P[j];
    if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) c = !c;
  }
  return c;
}
function nearestOnPoly(x, y, P) {
  let best = 1e9, bx = 0, by = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], dx = b.x - a.x, dy = b.y - a.y;
    let t = ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy); t = Math.max(0, Math.min(1, t));
    const px = a.x + dx * t, py = a.y + dy * t, d = (x - px) ** 2 + (y - py) ** 2;
    if (d < best) { best = d; bx = px; by = py; }
  }
  return [Math.sqrt(best), bx, by];
}

/* ---------- inflated panel geometry ---------- */
function panel(side) {      // side: 1 front, -1 back
  const NX = 150, NY = 150, P = OUT;
  const pos = [], uv = [], idx = [], inside = [];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
    const x = BX.x0 + (BX.x1 - BX.x0) * i / NX, y = BX.y0 + (BX.y1 - BX.y0) * j / NY;
    const ins = insidePoly(x, y, P), [d, nx, ny] = nearestOnPoly(x, y, P);
    let X = x, Y = y, Z = 0;
    if (!ins) { X = nx; Y = ny; }
    else {
      const D = .13, k = Math.min(d / D, 1);
      Z = .075 * Math.sqrt(1 - (1 - k) ** 2);
      const torso = Math.max(0, 1 - (Math.abs(x) / .72) ** 2);
      const chest = Math.exp(-((y - .45) ** 2) / .5), belly = Math.exp(-((y + .5) ** 2) / .7);
      Z += Math.min(1, d / .5) * torso * (.11 * chest + .06 * belly + .03);
      if (side < 0) Z *= .85;
      // soft fabric folds
      Z += Math.min(1, d / .3) * (.012 * Math.sin(x * 7 + y * 3) + .008 * Math.sin(y * 11 - x * 2));
    }
    pos.push(X, Y, Z * side);
    const [u, v] = toUV(X, Y);
    uv.push(side > 0 ? u : 1 - u, v);
    inside.push(ins);
  }
  const W = NX + 1;
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const a = j * W + i, b = a + 1, c = a + W, d = c + 1;
    if (!(inside[a] || inside[b] || inside[c] || inside[d])) continue;
    if (side > 0) idx.push(a, b, d, a, d, c); else idx.push(a, d, b, a, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/* ---------- knit normal map ---------- */
function knit() {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d'), img = x.createImageData(S, S), o = img.data;
  const h = (i, j) => { const a = Math.sin(i / S * Math.PI * 2 * 8), b = Math.sin(j / S * Math.PI * 2 * 8 + (Math.floor(i / S * 8) % 2) * Math.PI); return Math.max(0, a * b); };
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const dx = h(i + 1, j) - h(i - 1, j), dy = h(i, j + 1) - h(i, j - 1);
    const n = new THREE.Vector3(-dx * 1.2, -dy * 1.2, 1).normalize(), k = (j * S + i) * 4;
    o[k] = (n.x * .5 + .5) * 255; o[k + 1] = (n.y * .5 + .5) * 255; o[k + 2] = (n.z * .5 + .5) * 255; o[k + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(90, 90);
  return t;
}

/* ---------- designs ---------- */
export const STYLES = {
  red:    { n: 'אדום־לבן',    base: '#c8102e', alt: '#ffffff', trim: '#ffffff', ink: '#ffffff', pat: 'plain', glow: '#ff2a3a' },
  blue:   { n: 'פסים כחול־אדום', base: '#1b2f8a', alt: '#a50f2d', trim: '#f2c230', ink: '#f2c230', pat: 'stripes', glow: '#3b5bff' },
  white:  { n: 'לבן קלאסי',   base: '#f4f4f2', alt: '#1a1a1a', trim: '#1a1a1a', ink: '#141414', pat: 'plain', glow: '#cfd8ff' },
  yellow: { n: 'צהוב־ירוק',  base: '#f7d117', alt: '#0f8a3c', trim: '#0f8a3c', ink: '#0f6b30', pat: 'sash', glow: '#ffd21a' },
  black:  { n: 'שחור־זהב',   base: '#121212', alt: '#c9a24a', trim: '#c9a24a', ink: '#d7b25a', pat: 'pin', glow: '#e0b04f' },
  sky:    { n: 'תכלת־לבן',   base: '#7cc3ee', alt: '#ffffff', trim: '#0d2240', ink: '#0d2240', pat: 'stripes', glow: '#6fd0ff' }
};
const TS = 2048;
const px = (x, y) => { const [u, v] = toUV(x, y); return [u * TS, (1 - v) * TS]; };
function pathOut(ctx) { ctx.beginPath(); OUT.forEach((p, i) => { const [a, b] = px(p.x, p.y); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.closePath(); }

function drawSide(ctx, back, st, name, num) {
  ctx.clearRect(0, 0, TS, TS);
  ctx.fillStyle = st.base; ctx.fillRect(0, 0, TS, TS);
  ctx.save(); pathOut(ctx); ctx.clip();
  const [cx] = px(0, 0);
  if (st.pat === 'stripes') {
    ctx.fillStyle = st.alt; const w = 120;
    for (let x = cx - w / 2 - w * 2 * 8; x < TS; x += w * 2) ctx.fillRect(x, 0, w, TS);
  } else if (st.pat === 'pin') {
    ctx.fillStyle = st.alt; for (let x = cx - 1500; x < TS; x += 64) ctx.fillRect(x, 0, 5, TS);
  } else if (st.pat === 'sash') {
    ctx.save(); ctx.translate(cx, px(0, .2)[1]); ctx.rotate(back ? .6 : -.6); ctx.fillStyle = st.alt; ctx.fillRect(-2000, -90, 4000, 180); ctx.restore();
  }
  // subtle side panels + sleeve cuffs
  ctx.fillStyle = 'rgba(0,0,0,.10)';
  for (const s of [-1, 1]) { const [x] = px(s * .62, 0); ctx.fillRect(s > 0 ? x : x - 400, 0, 400, TS); }
  ctx.strokeStyle = st.trim; ctx.lineWidth = 46;
  for (const s of [-1, 1]) { ctx.beginPath(); const a = px(s * 1.29, .67), b = px(s * 1.09, .35); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); }
  // collar
  ctx.lineWidth = 54; ctx.beginPath();
  const neck = back ? [[-.3, 1.2], [-.16, 1.16], [0, 1.14], [.16, 1.16], [.3, 1.2]] : [[-.3, 1.2], [-.22, 1.12], [-.12, 1.04], [0, 1.0], [.12, 1.04], [.22, 1.12], [.3, 1.2]];
  neck.forEach((p, i) => { const [a, b] = px(p[0], p[1] - .02); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.stroke();
  // hem band
  ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(0, px(0, -1.22)[1], TS, 200);

  const heb = /[\u0590-\u05FF]/.test(name);
  if (!back) {
    // crest (generic shield) on the wearer's left chest, small number on the right
    const [sx, sy] = px(.36, .66);
    ctx.save(); ctx.translate(sx, sy);
    ctx.fillStyle = st.trim; ctx.beginPath(); ctx.moveTo(-60, -70); ctx.lineTo(60, -70); ctx.lineTo(60, 10); ctx.quadraticCurveTo(60, 60, 0, 85); ctx.quadraticCurveTo(-60, 60, -60, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = st.base; ctx.font = '400 62px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('PJ', 0, -2);
    ctx.restore();
    const [nx, ny] = px(-.36, .66);
    ctx.fillStyle = st.ink; ctx.font = '400 150px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(num, nx, ny);
    // chest wordmark
    const [wx, wy] = px(0, .2);
    ctx.font = '400 150px Anton'; ctx.fillStyle = st.ink; ctx.globalAlpha = .95; ctx.fillText('PRIME', wx, wy); ctx.globalAlpha = 1;
  } else {
    const [nx, ny] = px(0, .74);
    ctx.fillStyle = st.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.direction = heb ? 'rtl' : 'ltr';
    ctx.font = `${heb ? '800 150px Heebo' : '400 150px Anton'}`;
    const label = heb ? name : name.toUpperCase();
    const w = ctx.measureText(label).width, max = 900;
    if (w > max) ctx.font = `${heb ? '800' : '400'} ${Math.floor(150 * max / w)}px ${heb ? 'Heebo' : 'Anton'}`;
    ctx.fillText(label, nx, ny); ctx.direction = 'ltr';
    const [bx, by] = px(0, .02);
    ctx.font = '400 720px Anton';
    ctx.lineWidth = 26; ctx.strokeStyle = st.base === '#f4f4f2' ? 'rgba(0,0,0,.25)' : 'rgba(0,0,0,.35)'; ctx.strokeText(num, bx, by + 10);
    ctx.fillText(num, bx, by);
    const [tx, ty] = px(0, 1.05); ctx.font = '400 46px Anton'; ctx.globalAlpha = .7; ctx.fillText('PRIMEJERSEY', tx, ty); ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function makeJersey() {
  const knitN = knit();
  const mk = () => {
    const c = document.createElement('canvas'); c.width = c.height = TS;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.MeshPhysicalMaterial({ map: t, roughness: .62, metalness: 0, sheen: .25, sheenRoughness: .6, sheenColor: 0xffffff, normalMap: knitN, normalScale: new THREE.Vector2(.35, .35), side: THREE.FrontSide });
    m.userData.uTime = { value: 0 };
    m.onBeforeCompile = sh => {
      sh.uniforms.uTime = m.userData.uTime;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
        `#include <begin_vertex>
         float edge = smoothstep(0.0, 0.06, abs(position.z));
         transformed.z += sign(position.z) * edge * 0.012 * sin(position.y * 4.0 + position.x * 2.0 + uTime * 1.6);
         transformed.x += 0.01 * sin(position.y * 3.0 + uTime * 1.2) * smoothstep(0.7, 1.3, abs(position.x));`);
    };
    return { c, t, m };
  };
  const F = mk(), B = mk();
  const front = new THREE.Mesh(panel(1), F.m), back = new THREE.Mesh(panel(-1), B.m);
  const g = new THREE.Group(); g.add(front, back);
  const state = { style: 'red', name: 'COHEN', num: '10' };
  function paint() {
    const st = state.st || STYLES[state.style];
    drawSide(F.c.getContext('2d'), false, st, state.name, state.num);
    drawSide(B.c.getContext('2d'), true, st, state.name, state.num);
    F.t.needsUpdate = B.t.needsUpdate = true;
  }
  return {
    group: g, state, paint,
    tick(t) { F.m.userData.uTime.value = t; B.m.userData.uTime.value = t; },
    set(k, v) { state[k] = v; paint(); },
    setSt(o) { state.st = o; paint(); }
  };
}
