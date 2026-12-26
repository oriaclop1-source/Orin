// ADDER — scroll-scrubbed video (image sequence), the method used by the "3D" jewelry reels.
// Frames come from AI video clips via make_frames.sh -> frames/{d,m}/NNNN.webp + frames/manifest.json
const cv = document.getElementById('gl'), cx = cv.getContext('2d');
const track = document.getElementById('track');
const words = [...document.querySelectorAll('.giant span')], panes = [...document.querySelectorAll('.pane')];
const hs = [...document.querySelectorAll('.hs')];
const cue = document.getElementById('cue');
const SCENES = 3; // scroll scenes after the hero: p runs 0..3

let man = null, frames = [], set = 'd', dpr = 1, last = -1;
function size() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr;
  const s = cv.clientWidth < 760 ? 'm' : 'd';
  const changed = s !== set; set = s; last = -1;
  if (man && changed) load();
}
addEventListener('resize', size);

async function init() {
  try { const r = await fetch('frames/manifest.json', { cache: 'no-cache' }); if (r.ok) man = await r.json(); } catch (e) {}
  size();
  if (man) load();
  requestAnimationFrame(loop);
}

// load every frame, coarse-to-fine so the whole scroll works early and sharpens as it loads
function load() {
  const n = man.count, seen = new Set(), order = [];
  frames = new Array(n);
  for (let step = 16; step >= 1; step >>= 1) for (let i = 0; i < n; i += step) if (!seen.has(i)) { seen.add(i); order.push(i); }
  let k = 0;
  const mine = frames;
  const next = () => {
    if (k >= order.length || mine !== frames) return;
    const i = order[k++], im = new Image();
    im.decoding = 'async';
    im.onload = () => { mine[i] = im; last = -1; next(); };
    im.onerror = next;
    im.src = `frames/${set}/${String(i + 1).padStart(4, '0')}.webp`;
  };
  for (let c = 0; c < 6; c++) next();
}
function nearest(i) {
  for (let d = 0; d < frames.length; d++) {
    if (frames[i - d]) return frames[i - d];
    if (frames[i + d]) return frames[i + d];
  }
  return null;
}
function cover(im) {
  const s = Math.max(cv.width / im.naturalWidth, cv.height / im.naturalHeight);
  const w = im.naturalWidth * s, h = im.naturalHeight * s;
  cx.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
}
function placeholder(p) {
  const g = cx.createRadialGradient(cv.width * .55, cv.height * .45, 0, cv.width * .55, cv.height * .45, Math.max(cv.width, cv.height) * .7);
  g.addColorStop(0, '#7a1118'); g.addColorStop(.5, '#3d070b'); g.addColorStop(1, '#0b0708');
  cx.fillStyle = g; cx.fillRect(0, 0, cv.width, cv.height);
  cx.fillStyle = 'rgba(239,227,208,.5)'; cx.textAlign = 'center';
  cx.font = `${12 * dpr}px "JetBrains Mono", monospace`;
  cx.fillText(`VIDEO SCENE ${Math.min(3, Math.floor(p) + 1)} · ${Math.round(p / SCENES * 100)}%`, cv.width / 2, cv.height * .62);
}

let sp = 0, t0 = performance.now();
function loop(now) {
  const r = track.getBoundingClientRect();
  const target = Math.min(SCENES, Math.max(0, -r.top / innerHeight));
  const dt = Math.min(.1, (now - t0) / 1000); t0 = now;
  sp += (target - sp) * (1 - Math.exp(-dt * 8));
  const p = sp;
  if (man && frames.length) {
    const i = Math.round(p / SCENES * (man.count - 1));
    if (i !== last) { const im = nearest(i); if (im) { cover(im); last = i; } }
  } else placeholder(p);

  const si = Math.min(3, Math.round(p));
  words.forEach((w, i) => w.classList.toggle('on', i === si));
  panes.forEach((w, i) => w.classList.toggle('on', i === si));
  hs.forEach(el => el.classList.toggle('on', Math.abs(p - 2) < .35));
  cue.style.opacity = p > .15 ? 0 : 1;
  requestAnimationFrame(loop);
}
init();

/* light section bits */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; io.unobserve(e.target);
  const el = e.target, to = +el.dataset.n, s0 = performance.now();
  const f = now => { const k = Math.min(1, (now - s0) / 1400); el.textContent = Math.round(to * (1 - (1 - k) ** 3)).toLocaleString('en'); if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}), { threshold: .6 });
document.querySelectorAll('[data-n]').forEach(e => io.observe(e));
document.querySelectorAll('.tilt').forEach(c => {
  c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`; });
  c.addEventListener('pointerleave', () => c.style.transform = '');
});
