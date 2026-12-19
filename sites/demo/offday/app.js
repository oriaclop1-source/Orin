// OFFDAY — a store that changes every day. No 3D: daily drop, streaks, scratch perk,
// daily question, vault, taste deck that builds your own shop, outfit mirror, calendar.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const I = n => 'img/' + n + '.jpg';
const LS = k => { try { return JSON.parse(localStorage.getItem('od_' + k)) } catch (e) { return null } };
const SV = (k, v) => { try { localStorage.setItem('od_' + k, JSON.stringify(v)) } catch (e) { } };
const money = v => '$' + Math.round(v).toLocaleString('en-US');
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const SZ = ['XS', 'S', 'M', 'L', 'XL'];

// ---------- catalogue ----------
// t: tone (light / dark / color), r: mirror row (top / bottom / extra)
const P = [
  ['salt-knit', 'Salt Knit', 'Knit', 128, 'sweater-salt-1', 'light', 'top'],
  ['dune-hoodie', 'Dune Hoodie', 'Knit', 98, 'hoodie-dune-1', 'light', 'top'],
  ['cloud-hoodie', 'Cloud Hoodie', 'Knit', 98, 'hoodie-cloud-1', 'light', 'top'],
  ['cream-roll', 'Cream Roll-Neck', 'Knit', 136, 'p3', 'light', 'top'],
  ['stone-coat', 'Stone Coat', 'Outerwear', 260, 'coat-3', 'light', 'top'],
  ['camel-coat', 'Camel Overcoat', 'Outerwear', 280, 'coat-1', 'light', 'top'],
  ['night-leather', 'Night Leather', 'Outerwear', 340, 'leather-1', 'dark', 'top'],
  ['wind-shell', 'Wind Shell', 'Outerwear', 150, 'wind-1', 'color', 'top'],
  ['field-jacket', 'Field Jacket', 'Outerwear', 180, 'jacket-cotton', 'light', 'top'],
  ['olive-tee', 'Olive Tee', 'Tees', 38, 'tee-olive', 'color', 'top'],
  ['sea-tee', 'Sea Tee', 'Tees', 38, 'tee-sea', 'color', 'top'],
  ['stone-tee', 'Stone Tee', 'Tees', 38, 'tee-stone', 'dark', 'top'],
  ['studio-tee', 'Studio Tee', 'Tees', 40, 'c-tee', 'light', 'top'],
  ['breton', 'Breton Tee', 'Tees', 48, 'stripe-1', 'dark', 'top'],
  ['ringer-red', 'Red Ringer', 'Tees', 42, 'ringer-red', 'color', 'top'],
  ['linen-tee', 'Linen Tee', 'Tees', 54, 'shirt-linen', 'light', 'top'],
  ['studio-shirt', 'Studio Shirt', 'Shirts', 92, 'shirt-white-1', 'light', 'top'],
  ['camp-shirt', 'Camp Shirt', 'Shirts', 96, 'camp1', 'light', 'top'],
  ['wadi-shirt', 'Wadi Shirt', 'Shirts', 110, 'wadi-1', 'color', 'top'],
  ['oasis-shirt', 'Oasis Shirt', 'Shirts', 86, 'oasis-1', 'color', 'top'],
  ['wide-trouser', 'Wide Trouser', 'Trousers', 118, 'u1', 'light', 'bottom'],
  ['bone-pleat', 'Bone Pleat', 'Trousers', 124, 'set1', 'light', 'bottom'],
  ['cloud-pant', 'Cloud Pant', 'Trousers', 84, 'pants-cloud', 'light', 'bottom'],
  ['field-chino', 'Field Chino', 'Trousers', 96, 'chino', 'light', 'bottom'],
  ['ash-set', 'Ash Lounge Pant', 'Trousers', 88, 'set-ash-1', 'light', 'bottom'],
  ['day-bag', 'Day Bag', 'Accessories', 190, 'bag', 'dark', 'extra'],
  ['roll-pack', 'Roll Pack', 'Accessories', 160, 'backpack', 'dark', 'extra'],
  ['brim-hat', 'Wide Brim Hat', 'Accessories', 72, 'hat-1', 'dark', 'extra'],
  ['night-runner', 'Night Runner', 'Accessories', 140, 'sneaker', 'dark', 'extra'],
  ['knit-beanie', 'Knit Beanie Set', 'Accessories', 46, 'stack', 'color', 'extra'],
].map(([id, n, c, p, im, t, r]) => ({ id, n, c, p, im, t, r, one: c === 'Accessories' }));
const VAULT = [{ id: 'v-leather', n: 'Vault Leather Coat', c: 'Vault', p: 420, im: 'leather-2' }, { id: 'v-coat', n: 'Vault Wool Coat', c: 'Vault', p: 390, im: 'life-coat-dark' }, { id: 'v-knit', n: 'Vault Salt Knit', c: 'Vault', p: 160, im: 'sweater-salt-2' }];
const byId = Object.fromEntries([...P, ...VAULT].map(p => [p.id, p]));
const CATS = ['Outerwear', 'Knit', 'Tees', 'Shirts', 'Trousers', 'Accessories'];

// ---------- time ----------
const params = new URLSearchParams(location.search);
let off = (LS('off') || 0) + (+params.get('day') || 0);
const DAY = 864e5, now = () => Date.now() + off * DAY;
const dayOf = t => { const d = new Date(t); return Math.floor((t - d.getTimezoneOffset() * 6e4) / DAY); };
const today = dayOf(now());
const LAUNCH = dayOf(new Date(2026, 11, 1).getTime()) - 1; // day 1 = 1 Dec 2026
const dayNo = d => String(d - LAUNCH).padStart(3, '0');
const dateOf = d => new Date(d * DAY + new Date().getTimezoneOffset() * 6e4 + DAY / 2);
const fmtD = (d, o) => dateOf(d).toLocaleDateString('en-US', o || { weekday: 'short', day: 'numeric', month: 'short' });
const pieceOf = d => P[((d * 7) % P.length + P.length) % P.length];
const perkOf = d => PERKS[hash('perk' + d) % PERKS.length];
const PERKS = [
  { k: 'ship', t: 'Free shipping today', c: 'CODE · SHIPFREE' },
  { k: 'peek', t: 'Early look at tomorrow', c: 'TOMORROW IS UNLOCKED ↑' },
  { k: 'ten', t: '10% off today\'s piece', c: 'CODE · OFF10' },
  { k: 'wrap', t: 'Free gift wrap today', c: 'ADDED AT CHECKOUT' },
];
const QS = [['Coat or knit?', 'camel-coat', 'salt-knit'], ['Black or bone?', 'night-leather', 'bone-pleat'], ['Tee or shirt?', 'studio-tee', 'camp-shirt'], ['Bag or pack?', 'day-bag', 'roll-pack'], ['Hood or roll-neck?', 'dune-hoodie', 'cream-roll'], ['Stripe or plain?', 'breton', 'stone-tee']];
const qOf = d => QS[((d % QS.length) + QS.length) % QS.length];

// ---------- visits + streak ----------
let visits = (LS('visits') || []).filter(v => v <= today);
const prevVisits = [...visits];
if (!visits.includes(today)) visits.push(today);
visits.sort((a, b) => a - b); SV('visits', visits);
let streak = 0; for (let d = today; visits.includes(d); d--) streak++;
const scratchedToday = () => !!LS('scr_' + today);
const perkToday = () => scratchedToday() ? perkOf(today) : null;
const peek = () => streak >= 2 || perkToday()?.k === 'peek';

// ---------- mood: time of day + daily accent ----------
const hr = new Date(now()).getHours();
const night = hr >= 19 || hr < 6;
document.body.classList.toggle('night', night);
document.documentElement.style.setProperty('--acc', ['#8b7cf6', '#f0506e', '#3b6cf6'][((today % 3) + 3) % 3]);
$('meta[name=theme-color]').content = night ? '#14120f' : '#f3ece0';
addEventListener('pointermove', e => { document.body.style.setProperty('--gx', e.clientX / innerWidth * 100 + '%'); document.body.style.setProperty('--gy', e.clientY / innerHeight * 100 + '%'); }, { passive: true });

// ---------- reveal ----------
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .1 });
const reveal = el => io.observe(el);
addEventListener('load', () => document.body.classList.add('loaded')); setTimeout(() => document.body.classList.add('loaded'), 900);

// ---------- hero ----------
const tp = pieceOf(today), np = pieceOf(today + 1);
$('#dayNo').textContent = 'DAY ' + dayNo(today);
$('#greet').textContent = (hr < 12 && hr >= 5 ? 'Good morning' : hr < 18 && hr >= 12 ? 'Good afternoon' : 'Good evening') + ' · ' + fmtD(today) + ' · live';
$('#tImg').src = I(tp.im); $('#tImg').alt = tp.n;
const [w1, ...wr] = tp.n.split(' ');
$('#tName').innerHTML = wr.length ? `${w1} <em>${wr.join(' ')}.</em>` : `<em>${w1}.</em>`;
const todayPrice = () => tp.p * (perkToday()?.k === 'ten' ? .9 : 1);
function heroPrice() { $('#tPrice').innerHTML = perkToday()?.k === 'ten' ? `<s>${money(tp.p)}</s> ${money(todayPrice())} · TODAY ONLY` : `${money(tp.p)} · TODAY ONLY`; }
heroPrice();
$('#getToday').onclick = () => openSheet(tp.id);
function renderNext() {
  const o = peek(); $('#next').classList.toggle('open', o);
  $('#nImg').src = I(np.im);
  $('#nTag').textContent = o ? 'Tomorrow · early look' : 'Tomorrow · locked';
  $('#nName').textContent = o ? np.n + ' · ' + money(np.p) : (streak >= 1 ? 'Keep a 2-day streak to peek.' : 'Come back tomorrow.');
}
renderNext();
function tick() {
  const t = now(), end = (today + 1) * DAY + new Date().getTimezoneOffset() * 6e4; let s = Math.max(0, (end - t) / 1e3 | 0);
  const h = s / 3600 | 0, m = (s % 3600) / 60 | 0; s %= 60;
  $('#clk').innerHTML = `${String(h).padStart(2, '0')}<small>h</small>${String(m).padStart(2, '0')}<small>m</small>${String(s).padStart(2, '0')}<small>s</small>`;
  $('#clkBar').style.width = (1 - (end - t) / DAY) * 100 + '%';
}
tick(); setInterval(tick, 1000);

// ---------- since your last visit ----------
(() => {
  const last = prevVisits.filter(v => v < today).pop(), same = prevVisits.includes(today);
  let msg;
  if (same) msg = `<b>WELCOME BACK</b>${tp.n} is still here — for a few more hours.`;
  else if (last != null) { const gap = today - last; msg = `<b>SINCE YOUR LAST VISIT · ${gap} DAY${gap > 1 ? 'S' : ''}</b>${gap > 1 ? `You missed ${gap - 1} piece${gap > 2 ? 's' : ''}. ` : ''}New today: ${tp.n}.${streak > 1 ? ` Streak: ${streak} 🔥` : ' Your streak restarts today.'}`; }
  else msg = `<b>DAY ${dayNo(today)} · FIRST VISIT</b>One piece a day, a perk to scratch, and a shop that learns you.`;
  $('#sinceT').innerHTML = msg; const el = $('#since'); el.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('show')));
  const hide = () => { el.classList.remove('show'); setTimeout(() => el.classList.remove('on'), 600); };
  $('#sinceX').onclick = hide; setTimeout(hide, 6500);
})();

// ---------- streak tile ----------
const MIL = [[2, 'Early look at tomorrow'], [3, 'The vault opens'], [5, 'Free shipping all week'], [7, 'A free tote with any order']];
function renderStreak() {
  $('#stN').textContent = streak; $('#stBig').textContent = streak; $('#stWord').textContent = streak === 1 ? 'day' : 'days';
  $('#stDots').innerHTML = Array.from({ length: 7 }, (_, i) => `<i class="${i < Math.min(streak, 7) ? 'on' : ''}"></i>`).join('');
  const nx = MIL.find(m => m[0] > streak);
  $('#stHead').textContent = streak === 1 ? 'You\'re in.' : streak < 7 ? `${streak} days straight.` : 'Seven. Legend.';
  $('#stSub').textContent = nx ? `${nx[0] - streak} more day${nx[0] - streak > 1 ? 's' : ''} to: ${nx[1].toLowerCase()}.` : 'Every reward is yours. Keep it alive.';
  $('#rew').innerHTML = MIL.map(([n, t]) => `<div class="rw${streak >= n ? ' ok' : ''}"><i>${streak >= n ? '✓' : n}</i><span>${t}</span><small>${streak >= n ? 'UNLOCKED' : 'DAY ' + n}</small></div>`).join('');
  const start = today - ((streak - 1) % 7);
  $('#week').innerHTML = Array.from({ length: 7 }, (_, i) => { const d = start + i; return `<div class="wd${visits.includes(d) ? ' on' : ''}${d === today ? ' today' : ''}${[2, 3, 5, 7].includes(d - (today - streak + 1) + 1) ? ' gift' : ''}">${fmtD(d, { weekday: 'narrow' })}<b>${dateOf(d).getDate()}</b></div>`; }).join('');
}
renderStreak();
$('#streakBtn').onclick = () => $('#yourday').scrollIntoView({ behavior: 'smooth' });

// ---------- scratch card ----------
(() => {
  const pk = perkOf(today), wrap = $('#scr'), cv = $('#scv'), ctx = cv.getContext('2d');
  $('#pz').textContent = pk.t; $('#pzc').textContent = pk.c;
  if (scratchedToday()) { cv.classList.add('gone'); return; }
  let W, H, done = false, down = false, last = null;
  const paint = () => {
    const r = wrap.getBoundingClientRect(), dpr = devicePixelRatio || 1; W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#d9cbb3'); g.addColorStop(.5, '#efe4d0'); g.addColorStop(1, '#cbb89a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(29,26,23,.08)'; for (let x = 0; x < W; x += 12) for (let y = 0; y < H; y += 12) ctx.fillRect(x, y, 1.4, 1.4);
    ctx.fillStyle = '#1d1a17'; ctx.font = '700 12px "JetBrains Mono",monospace'; ctx.textAlign = 'center'; ctx.fillText('SCRATCH HERE ✦', W / 2, H / 2 + 4);
  };
  paint(); new ResizeObserver(() => { if (!done) paint(); }).observe(wrap);
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const scratch = (x, y) => { ctx.globalCompositeOperation = 'destination-out'; ctx.lineWidth = 38; ctx.lineCap = 'round'; ctx.beginPath(); if (last) ctx.moveTo(...last); else ctx.moveTo(x, y); ctx.lineTo(x, y); ctx.stroke(); last = [x, y]; };
  const check = () => { const d = ctx.getImageData(0, 0, cv.width, cv.height).data; let c = 0, n = 0; for (let i = 3; i < d.length; i += 64) { n++; if (d[i] === 0) c++; } if (c / n > .5) finish(); };
  const finish = () => { if (done) return; done = true; cv.classList.add('gone'); SV('scr_' + today, 1); confetti(wrap); renderNext(); heroPrice(); renderBag(); renderCal(); toast(pk.k === 'peek' ? 'Tomorrow is unlocked — look up.' : pk.t + ' — it\'s yours.'); };
  cv.addEventListener('pointerdown', e => { down = true; last = null; cv.setPointerCapture(e.pointerId); scratch(...pos(e)); });
  cv.addEventListener('pointermove', e => { if (down) scratch(...pos(e)); });
  cv.addEventListener('pointerup', () => { down = false; last = null; check(); });
})();

// ---------- daily question ----------
(() => {
  const [q, a, b] = qOf(today), mine = LS('vote_' + today), yest = LS('vote_' + (today - 1));
  $('#qq').textContent = q;
  $('#qp').textContent = mine ? 'Locked in. The winner gets restocked.' : yest ? `Yesterday you picked ${byId[yest].n}. Today:` : 'Pick one. We restock the winner.';
  $('#vote').innerHTML = [a, b].map(id => `<button data-id="${id}" class="${mine ? (mine === id ? 'on' : 'off') : ''}"><img src="${I(byId[id].im)}" alt="" loading="lazy"><span>${byId[id].n}</span></button>`).join('');
  $('#vote').onclick = e => { const bt = e.target.closest('button'); if (!bt || LS('vote_' + today)) return; SV('vote_' + today, bt.dataset.id); $$('#vote button').forEach(x => x.className = x === bt ? 'on' : 'off'); $('#qp').textContent = 'Locked in. New question tomorrow.'; taste(bt.dataset.id, 1, true); };
})();

// ---------- vault ----------
function renderVault() {
  const open = streak >= 3; $('#vault').classList.toggle('open', open);
  $('#vH').textContent = open ? 'The vault is open.' : `Opens at a 3-day streak.`;
  $('#vP').textContent = open ? 'Three pieces only streakers can buy. Tap one.' : `You're at ${streak}/3. Three pieces you won't find in the shop.`;
  $('#vM').style.width = Math.min(1, streak / 3) * 100 + '%';
  $('#vlt').innerHTML = VAULT.map(v => `<div data-id="${v.id}"><img src="${I(v.im)}" alt="" loading="lazy"></div>`).join('');
  $('#vlt').onclick = e => { const d = e.target.closest('[data-id]'); if (!d) return; open ? openSheet(d.dataset.id) : toast(`Locked — ${3 - streak} more day${3 - streak > 1 ? 's' : ''} of streak.`); };
}
renderVault();

// ---------- taste profile ----------
let prof = LS('prof') || { c: {}, t: {}, n: 0 }, swiped = new Set(LS('swiped') || []);
function taste(id, dir, silent) { const p = byId[id]; if (!p || !p.t) return; const w = dir > 0 ? 1 : -.6; prof.c[p.c] = (prof.c[p.c] || 0) + w; prof.t[p.t] = (prof.t[p.t] || 0) + w; prof.n++; SV('prof', prof); if (!silent) { swiped.add(id); SV('swiped', [...swiped]); } renderProf(); renderGrid(); }
const score = p => (prof.c[p.c] || 0) + .7 * (prof.t[p.t] || 0);
const matchPct = p => Math.round(50 + 49 * Math.tanh(score(p) / 2.5));
function renderProf() {
  const mx = Math.max(1, ...CATS.map(c => Math.abs(prof.c[c] || 0)));
  $('#prof').innerHTML = CATS.map(c => { const v = Math.max(0, prof.c[c] || 0) / mx; return `<div class="pb"><span>${c}</span><span class="b"><i style="width:${v * 100}%"></i></span><em>${Math.round(v * 100)}</em></div>`; }).join('');
  $('#tprog').textContent = prof.n ? `${prof.n} SIGNALS · ${prof.n < 3 ? 'KEEP GOING' : 'YOUR SHOP IS LIVE ↓'}` : 'NO SIGNALS YET';
}
// deck: 10 cards per day, skipping ones already swiped
function deckCards() { const pool = P.filter(p => !swiped.has(p.id)).sort((a, b) => hash(today + a.id) - hash(today + b.id)); return pool.slice(0, 10); }
function renderDeck() {
  $$('.sc', $('#deck')).forEach(c => c.remove());
  const cards = deckCards().slice(0, 3);
  if (!cards.length) { $('#deck').insertAdjacentHTML('afterbegin', `<div class="sc" style="display:grid;place-items:center;background:var(--card);cursor:default"><div style="text-align:center;padding:30px"><div style="font-size:44px">✦</div><b style="font-size:26px;letter-spacing:-.04em">Deck done.</b><p style="color:var(--mute);margin-top:6px">New cards tomorrow.</p></div></div>`); return; }
  cards.reverse().forEach((p, i, arr) => {
    const k = arr.length - 1 - i;
    $('#deck').insertAdjacentHTML('afterbegin', '');
    const el = document.createElement('div'); el.className = 'sc'; el.dataset.id = p.id;
    el.style.transform = `translateY(${k * 14}px) scale(${1 - k * .05})`; el.style.zIndex = 10 - k;
    el.innerHTML = `<img src="${I(p.im)}" alt="${p.n}"><span class="st y">WEAR</span><span class="st n">PASS</span><div class="cap"><b>${p.n}</b><span>${p.c.toUpperCase()} · ${money(p.p)}</span></div>`;
    $('#deck').insertBefore(el, $('.dbtn'));
    if (k === 0) drag(el);
  });
}
function drag(el) {
  let sx = 0, dx = 0, dn = false;
  el.addEventListener('pointerdown', e => { dn = true; sx = e.clientX; el.setPointerCapture(e.pointerId); el.style.transition = 'none'; });
  el.addEventListener('pointermove', e => { if (!dn) return; dx = e.clientX - sx; el.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; $('.st.y', el).style.opacity = Math.max(0, dx / 110); $('.st.n', el).style.opacity = Math.max(0, -dx / 110); });
  el.addEventListener('pointerup', () => { if (!dn) return; dn = false; el.style.transition = ''; if (Math.abs(dx) > 110) fling(el, Math.sign(dx)); else { el.style.transform = ''; $$('.st', el).forEach(s => s.style.opacity = 0); } dx = 0; });
}
function fling(el, dir) {
  el.style.transition = 'transform .5s cubic-bezier(.3,.6,.3,1), opacity .5s'; el.style.transform = `translateX(${dir * 700}px) rotate(${dir * 30}deg)`; el.style.opacity = 0;
  taste(el.dataset.id, dir); setTimeout(renderDeck, 260);
}
$('#dY').onclick = () => { const c = $$('#deck .sc[data-id]').pop(); if (c) { $('.st.y', c).style.opacity = 1; fling(c, 1); } };
$('#dN').onclick = () => { const c = $$('#deck .sc[data-id]').pop(); if (c) { $('.st.n', c).style.opacity = 1; fling(c, -1); } };
renderProf(); renderDeck();

// ---------- your shop grid ----------
function renderGrid() {
  const personal = prof.n >= 3;
  $('#eLab').textContent = personal ? 'Your shop' : 'The shop';
  $('#eH').innerHTML = personal ? `Built for you. <em class="s">Day ${dayNo(today)}.</em>` : 'Everything, <em class="s">for now.</em>';
  $('#eP').textContent = personal ? 'Sorted by how well each piece matches your taste. It changes as you swipe.' : 'Swipe a few cards above and this turns into your shop.';
  const list = personal ? [...P].sort((a, b) => score(b) - score(a)).slice(0, 12) : [...P].sort((a, b) => hash(today + a.id) - hash(today + b.id)).slice(0, 12);
  $('#grid').innerHTML = list.map(p => `<article class="card rv in" data-id="${p.id}"><div class="ph"><img src="${I(p.im)}" alt="${p.n}" loading="lazy">${personal ? `<span class="match"><i></i>${matchPct(p)}% YOU</span>` : ''}<button class="qadd" data-q aria-label="Add">+</button></div><div class="meta"><h4>${p.n}</h4><span>${money(p.p)}</span></div></article>`).join('');
}
renderGrid();
$('#grid').onclick = e => { const c = e.target.closest('.card'); if (!c) return; if (e.target.closest('[data-q]')) { const p = byId[c.dataset.id]; addToBag(p.id, p.one ? 'One size' : (LS('size') || 'M'), $('img', c)); } else openSheet(c.dataset.id); };

// ---------- mirror ----------
const ROWS = [['top', 'Top'], ['bottom', 'Bottom'], ['extra', 'Extra']];
let outfit = LS('outfit') || { top: 'stone-coat', bottom: 'wide-trouser', extra: 'day-bag' };
$('#rows').innerHTML = ROWS.map(([k, l]) => `<div class="row" data-k="${k}"><span class="rl">${l.toUpperCase()}</span><button class="ar2 l" data-m="-1">‹</button><div class="strip">${P.filter(p => p.r === k).map(p => `<div data-id="${p.id}"><img src="${I(p.im)}" alt="${p.n}" loading="lazy"></div>`).join('')}</div><button class="ar2 r" data-m="1">›</button></div>`).join('');
const goTo = (k, id, smooth = true) => { const s = $(`.row[data-k="${k}"] .strip`), it = $(`[data-id="${id}"]`, s); if (!it) return; s.style.scrollBehavior = smooth ? 'smooth' : 'auto'; s.scrollLeft = it.offsetLeft - (s.clientWidth - it.clientWidth) / 2; mark(k, id); };
function mark(k, id) { outfit[k] = id; SV('outfit', outfit); $$(`.row[data-k="${k}"] .strip > div`).forEach(d => d.classList.toggle('on', d.dataset.id === id)); renderOutfit(); }
$$('.row').forEach(r => {
  const k = r.dataset.k, s = $('.strip', r); let t;
  s.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { const c = s.scrollLeft + s.clientWidth / 2; let best, bd = 1e9; $$(':scope > div', s).forEach(d => { const dd = Math.abs(d.offsetLeft + d.clientWidth / 2 - c); if (dd < bd) { bd = dd; best = d; } }); if (best && best.dataset.id !== outfit[k]) mark(k, best.dataset.id); }, 90); }, { passive: true });
  r.onclick = e => { const m = e.target.closest('[data-m]'), d = e.target.closest('.strip > div'); const items = $$(':scope > div', s).map(x => x.dataset.id), i = items.indexOf(outfit[k]);
    if (m) goTo(k, items[(i + +m.dataset.m + items.length) % items.length]); else if (d) goTo(k, d.dataset.id); };
});
function renderOutfit() {
  const ps = ROWS.map(([k]) => byId[outfit[k]]).filter(Boolean);
  $('#olist').innerHTML = ps.map(p => `<div><span>${p.n}</span><span>${money(p.p)}</span></div>`).join('');
  $('#otot').textContent = money(ps.reduce((a, p) => a + p.p, 0));
  const saved = LS('closet') || []; $('#oName').textContent = 'Outfit ' + String(saved.length + 1).padStart(2, '0');
  $('#closet').innerHTML = saved.map((o, i) => `<div class="ot" data-i="${i}" title="Outfit ${i + 1}">${ROWS.map(([k]) => `<img src="${I(byId[o[k]].im)}" alt="">`).join('')}</div>`).join('');
}
$('#oSave').onclick = () => { const c = LS('closet') || []; if (c.some(o => ROWS.every(([k]) => o[k] === outfit[k]))) return toast('Already in your closet.'); c.unshift({ ...outfit }); SV('closet', c.slice(0, 12)); renderOutfit(); toast('Saved to your closet ♡'); };
$('#closet').onclick = e => { const o = e.target.closest('.ot'); if (!o) return; const c = (LS('closet') || [])[+o.dataset.i]; ROWS.forEach(([k]) => goTo(k, c[k])); };
$('#oAdd').onclick = () => { ROWS.forEach(([k], i) => { const p = byId[outfit[k]]; setTimeout(() => addToBag(p.id, p.one ? 'One size' : (LS('size') || 'M'), $(`.row[data-k="${k}"] .strip > div.on img`), true), i * 150); }); setTimeout(() => toast('Outfit added — 3 pieces'), 500); };
$('#oRand').onclick = () => ROWS.forEach(([k]) => { const l = P.filter(p => p.r === k); goTo(k, l[Math.random() * l.length | 0].id); });
requestAnimationFrame(() => ROWS.forEach(([k]) => goTo(k, outfit[k], false)));
addEventListener('resize', () => ROWS.forEach(([k]) => goTo(k, outfit[k], false)));

// ---------- calendar ----------
function renderCal() {
  const days = Array.from({ length: 8 }, (_, i) => today - 5 + i);
  $('#cal').innerHTML = days.map(d => { const p = pieceOf(d), past = d < today, fut = d > today, open = d === today + 1 && peek();
    const cls = past ? 'gone' : d === today ? 'now' : open ? '' : 'lock';
    const bd = past ? (visits.includes(d) ? 'SEEN · GONE' : 'MISSED') : d === today ? 'TODAY' : open ? 'EARLY LOOK' : 'LOCKED';
    return `<div class="cd ${cls}" data-d="${d}"><div class="im"><img src="${I(p.im)}" alt="" loading="lazy"><span class="bd">${bd}</span></div><div class="inf"><b>${fut && !open ? '???' : p.n}</b><span>DAY ${dayNo(d)} · ${fmtD(d, { day: 'numeric', month: 'short' }).toUpperCase()}</span></div></div>`; }).join('');
  $$('.cd').forEach((c, i) => { c.classList.add('rv'); c.style.transitionDelay = i * 50 + 'ms'; reveal(c); });
}
renderCal();
$('#cal').onclick = e => { const c = e.target.closest('.cd'); if (!c) return; const d = +c.dataset.d, p = pieceOf(d);
  if (d < today) toast(`Day ${dayNo(d)} was the ${p.n}. It's gone.`); else if (d === today) openSheet(p.id); else if (d === today + 1 && peek()) toast(`${p.n} lands at midnight.`); else toast('Locked. Keep your streak to peek.'); };

// ---------- product sheet ----------
function openSheet(id) {
  const p = byId[id], isToday = id === tp.id, price = isToday ? todayPrice() : p.p; let sel = p.one ? 'One size' : (LS('size') || null);
  $('#sheet').innerHTML = `<div class="dh"><span class="label"><b>+</b> ${isToday ? 'Today only' : p.c}</span><button class="x" data-close>✕</button></div>
    <div class="sh-img"><img src="${I(p.im)}" alt="${p.n}"></div>
    <div class="sh-b"><h2>${p.n}</h2><div class="p">${money(price)}${isToday ? ' · gone at midnight' : ''}</div>
      ${p.one || p.c === 'Vault' && false ? '' : `<div class="label" style="margin-bottom:8px">Size</div><div class="sizes">${SZ.map(s => `<button class="${s === sel ? 'on' : ''}">${s}</button>`).join('')}</div>`}</div>
    <div class="sh-f"><button class="pill dark" id="shAdd">Add to bag · ${money(price)}</button></div>`;
  $$('#sheet .sizes button').forEach(b => b.onclick = () => { sel = b.textContent; SV('size', sel); $$('#sheet .sizes button').forEach(x => x.classList.toggle('on', x === b)); });
  $('#shAdd').onclick = () => { if (!sel) return toast('Pick a size first'); addToBag(id, sel, $('#sheet .sh-img img')); closeAll(); };
  $('#sheet [data-close]').onclick = closeAll;
  closeAll(); $('#sheet').classList.add('on'); $('#scrim').classList.add('on');
}

// ---------- bag ----------
let bag = LS('bag') || [];
function addToBag(id, sz, img, silent) { const k = id + '|' + sz, it = bag.find(b => b.k === k); it ? it.q++ : bag.push({ k, id, sz, q: 1 }); SV('bag', bag); if (img) fly(img); setTimeout(renderBag, img ? 650 : 0); if (!silent) toast(byId[id].n + ' added'); }
function fly(img) { const r = img.getBoundingClientRect(), t = $('#bagBtn').getBoundingClientRect(); if (!r.width) return; const f = img.cloneNode(); f.className = 'fly'; Object.assign(f.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); document.body.appendChild(f);
  const dx = t.left + t.width / 2 - r.left - r.width / 2, dy = t.top + t.height / 2 - r.top - r.height / 2;
  f.animate([{ transform: 'none' }, { transform: `translate(${dx * .5}px,${dy * .5 - 100}px) scale(.45) rotate(-8deg)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(.05)`, opacity: .3 }], { duration: 700, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => { f.remove(); const b = $('#bagBtn'); b.classList.add('bump'); setTimeout(() => b.classList.remove('bump'), 350); }; }
const itemPrice = b => b.id === tp.id ? todayPrice() : byId[b.id].p;
function renderBag() {
  $('#bc').textContent = bag.reduce((a, b) => a + b.q, 0);
  $('#items').innerHTML = bag.length ? bag.map(b => { const p = byId[b.id]; return `<div class="bi" data-k="${b.k}"><img src="${I(p.im)}" alt=""><div class="n"><b>${p.n}</b><span>${b.sz.toUpperCase()} · QTY ${b.q}</span></div><div class="r">${money(itemPrice(b) * b.q)}<button data-rm>Remove</button></div></div>`; }).join('') : '<div class="empty">Empty for now. Today\'s piece is waiting.</div>';
  $('#sub').textContent = money(bag.reduce((a, b) => a + itemPrice(b) * b.q, 0));
  const pk = perkToday(), perks = [pk && pk.k !== 'peek' ? '✦ ' + pk.t.toUpperCase() : '', streak >= 5 ? '✦ FREE SHIPPING ALL WEEK (STREAK)' : '', streak >= 7 ? '✦ FREE TOTE (STREAK)' : ''].filter(Boolean);
  $('#bagPerk').innerHTML = perks.join('<br>');
}
$('#items').onclick = e => { if (!e.target.closest('[data-rm]')) return; const k = e.target.closest('.bi').dataset.k; bag = bag.filter(b => b.k !== k); SV('bag', bag); renderBag(); };
$('#checkout').onclick = () => toast(bag.length ? 'Demo store — nothing is charged.' : 'Your bag is empty.');
renderBag();
$('#bagBtn').onclick = () => { closeAll(); $('#bag').classList.add('on'); $('#scrim').classList.add('on'); };
function closeAll() { $$('.drawer').forEach(d => d.classList.remove('on')); $('#scrim').classList.remove('on'); }
$('#scrim').onclick = closeAll; $$('[data-close]').forEach(b => b.onclick = closeAll);
addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });

// ---------- toast + confetti ----------
let tt; function toast(m) { $('#since').classList.remove('show'); const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); }
function confetti(el) {
  const c = document.createElement('canvas'); c.className = 'confetti'; document.body.appendChild(c); const x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const r = el.getBoundingClientRect(), cols = ['#8b7cf6', '#f0506e', '#3b6cf6', '#2fbf71', '#f6c544'];
  const ps = Array.from({ length: 90 }, () => ({ x: r.left + r.width / 2, y: r.top + r.height / 2, vx: (Math.random() - .5) * 14, vy: -Math.random() * 13 - 4, s: Math.random() * 6 + 4, c: cols[Math.random() * 5 | 0], a: Math.random() * 6, va: (Math.random() - .5) * .4 }));
  let f = 0; (function step() { x.clearRect(0, 0, c.width, c.height); ps.forEach(p => { p.vy += .45; p.x += p.vx; p.y += p.vy; p.vx *= .985; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }); if (++f < 110) requestAnimationFrame(step); else c.remove(); })();
}
if ([2, 3, 5, 7].includes(streak) && !prevVisits.includes(today)) setTimeout(() => { confetti($('#streakBtn')); toast(`🔥 ${streak}-day streak — ${MIL.find(m => m[0] === streak)[1].toLowerCase()}!`); }, 1400);

// ---------- footer ----------
$('#rem').onsubmit = e => { e.preventDefault(); e.target.innerHTML = '<span style="padding:12px 16px;color:#fff">✓ We\'ll nudge you at 9pm. (Demo — nothing is sent.)</span>'; };
$('#tt').onclick = () => { SV('off', (LS('off') || 0) + 1); location.href = location.pathname + '#top'; location.reload(); };
if (off) $('#tt').insertAdjacentHTML('afterend', `<button id="tr">Reset demo ↺</button>`);
$('#tr')?.addEventListener('click', () => { Object.keys(localStorage).filter(k => k.startsWith('od_')).forEach(k => localStorage.removeItem(k)); location.href = location.pathname; });

$$('.rv').forEach(reveal);
