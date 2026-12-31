// Shop, pattern sheet, bag and accessibility. No dependency on WebGL.
const $ = s => document.querySelector(s), el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
export const CLOTH = { navy: ['כחול', '#1d2c55'], red: ['אדום', '#c9402b'], chalk: ['גיר', '#ecebe4'], moss: ['ירוק', '#46543a'] };
export const THREAD = { chalk: ['בהיר', '#f0e6cf'], tape: ['צהוב', '#f0b51e'], navy: ['כחול', '#1d2c55'], red: ['אדום', '#c9402b'] };
const KIND = { sweat: ['סווטשירט', 249, 'כותנה כבדה, צווארון, חפתים ופס תחתון בסריגת ריב. שמונה חלקים.'], tee: ['טי', 129, 'גזרה רחבה, שרוול עד המרפק, מכפלת בשתי שורות תכים. חמישה חלקים.'], pants: ['טרנינג', 229, 'מותן וחפתים בריב, תפר אמצע כפול. שבעה חלקים.'] };
const P = [['sweat', 'navy', 'chalk', 1], ['sweat', 'red', 'chalk', 1], ['tee', 'chalk', 'navy'], ['pants', 'navy', 'chalk'], ['tee', 'red', 'chalk'], ['sweat', 'chalk', 'navy'], ['tee', 'navy', 'tape'], ['pants', 'chalk', 'navy']]
  .map(([k, c, t, w], i) => ({ k, c, t, w, lead: !i, name: `${KIND[k][0]} ${CLOTH[c][0]}`, price: KIND[k][1], desc: KIND[k][2], img: `img/${k}-${c}.webp` }));
const SZ = ['S', 'M', 'L', 'XL'], nis = n => n + ' ₪';

// grid + filter
const grid = $('#grid');
P.forEach(p => { p.el = el(`<button class="p${p.w ? ' w' : ''}${p.lead ? ' lead' : ''}" aria-haspopup="dialog"><div class="im"><img src="${p.img}" alt="${p.name}" width="960" height="1200" loading="lazy"></div><div class="t"><span>${p.name}</span><span>${nis(p.price)}</span></div></button>`); p.el.onclick = () => openItem(p); grid.append(p.el); });
[['', 'הכול'], ['sweat', 'סווטשירט'], ['tee', 'טי'], ['pants', 'טרנינג']].forEach(([k, n]) => {
  const b = el(`<button aria-pressed="${!k}">${n}</button>`); b.onclick = () => { $('#filt').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); grid.classList.toggle('f', !!k); P.forEach(p => p.el.hidden = !!k && p.k !== k); }; $('#filt').append(b);
});

// item dialog with a live garment
const item = $('#item'), view = $('#view'); let cur, size, v3;
const sizeBtns = (box, pick, sel) => { box.replaceChildren(...SZ.map(s => { const b = el(`<button aria-pressed="${s === sel}">${s}</button>`); b.onclick = () => { box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); pick(s); }; return b; })); };
export async function openItem(p) {
  cur = p; size = null; $('#in').textContent = p.name; $('#ip').textContent = nis(p.price); $('#idesc').textContent = p.desc; $('#ier').textContent = ''; $('#iimg').src = p.img; $('#iimg').alt = p.name;
  view.classList.remove('live'); view.style.background = p.wall || ''; view.style.color = p.wallInk || ''; sizeBtns($('#is'), s => { size = s; $('#ier').textContent = ''; }); item.showModal();
  try { v3 = v3 || await import('./viewer.js'); await v3.show($('#gl2'), p.k, CLOTH[p.c][1], THREAD[p.t][1]); if (cur === p) view.classList.add('live'); } catch (e) { console.warn('3D view unavailable', e.message); }
}
$('#add').onclick = () => { if (!size) { $('#ier').textContent = 'חסרה מידה.'; $('#is button').focus(); return; } bag.push({ name: cur.name, img: cur.img, price: cur.price, size, thread: THREAD[cur.t][0] }); draw(); item.close(); note(`${cur.name}, מידה ${size}, בסל.`); };

// bag
let bag = []; try { bag = JSON.parse(localStorage.getItem('tefer-bag')) || []; } catch { }
function draw() {
  try { localStorage.setItem('tefer-bag', JSON.stringify(bag)); } catch { }
  $('#bagn').textContent = bag.length; $('#bt').textContent = nis(bag.reduce((a, b) => a + b.price, 0)); $('#pay').hidden = !bag.length;
  $('#bl').replaceChildren(...(bag.length ? bag.map((b, i) => { const l = el(`<li><img src="${b.img}" alt=""><div><strong>${b.name}</strong><br>מידה ${b.size}, חוט ${b.thread}<br>${nis(b.price)}</div><button aria-label="להסיר ${b.name}">להסיר</button></li>`); l.lastChild.onclick = () => { bag.splice(i, 1); draw(); $('#bag .x').focus(); }; return l; }) : [el('<li style="display:block">עוד אין פה כלום. בוחרים בגד ומידה, והוא מופיע כאן.</li>')]));
}
$('#bagb').onclick = () => $('#bag').showModal();
$('#pay').onclick = () => { $('#bag').close(); note('זו סקיצה, אז אין תשלום. בחנות אמיתית ממשיכים מכאן לקופה.'); };
document.querySelectorAll('dialog').forEach(d => { d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }); });
item.addEventListener('close', () => v3 && v3.stop());
let nt; export function note(t) { $('#note').textContent = t; $('#note').classList.add('on'); clearTimeout(nt); nt = setTimeout(() => $('#note').classList.remove('on'), 4200); }
draw();

// pattern sheet
const NAMES = { front: 'חזית', back: 'גב', sleeveL: 'שרוול', sleeveR: 'שרוול', collar: 'צווארון', hem: 'פס תחתון', cuffL: 'חפת', cuffR: 'חפת' };
const wide = { v: [226, 80], front: [0, 0], back: [64, 0], sleeveL: [130, 0], sleeveR: [179.5, 0], hem: [0, 72], collar: [124, 72], cuffL: [180, 58], cuffR: [198, 70] };
wide.cuffL = [130, 58.5]; wide.cuffR = [179.5, 58.5];
const tall = { v: [126, 150], front: [0, 0], back: [66, 0], sleeveL: [0, 68], sleeveR: [66, 68], hem: [0, 127], collar: [0, 140], cuffL: [60, 140], cuffR: [94, 140] };
fetch('data/pattern.json').then(r => r.json()).then(D => {
  const S = $('#sheet'), K = { S: .955, M: 1, L: 1.045, XL: 1.09 }; let sel = 'M';
  const lay = () => {
    const m = innerWidth < 820 ? tall : wide; S.setAttribute('viewBox', `-2 -2 ${m.v[0] + 4} ${m.v[1] + 6}`);
    S.innerHTML = Object.keys(D).map(n => { const d = D[n], [x, y] = m[n], cx = d.w / 2, cy = d.h / 2; const strip = d.h < 8; return `<g transform="translate(${x} ${y})"><path data-x="${cx}" data-y="${cy}" d="${d.d}"/>${strip ? '' : `<path class="st" data-i=".955" data-x="${cx}" data-y="${cy}" d="${d.d}"/>`}<text x="${cx}" y="${strip ? d.h + 4.4 : cy + 1}">${NAMES[n]}</text></g>`; }).join('');
    paint();
  };
  const paint = () => {
    const k = K[sel]; S.querySelectorAll('path').forEach(p => { const q = k * (p.dataset.i || 1) * .955, x = +p.dataset.x, y = +p.dataset.y; p.style.transform = `translate(${x}px,${y}px) scale(${q}) translate(${-x}px,${-y}px)`; });
    const cm = v => `${Math.round(v)}<span>ס״מ</span>`; $('#m1').innerHTML = cm(D.front.w * k); $('#m2').innerHTML = cm((D.front.h + D.hem.h) * (1 + (k - 1) * .6)); $('#m3').innerHTML = cm((D.sleeveL.h + D.cuffL.h) * (1 + (k - 1) * .5));
  };
  sizeBtns($('#ss'), s => { sel = s; paint(); }, sel); lay(); let w = innerWidth < 820; addEventListener('resize', () => { if (w !== (w = innerWidth < 820)) lay(); });
});

// accessibility panel
const root = document.documentElement, ab = $('#a11yb'), ap = $('#a11yp'); let on = []; try { on = JSON.parse(localStorage.getItem('tefer-a11y')) || []; } catch { }
const apply = () => { ap.querySelectorAll('button').forEach(b => { if (!b.dataset.a) return; const y = on.includes(b.dataset.a); root.classList.toggle(b.dataset.a, y); b.setAttribute('aria-pressed', y); }); try { localStorage.setItem('tefer-a11y', JSON.stringify(on)); } catch { } dispatchEvent(new Event('resize')); };
ab.onclick = () => { ap.hidden = !ap.hidden; ab.setAttribute('aria-expanded', !ap.hidden); };
ap.onclick = e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; on = !a ? [] : on.includes(a) ? on.filter(x => x !== a) : [...on, a]; apply(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !ap.hidden) { ab.click(); ab.focus(); } }); apply();
