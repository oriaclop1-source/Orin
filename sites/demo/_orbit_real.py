"""ORBIT-style demos for real businesses: real GLB model + scroll scenes (the exact ORBIT look Ori loved).
Run: python3 sites/demo/_orbit_real.py   (configs in _orbit_real_sites.py)
Shared JS engine: sites/demo/_orbit_real.js. CSS is taken from sites/demo/orbit/index.html so the look stays identical.
"""
import html, json, os, re, shutil, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
PX = '/tmp/claude-0/s/350300519716/scratchpad/px'
E = html.escape

src = open(os.path.join(HERE, 'orbit/index.html'), encoding='utf-8').read().split('\n')
BASE_CSS = '\n'.join(src[13:135] + src[143:153]).replace('.nav.light', '.nav.lt')

EXTRA_CSS = r"""
.h1{text-shadow:0 2px 34px rgba(0,0,0,.55)}
.demo b{color:#fff;font-weight:700}
body.dim #glow{opacity:.55}
.navb{display:inline-flex;align-items:center;gap:10px;height:44px;padding:0 18px;border-radius:999px;background:var(--paper);color:var(--ink);font-weight:600;font-size:14px}
.nav.lt .navb{background:var(--ink);color:var(--paper)}
.navb .d{width:8px;height:8px;border-radius:50%;background:var(--grn);box-shadow:0 0 0 4px rgba(62,207,142,.25)}
.loc{font:500 12px var(--mono);letter-spacing:.08em;color:var(--mu);text-transform:uppercase}
/* bento */
.bento{display:grid;grid-template-columns:repeat(6,1fr);grid-auto-rows:clamp(150px,17vw,250px);gap:14px}
.tile{position:relative;border-radius:26px;overflow:hidden;background:var(--paper2);transform:perspective(900px) rotateX(var(--rx,0)) rotateY(var(--ry,0));transition:transform .5s var(--e)}
.tile.t{transition:transform .08s linear}
.tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform 1.2s var(--e)}.tile:hover img{transform:scale(1.05)}
.tile::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(transparent 45%,rgba(0,0,0,.6))}
.tile .tn{position:absolute;left:20px;bottom:18px;right:20px;z-index:2;color:#fff}
.tile .tn b{display:block;font:800 clamp(22px,2.2vw,34px)/1 var(--sans);letter-spacing:-.04em}
.tile .tn small{font:500 11px var(--mono);letter-spacing:.08em;text-transform:uppercase;opacity:.85}
.tile .no{position:absolute;top:14px;left:14px;z-index:2;background:var(--paper);color:var(--ink);font:600 11px/1 var(--mono);padding:7px 10px;border-radius:999px}
.b1{grid-column:span 3;grid-row:span 2}.b2{grid-column:span 3}.b3{grid-column:span 2}.b4{grid-column:span 1}.b5{grid-column:span 2;grid-row:span 1}.b6{grid-column:span 4}
/* quote */
.qwrap{display:grid;grid-template-columns:1.1fr 1fr;gap:16px}
.qcard{background:var(--ink);color:var(--paper);border-radius:28px;padding:clamp(24px,3vw,40px)}
.qcard .lab{color:var(--mu)}
.qcard h3{font:800 clamp(30px,3.4vw,52px)/.95 var(--sans);letter-spacing:-.045em;margin:12px 0 22px}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}
.chips button{height:44px;padding:0 18px;border-radius:999px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.22);font-size:14px;font-weight:600;transition:.25s}
.chips button.on{background:var(--paper);color:var(--ink)}
.chips button.on::before{content:"✓ ";color:var(--c3)}
.qcard input{width:100%;height:50px;border-radius:16px;border:0;background:rgba(255,255,255,.08);color:var(--paper);padding:0 18px;font:inherit;margin-bottom:10px;outline:none;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
.qcard input:focus{box-shadow:inset 0 0 0 1.5px var(--c1)}
.qprev{background:#fffaf2;border:1px solid #dcd2c1;border-radius:28px;padding:clamp(24px,3vw,40px);display:flex;flex-direction:column;gap:16px}
.bubble{align-self:flex-start;max-width:100%;background:#dcf8c6;color:#111;border-radius:18px 18px 18px 4px;padding:16px 18px;white-space:pre-wrap;font-size:15px;line-height:1.5;direction:auto;unicode-bidi:plaintext;box-shadow:0 8px 24px -16px rgba(0,0,0,.4)}
.wab{display:inline-flex;align-items:center;justify-content:center;gap:10px;height:56px;border-radius:999px;background:#25d366;color:#06301a;font-weight:700;font-size:16px;margin-top:auto}
.wab svg{width:22px;height:22px}
.facts{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.fact{background:#fffaf2;border:1px solid #dcd2c1;border-radius:24px;padding:24px}
.fact b{display:block;font:800 22px/1.15 var(--sans);letter-spacing:-.03em;margin-top:10px}.fact span{color:#6f675d;font-size:15px}
.fact a{text-decoration:underline;text-underline-offset:3px}
.mbar{display:none}
@media(max-width:900px){
 .bento{grid-template-columns:1fr 1fr;grid-auto-rows:170px}.b1{grid-column:span 2;grid-row:span 2}.b2,.b6{grid-column:span 2}.b3,.b4,.b5{grid-column:span 1}
 .qwrap,.facts{grid-template-columns:1fr}
 .navb span.t{display:none}
 .mbar{display:flex;position:fixed;left:10px;right:10px;bottom:10px;z-index:60;gap:8px}
 .mbar a{flex:1;height:52px;border-radius:999px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15px;background:var(--paper);color:var(--ink)}
 .mbar a.w{background:#25d366;color:#06301a}
 footer{padding-bottom:70px}.cw .w{padding-bottom:90px}.sw{flex-wrap:wrap}.sw button{height:42px;font-size:13px}
}
"""

WA_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3a.4.4 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z"/></svg>'


def img(c, name):
    """resize a pexels source photo into the demo's img/ folder"""
    d = os.path.join(HERE, c['slug'], 'img'); os.makedirs(d, exist_ok=True)
    out = os.path.join(d, name + '.jpg')
    if not os.path.exists(out):
        subprocess.run(['python3', '-c', f"""
from PIL import Image
im=Image.open('{PX}/{name}.jpg').convert('RGB'); im.thumbnail((1600,1600)); im.save('{out}',quality=80,optimize=True)"""], check=True)
    return f'img/{name}.jpg'


UI_EN = dict(quote='Quote', get_quote='Get a quote', loading='Loading 3D', banner='<b>Concept demo</b> · photos for illustration',
  live='Live 3D · tap to change', send_wa='Send it on WhatsApp', tap_one='Tap one · it goes into your quote', studio='The studio',
  clients='Clients', real_rev='Real reviews', q_lab='Quote in 30 seconds', q_h2=('Tell us', 'what you need.'), pick='01 · Pick',
  area='Your area (e.g. {})', name='Your name', send='02 · Send · {} answers on WhatsApp', wa_btn='Send on WhatsApp',
  faq_lab='Before you ask', faq_h='Questions.', visit='Visit', talk='Talk', site='Site', faq='FAQ', call='Call', scroll='SCROLL',
  fine='Concept demo · not the official site yet · photos for illustration', arrow='→')
UI_HE = dict(quote='הצעת מחיר', get_quote='לבדיקת תאריך', loading='טוען תלת־ממד', banner='<b>דמו</b> · התמונות להמחשה',
  live='תלת־ממד חי · לחצו להחליף', send_wa='שלחו בוואטסאפ', tap_one='לחיצה מוסיפה לבקשה', studio='פרטים',
  clients='לקוחות', real_rev='ביקורות אמיתיות', q_lab='בקשה ב־30 שניות', q_h2=('ספרו לנו', 'על האירוע.'), pick='01 · בוחרים',
  area='מיקום האירוע (למשל {})', name='השם שלכם', send='02 · שולחים · {} עונה בוואטסאפ', wa_btn='שליחה בוואטסאפ',
  faq_lab='לפני שאתם שואלים', faq_h='שאלות.', visit='כתובת', talk='דברו איתנו', site='באתר', faq='שאלות', call='התקשרו', scroll='גללו',
  fine='דמו · זה עדיין לא האתר הרשמי · התמונות להמחשה', arrow='←')

HE_CSS = r"""
:root{--sans:'Heebo',system-ui,sans-serif;--serif:'Frank Ruhl Libre',Georgia,serif;--mono:'Heebo',system-ui,sans-serif;--big:'Anton','Heebo',sans-serif}
body{font-family:var(--sans)}
.h1,.call h2,.cw .h2,.h2l,.qcard h3,.price,.tile .tn b,.fact b,.fg .bigc,.logo,.faq summary{letter-spacing:-.015em}
.h1{font-weight:900;line-height:1}.call h2,.h2l,.cw .h2{line-height:1.02}
em.s{font-style:normal;font-weight:500;letter-spacing:0}
.rev q{font-style:normal;font-size:23px;line-height:1.35}
.lab,.loc,.tile .tn small,.price small,.call .spec small{letter-spacing:.02em}
#big span{font-weight:900;letter-spacing:-.03em}
#big span[data-k='0']{translate:-9vw 0}#big span[data-k='1'],#big span[data-k='3']{translate:-15vw 0}#big span[data-k='2']{translate:15vw 0}
.hero .rt,.buy{text-align:left}
.btn .ar{margin-right:0;margin-left:-12px}
.logo sup{margin-left:0;margin-right:2px}
.tile .no{left:auto;right:14px}
.bubble{border-radius:18px 18px 4px 18px}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.step{background:#fffaf2;border:1px solid #dcd2c1;border-radius:24px;padding:26px}
.step i{font:800 44px/1 var(--sans);font-style:normal;color:var(--c2)}.step b{display:block;font:800 24px/1.2 var(--sans);margin:12px 0 6px}.step span{color:#6f675d}
.offer{display:grid;grid-template-columns:1.2fr 1fr;gap:16px;align-items:stretch}
.offer .oc{background:var(--ink);color:var(--paper);border-radius:28px;padding:clamp(26px,3.4vw,48px);display:flex;flex-direction:column;gap:14px}
.offer .oc .pr{font:900 clamp(64px,9vw,140px)/.9 var(--sans)}.offer .oc s{color:var(--mu);font-size:.35em;margin-left:14px;font-weight:700}
.offer .oc .pr{text-align:right}
.offer .oi{border-radius:28px;overflow:hidden;min-height:280px;position:relative}.offer .oi img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
@media(max-width:900px){.hero .rt,.buy{text-align:right}.steps,.offer{grid-template-columns:1fr}#big span{translate:0 0!important}}
"""


def page(c):
    slug = c['slug']
    he = c.get('lang') == 'he'
    T = UI_HE if he else UI_EN
    os.makedirs(os.path.join(HERE, slug), exist_ok=True)
    W = c['words']  # 5 giant words
    sc = c['scenes']  # 3 dicts: lab,h,em,p,spec[(b,small)]
    cfg = {k: c[k] for k in ('KD', 'KM', 'glows', 'hs', 'wa') if k in c}
    if he:  # mirror the stage: text sits on the right, so the model moves to the left
        cfg['KD'] = [[k[0], -k[1], -k[2], -k[3], k[4], k[5]] for k in c['KD']]
        cfg['KM'] = [[k[0], -k[1], -k[2], -k[3], k[4], k[5]] for k in c['KM']]
    cfg.update(model='../_models/' + c['glb'], sw=c.get('sw', []), fit=c.get('fit', 3.1), fitAxis=c.get('fitAxis', 'x'),
               hide=c.get('hide'), clear=c.get('clear'), strip=c.get('strip'), stripColor=c.get('stripColor'), rot=c.get('rot'),
               explode=c.get('explode'), night=c.get('night'), glowMat=c.get('glowMat'), rim=c.get('rim'), exposure=c.get('exposure'),
               wa_hi=c['wa_hi'], wa_svc=c.get('wa_svc', 'I need'), wa_sw=c.get('wa_sw', 'Look'), wa_area=c.get('wa_area', 'Area'), wa_name=c.get('wa_name', 'Name'))
    scenes = ''
    for i, s in enumerate(sc):
        spec = ''.join(f'<div><b>{E(b)}</b><small>{E(sm)}</small></div>' for b, sm in s.get('spec', []))
        scenes += f'''
 <section class="sc{' r' if i == 1 else ''}"{' id="s1"' if i == 0 else ''} data-s="{i+1}"><div class="w"><div class="call">
  <span class="num">0{i+1}</span><span class="lab">{E(s['lab'])}</span><h2>{E(s['h'])} <em class="s">{E(s['em'])}</em></h2>
  <p>{E(s['p'])}</p>{f'<div class="spec">{spec}</div>' if spec else ''}
 </div></div></section>'''
    sw = ''.join(f'<button{" class=on" if i == 0 else ""}><i style="background:{s["color"]}"></i>{E(s["label"])}</button>' for i, s in enumerate(c.get('sw', [])))
    tiles = ''
    for i, t in enumerate(c['tiles']):
        tiles += f'<a class="tile rv b{i+1}" data-tilt data-s="{E(t.get('he', t['name']))}" href="#quote"><img src="{img(c, t["img"])}" alt="{E(t["name"])}" loading="lazy"><span class="no">0{i+1}</span><span class="tn"><b>{E(t["name"])}</b><small>{E(t["note"])}</small></span></a>'
    chips = ''.join(f'<button data-s="{E(t.get("he", t["name"]))}">{E(t["name"])}</button>' for t in c['tiles'])
    revs = ''.join(f'<figure class="rev rv"><span class="st">{"★" * r.get("stars", 5)}</span><q>{E(r["q"])}</q><small>{E(r["who"])}</small></figure>' for r in c.get('reviews', []))
    facts = ''.join(f'<div class="fact rv"><span class="lab">{E(f[0])}</span><b>{f[1]}</b><span>{E(f[2])}</span></div>' for f in c['facts'])
    faq = ''.join(f'<details><summary>{E(q)}<i>+</i></summary><p>{E(a)}</p></details>' for q, a in c['faq'])
    tel = c['tel']
    extra = ''
    if c.get('offer'):
        o = c['offer']
        extra += f'''
 <section class="sec" id="offer" style="padding-top:0"><div class="w">
  <div class="sh"><div><span class="lab">{E(o['lab'])}</span><h2 class="h2l rv">{E(o['h'][0])} <em class="s">{E(o['h'][1])}</em></h2></div></div>
  <div class="offer"><div class="oc rv"><span class="lab">{E(o['small'])}</span><div class="pr" dir="ltr">{E(o['price'])}<s>{E(o['was'])}</s></div><p style="color:#cfc6b8;max-width:36ch">{E(o['p'])}</p>
   <a class="btn" style="align-self:flex-start;margin-top:auto" data-wa target="_blank" rel="noopener">{E(o['cta'])} <span class="ar">{T['arrow']}</span></a></div>
   <div class="oi rv"><img src="{img(c, o['img'])}" alt="" loading="lazy"></div></div>
 </div></section>'''
    if c.get('steps'):
        st = ''.join(f'<div class="step rv"><i>0{i+1}</i><b>{E(a)}</b><span>{E(b)}</span></div>' for i, (a, b) in enumerate(c['steps']))
        extra += f'''
 <section class="sec" style="padding-top:0"><div class="w">
  <div class="sh"><div><span class="lab">{E(c['steps_lab'])}</span><h2 class="h2l rv">{E(c['steps_h'][0])} <em class="s">{E(c['steps_h'][1])}</em></h2></div></div>
  <div class="steps">{st}</div>
 </div></section>'''
    doc = f'''<!doctype html>
<html lang="{'he' if he else 'en'}" dir="{'rtl' if he else 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>{E(c['name'])} — {E(c['tagline'])}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton{'&family=Heebo:wght@400;500;700;800;900&family=Frank+Ruhl+Libre:wght@500;700' if he else ''}&family=Inter+Tight:wght@400;500;600;700;800&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<link rel="modulepreload" href="https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js">
<link rel="preload" href="../_models/{c['glb']}" as="fetch" crossorigin>
<style>
{BASE_CSS}
{EXTRA_CSS}
{HE_CSS if he else ''}
</style>
<script type="importmap">{{"imports":{{"three":"https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/"}}}}</script>
<script>window.CFG={json.dumps(cfg, ensure_ascii=False)}</script>
</head>
<body>
<div id="ld" aria-hidden="true"><div class="top"><span class="lab">{E(c['name'])} · {T['loading']}</span><span class="lab">{E(c['city'])}</span></div><div><div class="n" id="ldn">0</div><div class="bar"><i id="ldb"></i></div></div></div>
<div class="demo"><span dir="rtl">הצעה לעיצוב מחדש · זה עדיין לא האתר הרשמי</span> · {T['banner']}</div>

<header class="nav" id="nav"><div class="in">
 <a class="logo" href="#top">{E(c['logo'])}<sup>{E(c.get('sup', ''))}</sup></a>
 <nav class="links"><a href="#s1">{E(c['nav'][0])}</a><a href="#colors">{E(c['nav'][1])}</a><a href="#work">{E(c['nav'][2])}</a><a href="#quote">{T['quote']}</a>{f'<a href="{c["gallery"][1]}">{E(c["gallery"][0])}</a>' if c.get('gallery') else ''}</nav>
 <a class="navb" href="#quote"><i class="d"></i><span class="t">{T['get_quote']}</span><span class="m">WhatsApp</span></a>
</div></header>

<div id="glow"></div>
<div id="big" aria-hidden="true">{''.join(f'<span data-k="{i}"{"" if i == 0 else " class=hide"}>{E(w)}</span>' for i, w in enumerate(W))}</div>
<canvas id="gl" aria-label="{E(c['alt3d'])}"></canvas>
<svg id="hs" aria-hidden="true"><g id="h1"><line/><circle class="r" r="8"/><circle class="d" r="5"/></g><g id="h2"><line/><circle class="r" r="8"/><circle class="d" r="5"/></g><g id="h3"><line/><circle class="r" r="8"/><circle class="d" r="5"/></g></svg>
<div class="grain"></div>

<main id="top">
<div id="story">
 <section class="sc hero" data-s="0"><div class="w hrow">
  <div>
   <span class="lab">{E(c['kicker'])}</span>
   <h1 class="h1"><span class="mask"><span>{E(c['h1'][0])}</span></span><span class="mask"><span><em class="s">{E(c['h1'][1])}</em></span></span></h1>
   <p class="sub">{E(c['sub'])}</p>
   <div class="acts"><a class="btn" href="#quote">{T['get_quote']} <span class="ar">{T['arrow']}</span></a><a class="btn ghost" href="#s1">{E(c['cta2'])}</a></div>
  </div>
  <div class="rt">
   <div class="pbar"><b class="pl">+</b>{''.join(f'<span>{E(p)} <i class="ck">✓</i></span>' for p in c['pbar'])}</div>
   <span class="scroll"><i></i>{T['scroll']}</span>
  </div>
 </div></section>
{scenes}

 <section class="sc cw" id="colors" data-s="4"><div class="w">
  <div>
   <span class="lab">{E(c['cw_lab'])}</span>
   <h2 class="h2">{E(c['cw_h'][0])} <em class="s">{E(c['cw_h'][1])}</em></h2>
   <div class="sw" id="sw">{sw}</div>
   <span class="lab" style="margin-top:4px">{T['live']}</span>
  </div>
  <div class="buy">
   <div class="price"><small>{E(c['buy_small'])}</small>{E(c['buy_big'])}</div>
   <p style="color:#cfc6b8;max-width:30ch">{E(c['buy_p'])}</p>
   <a class="btn" href="#quote">{T['send_wa']} <span class="ar">+</span></a>
  </div>
 </div></section>
</div>

<div class="light">
 <section class="sec" id="work"><div class="w">
  <div class="sh"><div><span class="lab">{E(c['work_lab'])}</span><h2 class="h2l rv">{E(c['work_h'][0])} <em class="s">{E(c['work_h'][1])}</em></h2></div><span class="lab">{T['tap_one']}</span></div>
  <div class="bento">{tiles}</div>
 </div></section>

{extra}
 <section class="sec" style="padding-top:0"><div class="w">
  <div class="sh"><div><span class="lab">{T['studio']}</span></div></div>
  <div class="facts">{facts}</div>
 </div></section>
{f"""
 <section class="sec" style="padding-top:0"><div class="w">
  <div class="sh"><div><span class="lab">{T['clients']}</span><h2 class="h2l rv">{E(c['rev_h'][0])} <em class="s">{E(c['rev_h'][1])}</em></h2></div></div>
  <p class="note">{T['real_rev']} · {E(c['rev_src'])}</p>
  <div class="revs">{revs}</div>
 </div></section>""" if revs else ''}

 <section class="sec" id="quote" style="padding-top:0"><div class="w">
  <div class="sh"><div><span class="lab">{T['q_lab']}</span><h2 class="h2l rv">{T['q_h2'][0]} <em class="s">{T['q_h2'][1]}</em></h2></div></div>
  <div class="qwrap">
   <div class="qcard"><span class="lab">{T['pick']}</span><h3>{E(c['q_h'])}</h3>
    <div class="chips" id="qs">{chips}</div>
    <input id="qa" placeholder="{T['area'].format(E(c['q_area']))}" autocomplete="address-level2">
    <input id="qn" placeholder="{T['name']}" autocomplete="name">
   </div>
   <div class="qprev"><span class="lab">{T['send'].format(E(c['q_who']))}</span><div class="bubble" id="qm"></div><a class="wab" data-wa target="_blank" rel="noopener">{WA_SVG} {T['wa_btn']}</a></div>
  </div>
 </div></section>

 <section class="sec" id="faq" style="padding-top:0"><div class="w">
  <div class="sh"><div><span class="lab">{T['faq_lab']}</span><h2 class="h2l rv">{T['faq_h']}</h2></div></div>
  <div class="faq">{faq}</div>
 </div></section>
</div>

<footer><div class="w">
 <div class="fg">
  <div><span class="bigc">{E(c['h1'][0])} <em class="s">{E(c['h1'][1])}</em></span></div>
  <div><b>{T['visit']}</b><span>{E(c['addr'])}</span></div>
  <div><b>{T['talk']}</b><a href="tel:{tel}">{E(c['tel_show'])}</a><a data-wa target="_blank" rel="noopener">WhatsApp</a></div>
  <div><b>{T['site']}</b><a href="#work">{E(c['nav'][2])}</a><a href="#faq">{T['faq']}</a>{f'<a href="{c["gallery"][1]}">{E(c["gallery"][0])}</a>' if c.get('gallery') else ''}</div>
 </div>
 <div class="giant">{E(c['giant'])}</div>
 <div class="fine"><span>{T['fine']}</span><span>{E(c['credit'])}</span></div>
</div></footer>
</main>
<div class="mbar"><a href="tel:{tel}">{T['call']}</a><a class="w" data-wa target="_blank" rel="noopener">{'וואטסאפ' if he else 'WhatsApp'}</a></div>

<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js"></script>
<script type="module" src="../_orbit_real.js"></script>
</body>
</html>
'''
    doc = doc.replace('<span class="m">WhatsApp</span>', '')
    open(os.path.join(HERE, slug, 'index.html'), 'w', encoding='utf-8').write(doc)
    print('built', slug)


if __name__ == '__main__':
    import sys
    sys.path.insert(0, HERE)
    from _orbit_real_sites import SITES
    only = sys.argv[1:]
    for c in SITES:
        if not only or c['slug'] in only:
            page(c)
