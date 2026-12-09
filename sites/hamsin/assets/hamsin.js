/* HAMSIN — storefront logic: cart, search, shop filters, product page, checkout. */
(function () {
  'use strict';
  const C = window.HM_CONFIG, P = window.HM_PRODUCTS, CATS = window.HM_CATS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = (n) => C.currency + Math.round(n).toLocaleString('he-IL');
  const img = (n) => `img/${n}.jpg`;
  const byId = (id) => P.find((p) => p.id === id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('hm_' + k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('hm_' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const params = new URLSearchParams(location.search);

  /* ---------- cart ---------- */
  const Cart = {
    items: store.get('cart', []),
    save() { store.set('cart', this.items); renderCart(); },
    add(id, size, qty = 1) {
      const p = byId(id); if (!p) return;
      const stock = (p.sizes.find((x) => x.s == size) || {}).q || 0;
      const it = this.items.find((i) => i.id === id && i.size == size);
      const cur = it ? it.qty : 0;
      if (cur + qty > stock) { toast(`נשארו רק ${stock} יחידות במידה ${size}`); return false; }
      if (it) it.qty += qty; else this.items.push({ id, size: String(size), qty });
      this.save(); bump(); return true;
    },
    setQty(i, q) {
      const it = this.items[i]; if (!it) return;
      const p = byId(it.id), stock = (p.sizes.find((x) => x.s == it.size) || {}).q || 0;
      if (q > stock) { toast('אין יותר במלאי במידה הזו'); return; }
      if (q <= 0) this.items.splice(i, 1); else it.qty = q;
      this.save();
    },
    count() { return this.items.reduce((a, i) => a + i.qty, 0); },
    subtotal() { return this.items.reduce((a, i) => a + (byId(i.id)?.price || 0) * i.qty, 0); },
    clear() { this.items = []; this.save(); }
  };
  window.HM_CART = Cart;

  function bump() {
    const c = $('#cartCount'); if (!c) return;
    c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
  }

  /* ---------- overlays ---------- */
  const scrim = $('#scrim');
  let openEl = null, lastFocus = null;
  function open(el) {
    close(); openEl = el; lastFocus = document.activeElement;
    el.classList.add('open'); scrim.classList.add('on');
    document.body.style.overflow = 'hidden';
    setTimeout(() => (el.querySelector('input,button,a') || el).focus(), 60);
  }
  function close() {
    if (!openEl) return;
    openEl.classList.remove('open'); scrim.classList.remove('on');
    document.body.style.overflow = ''; openEl = null;
    if (lastFocus) lastFocus.focus();
  }
  window.HM_OPEN = open;
  scrim.addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  $$('[data-close]').forEach((b) => b.addEventListener('click', close));
  $$('[data-open]').forEach((b) => b.addEventListener('click', () => open($('#' + b.dataset.open))));

  let tt;
  function toast(html, link) {
    const t = $('#toast');
    t.innerHTML = `<span>${html}</span>` + (link ? `<a href="#" data-open-cart>${link}</a>` : '');
    t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200);
    const a = t.querySelector('[data-open-cart]');
    if (a) a.onclick = (e) => { e.preventDefault(); t.classList.remove('on'); open($('#drawer')); };
  }
  window.HM_TOAST = toast;

  /* ---------- header ---------- */
  const hdr = $('.hdr');
  addEventListener('scroll', () => hdr.classList.toggle('sc', scrollY > 10), { passive: true });
  const here = location.pathname.split('/').pop() || 'index.html';
  $$('.nav a').forEach((a) => {
    const href = a.getAttribute('href');
    if (href === here || (href.startsWith('shop.html') && here === 'shop.html' && href === 'shop.html' + location.search)) a.setAttribute('aria-current', 'page');
  });

  /* ---------- cart drawer ---------- */
  function renderCart() {
    const n = Cart.count(), sub = Cart.subtotal(), left = Math.max(0, C.freeShipFrom - sub);
    const cnt = $('#cartCount'); cnt.textContent = n; cnt.classList.toggle('on', n > 0);
    $('#drawerCount').textContent = n ? `(${n})` : '';
    $('#shipMsg').innerHTML = !n ? `משלוח חינם בהזמנה מעל ${money(C.freeShipFrom)}`
      : left ? `עוד <b>${money(left)}</b> ומגיע לך משלוח חינם` : '<b>יש! המשלוח עלינו.</b>';
    $('#shipBar').style.width = Math.min(100, (sub / C.freeShipFrom) * 100) + '%';
    const body = $('#drawerBody');
    if (!n) {
      body.innerHTML = `<div class="empty"><p>הסל עדיין ריק.</p><a class="btn line" href="shop.html">לכל המוצרים</a></div>`;
      $('#drawerFoot').hidden = true; return;
    }
    $('#drawerFoot').hidden = false;
    body.innerHTML = Cart.items.map((it, i) => {
      const p = byId(it.id); if (!p) return '';
      return `<div class="line-item"><a href="product.html?id=${p.id}"><img src="${img(p.imgs[0])}" alt="" loading="lazy"></a>
        <div><h3><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3><div class="meta">מידה ${esc(it.size)} · ${esc(p.color)}</div>
        <div class="qty"><button aria-label="הוספה" data-q="${i}" data-d="1">+</button><span>${it.qty}</span><button aria-label="הפחתה" data-q="${i}" data-d="-1">−</button></div>
        <button class="rm" data-rm="${i}">הסרה</button></div>
        <div class="price">${money(p.price * it.qty)}</div></div>`;
    }).join('');
    $('#drawerSub').textContent = money(sub);
  }
  $('#drawerBody').addEventListener('click', (e) => {
    const q = e.target.closest('[data-q]'), r = e.target.closest('[data-rm]');
    if (q) Cart.setQty(+q.dataset.q, Cart.items[+q.dataset.q].qty + +q.dataset.d);
    if (r) Cart.setQty(+r.dataset.rm, 0);
  });
  renderCart();
  addEventListener('storage', (e) => { if (e.key === 'hm_cart') { Cart.items = store.get('cart', []); renderCart(); } });

  /* ---------- product card ---------- */
  function card(p) {
    const sale = p.was ? `<span class="tag sale">חיסכון ${money(p.was - p.price)}</span>` : p.tag ? `<span class="tag">${p.tag}</span>` : '';
    const imgs = p.imgs.slice(0, 2).map((n, i) => `<img src="${img(n)}" alt="${i ? '' : esc(p.name)}" loading="lazy" width="900" height="1125">`).join('');
    const sizes = p.sizes.map((s) => `<button data-add="${p.id}" data-size="${esc(s.s)}" ${s.q ? '' : 'disabled'}>${esc(s.s)}</button>`).join('');
    return `<article class="card"><div class="mwrap"><a class="media" href="product.html?id=${p.id}">${sale}${imgs}</a>
      <div class="quick"><p>הוספה מהירה · בחרו מידה</p><div class="sz">${sizes}</div></div></div>
      <div class="info"><div><h3><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
      <div class="c"><i class="dot" style="background:${p.hex}"></i>${esc(p.color)}</div></div>
      <div class="price">${money(p.price)}${p.was ? `<s>${money(p.was)}</s>` : ''}</div></div></article>`;
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    const p = byId(b.dataset.add);
    if (Cart.add(b.dataset.add, b.dataset.size)) toast(`${esc(p.name)} · ${esc(b.dataset.size)} נוסף לסל`, 'לסל');
  });
  window.HM_CARD = card;

  /* ---------- search ---------- */
  const sIn = $('#searchInput');
  if (sIn) {
    const res = $('#searchRes');
    const run = () => {
      const q = sIn.value.trim();
      if (!q) { res.innerHTML = ''; return; }
      const hits = P.filter((p) => (p.name + ' ' + p.color + ' ' + (CATS.find((c) => c.id === p.cat)?.name || '')).includes(q));
      res.innerHTML = hits.length ? hits.slice(0, 8).map((p) => `<a href="product.html?id=${p.id}"><img src="${img(p.imgs[0])}" alt="" loading="lazy"><span>${esc(p.name)}</span><span class="price">${money(p.price)}</span></a>`).join('')
        : `<p style="color:var(--mu)">לא מצאנו "${esc(q)}". נסו "טי", "ג'ינס" או "קפוצ'ון".</p>`;
    };
    sIn.addEventListener('input', run);
    $$('#searchSugg .chip').forEach((c) => c.addEventListener('click', () => { sIn.value = c.textContent; run(); sIn.focus(); }));
  }

  /* ---------- page: home ---------- */
  const homeGrid = $('#homeGrid');
  if (homeGrid) {
    const pick = C.homePicks;
    homeGrid.innerHTML = pick.map((id) => card(byId(id))).join('');
  }
  const catGrid = $('#catGrid');
  if (catGrid) catGrid.innerHTML = CATS.map((c) => `<a class="cat" href="shop.html?c=${c.id}"><img src="${img(c.img)}" alt="" loading="lazy"><span>${c.name}</span></a>`).join('');

  /* ---------- page: shop ---------- */
  const shopGrid = $('#shopGrid');
  if (shopGrid) {
    const state = { c: params.get('c') || 'all', size: '', sort: 'feat' };
    const chips = $('#catChips');
    chips.innerHTML = [{ id: 'all', name: 'הכל' }, ...CATS].map((c) => `<button class="chip" data-c="${c.id}">${c.name}</button>`).join('');
    const sizeSel = $('#sizeSel');
    const allSizes = [...new Set(P.flatMap((p) => p.sizes.map((s) => s.s)))].filter((s) => s !== 'מידה אחת');
    const order = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
    allSizes.sort((a, b) => (isNaN(a) ? order.indexOf(a) : 100 + +a) - (isNaN(b) ? order.indexOf(b) : 100 + +b));
    sizeSel.innerHTML = '<option value="">כל המידות</option>' + allSizes.map((s) => `<option>${s}</option>`).join('');
    const draw = () => {
      let list = P.filter((p) => (state.c === 'all' || p.cat === state.c) && (!state.size || p.sizes.some((s) => s.s == state.size && s.q > 0)));
      if (state.sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
      if (state.sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
      if (state.sort === 'new') list = [...list].sort((a, b) => (b.tag === 'חדש') - (a.tag === 'חדש'));
      shopGrid.innerHTML = list.length ? list.map(card).join('') : `<p class="noresult">אין כרגע מוצרים שמתאימים לסינון. <button class="link" id="resetF">לנקות סינון</button></p>`;
      $$('.chip', chips).forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === state.c));
      const cat = CATS.find((c) => c.id === state.c);
      $('#shopTitle').textContent = cat ? cat.name : 'כל המוצרים';
      $('#shopCount').textContent = `${list.length} מוצרים`;
      document.title = `${cat ? cat.name : 'כל המוצרים'} · HAMSIN`;
      const r = $('#resetF'); if (r) r.onclick = () => { state.c = 'all'; state.size = ''; sizeSel.value = ''; sync(); };
      reveal();
    };
    const sync = () => { const u = new URL(location); state.c === 'all' ? u.searchParams.delete('c') : u.searchParams.set('c', state.c); history.replaceState(null, '', u); draw(); };
    chips.addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) { state.c = b.dataset.c; sync(); } });
    sizeSel.addEventListener('change', () => { state.size = sizeSel.value; draw(); });
    $('#sortSel').addEventListener('change', (e) => { state.sort = e.target.value; draw(); });
    draw();
  }

  /* ---------- page: product ---------- */
  const pdp = $('#pdp');
  if (pdp) {
    const p = byId(params.get('id')) || P[0];
    const cat = CATS.find((c) => c.id === p.cat);
    document.title = `${p.name} · HAMSIN`;
    $('meta[name=description]').setAttribute('content', p.desc);
    let size = p.sizes.length === 1 ? p.sizes[0].s : null;
    const sold = p.sizes.every((s) => !s.q);
    pdp.innerHTML = `
      <div class="gal">${p.imgs.map((n, i) => `<img src="${img(n)}" alt="${esc(p.name)}${i ? ' — תמונה ' + (i + 1) : ''}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} width="1200" height="1500">`).join('')}</div>
      <div class="buy">
        <nav class="crumbs"><a href="index.html">בית</a> / <a href="shop.html?c=${p.cat}">${cat.name}</a></nav>
        ${p.tag ? `<span class="eyebrow">${p.tag}</span>` : ''}
        <h1>${esc(p.name)}</h1>
        <div class="price">${money(p.price)}${p.was ? `<s>${money(p.was)}</s>` : ''}</div>
        <p class="desc">${esc(p.desc)}</p>
        <div class="opt"><div class="lbl"><span>צבע: <b>${esc(p.color)}</b></span></div><i class="dot" style="width:30px;height:30px;background:${p.hex};outline:1.5px solid var(--ink);outline-offset:3px"></i></div>
        <div class="opt" id="sizeOpt"><div class="lbl"><span>מידה: <b id="sizeLbl">${size ? esc(size) : 'בחרו מידה'}</b></span>${p.cat !== 'acc' ? '<button class="link" data-open="sizeModal" type="button">מדריך מידות</button>' : ''}</div>
          <div class="sizes">${p.sizes.map((s) => `<button type="button" data-s="${esc(s.s)}" aria-pressed="${s.s === size}" ${s.q ? '' : 'disabled title="אזל"'}>${esc(s.s)}</button>`).join('')}</div>
          <div class="low" id="lowMsg"></div>
          ${p.cat !== 'acc' ? `<div class="fit" id="fit"><button type="button" class="fit-t" id="fitT" aria-expanded="false"><i></i><span><b>לא בטוחים במידה?</b> העוזר החכם ימליץ לפי גובה ומשקל</span><em>←</em></button>
            <div class="fit-b" id="fitB" hidden>
              <label>גובה <b id="fH">175 ס״מ</b><input type="range" id="fitH" min="150" max="200" value="175"></label>
              <label>משקל <b id="fW">72 ק״ג</b><input type="range" id="fitW" min="40" max="130" value="72"></label>
              <div class="fit-c"><span>איך אוהבים שזה יושב?</span><div><button type="button" data-f="-0.5">צמוד</button><button type="button" data-f="0" aria-pressed="true">רגיל</button><button type="button" data-f="0.7">רפוי</button></div></div>
              <div class="fit-c"><span>כתפיים</span><div><button type="button" data-sh="-0.3">צרות</button><button type="button" data-sh="0" aria-pressed="true">ממוצעות</button><button type="button" data-sh="0.4">רחבות</button></div></div>
              <div class="fit-r" id="fitR" aria-live="polite"></div>
            </div></div>` : ''}</div>
        <button class="btn full" id="addBtn" ${sold ? 'disabled' : ''}>${sold ? 'אזל מהמלאי' : 'הוספה לסל · ' + money(p.price)}</button>
        <div class="trust-row"><span>משלוח חינם מעל ${money(C.freeShipFrom)}</span><span>החלפה ראשונה עלינו</span><span>יוצא תוך יום עסקים</span></div>
        <div class="acc">
          <details open><summary>על המוצר</summary><p>${esc(p.desc)}</p></details>
          <details><summary>בד וטיפול</summary><p>${esc(p.fabric)}</p></details>
          <details><summary>משלוחים והחזרות</summary><p>שליח עד הבית תוך 2–5 ימי עסקים (${money(C.shipPrice)}, חינם מעל ${money(C.freeShipFrom)}), או איסוף עצמי בתיאום. לא מתאים? החלפה או החזר תוך 14 יום, כל עוד הפריט לא נלבש והתוויות עליו.</p></details>
        </div>
      </div>`;
    const lbl = $('#sizeLbl'), low = $('#lowMsg');
    $$('.sizes button', pdp).forEach((b) => b.addEventListener('click', () => {
      size = b.dataset.s; lbl.textContent = size;
      $$('.sizes button', pdp).forEach((x) => x.setAttribute('aria-pressed', x === b));
      const q = p.sizes.find((s) => s.s == size).q;
      low.textContent = q <= 3 ? `נשארו רק ${q} במידה הזו` : '';
    }));
    const fitB = $('#fitB');
    if (fitB) {
      const pick = (sz) => { const b = $$('.sizes button', pdp).find((x) => x.dataset.s == sz); if (b && !b.disabled) b.click(); };
      const fs = { f: 0, sh: 0 };
      const ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
      const calcFit = () => {
        const h = +$('#fitH').value, w = +$('#fitW').value;
        $('#fH').textContent = h + ' ס״מ'; $('#fW').textContent = w + ' ק״ג';
        let sc = (w - 52) / 11 + (h - 165) / 15 - 0.3 + fs.f + (p.cat === 'pants' ? 0 : fs.sh);
        sc = Math.max(0, Math.min(5, sc));
        const i = Math.round(sc), frac = sc - Math.floor(sc);
        const numeric = /^\d+$/.test(p.sizes[0].s);
        const toSz = (k) => numeric ? String(28 + Math.max(0, Math.min(4, k - 1)) * 2) : ORDER[k];
        const rec = toSz(i), alt = frac > .35 && frac < .65 ? toSz(i === Math.floor(sc) ? i + 1 : i - 1) : null;
        const st = p.sizes.find((x) => x.s == rec);
        const conf = alt ? 'בין שתי מידות' : 'התאמה טובה';
        const stockMsg = !st ? 'המידה הזו לא קיימת בפריט הזה' : !st.q ? 'אזלה כרגע במלאי' : st.q <= 3 ? `נשארו רק ${st.q}` : 'במלאי';
        $('#fitR').innerHTML = `<div><span class="eyebrow">המידה המומלצת</span><strong>${rec}</strong><small>${conf}${alt && alt !== rec ? ` · ${alt} למראה ${alt > rec || ORDER.indexOf(alt) > ORDER.indexOf(rec) ? 'רפוי יותר' : 'מחויט יותר'}` : ''} · ${stockMsg}</small></div>` +
          (st && st.q ? `<button type="button" class="btn" id="fitPick">לבחור ${rec}</button>` : '');
        store.set('fit', { idx: i, h, w });
        const fp = $('#fitPick'); if (fp) fp.onclick = () => { pick(rec); toast(`נבחרה מידה ${rec}`); };
      };
      const mem = store.get('fit', null);
      if (mem) { $('#fitH').value = mem.h; $('#fitW').value = mem.w; $('#fitT span').innerHTML = `<b>העוזר זוכר אותך</b> (${mem.h} ס״מ, ${mem.w} ק״ג) — לחצו לראות את המידה בפריט הזה`; }
      $('#fitT').addEventListener('click', () => { const o = fitB.hidden; fitB.hidden = !o; $('#fitT').setAttribute('aria-expanded', o); if (o) calcFit(); });
      ['#fitH', '#fitW'].forEach((q) => $(q).addEventListener('input', calcFit));
      $$('.fit-c button', fitB).forEach((b) => b.addEventListener('click', () => {
        const k = 'f' in b.dataset ? 'f' : 'sh'; fs[k] = +b.dataset[k];
        $$('button', b.parentNode).forEach((x) => x.setAttribute('aria-pressed', x === b)); calcFit();
      }));
    }
    const add = () => {
      if (!size) { const o = $('#sizeOpt'); o.classList.remove('err-shake'); void o.offsetWidth; o.classList.add('err-shake'); low.textContent = 'רגע, איזו מידה?'; o.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
      if (Cart.add(p.id, size)) { renderCart(); open($('#drawer')); }
    };
    $('#addBtn').addEventListener('click', add);
    $$('[data-open]', pdp).forEach((b) => b.addEventListener('click', () => open($('#' + b.dataset.open))));
    const mb = $('#mbuy');
    if (mb && !sold) {
      mb.innerHTML = `<div><b style="display:block;font-size:14px">${esc(p.name)}</b><span class="price">${money(p.price)}</span></div><button class="btn">הוספה לסל</button>`;
      mb.querySelector('button').addEventListener('click', add);
      new IntersectionObserver(([e]) => mb.classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0)).observe($('#addBtn'));
    }
    const rel = P.filter((x) => x.id !== p.id && (x.cat !== p.cat)).sort(() => Math.random() - .5).slice(0, 4);
    $('#relGrid').innerHTML = rel.map(card).join('');
    const ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.name, image: p.imgs.map((n) => new URL(img(n), location.href).href), description: p.desc, brand: { '@type': 'Brand', name: 'HAMSIN' },
      offers: { '@type': 'Offer', priceCurrency: 'ILS', price: p.price, availability: sold ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock' } };
    const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(ld); document.head.appendChild(s);
  }

  /* ---------- page: checkout ---------- */
  const co = $('#checkout');
  if (co) {
    let coupon = store.get('coupon', '');
    const sumEl = $('#coSum');
    const totals = () => {
      const sub = Cart.subtotal(), disc = coupon && C.coupons[coupon] ? Math.round(sub * C.coupons[coupon]) : 0;
      const pickup = $('input[name=ship]:checked')?.value === 'pickup';
      const ship = pickup || sub - disc >= C.freeShipFrom ? 0 : C.shipPrice;
      return { sub, disc, ship, total: sub - disc + ship, pickup };
    };
    const draw = () => {
      if (!Cart.count()) { co.innerHTML = `<div class="empty" style="grid-column:1/-1"><p>הסל ריק, אין מה לשלם עליו (עדיין).</p><a class="btn" href="shop.html">לחנות</a></div>`; return; }
      const t = totals();
      $('#shipPrice').textContent = Cart.subtotal() - t.disc >= C.freeShipFrom ? 'חינם' : money(C.shipPrice);
      sumEl.innerHTML = Cart.items.map((it) => { const p = byId(it.id); return `<div class="mini"><img src="${img(p.imgs[0])}" alt=""><div>${esc(p.name)}<div class="m">מידה ${esc(it.size)} · כמות ${it.qty}</div></div><span>${money(p.price * it.qty)}</span></div>`; }).join('')
        + `<div class="coupon"><input id="cpIn" placeholder="קוד קופון" value="${esc(coupon)}" aria-label="קוד קופון"><button type="button" id="cpBtn">החלה</button></div><div class="msg" id="cpMsg"></div>`
        + `<div class="row"><span>סכום ביניים</span><span>${money(t.sub)}</span></div>`
        + (t.disc ? `<div class="row" style="color:var(--ok)"><span>הנחה (${esc(coupon)})</span><span>−${money(t.disc)}</span></div>` : '')
        + `<div class="row"><span>משלוח</span><span>${t.ship ? money(t.ship) : 'חינם'}</span></div>`
        + `<div class="row tot"><span>סה״כ</span><span>${money(t.total)}</span></div>`;
      $('#cpBtn').onclick = () => {
        const v = $('#cpIn').value.trim().toUpperCase();
        if (C.coupons[v]) { coupon = v; store.set('coupon', v); draw(); $('#cpMsg').className = 'msg ok'; $('#cpMsg').textContent = `הקוד הופעל: ${C.coupons[v] * 100}% הנחה`; }
        else { $('#cpMsg').className = 'msg err'; $('#cpMsg').textContent = 'הקוד לא תקין'; }
      };
      $('#coTotal').textContent = money(t.total);
      $('#addrBox').hidden = t.pickup;
      $$('#addrBox input').forEach((i) => (i.required = !t.pickup));
    };
    co.addEventListener('change', (e) => { if (e.target.name === 'ship') draw(); });
    draw();
    const form = $('#coForm');
    if (form) form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      $$('.in', form).forEach((w) => {
        const i = w.querySelector('input'); if (!i) return;
        let bad = !i.checkValidity();
        if (i.name === 'phone') bad = !/^0\d{8,9}$/.test(i.value.replace(/[\s-]/g, ''));
        w.classList.toggle('bad', bad); w.querySelector('small').textContent = bad ? (i.name === 'phone' ? 'מספר טלפון לא תקין' : 'שדה חובה') : '';
        if (bad && ok) { i.focus(); ok = false; }
      });
      if (!ok) return;
      const f = Object.fromEntries(new FormData(form)), t = totals();
      const id = 'HM-' + Date.now().toString(36).slice(-5).toUpperCase();
      const lines = Cart.items.map((it) => { const p = byId(it.id); return `• ${p.name} | מידה ${it.size} | ×${it.qty} | ${money(p.price * it.qty)}`; });
      const msg = [`הזמנה חדשה ${id}`, '', ...lines, '', `סכום ביניים: ${money(t.sub)}`, t.disc ? `הנחה (${coupon}): −${money(t.disc)}` : '', `משלוח: ${t.pickup ? 'איסוף עצמי' : t.ship ? money(t.ship) : 'חינם'}`, `סה״כ לתשלום: ${money(t.total)}`, '',
        `שם: ${f.name}`, `טלפון: ${f.phone}`, t.pickup ? '' : `כתובת: ${f.street}, ${f.city}`, f.notes ? `הערות: ${f.notes}` : '', `תשלום: ${f.pay}`].filter((x) => x !== '').join('\n');
      store.set('last_order', { id, total: t.total, name: f.name });
      const wa = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`;
      Cart.clear(); store.set('coupon', '');
      co.innerHTML = `<div class="done" style="grid-column:1/-1"><div class="ok-ic">✓</div><span class="eyebrow">ההזמנה התקבלה</span>
        <h1 class="h-l" style="margin:12px 0">תודה, ${esc(f.name.split(' ')[0])}!</h1>
        <p class="lead" style="margin:0 auto 10px">מספר הזמנה <b class="ltr">${id}</b> · סה״כ ${money(t.total)}</p>
        <p class="lead" style="margin:0 auto 28px">שלב אחרון: שולחים לנו את ההזמנה בוואטסאפ, ונחזור אליכם עם קישור לתשלום ב${esc(f.pay)} תוך שעה (בשעות הפעילות).</p>
        <a class="btn" href="${wa}" target="_blank" rel="noopener">לשליחת ההזמנה בוואטסאפ</a>
        <p style="margin-top:20px"><a class="link" href="shop.html">להמשיך לקנות</a></p></div>`;
      scrollTo({ top: 0, behavior: 'smooth' });
      window.open(wa, '_blank', 'noopener');
    });
  }


  /* ---------- smart stylist (rule-based) ---------- */
  const sty = $('#stylist');
  if (sty) {
    const Q = [
      { k: 'occ', q: 'לאן הולכים?', o: [['everyday', 'יום־יום', 'יומיום|יום יום|לימודים|אוניברסיט|סידורים|סתם'], ['night', 'ערב בחוץ', 'ערב|בר|מסיב|דייט|חתונ|אירוע|מסעד|הופעה'], ['work', 'עבודה', 'עבודה|משרד|ישיב|ראיון|פגיש|לקוח'], ['weekend', 'סופ״ש', 'סופ.?ש|טיול|ים|חוף|שישי|שבת|קפה|צפון']] },
      { k: 'vibe', q: 'איזה סטייל?', o: [['clean', 'נקי ומינימלי', 'מינימל|נקי|פשוט|בסיסי|שקט'], ['street', 'רחוב ונוח', 'נוח|רחוב|ספורט|רגוע|טרנינג|קז.?ואל'], ['tailored', 'מחויט', 'אלגנט|מחויט|מכובד|חתונ|ראיון|רשמי|מסודר']] },
      { k: 'season', q: 'מזג אוויר', o: [['hot', 'חם', 'חם|קיץ|חום|חמסין|לוהט'], ['mid', 'מעבר', 'מעבר|סתיו|אביב|קריר|ערב'], ['cold', 'קר', 'קר|חורף|גשם|קפוא']] },
      { k: 'size', q: 'מידה בחולצות', o: ['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((x) => [x, x, '\\b' + x + '\\b']) },
      { k: 'budget', q: 'תקציב ללוק', o: [[500, 'עד ₪500', 'עד 500|500'], [1000, 'עד ₪1,000', 'עד 1,?000|1,?000'], [99999, 'בלי הגבלה', 'בלי הגבלה|לא משנה']] }
    ];
    const mem = store.get('fit', null);
    const st = { occ: 'everyday', vibe: 'clean', season: 'mid', size: ['XS', 'S', 'M', 'L', 'XL', 'XXL'][mem ? Math.max(0, Math.min(5, mem.idx)) : 2], budget: 1000, shift: 0 };
    sty.innerHTML = `<div class="sty-in"><label class="sty-l" for="styTxt">ספרו במילים שלכם <em>הסטייליסט יבין לבד</em></label>
      <textarea id="styTxt" rows="2" placeholder="למשל: דייט בערב קריר, משהו מסודר אבל לא מדי, עד 1000"></textarea><div class="sty-det" id="styDet" aria-live="polite"></div>
      ${Q.map((q) => `<fieldset><legend>${q.q}</legend><div class="sty-ch" data-k="${q.k}">${q.o.map((o) => `<button type="button" data-v="${o[0]}">${o[1]}</button>`).join('')}</div></fieldset>`).join('')}</div>
      <div class="sty-out" id="styOut"></div>`;
    const paint = () => $$('.sty-ch', sty).forEach((c) => $$('button', c).forEach((b) => b.setAttribute('aria-pressed', b.dataset.v == st[c.dataset.k])));
    sty.addEventListener('click', (e) => { const b = e.target.closest('.sty-ch button'); if (!b) return; const k = b.parentNode.dataset.k; st[k] = k === 'budget' ? +b.dataset.v : b.dataset.v; st.shift = 0; paint(); look(); });
    let tm; const ta = $('#styTxt'), det = $('#styDet');
    ta.addEventListener('input', () => { clearTimeout(tm); const v = ta.value.trim(); if (v.length < 3) { det.innerHTML = ''; return; }
      det.innerHTML = '<span class="think"><i></i><i></i><i></i></span>';
      tm = setTimeout(() => { const f = [];
        Q.forEach((q) => { let best = null, bl = 0; q.o.forEach((o) => { const m = v.match(new RegExp(o[2], 'i')); if (m && m[0].length > bl) { best = o; bl = m[0].length; } }); if (best) { st[q.k] = best[0]; f.push(best[1]); } });
        st.shift = 0;
        det.innerHTML = f.length ? '<span class="ok">הבנו:</span> ' + f.map((x) => `<b>${esc(x)}</b>`).join('') : '<span class="no">לא בטוחים שהבנו — בחרו למטה.</span>';
        paint(); look(); }, 650); });
    const sizeFor = (p) => {
      const idx = ['XS', 'S', 'M', 'L', 'XL', 'XXL'].indexOf(st.size);
      const want = /^\d+$/.test(p.sizes[0].s) ? String(28 + Math.max(0, Math.min(4, idx - 1)) * 2) : p.sizes.length === 1 ? p.sizes[0].s : st.size;
      const ok = p.sizes.filter((x) => x.q > 0); if (!ok.length) return null;
      const pos = (x) => p.sizes.findIndex((y) => y.s == x);
      return ok.some((x) => x.s == want) ? want : ok.sort((a, b) => Math.abs(pos(a.s) - pos(want)) - Math.abs(pos(b.s) - pos(want)))[0].s;
    };
    const score = (p) => (p.occ.includes(st.occ) ? 3 : -2) + (p.vibe.includes(st.vibe) ? 2 : -1) + (p.season.includes(st.season) ? 2 : -3);
    const why = (p) => [p.occ.includes(st.occ) && Q[0].o.find((o) => o[0] === st.occ)[1], p.vibe.includes(st.vibe) && Q[1].o.find((o) => o[0] === st.vibe)[1], p.season.includes(st.season) && 'מתאים למזג האוויר'].filter(Boolean).join(' · ');
    const slot = (cats) => { const l = P.filter((p) => cats.includes(p.cat) && sizeFor(p)).sort((a, b) => score(b) - score(a) || a.price - b.price); const top = l.length ? score(l[0]) : 0; return l.filter((p) => score(p) >= top - 2).slice(0, 4); };
    function look() {
      const tops = slot(['tees', 'shirts', 'sweats']), bottoms = slot(['pants']), third = st.season === 'hot' ? slot(['acc', 'shirts']) : slot(['outer']);
      const combos = [];
      tops.forEach((a) => bottoms.forEach((b) => third.concat([null]).forEach((c) => {
        if (c && (c.id === a.id)) return;
        const items = [a, b, c].filter(Boolean), tot = items.reduce((s, x) => s + x.price, 0);
        if (tot > st.budget) return;
        combos.push({ items, tot, sc: items.reduce((s, x) => s + score(x), 0) + (c ? 1 : 0) });
      })));
      combos.sort((x, y) => y.sc - x.sc || x.tot - y.tot);
      const out = $('#styOut');
      if (!combos.length) { out.innerHTML = '<div class="sty-empty"><p>לא מצאנו לוק שלם בתקציב הזה. נסו להגדיל את התקציב או לבחור סטייל אחר.</p></div>'; return; }
      const L = combos[st.shift % combos.length];
      out.innerHTML = `<div class="sty-res"><div class="sty-h"><span class="eyebrow">הלוק שלך</span><span class="eyebrow">${st.shift % combos.length + 1}/${Math.min(combos.length, 9)}</span></div>
        <div class="sty-items">${L.items.map((p) => `<a href="product.html?id=${p.id}" class="sty-it"><img src="${img(p.imgs[0])}" alt="" loading="lazy"><div><b>${esc(p.name)}</b><small>${esc(why(p)) || 'משלים את הלוק'}</small><span>${money(p.price)} · מידה ${esc(sizeFor(p))}</span></div></a>`).join('')}</div>
        <div class="sty-tot"><span>סה״כ ללוק</span><b>${money(L.tot)}</b></div>
        <div class="sty-acts"><button class="btn" id="styAdd">הוספת כל הלוק לסל</button><button class="btn line" id="styNext">לוק אחר ↻</button></div>
        <p class="sty-fine">המידות נבחרו לפי ${mem ? 'מה שהעוזר זוכר עליך' : 'המידה שבחרת'}, וזמינות במלאי. אפשר לשנות בדף המוצר.</p></div>`;
      $('#styNext').onclick = () => { st.shift = (st.shift + 1) % Math.min(combos.length, 9); look(); };
      $('#styAdd').onclick = () => { let n = 0; L.items.forEach((p) => { if (Cart.add(p.id, sizeFor(p))) n++; }); if (n) { renderCart(); open($('#drawer')); } };
    }
    paint(); look();
  }

  /* ---------- newsletter ---------- */
  $$('form[data-news]').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    const m = f.parentNode.querySelector('.msg'), v = f.querySelector('input').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { m.className = 'msg err'; m.textContent = 'נראה שחסר משהו בכתובת המייל'; return; }
    store.set('news', v); store.set('coupon', 'HAMSIN10');
    m.className = 'msg ok'; m.innerHTML = 'נרשמת! קוד ההנחה שלך: <span class="code">HAMSIN10</span> (הוא כבר מחכה בקופה)';
    f.reset();
  }));

  /* ---------- contact form → WhatsApp ---------- */
  const cf = $('#contactForm');
  if (cf) cf.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(cf));
    window.open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(`היי HAMSIN, זה ${f.name}.\n${f.msg}\n${f.order ? 'מספר הזמנה: ' + f.order : ''}`)}`, '_blank', 'noopener');
    cf.querySelector('.msg').className = 'msg ok'; cf.querySelector('.msg').textContent = 'פתחנו לך וואטסאפ עם ההודעה. עונים תוך שעה בשעות הפעילות.';
  });

  /* ---------- mobile menu ---------- */
  const mm = $('#menu');
  $('#burger')?.addEventListener('click', () => { mm.classList.add('open'); document.body.style.overflow = 'hidden'; });
  $$('[data-menu-close]').forEach((b) => b.addEventListener('click', () => { mm.classList.remove('open'); document.body.style.overflow = ''; }));

  /* ---------- reveal on scroll ---------- */
  var io = 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches
    ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
  function reveal() {
    if (!io) return;
    $$('[data-rv], .grid > .card, .cats > .cat, .look > a, .perks li, .values > div').forEach((el) => {
      if (el.classList.contains('rv')) return;
      const i = [...el.parentNode.children].indexOf(el);
      el.style.transitionDelay = (i % 4) * 80 + 'ms'; el.classList.add('rv'); io.observe(el);
    });
  }
  reveal();
})();
