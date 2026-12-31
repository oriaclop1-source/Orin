import * as THREE from 'three';
import { Garment, Stage, load } from './garment.js';
import { CLOTH, THREAD, openItem } from './shop.js';
const $ = s => document.querySelector(s), story = $('#story'), stage = $('#stage'), word = $('#word'), bar = $('#bar');
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches || document.documentElement.classList.contains('a-still');

// P = viewport heights scrolled. t pieces->garment, s stitches, ry/rx turn, d camera distance, y look height, x screen shift (desktop)
const K = [
  { p: 0, t: 1, s: 1, ry: .16, rx: .02, d: 3.0, y: -.02, x: -.19 },
  { p: .55, t: 1, s: 0, ry: -.1, rx: .02, d: 3.05, y: -.02, x: -.19 },
  { p: 1.45, t: 0, s: 0, ry: -.4, rx: .06, d: 4.3, y: .02, x: -.19 },
  { p: 2.0, t: 0, s: 0, ry: -.32, rx: .06, d: 4.3, y: .02, x: -.19 },
  { p: 3.3, t: .72, s: 0, ry: .25, rx: .02, d: 3.2, y: 0, x: -.17 },
  { p: 3.6, t: 1, s: .1, ry: .3, rx: .02, d: 3.0, y: 0, x: -.17 },
  { p: 4.3, t: 1, s: 1, ry: .1, rx: .02, d: 2.9, y: 0, x: -.17 },
  { p: 4.95, t: 1, s: 1, ry: -.42, rx: .2, d: 1.05, y: .25, x: -.3 },
  { p: 5.3, t: 1, s: 1, ry: -.3, rx: .2, d: 1.05, y: .25, x: -.3 },
  { p: 5.95, t: 1, s: 1, ry: .38, rx: .02, d: 3.0, y: 0, x: -.19 },
  { p: 6.3, t: 1, s: 1, ry: .38, rx: .02, d: 3.0, y: 0, x: -.19 }];
const BEATS = [['#b0', -1, .5], ['#b1', 1.15, 2.05], ['#b2', 2.45, 4.35], ['#b3', 4.8, 5.4], ['#b4', 5.8, 99]].map(([s, a, b]) => [$(s), a, b]);
const ease = x => x * x * (3 - 2 * x);
const at = p => { let i = 0; while (i < K.length - 2 && p > K[i + 1].p) i++; const a = K[i], b = K[i + 1], k = ease(Math.min(1, Math.max(0, (p - a.p) / (b.p - a.p)))), o = {}; for (const q in a) o[q] = a[q] + (b[q] - a[q]) * k; return o; };

// pickers
const WALL = { navy: ['#f0b51e', '#16213f'], red: ['#dcdedb', '#16213f'], chalk: ['#22345f', '#ffffff'], moss: ['#f0b51e', '#16213f'] };
let cloth = 'navy', thread = 'chalk', g, dirty = true;
const radios = (box, set, name, v, fn) => { box.innerHTML = Object.entries(set).map(([k, [n, c]]) => `<label style="--c:${c}"><input type="radio" name="${name}" value="${k}"${k === v ? ' checked' : ''}><i></i>${n}</label>`).join(''); box.onchange = e => fn(e.target.value); };
const paint = () => { g && g.color(CLOTH[cloth][1], THREAD[thread][1]); story.style.setProperty('--wall', WALL[cloth][0]); story.style.setProperty('--ink', WALL[cloth][1]); ink(); dirty = true; };
radios($('#cloth'), CLOTH, 'cloth', cloth, v => { cloth = v; paint(); }); radios($('#thread'), THREAD, 'thread', thread, v => { thread = v; paint(); });
$('#custom').onclick = () => openItem({ k: 'sweat', c: cloth, t: thread, name: `סווטשירט ${CLOTH[cloth][0]}`, price: 249, desc: `חוט ${THREAD[thread][0]}. כותנה כבדה, שמונה חלקים.`, img: `img/sweat-${cloth}.webp`, wall: WALL[cloth][0], wallInk: WALL[cloth][1] });

const H = () => stage.clientHeight, prog = () => (scrollY - story.offsetTop) / H();
function ink() { const solid = scrollY > story.offsetTop + story.offsetHeight - 90; bar.classList.toggle('solid', solid); bar.style.setProperty('--ink', WALL[cloth][1]); }
function beats(p) { for (const [e, a, b] of BEATS) { const on = p > a && p < b; if (e.classList.contains('on') !== on) { e.classList.toggle('on', on); e.inert = !on; } } }
BEATS.slice(1).forEach(b => b[0].inert = true);

// smooth wheel on desktop, native elsewhere
if (!still() && matchMedia('(pointer:fine)').matches) import('https://cdn.jsdelivr.net/npm/lenis@1.1.18/+esm').then(({ default: L }) => { const l = new L({ lerp: .13, anchors: true }); const f = t => { if (!still() && !document.querySelector('dialog[open]')) l.raf(t); requestAnimationFrame(f); }; requestAnimationFrame(f); }).catch(() => { });
// the one magnetic button
const mag = $('.mag'); if (matchMedia('(hover:hover) and (pointer:fine)').matches) { mag.style.transition = 'transform .25s cubic-bezier(.2,.8,.2,1),background-color .18s'; mag.addEventListener('pointermove', e => { if (still()) return; const r = mag.getBoundingClientRect(); mag.style.transform = `translate(${(e.clientX - r.x - r.width / 2) * .08}px,${(e.clientY - r.y - r.height / 2) * .14}px)`; }); mag.addEventListener('pointerleave', () => mag.style.transform = ''); }

let st, tags = [], drag = null, spin = 0, vs = 0, last = -9; const v = new THREE.Vector3();
const TAG = [['front', 'חזית', 1], ['sleeveL', 'שרוול', 1], ['sleeveR', 'שרוול', 1], ['collar', 'צווארון', 0], ['hem', 'פס תחתון', 0], ['cuffL', 'חפת', 0], ['cuffR', 'חפת', 0], ['back', 'גב', 1]];
function frame() {
  requestAnimationFrame(frame);
  const p = Math.min(6.4, Math.max(0, prog()));
  if (p !== last) { beats(p); ink(); dirty = true; last = p; }
  if (drag === null && Math.abs(vs) > .0004) { spin += vs; vs *= .94; dirty = true; }
  if (!g || !dirty || scrollY > story.offsetTop + story.offsetHeight) return; dirty = false;
  const o = at(p), narrow = st.w < 820, asp = st.w / st.h, w = Math.min(1, Math.max(0, p / .9));
  g.set(o.t, o.s);
  // on phones the garment fills the width and sits under (or over) the text
  const fit = narrow ? Math.max(1, .74 / asp) * (o.d < 1.6 ? .82 : 1) : Math.max(1, 1.35 / asp), d = o.d * fit;
  g.group.rotation.set(o.rx, o.ry + spin, 0); st.cam.position.set(0, o.y + .03 * d, d); st.cam.lookAt(0, o.y, 0);
  const up = narrow ? (p > 5.6 ? .15 : p > .8 ? -.13 : -.09) : -.03;
  st.cam.setViewOffset(st.w, st.h, narrow ? 0 : -o.x * st.w, up * st.h, st.w, st.h);
  word.style.opacity = 1 - ease(w); word.style.transform = `translateY(${-p * 60}px)`; word.style.visibility = w >= 1 ? 'hidden' : '';
  st.render();
  $('#count').textContent = g.shown.toLocaleString('he-IL');
  const show = p > 1.25 && p < 2.15;
  tags.forEach((t, i) => { t.classList.toggle('on', show); if (!show) return; g.centre(TAG[i][0], v); const nm = TAG[i][0]; if (nm === 'back') v.y += .27, v.x += .2; if (nm === 'collar') v.y += .07; if (nm === 'hem') v.y -= .08; if (nm.startsWith('cuff')) v.y -= .08; v.project(st.cam); t.style.transform = `translate(${(v.x + 1) / 2 * st.w}px,${(1 - v.y) / 2 * st.h}px) translate(-50%,-50%)`; });
}
(async () => {
  try {
    const cv = $('#gl'); st = new Stage(cv, { max: matchMedia('(pointer:coarse)').matches ? 1.75 : 2 });
    g = new Garment(await load('data/sweat.bin')); g.onready = () => dirty = true; st.scene.add(g.group); paint();
    $('#tags').innerHTML = TAG.map(t => `<span class="tag${t[2] ? ' in' : ''}">${t[1]}</span>`).join(''); tags = [...document.querySelectorAll('.tag')];
    cv.addEventListener('pointerdown', e => { drag = e.clientX; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (drag === null) return; vs = (e.clientX - drag) * .008; spin += vs; drag = e.clientX; dirty = true; });
    for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => drag = null);
    // let a dragged turn unwind while scrolling on
    addEventListener('scroll', () => { if (drag === null && spin) { spin *= .9; if (Math.abs(spin) < .002) spin = 0; } }, { passive: true });
    addEventListener('resize', () => { st.size(); dirty = true; });
    cv.classList.add('in'); window.__ready = true;
  } catch (e) { console.warn('3D unavailable', e.message); document.documentElement.classList.add('nogl'); g = null; }
  frame();
})();
