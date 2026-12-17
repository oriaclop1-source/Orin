#!/usr/bin/env python3
"""Builds sites/sheket/index.html — KAV style, structure from spec.md."""
import json, os, re
from html import escape as E
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
REF = open(os.path.join(HERE, '..', 'demo', 'hatan', 'index.html'), encoding='utf-8').read()
CSS = re.search(r'<style>(.*?)</style>', REF, re.S).group(1)

def sz(n):
    return Image.open(os.path.join(HERE, 'img', n + '.jpg')).size

def img(n, alt='', lazy=True, cls=''):
    w, h = sz(n)
    return f'<img src="img/{n}.jpg" alt="{E(alt)}"{" loading=\"lazy\"" if lazy else ""} width="{w}" height="{h}"{f" class=\"{cls}\"" if cls else ""}>'

# id, name, price, img, colors [(name, hex)], category, sizes
PRODUCTS = [
 ('tee-heavy', 'טישרט כבדה 240 גר׳', 89, 'p1', [('לבן', '#f4f1ea'), ('שחור', '#1a1918'), ('חול', '#d8c9ad')], 'tee'),
 ('tee-over', 'טישרט אוברסייז', 99, 'p2', [('לבן', '#f4f1ea'), ('אפור', '#9a978f')], 'tee'),
 ('merino', 'סוודר מרינו דק', 289, 'p3', [('שמנת', '#eee6d6'), ('שחור', '#1a1918'), ('קאמל', '#b48a5a')], 'knit'),
 ('cotton-knit', 'סוודר כותנה עבה', 249, 'p4', [('אפור', '#b9b5ad'), ('זית', '#6b6b45')], 'knit'),
 ('linen-wide', 'מכנסי פשתן רחבים', 219, 'p5', [('חול', '#d8c9ad'), ('לבן', '#f4f1ea')], 'pants'),
 ('wool-jacket', 'ז׳קט צמר', 449, 'p6', [('חרדל', '#c39a3a'), ('קאמל', '#b48a5a')], 'outer'),
 ('balloon', 'ג׳ינס בלון', 259, 'p7', [('כחול בהיר', '#9db4c8'), ('כחול', '#3e5a78')], 'pants'),
 ('blazer', 'בלייזר אוברסייז', 389, 'p8', [('בז׳', '#cdbb9c'), ('אפור', '#8d8a84')], 'outer'),
]
TOPS = [('tee-heavy', 'טישרט כבדה', 89, 'p1'), ('merino', 'סוודר מרינו', 289, 'p3'), ('crew', 'סווטשירט קרו', 199, 'set2')]
BOTTOMS = [('linen-wide', 'מכנסי פשתן', 219, 'p5'), ('balloon', 'ג׳ינס בלון', 259, 'p7'), ('tailored', 'מכנס מחויט רחב', 239, 'set1')]
CATS = [('סריגים', 'c-knit', 'knit'), ('חולצות', 'c-shirt', 'shirt'), ('טישרטים', 'c-tee', 'tee'), ('מכנסיים', 'c-pants', 'pants'), ('מעילים', 'c-coat', 'outer'), ('ג׳ינס', 'c-denim', 'pants')]

EXTRA = """.btn{white-space:nowrap}
/* ---- type system: bold grotesk + serif accent + english editorial ---- */
:root{--disp:'Heebo',system-ui,sans-serif;--acc:'Bellefair','Frank Ruhl Libre',serif;--en:'Instrument Serif',Georgia,serif;--dark:#0e0d0c}
.h-xl,.h-l,.h-m,.camp h3,.ih{font-family:var(--disp);font-weight:900;letter-spacing:-.045em}
.h-l{font-size:clamp(36px,5.4vw,80px);line-height:.98}
.h-l em,.h-m em,.camp h3 em,.ih em{font-family:var(--acc);font-style:normal;font-weight:400;letter-spacing:-.01em;color:var(--ac);font-size:1.08em}
.camp h3 em{color:#f0c9b4}
.en{font-family:var(--en);font-style:italic;letter-spacing:0;text-transform:none;direction:ltr;unicode-bidi:isolate}
.eyebrow .en{font-size:15px;color:var(--ac);margin-inline-end:6px}
[data-split] .wd{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em;margin-bottom:-.08em}
[data-split] .wd>span{display:inline-block;transform:translateY(105%);transition:transform 1s var(--ease)}
[data-split].go .wd>span{transform:none}
/* ---- loader ---- */
.loader{position:fixed;inset:0;z-index:100;background:var(--dark);color:#f3f0ea;display:flex;align-items:center;justify-content:center;font:900 clamp(64px,12vw,160px)/1 var(--disp);letter-spacing:-.04em;animation:lout .8s 1.25s var(--ease) forwards}
.loader span{display:inline-block;opacity:0;transform:translateY(40%);animation:lin .7s var(--ease) forwards}
.loader span:nth-child(1){animation-delay:.05s}.loader span:nth-child(3){animation-delay:.15s}.loader span:nth-child(5){animation-delay:.25s}
@keyframes lin{to{opacity:1;transform:none}}
@keyframes lout{to{transform:translateY(-100%)}}
/* ---- intro ---- */
.intro{position:relative;height:calc(100svh - 140px);min-height:600px;max-height:1000px;background:radial-gradient(120% 90% at 25% 45%,#2a2622 0%,var(--dark) 60%);color:#f3f0ea;overflow:hidden;display:grid;grid-template-rows:auto 1fr auto}
.intro canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.ifb{display:none}
.no3d .ifb{display:flex;position:absolute;inset-inline-start:auto;left:6%;top:18%;gap:14px;transform:rotate(-6deg)}
.no3d .ifb img{width:min(16vw,220px);aspect-ratio:4/5;object-fit:cover}
.ihead{position:relative;display:flex;justify-content:space-between;padding-top:22px;font-size:17px;color:#bdb6aa;width:100%}
.ibody{position:relative;align-self:end;width:100%;display:grid;grid-template-columns:minmax(0,760px);gap:26px;align-items:end;padding-bottom:clamp(60px,9vh,110px);pointer-events:none}
.ibody a{pointer-events:auto}
.ih{font-size:clamp(56px,8.4vw,150px);line-height:.9}
.ih .ln{display:block;overflow:hidden;padding-bottom:.06em}
.ih .ln>span{display:block;transform:translateY(110%);animation:rise 1.2s var(--ease) forwards}
.ih .ln:nth-child(1)>span{animation-delay:1.45s}.ih .ln:nth-child(2)>span{animation-delay:1.6s}
.ih em{color:#e8a27f;font-size:1.12em}
.iside{display:grid;gap:22px;justify-items:start;opacity:0;animation:fade 1s 2s var(--ease) forwards}
.iside p{color:#c9c2b6;font-size:17px;max-width:34ch}
.iside .acts{display:flex;gap:10px;flex-wrap:wrap}
.scrollcue{position:absolute;bottom:22px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:8px;font-size:12px;letter-spacing:.2em;color:#9b9488}
.scrollcue i{width:1px;height:38px;background:linear-gradient(#9b9488,transparent);animation:cue 2s infinite}
@keyframes rise{to{transform:none}}
@keyframes fade{to{opacity:1}}
@keyframes cue{0%{transform:scaleY(0);transform-origin:top}50%{transform:scaleY(1);transform-origin:top}51%{transform-origin:bottom}100%{transform:scaleY(0);transform-origin:bottom}}
.hdr{background:rgba(243,240,234,.86);transition:background .4s,color .4s,border-color .3s}
.hdr:not(.sc){background:var(--dark);color:#f3f0ea}.hdr:not(.sc) .logo small{color:#9b9488}
/* ---- big outlined marquee ---- */
.bigmq{overflow:hidden;white-space:nowrap;background:var(--dark);padding:18px 0 26px;border-top:1px solid #24211e}
.bigmq>div{display:inline-flex;align-items:center;gap:36px;animation:marq 30s linear infinite}
.bigmq span{font:900 clamp(56px,8vw,120px)/1 var(--disp);letter-spacing:-.04em;color:transparent;-webkit-text-stroke:1.2px #6d665c}
.bigmq span.en{font:italic 400 clamp(60px,8.6vw,130px)/1 var(--en);-webkit-text-stroke:0;color:#e8a27f}
.bigmq b{color:#6d665c;font-size:28px}
.statement p{font-family:var(--acc)}
@media(max-width:760px){
 .intro{grid-template-rows:auto 1fr auto}
 .ibody{grid-template-columns:1fr;gap:20px;padding-bottom:84px}
 .ih{font-size:clamp(54px,16vw,80px)}
 .ihead{font-size:14px}
 .no3d .ifb{left:50%;transform:translate(-50%) rotate(-6deg);top:14%}
 .no3d .ifb img{width:26vw}
 .iside .acts .btn{flex:1;padding:0 16px}
}
@media(prefers-reduced-motion:reduce){.loader{display:none}.ih .ln>span,.iside{transform:none;opacity:1}[data-split] .wd>span{transform:none}}

.hdr .bag{position:relative}
.hdr .bag b{position:absolute;top:6px;inset-inline-end:4px;min-width:18px;height:18px;border-radius:9px;background:var(--ac);color:#fff;font:600 11px/18px var(--sans);text-align:center;transform:scale(0);transition:transform .3s var(--ease)}
.hdr .bag b.on{transform:scale(1)}
.hero picture{position:absolute;inset:0;z-index:-2}
.hero picture img{width:100%;height:100%;object-fit:cover;object-position:60% 40%;animation:zoom 2.8s var(--ease) both}
.promise{background:var(--paper);text-align:center;border-bottom:1px solid var(--ln)}
.promise p{font:400 clamp(24px,3vw,40px)/1.35 var(--serif);max-width:28ch;margin-inline:auto}
.promise small{display:block;margin-top:16px;color:var(--mu);font-size:15px}
.camp{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.camp a{position:relative;aspect-ratio:4/5;overflow:hidden;color:#fff;display:flex;align-items:flex-end;padding:clamp(20px,3vw,40px)}
.camp img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform 1.2s var(--ease)}
.camp a:hover img{transform:scale(1.04)}
.camp a::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.55),rgba(0,0,0,0) 50%)}
.camp div{position:relative;z-index:1;display:grid;gap:14px;justify-items:start}
.camp h3{font:800 clamp(30px,4vw,56px)/1 var(--sans);letter-spacing:-.03em}
.filters{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:22px}
.filters button{min-height:40px;padding:0 16px;border:1px solid var(--ln);font-size:14px}
.filters button[aria-pressed=true]{background:var(--ink);color:#fff;border-color:var(--ink)}
.card[hidden]{display:none}
.card .qa{position:absolute;inset-inline:12px;bottom:12px;background:var(--paper);display:grid;grid-template-columns:repeat(4,1fr);transform:translateY(calc(100% + 14px));transition:transform .35s var(--ease);z-index:1}
.card:hover .qa,.card:focus-within .qa{transform:none}
.card .qa span{grid-column:1/-1;font-size:12px;color:var(--mu);padding:8px 10px 0}
.card .qa button{min-height:42px;font-weight:600;font-size:14px}
.card .qa button:hover{background:var(--ink);color:#fff}
.sw{display:flex;gap:6px;margin-top:8px}
.sw i{width:14px;height:14px;border-radius:50%;border:1px solid rgba(0,0,0,.18)}
.sw small{font-size:12px;color:var(--mu);margin-inline-start:4px}
.qm{display:none;gap:6px;margin-top:10px}
.qm button{flex:1;min-height:40px;border:1px solid var(--ink);font-size:14px;font-weight:600}
.setb{background:var(--card);padding:clamp(22px,4vw,56px);display:grid;grid-template-columns:1fr 1fr 1fr;gap:clamp(18px,3vw,40px);align-items:start}
.setb h2{margin:10px 0 12px}
.opts{display:grid;gap:10px}
.opt{display:grid;grid-template-columns:64px 1fr auto;gap:12px;align-items:center;padding:8px;border:1.5px solid transparent;background:var(--paper);text-align:start;width:100%;transition:border-color .2s}
.opt img{width:64px;height:80px;object-fit:cover}
.opt b{font-weight:600}
.opt[aria-pressed=true]{border-color:var(--ink)}
.lab2{font-weight:600;margin-bottom:10px;display:block}
.sum{background:var(--paper);padding:22px;display:grid;gap:14px}
.sum .pair{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.sum .pair img{width:100%;aspect-ratio:4/5;object-fit:cover}
.sum .row{display:flex;justify-content:space-between;font-size:15px}
.sum .tot{font:800 28px var(--sans);letter-spacing:-.02em}
.sum s{color:var(--mu);font-size:16px;font-weight:400;margin-inline-start:8px}
.sum .sizes{display:flex;gap:6px}
.sum .sizes button{flex:1;min-height:42px;border:1.5px solid var(--ink);font-weight:600}
.sum .sizes button[aria-pressed=true]{background:var(--ink);color:#fff}
.ugc{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.ugc img{width:100%;aspect-ratio:3/4;object-fit:cover}
.news{display:flex;border-bottom:1px solid #4a463f;margin-top:16px;max-width:380px}
.news input{flex:1;min-height:48px;background:transparent;border:0;color:#fff;font-size:15px}
.news input::placeholder{color:#8f897e}
.news button{color:#fff;font-weight:600;padding-inline:8px}
.bagd .items{flex:1;overflow:auto;padding:8px 22px}
.it{display:grid;grid-template-columns:72px 1fr auto;gap:14px;padding:14px 0;border-bottom:1px solid var(--ln);align-items:start}
.it img{width:72px;height:90px;object-fit:cover}
.it small{color:var(--mu);display:block}
.it .q{display:flex;gap:4px;margin-top:8px;align-items:center}
.it .q button{width:30px;height:30px;border:1px solid var(--ln)}
.ship{padding:14px 22px;border-bottom:1px solid var(--ln);font-size:14px}
.ship .bar{height:4px;background:var(--ln);margin-top:8px}
.ship .bar i{display:block;height:100%;background:var(--ac);transition:width .4s var(--ease)}
.empty{padding:40px 22px;color:var(--mu);text-align:center}
.toast{position:fixed;bottom:110px;left:50%;transform:translate(-50%,40px);opacity:0;visibility:hidden;background:var(--ink);color:#fff;padding:14px 22px;z-index:90;transition:transform .4s var(--ease);font-size:15px;max-width:90vw;text-align:center}
.toast.on{transform:translate(-50%,0);opacity:1;visibility:visible}
.cats.six{grid-template-columns:repeat(6,1fr)}
@media(max-width:1000px){.cats.six{grid-template-columns:repeat(6,40%)}.camp{grid-template-columns:1fr 1fr}.setb{grid-template-columns:1fr}.ugc{grid-template-columns:1fr 1fr}}
@media(max-width:600px){.cats.six{grid-template-columns:repeat(6,64%)}.camp{grid-template-columns:1fr}.camp a{aspect-ratio:4/5}.qm{display:flex}.card .qa{display:none}}
@media(hover:none){.qm{display:flex}.card .qa{display:none}}
"""

ICON = {
 'bag': '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/></svg>',
 'close': '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 'arrow': '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
}

def card(p):
    pid, n, price, im, cols, cat = p
    sw = ''.join(f'<i style="background:{h}" title="{E(c)}"></i>' for c, h in cols)
    sizes = ''.join(f'<button type="button" data-add="{pid}" data-size="{s}">{s}</button>' for s in ['S', 'M', 'L', 'XL'])
    msz = ''.join(f'<button type="button" data-add="{pid}" data-size="{s}">{s}</button>' for s in ['S', 'M', 'L'])
    return (f'<div class="card" data-rv data-cat="{cat}"><div class="im">{img(im, n)}'
            f'<div class="qa"><span>הוספה מהירה · מידה</span>{sizes}</div></div>'
            f'<div class="meta"><b>{E(n)}</b><span>₪{price}</span></div>'
            f'<div class="sw">{sw}<small>{len(cols)} צבעים</small></div><div class="qm">{msz}</div></div>')

def opt(kind, o, i):
    oid, n, price, im = o
    return f'<button type="button" class="opt" data-{kind}="{oid}" aria-pressed="{"true" if i == 0 else "false"}">{img(im, n)}<b>{E(n)}</b><span>₪{price}</span></button>'

hw, hh = sz('hero-d')
mw, mh = sz('hero')
CATALOG = {p[0]: {'n': p[1], 'p': p[2], 'img': p[3]} for p in PRODUCTS}
for o in TOPS + BOTTOMS:
    CATALOG.setdefault(o[0], {'n': o[1], 'p': o[2], 'img': o[3]})

html = f'''<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>שֶׁקֶט — בגדים בסיסיים שנשארים</title>
<meta name="description" content="שקט: טישרטים כבדים, סריגים, פשתן ומעילים בגזרות נקיות. בונים סט ומקבלים 15%.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#f3f0ea">
<meta property="og:title" content="שֶׁקֶט — בגדים בסיסיים שנשארים"><meta property="og:image" content="img/hero-d.jpg">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23151412'/%3E%3Cpath d='M14 36h36' stroke='%23f3f0ea' stroke-width='6'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bellefair&family=Frank+Ruhl+Libre:wght@300;400;500&family=Heebo:wght@300;400;500;600;700;800;900&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<style>{CSS}{EXTRA}</style>
</head>
<body>
<div class="demo">הצעה לעיצוב מחדש · זה עדיין לא האתר הרשמי</div>
<div class="ann" aria-label="הודעות"><div class="track">
{"".join(f"<span>{x}</span>" for x in ["משלוח חינם מעל ₪300", "החזרות עד 30 יום", "בונים סט ומקבלים 15%", "10% להזמנה ראשונה בהרשמה"] * 2)}
</div></div>

<header class="hdr" id="hdr"><div class="w">
  <nav class="nav" aria-label="ראשי"><a href="#shop">חנות</a><a href="#set">בונים סט</a><a href="#fiber">חומרים</a><a href="#faq">משלוחים והחזרות</a></nav>
  <button class="ic burger" id="burger" aria-label="תפריט"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg></button>
  <a class="logo" href="#top">שֶׁקֶט<small>בגדים בסיסיים</small></a>
  <div class="tools"><button class="ic bag" id="bagBtn" aria-label="סל קניות">{ICON['bag']}<b id="bagN">0</b></button></div>
</div></header>

<div class="menu" id="menu" aria-label="תפריט נייד">
  <div class="top"><span class="logo" style="justify-self:start;text-align:start">שֶׁקֶט</span><button class="ic" data-close aria-label="סגירה">{ICON['close']}</button></div>
  <nav><a href="#shop">חנות</a><a href="#set">בונים סט</a><a href="#fiber">חומרים</a><a href="#street">#שקט_ברחוב</a><a href="#faq">משלוחים והחזרות</a></nav>
  <div class="foot">אתר תצוגה · המותג והמחירים להמחשה</div>
</div>

<main id="top">
<div class="loader" id="loader" aria-hidden="true"><span>ש</span><span>ֶׁ</span><span>ק</span><span>ֶ</span><span>ט</span></div>
<section class="intro" id="intro">
  <canvas id="gl" data-imgs="p1,p3,p5,camp1,p6,p7,p8,camp2,p2,p4,set1,set2" aria-hidden="true"></canvas>
  <div class="ifb" aria-hidden="true">{img('p3','')}{img('p6','')}{img('p1','')}</div>
  <div class="w ihead">
    <span class="en">Collection N°04 — <i>Winter Basics</i></span>
    <span class="en">Tel Aviv · 2026</span>
  </div>
  <div class="w ibody">
    <h1 class="ih"><span class="ln"><span>פחות בגדים.</span></span><span class="ln"><span>יותר <em>שקט</em>.</span></span></h1>
    <div class="iside">
      <p>בסיסים בבדים כבדים ובגזרות נקיות, בשבעה צבעים שמתאימים אחד לשני. ארון קטן, הרבה לוקים.</p>
      <div class="acts"><a class="btn white" href="#shop">לקנות עכשיו</a><a class="btn ghost-w" href="#set">לבנות סט</a></div>
    </div>
  </div>
  <a class="scrollcue" href="#shop"><i></i>גללו</a>
</section>

<div class="bigmq" aria-hidden="true"><div>{"".join("<span>שקט</span><b>✦</b><span class=\"en\">Sheket</span><b>✦</b><span>בסיסים</span><b>✦</b>" for _ in range(4))}</div></div>

<section class="sec tight promise"><div class="w">
  <p data-rv>קונים פחות פריטים, אבל כאלה שנלבשים כל שבוע.</p>
  <small>כל פריט בקולקציה מתאים לכל פריט אחר. ככה ארון קטן עושה הרבה לוקים.</small>
</div></section>

<section class="sec tight"><div class="w camp">
  <a href="#shop" data-filter-go="all" data-rv>{img('camp1', 'אישה בחולצה לבנה')}<div><span class="eyebrow" style="color:#eee">לה</span><h3>הלבן <em>שלא נגמר</em>.</h3><span class="btn white">לקולקציה</span></div></a>
  <a href="#shop" data-filter-go="knit" data-rv>{img('camp2', 'גבר בסוודר סרוג')}<div><span class="eyebrow" style="color:#eee">לו</span><h3>סריגים <em>לחורף</em>.</h3><span class="btn white">לסריגים</span></div></a>
</div></section>

<section class="sec tight" style="padding-top:0"><div class="w">
  <div class="shead"><div><span class="eyebrow"><i class="en">(01)</i> לפי קטגוריה</span><h2 class="h-m">מה חסר <em>בארון</em>?</h2></div></div>
  <div class="cats six">
  {"".join(f'<a class="cat" href="#shop" data-filter-go="{k}">{img(im, "")}<span>{E(n)}{ICON["arrow"]}</span></a>' for n, im, k in CATS)}
  </div>
</div></section>

<section class="sec" style="padding-top:clamp(30px,4vw,60px)" id="shop"><div class="w">
  <div class="shead"><div><span class="eyebrow"><i class="en">(02)</i> כולם לובשים</span><h2 class="h-l" data-split>רבי <em>המכר</em>.</h2></div><a class="link" href="#set">או לבנות סט ב־15% הנחה</a></div>
  <div class="filters" id="filters" role="group" aria-label="סינון">
    <button aria-pressed="true" data-f="all">הכול</button><button aria-pressed="false" data-f="tee">טישרטים</button><button aria-pressed="false" data-f="knit">סריגים</button><button aria-pressed="false" data-f="pants">מכנסיים</button><button aria-pressed="false" data-f="outer">מעילים</button>
  </div>
  <div class="grid" id="grid">{"".join(card(p) for p in PRODUCTS)}</div>
</div></section>

<section class="sec" style="padding-top:0" id="set"><div class="w">
  <div class="setb" data-rv>
    <div><span class="eyebrow"><i class="en">(03)</i> בונים סט</span><h2 class="h-l" data-split>עליון + תחתון = <em>15% הנחה</em>.</h2><p class="lead">בוחרים חלק עליון ומכנס, רואים איך הם נראים ביחד, ומכניסים את שניהם לסל במחיר של סט.</p>
      <span class="lab2" style="margin-top:22px">1. חלק עליון</span><div class="opts" id="tops">{"".join(opt("top", o, i) for i, o in enumerate(TOPS))}</div></div>
    <div><span class="lab2">2. תחתון</span><div class="opts" id="bots">{"".join(opt("bot", o, i) for i, o in enumerate(BOTTOMS))}</div></div>
    <div class="sum" aria-live="polite">
      <div class="pair"><img id="sTop" alt="" src="img/p1.jpg"><img id="sBot" alt="" src="img/p5.jpg"></div>
      <div class="row"><span id="sNames"></span></div>
      <div class="row"><span>מחיר הסט</span><span><b class="tot" id="sTot"></b><s id="sWas"></s></span></div>
      <span class="lab2" style="margin:0">מידה</span>
      <div class="sizes" id="sSize"><button type="button" aria-pressed="false">S</button><button type="button" aria-pressed="true">M</button><button type="button" aria-pressed="false">L</button><button type="button" aria-pressed="false">XL</button></div>
      <button class="btn" id="sAdd" type="button">הסט לסל</button>
    </div>
  </div>
</div></section>

<section class="sec" style="padding-top:0" id="fiber"><div class="w split">
  <figure data-rv>{img('fold', 'ידיים מחזיקות ערימת סריגים מקופלים')}</figure>
  <div class="txt" data-rv>
    <span class="eyebrow"><i class="en">(04)</i> מהסיב ועד התפר</span>
    <h2 class="h-l" data-split>בד כבד. תפר כפול. <em>כביסה אחרי כביסה.</em></h2>
    <blockquote>״בגד בסיסי טוב הוא כזה ששוכחים שהוא שם.״</blockquote>
    <p class="lead">טישרטים בכותנה 240 גרם שלא מתעוותים, סריגי מרינו דקים שלא עוקצים, ופשתן שנעשה רך יותר עם כל כביסה. פלטה של שבעה צבעים, כדי שהכול יתאים להכול.</p>
    <a class="btn line" href="#shop">לכל הבסיסים</a>
    <div class="nums"><div><b><span class="t">240</span></b><span>גרם לטישרט</span></div><div><b>7</b><span>צבעים בפלטה</span></div><div><b><span class="t">30</span></b><span>יום להחזרה</span></div></div>
  </div>
</div></section>

<section class="sec statement"><div class="w">
  <p data-rv>שבעה צבעים. <em>אינסוף שילובים.</em></p>
  <small>שחור, לבן, חול, שמנת, קאמל, זית ואפור. כל אחד עובד עם כל אחד.</small>
</div></section>

<section class="sec" id="street"><div class="w">
  <div class="shead"><div><span class="eyebrow"><i class="en">(05)</i> #שקט_ברחוב</span><h2 class="h-l" data-split>ככה <em>לובשים</em> את זה.</h2></div><span class="link" style="background:none;color:var(--mu)">תמונות להמחשה</span></div>
  <div class="ugc">{"".join(f'<figure data-rv>{img(n, "סטייל רחוב בצבעים ניטרליים")}</figure>' for n in ['u1', 'u2', 'u3', 'set2'])}</div>
</div></section>

<section class="sec tight" style="padding-top:0"><div class="w"><ul class="perks">
  <li><svg viewBox="0 0 32 32"><path d="M3 9h17v13H3zM20 13h5l4 4v5h-9"/><circle cx="9" cy="24" r="2.5"/><circle cx="24" cy="24" r="2.5"/></svg><div><b>משלוח חינם מעל ₪300</b><span>עד הבית, 2–4 ימי עסקים</span></div></li>
  <li><svg viewBox="0 0 32 32"><path d="M6 12a10 10 0 1 1 1 9"/><path d="M6 5v7h7"/></svg><div><b>החזרות עד 30 יום</b><span>בלי שאלות</span></div></li>
  <li><svg viewBox="0 0 32 32"><path d="M5 10h22v6H5zM7 16v11h18V16M16 10v17M16 10c-3 0-6-1-6-4 0-2 3-2 6 4 3-6 6-6 6-4 0 3-3 4-6 4"/></svg><div><b>אריזת מתנה</b><span>בכל הזמנה, בלי תוספת</span></div></li>
  <li><svg viewBox="0 0 32 32"><path d="M10 4h12l5 5-4 4-2-2v17H11V11l-2 2-4-4z"/></svg><div><b>מדריך מידות</b><span>מדידות לכל פריט</span></div></li>
</ul></div></section>

<section class="sec" style="padding-top:0" id="faq"><div class="w">
  <div class="shead"><div><span class="eyebrow"><i class="en">(06)</i> שאלות נפוצות</span><h2 class="h-l" data-split>לפני <em>שמזמינים</em>.</h2></div></div>
  <div class="faq">
    <details><summary>איך עובד "בונים סט"?</summary><p>בוחרים חלק עליון ומכנס מהרשימה. ההנחה של 15% מחושבת אוטומטית על שני הפריטים ונכנסת לסל כסט.</p></details>
    <details><summary>כמה עולה משלוח?</summary><p>חינם בהזמנה מעל ₪300. מתחת לזה, משלוח עד הבית ב־₪25.</p></details>
    <details><summary>אפשר להחזיר?</summary><p>כן, עד 30 יום מקבלת ההזמנה, כשהפריט לא נלבש ועם התווית.</p></details>
    <details><summary>איך יודעים איזו מידה לקחת?</summary><p>הגזרות רחבות מעט. אם אתם בין שתי מידות, קחו את הקטנה.</p></details>
  </div>
</div></section>
</main>

<footer><div class="w">
  <div class="ft">
    <div><span class="logo">שֶׁקֶט<small>בגדים בסיסיים</small></span><p style="max-width:34ch;margin-top:16px">10% להזמנה הראשונה, כשנרשמים לעדכונים. בלי ספאם, רק קולקציות חדשות.</p>
      <form class="news" id="news"><input type="email" placeholder="כתובת מייל" aria-label="מייל" required><button>הרשמה</button></form></div>
    <div><h4>חנות</h4><ul><li><a href="#shop">טישרטים</a></li><li><a href="#shop">סריגים</a></li><li><a href="#shop">מכנסיים</a></li><li><a href="#shop">מעילים</a></li></ul></div>
    <div><h4>עזרה</h4><ul><li><a href="#faq">משלוחים</a></li><li><a href="#faq">החזרות</a></li><li><a href="#faq">מדריך מידות</a></li></ul></div>
    <div><h4>שקט</h4><ul><li><a href="#fiber">החומרים</a></li><li><a href="#street">#שקט_ברחוב</a></li><li><a href="#set">בונים סט</a></li></ul></div>
  </div>
  <div class="fine"><span>אתר תצוגה · המותג, הפריטים והמחירים להמחשה</span><span>עיצוב: אורי · סטודיו לאתרים · תמונות להמחשה (Pexels)</span></div>
  <div class="giant" aria-hidden="true">שקט</div>
</div></footer>

<div class="scrim" id="scrim"></div>
<aside class="drawer bagd" id="drawer" aria-label="סל קניות" aria-hidden="true">
  <div class="dh"><b>הסל שלך</b><button class="ic" data-close aria-label="סגירה">{ICON['close']}</button></div>
  <div class="ship" id="ship"></div>
  <div class="items" id="items"></div>
  <div class="df"><div class="row" style="display:flex;justify-content:space-between;font-weight:600"><span>סה״כ</span><span id="total">₪0</span></div><button class="btn" id="checkout" type="button">לתשלום</button></div>
</aside>
<div class="toast" id="toast" role="status"></div>

<script>
var CAT={json.dumps(CATALOG, ensure_ascii=False)};
{open(os.path.join(HERE, '_app.js'), encoding='utf-8').read()}
</script>
<script type="module" src="hero3d.js"></script>
</body>
</html>
'''
open(os.path.join(HERE, 'index.html'), 'w', encoding='utf-8').write(html)
print('built', len(html))
