import { Garment, Stage, load } from './garment.js';
const G = {}; let st, cur, raf, ry = 0, vy = 0, drag = null, dirty = true;
const DIST = { sweat: 2.75, tee: 2.35, pants: 3.15 };
export async function show(cv, k, cloth, thread) {
  if (!st) {
    st = new Stage(cv, { wall: false });
    cv.addEventListener('pointerdown', e => { drag = e.clientX; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (drag === null) return; vy = (e.clientX - drag) * .009; ry += vy; drag = e.clientX; dirty = true; });
    for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => drag = null);
    addEventListener('resize', () => { st.size(); dirty = true; });
  }
  if (!G[k]) { const D = await load(`data/${k}.bin`); G[k] = new Garment(D); G[k].onready = () => dirty = true; if (k === 'pants') G[k].mesh.position.y = G[k].st.position.y = .58; }
  if (cur) st.scene.remove(cur.group); cur = G[k]; cur.color(cloth, thread); st.scene.add(cur.group); ry = .42; vy = 0; st.size();
  const loop = () => { raf = requestAnimationFrame(loop); if (drag === null && Math.abs(vy) > .0004) { ry += vy; vy *= .94; dirty = true; } if (!dirty) return; dirty = false; const d = DIST[k] * Math.max(1, .92 / st.cam.aspect); st.cam.position.set(0, .06, d); st.cam.lookAt(0, k === 'pants' ? 0 : .0, 0); cur.group.rotation.y = ry; st.render(); };
  cancelAnimationFrame(raf); dirty = true; loop();
}
export const stop = () => cancelAnimationFrame(raf);
