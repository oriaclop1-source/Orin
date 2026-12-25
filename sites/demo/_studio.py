# Hand-tuned outreach demos for lead batch 19 Dec 2026 (design-refs style:
# floating pill header, rounded hero card + white pill bar, dark mono fact
# bar with coloured checks, cream dot grid, GoalFit bento, serif-italic accent).
# Facts come only from each business's own site / d.co.il listing.
import os, shutil, json, html

HERE = os.path.dirname(os.path.abspath(__file__))
PX = '/tmp/claude-0/s/350300519716/scratchpad/px'

CSS = r"""
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font-family:var(--sans);background:#f3ece0;color:#1d1a17;line-height:1.6;font-size:17px;
background-image:radial-gradient(rgba(29,26,23,.13) 1px,transparent 1.2px),radial-gradient(1200px 600px at 80% -10%,rgba(255,196,140,.28),transparent 60%);
background-size:24px 24px,100% 100%;overflow-x:hidden}
img{display:block;max-width:100%}
a{color:inherit}
.demo{background:#1d1a17;color:#f3ece0;font:500 12px/1.4 var(--mono);text-align:center;padding:9px 14px;letter-spacing:.04em}
.wrap{max-width:1240px;margin:0 auto;padding:0 22px}
.mono{font-family:var(--mono);font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#6b6359}
em.acc{font-family:'Instrument Serif',serif;font-style:italic;font-weight:400;letter-spacing:0;color:var(--acc)}
/* header */
.hdr{position:sticky;top:12px;z-index:50;margin:14px auto 0;max-width:1240px;padding:0 22px}
.pill{display:flex;align-items:center;gap:20px;background:#fff;border-radius:999px;padding:9px 9px 9px 22px;box-shadow:0 6px 30px rgba(29,26,23,.08);transition:box-shadow .3s}
[dir=rtl] .pill{padding:9px 22px 9px 9px}
.pill.sc{box-shadow:0 10px 40px rgba(29,26,23,.16)}
.logo{font-weight:800;font-size:19px;letter-spacing:-.02em;white-space:nowrap;text-decoration:none}
.logo small{display:block;font:500 10px/1 var(--mono);letter-spacing:.14em;color:#6b6359;margin-top:3px;text-transform:uppercase}
.nav{display:flex;gap:22px;margin-inline-start:auto;font-size:15px}
.nav a{text-decoration:none;color:#4a443d}.nav a:hover{color:#1d1a17}
.btn{display:inline-flex;align-items:center;gap:10px;min-height:52px;padding:0 24px;border-radius:999px;background:#1d1a17;color:#fff;text-decoration:none;font-weight:700;font-size:16px;border:0;cursor:pointer;font-family:inherit;transition:transform .2s,background .2s}
.btn:hover{transform:translateY(-2px)}
.btn .ar{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--acc);color:#fff;font-size:15px}
.btn.lt{background:#fff;color:#1d1a17;box-shadow:inset 0 0 0 1px #d9cfbf}
.pill .btn{min-height:46px;white-space:nowrap}
/* hero */
.hero{margin:18px auto 0;max-width:1240px;padding:0 22px}
.hcard{position:relative;border-radius:34px;overflow:hidden;min-height:min(84vh,760px);display:flex;flex-direction:column;justify-content:space-between;color:#fff;padding:46px}
.hcard>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scale(1.07);transition:transform 1.6s cubic-bezier(.2,.7,.2,1)}
.ld .hcard>img{transform:scale(1)}
.hcard:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.62),rgba(0,0,0,.05) 46%,rgba(0,0,0,.35))}
.hcard>*{position:relative;z-index:2}
.hcard .mono{color:rgba(255,255,255,.85)}
.h1{font-weight:800;font-size:clamp(40px,6.4vw,86px);line-height:1.02;letter-spacing:-.035em;max-width:13ch;margin-top:14px}
.h1 em.acc{color:#fff}.h1{text-shadow:0 2px 28px rgba(0,0,0,.45)}
.hbar{display:flex;align-items:center;gap:18px;background:#fff;color:#1d1a17;border-radius:999px;padding:10px 10px 10px 26px;max-width:640px;align-self:flex-start}
[dir=rtl] .hbar{padding:10px 26px 10px 10px}
.hbar p{font-size:16px;line-height:1.35;flex:1}
.rv{opacity:0;transform:translateY(26px);transition:opacity .9s cubic-bezier(.2,.7,.2,1),transform .9s cubic-bezier(.2,.7,.2,1)}
.rv.in{opacity:1;transform:none}
/* fact bar */
.facts{display:flex;justify-content:center;margin:26px auto 0;padding:0 22px}
.fbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 22px;background:#1d1a17;color:#f3ece0;border-radius:999px;padding:14px 26px;font:500 13px/1.3 var(--mono);letter-spacing:.02em}
.fbar .pl{color:#7be08a;font-size:18px;font-weight:700}
.fbar span{display:inline-flex;align-items:center;gap:9px}
.ck{display:inline-grid;place-items:center;width:18px;height:18px;border-radius:5px;color:#fff;font-size:11px}
.c1{background:#8b7cf6}.c2{background:#f0506e}.c3{background:#3b6cf6}
/* sections */
.sec{padding-top:110px}
.sh{display:flex;justify-content:space-between;align-items:end;gap:20px;margin-bottom:30px;flex-wrap:wrap}
.h2{font-weight:800;font-size:clamp(32px,4.2vw,56px);line-height:1.05;letter-spacing:-.03em;margin-top:10px;max-width:18ch}
.lead{color:#4a443d;max-width:56ch}
/* bento */
.bento{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:250px;gap:14px}
.tile{position:relative;border-radius:26px;overflow:hidden;background:#d9cfbf;cursor:pointer;color:#fff;border:0;text-align:inherit;font:inherit}
.tile img{width:100%;height:100%;object-fit:cover;transition:transform .8s cubic-bezier(.2,.7,.2,1)}
.tile:hover img{transform:scale(1.05)}
.tile:after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.62),transparent 55%)}
.tile .tt{position:absolute;inset:auto 20px 18px 20px;z-index:2}
.tile b{display:block;font-size:clamp(20px,2vw,28px);font-weight:800;letter-spacing:-.02em;line-height:1.1}
.tile small{font:500 11px/1.3 var(--mono);letter-spacing:.12em;text-transform:uppercase;opacity:.85}
.tile .go{position:absolute;top:16px;inset-inline-end:16px;z-index:2;width:38px;height:38px;border-radius:50%;background:#fff;color:#1d1a17;display:grid;place-items:center;font-size:16px}
.w2{grid-column:span 2}.t2{grid-row:span 2}
.tile.off{opacity:.25;filter:grayscale(1)}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{border:1px solid #d9cfbf;background:#fff;border-radius:999px;padding:10px 18px;font:inherit;font-size:15px;cursor:pointer;color:#1d1a17;min-height:44px}
.chip.on{background:#1d1a17;color:#fff;border-color:#1d1a17}
.note{font:500 11px/1.4 var(--mono);color:#6b6359;margin-top:12px;letter-spacing:.06em}
/* split */
.split{display:grid;grid-template-columns:1.05fr 1fr;gap:56px;align-items:center}
.split .ph{border-radius:30px;overflow:hidden;aspect-ratio:4/5}
.split .ph img{width:100%;height:100%;object-fit:cover}
.big{font-weight:800;font-size:clamp(70px,9vw,130px);letter-spacing:-.05em;line-height:.9;color:var(--acc)}
.split p+p{margin-top:14px}
.split .lead{margin-top:18px}
.nums{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:30px}
.nums div{background:#fff;border-radius:20px;padding:18px}
.nums b{display:block;font-size:26px;font-weight:800;letter-spacing:-.02em}
.nums small{color:#6b6359;font-size:14px}
/* compare */
.cmp{position:relative;border-radius:30px;overflow:hidden;aspect-ratio:16/8;user-select:none;touch-action:pan-y;background:#ccc}
.cmp img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cmp .top{clip-path:inset(0 0 0 var(--x,50%))}
.cmp .hd{position:absolute;top:0;bottom:0;left:var(--x,50%);width:2px;background:#fff;z-index:3}
.cmp .hd:after{content:"⟷";position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:52px;height:52px;border-radius:50%;background:#fff;color:#1d1a17;display:grid;place-items:center;font-size:20px;box-shadow:0 6px 20px rgba(0,0,0,.25)}
.cmp .lb{position:absolute;top:18px;z-index:3;background:#1d1a17;color:#fff;border-radius:999px;padding:7px 14px;font:500 11px var(--mono);letter-spacing:.12em}
.cmp .l1{left:18px}.cmp .l2{right:18px}
/* tabs */
.tabs{display:grid;grid-template-columns:300px 1fr;gap:26px;background:#fff;border-radius:30px;padding:18px}
.tabl{display:flex;flex-direction:column;gap:6px}
.tab{border:0;background:transparent;text-align:inherit;padding:16px 18px;border-radius:18px;font:inherit;font-size:18px;font-weight:700;cursor:pointer;display:flex;justify-content:space-between;gap:14px;color:#4a443d}
.tab.on{background:#1d1a17;color:#fff}
.tabp[hidden]{display:none!important}
.tabp{display:grid;grid-template-columns:1fr 1fr;gap:22px;align-items:center}
.tabp img{border-radius:22px;aspect-ratio:4/3;object-fit:cover;width:100%}
.tabp h3{font-size:30px;letter-spacing:-.02em;line-height:1.1;margin:8px 0 12px}
.tabp ul{list-style:none;margin-top:14px}
.tabp li{padding:9px 0;border-top:1px solid #eee3d3;font-size:16px}
/* builder */
.bld{background:#1d1a17;color:#f3ece0;border-radius:34px;padding:44px;display:grid;grid-template-columns:1fr 1fr;gap:40px}
.bld .mono{color:#a99f92}
.bld .h2{color:#fff}
.bld .chip{background:transparent;color:#f3ece0;border-color:#4a443d}
.bld .chip.on{background:var(--acc);border-color:var(--acc);color:#fff}
.bld .grp{margin-bottom:22px}
.bld .grp>div:first-child{margin-bottom:10px}
.msg{background:#2a2621;border-radius:22px;padding:22px;font-size:16px;min-height:120px;margin:18px 0;white-space:pre-line}
/* steps */
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.step{background:#fff;border-radius:26px;padding:28px;min-height:220px;display:flex;flex-direction:column}
.step .n{font:500 12px var(--mono);color:var(--acc);letter-spacing:.14em}
.step b{font-size:24px;letter-spacing:-.02em;margin:auto 0 8px;line-height:1.15}
.step p{color:#4a443d;font-size:16px}
/* quote */
.quote{background:#fff;border-radius:34px;padding:52px;display:grid;grid-template-columns:auto 1fr;gap:34px;align-items:start}
.quote .qm{font-family:'Instrument Serif',serif;font-size:140px;line-height:.7;color:var(--acc)}
.quote blockquote{font-size:clamp(21px,2.2vw,28px);line-height:1.4;letter-spacing:-.01em;font-weight:500}
.quote cite{display:block;margin-top:18px;font-style:normal}
/* cta */
.cta{background:var(--acc);color:#fff;border-radius:34px;padding:60px 46px;display:flex;justify-content:space-between;align-items:end;gap:30px;flex-wrap:wrap}
.cta .h2{color:#fff;max-width:16ch}
.cta .mono{color:rgba(255,255,255,.8)}
.cta .tel{font-weight:800;font-size:clamp(34px,5vw,64px);letter-spacing:-.03em;text-decoration:none;direction:ltr;display:block}
.cta .btn{background:#fff;color:#1d1a17}
/* footer */
footer{margin-top:110px;background:#1d1a17;color:#c9bfb1;padding:60px 0 26px;overflow:hidden}
.fg{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:30px}
footer b{color:#fff;display:block;margin-bottom:10px}
footer p,footer a{font-size:15px;line-height:1.9;text-decoration:none}
.giant{font-weight:800;font-size:clamp(70px,15vw,230px);letter-spacing:-.05em;color:#2b2722;line-height:.85;margin-top:50px;white-space:nowrap}
.cred{border-top:1px solid #2f2a25;margin-top:20px;padding-top:18px;font:500 12px/1.6 var(--mono);color:#8a8074}
/* mobile bar */
.mbar{display:none}
@media(max-width:900px){
 .nav{display:none}
 .pill .btn{padding:0 16px;font-size:14px}.pill .btn .ar{display:none}.logo{font-size:17px;min-width:0}.pill{gap:10px}.logo small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .hcard{padding:26px 22px;min-height:78vh;border-radius:26px}
 .hbar{border-radius:26px;flex-direction:column;align-items:stretch;padding:16px!important}
 .hbar .btn{justify-content:center}
 .fbar{border-radius:24px;justify-content:flex-start}
 .bento{grid-template-columns:1fr 1fr;grid-auto-rows:190px}
 .w2{grid-column:span 2}.t2{grid-row:span 1}
 .split,.tabs,.tabp,.bld,.fg{grid-template-columns:1fr}
 .split{gap:28px}
 .steps{grid-template-columns:1fr}
 .step{min-height:0}.step b{margin-top:22px}
 .quote{grid-template-columns:1fr;padding:30px;gap:6px}.quote .qm{font-size:90px}
 .bld,.cta{padding:30px 22px}
 .cmp{aspect-ratio:4/5}
 .tabl{flex-direction:row;overflow-x:auto}.tab{white-space:nowrap}
 .nums{grid-template-columns:1fr 1fr 1fr}.nums b{font-size:20px}
 .sec{padding-top:80px}
 .mbar{display:flex;gap:8px;position:fixed;bottom:12px;left:12px;right:12px;z-index:60;background:#fff;border-radius:999px;padding:7px;box-shadow:0 10px 40px rgba(0,0,0,.2)}
 .mbar a{flex:1;justify-content:center;min-height:48px}
 footer{padding-bottom:90px}
}
@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto}.rv{opacity:1;transform:none}}
"""

JS = r"""
(function(){
var d=document;d.documentElement.classList.add('js');
requestAnimationFrame(function(){d.body.classList.add('ld')});
var h=d.querySelector('.pill');addEventListener('scroll',function(){h.classList.toggle('sc',scrollY>30)},{passive:true});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var i=[].indexOf.call(e.target.parentNode.children,e.target);e.target.style.transitionDelay=Math.min(i,6)*90+'ms';e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
d.querySelectorAll('.rv').forEach(function(el){io.observe(el)});
// filter
d.querySelectorAll('[data-filter]').forEach(function(bar){bar.addEventListener('click',function(ev){var b=ev.target.closest('.chip');if(!b)return;bar.querySelectorAll('.chip').forEach(function(c){c.classList.toggle('on',c===b)});var f=b.dataset.f;d.querySelectorAll(bar.dataset.filter+' .tile').forEach(function(t){t.classList.toggle('off',f!=='all'&&(t.dataset.tags||'').indexOf(f)<0)})})});
// compare
d.querySelectorAll('.cmp').forEach(function(c){function mv(x){var r=c.getBoundingClientRect();var p=Math.max(4,Math.min(96,(x-r.left)/r.width*100));c.style.setProperty('--x',p+'%')}var dn=false;c.addEventListener('pointerdown',function(e){dn=true;mv(e.clientX)});addEventListener('pointerup',function(){dn=false});c.addEventListener('pointermove',function(e){if(dn||e.pointerType==='mouse')mv(e.clientX)})});
// tabs
d.querySelectorAll('.tabs').forEach(function(tb){var ts=tb.querySelectorAll('.tab'),ps=tb.querySelectorAll('.tabp');ts.forEach(function(t,i){t.addEventListener('click',function(){ts.forEach(function(x,j){x.classList.toggle('on',i===j);ps[j].hidden=i!==j})})})});
// builder
var B=d.querySelector('.bld');if(B){var out=B.querySelector('.msg'),go=B.querySelector('.send');function upd(){var v={};B.querySelectorAll('.grp').forEach(function(g){var on=[].map.call(g.querySelectorAll('.chip.on'),function(c){return c.textContent});v[g.dataset.k]=on.join(', ')});var t=B.dataset.tpl.replace(/\{(\w+)\}/g,function(_,k){return v[k]||'…'});out.textContent=t;go.href=B.dataset.link+encodeURIComponent(t)}
B.querySelectorAll('.grp').forEach(function(g){g.addEventListener('click',function(e){var c=e.target.closest('.chip');if(!c)return;if(g.dataset.multi){c.classList.toggle('on')}else{g.querySelectorAll('.chip').forEach(function(x){x.classList.toggle('on',x===c)})}upd()})});upd()}
})();
"""

def page(c):
    e = html.escape
    lang, dr = c['lang'], c['dir']
    fonts = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
             '<link href="https://fonts.googleapis.com/css2?family=' + c['font_q'] + '&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">')
    out = [f'<!DOCTYPE html><html lang="{lang}" dir="{dr}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
           f'<meta name="robots" content="noindex,nofollow"><title>{e(c["title"])}</title><meta name="description" content="{e(c["desc"])}">{fonts}'
           f'<style>:root{{--sans:{c["sans"]};--mono:"JetBrains Mono",monospace;--acc:{c["acc"]}}}{CSS}{c.get("css", "")}</style></head><body>']
    out.append(f'<div class="demo">{c["banner"]}</div>')
    nav = ''.join(f'<a href="#{k}">{v}</a>' for k, v in c['nav'])
    out.append(f'<header class="hdr"><div class="pill"><a class="logo" href="#top">{c["logo"]}<small>{c["logo_sub"]}</small></a><nav class="nav">{nav}</nav>'
               f'<a class="btn" href="{c["cta_href"]}">{c["cta"]} <span class="ar">↗</span></a></div></header>')
    out.append(f'<section class="hero" id="top"><div class="hcard"><img src="img/{c["hero"]}.jpg" alt="{e(c["hero_alt"])}" fetchpriority="high">'
               f'<div><div class="mono rv">{c["eyebrow"]}</div><h1 class="h1 rv">{c["h1"]}</h1></div>'
               f'<div class="hbar rv"><p>{c["hbar"]}</p><a class="btn" href="{c["cta_href"]}">{c["hbar_btn"]} <span class="ar">↗</span></a></div></div></section>')
    cls = ['c1', 'c2', 'c3']
    fx = ''.join(f'<span>{t} <i class="ck {cls[i%3]}">✓</i></span>' for i, t in enumerate(c['facts']))
    out.append(f'<div class="facts"><div class="fbar rv"><span class="pl">+</span>{fx}</div></div>')
    out.extend(c['body'])
    out.append(f'<footer><div class="wrap"><div class="fg"><div><b>{c["logo"]}</b><p>{c["foot_about"]}</p></div>'
               f'<div><b>{c["foot_h2"]}</b>{c["foot_contact"]}</div><div><b>{c["foot_h3"]}</b>{c["foot_more"]}</div></div>'
               f'<div class="giant">{c["giant"]}</div><div class="cred">{c["credit"]}</div></div></footer>')
    out.append(f'<div class="mbar">{c["mbar"]}</div><script>{JS}</script></body></html>')
    return ''.join(out)


def tile(img, b, s, cls='', tags='', alt=''):
    return (f'<button class="tile rv {cls}" data-tags="{tags}" type="button"><img src="img/{img}.jpg" alt="{html.escape(alt or b)}" loading="lazy">'
            f'<span class="go">↗</span><span class="tt"><small>{s}</small><b>{b}</b></span></button>')

# ---------------------------------------------------------------- PL ARCH
WA_PL = 'https://wa.me/972544305572?text='
pl = dict(
 slug='pl-arch', lang='he', dir='rtl', font_q='Heebo:wght@400;500;700;800', sans='"Heebo",system-ui,sans-serif', acc='#b4532a',
 title='פרגר לוי אדריכלים — אדריכלות ועיצוב פנים · כפר סבא', desc='משרד אדריכלות ועיצוב פנים בכפר סבא: בנייה רוויה, תמ"א 38, בנייה פרטית ועיצוב פנים. Total Design מבחוץ ומבפנים.',
 banner='הצעה לעיצוב מחדש · זה עדיין לא האתר הרשמי',
 logo='פרגר לוי', logo_sub='Architects · Interiors', nav=[('projects', 'פרויקטים'), ('total', 'Total Design'), ('office', 'המשרד'), ('start', 'פגישה ראשונה')],
 cta='לתאם פגישה', cta_href='#start', hero='13203179', hero_alt='בית מודרני עם בריכה (תמונה להמחשה)',
 eyebrow='+ אדריכלות ועיצוב פנים · כפר סבא', h1='מבחוץ ומבפנים. <em class="acc">ביחד.</em>',
 hbar='תכנון אדריכלי ועיצוב פנים תחת קורת גג אחת. מיזמים, תמ"א 38 ובתים פרטיים.', hbar_btn='לפרויקטים',
 facts=['15+ שנות ניסיון', 'בצלאל B.Arch', 'תמ"א 38 ובנייה רוויה', 'Total Design'],
 giant='PREGER LEVY', foot_h2='צור קשר', foot_h3='תחומים',
 foot_about='משרד פרגר לוי אדריכלים: האדריכל יוסי לוי ומעצבת הפנים שירה פרגר. ירושלים 46, כפר סבא.',
 foot_contact='<p><a href="tel:0544305572">054-4305572</a><br><a href="tel:098866097">09-8866097</a><br><a href="mailto:yosi.pl.arch@gmail.com">yosi.pl.arch@gmail.com</a></p>',
 foot_more='<p>בנייה רוויה · תמ"א 38<br>בנייה למסחר · בתים פרטיים<br>עיצוב פנים לדירות ומשרדים</p>',
 credit='הצעת עיצוב מאת אורי · סטודיו לאתרים · תמונות להמחשה (Pexels) — באתר האמיתי ייכנסו ההדמיות והצילומים שלכם',
 mbar=f'<a class="btn lt" href="tel:0544305572">להתקשר</a><a class="btn" href="{WA_PL}%D7%A9%D7%9C%D7%95%D7%9D%2C%20%D7%94%D7%92%D7%A2%D7%AA%D7%99%20%D7%9E%D7%94%D7%90%D7%AA%D7%A8">וואטסאפ</a>',
)
pl['body'] = [
 '<section class="sec wrap" id="projects"><div class="sh"><div><div class="mono">+ פרויקטים נבחרים</div><h2 class="h2">מה בונים <em class="acc">היום?</em></h2></div>'
 '<div class="chips" data-filter="#pg"><button class="chip on" data-f="all">הכול</button><button class="chip" data-f="res">מגורים ויזמות</button><button class="chip" data-f="tama">תמ"א 38</button><button class="chip" data-f="priv">בתים פרטיים</button><button class="chip" data-f="int">עיצוב פנים</button></div></div>'
 '<div class="bento" id="pg">'
 + tile('15422346', 'קלאוזנר 14, רעננה', 'מגורים · רעננה', 'w2 t2', 'res tama')
 + tile('16573669', 'בית באודים', 'בית פרטי · אודים', 'w2', 'priv')
 + tile('1662159', 'עיר היין, אשקלון', '120 יח"ד', '', 'res')
 + tile('17174766', 'טרומפלדור 7–9', 'כפר סבא', '', 'res tama')
 + tile('11871257', 'בית פרטי בישוב במרכז', 'בית פרטי', 'w2', 'priv')
 + tile('12715508', 'דופלקס בהרצליה', 'עיצוב פנים · הרצליה', '', 'int priv')
 + tile('12277631', 'טריפלקס בשרון', 'עיצוב פנים · השרון', '', 'int')
 + '</div><p class="note">שמות הפרויקטים מהאתר שלכם · התמונות להמחשה</p></section>',
 '<section class="sec wrap" id="total"><div class="sh"><div><div class="mono">+ Total Design</div><h2 class="h2">מעטפת ופנים. <em class="acc">תכנון אחד.</em></h2></div>'
 '<p class="lead">בכל פרויקט התכנון האדריכלי ועיצוב הפנים משלימים זה את זה. גוררים את הקו ורואים את אותו בית, מבחוץ ומבפנים.</p></div>'
 '<div class="cmp rv"><img src="img/12715508.jpg" alt="פנים הבית (להמחשה)"><img class="top" src="img/13203179.jpg" alt="חזית הבית (להמחשה)"><span class="hd"></span><span class="lb l1">מבפנים</span><span class="lb l2">מבחוץ</span></div></section>',
 '<section class="sec wrap" id="office"><div class="split"><div class="ph rv"><img src="img/16738231.jpg" alt="חזית מבנה (להמחשה)" loading="lazy"></div><div class="rv">'
 '<div class="mono">+ המשרד</div><div class="big" style="margin-top:14px">15+</div><h2 class="h2">שנים של תכנון, <em class="acc">מהיזם ועד הדייר.</em></h2>'
 '<p class="lead">המשרד נוסד על ידי האדריכל יוסי לוי (בצלאל, B.Arch 1999) ומעצבת הפנים שירה פרגר (B.Sc.Te, 1997). עובדים מול חברות בנייה ויזום מהמובילות בארץ, וגם עם לקוחות פרטיים שבונים בית, דירה או משרד.</p>'
 '<p class="lead">קשר ישיר עם הלקוח ועם הרשויות, וליווי צמוד מהחזון ועד המפתח.</p>'
 '<div class="nums"><div><b>1999</b><small>B.Arch בצלאל</small></div><div><b>120</b><small>יח"ד בעיר היין</small></div><div><b>2</b><small>תחומים, משרד אחד</small></div></div></div></div></section>',
 '<section class="sec wrap"><div class="sh"><div><div class="mono">+ איך עובדים</div><h2 class="h2">שלושה שלבים <em class="acc">לחזון משותף.</em></h2></div></div><div class="steps">'
 '<div class="step rv"><span class="n">01 / פגישה</span><b>מכירים את המגרש ואת החלום</b><p>פגישה ראשונה, בדיקת זכויות וכיוון ראשוני.</p></div>'
 '<div class="step rv"><span class="n">02 / תכנון</span><b>אדריכלות ופנים יחד</b><p>תוכניות, הדמיות ובחירת חומרים, בשיטת Total Design.</p></div>'
 '<div class="step rv"><span class="n">03 / ליווי</span><b>מהרשויות ועד המפתח</b><p>היתרים, פיקוח עליון וליווי צמוד בביצוע.</p></div></div></section>',
 f'<section class="sec wrap" id="start"><div class="bld rv" data-link="{WA_PL}" data-tpl="שלום, אני מתעניין/ת בפרויקט: {{t}}.\nשלב: {{s}}.\nאזור: {{a}}.\nאשמח לתאם פגישה.">'
 '<div><div class="mono">+ פגישה ראשונה</div><h2 class="h2">ספרו לנו <em class="acc">על הפרויקט.</em></h2><p style="margin-top:14px;color:#c9bfb1">שלוש בחירות, ויוסי ושירה מקבלים הודעה מסודרת בוואטסאפ.</p></div><div>'
 '<div class="grp" data-k="t"><div class="mono">סוג הפרויקט</div><div class="chips"><button class="chip on">בית פרטי</button><button class="chip">תמ"א 38</button><button class="chip">בניין מגורים / יזמות</button><button class="chip">עיצוב פנים לדירה</button><button class="chip">משרד / מסחר</button></div></div>'
 '<div class="grp" data-k="s"><div class="mono">איפה אתם עומדים</div><div class="chips"><button class="chip on">רק מתחילים</button><button class="chip">יש מגרש</button><button class="chip">יש היתר</button></div></div>'
 '<div class="grp" data-k="a"><div class="mono">אזור</div><div class="chips"><button class="chip on">כפר סבא</button><button class="chip">רעננה</button><button class="chip">הרצליה</button><button class="chip">השרון</button><button class="chip">אחר</button></div></div>'
 '<div class="msg"></div><a class="btn send" style="background:#fff;color:#1d1a17" href="#" target="_blank" rel="noopener">לשלוח בוואטסאפ <span class="ar">↗</span></a></div></div></section>',
 '<section class="sec wrap"><div class="cta rv"><div><div class="mono">+ ירושלים 46, כפר סבא</div><h2 class="h2">יש מגרש? <em class="acc" style="color:#fff">בואו נדבר.</em></h2></div>'
 '<div><a class="tel" href="tel:0544305572">054-4305572</a><a class="btn" style="margin-top:16px" href="mailto:yosi.pl.arch@gmail.com">לשלוח מייל <span class="ar">↗</span></a></div></div></section>',
]
pl['imgs'] = ['13203179', '15422346', '16573669', '1662159', '17174766', '11871257', '12715508', '12277631', '16738231']

# ---------------------------------------------------------------- MAHLER (English, like their own site)
ml = dict(
 slug='mahler', lang='en', dir='ltr', font_q='Inter+Tight:wght@400;500;700;800', sans='"Inter Tight",system-ui,sans-serif', acc='#9a6b3f',
 title='Lea Mahler — Interior Architecture · Herzliya', desc='Interior architecture for hotels, restaurants, offices and luxury homes. 30 years. Herzliya.',
 banner='Redesign proposal · not the official website yet · הצעה לעיצוב מחדש · זה עדיין לא האתר הרשמי',
 logo='Lea Mahler', logo_sub='Interior Architecture', nav=[('work', 'Work'), ('sectors', 'Sectors'), ('studio', 'Studio'), ('contact', 'Contact')],
 cta='Start a project', cta_href='#contact', hero='26886881', hero_alt='Luxury dining room (illustration)',
 eyebrow='+ Interior architecture · Herzliya · 30 years', h1='Every space tells a <em class="acc">story.</em>',
 hbar='Hotels, restaurants, offices and luxury homes, with pieces designed for each project.', hbar_btn='See the work',
 facts=['30 years', 'NYU Interior Design, 1979', 'King David · Dan Hotels', "PM's official residence"],
 giant='MAHLER', foot_h2='Contact', foot_h3='Sectors',
 foot_about='Lea Mahler Architecture and Interior Design. Dov Hoz 35, Herzliya.',
 foot_contact='<p><a href="tel:+97299566223">09-956-6223</a><br><a href="mailto:lea@mahler-design.com">lea@mahler-design.com</a><br>Dov Hoz 35, Herzliya</p>',
 foot_more='<p>Hotels · Restaurants<br>Offices · Public<br>Private residences</p>',
 credit='Design proposal by Ori · website studio · photos for illustration (Pexels) — your real project photos go here',
 mbar='<a class="btn lt" href="tel:+97299566223">Call</a><a class="btn" href="mailto:lea@mahler-design.com">Email</a>',
)
ml['body'] = [
 '<section class="sec wrap" id="work"><div class="sh"><div><div class="mono">+ Selected work</div><h2 class="h2">Where would you like to <em class="acc">stay?</em></h2></div>'
 '<p class="lead">Thirty years of hotels, restaurants and homes. Each one with a beginning, a middle and an end.</p></div><div class="bento">'
 + tile('20418771', 'Hotels', 'King David · Dan Eilat · Dan Tel Aviv', 'w2 t2')
 + tile('26886881', 'Restaurants', 'Dining rooms & bars', 'w2')
 + tile('33257665', 'Offices', 'Workspaces', '')
 + tile('28678990', 'Public', "PM's office & residence", '')
 + tile('12277631', 'Private', 'Luxury homes & villas', 'w2')
 + tile('12379606', 'Custom pieces', 'Designed for the project', '')
 + tile('18285958', 'Residences', 'Living spaces', '')
 + '</div><p class="note">Sector names from your site · photos for illustration</p></section>',
 '<section class="sec wrap" id="sectors"><div class="sh"><div><div class="mono">+ Sectors</div><h2 class="h2">One studio. <em class="acc">Five worlds.</em></h2></div></div><div class="tabs rv"><div class="tabl">'
 '<button class="tab on">Hotels <span>01</span></button><button class="tab">Restaurants <span>02</span></button><button class="tab">Offices <span>03</span></button><button class="tab">Public <span>04</span></button><button class="tab">Private <span>05</span></button></div><div>'
 '<div class="tabp"><img src="img/20418771.jpg" alt="Hotel lobby (illustration)" loading="lazy"><div><div class="mono">01 / Hotels</div><h3>Rooms guests remember.</h3><p>Extensive parts of King David Jerusalem, Dan Eilat, Dan Tel Aviv and Dan Accadia, and the Elma Arts Complex Luxury Hotel in Zichron Ya&#39;akov.</p><ul><li>Lobbies & public areas</li><li>Guest rooms & suites</li><li>Custom furniture & lighting</li></ul></div></div>'
 '<div class="tabp" hidden><img src="img/26886881.jpg" alt="Restaurant (illustration)" loading="lazy"><div><div class="mono">02 / Restaurants</div><h3>A room that makes you stay.</h3><p>Inviting, sensory spaces that still work hard for the kitchen and the floor.</p><ul><li>Concept & layout</li><li>Lighting & materials</li><li>Signature pieces</li></ul></div></div>'
 '<div class="tabp" hidden><img src="img/33257665.jpg" alt="Office (illustration)" loading="lazy"><div><div class="mono">03 / Offices</div><h3>Work, with character.</h3><p>Space planning that starts with the budget and the brief, then adds the details that give it a soul.</p><ul><li>Space planning</li><li>Executive floors</li><li>Reception & meeting rooms</li></ul></div></div>'
 '<div class="tabp" hidden><img src="img/28678990.jpg" alt="Formal interior (illustration)" loading="lazy"><div><div class="mono">04 / Public</div><h3>Trusted with the state.</h3><p>The Prime Minister&#39;s Office and the Prime Minister&#39;s official residence.</p><ul><li>Formal reception spaces</li><li>Offices</li><li>Residence interiors</li></ul></div></div>'
 '<div class="tabp" hidden><img src="img/12277631.jpg" alt="Private home (illustration)" loading="lazy"><div><div class="mono">05 / Private</div><h3>Homes that feel like you.</h3><p>Luxury homes and villas, from the shell, floor and ceiling down to the last handle.</p><ul><li>Villas & penthouses</li><li>Kitchens & baths</li><li>Bespoke items</li></ul></div></div>'
 '</div></div></section>',
 '<section class="sec wrap" id="studio"><div class="split"><div class="ph rv"><img src="img/28678990.jpg" alt="Interior detail (illustration)" loading="lazy"></div><div class="rv">'
 '<div class="mono">+ The studio</div><div class="big" style="margin-top:14px">30</div><h2 class="h2">years of designing <em class="acc">with a story.</em></h2>'
 '<p class="lead">Lea Mahler graduated with honors from NYU in Interior Design in 1979. Ma&#39;ariv chose the firm as one of Israel&#39;s top ten interior architecture firms.</p>'
 '<p class="lead">&ldquo;Every plan starts with a budget and a plan. The items designed for the project are the ones that give it a seal and a soul.&rdquo;</p>'
 '<div class="nums"><div><b>1979</b><small>NYU, with honors</small></div><div><b>Top 10</b><small>by Ma&#39;ariv</small></div><div><b>5</b><small>sectors</small></div></div></div></div></section>',
 '<section class="sec wrap"><div class="quote rv"><div class="qm">&ldquo;</div><div><blockquote>Design is the name of the game. A space, like a story, needs a beginning, a middle and an end.</blockquote><cite class="mono">— Lea Mahler</cite></div></div></section>',
 '<section class="sec wrap"><div class="sh"><div><div class="mono">+ Process</div><h2 class="h2">From shell <em class="acc">to handle.</em></h2></div></div><div class="steps">'
 '<div class="step rv"><span class="n">01 / Brief</span><b>Budget and plan</b><p>The plan sets the spaces. The budget sets how far we can enrich them.</p></div>'
 '<div class="step rv"><span class="n">02 / Design</span><b>Shell to detail</b><p>Floor, ceiling and light, down to fixtures and handles.</p></div>'
 '<div class="step rv"><span class="n">03 / Signature</span><b>Pieces made for you</b><p>Custom items designed and made for the project.</p></div></div></section>',
 '<section class="sec wrap" id="contact"><div class="cta rv"><div><div class="mono">+ Dov Hoz 35, Herzliya</div><h2 class="h2">Planning a hotel, restaurant or <em class="acc" style="color:#fff">home?</em></h2></div>'
 '<div><a class="tel" href="tel:+97299566223">09-956-6223</a><a class="btn" style="margin-top:16px" href="mailto:lea@mahler-design.com">lea@mahler-design.com <span class="ar">↗</span></a></div></div></section>',
]
ml['imgs'] = ['26886881', '20418771', '33257665', '28678990', '12277631', '12379606', '18285958']

# ---------------------------------------------------------------- BELKIND
WA_BK = 'https://wa.me/972525914184?text='
bk = dict(
 slug='belkind', lang='he', dir='rtl', font_q='Heebo:wght@400;500;700;800', sans='"Heebo",system-ui,sans-serif', acc='#a4592b',
 title='דניס בלקינד — דקים, פרגולות, גדרות ומדרגות עץ · כפר סבא', desc='התקנת דקים, פרגולות, גדרות ומדרגות עץ, וחידוש דקים. דניס בלקינד, כפר סבא. 052-5914184',
 banner='הצעה לעיצוב מחדש · זה עדיין לא האתר הרשמי',
 logo='דניס בלקינד', logo_sub='Wood · Decks · Pergolas', nav=[('work', 'עבודות'), ('plan', 'לתכנן דק'), ('denis', 'מי אני'), ('review', 'לקוחות')],
 cta='הצעת מחיר', cta_href='#plan', hero='10647324', hero_alt='דק עץ ליד בריכה (תמונה להמחשה)',
 eyebrow='+ דקים · פרגולות · גדרות · כפר סבא', h1='הדק שחלמתם עליו, <em class="acc">בגימור מושלם.</em>',
 hbar='דניס מגיע, מודד, מתכנן ומתקין בעצמו. כל הזמנה מקבלת את כל תשומת הלב.', hbar_btn='לתכנן דק',
 facts=['10 שנים בעבודות עץ', 'דניס בפרויקט בעצמו', 'מדרגות ומעקים לפי תקן', 'מחיר הוגן'],
 giant='BELKIND', foot_h2='צור קשר', foot_h3='שירותים',
 foot_about='דניס בלקינד — עבודות עץ: דקים, פרגולות, גדרות, מדרגות ומעקים. כפר סבא והשרון.',
 foot_contact='<p><a href="tel:0525914184">052-5914184</a><br><a href="mailto:denisbelkind@gmail.com">denisbelkind@gmail.com</a></p>',
 foot_more='<p>התקנת דק · פרגולות<br>גדרות · מדרגות ומעקים<br>חידוש ותיקון דק</p>',
 credit='הצעת עיצוב מאת אורי · סטודיו לאתרים · תמונות להמחשה (Pexels) — באתר האמיתי ייכנסו התמונות של העבודות שלך',
 mbar=f'<a class="btn lt" href="tel:0525914184">להתקשר</a><a class="btn" href="{WA_BK}%D7%A9%D7%9C%D7%95%D7%9D%20%D7%93%D7%A0%D7%99%D7%A1%2C%20%D7%94%D7%92%D7%A2%D7%AA%D7%99%20%D7%9E%D7%94%D7%90%D7%AA%D7%A8">וואטסאפ</a>',
)
bk['body'] = [
 '<section class="sec wrap" id="work"><div class="sh"><div><div class="mono">+ מה בונים</div><h2 class="h2">מה בונים <em class="acc">היום?</em></h2></div>'
 '<p class="lead">מהדק ליד הבריכה ועד המדרגות לגינה. עץ, ועוד חומרים לפי בקשה.</p></div><div class="bento">'
 + tile('10647324', 'התקנת דק', 'בריכות · גינות · מרפסות', 'w2 t2')
 + tile('13012423', 'פרגולות', 'צל לחצר', 'w2')
 + tile('17978628', 'חידוש ותיקון דק', 'פוליש · שימון · צביעה', '')
 + tile('13005858', 'עבודה בעץ', 'בהתאמה אישית', '')
 + tile('18861439', 'גדרות', 'חומרים, צורות וגבהים', 'w2')
 + tile('12367676', 'מדרגות ומעקים', 'לפי תקן הבטיחות', '')
 + tile('12715508', 'מרפסות', 'דק לבית', '')
 + '</div><p class="note">התמונות להמחשה</p></section>',
 f'<section class="sec wrap" id="plan"><div class="bld rv" data-link="{WA_BK}" data-tpl="שלום דניס, אני מעוניין/ת ב{{t}}.\nגודל בערך: {{s}}.\nאיפה: {{w}}.\nאשמח לתאם מדידה והצעת מחיר.">'
 '<div><div class="mono">+ לתכנן בשתי דקות</div><h2 class="h2">ספרו מה צריך, <em class="acc">דניס יחזור.</em></h2><p style="margin-top:14px;color:#c9bfb1">בוחרים, ומקבלים הודעה מוכנה לוואטסאפ. אפשר לצרף תמונה של המקום.</p></div><div>'
 '<div class="grp" data-k="t"><div class="mono">מה בונים</div><div class="chips"><button class="chip on">דק חדש</button><button class="chip">פרגולה</button><button class="chip">גדר</button><button class="chip">מדרגות ומעקה</button><button class="chip">חידוש דק קיים</button></div></div>'
 '<div class="grp" data-k="s"><div class="mono">גודל</div><div class="chips"><button class="chip on">עד 20 מ"ר</button><button class="chip">20–50 מ"ר</button><button class="chip">מעל 50 מ"ר</button><button class="chip">לא יודע/ת</button></div></div>'
 '<div class="grp" data-k="w"><div class="mono">איפה</div><div class="chips"><button class="chip on">גינה</button><button class="chip">ליד בריכה</button><button class="chip">מרפסת / גג</button><button class="chip">חזית הבית</button></div></div>'
 '<div class="msg"></div><a class="btn send" style="background:#fff;color:#1d1a17" href="#" target="_blank" rel="noopener">לשלוח לדניס בוואטסאפ <span class="ar">↗</span></a></div></div></section>',
 '<section class="sec wrap" id="denis"><div class="split"><div class="ph rv"><img src="img/13005858.jpg" alt="עבודת עץ בעבודת יד (להמחשה)" loading="lazy"></div><div class="rv">'
 '<div class="mono">+ שלום, אני דניס</div><div class="big" style="margin-top:14px">10</div><h2 class="h2">שנים של עץ, <em class="acc">ביד שלי.</em></h2>'
 '<p class="lead">מילדות אהבתי ליצור דברים מעץ. כבר עשר שנים אני בונה ומעצב בעץ ובחומרים נוספים, וכמה שנים עצמאי בתחום.</p>'
 '<p class="lead">אני נוכח בפרויקט: רוב העבודה מתבצעת על ידי, והשאר תחת השגחתי. היחס חם ואישי, והמחיר הוגן.</p></div></div></section>',
 '<section class="sec wrap"><div class="sh"><div><div class="mono">+ איך זה עובד</div><h2 class="h2">מהמדידה <em class="acc">ועד הגימור.</em></h2></div></div><div class="steps">'
 '<div class="step rv"><span class="n">01 / בדיקה</span><b>מסתכלים על המקום</b><p>בדיקת התשתיות במקום שבו יותקן הדק או הפרגולה.</p></div>'
 '<div class="step rv"><span class="n">02 / תכנון</span><b>מדידות מדויקות</b><p>תכנון לפי המקום ולפי מה שאתם רוצים. כל הזמנה ייחודית.</p></div>'
 '<div class="step rv"><span class="n">03 / התקנה</span><b>גימור ברמה גבוהה</b><p>התקנה מדויקת, שמשתלבת עם הגינה והריצוף הקיימים.</p></div></div></section>',
 '<section class="sec wrap" id="review"><div class="quote rv"><div class="qm">״</div><div><blockquote>התקנתי דק איפאה של 60 מ"ר בביתי. העבודה של דניס היא מהאיכותיות ביותר שנתקלתי בהן, ועד היום, כשנה אחרי, הדק במצב מושלם, בלי תזוזה, ונראה מעולה.</blockquote><cite class="mono">— דרור נאור, מושב חגור · מהאתר של דניס</cite></div></div></section>',
 '<section class="sec wrap"><div class="cta rv"><div><div class="mono">+ כפר סבא והשרון</div><h2 class="h2">מתכננים דק <em class="acc" style="color:#fff">לקיץ?</em></h2></div>'
 '<div><a class="tel" href="tel:0525914184">052-5914184</a><a class="btn" style="margin-top:16px" href="' + WA_BK + '%D7%A9%D7%9C%D7%95%D7%9D%20%D7%93%D7%A0%D7%99%D7%A1">וואטסאפ <span class="ar">↗</span></a></div></div></section>',
]
bk['imgs'] = ['10647324', '13012423', '17978628', '13005858', '18861439', '12367676', '12715508']


def main():
    from PIL import Image
    for c in (pl, ml, bk):
        d = os.path.join(HERE, c['slug']); os.makedirs(os.path.join(d, 'img'), exist_ok=True)
        for i in c['imgs']:
            dst = os.path.join(d, 'img', i + '.jpg')
            if not os.path.exists(dst):
                im = Image.open(os.path.join(PX, i + '.jpg')).convert('RGB'); im.thumbnail((1600, 1600)); im.save(dst, quality=80, optimize=True, progressive=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page(c))
        print('built', c['slug'])

if __name__ == '__main__':
    main()
