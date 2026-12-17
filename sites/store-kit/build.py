#!/usr/bin/env python3
"""Clothing-store demo kit.

One JSON file (brand, products, prices, images) -> a full one-page store:
announcement bar, header + hamburger drawer, hero, shop-by-category, product
grid with filters, product drawer (sizes), cart drawer (WhatsApp checkout),
reviews, story, perks, FAQ, footer, fade-in on scroll.
Structure follows the "Shopify Horizon + inspiration" flow (see SKILL.md).

Run:  python3 sites/store-kit/build.py sites/store-kit/stores/sade.json [...]
Out:  sites/demo/<slug>/index.html + img/
Image paths in the JSON are relative to sites/ (e.g. "hamsin/img/tee-olive.jpg")
or absolute. Images are resized to max 1400px and copied into <slug>/img/.
"""
import json, os, re, shutil, sys
from html import escape as E
from PIL import Image

KIT = os.path.dirname(os.path.abspath(__file__))
SITES = os.path.dirname(KIT)
OUT_ROOT = os.path.join(SITES, 'demo')

# ONE style only: Ori's own designs (see design-refs/README.md in the repo root).
# Do not add other themes unless Ori sends a new design.
THEMES = {
 'ori': dict(bg='#f3ece0', bg2='#ebe2d3', ink='#1d1a17', mu='#6f675d', ln='#dcd2c1', ac='#1d1a17', acink='#f7f2e9', r='24px', rb='999px',
             hfont="'Inter Tight','Heebo',sans-serif", hw='800', hcase='none', hls='-.035em', label="'JetBrains Mono','Heebo',monospace", lcase='uppercase', lls='.1em', dots=True),
}

FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;700;800;900&family=Inter+Tight:wght@600;700;800'
         '&family=JetBrains+Mono:wght@500;700&family=Frank+Ruhl+Libre:wght@300;400&display=swap" rel="stylesheet">')

IC = {
 'menu': '<svg viewBox="0 0 24 24"><path d="M3 7h18M3 12h18M3 17h12"/></svg>',
 'bag': '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6L5 8z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>',
 'x': '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 'plus': '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
 'arrow': '<svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
 'truck': '<svg viewBox="0 0 24 24"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/></svg>',
 'swap': '<svg viewBox="0 0 24 24"><path d="M4 9h14l-4-4M20 15H6l4 4"/></svg>',
 'chat': '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
 'tag': '<svg viewBox="0 0 24 24"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/></svg>',
}


def img_copy(src, slug, cache):
    if src in cache:
        return cache[src]
    p = src if os.path.isabs(src) else os.path.join(SITES, src)
    name = re.sub(r'[^a-z0-9-]', '-', os.path.splitext(src.replace('/img/', '-').replace('/', '-').lower())[0]) + '.jpg'
    dst_dir = os.path.join(OUT_ROOT, slug, 'img'); os.makedirs(dst_dir, exist_ok=True)
    im = Image.open(p).convert('RGB'); im.thumbnail((1400, 1400))
    im.save(os.path.join(dst_dir, name), quality=82, optimize=True, progressive=True)
    cache[src] = ('img/' + name, im.size)
    return cache[src]


def money(v, cur):
    return f'<bdi>{v:g} {cur}</bdi>'


def build(path):
    c = json.load(open(path, encoding='utf-8'))
    slug = c['slug']; cur = c.get('currency', '₪'); th = THEMES['ori']
    if c.get('accent'):
        th = dict(th, ac=c['accent'], acink=c.get('accent_ink', th['acink']))
    cache = {}
    def I(src, alt='', lazy=True, cls=''):
        u, (w, h) = img_copy(src, slug, cache)
        return f'<img src="{u}" alt="{E(alt)}" width="{w}" height="{h}"{" loading=\"lazy\"" if lazy else " fetchpriority=\"high\""}{f" class=\"{cls}\"" if cls else ""}>'

    def acc(t, a):
        t = E(t)
        if a and E(a) in t:
            t = t.replace(E(a), f'<em class="acc">{E(a)}</em>', 1)
        return t
    cats = c['categories']; prods = c['products']
    catname = {k['id']: k['name'] for k in cats}
    # product data for JS
    pj = []
    for p in prods:
        u1 = img_copy(p['img'], slug, cache)[0]
        u2 = img_copy(p['img2'], slug, cache)[0] if p.get('img2') else ''
        pj.append(dict(id=p['id'], n=p['name'], c=p['cat'], cn=catname.get(p['cat'], ''), p=p['price'], cp=p.get('compare', 0),
                       i=u1, i2=u2, s=p.get('sizes', ['S', 'M', 'L', 'XL']), d=p.get('desc', ''), col=p.get('color', '')))

    pbar = ('<div class="pbar"><ul><li class="pl">+</li>' + ''.join(f'<li>{E(a)} <span class="ck">✓</span></li>' for a in c.get('announce', [])[:3]) + '</ul></div>') if c.get('announce') else ''
    nav = ''.join(f'<a href="#shop" data-f="{k["id"]}">{E(k["name"])}</a>' for k in cats)
    hero = c['hero']
    cat_tiles = ''.join(
        f'<a class="tile rv t{i}" href="#shop" data-f="{k["id"]}">{I(k["img"], k["name"])}<span class="tl"><b>{E(k["name"])}</b>{IC["arrow"]}</span></a>'
        for i, k in enumerate(cats))
    chips = '<button class="chip on" data-f="all">הכול</button>' + ''.join(f'<button class="chip" data-f="{k["id"]}">{E(k["name"])}</button>' for k in cats)

    def card(p):
        badge = f'<span class="badge">{E(p["badge"])}</span>' if p.get('badge') else ''
        alt = I(p['img2'], p['name'], cls='alt') if p.get('img2') else ''
        cp = f'<s>{money(p["compare"], cur)}</s>' if p.get('compare') else ''
        return (f'<article class="card rv" data-c="{p["cat"]}" data-id="{p["id"]}"><button class="ph" data-open="{p["id"]}" aria-label="{E(p["name"])}">'
                f'{I(p["img"], p["name"])}{alt}{badge}</button>'
                f'<button class="qa" data-open="{p["id"]}" aria-label="הוספה מהירה">{IC["plus"]}</button>'
                f'<div class="ci"><b>{E(p["name"])}</b><span class="pr">{cp}{money(p["price"], cur)}</span></div>'
                + (f'<small>{E(p["color"])}</small>' if p.get('color') else '') + '</article>')
    grid = ''.join(card(p) for p in prods)

    rv = c.get('reviews', [])
    reviews = ''
    if rv:
        note = '<p class="note">ביקורות לדוגמה. יוחלפו בביקורות אמיתיות של לקוחות.</p>' if c.get('reviews_placeholder', True) else ''
        reviews = (f'<section class="sec" id="reviews"><div class="w"><div class="sh"><div><span class="lab">{E(c.get("reviews_label", "לקוחות"))}</span>'
                   f'<h2 class="h2">{E(c.get("reviews_h", "מה אומרים עלינו"))}</h2></div></div>{note}<div class="revs">'
                   + ''.join(f'<figure class="rev rv"><div class="st">{"★" * r.get("stars", 5)}</div><blockquote>{E(r["text"])}</blockquote>'
                             f'<figcaption>{E(r["name"])}{(" · " + E(r["item"])) if r.get("item") else ""}</figcaption></figure>' for r in rv)
                   + '</div></div></section>')

    st = c.get('story')
    story = ''
    if st:
        story = (f'<section class="sec"><div class="w split"><figure class="rv ht">{I(st["img"], st.get("alt", ""))}</figure>'
                 f'<div class="txt rv"><span class="lab">{E(st.get("label", "הסיפור"))}</span><h2 class="h2">{acc(st["h"], st.get("accent"))}</h2>'
                 f'<p>{E(st["p"])}</p><a class="btn line" href="#shop">{E(st.get("cta", "לקולקציה"))}</a></div></div></section>')

    perk_ic = ['truck', 'swap', 'chat', 'tag']
    perks = ''.join(f'<li>{IC[perk_ic[i % 4]]}<b>{E(a)}</b><span>{E(b)}</span></li>' for i, (a, b) in enumerate(c.get('perks', [])))
    faq = ''.join(f'<details><summary>{E(q)}<i></i></summary><p>{E(a)}</p></details>' for q, a in c.get('faq', []))
    look = c.get('lookbook', [])
    lookh = ''
    if look:
        lookh = (f'<section class="sec look"><div class="w"><div class="sh"><div><span class="lab">לוקבוק</span><h2 class="h2">{E(c.get("look_h", "איך לובשים"))}</h2></div></div>'
                 f'<div class="lk">' + ''.join(f'<figure class="rv">{I(x)}</figure>' for x in look) + '</div></div></section>')

    # ---------- flagship blocks (all optional) ----------
    h1 = acc(hero['h1'], hero.get('accent'))
    split = hero.get('layout') == 'split'
    proof = ''
    if hero.get('rating') or hero.get('checks'):
        proof = '<div class="proof">' + (f'<span class="rt"><b>★★★★★</b> {E(hero["rating"])}</span>' if hero.get('rating') else '') + ''.join(
            f'<span class="okc">✓ {E(x)}</span>' for x in hero.get('checks', [])) + '</div>'
    intro = f'<div class="intro" id="intro" aria-hidden="true"><div class="il">{"".join(f"<span style=--d:{i}>{E(ch)}</span>" for i, ch in enumerate(c["brand"]))}</div></div>' if c.get('intro') else ''
    mq = c.get('marquee', [])
    marquee = (f'<div class="omq" aria-hidden="true"><div class="omt">' + ('<span>' + '</span><i>✦</i><span>'.join(E(x) for x in mq) + '</span><i>✦</i>') * 2 + '</div></div>') if mq else ''
    rows = c.get('rows', [])
    rowsh = ''
    if rows:
        rowsh = (f'<section class="sec rowsec"><div class="w"><div class="sh"><div><span class="lab">{E(c.get("rows_label", "איך זה עובד"))}</span>'
                 f'<h2 class="h2 big">{acc(c.get("rows_h", ""), c.get("rows_accent"))}</h2></div></div><ol class="rows">'
                 + ''.join(f'<li class="row rv" data-img="{img_copy(r["img"], slug, cache)[0] if r.get("img") else ""}"><span class="rn">{i+1:02d}</span><b>{E(r["h"])}</b><p>{E(r["p"])}</p><span class="ra">{IC["arrow"]}</span></li>' for i, r in enumerate(rows))
                 + '</ol></div><img class="rfloat" id="rfloat" alt="" aria-hidden="true"></section>')
    rail = ''
    if c.get('rail'):
        rail = (f'<section class="sec railsec"><div class="w"><div class="sh"><div><span class="lab">{E(c.get("rail_label", "נבחרים"))}</span><h2 class="h2">{acc(c.get("rail_h", "מה לובשים השבוע"), c.get("rail_accent"))}</h2></div>'
                f'<div class="rnav"><button class="ib rb" data-rail="1" aria-label="הבא">{IC["arrow"]}</button><button class="ib rb" data-rail="-1" aria-label="הקודם" style="transform:scaleX(-1)">{IC["arrow"]}</button></div></div>'
                f'<div class="rail" id="rail">' + ''.join(
                    f'<article class="rc"><button class="ph" data-open="{p["id"]}">{I(p["img"], p["name"])}{(chr(60)+"span class=badge"+chr(62)+E(p["badge"])+"</span>") if p.get("badge") else ""}</button>'
                    f'<div class="ci"><b>{E(p["name"])}</b><span class="pr">{money(p["price"], cur)}</span></div><small>{E(p.get("desc", ""))}</small></article>'
                    for p in [x for x in prods if x.get('featured')] or prods[:6]) + '</div></div></section>')
    free = c.get('free_ship', 0)
    cfg = dict(P=pj, cur=cur, wa=c.get('wa', ''), brand=c['brand'], free=free, hero=img_copy(hero['img'], slug, cache)[0],
               floats=[x['i'] for x in pj[:3]], ring=[dict(u=x['i'], id=x['id']) for x in pj], split=split)
    demo = c.get('demo_note', 'סקיצה לדוגמה · מוצרים, מחירים ותמונות להמחשה')
    T = th
    css = CSS.replace('/*VARS*/', f"--bg:{T['bg']};--bg2:{T['bg2']};--ink:{T['ink']};--mu:{T['mu']};--ln:{T['ln']};--ac:{T['ac']};--acink:{T['acink']};"
                      f"--r:{T['r']};--rb:{T['rb']};--hf:{T['hfont']};--hw:{T['hw']};--hc:{T['hcase']};--hls:{T['hls']};--lf:{T['label']};--lc:{T['lcase']};--lls:{T['lls']}")
    if T['dots']:
        css += 'body{background-image:radial-gradient(rgba(29,26,23,.12) 1px,transparent 1.4px);background-size:24px 24px}'
    css += c.get('css', '')

    html = f'''<!doctype html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>{E(c['brand'])} · {E(c.get('title_sub', 'חנות בגדים'))}</title>
<meta name="description" content="{E(c.get('desc', ''))}">
{FONTS}<style>{css}</style></head>
<body>
{intro}<div class="demo">{E(demo)}</div>
<header class="hdr" id="hdr"><div class="hin">
 <a class="logo" href="#top">{E(c['brand'])}</a>
 <nav class="nav">{nav}</nav>
 <div class="hr"><button class="ib cartb" id="cbtn" aria-label="סל">{IC['bag']}<i id="cn">0</i></button><a class="btn sm hl" href="#shop">{E(hero.get('cta', 'לחנות'))}</a><button class="ib" id="mbtn" aria-label="תפריט">{IC['menu']}</button></div>
</div></header>
<aside class="dr dl" id="menu" aria-label="תפריט"><div class="dh"><b>{E(c['brand'])}</b><button class="ib" data-x>{IC['x']}</button></div>
 <nav class="mn"><a href="#shop" data-f="all">כל המוצרים</a>{nav}<a href="#reviews">ביקורות</a><a href="#faq">שאלות</a></nav></aside>
<main id="top">
<section class="hero"><div class="hcard{' split' if split else ''}" data-depth>{('<div class="hph">' if split else '')}{I(hero['img'], hero.get('alt', ''), lazy=False)}<canvas id="hgl" aria-hidden="true"></canvas>{('</div>' if split else '')}
 <div class="hx"><span class="lab">{E(hero.get('label', ''))}</span><h1 class="h1">{''.join(f'<span class="ln"><span>{x}</span></span>' for x in h1.split('|'))}</h1>{(f'<p class="hs">{E(hero["sub2"])}</p>' if hero.get('sub2') else '')}{proof}</div>
 <div class="hbar"><p>{E(hero.get('sub', ''))}</p><a class="btn" href="#shop">{E(hero.get('cta', 'לחנות'))} <span class="ar">↗</span></a></div></div></section>
{pbar}
{marquee}
<section class="sec" id="cats"><div class="w"><div class="sh"><div><span class="lab">קטגוריות</span><h2 class="h2">{acc(c.get('cats_h', 'מה בוחרים היום?'), c.get('cats_accent'))}</h2></div></div>
 <div class="tiles n{len(cats)}">{cat_tiles}</div></div></section>
{rowsh}
{rail}
<section class="sec ringsec" id="r360"><div class="w"><div class="sh"><div><span class="lab">360°</span><h2 class="h2">{E(c.get('ring_h', 'סובבו את הקולקציה'))}</h2></div><p class="hint">גוררים לסובב · לוחצים על פריט</p></div>
 <div class="ringbox" id="ringBox"><canvas id="gl" aria-label="הקולקציה בתלת־ממד"></canvas></div></div></section>
<section class="sec" id="shop"><div class="w"><div class="sh"><div><span class="lab">{E(c.get('shop_label', 'חדש'))}</span><h2 class="h2">{E(c.get('shop_h', 'הקולקציה'))}</h2></div>
 <div class="chips">{chips}</div></div><div class="grid" id="grid">{grid}</div></div></section>
{lookh}
{story}
{reviews}
<section class="sec perks"><div class="w"><ul>{perks}</ul></div></section>
{f'<section class="sec" id="faq"><div class="w nar"><span class="lab">שאלות</span><h2 class="h2">{E(c.get("faq_h", "לפני שמזמינים"))}</h2><div class="faq">{faq}</div></div></section>' if faq else ''}
</main>
<footer class="ft"><div class="w"><div class="fg"><div><b class="logo">{E(c['brand'])}</b><p>{E(c.get('footer', ''))}</p></div>
 <div><b>חנות</b>{''.join(f'<a href="#shop" data-f="{k["id"]}">{E(k["name"])}</a>' for k in cats)}</div>
 <div><b>מידע</b><a href="#faq">משלוחים והחזרות</a><a href="#faq">טבלת מידות</a>{f'<a href="https://wa.me/{c["wa"]}" target="_blank" rel="noopener">וואטסאפ</a>' if c.get('wa') else ''}</div></div>
 <p class="fine">{E(demo)}</p><div class="giant">{E(c['brand'])}</div></div></footer>

<aside class="dr dp" id="pd" aria-label="מוצר"><div class="dh"><b id="pdn"></b><button class="ib" data-x>{IC['x']}</button></div>
 <div class="pdb"><div class="flip" id="flip"><div class="fin" id="pdi"></div><span class="fh">גוררים לסובב ⟲</span></div><div class="pdt"><span class="lab" id="pdc"></span><div class="pdp" id="pdp"></div><p id="pdd"></p>
 <span class="lab">מידה</span><div class="sz" id="pds"></div><button class="btn wide" id="pda">להוסיף לסל</button><p class="mini" id="pdm"></p></div></div></aside>
<aside class="dr dp" id="cart" aria-label="סל"><div class="dh"><b>הסל שלך</b><button class="ib" data-x>{IC['x']}</button></div>
 <div class="fs" id="fs"></div><div class="cl" id="cl"></div>
 <div class="cf"><div class="tot"><span>סה״כ</span><b id="ct">0</b></div><button class="btn wide" id="co">להזמנה</button><p class="mini">בחנות האמיתית: תשלום מאובטח בקופה.</p></div></aside>
<div class="scr" id="scr"></div><div class="toast" id="toast"></div>
<script>var C={json.dumps(cfg, ensure_ascii=False)};{JS}</script>
<script type="module" src="fx3d.js"></script>
</body></html>'''
    out = os.path.join(OUT_ROOT, slug); os.makedirs(out, exist_ok=True)
    open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(html)
    shutil.copy(os.path.join(KIT, 'fx3d.js'), os.path.join(out, 'fx3d.js'))
    print('built', slug, len(html), 'imgs', len(cache))


CSS = r""":root{/*VARS*/;--w:1360px;--g:clamp(16px,3vw,40px);--e:cubic-bezier(.2,.7,.2,1)}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{font:400 16px/1.55 'Heebo',system-ui,sans-serif;background:var(--bg);color:var(--ink);-webkit-font-smoothing:antialiased;overflow-x:hidden}
img{display:block;max-width:100%;height:auto}a{color:inherit;text-decoration:none}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.w{max-width:var(--w);margin-inline:auto;padding-inline:var(--g)}.nar{max-width:860px}
.lab{display:inline-block;font:500 12px/1.3 var(--lf);text-transform:var(--lc);letter-spacing:var(--lls);color:var(--mu);margin-bottom:10px}
.h1{font:var(--hw) clamp(44px,7.6vw,118px)/.95 var(--hf);text-transform:var(--hc);letter-spacing:var(--hls)}
.h2{font:var(--hw) clamp(28px,3.6vw,52px)/1.02 var(--hf);text-transform:var(--hc);letter-spacing:var(--hls)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:52px;padding:0 28px;border-radius:var(--rb);background:var(--ac);color:var(--acink);font-weight:600;border:1.5px solid var(--ac);transition:transform .2s var(--e),opacity .2s}
.btn:hover{transform:translateY(-2px)}.btn.wide{width:100%}
.btn.line{background:transparent;color:var(--ink);border-color:var(--ink)}
.btn.ghost{background:transparent;color:#fff;border-color:rgba(255,255,255,.8)}
@keyframes mq{to{transform:translateX(50%)}}
@keyframes up{from{opacity:0;transform:translateY(28px)}}
.sec{padding-block:clamp(56px,8vw,112px)}
.sh{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;margin-bottom:30px}
.chips{display:flex;gap:8px;flex-wrap:wrap}
.chip{border:1px solid var(--ln);border-radius:999px;padding:8px 16px;font-size:14px;transition:background .2s,color .2s}
.chip.on,.chip:hover{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:28px 16px}
.card{position:relative}.card.hide{display:none}
.ph{display:block;width:100%;position:relative;aspect-ratio:4/5;border-radius:var(--r);overflow:hidden;background:var(--bg2)}
.ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .5s,transform .8s var(--e)}
.ph .alt{opacity:0}.card:hover .ph .alt{opacity:1}.card:hover .ph img:first-child{transform:scale(1.03)}
.badge{position:absolute;top:12px;right:12px;background:var(--bg);color:var(--ink);font:600 12px/1 var(--lf);text-transform:var(--lc);letter-spacing:var(--lls);padding:7px 10px;border-radius:var(--rb)}
.qa{position:absolute;left:12px;top:12px;width:38px;height:38px;border-radius:50%;background:var(--bg);color:var(--ink);display:grid;place-items:center;opacity:0;transform:scale(.8);transition:.25s var(--e)}
.card:hover .qa{opacity:1;transform:none}
.ci{display:flex;justify-content:space-between;gap:10px;margin-top:12px;font-size:15px}.ci b{font-weight:500}
.pr{white-space:nowrap;font-weight:600}.pr s{color:var(--mu);font-weight:400;margin-inline-end:6px}
.card small{color:var(--mu);font-size:13px}
.lk{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:14px;align-items:start}
.lk figure{border-radius:var(--r);overflow:hidden}.lk figure:nth-child(2){margin-top:60px}
.lk img{width:100%;aspect-ratio:3/4;object-fit:cover}
.split{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,5vw,80px);align-items:center}
.split figure{border-radius:var(--r);overflow:hidden}.split img{width:100%;aspect-ratio:4/5;object-fit:cover}
.txt p{color:var(--mu);font-size:18px;margin:18px 0 26px;max-width:46ch}
.note{color:var(--mu);font-size:13px;margin:-14px 0 22px}
.revs{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.rev{background:var(--bg2);border-radius:var(--r);padding:26px}
.st{color:var(--ink);letter-spacing:2px;font-size:14px}
.rev blockquote{font-size:18px;line-height:1.45;margin:12px 0 16px}
.rev figcaption{color:var(--mu);font-size:14px}
.perks{padding-block:0}.perks ul{list-style:none;display:grid;grid-template-columns:repeat(4,1fr);border-block:1px solid var(--ln)}
.perks li{display:grid;gap:4px;padding:28px 22px;border-inline-start:1px solid var(--ln)}.perks li:first-child{border:0}
.perks b{font-weight:700;margin-top:8px}.perks span{color:var(--mu);font-size:14px}
.faq{margin-top:20px;border-top:1px solid var(--ln)}
.faq details{border-bottom:1px solid var(--ln)}
.faq summary{list-style:none;display:flex;justify-content:space-between;align-items:center;padding:20px 0;font-size:18px;font-weight:500;cursor:pointer}
.faq summary::-webkit-details-marker{display:none}
.faq i{width:14px;height:14px;position:relative}.faq i::before,.faq i::after{content:"";position:absolute;inset:6px 0 auto;height:1.6px;background:currentColor;transition:transform .3s}
.faq i::after{transform:rotate(90deg)}.faq details[open] i::after{transform:none}
.faq p{color:var(--mu);padding-bottom:20px;max-width:60ch}
.ft{background:var(--ink);color:var(--bg);padding-top:64px;overflow:hidden}
.fg{display:grid;grid-template-columns:2fr 1fr 1fr;gap:30px}.fg>div{display:grid;gap:8px;align-content:start}
.fg p,.fg a{opacity:.7;font-size:15px}.fg a:hover{opacity:1}.ft .logo{text-align:start;font-size:28px}
.fine{opacity:.5;font-size:12px;margin-top:40px}
.giant{font:var(--hw) clamp(80px,20vw,300px)/.8 var(--hf);text-transform:var(--hc);opacity:.12;margin-top:20px;white-space:nowrap;letter-spacing:-.04em}
.dr{position:fixed;top:0;bottom:0;z-index:60;width:min(440px,100%);background:var(--bg);display:flex;flex-direction:column;transition:transform .45s var(--e);box-shadow:0 0 60px rgba(0,0,0,.2)}
.dl{right:0;transform:translateX(105%)}.dp{left:0;transform:translateX(-105%)}.dr.on{transform:none}
.dh{display:flex;justify-content:space-between;align-items:center;padding:14px 20px;border-bottom:1px solid var(--ln);font-size:18px}
.mn{display:grid;padding:10px 20px}.mn a{padding:16px 0;border-bottom:1px solid var(--ln);font:var(--hw) 24px var(--hf);text-transform:var(--hc)}
.pdb{overflow:auto;flex:1}.pdi{display:grid;grid-template-columns:1fr 1fr;gap:4px}.pdi img{width:100%;aspect-ratio:4/5;object-fit:cover}
.pdi img:only-child{grid-column:1/-1}
.pdt{padding:22px}.pdp{font-size:24px;font-weight:700;margin:-4px 0 10px}.pdp s{font-size:16px;color:var(--mu);font-weight:400;margin-inline-end:8px}
.pdt p{color:var(--mu);margin-bottom:20px}
.sz{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:20px}
.sz button{min-width:52px;height:46px;border:1px solid var(--ln);border-radius:var(--rb);font-weight:500}
.sz button.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.mini{color:var(--mu);font-size:13px;margin-top:10px;text-align:center}
.fs{padding:14px 20px;font-size:14px;border-bottom:1px solid var(--ln)}
.fs .bar{height:4px;background:var(--bg2);border-radius:2px;margin-top:8px;overflow:hidden}.fs .bar i{display:block;height:100%;background:var(--ac);transition:width .4s}
.cl{flex:1;overflow:auto;padding:0 20px}
.it{display:grid;grid-template-columns:76px 1fr auto;gap:14px;padding:16px 0;border-bottom:1px solid var(--ln);align-items:center}
.it img{width:76px;aspect-ratio:4/5;object-fit:cover;border-radius:calc(var(--r)/2)}
.it small{display:block;color:var(--mu)}
.q{display:inline-flex;align-items:center;border:1px solid var(--ln);border-radius:999px;margin-top:6px}.q button{width:30px;height:30px}
.empty{padding:40px 0;color:var(--mu);text-align:center}
.cf{padding:18px 20px;border-top:1px solid var(--ln)}.tot{display:flex;justify-content:space-between;font-size:18px;margin-bottom:14px}
.scr{position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:50;opacity:0;pointer-events:none;transition:opacity .3s}.scr.on{opacity:1;pointer-events:auto}
.toast{position:fixed;bottom:22px;left:50%;transform:translate(-50%,120px);background:var(--ink);color:var(--bg);padding:12px 22px;border-radius:999px;z-index:70;transition:transform .4s var(--e);font-size:15px}
.toast.on{transform:translate(-50%,0)}
.rv{opacity:0;transform:translateY(26px);transition:opacity .9s var(--e),transform .9s var(--e)}.rv.in{opacity:1;transform:none}
.demo{background:var(--ink);color:#f3ece0;text-align:center;font-size:13px;padding:6px 12px}
body::before{content:"";position:fixed;inset:-20% -10% auto;height:70vh;background:radial-gradient(closest-side,rgba(255,190,130,.32),transparent);pointer-events:none;z-index:-1}
.btn.sm{min-height:42px;padding:0 20px;font-size:14px}
.hdr{position:sticky;top:12px;z-index:30;padding-inline:var(--g);margin-top:12px}
.hin{max-width:var(--w);margin-inline:auto;display:flex;align-items:center;justify-content:space-between;gap:16px;height:62px;padding:0 10px 0 22px;padding-inline-start:24px;padding-inline-end:10px;background:rgba(255,255,255,.88);backdrop-filter:blur(14px);border-radius:999px;box-shadow:0 8px 30px -18px rgba(0,0,0,.35)}
.logo{font:800 21px/1 var(--hf);letter-spacing:-.02em}
.nav{display:flex;gap:24px;font-size:14px;color:var(--mu)}.nav a:hover{color:var(--ink)}
.hr{display:flex;align-items:center;gap:6px}
.ib{display:inline-grid;place-items:center;width:42px;height:42px;border-radius:50%;position:relative}.ib:hover{background:var(--bg2)}#mbtn{display:none}
.cartb i{position:absolute;top:3px;left:2px;min-width:18px;height:18px;border-radius:9px;background:var(--c2,#f0506e);color:#fff;font:700 11px/18px 'Heebo';font-style:normal;text-align:center;padding:0 4px}
.hero{padding:14px var(--g) 0}
.hcard{position:relative;max-width:var(--w);margin-inline:auto;border-radius:var(--r);overflow:hidden;min-height:min(84vh,820px);display:flex;flex-direction:column;justify-content:space-between;color:#fff;isolation:isolate}
.hcard>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2;animation:zm 1.8s var(--e) both}
.hcard::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(0,0,0,.42),rgba(0,0,0,0) 45%)}
@keyframes zm{from{transform:scale(1.07)}}
.hx{padding:clamp(28px,5vw,64px);max-width:900px;animation:up 1s .2s var(--e) both}.hx .lab{color:rgba(255,255,255,.85)}
.hbar{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:0 clamp(14px,3vw,28px) clamp(14px,3vw,28px);background:#fff;color:var(--ink);border-radius:999px;padding:8px 8px 8px 8px;padding-inline-start:24px;animation:up 1s .45s var(--e) both}
.hbar p{font-size:15px;color:var(--ink)}.ar{font-size:15px}
.pbar{display:flex;justify-content:center;margin:24px auto 0;padding:0 var(--g)}
.pbar ul{list-style:none;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 20px;background:var(--ink);color:#f3ece0;border-radius:999px;padding:13px 24px;font:500 13px/1.3 var(--lf)}
.pbar li{display:inline-flex;align-items:center;gap:8px;white-space:nowrap}.pbar .pl{color:#3ecf8e;font-weight:700;font-size:16px}
.pbar .ck{display:inline-grid;place-items:center;width:19px;height:19px;border-radius:6px;color:#fff;font-size:11px;font-weight:700}
.pbar li:nth-child(2) .ck{background:#8b7cf6}.pbar li:nth-child(3) .ck{background:#f0506e}.pbar li:nth-child(4) .ck{background:#3b6cf6}
.tiles{display:grid;grid-template-columns:repeat(6,1fr);grid-auto-rows:clamp(170px,17vw,250px);gap:14px}
.tiles.n4 .t0{grid-column:span 4;grid-row:span 2}.tiles.n4 .t1{grid-column:span 2;grid-row:span 2}.tiles.n4 .t2{grid-column:span 3}.tiles.n4 .t3{grid-column:span 3}
.tiles:not(.n4) .tile{grid-column:span 2;grid-row:span 2}
.tile{position:relative;border-radius:var(--r);overflow:hidden;background:var(--bg2)}
.tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .9s var(--e)}.tile:hover img{transform:scale(1.05)}
.tile::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.5),rgba(0,0,0,0) 55%)}
.tl{position:absolute;inset:auto 0 0;z-index:1;display:flex;justify-content:space-between;align-items:flex-end;padding:18px 22px;color:#fff}
.tl b{font:900 clamp(26px,3.4vw,48px)/.95 'Heebo',sans-serif;letter-spacing:-.03em}
.tile.rv{transform:translateY(40px) scale(.96)}.tile.rv.in{transform:none}
.ft{border-radius:var(--r) var(--r) 0 0;margin-inline:var(--g)}
.perks ul{border:0;gap:10px}.perks li{background:#fffaf2;border:1px solid var(--ln)!important;border-radius:18px}

.hcard{perspective:1200px}
#hgl{position:absolute;inset:0;width:100%;height:100%;z-index:-2;pointer-events:none}
.hcard.gl-on>img{opacity:0;transition:opacity .6s}
.hx,.hbar{transform-style:preserve-3d;transition:transform .2s linear}
.hx{transform:translate3d(calc(var(--mx,0)*-14px),calc(var(--my,0)*-10px),0)}
.hbar{transform:translate3d(calc(var(--mx,0)*8px),calc(var(--my,0)*6px),0)}
.ringsec{padding-top:0}.hint{color:var(--mu);font:500 12px var(--lf);text-transform:uppercase;letter-spacing:.08em}
.ringbox{position:relative;height:clamp(380px,52vw,620px);border-radius:var(--r);background:radial-gradient(ellipse at 50% 60%,#fffaf2,transparent 70%);cursor:grab;touch-action:pan-y}
.ringbox:active{cursor:grabbing}.ringbox canvas{position:absolute;inset:0;width:100%;height:100%}
.ringbox.no3d{display:none}
[data-tilt]{transform-style:preserve-3d;transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)) translateZ(0);transition:transform .5s var(--e)}
[data-tilt].tl-on{transition:transform .08s linear}
[data-tilt]::before{content:"";position:absolute;inset:0;z-index:3;pointer-events:none;border-radius:inherit;background:radial-gradient(circle at var(--gx,50%) var(--gy,50%),rgba(255,255,255,.35),transparent 45%);opacity:0;transition:opacity .3s}
[data-tilt].tl-on::before{opacity:1}
.tile .tl{transform:translateZ(40px)}.ph .badge{transform:translateZ(30px)}
.rv{transform:perspective(900px) translateY(40px) rotateX(14deg);transform-origin:50% 100%}
.h2.rv,.sh .rv{transform:perspective(600px) rotateX(70deg)}
.tile.rv{transform:perspective(900px) translateY(50px) rotateX(18deg) scale(.95)}
.flip{position:relative;perspective:1400px;padding:18px 18px 0;cursor:grab;touch-action:pan-y}
.fin{position:relative;transform-style:preserve-3d;aspect-ratio:4/5;transition:transform .6s var(--e)}
.fin.drag{transition:none}
.fin img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:18px;backface-visibility:hidden;box-shadow:0 30px 60px -30px rgba(0,0,0,.45)}
.fin img+img{transform:rotateY(180deg)}
.fh{display:block;text-align:center;color:var(--mu);font:500 11px var(--lf);letter-spacing:.08em;margin-top:10px}
.pdi{display:block}

.acc{font:300 1.06em/1 'Frank Ruhl Libre',serif;font-style:normal;color:var(--c2,#f0506e);letter-spacing:-.01em}
.h1 .ln{display:block;overflow:hidden;padding-bottom:.06em}.h1 .ln>span{display:block;animation:lnup 1.1s var(--e) both}
.h1 .ln:nth-child(2)>span{animation-delay:.12s}.h1 .ln:nth-child(3)>span{animation-delay:.24s}
@keyframes lnup{from{transform:translateY(105%)}}
.body-intro .h1 .ln>span{animation-delay:1.35s}.body-intro .h1 .ln:nth-child(2)>span{animation-delay:1.47s}
.hs{font-size:clamp(16px,1.4vw,19px);margin-top:16px;max-width:40ch;opacity:.9}
.proof{display:flex;flex-wrap:wrap;gap:8px 18px;margin-top:22px;font-size:14px}
.proof .rt b{color:#f5b301;letter-spacing:1px;font-weight:400}.okc{opacity:.85}
/* split hero (NORDLYS × Cypress) */
.hcard.split{display:flex;flex-direction:column;justify-content:space-between;color:var(--ink);background:#fbf7f0;min-height:min(86vh,820px);padding-left:54%}
.hcard.split::before{display:none}
.hcard.split .hx{padding:clamp(28px,4.5vw,64px) clamp(28px,4.5vw,64px) 20px}.hcard.split .hx .lab{color:var(--mu)}
.hcard.split .h1{font-size:clamp(42px,5.2vw,88px)}
.hph{position:absolute;left:10px;top:10px;bottom:10px;width:calc(54% - 20px);overflow:hidden;border-radius:calc(var(--r) - 6px);isolation:isolate}
.hph>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}
.hph #hgl{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
.hcard.split.gl-on .hph>img{opacity:0;transition:opacity .6s}
.hcard.split .hbar{background:var(--ink);color:#f3ece0}
.hcard.split .hbar p{color:#f3ece0}.hcard.split .hbar .btn{background:#f3ece0;color:var(--ink);border-color:#f3ece0}
/* intro loader */
.intro{position:fixed;inset:0;z-index:100;background:var(--ink);display:grid;place-items:center;animation:curt .9s 1.1s cubic-bezier(.7,0,.2,1) forwards}
.il{display:flex;direction:ltr;font:800 clamp(56px,12vw,170px)/1 var(--hf);letter-spacing:-.04em;color:#f3ece0;overflow:hidden}
.il span{display:block;animation:lnup .7s calc(var(--d)*60ms) var(--e) both}
@keyframes curt{to{transform:translateY(-100%);visibility:hidden}}
/* outlined marquee */
.omq{overflow:hidden;white-space:nowrap;padding:clamp(28px,4vw,52px) 0 0;direction:ltr}
.omt{display:inline-flex;align-items:center;gap:36px;animation:mq2 40s linear infinite}
.omt span{font:800 clamp(48px,8vw,120px)/1 var(--hf);letter-spacing:-.04em;color:transparent;-webkit-text-stroke:1.4px var(--ink);direction:rtl}
.omt span:nth-of-type(3n+2){color:var(--ink);-webkit-text-stroke:0}.omt i{font-style:normal;font-size:28px;color:#f0506e}
@keyframes mq2{to{transform:translateX(-50%)}}
/* Halftone rows */
.h2.big{font-size:clamp(34px,5vw,76px);max-width:16ch}
.rows{list-style:none;border-top:1px solid var(--ink)}
.row{display:grid;grid-template-columns:70px 1.1fr 1.6fr 56px;align-items:center;gap:20px;padding:26px 6px;border-bottom:1px solid var(--ln);cursor:default;transition:background .35s,padding .35s var(--e);border-radius:16px}
.row:hover{background:var(--ink);color:#f3ece0;padding-inline:22px}.row:hover p{color:#cfc6b8}
.rn{font:500 13px var(--lf);color:var(--mu)}.row b{font:800 clamp(22px,2.4vw,34px)/1.05 var(--hf);letter-spacing:-.02em}
.row p{color:var(--mu)}.ra{display:grid;place-items:center;width:48px;height:48px;border-radius:50%;border:1px solid currentColor;transition:transform .35s var(--e)}
.row:hover .ra{transform:rotate(-45deg);background:#f0506e;border-color:#f0506e;color:#fff}
.rfloat{position:fixed;top:0;left:0;width:240px;aspect-ratio:4/5;object-fit:cover;border-radius:18px;pointer-events:none;z-index:40;opacity:0;transform:translate(-50%,-50%) scale(.8) rotate(-4deg);transition:opacity .25s,transform .35s var(--e);box-shadow:0 30px 60px -25px rgba(0,0,0,.5)}
.rfloat.on{opacity:1;transform:translate(-50%,-50%) scale(1) rotate(3deg)}
/* rail (Cypress "homes this season") */
.rnav{display:flex;gap:8px}.rb{border:1px solid var(--ln);background:#fffaf2}
.rail{display:grid;grid-auto-flow:column;grid-auto-columns:clamp(240px,27vw,380px);gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding-bottom:6px}
.rail::-webkit-scrollbar{display:none}.rc{scroll-snap-align:start;position:relative}.rc small{color:var(--mu);font-size:13px;display:block;margin-top:2px}
/* halftone story image */
.ht{position:relative}.ht::after{content:"";position:absolute;inset:auto auto 0 0;width:60%;height:55%;background:radial-gradient(circle,#f0506e 1.6px,transparent 2px) 0 0/11px 11px;-webkit-mask:linear-gradient(35deg,#000,transparent 70%);mask:linear-gradient(35deg,#000,transparent 70%);mix-blend-mode:multiply;opacity:.75;pointer-events:none}
@media(max-width:1000px){.grid{grid-template-columns:repeat(3,1fr)}.nav{display:none}#mbtn{display:inline-grid}.perks ul{grid-template-columns:1fr 1fr}.perks li:nth-child(3){border:0}.revs{grid-template-columns:1fr 1fr}}
@media(max-width:700px){.hcard.split{padding-left:0}.hph{position:relative;left:auto;top:auto;bottom:auto;width:auto;align-self:stretch;height:54vh;margin:0 10px;order:2}.hcard.split .hx{order:1;padding:26px 22px 18px}.hcard.split .hbar{order:3;margin:12px}.row{grid-template-columns:40px 1fr 44px;gap:12px;padding:20px 4px}.row p{grid-column:2/4;grid-row:2;margin-top:-6px}.ra{width:40px;height:40px;grid-column:3;grid-row:1}.rfloat{display:none}.rail{grid-auto-columns:72%}.omt span{font-size:52px}
 .grid{grid-template-columns:1fr 1fr;gap:22px 10px}.tiles{grid-template-columns:1fr 1fr;grid-auto-rows:150px;gap:10px}.tiles.n4 .t0{grid-column:span 2;grid-row:span 2}.tiles.n4 .t1{grid-column:span 1;grid-row:span 2}.tiles.n4 .t2,.tiles.n4 .t3{grid-column:span 1;grid-row:span 1}
 .tiles:not(.n4) .tile{grid-column:span 1}.hl{display:none}.hbar{border-radius:22px;flex-direction:column;align-items:stretch;padding:14px;text-align:center}.hbar .btn{width:100%}.hcard{min-height:76vh}.ringbox{height:330px}.pbar ul{border-radius:20px;padding:12px 16px;gap:8px 14px;font-size:12px}.hdr{top:8px;margin-top:8px}.hin{height:56px}.split,.fg{grid-template-columns:1fr}.lk{grid-template-columns:1fr 1fr}.lk figure:nth-child(2){margin-top:0}.lk figure:nth-child(3){display:none}
 .revs{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin-inline:calc(-1*var(--g));padding-inline:var(--g)}.rev{flex:0 0 82%;scroll-snap-align:start}
 .qa{opacity:1;transform:none;width:34px;height:34px}.ci{flex-direction:column;gap:2px;font-size:14px}.chips{flex-wrap:nowrap;overflow-x:auto;width:100%;scrollbar-width:none}.chip{white-space:nowrap}
 .perks li{padding:20px 14px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.rv{opacity:1;transform:none}}
"""

JS = r"""
(function(){var d=document,$=function(s){return d.querySelector(s)},$$=function(s){return [].slice.call(d.querySelectorAll(s))};
var P={};C.P.forEach(function(p){P[p.id]=p});var K='cart_'+C.brand,cart=[];try{cart=JSON.parse(localStorage.getItem(K))||[]}catch(e){}
function m(v){return '<bdi>'+v.toLocaleString('he-IL')+' '+C.cur+'</bdi>'}
var scr=$('#scr');function open(el){$$('.dr.on').forEach(function(x){x.classList.remove('on')});el.classList.add('on');scr.classList.add('on')}
function close(){$$('.dr.on').forEach(function(x){x.classList.remove('on')});scr.classList.remove('on')}
scr.onclick=close;$$('[data-x]').forEach(function(b){b.onclick=close});d.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
$('#mbtn').onclick=function(){open($('#menu'))};$('#cbtn').onclick=function(){render();open($('#cart'))};
function filt(f){$$('.chip').forEach(function(c){c.classList.toggle('on',c.dataset.f===f)});$$('.card').forEach(function(c){c.classList.toggle('hide',f!=='all'&&c.dataset.c!==f);if(f!=='all'||1)c.classList.add('in')})}
$$('[data-f]').forEach(function(a){a.addEventListener('click',function(){filt(a.dataset.f);if(!a.classList.contains('chip'))close()})});
var cur=null,size=null;
function pd(id){var p=P[id];cur=p;size=null;$('#pdn').textContent=p.n;$('#pdc').textContent=p.cn+(p.col?' · '+p.col:'');
 $('#pdp').innerHTML=(p.cp?'<s>'+m(p.cp)+'</s>':'')+m(p.p);$('#pdd').textContent=p.d;
 $('#pdi').innerHTML='<img src="'+p.i+'" alt="">'+(p.i2?'<img src="'+p.i2+'" alt="">':'<img src="'+p.i+'" alt="" style="filter:grayscale(.2) brightness(.95)">');fa=0;fset();
 $('#pds').innerHTML=p.s.map(function(s){return '<button>'+s+'</button>'}).join('');$('#pdm').textContent='';
 $$('#pds button').forEach(function(b){b.onclick=function(){size=b.textContent;$$('#pds button').forEach(function(x){x.classList.toggle('on',x===b)});$('#pdm').textContent=''}});
 if(p.s.length===1){size=p.s[0];$('#pds button').classList.add('on')}open($('#pd'))}
$$('[data-open]').forEach(function(b){b.onclick=function(){pd(b.dataset.open)}});window.SK_OPEN=pd;
var fin=$('#pdi'),fa=0,fd=null;function fset(){fin.style.transform='rotateY('+fa+'deg)'}
$('#flip').addEventListener('pointerdown',function(e){fd={x:e.clientX,a:fa};fin.classList.add('drag')});
addEventListener('pointermove',function(e){if(fd){fa=fd.a+(e.clientX-fd.x)*-.6;fset()}});
addEventListener('pointerup',function(e){if(!fd)return;fin.classList.remove('drag');var moved=Math.abs(e.clientX-fd.x)>5;fd=null;
 if(!moved)fa+=180;fa=Math.round(fa/180)*180;fset()});
var fine=matchMedia('(hover:hover)').matches;
$$('.ph,.tile').forEach(function(el){el.setAttribute('data-tilt','');if(!fine)return;
 el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  el.classList.add('tl-on');el.style.setProperty('--ry',((x-.5)*14)+'deg');el.style.setProperty('--rx',((.5-y)*12)+'deg');el.style.setProperty('--gx',x*100+'%');el.style.setProperty('--gy',y*100+'%')});
 el.addEventListener('pointerleave',function(){el.classList.remove('tl-on');el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')})});
var hc=$('.hcard'),hx=0,hy=0,tx=0,ty=0;addEventListener('pointermove',function(e){tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1},{passive:true});
(function hl(){hx+=(tx-hx)*.08;hy+=(ty-hy)*.08;hc.style.setProperty('--mx',hx.toFixed(3));hc.style.setProperty('--my',hy.toFixed(3));requestAnimationFrame(hl)})();
function save(){localStorage.setItem(K,JSON.stringify(cart));var n=cart.reduce(function(a,b){return a+b.q},0);$('#cn').textContent=n}
$('#pda').onclick=function(){if(!size){$('#pdm').textContent='בחרו מידה';return}
 var f=cart.filter(function(x){return x.id===cur.id&&x.s===size})[0];if(f)f.q++;else cart.push({id:cur.id,s:size,q:1});save();close();toast('נוסף לסל · '+cur.n)};
function toast(t){var el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(function(){el.classList.remove('on')},2200)}
function render(){var tot=0,h='';cart.forEach(function(x,i){var p=P[x.id];if(!p)return;tot+=p.p*x.q;
 h+='<div class="it"><img src="'+p.i+'" alt=""><div><b>'+p.n+'</b><small>מידה '+x.s+'</small><span class="q"><button data-q="'+i+'" data-d="1">+</button><span>'+x.q+'</span><button data-q="'+i+'" data-d="-1">−</button></span></div><b>'+m(p.p*x.q)+'</b></div>'});
 $('#cl').innerHTML=h||'<p class="empty">הסל ריק</p>';$('#ct').innerHTML=m(tot);
 if(C.free){var left=C.free-tot;$('#fs').innerHTML=(left>0?'עוד <b>'+m(left)+'</b> למשלוח חינם':'יש לך משלוח חינם')+'<div class="bar"><i style="width:'+Math.min(100,tot/C.free*100)+'%"></i></div>'}else $('#fs').style.display='none';
 $$('[data-q]').forEach(function(b){b.onclick=function(){var x=cart[b.dataset.q];x.q+=+b.dataset.d;if(x.q<1)cart.splice(b.dataset.q,1);save();render()}})}
$('#co').onclick=function(){if(!cart.length)return;var t='היי, אני רוצה להזמין:\n'+cart.map(function(x){var p=P[x.id];return '• '+p.n+' · מידה '+x.s+' · '+x.q+' יח׳'}).join('\n');
 if(C.wa)window.open('https://wa.me/'+C.wa+'?text='+encodeURIComponent(t),'_blank');else toast('בחנות האמיתית: מעבר לקופה')};
if(d.getElementById('intro')){d.body.classList.add('body-intro');setTimeout(function(){var it=d.getElementById('intro');it&&it.remove()},2200)}
var rf=d.getElementById('rfloat');if(rf&&matchMedia('(hover:hover)').matches){$$('.row').forEach(function(r){r.addEventListener('pointerenter',function(){if(r.dataset.img){rf.src=r.dataset.img;rf.classList.add('on')}});r.addEventListener('pointerleave',function(){rf.classList.remove('on')})});
 addEventListener('pointermove',function(e){rf.style.left=e.clientX+'px';rf.style.top=e.clientY+'px'},{passive:true})}
$$('[data-rail]').forEach(function(b){b.onclick=function(){var r=d.getElementById('rail');r.scrollBy({left:-b.dataset.rail*r.clientWidth*.8,behavior:'smooth'})}});
save();
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
$$('.rv').forEach(function(el,i){el.style.transitionDelay=(i%4)*70+'ms';io.observe(el)});
})();
"""

if __name__ == '__main__':
    files = sys.argv[1:] or [os.path.join(KIT, 'stores', f) for f in sorted(os.listdir(os.path.join(KIT, 'stores'))) if f.endswith('.json')]
    for f in files:
        build(f)
