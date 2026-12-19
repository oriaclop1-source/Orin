// DUNEWOOD concept store — no 3D, all interaction.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const I = n => 'img/' + n + '.jpg';
const SZ = ['XS', 'S', 'M', 'L', 'XL'];

const P = [
  { id: 'stone-coat', n: 'Stone Coat', c: 'Outerwear', p: 260, tag: 'New', d: 'A long unlined coat in brushed wool. Cut to sit over a knit.', f: 'Brushed wool, 70/30 wool–cotton. Unlined.', cols: [{ n: 'Stone', h: '#d8ccb4', im: ['coat-3', 'coat-1', 'coat-2'] }] },
  { id: 'night-leather', n: 'Night Leather Jacket', c: 'Outerwear', p: 340, d: 'Soft, heavy leather that only gets better.', f: 'Vegetable-tanned lamb leather. Cotton lining.', cols: [{ n: 'Ink', h: '#1c1b1a', im: ['leather-1', 'leather-2'] }] },
  { id: 'wind-shell', n: 'Wind Shell', c: 'Outerwear', p: 150, d: 'Packs into its own pocket. Blocks the wind, not the air.', f: 'Recycled nylon ripstop. DWR finish.', cols: [{ n: 'Sky', h: '#1f9bd7', im: ['wind-1', 'wind-2', 'wind-3'] }] },
  { id: 'field-jacket', n: 'Cotton Field Jacket', c: 'Outerwear', p: 180, d: 'A light jacket for the in-between weeks.', f: 'Washed cotton twill, horn buttons.', cols: [{ n: 'Chalk', h: '#eceae4', im: ['jacket-cotton', 'life-white'] }] },
  { id: 'salt-knit', n: 'Salt Knit', c: 'Knit & Lounge', p: 128, tag: 'Best seller', d: 'Undyed, hand-linked, heavy. The one you wear all winter.', f: 'Undyed cotton–wool, 7 gauge, 560 g.', cols: [{ n: 'Salt', h: '#efe9df', im: ['sweater-salt-1', 'sweater-salt-2', 'sweater-salt-3'] }] },
  { id: 'dune-hoodie', n: 'Dune Hoodie', c: 'Knit & Lounge', p: 98, d: 'Loopback cotton with a deep hood and a dropped shoulder.', f: 'Loopback cotton, 420 gsm.', cols: [{ n: 'Dune', h: '#b9a48c', im: ['hoodie-dune-1', 'hoodie-dune-2'] }, { n: 'Cloud', h: '#e9e7e2', im: ['hoodie-cloud-1', 'set-ash-1'] }] },
  { id: 'cloud-pant', n: 'Cloud Pant', c: 'Trousers', p: 84, d: 'The hoodie\'s other half. Wide leg, soft hem.', f: 'Loopback cotton, 420 gsm.', cols: [{ n: 'Cloud', h: '#e9e7e2', im: ['pants-cloud', 'set-ash-1'] }] },
  { id: 'wide-trouser', n: 'Wide Trouser', c: 'Trousers', p: 118, tag: 'New', d: 'High waist, a deep pleat and a long, wide leg.', f: 'Wool-blend crepe. Side pockets.', cols: [{ n: 'Bone', h: '#e8e0d0', im: ['u1', 'set1'] }] },
  { id: 'field-chino', n: 'Field Chino', c: 'Trousers', p: 96, d: 'A straight chino in a washed, dry cotton.', f: 'Garment-washed cotton twill.', cols: [{ n: 'Khaki', h: '#c7b48d', im: ['chino'] }] },
  { id: 'garment-tee', n: 'Garment-Dyed Tee', c: 'Tees', p: 38, d: 'Dyed after sewing, so every one is a little different.', f: 'Heavy jersey, 240 gsm.', cols: [{ n: 'Olive', h: '#6e8a5a', im: ['tee-olive'] }, { n: 'Sea', h: '#2f9a83', im: ['tee-sea'] }, { n: 'Stone', h: '#6f7a74', im: ['tee-stone'] }] },
  { id: 'studio-tee', n: 'Studio Tee', c: 'Tees', p: 40, d: 'A clean white tee with a sturdy collar.', f: 'Combed cotton, 220 gsm.', cols: [{ n: 'White', h: '#ffffff', im: ['c-tee', 'life-white'] }] },
  { id: 'ringer-tee', n: 'Ringer Tee', c: 'Tees', p: 42, d: 'Contrast collar and cuffs. Pocket on the chest.', f: 'Slub cotton jersey.', cols: [{ n: 'White', h: '#f4f4f2', im: ['ringer-1', 'ringer-2'] }, { n: 'Red', h: '#d8262c', im: ['ringer-red'] }] },
  { id: 'breton', n: 'Breton Stripe Tee', c: 'Tees', p: 48, d: 'Twenty-one stripes. Heavy enough to wear alone.', f: 'Cotton jersey, 230 gsm.', cols: [{ n: 'Navy', h: '#1d2433', im: ['stripe-1', 'stripe-2', 'stripe-3'] }] },
  { id: 'linen-tee', n: 'Linen Tee', c: 'Tees', p: 54, d: 'A boxy tee in linen–cotton. Cool on hot days.', f: 'Linen–cotton 55/45.', cols: [{ n: 'Sand', h: '#e3d5bf', im: ['shirt-linen'] }] },
  { id: 'studio-shirt', n: 'Studio Shirt', c: 'Shirts', p: 92, d: 'Band collar, short sleeve, crisp.', f: 'Cotton poplin.', cols: [{ n: 'White', h: '#ffffff', im: ['shirt-white-1', 'shirt-white-2'] }] },
  { id: 'wadi-shirt', n: 'Wadi Shirt', c: 'Shirts', p: 110, tag: 'Low stock', d: 'A textured jacquard shirt in deep clay.', f: 'Cotton jacquard.', cols: [{ n: 'Clay', h: '#8d2a22', im: ['wadi-1', 'wadi-2'] }] },
  { id: 'oasis-shirt', n: 'Oasis Shirt', c: 'Shirts', p: 86, d: 'Sleeveless, loose and light.', f: 'Washed linen.', cols: [{ n: 'Sage', h: '#5f6b45', im: ['oasis-1', 'oasis-2'] }] },
  { id: 'day-bag', n: 'Day Bag', c: 'Accessories', p: 190, d: 'Fits a laptop, a jumper and a lunch.', f: 'Full-grain leather, brass hardware.', one: 1, cols: [{ n: 'Black', h: '#151515', im: ['bag', 'backpack'] }] },
  { id: 'roll-pack', n: 'Roll Pack', c: 'Accessories', p: 160, d: 'A roll-top backpack in waxed leather.', f: 'Waxed leather, cotton lining.', one: 1, cols: [{ n: 'Black', h: '#151515', im: ['backpack'] }] },
  { id: 'brim-hat', n: 'Wide Brim Hat', c: 'Accessories', p: 72, d: 'Wool felt, a firm brim and a thin band.', f: 'Wool felt.', one: 1, cols: [{ n: 'Tobacco', h: '#5a3622', im: ['hat-1'] }] },
  { id: 'night-runner', n: 'Night Runner', c: 'Accessories', p: 140, d: 'A knit runner with a soft sole.', f: 'Recycled knit upper, foam sole.', one: 1, cols: [{ n: 'Black', h: '#111', im: ['sneaker'] }] },
];
const byId = Object.fromEntries(P.map(p => [p.id, p]));
// deterministic stock: some sizes sold out / low
const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const stock = (p, s) => { if (p.one) return 9; const h = hash(p.id + s) % 11; return h === 0 ? 0 : h < 3 ? h : 9; };

const CATS = [
  { n: 'Outerwear', im: 'coat-1', cls: 'w2 h2' }, { n: 'Knit & Lounge', im: 'p3', cls: 'h2' }, { n: 'Tees', im: 'c-tee', cls: '' },
  { n: 'Shirts', im: 'camp1', cls: '' }, { n: 'Trousers', im: 'set1', cls: 'w2' }, { n: 'Accessories', im: 'bag', cls: 'w2' },
];
const EDITS = [
  { n: 'The Dune <em>Edit</em>', k: '21 pieces · sand & stone', im: 'hero', f: 'All' },
  { n: 'Salt <em>Season</em>', k: 'Knit & lounge · drop 04', im: 'sweater-salt-2', f: 'Knit & Lounge' },
  { n: 'Night <em>Shift</em>', k: 'Leather & black', im: 'life-coat-dark', f: 'Outerwear' },
  { n: 'Field <em>Notes</em>', k: 'Tees & shirts for heat', im: 'field', f: 'Tees' },
];
const LOOK = [
  { id: 'stone-coat', x: 30, y: 30 }, { id: 'studio-tee', x: 52, y: 22 }, { id: 'wide-trouser', x: 66, y: 60 }, { id: 'day-bag', x: 41, y: 68 },
];
const FAQ = [
  ['How fast is shipping?', 'Two to four working days. Free over $150.'],
  ['What if it doesn\'t fit?', 'Send it back within 30 days. Returns are free.'],
  ['How do I find my size?', 'Use the Fit Finder above. It takes three taps and sets your size across the store.'],
  ['Can I send it as a gift?', 'Yes. Gift wrap and a handwritten note are free on every order.'],
  ['Is this a real store?', 'No. DUNEWOOD is a concept store built as a demo. Nothing is charged.'],
];

// ---------- state ----------
const LS = k => { try { return JSON.parse(localStorage.getItem('dw_' + k)) } catch (e) { return null } };
const SV = (k, v) => { try { localStorage.setItem('dw_' + k, JSON.stringify(v)) } catch (e) { } };
let bag = LS('bag') || [], wish = new Set(LS('wish') || []), recent = LS('recent') || [], mySize = LS('size'), giftWrap = LS('gw') || false;
const colorSel = {};
const money = v => '$' + v.toLocaleString('en-US');

// ---------- reveal ----------
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
const reveal = el => io.observe(el);
addEventListener('load', () => document.body.classList.add('loaded'));
setTimeout(() => document.body.classList.add('loaded'), 900);

// header hides on scroll down
let ly = 0; addEventListener('scroll', () => { const y = scrollY; $('#hdr').classList.toggle('hide', y > 300 && y > ly && !document.body.classList.contains('lock')); ly = y; }, { passive: true });

// ---------- countdown ----------
const dropAt = (() => { let t = LS('drop'); if (!t || t < Date.now()) { t = Date.now() + (2 * 3600 + 14 * 60 + 33) * 1000; SV('drop', t); } return t; })();
const tick = () => { let s = Math.max(0, (dropAt - Date.now()) / 1000 | 0); const h = s / 3600 | 0, m = (s % 3600) / 60 | 0; s %= 60; $('#cd').innerHTML = [h, m, s].map(v => '<span>' + String(v).padStart(2, '0') + '</span>').join(':'); };
tick(); setInterval(tick, 1000);
$('#notify').onclick = e => { e.target.textContent = '✓ We\'ll email you'; e.target.classList.add('ok'); };

// ---------- bento ----------
$('#bento').innerHTML = CATS.map(c => `<div class="bt ${c.cls} rv" data-c="${c.n}"><img src="${I(c.im)}" alt="" loading="lazy"><span class="c">${P.filter(p => p.c === c.n).length} PIECES</span><h3>${c.n}</h3><span class="go">↗</span></div>`).join('');
$$('.bt').forEach((b, i) => { b.style.transitionDelay = i * 70 + 'ms'; reveal(b); b.onclick = () => { setFilter(b.dataset.c); $('#shop').scrollIntoView({ behavior: 'smooth' }); }; });

// ---------- grid ----------
let filt = 'All', sortBy = 'f';
const fl = ['All', ...CATS.map(c => c.n)];
$('#filters').innerHTML = fl.map(f => `<button class="chip${f === 'All' ? ' on' : ''}" data-f="${f}">${f}</button>`).join('') + `<select class="sort" id="sort" aria-label="Sort"><option value="f">Featured</option><option value="lo">Price ↑</option><option value="hi">Price ↓</option></select>`;
$$('#filters .chip').forEach(b => b.onclick = () => setFilter(b.dataset.f));
$('#sort').onchange = e => { sortBy = e.target.value; renderGrid(); };
function setFilter(f) { filt = f; $$('#filters .chip').forEach(b => b.classList.toggle('on', b.dataset.f === f)); renderGrid(); }

const heartSvg = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
function stockChip(p) { if (p.one) return '<span class="stock ok">IN STOCK</span>'; if (!mySize) return ''; const s = stock(p, mySize); return s === 0 ? `<span class="stock">${mySize} SOLD OUT</span>` : `<span class="stock ok">${mySize} IN STOCK</span>`; }
function card(p) {
  const ci = colorSel[p.id] || 0, col = p.cols[ci], a = col.im[0], b = col.im[1] || p.cols[(ci + 1) % p.cols.length].im[0];
  const low = !p.one && mySize && stock(p, mySize) > 0 && stock(p, mySize) < 3;
  return `<article class="card rv" data-id="${p.id}">
    <div class="ph" data-open>${p.tag || low ? `<span class="tag${p.tag === 'Low stock' || low ? ' low' : ''}">${low ? 'ONLY ' + stock(p, mySize) + ' IN ' + mySize : p.tag.toUpperCase()}</span>` : ''}
      <img class="a" src="${I(a)}" alt="${p.n}" loading="lazy">${b !== a ? `<img class="b" src="${I(b)}" alt="" loading="lazy">` : ''}
      <button class="heart${wish.has(p.id) ? ' on' : ''}" data-h aria-label="Save">${heartSvg}</button>
      <button class="qa" data-q>+ Quick add${p.one ? '' : ' · ' + (mySize || 'M')}</button></div>
    <div class="meta"><h4>${p.n}</h4><span class="p">${money(p.p)}</span></div>
    <div class="sw">${p.cols.length > 1 ? p.cols.map((c, i) => `<button data-sw="${i}" class="${i === ci ? 'on' : ''}" style="background:${c.h}" aria-label="${c.n}"></button>`).join('') : `<span class="mono" style="font-size:10px;color:var(--mute)">${col.n}</span>`}${stockChip(p)}</div>
  </article>`;
}
function renderGrid() {
  let list = P.filter(p => filt === 'All' || p.c === filt);
  if (sortBy === 'lo') list = [...list].sort((a, b) => a.p - b.p); if (sortBy === 'hi') list = [...list].sort((a, b) => b.p - a.p);
  const g = $('#grid'); g.innerHTML = list.map(card).join('');
  $$('.card', g).forEach((c, i) => { c.style.transitionDelay = (i % 4) * 60 + 'ms'; reveal(c); });
}
renderGrid();
$('#grid').addEventListener('click', e => {
  const c = e.target.closest('.card'); if (!c) return; const p = byId[c.dataset.id];
  if (e.target.closest('[data-h]')) return toggleWish(p.id, e.target.closest('[data-h]'));
  if (e.target.closest('[data-q]')) { const sz = p.one ? 'One size' : pickSize(p); if (!sz) return openPV(p.id, c.querySelector('img.a')); return addToBag(p.id, colorSel[p.id] || 0, sz, c.querySelector('img.a')); }
  const sw = e.target.closest('[data-sw]');
  if (sw) { colorSel[p.id] = +sw.dataset.sw; const n = document.createElement('div'); n.innerHTML = card(p); const nc = n.firstElementChild; nc.classList.add('in'); c.replaceWith(nc); return; }
  if (e.target.closest('[data-open]')) openPV(p.id, c.querySelector('img.a'));
});
function pickSize(p) { const want = mySize || 'M'; if (stock(p, want) > 0) return want; return null; }

// ---------- wishlist ----------
function toggleWish(id, el) { wish.has(id) ? wish.delete(id) : wish.add(id); SV('wish', [...wish]); $$(`[data-id="${id}"] .heart, .pvi .heart`).forEach(h => { h.classList.toggle('on', wish.has(id)); }); if (el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } updWish(); }
function updWish() { $('#wc').textContent = wish.size || ''; }
updWish();
$('#wishBtn').onclick = () => { if (!wish.size) return toast('Tap ♡ on anything to save it', 0); openSearch([...wish].map(id => byId[id]), 'Saved'); };

// ---------- bag ----------
function addToBag(id, ci, sz, imgEl, silent) {
  const key = id + '|' + ci + '|' + sz, it = bag.find(b => b.k === key);
  it ? it.q++ : bag.push({ k: key, id, ci, sz, q: 1 });
  SV('bag', bag); if (imgEl) fly(imgEl); setTimeout(renderBag, imgEl ? 650 : 0);
  if (!silent) toast(`${byId[id].n}${sz !== 'One size' ? ' · ' + sz : ''} added`, 1);
}
function fly(img) {
  const r = img.getBoundingClientRect(), t = $('#bagBtn').getBoundingClientRect(), f = img.cloneNode();
  f.className = 'fly'; Object.assign(f.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); document.body.appendChild(f);
  const dx = t.left + t.width / 2 - (r.left + r.width / 2), dy = t.top + t.height / 2 - (r.top + r.height / 2);
  f.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx * .5}px,${dy * .5 - 120}px) scale(.45) rotate(-8deg)`, opacity: 1, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(.06)`, opacity: .4 }], { duration: 700, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => { f.remove(); const b = $('#bagBtn'); b.classList.add('bump'); setTimeout(() => b.classList.remove('bump'), 350); };
  $('#hdr').classList.remove('hide');
}
function renderBag() {
  const n = bag.reduce((a, b) => a + b.q, 0), sub = bag.reduce((a, b) => a + b.q * byId[b.id].p, 0);
  $('#bc').textContent = n; $('#sub').textContent = money(sub);
  $('#items').innerHTML = bag.length ? bag.map(b => { const p = byId[b.id], c = p.cols[b.ci]; return `<div class="bi" data-k="${b.k}"><img src="${I(c.im[0])}" alt=""><div class="n"><b>${p.n}</b><span>${c.n.toUpperCase()} · ${b.sz.toUpperCase()}</span><div class="q"><button data-d="-1" aria-label="Less">−</button><em>${b.q}</em><button data-d="1" aria-label="More">+</button></div></div><span class="pr">${money(p.p * b.q)}</span></div>`; }).join('')
    : '<div class="empty"><b>Your bag is empty.</b>Start with the Dune Edit.</div>';
  const pct = Math.min(1, sub / 250);
  $('#pf').style.width = pct * 100 + '%'; $('#m1').classList.toggle('ok', sub >= 150); $('#m2').classList.toggle('ok', sub >= 250);
  $('#progT').innerHTML = sub >= 250 ? '<b>Free shipping + a free tote.</b> Nice.' : sub >= 150 ? `Free shipping unlocked. <b>${money(250 - sub)}</b> more for a free tote.` : sub ? `<b>${money(150 - sub)}</b> away from free shipping.` : 'Free shipping from <b>$150</b>. Free tote from <b>$250</b>.';
  $('#gwt').classList.toggle('on', giftWrap);
}
$('#items').onclick = e => { const d = e.target.closest('[data-d]'); if (!d) return; const k = e.target.closest('.bi').dataset.k, it = bag.find(b => b.k === k); it.q += +d.dataset.d; if (it.q <= 0) bag = bag.filter(b => b !== it); SV('bag', bag); renderBag(); };
$('#gw').onclick = () => { giftWrap = !giftWrap; SV('gw', giftWrap); renderBag(); };
$('#checkout').onclick = () => toast(bag.length ? 'Demo store — nothing is charged.' : 'Add something first.', 0);
renderBag();
const openBag = () => { closeAll(); $('#toast').classList.remove('on'); $('#bag').classList.add('on'); $('#scrim').classList.add('on'); document.body.classList.add('lock'); };
$('#bagBtn').onclick = openBag; $('#tb').onclick = openBag;
function closeAll() { $('#bag').classList.remove('on'); $('#scrim').classList.remove('on'); document.body.classList.remove('lock'); closeSearch(); }
$('#scrim').onclick = closeAll; $$('[data-close]').forEach(b => b.onclick = closeAll);

let tt; function toast(msg, withBtn) { $('#tt').textContent = msg; $('#tb').style.display = withBtn ? '' : 'none'; $('#toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('#toast').classList.remove('on'), 2600); }

// ---------- product view (View Transition morph) ----------
let cur = null;
function vt(fn) { if (document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches) return document.startViewTransition(fn); fn(); }
function openPV(id, fromImg, ci) {
  const p = byId[id]; ci = ci ?? (colorSel[id] || 0);
  recent = [id, ...recent.filter(r => r !== id)].slice(0, 10); SV('recent', recent); renderRecent();
  if (fromImg && fromImg.classList.contains('a')) { const b = fromImg.parentElement.querySelector('img.b'); if (b && getComputedStyle(b).opacity > .5) fromImg = b; }
  if (fromImg) fromImg.style.viewTransitionName = 'pimg';
  vt(() => { if (fromImg) fromImg.style.viewTransitionName = ''; renderPV(p, ci); $('#pv').classList.add('on'); document.body.style.overflow = 'hidden'; $('#pv').scrollTop = 0; });
  cur = { id, from: fromImg };
  history.pushState({ pv: id }, '', '#p/' + id);
}
function closePV(fromPop) {
  if (!cur) return; const back = cur.from && document.contains(cur.from) ? cur.from : null; const mi = $('#mainImg');
  if (mi && !back) mi.style.viewTransitionName = '';
  vt(() => { $('#pv').classList.remove('on'); document.body.style.overflow = ''; if (mi) mi.style.viewTransitionName = ''; if (back) back.style.viewTransitionName = 'pimg'; })?.finished?.then(() => { if (back) back.style.viewTransitionName = ''; });
  cur = null; if (!fromPop && location.hash.startsWith('#p/')) history.back();
}
addEventListener('popstate', () => { if (cur) closePV(true); else if (location.hash.startsWith('#p/')) { const id = location.hash.slice(3); if (byId[id]) openPV(id); } });
$('#pvx').onclick = () => closePV();

function renderPV(p, ci) {
  const col = p.cols[ci]; let sel = p.one ? 'One size' : (mySize && stock(p, mySize) > 0 ? mySize : null);
  const pair = P.filter(q => q.id !== p.id && q.c !== p.c).sort((a, b) => hash(p.id + a.id) - hash(p.id + b.id)).slice(0, 3);
  $('#pv').innerHTML = `<div class="pvin">
   <div class="pvg"><div class="thumbs">${col.im.map((m, i) => `<button class="${i ? '' : 'on'}" data-t="${m}"><img src="${I(m)}" alt=""></button>`).join('')}</div>
     <div class="main" id="mainImg" style="view-transition-name:pimg"><img src="${I(col.im[0])}" alt="${p.n}"></div></div>
   <div class="pvi"><div class="label"><b>+</b> ${p.c}</div><h1>${p.n}</h1><div class="pr">${money(p.p)}</div><p class="ds">${p.d}</p>
     <div class="blk"><div class="t"><span>Colour — ${col.n}</span></div><div class="cols">${p.cols.map((c, i) => `<button class="${i === ci ? 'on' : ''}" data-c="${i}"><i style="background:${c.h}"></i>${c.n}</button>`).join('')}</div></div>
     <div class="blk"><div class="t"><span>Size</span>${p.one ? '' : `<a data-fit>${mySize ? 'Your size: ' + mySize + ' · change' : 'Find my size →'}</a>`}</div>
       <div class="sizes${p.one ? ' one' : ''}">${p.one ? '<button class="on">One size</button>' : SZ.map(s => `<button data-s="${s}" class="${stock(p, s) === 0 ? 'out' : ''}${s === sel ? ' on' : ''}">${s}${s === mySize ? '<span class="yf">YOUR FIT</span>' : ''}</button>`).join('')}</div>
       <div class="sinfo" id="sinfo"></div></div>
     <div class="add"><button class="pill dark" id="pvAdd">Add to bag · ${money(p.p)}</button><button class="heart${wish.has(p.id) ? ' on' : ''}" id="pvH" aria-label="Save">${heartSvg}</button></div>
     <div class="acc"><details open><summary>Fabric</summary><p>${p.f}</p></details><details><summary>Fit</summary><p>${p.one ? 'One size.' : 'True to size. Model is 185 cm and wears M. Not sure? The Fit Finder takes three taps.'}</p></details><details><summary>Shipping & returns</summary><p>Free shipping over $150. Free returns within 30 days.</p></details></div>
     <div class="ctl"><div class="label" style="margin-bottom:12px"><b>+</b> Wear it with</div><div class="row">${pair.map(q => `<div class="rc" data-go="${q.id}"><img src="${I(q.cols[0].im[0])}" alt=""><b>${q.n}</b><span>${money(q.p)}</span></div>`).join('')}</div></div>
   </div></div>
   <div class="sticky"><img src="${I(col.im[0])}" alt=""><div class="n">${p.n}<span id="stS">${sel ? sel + ' · ' : ''}${money(p.p)}</span></div><button class="pill dark" id="stAdd">Add to bag</button></div>`;
  const info = () => { const el = $('#sinfo'); if (p.one) { el.textContent = 'In stock · ships in 2–4 days'; return; } if (!sel) { el.textContent = 'Pick a size'; el.className = 'sinfo'; return; } const s = stock(p, sel); el.textContent = s < 3 ? `Only ${s} left in ${sel}` : `${sel} in stock · ships in 2–4 days`; el.className = 'sinfo' + (s < 3 ? ' low' : ''); $('#stS').textContent = sel + ' · ' + money(p.p); };
  info();
  $$('#pv .sizes [data-s]').forEach(b => b.onclick = () => { if (b.classList.contains('out')) { toast(`${b.dataset.s} is sold out — we'll email you`, 0); return; } sel = b.dataset.s; $$('#pv .sizes button').forEach(x => x.classList.toggle('on', x === b)); info(); });
  $$('#pv .thumbs button').forEach(b => b.onclick = () => { $$('#pv .thumbs button').forEach(x => x.classList.toggle('on', x === b)); $('#mainImg img').src = I(b.dataset.t); });
  $$('#pv .cols [data-c]').forEach(b => b.onclick = () => { colorSel[p.id] = +b.dataset.c; renderPV(p, +b.dataset.c); renderGrid(); });
  const add = () => { if (!sel) { toast('Pick a size first', 0); $('#pv .sizes').animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 300 }); return; } addToBag(p.id, ci, sel, $('#mainImg img')); };
  $('#pvAdd').onclick = add; $('#stAdd').onclick = add;
  $('#pvH').onclick = e => toggleWish(p.id, e.currentTarget);
  $('#pv [data-fit]')?.addEventListener('click', () => { closePV(); setTimeout(() => $('#fit').scrollIntoView({ behavior: 'smooth' }), 400); });
  $$('#pv [data-go]').forEach(r => r.onclick = () => { const q = byId[r.dataset.go]; renderPV(q, 0); cur.id = q.id; recent = [q.id, ...recent.filter(x => x !== q.id)].slice(0, 10); SV('recent', recent); renderRecent(); $('#pv').scrollTo({ top: 0, behavior: 'smooth' }); history.replaceState({ pv: q.id }, '', '#p/' + q.id); });
  // zoom lens on main image
  const m = $('#mainImg'), mi = $('img', m);
  m.onmousemove = e => { const r = m.getBoundingClientRect(); mi.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; };
  m.onclick = () => m.classList.toggle('z'); m.onmouseleave = () => m.classList.remove('z');
}

// ---------- recently viewed ----------
function renderRecent() { const r = recent.filter(id => byId[id]); $('#recentSec').classList.toggle('on', r.length > 0); $('#recent').innerHTML = r.map(id => { const p = byId[id]; return `<div class="rc" data-id="${id}"><img src="${I(p.cols[0].im[0])}" alt="" loading="lazy"><b>${p.n}</b><span>${money(p.p)}</span></div>`; }).join(''); }
$('#recent').onclick = e => { const r = e.target.closest('.rc'); if (r) openPV(r.dataset.id, $('img', r)); };
renderRecent();

// ---------- shop the look ----------
const lkSel = new Set(LOOK.map(l => l.id));
$('#lkimg').insertAdjacentHTML('beforeend', LOOK.map((l, i) => `<button class="hs" data-id="${l.id}" style="left:${l.x}%;top:${l.y}%" aria-label="${byId[l.id].n}">${i + 1}</button>`).join(''));
function renderLook() {
  $('#lklist').innerHTML = LOOK.map((l, i) => { const p = byId[l.id]; return `<div class="li" data-id="${l.id}"><img src="${I(p.cols[0].im[0])}" alt=""><div class="n"><b>${i + 1}. ${p.n}</b><span>${money(p.p)}${p.one ? '' : ' · ' + (mySize || 'M')}</span></div><span class="ck${lkSel.has(l.id) ? ' on' : ''}" data-ck>✓</span></div>`; }).join('');
  const t = [...lkSel].reduce((a, id) => a + byId[id].p, 0); $('#lkTot').textContent = money(t); $('#addLook span').textContent = lkSel.size ? `Add the look (${lkSel.size})` : 'Pick a piece';
}
renderLook();
const hl = id => { $$('.hs').forEach(h => h.classList.toggle('on', h.dataset.id === id)); $$('.li').forEach(h => h.classList.toggle('on', h.dataset.id === id)); };
$('#lklist').addEventListener('mouseover', e => { const li = e.target.closest('.li'); if (li) hl(li.dataset.id); });
$('#lklist').addEventListener('mouseleave', () => hl(null));
$('#lklist').onclick = e => { const li = e.target.closest('.li'); if (!li) return; if (e.target.closest('[data-ck]')) { lkSel.has(li.dataset.id) ? lkSel.delete(li.dataset.id) : lkSel.add(li.dataset.id); renderLook(); hl(li.dataset.id); } else openPV(li.dataset.id, $('img', li)); };
$$('.hs').forEach(h => { h.onmouseenter = () => hl(h.dataset.id); h.onclick = () => { hl(h.dataset.id); $(`.li[data-id="${h.dataset.id}"]`).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }; });
$('#addLook').onclick = () => { if (!lkSel.size) return; let i = 0; for (const id of lkSel) { const p = byId[id]; const sz = p.one ? 'One size' : (stock(p, mySize || 'M') ? (mySize || 'M') : SZ.find(s => stock(p, s))); setTimeout(() => addToBag(id, 0, sz, $(`.li[data-id="${id}"] img`), true), i++ * 140); } setTimeout(() => toast(`The look — ${lkSel.size} pieces added`, 1), 700); };

// ---------- fit finder ----------
const fit = { h: 176, b: 1, p: 1 };
function calcSize() { const sc = (fit.h - 150) / 10 + fit.b * .9 + (fit.p - 1) * .8; const i = sc < 1.4 ? 0 : sc < 2.6 ? 1 : sc < 3.8 ? 2 : sc < 5 ? 3 : 4; const edge = Math.abs(sc - [1.4, 2.6, 3.8, 5][Math.min(i, 3)]) < .3; return { s: SZ[i], edge, next: SZ[Math.min(4, i + 1)] }; }
function updFit(step) {
  const ft = Math.round(fit.h / 2.54), fo = `${fit.h} cm · ${Math.floor(ft / 12)}'${ft % 12}"`; $('#fho').textContent = fo;
  const r = calcSize(), el = $('#fsz'); if (el.textContent !== r.s) { el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip'); }
  el.textContent = r.s; $('#useSize').innerHTML = `Use ${r.s} <span class="ar">✓</span>`;
  const feel = ['a close fit', 'a true fit', 'room to move'][fit.p];
  $('#fdesc').innerHTML = `<b>You're an ${r.s}.</b>${r.edge ? `Between ${r.s} and ${r.next} — ${r.s} gives you ${feel}.` : `For ${feel} across tops and outerwear.`}`;
  if (step != null) $$('.steps i').forEach((s, i) => s.classList.toggle('on', i <= step));
}
$('#fh').oninput = e => { fit.h = +e.target.value; updFit(0); };
$$('.opts').forEach(g => g.onclick = e => { const b = e.target.closest('.opt'); if (!b) return; $$('.opt', g).forEach(x => x.classList.toggle('on', x === b)); fit[g.dataset.k] = +b.dataset.v; updFit(g.dataset.k === 'b' ? 1 : 2); });
updFit();
$('#useSize').onclick = () => { mySize = calcSize().s; SV('size', mySize); applySize(); toast(`Size ${mySize} set across the store`, 0); };
function applySize() { const c = $('#sizeChip'); c.classList.toggle('on', !!mySize); if (mySize) $('b', c).textContent = mySize; renderGrid(); renderLook(); }
$('#sizeChip').onclick = () => $('#fit').scrollIntoView({ behavior: 'smooth' });
applySize();

// ---------- edits index + floating image ----------
$('#idx').innerHTML = EDITS.map((e, i) => `<div class="ir" data-f="${e.f}" data-im="${I(e.im)}"><span class="no">0${i + 1}</span><h3>${e.n}</h3><span class="k">${e.k.toUpperCase()}</span><span class="a">→</span><img class="th" src="${I(e.im)}" alt="" loading="lazy"></div>`).join('');
const fl2 = $('#float'), fimg = $('img', fl2); let fx = 0, fy = 0, tx = 0, ty = 0, fOn = false;
$$('.ir').forEach((r, i) => {
  r.onmouseenter = () => { fimg.src = r.dataset.im; fl2.style.setProperty('--rot', (i % 2 ? 4 : -4) + 'deg'); fl2.classList.add('on'); fOn = true; };
  r.onmouseleave = () => { fl2.classList.remove('on'); fOn = false; };
  r.onclick = () => { setFilter(r.dataset.f); $('#shop').scrollIntoView({ behavior: 'smooth' }); };
});
addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; }, { passive: true });
(function loop() { fx += (tx - fx) * .14; fy += (ty - fy) * .14; if (fOn) fl2.style.left = fx + 'px', fl2.style.top = fy + 'px'; requestAnimationFrame(loop); })();

// ---------- material loupe ----------
const lp = $('#lp'), lens = $('#lens'), Z = 3;
function setLens(x, y) { const r = lp.getBoundingClientRect(), img = $('img', lp); x = Math.max(0, Math.min(r.width, x)); y = Math.max(0, Math.min(r.height, y));
  // background: same object-fit cover geometry, scaled Z
  const iw = img.naturalWidth || 1400, ih = img.naturalHeight || 2100, s = Math.max(r.width / iw, r.height / ih), dw = iw * s, dh = ih * s, ox = (r.width - dw) / 2, oy = (r.height - dh) / 2, L = lens.offsetWidth / 2;
  lens.style.left = x + 'px'; lens.style.top = y + 'px'; lens.style.backgroundImage = `url(${img.src})`; lens.style.backgroundSize = `${dw * Z}px ${dh * Z}px`;
  lens.style.backgroundPosition = `${-((x - ox) * Z - L)}px ${-((y - oy) * Z - L)}px`; }
let drag = false;
lp.addEventListener('pointerdown', e => { drag = true; lp.setPointerCapture(e.pointerId); const r = lp.getBoundingClientRect(); setLens(e.clientX - r.left, e.clientY - r.top); });
lp.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || drag) { const r = lp.getBoundingClientRect(); setLens(e.clientX - r.left, e.clientY - r.top); } });
addEventListener('pointerup', () => drag = false);
const initLens = () => { const r = lp.getBoundingClientRect(); setLens(r.width * .55, r.height * .45); };
$('img', lp).complete ? initLens() : $('img', lp).addEventListener('load', initLens); addEventListener('resize', initLens);

// ---------- gift studio ----------
const gbind = (inp, out, def) => { const f = () => { $(out).textContent = $(inp).value.trim() || def; if (inp === '#gMsg') $('#gc').textContent = $(inp).value.length; }; $(inp).addEventListener('input', f); };
gbind('#gTo', '#nTo', 'Maya'); gbind('#gFrom', '#nFrom', 'Ori'); gbind('#gMsg', '#nMsg', 'For the long walks. Happy birthday.');
$('#wraps').onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('#wraps button').forEach(x => x.classList.toggle('on', x === b)); $('#gr').style.setProperty('--wrap', b.dataset.w); $('#gr').style.setProperty('--rib', b.dataset.r); };
$('#giftOn').onclick = () => { giftWrap = true; SV('gw', true); renderBag(); toast('Gift wrap and your note are on the order', 1); };

// ---------- search ----------
const SUG = ['Coat', 'Knit', 'White', 'Leather', 'Under $60', 'Linen'];
$('#sugg').innerHTML = SUG.map(s => `<button class="chip" data-s="${s}">${s}</button>`).join('');
let sIdx = 0, sList = [];
function openSearch(preset, title) { closeAll(); $('#sr').classList.add('on'); $('#scrim').classList.add('on'); document.body.classList.add('lock'); const q = $('#sq'); q.value = title ? '' : q.value; q.placeholder = title ? title + ' — type to search everything' : 'Search coats, knit, tees…'; runSearch(preset); q.focus(); }
function closeSearch() { $('#sr').classList.remove('on'); }
function runSearch(preset) {
  const q = $('#sq').value.trim().toLowerCase();
  if (preset && !q) sList = preset;
  else if (!q) sList = P.slice(0, 6);
  else { const under = q.match(/under \$?(\d+)/); sList = P.filter(p => under ? p.p < +under[1] : (p.n + ' ' + p.c + ' ' + p.cols.map(c => c.n).join(' ') + ' ' + p.f).toLowerCase().includes(q)); }
  sIdx = 0; const hi = s => { if (!q || /under/.test(q)) return s; const i = s.toLowerCase().indexOf(q); return i < 0 ? s : s.slice(0, i) + '<mark>' + s.slice(i, i + q.length) + '</mark>' + s.slice(i + q.length); };
  $('#sres').innerHTML = sList.length ? sList.map((p, i) => `<div class="sitem${i ? '' : ' on'}" data-id="${p.id}"><img src="${I(p.cols[0].im[0])}" alt=""><div class="n"><b>${hi(p.n)}</b><span>${p.c} · ${p.cols.map(c => c.n).join(', ')}</span></div><span class="mono">${money(p.p)}</span></div>`).join('') : `<div class="empty"><b>Nothing for “${q}”.</b>Try “knit” or “under $60”.</div>`;
}
$('#sq').oninput = () => runSearch();
$('#sugg').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; $('#sq').value = b.dataset.s; runSearch(); $('#sq').focus(); };
$('#sres').onclick = e => { const it = e.target.closest('.sitem'); if (it) { closeAll(); openPV(it.dataset.id, null); } };
$('#sr').onclick = e => { if (e.target.id === 'sr') closeAll(); };
$('#openSearch').onclick = () => openSearch();
addEventListener('keydown', e => {
  const inField = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
  if ((e.key === '/' && !inField) || (e.key === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); openSearch(); return; }
  if (e.key === 'Escape') { if ($('#sr').classList.contains('on') || $('#bag').classList.contains('on')) closeAll(); else if (cur) closePV(); return; }
  if ($('#sr').classList.contains('on') && sList.length) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sIdx = (sIdx + (e.key === 'ArrowDown' ? 1 : -1) + sList.length) % sList.length; $$('.sitem').forEach((x, i) => x.classList.toggle('on', i === sIdx)); $$('.sitem')[sIdx].scrollIntoView({ block: 'nearest' }); }
    if (e.key === 'Enter') { const id = sList[sIdx].id; closeAll(); openPV(id, null); }
  }
});

// ---------- faq + newsletter ----------
$('#faq').innerHTML = FAQ.map(([q, a]) => `<div class="qa2"><button>${q}<i>+</i></button><div class="ans"><p>${a}</p></div></div>`).join('');
$$('.qa2 button').forEach(b => b.onclick = () => b.parentElement.classList.toggle('open'));
$('#nl').onsubmit = e => { e.preventDefault(); e.target.innerHTML = '<span style="padding:12px 16px;color:#fff">✓ You\'re on the list. (Demo — nothing is sent.)</span>'; };

$$('.rv').forEach(reveal);
if (location.hash.startsWith('#p/') && byId[location.hash.slice(3)]) { history.replaceState(null, '', location.pathname); openPV(location.hash.slice(3)); }
