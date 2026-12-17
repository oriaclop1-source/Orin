#!/usr/bin/env python3
"""Builds sites/sheket/index.html.
v3 (17.12.2026): calm editorial style after Ori's reference video (Metics Media):
one clean grotesk (Heebo 600, tight), rounded photo hero with floating pill nav and
a bottom pill bar, 3D entrance, a draggable 3D ring of the collection, and
landscape (wide) product cards."""
import json, os
from html import escape as E
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))

def sz(n):
    return Image.open(os.path.join(HERE, 'img', n + '.jpg')).size

def img(n, alt='', lazy=True, pos=None, cls=''):
    w, h = sz(n)
    st = f' style="object-position:{pos}"' if pos else ''
    return (f'<img src="img/{n}.jpg" alt="{E(alt)}"{" loading=\"lazy\"" if lazy else ""}'
            f' width="{w}" height="{h}"{st}{f" class=\"{cls}\"" if cls else ""}>')

# id, name, price, img, colors, category, focal point for the wide crop
PRODUCTS = [
 ('tee-heavy', 'טישרט כבדה 240 גר׳', 89, 'p1', [('לבן', '#f4f1ea'), ('שחור', '#1a1918'), ('חול', '#d8c9ad')], 'tee', '50% 38%'),
 ('tee-over', 'טישרט אוברסייז', 99, 'p2', [('לבן', '#f4f1ea'), ('אפור', '#9a978f')], 'tee', '50% 30%'),
 ('merino', 'סוודר מרינו דק', 289, 'p3', [('שמנת', '#eee6d6'), ('שחור', '#1a1918'), ('קאמל', '#b48a5a')], 'knit', '50% 35%'),
 ('cotton-knit', 'סוודר כותנה עבה', 249, 'p4', [('אפור', '#b9b5ad'), ('זית', '#6b6b45')], 'knit', '50% 40%'),
 ('linen-wide', 'מכנסי פשתן רחבים', 219, 'p5', [('חול', '#d8c9ad'), ('לבן', '#f4f1ea')], 'pants', '50% 72%'),
 ('wool-jacket', 'ז׳קט צמר', 449, 'p6', [('חרדל', '#c39a3a'), ('קאמל', '#b48a5a')], 'outer', '50% 40%'),
 ('balloon', 'ג׳ינס בלון', 259, 'p7', [('כחול בהיר', '#9db4c8'), ('כחול', '#3e5a78')], 'pants', '50% 78%'),
 ('blazer', 'בלייזר אוברסייז', 389, 'p8', [('בז׳', '#cdbb9c'), ('אפור', '#8d8a84')], 'outer', '50% 45%'),
]
TOPS = [('tee-heavy', 'טישרט כבדה', 89, 'p1'), ('merino', 'סוודר מרינו', 289, 'p3'), ('crew', 'סווטשירט קרו', 199, 'set2')]
BOTTOMS = [('linen-wide', 'מכנסי פשתן', 219, 'p5'), ('balloon', 'ג׳ינס בלון', 259, 'p7'), ('tailored', 'מכנס מחויט רחב', 239, 'set1')]
CATS = [('סריגים', 'c-knit', 'knit'), ('חולצות', 'c-shirt', 'shirt'), ('טישרטים', 'c-tee', 'tee'), ('מכנסיים', 'c-pants', 'pants'), ('מעילים', 'c-coat', 'outer'), ('ג׳ינס', 'c-denim', 'pants')]

CSS = """
:root{--bg:#f4f2ee;--card:#fff;--soft:#ebe8e2;--ink:#141414;--mu:#77736b;--ln:#e2ded6;--ac:#141414;--r:26px;--rs:18px;--w:1320px;--g:clamp(16px,2.6vw,36px);--ease:cubic-bezier(.2,.75,.2,1);--f:'Heebo',system-ui,sans-serif}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{font:400 16px/1.6 var(--f);background:var(--bg);color:var(--ink);-webkit-font-smoothing:antialiased;overflow-x:hidden}
img{display:block;max-width:100%;height:auto}
a{color:inherit;text-decoration:none}
button,input{font:inherit;color:inherit}
button{cursor:pointer;background:none;border:0}
ul{list-style:none}
:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
.w{max-width:var(--w);margin-inline:auto;padding-inline:var(--g)}
.t{direction:ltr;unicode-bidi:isolate;display:inline-block}
/* type: one grotesk, tight, semibold. second phrase in muted grey */
.d1,.d2,.d3{font-family:var(--f);font-weight:600;letter-spacing:-.045em;line-height:1}
.d1{font-size:clamp(48px,7vw,104px);line-height:.98}
.d2{font-size:clamp(34px,4.4vw,64px)}
.d3{font-size:clamp(22px,2.2vw,30px);letter-spacing:-.03em;line-height:1.15}
.mu{color:var(--mu)}
.tag{display:inline-flex;align-items:center;gap:8px;font:500 14px/1 var(--f);color:var(--mu)}
.tag::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
.lead{font-size:clamp(16px,1.3vw,18px);color:var(--mu);max-width:46ch;line-height:1.65}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:50px;padding:0 24px;border-radius:999px;background:var(--ink);color:#fff;font:500 15px var(--f);white-space:nowrap;transition:transform .3s var(--ease),background .25s}
.btn:hover{transform:translateY(-2px)}
.btn svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:1.8}
.btn.lt{background:#fff;color:var(--ink);box-shadow:inset 0 0 0 1px var(--ln)}
.btn.sm{min-height:40px;padding:0 16px;font-size:14px}
[data-split] .wd{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.1em;margin-bottom:-.1em}
[data-split] .wd>span{display:inline-block;transform:translateY(105%);transition:transform .9s var(--ease)}
[data-split].go .wd>span{transform:none}
[data-rv]{opacity:0;transform:translateY(28px);transition:opacity .9s var(--ease),transform .9s var(--ease)}
[data-rv].in{opacity:1;transform:none}
html:not(.js) [data-rv]{opacity:1;transform:none}

.demo{background:#141414;color:#d9d5cd;text-align:center;font-size:12.5px;padding:6px 12px}
/* floating pill header */
.hdr{position:fixed;top:42px;inset-inline:0;z-index:50;pointer-events:none;transition:top .4s var(--ease)}
.hdr .bar{pointer-events:auto;max-width:1180px;margin-inline:auto;width:calc(100% - 28px);display:grid;grid-template-columns:1fr auto 1fr;align-items:center;height:58px;padding-inline:10px 22px;background:rgba(255,255,255,.88);backdrop-filter:blur(14px) saturate(1.4);-webkit-backdrop-filter:blur(14px) saturate(1.4);border-radius:999px;box-shadow:0 1px 0 rgba(0,0,0,.04),0 10px 30px -14px rgba(0,0,0,.18);opacity:0;transform:translateY(-20px);animation:hin .9s .9s var(--ease) forwards}
.hdr.sc{top:12px}
@keyframes hin{to{opacity:1;transform:none}}
.logo{display:flex;align-items:center;gap:9px;font:700 19px/1 var(--f);letter-spacing:-.03em}
.logo i{width:22px;height:22px;border-radius:50%;background:var(--ink);position:relative}
.logo i::after{content:"";position:absolute;inset:9px 5px;background:#fff;border-radius:2px}
.logo small{font:400 14px var(--f);color:var(--mu);letter-spacing:0}
.nav{display:flex;gap:26px;font-size:14.5px;color:#3a3936}
.nav a:hover{color:var(--ink)}
.tools{display:flex;justify-content:flex-end;gap:6px;align-items:center}
.bag b{display:inline-grid;place-items:center;min-width:20px;height:20px;border-radius:10px;background:#fff;color:var(--ink);font-size:12px;font-weight:600;padding:0 5px}
.burger{display:none;width:42px;height:42px;place-items:center}
.burger svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:1.7}
@media(max-width:860px){.nav{display:none}.burger{display:grid}.hdr .bar{grid-template-columns:auto 1fr auto;padding-inline:6px 16px;height:54px}.logo{justify-self:center}.logo small{display:none}}
.menu{position:fixed;inset:0;z-index:60;background:var(--bg);padding:22px var(--g);transform:translateY(-100%);transition:transform .5s var(--ease);visibility:hidden;display:flex;flex-direction:column}
.menu.open{transform:none;visibility:visible}
.menu .top{display:flex;justify-content:space-between;align-items:center;margin-bottom:30px}
.menu nav a{display:block;font:600 36px/1.3 var(--f);letter-spacing:-.04em;padding:6px 0;border-bottom:1px solid var(--ln)}
.menu .foot{margin-top:auto;color:var(--mu);font-size:14px}
.x{width:44px;height:44px;display:grid;place-items:center;border-radius:50%;background:#fff}
.x svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:1.7}

/* hero: rounded photo card, 3D entrance */
.hero-wrap{padding:12px;padding-top:12px;perspective:1400px}
.hero{position:relative;height:calc(100svh - 54px);min-height:600px;max-height:960px;border-radius:var(--r);overflow:hidden;isolation:isolate;transform-origin:50% 100%;animation:enter3d 1.6s .1s var(--ease) both;will-change:transform}
@keyframes enter3d{from{transform:rotateX(16deg) translateY(80px) scale(.9);opacity:0;border-radius:60px}}
.hero .ph{position:absolute;inset:-4%;z-index:-1}
.hero .ph img{width:100%;height:100%;object-fit:cover;object-position:50% 70%;animation:hz 2.4s .1s var(--ease) both}
@keyframes hz{from{transform:scale(1.18)}}
.hero .ph::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(244,242,238,.35),rgba(244,242,238,0) 38%)}
.hero h1{position:absolute;top:clamp(110px,15vh,150px);inset-inline-start:clamp(24px,5vw,72px);max-width:13ch}
.hero h1 .ln{display:block;overflow:hidden;padding-bottom:.08em;margin-bottom:-.04em}
.hero h1 .ln>span{display:block;transform:translateY(110%);animation:rise 1.1s var(--ease) forwards}
.hero h1 .ln:nth-child(1)>span{animation-delay:.75s}.hero h1 .ln:nth-child(2)>span{animation-delay:.88s}
@keyframes rise{to{transform:none}}
.pill{position:absolute;bottom:clamp(18px,3vw,32px);inset-inline-start:clamp(16px,5vw,72px);display:flex;align-items:center;gap:22px;background:#fff;border-radius:999px;padding:8px 8px 8px 8px;padding-inline-start:26px;box-shadow:0 18px 40px -18px rgba(0,0,0,.35);opacity:0;transform:translateY(20px);animation:up .9s 1.15s var(--ease) forwards;max-width:calc(100% - 32px)}
.pill p{font-size:14.5px;line-height:1.4;color:#2c2b28;max-width:34ch}
@keyframes up{to{opacity:1;transform:none}}
.hmeta{position:absolute;bottom:clamp(26px,3.4vw,40px);inset-inline-end:clamp(24px,5vw,72px);display:flex;gap:10px;opacity:0;animation:up .9s 1.3s var(--ease) forwards}
.hmeta span{background:rgba(255,255,255,.75);backdrop-filter:blur(8px);border-radius:999px;padding:8px 14px;font-size:13px}
@media(max-width:760px){
 .hero{height:calc(100svh - 70px);min-height:560px}
 .hero .ph img{object-position:30% 70%}
 .hero h1{top:96px;inset-inline:22px;max-width:none}
 .pill{flex-direction:column;align-items:stretch;gap:12px;border-radius:22px;padding:16px;inset-inline:12px;max-width:none}
 .pill .btn{width:100%}
 .hmeta{display:none}
}

.sec{padding-block:clamp(70px,9vw,130px)}
.sec.tt{padding-block:clamp(40px,5vw,70px)}
.shead{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;margin-bottom:clamp(28px,3.6vw,48px)}
.shead .tag{margin-bottom:16px}
.shead .lead{margin-top:14px}
@media(max-width:600px){.shead{flex-direction:column;align-items:flex-start}}

/* intro statement */
.intro p{font:500 clamp(26px,3.2vw,46px)/1.22 var(--f);letter-spacing:-.035em;max-width:24ch}
.intro .row{display:grid;grid-template-columns:1fr 1.6fr;gap:40px;align-items:start}
@media(max-width:760px){.intro .row{grid-template-columns:1fr;gap:18px}}

/* 3D ring */
.ring{position:relative;height:clamp(460px,62vw,720px);border-radius:var(--r);overflow:hidden;background:radial-gradient(90% 80% at 50% 40%,#ffffff 0%,#ebe8e2 70%);cursor:grab;touch-action:pan-y}
.ring:active{cursor:grabbing}
.ring canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.ring .cap{position:absolute;inset-inline:0;top:clamp(24px,4vw,48px);text-align:center;pointer-events:none;padding-inline:20px}
.ring .cap .tag{justify-content:center;margin-bottom:12px}
.ring .hint{position:absolute;bottom:22px;left:50%;transform:translateX(-50%);background:#fff;border-radius:999px;padding:9px 16px;font-size:13px;color:var(--mu);pointer-events:none;box-shadow:0 8px 20px -12px rgba(0,0,0,.3);white-space:nowrap}
.ring .fb{display:none}
.no3d .ring .fb{display:flex;position:absolute;inset:auto 0 70px;justify-content:center;gap:12px}
.no3d .ring .fb img{width:min(26vw,260px);aspect-ratio:4/3;object-fit:cover;border-radius:14px}

/* categories: wide tiles */
.cats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.cat{position:relative;aspect-ratio:16/9;border-radius:var(--rs);overflow:hidden;background:var(--soft)}
.cat img{width:100%;height:100%;object-fit:cover;transition:transform 1s var(--ease)}
.cat:hover img{transform:scale(1.05)}
.cat span{position:absolute;bottom:12px;inset-inline-start:12px;background:#fff;border-radius:999px;padding:8px 16px;font-weight:500;font-size:15px;display:flex;align-items:center;gap:8px}
.cat span svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2}
@media(max-width:860px){.cats{grid-template-columns:repeat(2,1fr)}}
@media(max-width:520px){.cats{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin-inline:calc(var(--g)*-1);padding-inline:var(--g)}.cat{flex:0 0 78%;scroll-snap-align:start}}

/* products: wide (landscape) cards */
.filters{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:24px}
.filters button{min-height:40px;padding:0 18px;border-radius:999px;background:#fff;font-size:14px;box-shadow:inset 0 0 0 1px var(--ln)}
.filters button[aria-pressed=true]{background:var(--ink);color:#fff;box-shadow:none}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(14px,1.6vw,22px)}
@media(max-width:1000px){.grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:600px){.grid{grid-template-columns:1fr}}
.card[hidden]{display:none}
.card .im{position:relative;aspect-ratio:4/3;border-radius:var(--rs);overflow:hidden;background:var(--soft)}
.card .im img{width:100%;height:100%;object-fit:cover;transition:transform 1.1s var(--ease)}
.card:hover .im img{transform:scale(1.04)}
.card .im .new{position:absolute;top:12px;inset-inline-start:12px;background:#fff;border-radius:999px;padding:5px 12px;font-size:12.5px;font-weight:500}
.card .qa{position:absolute;inset-inline:12px;bottom:12px;background:rgba(255,255,255,.94);backdrop-filter:blur(8px);border-radius:999px;display:flex;align-items:center;gap:4px;padding:5px;transform:translateY(calc(100% + 16px));transition:transform .4s var(--ease)}
.card:hover .qa,.card:focus-within .qa{transform:none}
.card .qa span{font-size:13px;color:var(--mu);padding-inline:12px 6px;margin-inline-end:auto}
.card .qa button{min-width:40px;height:36px;border-radius:999px;font-weight:600;font-size:13.5px}
.card .qa button:hover{background:var(--ink);color:#fff}
.card .meta{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-top:14px}
.card .meta b{font-weight:500;font-size:16.5px;letter-spacing:-.01em}
.card .meta span{font-weight:500}
.sw{display:flex;gap:6px;align-items:center;margin-top:6px}
.sw i{width:13px;height:13px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)}
.sw small{font-size:12.5px;color:var(--mu);margin-inline-start:4px}
.qm{display:none;gap:6px;margin-top:10px}
.qm button{flex:1;min-height:40px;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1px var(--ln);font-size:14px;font-weight:500}
@media(hover:none){.qm{display:flex}.card .qa{display:none}}

/* campaign: two wide tiles */
.camp{display:grid;grid-template-columns:1.35fr 1fr;gap:12px}
.camp a{position:relative;border-radius:var(--r);overflow:hidden;min-height:clamp(380px,40vw,560px);display:flex;align-items:flex-end;padding:clamp(20px,3vw,36px);color:#fff;isolation:isolate}
.camp img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2;transition:transform 1.2s var(--ease)}
.camp a:hover img{transform:scale(1.04)}
.camp a::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(0deg,rgba(0,0,0,.5),rgba(0,0,0,0) 55%)}
.camp div{display:grid;gap:14px;justify-items:start}
.camp .btn{background:#fff;color:var(--ink)}
@media(max-width:760px){.camp{grid-template-columns:1fr}.camp a{min-height:0;aspect-ratio:4/3}}

/* set builder */
.setb{background:#fff;border-radius:var(--r);padding:clamp(22px,4vw,52px);display:grid;grid-template-columns:1fr 1fr 1.1fr;gap:clamp(18px,3vw,40px);align-items:start}
.setb .d2{margin:14px 0 14px}
.opts{display:grid;gap:8px}
.opt{display:grid;grid-template-columns:88px 1fr auto;gap:14px;align-items:center;padding:6px;padding-inline-end:16px;border-radius:16px;background:var(--bg);text-align:start;width:100%;box-shadow:inset 0 0 0 1.5px transparent;transition:box-shadow .2s}
.opt img{width:88px;height:66px;object-fit:cover;border-radius:11px}
.opt b{font-weight:500}
.opt[aria-pressed=true]{box-shadow:inset 0 0 0 1.5px var(--ink);background:#fff}
.lab2{font-weight:500;margin-bottom:10px;display:block;color:var(--mu);font-size:14px}
.sum{background:var(--bg);border-radius:20px;padding:18px;display:grid;gap:14px}
.sum .pair{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.sum .pair img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:12px}
.sum .row{display:flex;justify-content:space-between;align-items:baseline;font-size:15px;gap:10px}
.sum .tot{font:600 28px var(--f);letter-spacing:-.03em}
.sum s{color:var(--mu);font-size:15px;margin-inline-start:8px}
.sum .sizes{display:flex;gap:6px}
.sum .sizes button{flex:1;min-height:42px;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1px var(--ln);font-weight:500}
.sum .sizes button[aria-pressed=true]{background:var(--ink);color:#fff;box-shadow:none}
@media(max-width:1000px){.setb{grid-template-columns:1fr}}

/* materials split */
.split{display:grid;grid-template-columns:1.2fr 1fr;gap:clamp(24px,5vw,80px);align-items:center}
.split figure{border-radius:var(--r);overflow:hidden;aspect-ratio:4/3}
.split figure img{width:100%;height:100%;object-fit:cover}
.split .d2{margin:16px 0 18px}
.nums{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:34px}
.nums div{background:#fff;border-radius:18px;padding:18px}
.nums b{display:block;font:600 clamp(30px,3vw,40px)/1 var(--f);letter-spacing:-.04em}
.nums span{font-size:13.5px;color:var(--mu)}
@media(max-width:860px){.split{grid-template-columns:1fr}}

/* palette statement */
.palette{text-align:center}
.palette .d1{max-width:14ch;margin-inline:auto}
.dots{display:flex;justify-content:center;gap:10px;margin-top:34px;flex-wrap:wrap}
.dots span{display:flex;align-items:center;gap:8px;background:#fff;border-radius:999px;padding:6px 14px 6px 6px;font-size:14px}
.dots i{width:24px;height:24px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}

/* street */
.ugc{display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:12px}
.ugc figure{border-radius:var(--rs);overflow:hidden;aspect-ratio:4/3}
.ugc figure:first-child{grid-row:span 2;aspect-ratio:auto}
.ugc img{width:100%;height:100%;object-fit:cover}
@media(max-width:760px){.ugc{grid-template-columns:1fr 1fr}.ugc figure:first-child{grid-column:1/-1;grid-row:auto;aspect-ratio:16/10}}

.perks{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.perks li{background:#fff;border-radius:18px;padding:20px;display:grid;gap:6px}
.perks svg{width:26px;height:26px;stroke:currentColor;fill:none;stroke-width:1.5;margin-bottom:8px}
.perks b{font-weight:600}
.perks span{font-size:14px;color:var(--mu)}
@media(max-width:860px){.perks{grid-template-columns:1fr 1fr}}

.faq{display:grid;gap:8px;max-width:860px}
.faq details{background:#fff;border-radius:18px;padding:0 22px}
.faq summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:16px;min-height:64px;font-weight:500;font-size:17px}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";font-size:24px;font-weight:300;transition:transform .3s var(--ease)}
.faq details[open] summary::after{transform:rotate(45deg)}
.faq p{padding-bottom:20px;color:var(--mu);max-width:60ch}
.fwrap{display:grid;grid-template-columns:1fr 1.4fr;gap:40px}
@media(max-width:860px){.fwrap{grid-template-columns:1fr}}

footer{padding:12px}
.ft-card{background:#141414;color:#d9d5cd;border-radius:var(--r);padding:clamp(28px,5vw,64px);overflow:hidden}
.ft{display:grid;grid-template-columns:1.6fr 1fr 1fr 1fr;gap:30px}
.ft h4{font-weight:500;color:#fff;margin-bottom:12px;font-size:15px}
.ft li{margin-bottom:6px;font-size:14.5px}
.ft li a:hover{color:#fff}
.ft .logo{color:#fff}.ft .logo i{background:#fff}.ft .logo i::after{background:#141414}
.news{display:flex;background:#232220;border-radius:999px;padding:5px;margin-top:18px;max-width:380px}
.news input{flex:1;min-width:0;min-height:44px;background:transparent;border:0;color:#fff;padding-inline:16px;font-size:15px}
.news input::placeholder{color:#8f897e}
.news button{background:#fff;color:#141414;border-radius:999px;padding:0 18px;font-weight:500}
.fine{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:40px;padding-top:20px;border-top:1px solid #2c2b28;font-size:13px;color:#8f897e}
.giant{font:600 clamp(120px,26vw,380px)/.8 var(--f);letter-spacing:-.06em;color:#f4f2ee;margin-top:30px;margin-bottom:-.12em;text-align:center}
@media(max-width:860px){.ft{grid-template-columns:1fr 1fr}.ft>div:first-child{grid-column:1/-1}}

/* bag drawer */
.scrim{position:fixed;inset:0;background:rgba(20,20,20,.35);z-index:70;opacity:0;visibility:hidden;transition:opacity .3s}
.scrim.on{opacity:1;visibility:visible}
.drawer{position:fixed;top:10px;bottom:10px;inset-inline-end:10px;width:min(420px,calc(100% - 20px));background:var(--bg);border-radius:var(--r);z-index:80;display:flex;flex-direction:column;transform:translateX(-110%);transition:transform .5s var(--ease);visibility:hidden;overflow:hidden}
.drawer.open{transform:none;visibility:visible}
.dh{display:flex;justify-content:space-between;align-items:center;padding:16px 22px;font-size:18px}
.ship{padding:0 22px 14px;font-size:14px}
.ship .bar{height:4px;background:var(--ln);border-radius:2px;margin-top:8px;overflow:hidden}
.ship .bar i{display:block;height:100%;background:var(--ink);transition:width .4s var(--ease)}
.items{flex:1;overflow:auto;padding:0 22px}
.it{display:grid;grid-template-columns:84px 1fr auto;gap:14px;padding:14px;background:#fff;border-radius:16px;margin-bottom:8px;align-items:start}
.it img{width:84px;height:63px;object-fit:cover;border-radius:10px}
.it small{color:var(--mu);display:block;font-size:13px}
.it .q{display:flex;gap:8px;margin-top:8px;align-items:center}
.it .q button{width:28px;height:28px;border-radius:50%;background:var(--bg)}
.df{padding:16px 22px 22px;display:grid;gap:12px}
.df .btn{width:100%}
.empty{padding:40px 0;color:var(--mu);text-align:center}
.toast{position:fixed;bottom:24px;left:50%;transform:translate(-50%,30px);opacity:0;visibility:hidden;background:var(--ink);color:#fff;padding:13px 22px;border-radius:999px;z-index:90;transition:transform .4s var(--ease),opacity .3s;font-size:14.5px;max-width:90vw;text-align:center}
.toast.on{transform:translate(-50%,0);opacity:1;visibility:visible}
@media(prefers-reduced-motion:reduce){*{animation-duration:.01s!important;animation-delay:0s!important}[data-split] .wd>span,[data-rv]{transform:none;opacity:1}}
"""

ARROW = '<svg viewBox="0 0 24 24"><path d="M17 7 7 17M8 7h9v9"/></svg>'
ICON = {
 'close': '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 'burger': '<svg viewBox="0 0 24 24"><path d="M4 8h16M4 16h16"/></svg>',
 'go': '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
}

def card(p, i):
    pid, n, price, im, cols, cat, pos = p
    sw = ''.join(f'<i style="background:{h}" title="{E(c)}"></i>' for c, h in cols)
    sizes = ''.join(f'<button type="button" data-add="{pid}" data-size="{s}">{s}</button>' for s in ['S', 'M', 'L', 'XL'])
    msz = ''.join(f'<button type="button" data-add="{pid}" data-size="{s}">{s}</button>' for s in ['S', 'M', 'L'])
    new = '<span class="new">חדש</span>' if i in (2, 5) else ''
    return (f'<div class="card" data-rv data-cat="{cat}"><div class="im">{img(im, n, pos=pos)}{new}'
            f'<div class="qa"><span>הוספה מהירה</span>{sizes}</div></div>'
            f'<div class="meta"><b>{E(n)}</b><span>₪{price}</span></div>'
            f'<div class="sw">{sw}<small>{len(cols)} צבעים</small></div><div class="qm">{msz}</div></div>')

def opt(kind, o, i):
    oid, n, price, im = o
    return f'<button type="button" class="opt" data-{kind}="{oid}" aria-pressed="{"true" if i == 0 else "false"}">{img(im, n, pos="50% 35%")}<b>{E(n)}</b><span>₪{price}</span></button>'

CATALOG = {p[0]: {'n': p[1], 'p': p[2], 'img': p[3]} for p in PRODUCTS}
for o in TOPS + BOTTOMS:
    CATALOG.setdefault(o[0], {'n': o[1], 'p': o[2], 'img': o[3]})

PALETTE = [('שחור', '#1a1918'), ('לבן', '#f4f1ea'), ('חול', '#d8c9ad'), ('שמנת', '#eee6d6'), ('קאמל', '#b48a5a'), ('זית', '#6b6b45'), ('אפור', '#9a978f')]

html = f'''<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>שֶׁקֶט — בגדים בסיסיים, בלי רעש</title>
<meta name="description" content="שקט: טישרטים כבדים, סריגים, פשתן ומעילים בגזרות נקיות. בונים סט ומקבלים 15%.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#f4f2ee">
<meta property="og:title" content="שֶׁקֶט — בגדים בסיסיים, בלי רעש"><meta property="og:image" content="img/hero-w.jpg">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='30' fill='%23141414'/%3E%3Crect x='16' y='28' width='32' height='8' rx='2' fill='%23fff'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="img/hero-w.jpg">
<style>{CSS}</style>
</head>
<body>
<div class="demo">הצעה לעיצוב מחדש · זה עדיין לא האתר הרשמי</div>

<header class="hdr" id="hdr"><div class="bar">
  <a class="logo" href="#top"><i></i>שקט<small>· בגדים בסיסיים</small></a>
  <nav class="nav" aria-label="ראשי"><a href="#shop">חנות</a><a href="#ring">הקולקציה</a><a href="#set">בונים סט</a><a href="#fiber">חומרים</a><a href="#faq">משלוחים</a></nav>
  <div class="tools"><button class="btn sm bag" id="bagBtn" aria-label="סל קניות">הסל <b id="bagN">0</b></button></div>
  <button class="burger" id="burger" aria-label="תפריט">{ICON['burger']}</button>
</div></header>

<div class="menu" id="menu" aria-label="תפריט נייד">
  <div class="top"><span class="logo"><i></i>שקט</span><button class="x" data-close aria-label="סגירה">{ICON['close']}</button></div>
  <nav><a href="#shop">חנות</a><a href="#ring">הקולקציה</a><a href="#set">בונים סט</a><a href="#fiber">חומרים</a><a href="#faq">משלוחים והחזרות</a></nav>
  <div class="foot">אתר תצוגה · המותג והמחירים להמחשה</div>
</div>

<main id="top">
<div class="hero-wrap"><section class="hero" id="hero">
  <div class="ph" id="ph">{img('hero-w', 'שלושה אנשים במעילים בהירים במדבר', lazy=False)}</div>
  <h1 class="d1"><span class="ln"><span>בגדים בסיסיים,</span></span><span class="ln"><span>בלי רעש.</span></span></h1>
  <div class="pill"><p>בדים כבדים, גזרות נקיות ושבעה צבעים שמתאימים אחד לשני.</p><a class="btn" href="#shop">לקנות עכשיו {ARROW}</a></div>
  <div class="hmeta"><span>קולקציית חורף 2026</span><span>משלוח חינם מעל ₪300</span></div>
</section></div>

<section class="sec intro"><div class="w row">
  <span class="tag" data-rv>על שקט</span>
  <p data-rv>ארון קטן, הרבה לוקים. <span class="mu">כל פריט בקולקציה מתאים לכל פריט אחר, אז קונים פחות ולובשים יותר.</span></p>
</div></section>

<section class="sec tt" id="ring" style="padding-top:0"><div class="w">
  <div class="ring" id="ringBox">
    <canvas id="gl" data-imgs="p1,p3,camp1,p6,p8,salt,p4,p2,camp2,p5,field,p7" aria-hidden="true"></canvas>
    <div class="cap"><span class="tag">הקולקציה</span><h2 class="d2" data-split>מכל <span class="mu">זווית.</span></h2></div>
    <div class="fb" aria-hidden="true">{img('p3', '', pos='50% 35%')}{img('p6', '', pos='50% 40%')}{img('p1', '', pos='50% 38%')}</div>
    <span class="hint">גררו כדי לסובב</span>
  </div>
</div></section>

<section class="sec tt"><div class="w">
  <div class="shead"><div><span class="tag">לפי קטגוריה</span><h2 class="d2" data-split>מה חסר <span class="mu">בארון?</span></h2></div></div>
  <div class="cats">
  {"".join(f'<a class="cat" href="#shop" data-filter-go="{k}">{img(im, "", pos="50% 40%")}<span>{E(n)}{ICON["go"]}</span></a>' for n, im, k in CATS)}
  </div>
</div></section>

<section class="sec" id="shop"><div class="w">
  <div class="shead"><div><span class="tag">רבי המכר</span><h2 class="d2" data-split>מה שכולם <span class="mu">לובשים.</span></h2></div><a class="btn lt sm" href="#set">לבנות סט ב־15% הנחה</a></div>
  <div class="filters" id="filters" role="group" aria-label="סינון">
    <button aria-pressed="true" data-f="all">הכול</button><button aria-pressed="false" data-f="tee">טישרטים</button><button aria-pressed="false" data-f="knit">סריגים</button><button aria-pressed="false" data-f="pants">מכנסיים</button><button aria-pressed="false" data-f="outer">מעילים</button>
  </div>
  <div class="grid" id="grid">{"".join(card(p, i) for i, p in enumerate(PRODUCTS))}</div>
</div></section>

<section class="sec tt" style="padding-top:0"><div class="w camp">
  <a href="#shop" data-filter-go="all" data-rv>{img('salt', 'אישה בצעיף בהיר על משטח מלח', pos='50% 60%')}<div><h3 class="d2" style="color:#fff">הבהירים <span style="opacity:.75">של החורף.</span></h3><span class="btn sm">לקולקציה {ARROW}</span></div></a>
  <a href="#shop" data-filter-go="knit" data-rv>{img('camp2', 'גבר בסוודר סרוג', pos='50% 30%')}<div><h3 class="d2" style="color:#fff">סריגים.</h3><span class="btn sm">לסריגים {ARROW}</span></div></a>
</div></section>

<section class="sec" id="set"><div class="w">
  <div class="setb" data-rv>
    <div><span class="tag">בונים סט</span><h2 class="d2">עליון ותחתון, <span class="mu">15% הנחה.</span></h2><p class="lead">בוחרים חלק עליון ומכנס, רואים אותם ביחד ומכניסים את שניהם לסל במחיר של סט.</p>
      <span class="lab2" style="margin-top:26px">1. חלק עליון</span><div class="opts" id="tops">{"".join(opt("top", o, i) for i, o in enumerate(TOPS))}</div></div>
    <div><span class="lab2">2. תחתון</span><div class="opts" id="bots">{"".join(opt("bot", o, i) for i, o in enumerate(BOTTOMS))}</div></div>
    <div class="sum" aria-live="polite">
      <div class="pair"><img id="sTop" alt="" src="img/p1.jpg" style="object-position:50% 35%"><img id="sBot" alt="" src="img/p5.jpg" style="object-position:50% 70%"></div>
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
  <div data-rv>
    <span class="tag">החומרים</span>
    <h2 class="d2" data-split>בד כבד, תפר כפול. <span class="mu">כביסה אחרי כביסה.</span></h2>
    <p class="lead">טישרטים בכותנה 240 גרם שלא מתעוותים, סריגי מרינו דקים שלא עוקצים, ופשתן שנעשה רך יותר עם כל כביסה.</p>
    <div class="nums"><div><b><span class="t">240</span></b><span>גרם לטישרט</span></div><div><b>7</b><span>צבעים בפלטה</span></div><div><b><span class="t">30</span></b><span>יום להחזרה</span></div></div>
  </div>
</div></section>

<section class="sec palette" style="padding-top:0"><div class="w">
  <h2 class="d1" data-split>שבעה צבעים. <span class="mu">אינסוף שילובים.</span></h2>
  <div class="dots" data-rv>{"".join(f'<span><i style="background:{h}"></i>{n}</span>' for n, h in PALETTE)}</div>
</div></section>

<section class="sec" style="padding-top:0" id="street"><div class="w">
  <div class="shead"><div><span class="tag">#שקט_ברחוב</span><h2 class="d2" data-split>ככה לובשים <span class="mu">את זה.</span></h2></div><span class="tag" style="margin:0">תמונות להמחשה</span></div>
  <div class="ugc">{"".join(f'<figure data-rv>{img(n, "סטייל רחוב בצבעים ניטרליים", pos=p)}</figure>' for n, p in [('field', '50% 60%'), ('u1', '50% 35%'), ('u2', '50% 30%'), ('u3', '50% 40%'), ('set2', '50% 40%')])}</div>
</div></section>

<section class="sec tt" style="padding-top:0"><div class="w"><ul class="perks">
  <li data-rv><svg viewBox="0 0 32 32"><path d="M3 9h17v13H3zM20 13h5l4 4v5h-9"/><circle cx="9" cy="24" r="2.5"/><circle cx="24" cy="24" r="2.5"/></svg><b>משלוח חינם מעל ₪300</b><span>עד הבית, 2–4 ימי עסקים</span></li>
  <li data-rv><svg viewBox="0 0 32 32"><path d="M6 12a10 10 0 1 1 1 9"/><path d="M6 5v7h7"/></svg><b>החזרות עד 30 יום</b><span>בלי שאלות</span></li>
  <li data-rv><svg viewBox="0 0 32 32"><path d="M5 10h22v6H5zM7 16v11h18V16M16 10v17"/></svg><b>אריזת מתנה</b><span>בכל הזמנה, בלי תוספת</span></li>
  <li data-rv><svg viewBox="0 0 32 32"><path d="M10 4h12l5 5-4 4-2-2v17H11V11l-2 2-4-4z"/></svg><b>מדריך מידות</b><span>מדידות לכל פריט</span></li>
</ul></div></section>

<section class="sec" style="padding-top:clamp(30px,4vw,60px)" id="faq"><div class="w fwrap">
  <div><span class="tag">שאלות נפוצות</span><h2 class="d2" data-split style="margin-top:16px">לפני <span class="mu">שמזמינים.</span></h2></div>
  <div class="faq">
    <details><summary>איך עובד "בונים סט"?</summary><p>בוחרים חלק עליון ומכנס מהרשימה. ההנחה של 15% מחושבת אוטומטית על שני הפריטים ונכנסת לסל כסט.</p></details>
    <details><summary>כמה עולה משלוח?</summary><p>חינם בהזמנה מעל ₪300. מתחת לזה, משלוח עד הבית ב־₪25.</p></details>
    <details><summary>אפשר להחזיר?</summary><p>כן, עד 30 יום מקבלת ההזמנה, כשהפריט לא נלבש ועם התווית.</p></details>
    <details><summary>איך יודעים איזו מידה לקחת?</summary><p>הגזרות רחבות מעט. אם אתם בין שתי מידות, קחו את הקטנה.</p></details>
  </div>
</div></section>
</main>

<footer><div class="ft-card">
  <div class="ft">
    <div><span class="logo"><i></i>שקט</span><p style="max-width:34ch;margin-top:16px">10% להזמנה הראשונה, כשנרשמים לעדכונים. בלי ספאם, רק קולקציות חדשות.</p>
      <form class="news" id="news"><input type="email" placeholder="כתובת מייל" aria-label="מייל" required><button>הרשמה</button></form></div>
    <div><h4>חנות</h4><ul><li><a href="#shop">טישרטים</a></li><li><a href="#shop">סריגים</a></li><li><a href="#shop">מכנסיים</a></li><li><a href="#shop">מעילים</a></li></ul></div>
    <div><h4>עזרה</h4><ul><li><a href="#faq">משלוחים</a></li><li><a href="#faq">החזרות</a></li><li><a href="#faq">מדריך מידות</a></li></ul></div>
    <div><h4>שקט</h4><ul><li><a href="#fiber">החומרים</a></li><li><a href="#street">#שקט_ברחוב</a></li><li><a href="#set">בונים סט</a></li></ul></div>
  </div>
  <div class="fine"><span>אתר תצוגה · המותג, הפריטים והמחירים להמחשה</span><span>תמונות להמחשה (Pexels)</span></div>
  <div class="giant" aria-hidden="true">שקט</div>
</div></footer>

<div class="scrim" id="scrim"></div>
<aside class="drawer" id="drawer" aria-label="סל קניות" aria-hidden="true">
  <div class="dh"><b style="font-weight:600">הסל שלך</b><button class="x" data-close aria-label="סגירה">{ICON['close']}</button></div>
  <div class="ship" id="ship"></div>
  <div class="items" id="items"></div>
  <div class="df"><div style="display:flex;justify-content:space-between;font-weight:600"><span>סה״כ</span><span id="total">₪0</span></div><button class="btn" id="checkout" type="button">לתשלום</button></div>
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
