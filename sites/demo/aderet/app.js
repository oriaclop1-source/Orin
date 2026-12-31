const $ = s => document.querySelector(s), el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; }, nis = n => n.toLocaleString('he-IL') + ' ₪';
const root = document.documentElement, store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } } };
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches || root.classList.contains('a-still');

// film: frames follow the scroll
const FR = [0,2,4,6,8,10,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,35,37,39,42,46,55], cv = $('#film'), cx = cv.getContext('2d'), wrap = $('#filmw');
let set = {}, kind, head = 0, drawn = -1;
function film() {
  const w = cv.clientWidth, h = cv.clientHeight, k = w / h < .9 ? 'm' : 'd', r = Math.min(devicePixelRatio, 2); cv.width = w * r; cv.height = h * r; drawn = -1; kind = k; if (set[k]) return;
  const I = set[k] = FR.map(() => null), get = i => new Promise(ok => { const m = new Image(); m.onload = () => { I[i] = m; drawn = -1; ok(); }; m.onerror = ok; m.src = `film/${k}${String(FR[i]).padStart(2, '0')}.webp`; });
  get(0).then(async () => { for (const s of [4, 2, 1]) await Promise.all(FR.map((_, i) => i % s === 0 && !I[i] ? get(i) : 0)); window.__film = true; });
}
function tick() {
  requestAnimationFrame(tick); const H = innerHeight, p = Math.min(1, Math.max(0, (scrollY - wrap.offsetTop) / (wrap.offsetHeight - H)));
  if (scrollY > wrap.offsetTop + wrap.offsetHeight) { return; }
  const to = Math.min(1, Math.max(0, (p - .06) / .68)) * (FR.length - 1); head += (to - head) * (still() ? 1 : .22); if (Math.abs(to - head) < .02) head = to;
  $('#s1').classList.toggle('off', p > .2); $('#s2').classList.toggle('off', p < .72); $('#s1').inert = p > .2; $('#s2').inert = p < .72;
  let i = Math.round(head); const I = set[kind]; while (i > 0 && !I[i]) i--; if (i === drawn || !I[i]) return; drawn = i;
  const m = I[i], s = Math.max(cv.width / m.width, cv.height / m.height), W = m.width * s, h = m.height * s; cx.drawImage(m, kind === 'm' ? 0 : (cv.width - W) / 2, (cv.height - h) / 2, W, h);
}
film(); addEventListener('resize', film); tick();
const bar = () => $('#bar').classList.toggle('on', scrollY > wrap.offsetTop + wrap.offsetHeight - innerHeight * .5); addEventListener('scroll', bar, { passive: true }); bar();
if (!still() && matchMedia('(pointer:fine)').matches) import('https://cdn.jsdelivr.net/npm/lenis@1.1.18/+esm').then(({ default: L }) => { const l = new L({ lerp: .11, anchors: true }); const f = t => { if (!still() && !document.querySelector('dialog[open]')) l.raf(t); requestAnimationFrame(f); }; requestAnimationFrame(f); }).catch(() => { });

// collection
const FAB = { wool: ['צמר', 'כבד ומט. מחזיק צורה גם בלי כתפיות.'], knit: ['סריג', 'ריב בצוואר, בחפתים ובשוליים.'], satin: ['סאטן', 'נופל ישר ותופס אור בקפלים.'] };
const P = [['coat', 'מעיל צמר ארוך', 'קאמל', 2850, 'wool', '#a87b4e', 'צווארון עומד וחמישה כפתורי קרן.'], ['dress', 'שמלת סאטן', 'ברונזה', 1290, 'satin', '#66503c', 'שרוול ארוך, מותן אסוף, אורך מידי.'], ['cape', 'אדרת', 'חום כהה', 1980, 'wool', '#3a2a20', 'שכמייה מצמר, בלי שרוולים, צווארון גבוה.'], ['turtle', 'גולף', 'אפור', 790, 'knit', '#7d7a76', 'סריג עבה, צווארון ריב גבוה, חפתים ארוכים.'], ['knit', 'סריג עגול', 'שנהב', 740, 'knit', '#e2d6c1', 'גזרה רחבה, צוואר צמוד, שוליים בריב.'], ['wide', 'מכנסיים רחבים', 'פחם', 890, 'wool', '#4a443f', 'מותן גבוה, רגל ישרה ורחבה עד הרצפה.'], ['skirt', 'חצאית סאטן', 'יין', 860, 'satin', '#6b2f25', 'קפלים רכים מהמותן, אורך מתחת לברך.'], ['silk', 'חולצת סאטן', 'שנהב', 620, 'satin', '#ded2bd', 'שרוול עד המרפק, מפתח צוואר עגול.']]
  .map(([k, name, col, price, f, hex, desc]) => ({ k, name, col, price, f, hex, desc, img: `img/${k}.webp` }));
P.forEach(p => { p.el = el(`<button class="p" aria-haspopup="dialog"><div class="im"><img src="${p.img}" alt="${p.name}, ${p.col}" width="900" height="1125" loading="lazy"></div><div class="t"><span>${p.name}</span><span>${nis(p.price)}</span></div><small>${p.col}</small></button>`); p.el.onclick = () => open(p); $('#grid').append(p.el); });
const filter = f => { $('#fl').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f)); P.forEach(p => p.el.hidden = !!f && p.f !== f); };
[['', 'הכול'], ...Object.entries(FAB).map(([k, v]) => [k, v[0]])].forEach(([k, n]) => { const b = el(`<button data-f="${k}">${n}</button>`); b.onclick = () => filter(k); $('#fl').append(b); }); filter('');
Object.entries(FAB).forEach(([k, [n, d]]) => { const c = P.filter(p => p.f === k).length, l = el(`<li><button><span class="d">${n}</span><span>${d}</span><span>${c} בגדים</span></button></li>`); l.firstChild.onclick = () => { filter(k); $('#collection').scrollIntoView({ behavior: still() ? 'auto' : 'smooth' }); }; $('#fab').append(l); });
$('#dress').onclick = () => open(P[1]);

const LEN = { coat: 108, cape: 95, dress: 126, turtle: 75, knit: 67, wide: 107, skirt: 72, silk: 65 }, CARE = { wool: 'ניקוי יבש', knit: 'כביסה ביד, ייבוש שטוח', satin: 'כביסה עדינה ב־30°' };
let cur, size, v3; const item = $('#item'), view = $('#view');
async function open(p) {
  cur = p; size = null; $('#in').textContent = p.name; $('#ip').textContent = nis(p.price); $('#idesc').textContent = `${p.col}. ${p.desc}`; $('#facts').innerHTML = [['בד', FAB[p.f][0]], ['אורך במידה M', LEN[p.k] + ' ס״מ'], ['טיפול', CARE[p.f]]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''); $('#ier').textContent = ''; $('#iimg').src = p.img; $('#iimg').alt = p.name; view.classList.remove('live');
  $('#is').replaceChildren(...['XS', 'S', 'M', 'L'].map(s => { const b = el(`<button aria-pressed="false">${s}</button>`); b.onclick = () => { size = s; $('#ier').textContent = ''; $('#is').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }; return b; })); item.showModal();
  try { v3 = v3 || await import('./viewer.js'); await v3.show($('#gl2'), p.k, p.hex); if (cur === p) view.classList.add('live'); } catch (e) { console.warn('3D view unavailable', e.message); }
}
item.addEventListener('close', () => v3 && v3.stop());
let bag = store.get('aderet-bag', []);
$('#add').onclick = () => { if (!size) { $('#ier').textContent = 'חסרה מידה.'; $('#is button').focus(); return; } bag.push({ name: cur.name, img: cur.img, price: cur.price, size }); draw(); item.close(); note(`${cur.name}, מידה ${size}, בסל.`); };
function draw() { store.set('aderet-bag', bag); $('#bagn').textContent = bag.length; $('#bt').textContent = nis(bag.reduce((a, b) => a + b.price, 0)); $('#pay').hidden = !bag.length; $('#bl').replaceChildren(...(bag.length ? bag.map((b, i) => { const l = el(`<li><img src="${b.img}" alt=""><div>${b.name}<br>מידה ${b.size}<br>${nis(b.price)}</div><button aria-label="להסיר ${b.name}">להסיר</button></li>`); l.lastChild.onclick = () => { bag.splice(i, 1); draw(); $('#bag .x').focus(); }; return l; }) : [el('<li style="display:block">הסל ריק. בוחרים בגד ומידה, והוא מופיע כאן.</li>')])); } draw();
$('#bagb').onclick = () => $('#bag').showModal(); $('#pay').onclick = () => { $('#bag').close(); note('זו סקיצה, אז אין תשלום. בחנות אמיתית ממשיכים מכאן לקופה.'); };
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));
let nt; function note(t) { $('#note').textContent = t; $('#note').classList.add('on'); clearTimeout(nt); nt = setTimeout(() => $('#note').classList.remove('on'), 4500); }

// fitting: next open days, Sunday to Friday
const D = []; for (let d = new Date(), i = 0; D.length < 6 && i < 12; i++) { d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); if (d.getDay() !== 6) D.push(d); }
$('#days').innerHTML = D.map((d, i) => `<label><input type="radio" name="day" value="${i}"><span>${['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי'][d.getDay()]}<br>${d.getDate()}.${d.getMonth() + 1}</span></label>`).join('');
const hours = () => { const i = new FormData($('#form')).get('day'), fri = i && D[i].getDay() === 5; $('#hours').innerHTML = (fri ? ['10:00', '11:30'] : ['10:00', '11:30', '13:00', '15:00', '16:30', '18:00']).map(h => `<label><input type="radio" name="hour" value="${h}">${h}</label>`).join(''); }; hours(); $('#days').onchange = hours;
$('#form').onsubmit = e => { e.preventDefault(); const f = new FormData(e.target), m = !f.get('day') ? 'חסר יום.' : !f.get('hour') ? 'חסרה שעה.' : !f.get('name').trim() ? 'חסר שם.' : !/^[\d\-+ ]{9,}$/.test(f.get('tel')) ? 'מספר הטלפון לא מלא.' : ''; $('#fe').textContent = m; if (m) return; const d = D[f.get('day')]; note(`זו סקיצה, אז הפגישה ל־${d.getDate()}.${d.getMonth() + 1} בשעה ${f.get('hour')} לא נשמרה.`); };

// accessibility
let on = store.get('aderet-a11y', []); const ap = $('#ap'), ab = $('#ab'), apply = () => { ap.querySelectorAll('[data-a]').forEach(b => { if (!b.dataset.a) return; const y = on.includes(b.dataset.a); root.classList.toggle(b.dataset.a, y); b.setAttribute('aria-pressed', y); }); store.set('aderet-a11y', on); film(); }; apply();
ab.onclick = () => { ap.hidden = !ap.hidden; ab.setAttribute('aria-expanded', !ap.hidden); }; ap.onclick = e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; on = !a ? [] : on.includes(a) ? on.filter(x => x !== a) : [...on, a]; apply(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !ap.hidden) { ab.click(); ab.focus(); } });
