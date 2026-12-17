#!/usr/bin/env python3
"""primejersey.il in the SHEKET design (sites/sheket): floating pill nav, rounded
photo hero, draggable 3D ring, horizontal product rails for every collection,
product sheet with options, bag with 3+1 and WhatsApp checkout.
Products are loaded at runtime from data/catalog.json (the store's real catalog);
settings (WhatsApp, phones, best sellers, customer photos) from assets/config.js."""
import os, re, json

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
SHEKET = open(os.path.join(HERE, '..', 'sheket', 'index.html'), encoding='utf-8').read()
BASE = re.search(r'<style>(.*?)</style>', SHEKET, re.S).group(1)

EXTRA = r"""
:root{--f:'Inter','Heebo',system-ui,sans-serif;--d:'Inter Tight','Rubik','Heebo',sans-serif}
.d1,.d2,.d3{letter-spacing:-.035em}
.d1 em,.d2 em,.d3 em,.intro em,.giant em{unicode-bidi:isolate}
.drawer{transform:translateX(-110%)}.drawer.open{transform:none}
.hero .ph img{transform:none;object-position:50% 60%}
@keyframes hz{from{transform:scale(1.15)}}
.hero h1{max-width:none;font-size:clamp(46px,6.2vw,96px)}
.hero h1 em{margin-inline-end:.12em}
.ann{background:#141414;color:#d9d5cd;font-size:13px;overflow:hidden;white-space:nowrap;padding:7px 0}
.ann>div{display:inline-flex;gap:48px;animation:marq 38s linear infinite}
.ann span::after{content:"•";margin-inline-start:48px;opacity:.4}
@keyframes marq{to{transform:translateX(50%)}}
/* chips: jump to collection */
.chips{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-block:4px;margin-inline:calc(var(--g)*-1);padding-inline:var(--g)}
.chips::-webkit-scrollbar{display:none}
.chips a{flex:none;min-height:42px;display:inline-flex;align-items:center;gap:8px;padding:0 16px;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1px var(--ln);font-size:14.5px;white-space:nowrap}
.chips a small{color:var(--mu);font-size:12px}
.chips a:hover{background:var(--ink);color:#fff}.chips a:hover small{color:#bbb}
.search{display:flex;align-items:center;gap:10px;background:#fff;border-radius:999px;padding:0 18px;min-height:52px;box-shadow:inset 0 0 0 1px var(--ln);max-width:520px;margin-bottom:16px}
.search svg{width:18px;height:18px;stroke:var(--mu);fill:none;stroke-width:2;flex:none}
.search input{flex:1;border:0;background:none;font-size:16px;min-width:0;outline:none}
/* rails */
.rail-sec{padding-block:clamp(34px,4.4vw,64px)}
.rail-sec .shead{margin-bottom:22px}
.rail-sec .d2{font-size:clamp(30px,3.6vw,52px)}
.rail-sec .d2 em{font-size:.9em;margin-inline-start:.25em;color:var(--mu)}
.grid{grid-auto-columns:clamp(220px,22vw,320px)}
@media(max-width:600px){.grid{grid-auto-columns:64%}}
.card{text-align:start;cursor:pointer}
.card .im{aspect-ratio:1/1;background:#eceae5}
.card .im .new{background:var(--ink);color:#fff}
.card .meta{display:block;margin-top:12px}
.card .meta b{display:block;font-size:15.5px;line-height:1.35}
.card .meta span{display:block;margin-top:4px;font-size:15px;color:var(--ink)}
.card .meta span small{color:var(--mu);font-weight:400;font-size:13px}
.more{display:inline-flex}
.results{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px}
.results:empty::after{content:"לא נמצאו מוצרים. נסו שם של קבוצה או נבחרת.";color:var(--mu)}
/* product sheet */
.sheet{position:fixed;inset:0;z-index:85;display:grid;place-items:center;padding:16px;visibility:hidden;pointer-events:none}
.sheet.open{visibility:visible;pointer-events:auto}
.sheet .box{background:var(--bg);border-radius:var(--r);width:min(1000px,100%);max-height:calc(100svh - 32px);overflow:auto;display:grid;grid-template-columns:1fr 1fr;transform:translateY(30px) scale(.98);opacity:0;transition:transform .45s var(--ease),opacity .3s}
.sheet.open .box{transform:none;opacity:1}
.sheet .gal{background:#eceae5;position:relative}
.sheet .gal img{width:100%;aspect-ratio:1/1;object-fit:cover}
.sheet .thumbs{display:flex;gap:6px;padding:8px}
.sheet .thumbs img{width:64px;height:64px;border-radius:10px;cursor:pointer;opacity:.6}
.sheet .thumbs img.on{opacity:1;box-shadow:0 0 0 2px var(--ink)}
.sheet .info{padding:clamp(20px,3vw,36px);display:grid;gap:16px;align-content:start}
.sheet .info h3{font:600 clamp(24px,2.4vw,32px)/1.15 var(--d);letter-spacing:-.03em}
.sheet .price{font:600 26px var(--d);letter-spacing:-.02em}
.sheet .desc{color:var(--mu);font-size:14.5px}
.sheet .desc p{margin-bottom:6px}
.og{display:grid;gap:8px}
.og>span{font-size:13.5px;color:var(--mu);font-weight:500}
.og .vals{display:flex;flex-wrap:wrap;gap:6px}
.og button{min-height:40px;padding:0 14px;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1px var(--ln);font-size:14px}
.og button[aria-pressed=true]{background:var(--ink);color:#fff;box-shadow:none}
.og.err>span{color:#b3261e}
.cf{display:grid;grid-template-columns:1fr 110px;gap:8px}
.cf input,.co input,.co textarea{width:100%;min-height:46px;border-radius:14px;border:0;background:#fff;box-shadow:inset 0 0 0 1px var(--ln);padding:0 14px;font-size:15px}
.co textarea{padding:12px 14px;min-height:80px;resize:vertical}
.hint{font-size:13px;color:var(--mu)}
.sz{display:flex;gap:8px;flex-wrap:wrap}
.sz button{font-size:13.5px;text-decoration:underline;text-underline-offset:3px;color:var(--mu)}
.sheet .x{position:absolute;top:12px;inset-inline-end:12px;z-index:2}
.sheet .box{position:relative}
.lb{position:fixed;inset:0;z-index:95;background:rgba(20,20,20,.7);display:none;place-items:center;padding:20px}
.lb.on{display:grid}
.lb img{max-width:min(900px,100%);max-height:90svh;border-radius:16px;background:#fff}
@media(max-width:760px){.sheet{place-items:end center;padding:0}.sheet .box{grid-template-columns:1fr;border-radius:var(--r) var(--r) 0 0;max-height:92svh}}
/* bag */
.it img{width:64px;height:64px}
.it{grid-template-columns:64px 1fr auto}
.disc{display:flex;justify-content:space-between;color:#1f7a3a;font-weight:500}
.co{display:grid;gap:8px;margin-top:6px}
.co .pay{display:flex;gap:6px;flex-wrap:wrap}
.co .pay label{display:inline-flex;align-items:center;gap:6px;background:#fff;border-radius:999px;padding:8px 14px;box-shadow:inset 0 0 0 1px var(--ln);font-size:14px;cursor:pointer}
.co input[type=radio]{width:auto;min-height:0;box-shadow:none;padding:0;accent-color:#141414}
.co .err{color:#b3261e;font-size:13.5px;min-height:1em}
.btn.wa{background:#1f7a3a}
.contact{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.contact a{background:#fff;border-radius:18px;padding:22px;display:grid;gap:4px}
.contact b{font:600 22px var(--d);letter-spacing:-.02em;direction:ltr;unicode-bidi:isolate;text-align:start}
.contact span{color:var(--mu);font-size:14px}
@media(max-width:760px){.contact{grid-template-columns:1fr}}
 .cat span small{color:var(--mu);font-weight:400;font-size:12.5px}
.cat::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.25),rgba(0,0,0,0) 45%);pointer-events:none}
.cat span{z-index:1}
@media(max-width:520px){.cats{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0;padding:0}.cat{aspect-ratio:1/1}.cat span{bottom:8px;inset-inline-start:8px;padding:6px 11px;font-size:13.5px}.cat span svg{display:none}}

/* category page */
.chero{position:relative;border-radius:var(--r);overflow:hidden;min-height:clamp(380px,52vh,520px);display:flex;align-items:flex-end;isolation:isolate;margin-top:70px;animation:enter3d 1.1s var(--ease) both}
.chero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2;animation:hz 2s var(--ease) both}
.chero::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(0deg,rgba(10,10,10,.72),rgba(10,10,10,.1) 60%)}
.ctxt{padding:clamp(22px,4vw,56px);color:#fff;display:grid;gap:14px;justify-items:start;max-width:760px}
.ctxt .d1{color:#fff;font-size:clamp(44px,6vw,92px)}
.ctxt .d1 em{display:block;margin-top:.1em;color:rgba(255,255,255,.78);font-size:.6em}
.ctxt p{font-size:clamp(16px,1.4vw,19px);color:rgba(255,255,255,.88);max-width:48ch}
.back{background:rgba(255,255,255,.9);color:var(--ink);border-radius:999px;padding:8px 16px;font-size:14px;font-weight:500}
.cmeta{display:flex;gap:8px;flex-wrap:wrap}
.cmeta span{background:rgba(255,255,255,.16);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:6px 14px;font-size:13.5px}
.ctools{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:26px}
.ctools .filters{margin:0}
.search.sm2{margin:0;min-height:44px;max-width:320px;width:100%}
.cgrid{grid-template-columns:repeat(4,1fr);gap:clamp(14px,1.6vw,24px) clamp(12px,1.4vw,20px)}
@media(max-width:1000px){.cgrid{grid-template-columns:repeat(3,1fr)}}
@media(max-width:700px){.cgrid{grid-template-columns:1fr 1fr}.ctools{flex-direction:column;align-items:stretch}.search.sm2{max-width:none}}
.ctiles{grid-auto-columns:clamp(240px,26vw,380px)}
.ctiles .cat{scroll-snap-align:start}
.more-card .im{display:grid;place-items:center;background:var(--ink);color:#fff;text-align:center;font:600 20px/1.3 var(--d)}
.more-card small{font:400 14px var(--f);color:#bbb}
.rnav .btn{margin-inline-end:6px}
@media(max-width:760px){.chero{margin-top:64px;min-height:420px}}

.cats{grid-template-columns:repeat(2,1fr)}
.cat.ban{aspect-ratio:1672/941}
.cat.ban::after{display:none}
.cat.ban span{padding:6px 12px;font-size:13px;background:rgba(255,255,255,.92)}
.cat:not(.ban){aspect-ratio:1672/941}
@media(max-width:760px){.cats{display:grid!important;grid-template-columns:1fr!important;gap:10px!important}.cat,.cat.ban,.cat:not(.ban){aspect-ratio:1672/941!important}.cat span svg{display:inline!important}}
.cban{border-radius:var(--r);overflow:hidden;margin-top:70px;animation:enter3d 1.1s var(--ease) both}
.cban img{width:100%;display:block}
.ctitle{display:grid;gap:12px;justify-items:start;padding-top:clamp(20px,3vw,36px)}
.back.dk{background:#fff;box-shadow:inset 0 0 0 1px var(--ln)}
@media(max-width:760px){.cban{margin-top:64px}}
.crail{grid-auto-columns:clamp(260px,27vw,380px)}
.crail .cat{aspect-ratio:1672/941!important;scroll-snap-align:start}
.crail .cat span{padding:5px 11px;font-size:12.5px;bottom:8px;inset-inline-start:8px}
.crail .cat span svg{display:none}
.crail .cat span{white-space:nowrap}
@media(max-width:760px){.crail{grid-auto-columns:62%}#cats .rnav{display:none}}
.ugc2{grid-auto-columns:clamp(200px,20vw,280px)}
.ugc2 figure{border-radius:var(--rs);overflow:hidden;aspect-ratio:3/4;scroll-snap-align:start}
.ugc2 img{width:100%;height:100%;object-fit:cover}

/* ===== GoalFit-style dark layer ===== */
:root{--bg:#0a0a0a;--card:#151515;--soft:#1b1b1b;--ink:#f4f4f2;--mu:#9b9b96;--ln:#2a2a2a;--acc:#c6f432;--ak:#0a0a0a;--k:'Karantina','Rubik','Heebo',sans-serif}
body{background:var(--bg);color:var(--ink)}
.d1,.d2,.d3{font-family:var(--k);font-weight:700;letter-spacing:0;line-height:.92}
.d1{font-size:clamp(64px,9vw,140px)}.d2{font-size:clamp(46px,5.6vw,84px)}.d3{font-size:clamp(30px,2.6vw,40px)}
.d1 em,.d2 em,.d3 em,.intro em,.giant em{font-family:var(--k);font-style:normal;font-weight:700;color:var(--acc);font-size:1em;letter-spacing:0}
.tag{color:var(--acc)}
.btn{background:var(--acc);color:var(--ak);font-weight:600}
.btn.lt,.back.dk{background:var(--soft);color:var(--ink);box-shadow:inset 0 0 0 1px var(--ln)}
.hdr .bar{background:rgba(20,20,20,.86);box-shadow:inset 0 0 0 1px #262626}
.nav{color:#cfcfca}.nav a:hover{color:var(--acc)}
.logo i{background:var(--acc)}.logo i::after{background:var(--ak)}
.bag b{background:var(--acc);color:var(--ak)}
.x,.rnav button,.filters button,.og button,.chips a,.search,.qm button,.it .q button,.co .pay label{background:var(--soft);color:var(--ink);box-shadow:inset 0 0 0 1px var(--ln)}
.rnav button:hover,.chips a:hover,.filters button[aria-pressed=true],.og button[aria-pressed=true]{background:var(--acc);color:var(--ak);box-shadow:none}
.search input,.cf input,.co input,.co textarea{color:var(--ink)}
.cf input,.co input,.co textarea{background:var(--soft)}
.pill{background:#151515;color:var(--ink);box-shadow:inset 0 0 0 1px #2a2a2a}
.hmeta span{background:rgba(10,10,10,.6);color:#fff}
.hero .ph::after{background:linear-gradient(180deg,rgba(10,10,10,.75),rgba(10,10,10,.15) 45%,rgba(10,10,10,.7))}
.hero h1{color:#fff;text-shadow:0 4px 30px rgba(0,0,0,.5)}
.ring{background:radial-gradient(90% 80% at 50% 40%,#232323 0%,#0a0a0a 72%)}
.ring .hint{background:var(--soft);color:var(--mu)}
.prog{background:#222}.prog i{background:var(--acc)}
.perks li,.faq details,.contact a,.it,.nums div,.dots span{background:var(--card);box-shadow:inset 0 0 0 1px #222}
.menu,.drawer,.sheet .box{background:#111}
.sheet .gal,.lb img{background:#f2f2f2}
.ship .bar i{background:var(--acc)}
.toast{background:var(--acc);color:var(--ak)}
.ft-card{background:#121212;box-shadow:inset 0 0 0 1px #222}
.giant{color:#1a1a1a}
.ann{background:var(--acc);color:var(--ak)}
.ann *{color:var(--ak)}
/* section heads: centered + accent underline */
.sec .shead.ctr{align-items:center;text-align:center;flex-direction:column}
.shead.ctr h2{position:relative;padding-bottom:12px}
.shead.ctr h2::after{content:"";position:absolute;bottom:0;left:50%;width:64px;height:4px;border-radius:2px;background:var(--acc);transform:translateX(-50%)}
.shead.ctr .sub{color:var(--mu);margin-top:10px;font-size:16px}
/* product cards */
.card{background:var(--card);border-radius:20px;padding:8px;box-shadow:inset 0 0 0 1px #242424;transition:transform .35s var(--ease),box-shadow .35s}
.card:hover{transform:translateY(-4px);box-shadow:inset 0 0 0 1px #3a3a3a}
.card .im{border-radius:14px;background:#efefef}
.card .im img{transition:transform .6s var(--ease)}.card:hover .im img{transform:scale(1.05)}
.card .bd{position:absolute;top:10px;inset-inline-start:10px;display:flex;gap:6px;z-index:2}
.card .bd i{font-style:normal;background:var(--acc);color:var(--ak);border-radius:999px;padding:4px 11px;font-size:12.5px;font-weight:700}
.card .bd i.k{background:#0a0a0a;color:#fff}
.card .meta{flex-direction:column;align-items:flex-start;gap:4px;margin:0;padding:12px 8px 8px}
.card .meta b{font-weight:700;font-size:15.5px;line-height:1.3;color:#fff;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.6em}
.card .meta span{color:var(--acc);font-weight:800;font-size:19px}
.card .meta small{color:var(--mu);font-weight:500;font-size:12px;margin-inline-end:4px}
.more-card{background:var(--acc)}.more-card .im{background:var(--acc);color:var(--ak)}
/* fan category tiles */
.fgrid{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-flow:dense;gap:clamp(10px,1.2vw,16px)}
.ft2{position:relative;aspect-ratio:1/1;border-radius:20px;overflow:hidden;isolation:isolate;background:radial-gradient(120% 90% at 50% 100%,hsla(var(--h),85%,48%,.55),transparent 62%),radial-gradient(70% 50% at 50% 0%,#262626,transparent 70%),#111;box-shadow:inset 0 0 0 1px #262626;display:block;transition:transform .4s var(--ease)}
.ft2.wd{grid-column:span 2;aspect-ratio:auto}
.ft2:hover{transform:translateY(-4px)}
.ft2 b{position:absolute;top:clamp(12px,1.6vw,20px);inset-inline:14px;text-align:center;font:700 clamp(34px,3.8vw,58px)/.9 var(--k);color:#fff;text-shadow:0 4px 24px rgba(0,0,0,.6);z-index:3}
.ft2.wd b{font-size:clamp(42px,5vw,76px)}
.ft2 small{position:absolute;bottom:10px;inset-inline-start:10px;z-index:4;background:var(--acc);color:var(--ak);font-weight:700;font-size:12px;border-radius:999px;padding:3px 10px}
.fan{position:absolute;inset:0}
.fan img{position:absolute;bottom:-6%;left:50%;width:44%;aspect-ratio:1/1;object-fit:cover;border-radius:12px;background:#eee;box-shadow:0 18px 30px -8px rgba(0,0,0,.7);transition:transform .5s var(--ease)}
.fan img:nth-child(1){z-index:3;transform:translateX(-50%) translateY(-6%)}
.fan img:nth-child(2){z-index:2;transform:translateX(-102%) rotate(-12deg) scale(.88)}
.fan img:nth-child(3){z-index:2;transform:translateX(2%) rotate(12deg) scale(.88)}
.fan img:nth-child(n+4){display:none}
.ft2:hover .fan img:nth-child(2){transform:translateX(-112%) rotate(-16deg) scale(.9)}
.ft2:hover .fan img:nth-child(3){transform:translateX(12%) rotate(16deg) scale(.9)}
.wd .fan img{width:23%}
.wd .fan img:nth-child(n+4){display:block}
.wd .fan img:nth-child(2){transform:translateX(-98%) rotate(-8deg) scale(.92)}
.wd .fan img:nth-child(3){transform:translateX(-2%) rotate(8deg) scale(.92)}
.wd .fan img:nth-child(4){z-index:1;transform:translateX(-178%) rotate(-16deg) scale(.82) translateY(4%)}
.wd .fan img:nth-child(5){z-index:1;transform:translateX(78%) rotate(16deg) scale(.82) translateY(4%)}
.ctiles .ft2{aspect-ratio:1/1}
.grid.ctiles{grid-auto-columns:clamp(200px,22vw,280px)}
@media(max-width:760px){.fgrid{grid-template-columns:1fr 1fr}.ft2.wd{aspect-ratio:2/1.05}.ft2 b{font-size:34px}.ft2.wd b{font-size:44px}.grid.ctiles{grid-auto-columns:46%}}

.pill p{color:#d8d8d4}
.fan img{width:56%;bottom:-4%}
.wd .fan img{width:28%}
.ft2 b{top:clamp(14px,2vw,26px)}
@media(max-width:760px){.rail-sec .grid{grid-auto-columns:47%}.card .meta b{font-size:14px}.card .meta span{font-size:17px}.fan img{width:60%}.wd .fan img{width:30%}}

.shead.ctr{position:relative;flex-direction:column;align-items:center;text-align:center}
.shead.ctr .rnav{position:absolute;inset-inline-end:0;bottom:0}
.shead.ctr h2{padding-bottom:14px}

.ft2.ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .7s var(--ease)}
.ft2.ph:hover img{transform:scale(1.04)}
.ft2.ph.wd img{object-position:50% 30%}
"""

ICON = {
 'close': '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 'burger': '<svg viewBox="0 0 24 24"><path d="M4 8h16M4 16h16"/></svg>',
 'arrow': '<svg viewBox="0 0 24 24"><path d="M17 17 7 7M7 16V7h9"/></svg>',
 'search': '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
}

html = f'''<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>primejersey.il — חולצות כדורגל · 3+1 מתנה · משלוח חינם</title>
<meta name="description" content="חולצות כדורגל של קבוצות ונבחרות: עונה 26/27, רטרו, מונדיאל 2026, חליפות ילדים ועוד. 3+1 מתנה ומשלוח חינם. מזמינים בוואטסאפ.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#f4f2ee">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='30' fill='%23141414'/%3E%3Ctext x='32' y='42' font-size='30' text-anchor='middle' fill='%23fff' font-family='Arial' font-weight='700'%3EP%3C/text%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://cdn.shopify.com">
<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;600;700;800&family=Karantina:wght@700&family=Inter:wght@400;500;600&family=Inter+Tight:wght@500;600;700&family=Instrument+Serif:ital@0;1&family=Rubik:wght@500;600;700&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="img/stadium.jpg">
<style>{BASE}{EXTRA}</style>
</head>
<body>
<div class="ann" id="ann" aria-label="הודעות"><div></div></div>

<header class="hdr" id="hdr"><div class="bar">
  <a class="logo" href="#top"><i></i>primejersey<small>.il</small></a>
  <nav class="nav" aria-label="ראשי"><a href="#cats">קטגוריות</a><a href="#/c/winter">חורף</a><a href="#/c/עונת-2026-2027">עונה 26/27</a><a href="#/c/מונדיאל-2026">מונדיאל 2026</a><a href="#/c/רטרו">רטרו</a><a href="#/c/נבחרות">נבחרות</a><a href="#faq">שאלות</a></nav>
  <div class="tools"><button class="btn sm bag" id="bagBtn" aria-label="סל קניות">הסל <b id="bagN">0</b></button></div>
  <button class="burger" id="burger" aria-label="תפריט">{ICON['burger']}</button>
</div></header>

<div class="menu" id="menu" aria-label="תפריט נייד">
  <div class="top"><span class="logo"><i></i>primejersey</span><button class="x" data-close aria-label="סגירה">{ICON['close']}</button></div>
  <nav id="mnav"></nav>
  <div class="foot">הזמנות בוואטסאפ · משלוח חינם · 3+1 מתנה</div>
</div>

<main id="top">
<div id="home">
<div class="hero-wrap"><section class="hero" id="hero">
  <div class="ph" id="ph"><img src="img/stadium.jpg" alt="אצטדיון כדורגל ריק תחת שמיים כחולים" width="2000" height="1333"></div>
  <h1 class="d1"><span class="ln"><span>החולצות של העונה,</span></span><span class="ln"><span><em>26/27</em> כבר כאן.</span></span></h1>
  <div class="pill"><p>מעל 400 חולצות של קבוצות ונבחרות. 3+1 מתנה, משלוח חינם, ומזמינים בוואטסאפ בדקה.</p><a class="btn" href="#/c/עונת-2026-2027">לעונה החדשה {ICON['arrow']}</a></div>
  <div class="hmeta"><span>3+1 מתנה</span><span>משלוח חינם לכל הארץ</span></div>
</section></div>

<section class="sec intro"><div class="w row">
  <span class="tag" data-rv>primejersey.il</span>
  <p data-rv>כל הקבוצות, כל העונות, <em>one place.</em> <span class="mu">מהחולצה החדשה של העונה ועד הרטרו שגדלתם עליו, עם שם ומספר לבחירה.</span></p>
</div></section>

<div id="rails"></div>

<section class="sec tt" id="cats"><div class="w">
  <div class="shead ctr"><h2 class="d2">מה לובשים <em>היום?</em></h2><p class="sub">בחרו קטגוריה, כל החולצות מחכות בפנים</p></div>
  <div class="fgrid" id="catGrid"></div>
</div></section>

<section class="sec tt" id="ring" style="padding-top:0"><div class="w">
  <div class="ring" id="ringBox">
    <canvas id="gl" aria-hidden="true"></canvas>
    <div class="cap"><span class="tag">הנמכרים ביותר</span><h2 class="d2" data-split>כל הקבוצות, <em>360°.</em></h2></div>
    <div class="fb" aria-hidden="true" id="ringFb"></div>
    <span class="hint">גררו כדי לסובב · לחצו על חולצה</span>
  </div>
</div></section>

<section class="sec tt" id="shop" style="padding-bottom:0"><div class="w">
  <div class="shead"><div><span class="tag">החנות</span><h2 class="d2" data-split>מה אתם <em>looking for?</em></h2></div></div>
  <label class="search">{ICON['search']}<input id="q" type="search" placeholder="חיפוש קבוצה, נבחרת או שחקן…" aria-label="חיפוש"></label>
  <nav class="chips" id="chips" aria-label="קטגוריות"></nav>
  <div id="res" hidden style="margin-top:28px"><div class="shead" style="margin-bottom:18px"><h2 class="d3" id="resT"></h2><button class="btn lt sm" id="resX" type="button">ניקוי חיפוש</button></div><div class="results" id="resG"></div></div>
</div></section>

<section class="sec" id="happy" style="padding-top:clamp(40px,5vw,70px)"><div class="w">
  <div class="shead"><div><span class="tag">לקוחות מרוצים</span><h2 class="d2" data-split>ככה זה נראה <em>in real life.</em></h2></div><span class="tag" style="margin:0">תמונות שלקוחות שלחו לנו</span></div>
  <div class="grid ugc2" id="ugc"></div>
</div></section>

</div>
<div id="catPage" hidden></div>

<section class="sec tt" style="padding-top:0"><div class="w"><ul class="perks">
  <li data-rv><svg viewBox="0 0 32 32"><path d="M5 10h22v6H5zM7 16v11h18V16M16 10v17"/></svg><b>3+1 מתנה</b><span>בארבעה פריטים מהמבצע, הזול מביניהם עלינו</span></li>
  <li data-rv><svg viewBox="0 0 32 32"><path d="M3 9h17v13H3zM20 13h5l4 4v5h-9"/><circle cx="9" cy="24" r="2.5"/><circle cx="24" cy="24" r="2.5"/></svg><b>משלוח חינם</b><span>לנקודת חלוקה של EPOST</span></li>
  <li data-rv><svg viewBox="0 0 32 32"><path d="M10 4h12l5 5-4 4-2-2v17H11V11l-2 2-4-4z"/></svg><b>שם ומספר</b><span>מה שתרצו על הגב</span></li>
  <li data-rv><svg viewBox="0 0 32 32"><path d="M16 4a12 12 0 0 0-10.4 18L4 28l6.2-1.6A12 12 0 1 0 16 4z"/></svg><b>הזמנה בוואטסאפ</b><span>תשלום בביט, פייבוקס או העברה</span></li>
</ul></div></section>

<section class="sec" style="padding-top:clamp(30px,4vw,60px)" id="faq"><div class="w fwrap">
  <div><span class="tag">שאלות נפוצות</span><h2 class="d2" data-split style="margin-top:16px">לפני <em>שמזמינים.</em></h2></div>
  <div class="faq">
    <details><summary>איך מזמינים?</summary><p>מוסיפים חולצות לסל, ממלאים פרטים למשלוח ולוחצים "שליחת ההזמנה בוואטסאפ". נפתח וואטסאפ עם כל פרטי ההזמנה, שולחים, ואנחנו חוזרים אליכם עם פרטי התשלום.</p></details>
    <details><summary>איך עובד 3+1 מתנה?</summary><p>כשיש בסל ארבעה פריטים או יותר מהקולקציות שבמבצע, הפריט הזול ביותר מביניהם במתנה. ההנחה מחושבת בסל אוטומטית.</p></details>
    <details><summary>מה זמני המשלוח?</summary><p>אנו שולחים הזמנות בין 7–15 ימי עסקים. יכולים להיות עיכובים בעקבות המצב הביטחוני.</p></details>
    <details><summary>מה מדיניות ההחזרות?</summary><p>ניתן להחזיר מוצרים תוך 30 יום מיום הקנייה, בתנאי שיש פגם או טעות במוצר.</p></details>
    <details><summary>איך עוקבים אחרי ההזמנה?</summary><p>כל שאלה על המשלוח: בטיקטוק, באינסטגרם או במספרי הטלפון שלמטה.</p></details>
  </div>
</div></section>

<section class="sec tt" style="padding-top:0"><div class="w"><div class="contact" id="contact"></div></div></section>
</main>

<footer><div class="ft-card">
  <div class="ft">
    <div><span class="logo"><i></i>primejersey</span><p style="max-width:36ch;margin-top:16px">חולצות כדורגל של קבוצות ונבחרות, עם שם ומספר לבחירה. 3+1 מתנה ומשלוח חינם.</p></div>
    <div><h4>קולקציות</h4><ul id="fcol1"></ul></div>
    <div><h4>ליגות</h4><ul id="fcol2"></ul></div>
    <div><h4>עזרה</h4><ul><li><a href="#faq">שאלות נפוצות</a></li><li><a href="#faq">משלוחים</a></li><li><a href="#faq">החזרות</a></li><li><a id="fwa" href="#" target="_blank" rel="noopener">וואטסאפ</a></li></ul></div>
  </div>
  <div class="fine"><span>© primejersey.il</span><span>תמונת פתיחה להמחשה (Pexels)</span></div>
  <div class="giant" aria-hidden="true">prime<em>jersey</em></div>
</div></footer>

<div class="scrim" id="scrim"></div>
<aside class="drawer" id="drawer" aria-label="סל קניות" aria-hidden="true">
  <div class="dh"><b style="font-weight:600">הסל שלך</b><button class="x" data-close aria-label="סגירה">{ICON['close']}</button></div>
  <div class="ship" id="ship"></div>
  <div class="items" id="items"></div>
  <div class="df" id="df"></div>
</aside>

<div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-label="מוצר"><div class="box" id="sbox"></div></div>
<div class="lb" id="lb"><img alt=""></div>
<div class="toast" id="toast" role="status"></div>

<script src="../../assets/config.js"></script>
<script>{open(os.path.join(HERE, 'app.js'), encoding='utf-8').read()}</script>
<script type="module" src="ring3d.js"></script>
</body>
</html>
'''
# the giant footer word is long in latin; keep it inside the card
html = html.replace('.giant{font:600 clamp(110px,22vw,340px)', '.giant{font:600 clamp(60px,15vw,240px)')
open(os.path.join(HERE, 'index.html'), 'w', encoding='utf-8').write(html)
print('built', len(html))
