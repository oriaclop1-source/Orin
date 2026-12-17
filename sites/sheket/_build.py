#!/usr/bin/env python3
"""Builds sites/sheket/index.html (English, LTR since v4).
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

CSS = """
:root{--bg:#f4f2ee;--card:#fff;--soft:#ebe8e2;--ink:#141414;--mu:#77736b;--ln:#e2ded6;--ac:#141414;--r:26px;--rs:18px;--w:1320px;--g:clamp(16px,2.6vw,36px);--ease:cubic-bezier(.2,.75,.2,1);--f:'Inter',system-ui,sans-serif;--d:'Inter Tight','Inter',sans-serif;--s:'Instrument Serif',Georgia,serif}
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
.d1,.d2,.d3{font-family:var(--d);font-weight:600;letter-spacing:-.045em;line-height:1}
.d1 em,.d2 em,.d3 em,.intro em,.giant em{font-family:var(--s);font-style:italic;font-weight:400;letter-spacing:-.02em;font-size:1.1em;line-height:.9}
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
.logo{display:flex;align-items:center;gap:9px;font:700 19px/1 var(--d);letter-spacing:-.04em}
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
.menu nav a{display:block;font:600 36px/1.3 var(--d);letter-spacing:-.04em;padding:6px 0;border-bottom:1px solid var(--ln)}
.menu .foot{margin-top:auto;color:var(--mu);font-size:14px}
.x{width:44px;height:44px;display:grid;place-items:center;border-radius:50%;background:#fff}
.x svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:1.7}

/* hero: rounded photo card, 3D entrance */
.hero-wrap{padding:12px;padding-top:12px;perspective:1400px}
.hero{position:relative;height:calc(100svh - 54px);min-height:600px;max-height:960px;border-radius:var(--r);overflow:hidden;isolation:isolate;transform-origin:50% 100%;animation:enter3d 1.6s .1s var(--ease) both;will-change:transform}
@keyframes enter3d{from{transform:rotateX(16deg) translateY(80px) scale(.9);opacity:0;border-radius:60px}}
.hero .ph{position:absolute;inset:-4%;z-index:-1}
.hero .ph img{width:100%;height:100%;object-fit:cover;object-position:50% 70%;transform:scaleX(-1);animation:hz 2.4s .1s var(--ease) both}
@keyframes hz{from{transform:scaleX(-1) scale(1.18)}}
.hero .ph::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(244,242,238,.35),rgba(244,242,238,0) 38%)}
.hero h1{position:absolute;top:clamp(120px,16vh,160px);inset-inline-start:clamp(24px,5vw,72px);max-width:14ch}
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
 .hero h1{top:92px;inset-inline:22px;max-width:none;font-size:42px}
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
.intro p{font:500 clamp(26px,3.2vw,46px)/1.2 var(--d);letter-spacing:-.04em;max-width:26ch}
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
.grid{display:grid;grid-auto-flow:column;grid-auto-columns:clamp(270px,31vw,440px);gap:clamp(12px,1.4vw,20px);overflow-x:auto;scroll-snap-type:x mandatory;--bl:calc(max(0px,(100vw - var(--w))/2) + var(--g));scroll-padding-inline:var(--bl);padding-inline:var(--bl);margin-inline:calc(var(--bl)*-1);padding-bottom:8px;scrollbar-width:none;cursor:grab;overscroll-behavior-x:contain}
.grid::-webkit-scrollbar{display:none}
.grid.drag{cursor:grabbing;scroll-snap-type:none}.grid.drag *{pointer-events:none}
.grid .card{scroll-snap-align:start}
@media(max-width:600px){.grid{grid-auto-columns:82%}}
.rnav{display:flex;gap:8px;align-items:center}
.rnav button{width:46px;height:46px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 1px var(--ln);display:grid;place-items:center;transition:background .2s,color .2s}
.rnav button:hover{background:var(--ink);color:#fff}
.rnav button:disabled{opacity:.35;pointer-events:none}
.rnav svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.8}
.prog{height:2px;background:var(--ln);border-radius:2px;margin-top:22px;overflow:hidden}
.prog i{display:block;height:100%;width:30%;background:var(--ink);border-radius:2px;transition:transform .15s linear;transform-origin:left}
.row2{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:22px}
.row2 .filters{margin:0}
@media(max-width:600px){.rnav,.row2 .btn{display:none}.row2 .filters{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-inline:calc(var(--g)*-1);padding-inline:var(--g)}.row2 .filters button{flex:none}.row2{margin-bottom:16px}}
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
.sum .tot{font:600 28px var(--d);letter-spacing:-.03em}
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
.nums b{display:block;font:600 clamp(30px,3vw,40px)/1 var(--d);letter-spacing:-.04em}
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
.giant{font:600 clamp(110px,22vw,340px)/.8 var(--d);letter-spacing:-.07em;color:#f4f2ee;margin-top:30px;margin-bottom:-.12em;text-align:center}
@media(max-width:860px){.ft{grid-template-columns:1fr 1fr}.ft>div:first-child{grid-column:1/-1}}

/* bag drawer */
.scrim{position:fixed;inset:0;background:rgba(20,20,20,.35);z-index:70;opacity:0;visibility:hidden;transition:opacity .3s}
.scrim.on{opacity:1;visibility:visible}
.drawer{position:fixed;top:10px;bottom:10px;inset-inline-end:10px;width:min(420px,calc(100% - 20px));background:var(--bg);border-radius:var(--r);z-index:80;display:flex;flex-direction:column;transform:translateX(110%);transition:transform .5s var(--ease);visibility:hidden;overflow:hidden}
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

# id, name, price, img, colors, category, focal point for the wide crop
PRODUCTS = [
 ('tee-heavy', 'Heavyweight Tee 240g', 89, 'p1', [('White', '#f4f1ea'), ('Black', '#1a1918'), ('Sand', '#d8c9ad')], 'tee', '50% 38%'),
 ('tee-over', 'Oversized Tee', 99, 'p2', [('White', '#f4f1ea'), ('Grey', '#9a978f')], 'tee', '50% 30%'),
 ('merino', 'Fine Merino Sweater', 289, 'p3', [('Cream', '#eee6d6'), ('Black', '#1a1918'), ('Camel', '#b48a5a')], 'knit', '50% 35%'),
 ('cotton-knit', 'Chunky Cotton Knit', 249, 'p4', [('Grey', '#b9b5ad'), ('Olive', '#6b6b45')], 'knit', '50% 40%'),
 ('linen-wide', 'Wide Linen Trousers', 219, 'p5', [('Sand', '#d8c9ad'), ('White', '#f4f1ea')], 'pants', '50% 72%'),
 ('wool-jacket', 'Wool Jacket', 449, 'p6', [('Mustard', '#c39a3a'), ('Camel', '#b48a5a')], 'outer', '50% 40%'),
 ('balloon', 'Balloon Jeans', 259, 'p7', [('Light Blue', '#9db4c8'), ('Indigo', '#3e5a78')], 'pants', '50% 78%'),
 ('blazer', 'Oversized Blazer', 389, 'p8', [('Beige', '#cdbb9c'), ('Grey', '#8d8a84')], 'outer', '50% 45%'),
]
TOPS = [('tee-heavy', 'Heavyweight Tee', 89, 'p1'), ('merino', 'Merino Sweater', 289, 'p3'), ('crew', 'Crew Sweatshirt', 199, 'set2')]
BOTTOMS = [('linen-wide', 'Linen Trousers', 219, 'p5'), ('balloon', 'Balloon Jeans', 259, 'p7'), ('tailored', 'Wide Tailored Pant', 239, 'set1')]
CATS = [('Knitwear', 'c-knit', 'knit'), ('Shirts', 'c-shirt', 'shirt'), ('Tees', 'c-tee', 'tee'), ('Trousers', 'c-pants', 'pants'), ('Outerwear', 'c-coat', 'outer'), ('Denim', 'c-denim', 'pants')]
PALETTE = [('Black', '#1a1918'), ('White', '#f4f1ea'), ('Sand', '#d8c9ad'), ('Cream', '#eee6d6'), ('Camel', '#b48a5a'), ('Olive', '#6b6b45'), ('Grey', '#9a978f')]

ARROW = '<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg>'
ICON = {
 'close': '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 'burger': '<svg viewBox="0 0 24 24"><path d="M4 8h16M4 16h16"/></svg>',
 'go': '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
 'prev': '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
}

def card(p, i):
    pid, n, price, im, cols, cat, pos = p
    sw = ''.join(f'<i style="background:{h}" title="{E(c)}"></i>' for c, h in cols)
    sizes = ''.join(f'<button type="button" data-add="{pid}" data-size="{s}">{s}</button>' for s in ['S', 'M', 'L', 'XL'])
    msz = ''.join(f'<button type="button" data-add="{pid}" data-size="{s}">{s}</button>' for s in ['S', 'M', 'L'])
    new = '<span class="new">New</span>' if i in (2, 5) else ''
    return (f'<div class="card" data-cat="{cat}"><div class="im">{img(im, n, pos=pos)}{new}'
            f'<div class="qa"><span>Quick add</span>{sizes}</div></div>'
            f'<div class="meta"><b>{E(n)}</b><span>₪{price}</span></div>'
            f'<div class="sw">{sw}<small>{len(cols)} colours</small></div><div class="qm">{msz}</div></div>')

def opt(kind, o, i):
    oid, n, price, im = o
    return f'<button type="button" class="opt" data-{kind}="{oid}" aria-pressed="{"true" if i == 0 else "false"}">{img(im, n, pos="50% 35%")}<b>{E(n)}</b><span>₪{price}</span></button>'

CATALOG = {p[0]: {'n': p[1], 'p': p[2], 'img': p[3]} for p in PRODUCTS}
for o in TOPS + BOTTOMS:
    CATALOG.setdefault(o[0], {'n': o[1], 'p': o[2], 'img': o[3]})

html = f'''<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>SHEKET — Everyday basics, quietly made</title>
<meta name="description" content="SHEKET: heavyweight tees, knitwear, linen and outerwear in clean cuts. Build a set and save 15%.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#f4f2ee">
<meta property="og:title" content="SHEKET — Everyday basics, quietly made"><meta property="og:image" content="img/hero-w.jpg">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='30' fill='%23141414'/%3E%3Crect x='16' y='28' width='32' height='8' rx='2' fill='%23fff'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Inter+Tight:wght@500;600;700&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="img/hero-w.jpg">
<style>{CSS}</style>
</head>
<body>
<div class="demo">Design concept · not an official store · images for illustration</div>

<header class="hdr" id="hdr"><div class="bar">
  <a class="logo" href="#top"><i></i>Sheket<small>· everyday basics</small></a>
  <nav class="nav" aria-label="Main"><a href="#shop">Shop</a><a href="#ring">Collection</a><a href="#set">Build a set</a><a href="#fiber">Materials</a><a href="#faq">Shipping</a></nav>
  <div class="tools"><button class="btn sm bag" id="bagBtn" aria-label="Bag">Bag <b id="bagN">0</b></button></div>
  <button class="burger" id="burger" aria-label="Menu">{ICON['burger']}</button>
</div></header>

<div class="menu" id="menu" aria-label="Mobile menu">
  <div class="top"><span class="logo"><i></i>Sheket</span><button class="x" data-close aria-label="Close">{ICON['close']}</button></div>
  <nav><a href="#shop">Shop</a><a href="#ring">Collection</a><a href="#set">Build a set</a><a href="#fiber">Materials</a><a href="#faq">Shipping &amp; returns</a></nav>
  <div class="foot">Demo store · brand and prices for illustration</div>
</div>

<main id="top">
<div class="hero-wrap"><section class="hero" id="hero">
  <div class="ph" id="ph">{img('hero-w', 'Three people in light trench coats standing in the desert', lazy=False)}</div>
  <h1 class="d1"><span class="ln"><span>Everyday basics,</span></span><span class="ln"><span><em>quietly</em> made.</span></span></h1>
  <div class="pill"><p>Heavy fabrics, clean cuts and seven colours that all work together.</p><a class="btn" href="#shop">Shop the collection {ARROW}</a></div>
  <div class="hmeta"><span>Winter 2026</span><span>Free shipping over ₪300</span></div>
</section></div>

<section class="sec intro"><div class="w row">
  <span class="tag" data-rv>About Sheket</span>
  <p data-rv>A small wardrobe, <em>endless</em> outfits. <span class="mu">Every piece in the collection works with every other piece, so you buy less and wear more.</span></p>
</div></section>

<section class="sec tt" id="ring" style="padding-top:0"><div class="w">
  <div class="ring" id="ringBox">
    <canvas id="gl" data-imgs="p1,p3,camp1,p6,p8,salt,p4,p2,camp2,p5,field,p7" aria-hidden="true"></canvas>
    <div class="cap"><span class="tag">The collection</span><h2 class="d2" data-split>From every <em>angle.</em></h2></div>
    <div class="fb" aria-hidden="true">{img('p3', '', pos='50% 35%')}{img('p6', '', pos='50% 40%')}{img('p1', '', pos='50% 38%')}</div>
    <span class="hint">Drag to spin</span>
  </div>
</div></section>

<section class="sec" id="shop" style="padding-top:clamp(40px,5vw,70px)"><div class="w">
  <div class="shead"><div><span class="tag">Best sellers</span><h2 class="d2" data-split>What everyone is <em>wearing.</em></h2></div>
    <div class="rnav"><button type="button" id="rPrev" aria-label="Previous">{ICON['prev']}</button><button type="button" id="rNext" aria-label="Next">{ICON['go']}</button></div></div>
  <div class="row2"><div class="filters" id="filters" role="group" aria-label="Filter">
    <button aria-pressed="true" data-f="all">All</button><button aria-pressed="false" data-f="tee">Tees</button><button aria-pressed="false" data-f="knit">Knitwear</button><button aria-pressed="false" data-f="pants">Trousers</button><button aria-pressed="false" data-f="outer">Outerwear</button>
  </div><a class="btn lt sm" href="#set">Build a set, save 15%</a></div>
  <div class="grid" id="grid">{"".join(card(p, i) for i, p in enumerate(PRODUCTS))}</div>
  <div class="prog"><i id="prog"></i></div>
</div></section>

<section class="sec tt" style="padding-top:0"><div class="w">
  <div class="shead"><div><span class="tag">Shop by category</span><h2 class="d2" data-split>What's missing from your <em>closet?</em></h2></div></div>
  <div class="cats">
  {"".join(f'<a class="cat" href="#shop" data-filter-go="{k}">{img(im, "", pos="50% 40%")}<span>{E(n)}{ICON["go"]}</span></a>' for n, im, k in CATS)}
  </div>
</div></section>

<section class="sec tt"><div class="w camp">
  <a href="#shop" data-filter-go="all" data-rv>{img('salt', 'Woman in a light wrap on a salt flat', pos='50% 60%')}<div><h3 class="d2" style="color:#fff">Winter <em>whites.</em></h3><span class="btn sm">Shop now {ARROW}</span></div></a>
  <a href="#shop" data-filter-go="knit" data-rv>{img('camp2', 'Man in a knitted sweater', pos='50% 30%')}<div><h3 class="d2" style="color:#fff">The <em>knits.</em></h3><span class="btn sm">Shop knitwear {ARROW}</span></div></a>
</div></section>

<section class="sec" id="set"><div class="w">
  <div class="setb" data-rv>
    <div><span class="tag">Build a set</span><h2 class="d2">Top and bottom, <em>15% off.</em></h2><p class="lead">Pick a top and a pair of trousers, see them together, and add both to your bag at the set price.</p>
      <span class="lab2" style="margin-top:26px">1. Top</span><div class="opts" id="tops">{"".join(opt("top", o, i) for i, o in enumerate(TOPS))}</div></div>
    <div><span class="lab2">2. Bottom</span><div class="opts" id="bots">{"".join(opt("bot", o, i) for i, o in enumerate(BOTTOMS))}</div></div>
    <div class="sum" aria-live="polite">
      <div class="pair"><img id="sTop" alt="" src="img/p1.jpg" style="object-position:50% 35%"><img id="sBot" alt="" src="img/p5.jpg" style="object-position:50% 70%"></div>
      <div class="row"><span id="sNames"></span></div>
      <div class="row"><span>Set price</span><span><b class="tot" id="sTot"></b><s id="sWas"></s></span></div>
      <span class="lab2" style="margin:0">Size</span>
      <div class="sizes" id="sSize"><button type="button" aria-pressed="false">S</button><button type="button" aria-pressed="true">M</button><button type="button" aria-pressed="false">L</button><button type="button" aria-pressed="false">XL</button></div>
      <button class="btn" id="sAdd" type="button">Add set to bag</button>
    </div>
  </div>
</div></section>

<section class="sec" style="padding-top:0" id="fiber"><div class="w split">
  <figure data-rv>{img('fold', 'Hands holding a stack of folded knits')}</figure>
  <div data-rv>
    <span class="tag">Materials</span>
    <h2 class="d2" data-split>Heavy cloth, double stitched. <em>Wash after wash.</em></h2>
    <p class="lead">240g cotton tees that keep their shape, fine merino that never itches, and linen that softens with every wash.</p>
    <div class="nums"><div><b>240g</b><span>tee weight</span></div><div><b>7</b><span>colour palette</span></div><div><b>30</b><span>day returns</span></div></div>
  </div>
</div></section>

<section class="sec palette" style="padding-top:0"><div class="w">
  <h2 class="d1" data-split>Seven colours. <em>Endless</em> outfits.</h2>
  <div class="dots" data-rv>{"".join(f'<span><i style="background:{h}"></i>{n}</span>' for n, h in PALETTE)}</div>
</div></section>

<section class="sec" style="padding-top:0" id="street"><div class="w">
  <div class="shead"><div><span class="tag">#sheketonthestreet</span><h2 class="d2" data-split>How it's <em>worn.</em></h2></div><span class="tag" style="margin:0">Images for illustration</span></div>
  <div class="ugc">{"".join(f'<figure data-rv>{img(n, "Street style in neutral colours", pos=p)}</figure>' for n, p in [('field', '50% 60%'), ('u1', '50% 35%'), ('u2', '50% 30%'), ('u3', '50% 40%'), ('set2', '50% 40%')])}</div>
</div></section>

<section class="sec tt" style="padding-top:0"><div class="w"><ul class="perks">
  <li data-rv><svg viewBox="0 0 32 32"><path d="M3 9h17v13H3zM20 13h5l4 4v5h-9"/><circle cx="9" cy="24" r="2.5"/><circle cx="24" cy="24" r="2.5"/></svg><b>Free shipping over ₪300</b><span>To your door in 2–4 business days</span></li>
  <li data-rv><svg viewBox="0 0 32 32"><path d="M6 12a10 10 0 1 1 1 9"/><path d="M6 5v7h7"/></svg><b>30-day returns</b><span>No questions asked</span></li>
  <li data-rv><svg viewBox="0 0 32 32"><path d="M5 10h22v6H5zM7 16v11h18V16M16 10v17"/></svg><b>Gift wrapping</b><span>On every order, free</span></li>
  <li data-rv><svg viewBox="0 0 32 32"><path d="M10 4h12l5 5-4 4-2-2v17H11V11l-2 2-4-4z"/></svg><b>Size guide</b><span>Measurements for every piece</span></li>
</ul></div></section>

<section class="sec" style="padding-top:clamp(30px,4vw,60px)" id="faq"><div class="w fwrap">
  <div><span class="tag">FAQ</span><h2 class="d2" data-split style="margin-top:16px">Before you <em>order.</em></h2></div>
  <div class="faq">
    <details><summary>How does "Build a set" work?</summary><p>Choose a top and a pair of trousers. The 15% discount is applied automatically to both pieces and they go into your bag as a set.</p></details>
    <details><summary>How much is shipping?</summary><p>Free on orders over ₪300. Below that, home delivery is ₪25.</p></details>
    <details><summary>Can I return items?</summary><p>Yes, within 30 days of delivery, unworn and with the tag still on.</p></details>
    <details><summary>Which size should I take?</summary><p>Our cuts run slightly relaxed. If you're between two sizes, go for the smaller one.</p></details>
  </div>
</div></section>
</main>

<footer><div class="ft-card">
  <div class="ft">
    <div><span class="logo"><i></i>Sheket</span><p style="max-width:34ch;margin-top:16px">10% off your first order when you sign up. No spam, just new collections.</p>
      <form class="news" id="news"><input type="email" placeholder="Email address" aria-label="Email" required><button>Sign up</button></form></div>
    <div><h4>Shop</h4><ul><li><a href="#shop">Tees</a></li><li><a href="#shop">Knitwear</a></li><li><a href="#shop">Trousers</a></li><li><a href="#shop">Outerwear</a></li></ul></div>
    <div><h4>Help</h4><ul><li><a href="#faq">Shipping</a></li><li><a href="#faq">Returns</a></li><li><a href="#faq">Size guide</a></li></ul></div>
    <div><h4>Sheket</h4><ul><li><a href="#fiber">Materials</a></li><li><a href="#street">On the street</a></li><li><a href="#set">Build a set</a></li></ul></div>
  </div>
  <div class="fine"><span>Demo store · brand, products and prices for illustration</span><span>Images for illustration (Pexels)</span></div>
  <div class="giant" aria-hidden="true">sheket<em>.</em></div>
</div></footer>

<div class="scrim" id="scrim"></div>
<aside class="drawer" id="drawer" aria-label="Bag" aria-hidden="true">
  <div class="dh"><b style="font-weight:600">Your bag</b><button class="x" data-close aria-label="Close">{ICON['close']}</button></div>
  <div class="ship" id="ship"></div>
  <div class="items" id="items"></div>
  <div class="df"><div style="display:flex;justify-content:space-between;font-weight:600"><span>Total</span><span id="total">₪0</span></div><button class="btn" id="checkout" type="button">Checkout</button></div>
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
