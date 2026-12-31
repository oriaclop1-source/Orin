import * as THREE from 'three';
import { Garment, Stage, load } from './garment.js';
const G = {}; let st, cur, stand, raf, ry = 0, vy = 0, drag = null, dirty = true;
const F = { coat: 'wool', cape: 'wool', wide: 'wool', turtle: 'knit', knit: 'knit', dress: 'satin', skirt: 'satin', silk: 'satin' };
async function front(g) { // overlapping coat front with horn buttons
  const d = await (await fetch('data/coat-front.json')).json(), n = d.p.length / 3, p = new Float32Array(d.p.length), ix = [];
  for (let i = 0; i < n; i++) { p[i * 3] = d.p[i * 3]; p[i * 3 + 1] = d.p[i * 3 + 2] - 1.14; p[i * 3 + 2] = -d.p[i * 3 + 1]; }
  for (let i = 0; i < n - d.w; i++) if ((i + 1) % d.w) ix.push(i, i + 1, i + d.w, i + 1, i + d.w + 1, i + d.w);
  const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(d.uv), 2)); b.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); b.setIndex(ix); b.computeVertexNormals();
  const m = g.m[0].clone(); m.side = THREE.DoubleSide; g.m.push(m); const s = new THREE.Mesh(b, m); s.castShadow = s.receiveShadow = true; g.group.add(s);
  const horn = new THREE.MeshStandardMaterial({ color: '#2c1a10', roughness: .35 }), rim = new THREE.TorusGeometry(.0105, .0028, 10, 32), disc = new THREE.CylinderGeometry(.0105, .0105, .003, 28).rotateX(Math.PI / 2);
  for (const q of d.b) for (const geo of [rim, disc]) { const o = new THREE.Mesh(geo, horn); o.position.set(q[0], q[2] - 1.14, -q[1]); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(q[3], q[5], -q[4]).normalize()); o.castShadow = true; g.group.add(o); }
}
export async function show(cv, k, color) {
  if (!st) {
    st = new Stage(cv, { wall: false }); st.scene.traverse(o => { if (o.isLight) o.intensity *= .45; });
    cv.addEventListener('pointerdown', e => { drag = e.clientX; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (drag === null) return; vy = (e.clientX - drag) * .009; ry += vy; drag = e.clientX; dirty = true; });
    for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => drag = null);
    addEventListener('resize', () => { st.size(); dirty = true; });
  }
  if (!G[k]) { const g = new Garment(await load(`data/${k}.bin`), { fabric: F[k], rib: F[k] === 'knit' }); if (k === 'coat') await front(g); g.onready = () => dirty = true; const p = g.pa.array; g.lo = 9; g.hi = -9; for (let i = 1; i < p.length; i += 3) { g.lo = Math.min(g.lo, p[i]); g.hi = Math.max(g.hi, p[i]); } G[k] = g; }
  if (cur) st.scene.remove(cur.group, stand); cur = G[k]; cur.color(color, color); st.scene.add(cur.group);
  const brass = new THREE.MeshStandardMaterial({ color: '#8f7146', roughness: .35, metalness: 1, envMapIntensity: 1.6 }), b = cur.lo - .17, top = cur.hi - .1; stand = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, top - b, 24), brass), foot = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .012, 64), brass); pole.position.y = (top + b) / 2; foot.position.y = b; stand.add(pole, foot); st.scene.add(stand);
  ry = -.4; vy = 0; st.size(); const mid = (cur.hi + b) / 2, h = Math.max(cur.hi - b, .9);
  const loop = () => { raf = requestAnimationFrame(loop); if (drag === null && Math.abs(vy) > .0004) { ry += vy; vy *= .94; dirty = true; } if (!dirty) return; dirty = false; const d = Math.max(h * 1.28, 1.25 / st.cam.aspect) / (2 * Math.tan(12 * Math.PI / 180)); st.cam.position.set(0, mid + .1, d); st.cam.lookAt(0, mid, 0); cur.group.rotation.y = ry; st.render(); };
  cancelAnimationFrame(raf); dirty = true; loop();
}
export const stop = () => cancelAnimationFrame(raf);
