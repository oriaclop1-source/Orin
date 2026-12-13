"""Hand-designed demo pages (one distinct design per business).

Each site below has its own palette, fonts, hero layout and an interactive
widget that fits its trade. Only the plumbing (reset, buttons, reveal motion,
sticky mobile bar, WhatsApp helper) is shared. Run: python3 sites/demo/_hand.py
Records in _garages.py for these slugs carry custom=True so v4 won't overwrite them.
"""
from pathlib import Path
from urllib.parse import quote

HERE = Path(__file__).parent

ICONS = """
<symbol id="i-phone" viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></symbol>
<symbol id="i-wa" viewBox="0 0 24 24"><path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .8a5 5 0 0 1-2.2-2.2l.8-1-1-2z"/></symbol>
<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></symbol>
<symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></symbol>
<symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></symbol>
<symbol id="i-star" viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></symbol>
<symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
<symbol id="i-bolt" viewBox="0 0 24 24"><path d="M13 3L5 14h6l-1 7 8-11h-6z"/></symbol>
<symbol id="i-drop" viewBox="0 0 24 24"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></symbol>
<symbol id="i-wrench" viewBox="0 0 24 24"><path d="M14.5 6.5a4 4 0 0 0 5 5l-8.5 8.5a2.1 2.1 0 0 1-3-3L16.5 8.5"/><path d="M14.5 6.5a4 4 0 0 1 5-3l-2.5 2.5.5 2 2 .5 2.5-2.5a4 4 0 0 1-3 5"/></symbol>
<symbol id="i-cam" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8.5 7l1.5-3h4l1.5 3"/></symbol>
<symbol id="i-pipe" viewBox="0 0 24 24"><path d="M3 8h8a3 3 0 0 1 3 3v10M7 8V4M3 4v8M14 21h-4M18 21h-4"/><path d="M14 13h7M21 10v6"/></symbol>
<symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></symbol>
<symbol id="i-home" viewBox="0 0 24 24"><path d="M3.5 11L12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/></symbol>
<symbol id="i-roof" viewBox="0 0 24 24"><path d="M2 12L12 4l10 8"/><path d="M5 10v10h14V10"/><path d="M9 14c1-1 2-1 3 0s2 1 3 0"/></symbol>
<symbol id="i-snow" viewBox="0 0 24 24"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2"/></symbol>
<symbol id="i-hammer" viewBox="0 0 24 24"><path d="M14 4l6 6-3 3-6-6zM11 7L3 15l3 3 8-8"/></symbol>
<symbol id="i-award" viewBox="0 0 24 24"><circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/></symbol>
<symbol id="i-chat" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></symbol>
<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></symbol>
"""

BASE_CSS = """
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{overflow-x:hidden;-webkit-font-smoothing:antialiased}
img{display:block;max-width:100%}
a{color:inherit;text-decoration:none}
button,select{font:inherit;color:inherit}
button{cursor:pointer;border:0;background:none}
.wrap{width:min(1220px,100% - 48px);margin-inline:auto}
.ico{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.t{direction:ltr;unicode-bidi:isolate;display:inline-block}
:focus-visible{outline:3px solid var(--acc);outline-offset:3px}
.demo{background:#000;color:#cfd6d2;font:13px/1.4 Assistant,Arial;text-align:center;padding:7px 16px}.demo b{color:#fff}
.cta{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:54px;padding:0 26px;font-weight:700;font-size:17px;white-space:nowrap;transition:transform .2s cubic-bezier(.2,.7,.2,1),filter .2s,box-shadow .2s}
.cta:hover{transform:translateY(-2px);filter:brightness(1.06)}
section{scroll-margin-top:90px}
details summary{list-style:none;cursor:pointer}details summary::-webkit-details-marker{display:none}
.js .rv{opacity:0;transform:translateY(26px);transition:opacity .8s cubic-bezier(.2,.7,.2,1),transform .8s cubic-bezier(.2,.7,.2,1)}
.js .rv.in{opacity:1;transform:none}
.js .h-in>*{opacity:0;transform:translateY(22px);transition:opacity .9s cubic-bezier(.2,.7,.2,1),transform .9s cubic-bezier(.2,.7,.2,1)}
.ready .h-in>*{opacity:1;transform:none}
.ready .h-in>*:nth-child(2){transition-delay:.08s}.ready .h-in>*:nth-child(3){transition-delay:.16s}.ready .h-in>*:nth-child(4){transition-delay:.24s}.ready .h-in>*:nth-child(5){transition-delay:.32s}.ready .h-in>*:nth-child(6){transition-delay:.4s}
.mbar{display:none}
@media (max-width:600px){
  .wrap{width:calc(100% - 36px)}
  .mbar{display:grid;grid-template-columns:1fr 1fr;gap:8px;position:fixed;inset:auto 0 0;z-index:60;padding:10px 12px calc(10px + env(safe-area-inset-bottom));transform:translateY(110%);transition:transform .4s cubic-bezier(.2,.7,.2,1)}
  .mbar.on{transform:none}.mbar .cta{min-height:52px;font-size:16px;padding:0 10px}
  footer .bottom{padding-bottom:96px!important}
}
@media (prefers-reduced-motion:reduce){*,*:before,*:after{transition:none!important;animation:none!important}.js .rv,.js .h-in>*{opacity:1;transform:none}}
"""

BASE_JS = """
(function(){var d=document,H=d.documentElement;H.classList.add('js');
requestAnimationFrame(function(){requestAnimationFrame(function(){H.classList.add('ready')})});
var nav=d.querySelector('.nav'),mb=d.querySelector('.mbar');
function s(){var y=scrollY;if(nav)nav.classList.toggle('sh',y>10);if(mb)mb.classList.toggle('on',y>520)}
addEventListener('scroll',s,{passive:true});s();
var els=[].slice.call(d.querySelectorAll('.rv'));
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var el=e.target,sib=[].slice.call(el.parentNode.children).filter(function(x){return x.classList.contains('rv')});el.style.transitionDelay=(Math.max(0,sib.indexOf(el))*90)+'ms';el.classList.add('in');io.unobserve(el)}})},{rootMargin:'0px 0px -8% 0px'});els.forEach(function(el){io.observe(el)})}else els.forEach(function(el){el.classList.add('in')});
window.WA=function(num,msg){window.open('https://wa.me/'+num+'?text='+encodeURIComponent(msg),'_blank','noopener')};
d.querySelectorAll('[data-pick]').forEach(function(g){var multi=g.hasAttribute('data-multi');g.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!g.contains(b))return;if(multi){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true')}else{g.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')})}g.dispatchEvent(new CustomEvent('pick',{detail:b}))})});
window.picked=function(id){return [].slice.call(d.querySelectorAll('#'+id+' button[aria-pressed=true]')).map(function(b){return b.dataset.v||b.textContent.trim()})};
})();
"""


def head(title, desc, fonts, css, preload="img/hero.jpg"):
    return f"""<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?{fonts}&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="{preload}">
<style>{BASE_CSS}{css}</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>{ICONS}</defs></svg>
"""


def tail(extra_js=""):
    return f"<script>{BASE_JS}{extra_js}</script>\n</body>\n</html>\n"


def ic(name, cls="ico", style=""):
    st = f' style="{style}"' if style else ""
    return f'<svg class="{cls}"{st} aria-hidden="true"><use href="#i-{name}"/></svg>'


def wa(num, text=""):
    return f"https://wa.me/{num}" + (f"?text={quote(text)}" if text else "")


def faq(items, pm_cls="pm"):
    return "".join(
        f'<details><summary>{q}<span class="{pm_cls}">{ic("plus", style="width:16px;height:16px")}</span></summary><p>{a}</p></details>'
        for q, a in items)


# --------------------------------------------------------------------------
# 1) תדהר אינסטלציה — ירושלים. "מוקד תקלות": navy + urgent orange, split hero,
#    fault-picker with urgency, thermal leak-detection explainer.
# --------------------------------------------------------------------------
def tidhar():
    P, N = "050-5275451", "972505275451"
    css = """
:root{--ink:#0b1b2e;--navy:#0b2545;--navy2:#13315c;--sky:#e8f1fb;--line:#d6e2ef;--acc:#ff6b2c;--acc2:#ff8a50;--muted:#5a6b80}
body{font:400 17px/1.6 Assistant,Arial,sans-serif;color:var(--ink);background:#fff}
h1,h2,h3{font-family:Rubik,Arial,sans-serif;letter-spacing:-.02em;line-height:1.05}
.cta{border-radius:12px}.cta-a{background:var(--acc);color:#fff;box-shadow:0 12px 26px -12px rgba(255,107,44,.9)}
.cta-n{background:var(--navy);color:#fff}.cta-l{background:#fff;color:var(--navy);border:1.5px solid var(--line)}
.top{background:var(--navy);color:#cfe0f5;font-size:14.5px}.top .wrap{display:flex;gap:26px;align-items:center;min-height:42px}
.top span{display:inline-flex;gap:8px;align-items:center}.top .ico{width:17px;height:17px;color:var(--acc2)}
.live{display:inline-flex;align-items:center;gap:8px;font-weight:700;color:#fff}
.live i{width:9px;height:9px;border-radius:50%;background:#3ddc84;box-shadow:0 0 0 0 rgba(61,220,132,.7);animation:pulse 1.8s infinite}
@keyframes pulse{70%{box-shadow:0 0 0 9px rgba(61,220,132,0)}100%{box-shadow:0 0 0 0 rgba(61,220,132,0)}}
.top .ph{margin-inline-start:auto;color:#fff;font-weight:700}
.nav{position:sticky;top:0;z-index:50;background:rgba(255,255,255,.95);backdrop-filter:blur(10px);transition:box-shadow .3s;border-bottom:1px solid var(--line)}
.nav.sh{box-shadow:0 10px 30px -18px rgba(11,37,69,.5)}
.nav .wrap{display:flex;align-items:center;gap:34px;height:76px}
.logo{display:flex;gap:12px;align-items:center}
.logo .m{width:44px;height:44px;border-radius:12px;background:var(--navy);color:#fff;display:grid;place-items:center}
.logo b{display:block;font:800 22px/1 Rubik}.logo small{display:block;color:var(--muted);font-size:13px;margin-top:4px}
.links{display:flex;gap:26px;font-weight:600}.links a:hover{color:var(--acc)}
.nav .cta{margin-inline-start:auto;min-height:48px;padding:0 20px}
.hero{background:linear-gradient(180deg,var(--sky),#fff 85%);padding:56px 0 70px;position:relative;overflow:hidden}
.hero .wrap{display:grid;grid-template-columns:1.05fr 1fr;gap:56px;align-items:center}
.tag{display:inline-flex;gap:8px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:999px;padding:7px 14px;font-weight:700;font-size:14.5px;color:var(--navy)}
.tag .ico{color:var(--acc);width:18px;height:18px}
.hero h1{font-size:clamp(42px,5.6vw,78px);font-weight:800;margin:20px 0 18px;color:var(--navy)}
.hero h1 em{font-style:normal;color:var(--acc)}
.hero .lead{font-size:clamp(17px,1.5vw,20px);color:#33465c;max-width:50ch}
.hero .btns{display:flex;gap:12px;flex-wrap:wrap;margin-top:30px}
.facts{display:flex;gap:28px;margin-top:34px;flex-wrap:wrap}
.facts div{display:flex;gap:10px;align-items:center;font-weight:700;color:var(--navy);font-size:15.5px}
.facts .ico{width:30px;height:30px;padding:6px;border-radius:9px;background:#fff;border:1px solid var(--line);color:var(--acc)}
.shot{position:relative}
.shot img{width:100%;aspect-ratio:5/4.4;object-fit:cover;border-radius:22px;box-shadow:0 40px 80px -40px rgba(11,37,69,.6);transform:scale(1.04);transition:transform 1.6s cubic-bezier(.2,.7,.2,1)}
.ready .shot img{transform:none}
.float{position:absolute;background:#fff;border-radius:16px;padding:16px 18px;box-shadow:0 24px 50px -24px rgba(11,37,69,.55);display:flex;gap:12px;align-items:center;font-weight:700;color:var(--navy)}
.float small{display:block;font-weight:500;color:var(--muted);font-size:13.5px}
.float .ico{width:40px;height:40px;padding:9px;border-radius:12px;background:var(--acc);color:#fff}
.f1{bottom:-22px;inset-inline-end:-18px}.f2{top:22px;inset-inline-start:-26px}
.f2 .ico{background:var(--navy)}
/* fault picker */
.fault{background:var(--navy);color:#fff;padding:90px 0;position:relative}
.fault .wrap{display:grid;grid-template-columns:.9fr 1.4fr;gap:60px;align-items:start}
.k{font-weight:700;font-size:15px;letter-spacing:.04em;color:var(--acc)}
.fault h2{font-size:clamp(34px,4vw,54px);font-weight:800;margin:12px 0 16px}
.fault p.s{color:#b9cbe2;max-width:40ch}
.card{background:#fff;color:var(--ink);border-radius:20px;padding:28px}
.card h3{font-size:19px;font-weight:700;margin-bottom:12px}
.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.tiles button{display:flex;flex-direction:column;gap:8px;align-items:flex-start;padding:16px;border:1.5px solid var(--line);border-radius:14px;font-weight:700;text-align:start;transition:border-color .2s,background .2s}
.tiles button small{font-weight:500;color:var(--muted);font-size:13.5px;line-height:1.35}
.tiles button .ico{width:28px;height:28px;color:var(--navy2)}
.tiles button[aria-pressed=true]{border-color:var(--acc);background:#fff4ee}
.tiles button[aria-pressed=true] .ico{color:var(--acc)}
.urg{display:flex;gap:8px;margin:8px 0 18px;flex-wrap:wrap}
.urg button{padding:11px 16px;border:1.5px solid var(--line);border-radius:999px;font-weight:700;font-size:15px}
.urg button[aria-pressed=true]{background:var(--navy);border-color:var(--navy);color:#fff}
.card .cta{width:100%}
/* services */
.sec{padding:100px 0}
.hd{display:flex;justify-content:space-between;align-items:end;gap:40px;margin-bottom:44px}
.hd h2{font-size:clamp(34px,4vw,54px);font-weight:800;color:var(--navy);margin-top:10px;max-width:15ch}
.hd p{color:var(--muted);max-width:44ch}
.svc{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.svc article{border:1px solid var(--line);border-radius:18px;padding:28px;transition:transform .3s,box-shadow .3s;background:#fff}
.svc article:hover{transform:translateY(-4px);box-shadow:0 26px 50px -30px rgba(11,37,69,.45)}
.svc .ico{width:46px;height:46px;padding:11px;border-radius:13px;background:var(--sky);color:var(--navy2)}
.svc h3{font-size:22px;font-weight:700;margin:18px 0 8px;color:var(--navy)}.svc p{color:var(--muted)}
.svc article.big{grid-row:span 2;padding:0;overflow:hidden;display:flex;flex-direction:column;background:var(--navy);color:#fff;border:0}
.svc article.big img{height:260px;object-fit:cover;width:100%}
.svc article.big div{padding:28px}.svc article.big h3{color:#fff}.svc article.big p{color:#b9cbe2}
/* thermal */
.thermal{background:var(--sky)}
.thermal .wrap{display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:center}
.thermal figure{position:relative;border-radius:22px;overflow:hidden}
.thermal figure img{width:100%;aspect-ratio:4/3.3;object-fit:cover}
.thermal figure:after{content:"";position:absolute;inset:0;background:radial-gradient(circle at 62% 58%,rgba(255,80,20,.55),rgba(255,190,40,.25) 18%,rgba(40,90,220,.25) 38%,rgba(10,20,80,.45) 70%);mix-blend-mode:hard-light;clip-path:inset(0 0 0 var(--cut,50%));transition:clip-path .1s}
.thermal figure .lbl{position:absolute;bottom:16px;inset-inline-start:16px;background:rgba(11,37,69,.85);color:#fff;font-weight:700;font-size:14px;padding:8px 12px;border-radius:10px;z-index:2}
.thermal input{width:100%;margin-top:14px;accent-color:var(--acc)}
.thermal h2{font-size:clamp(32px,3.6vw,50px);font-weight:800;color:var(--navy);margin:12px 0 16px}
.thermal ol{list-style:none;display:grid;gap:16px;margin-top:24px;counter-reset:n}
.thermal li{display:grid;grid-template-columns:44px 1fr;gap:14px;align-items:start}
.thermal li:before{counter-increment:n;content:counter(n);width:44px;height:44px;border-radius:12px;background:var(--navy);color:#fff;font:800 19px/44px Rubik;text-align:center}
.thermal li b{display:block;color:var(--navy);font-size:18px}.thermal li span{color:var(--muted)}
/* area + hours */
.area .wrap{display:grid;grid-template-columns:1.2fr 1fr;gap:24px}
.box{border-radius:20px;padding:34px;border:1px solid var(--line)}
.box h3{font-size:26px;font-weight:800;color:var(--navy);margin-bottom:18px}
.chips{display:flex;flex-wrap:wrap;gap:10px}
.chips span{padding:12px 18px;border-radius:12px;background:var(--sky);font-weight:700;color:var(--navy)}
.box.dark{background:var(--navy);color:#fff;border:0}.box.dark h3{color:#fff}
.hrs div{display:flex;justify-content:space-between;padding:13px 0;border-bottom:1px solid rgba(255,255,255,.14);font-weight:600}
.hrs div:last-child{border:0}.hrs b{color:var(--acc2)}
.faq .wrap{max-width:860px}
.faq h2{font-size:clamp(32px,3.6vw,48px);font-weight:800;color:var(--navy);margin:10px 0 26px}
details{border-bottom:1px solid var(--line)}
summary{display:flex;justify-content:space-between;gap:20px;align-items:center;padding:22px 0;font:700 19px/1.35 Rubik;color:var(--navy)}
.pm{width:34px;height:34px;flex:none;border-radius:10px;background:var(--sky);display:grid;place-items:center;transition:transform .3s,background .2s}
details[open] .pm{transform:rotate(45deg);background:var(--acc);color:#fff}
details p{padding:0 0 22px;color:#3c4d62;max-width:64ch}
.final{background:var(--acc);color:#fff;text-align:center}
.final .wrap{padding:90px 0}
.final h2{font-size:clamp(36px,5vw,66px);font-weight:800}
.final p{font-size:19px;margin:12px auto 26px;opacity:.95;max-width:46ch}
.final .tel{display:block;font:800 clamp(44px,7vw,92px)/1 Rubik;margin-bottom:28px}
.final .btns{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
.final .cta-n{background:var(--navy)}.final .cta-l{border:0}
footer{background:var(--ink);color:#9fb0c6;font-size:15px}
footer .wrap{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:40px;padding:64px 0 36px}
footer h4{color:#fff;font:700 17px Rubik;margin-bottom:12px}footer li{list-style:none;margin-bottom:8px}
footer .bottom{border-top:1px solid #1b2c44;padding:18px 0;display:flex;justify-content:space-between;gap:16px;font-size:13.5px;width:min(1220px,100% - 48px);margin-inline:auto}
.mbar{background:rgba(11,27,46,.96)}
@media (max-width:1000px){.hero .wrap,.fault .wrap,.thermal .wrap,.area .wrap{grid-template-columns:1fr}.svc{grid-template-columns:1fr 1fr}.svc article.big{grid-row:auto;grid-column:span 2}.links{display:none}.f2{inset-inline-start:12px}}
@media (max-width:600px){
 .top .hide{display:none}.nav .wrap{height:66px;gap:10px}.logo b{font-size:19px}.logo .m{width:38px;height:38px}.nav .cta .num{display:none}.nav .cta{min-height:44px;padding:0 14px;font-size:15px}
 .hero{padding:34px 0 56px}.hero h1{font-size:44px}.hero .btns .cta{flex:1}.facts{gap:14px}
 .f1{inset-inline-end:10px;bottom:-18px;padding:12px 14px}.f2{display:none}
 .tiles{grid-template-columns:1fr 1fr}.card{padding:20px}
 .sec,.fault{padding:70px 0}.svc{grid-template-columns:1fr}.svc article.big{grid-column:auto}
 .hd{flex-direction:column;align-items:flex-start;gap:12px}
 .box{padding:24px}footer .wrap{grid-template-columns:1fr;gap:24px}footer .bottom{flex-direction:column}
}
"""
    faults = [
        ("pipe", "סתימה", "כיור, אסלה, מקלחת או קו ראשי"),
        ("drop", "נזילה", "כתם רטוב, טפטוף או חשבון מים גבוה"),
        ("sun", "דוד שמש", "אין מים חמים או דוד שדולף"),
        ("wrench", "החלפת צנרת", "צנרת ישנה בדירה או בבניין"),
        ("home", "ביוב", "גלישה, ריח או שאיבה"),
        ("hammer", "שיפוץ", "אינסטלציה למטבח או לאמבטיה"),
    ]
    tiles = "".join(
        f'<button type="button" aria-pressed="{"true" if i == 0 else "false"}" data-v="{n}">{ic(k)}<span>{n}<small>{s}</small></span></button>'
        for i, (k, n, s) in enumerate(faults))
    html = head("תדהר אינסטלציה — אינסטלטור בירושלים · שירות 24 שעות",
                "פתיחת סתימות, איתור נזילות ללא הרס, החלפת צנרת ותיקון דודי שמש בירושלים והסביבה. שירות 24 שעות.",
                "family=Rubik:wght@500;700;800&family=Assistant:wght@400;600;700", css)
    html += f"""
<div class="demo">הצעה לעיצוב מחדש של האתר של <b>תדהר אינסטלציה</b> · זה עדיין לא האתר הרשמי</div>
<div class="top"><div class="wrap">
  <span class="live"><i></i>שירות 24 שעות לתקלות</span>
  <span class="hide">{ic("clock")}א׳–ש׳ <span class="t">8:00–20:00</span></span>
  <span class="hide">{ic("pin")}ירושלים והסביבה</span>
  <a class="ph t" href="tel:0505275451">{P}</a>
</div></div>
<header class="nav"><div class="wrap">
  <a class="logo" href="#top"><span class="m">{ic("drop")}</span><span><b>תדהר</b><small>אינסטלציה · ירושלים</small></span></a>
  <nav class="links"><a href="#fault">מה התקלה?</a><a href="#svc">שירותים</a><a href="#leak">איתור נזילות</a><a href="#area">אזורים</a><a href="#faq">שאלות</a></nav>
  <a class="cta cta-a" href="tel:0505275451">{ic("phone")}<span>להתקשר</span> <span class="num t">{P}</span></a>
</div></header>
<main id="top">
<section class="hero"><div class="wrap">
  <div class="h-in">
    <span class="tag">{ic("bolt")}מענה מהיר לתקלות דחופות</span>
    <h1>סתימה? נזילה? <em>תדהר בדרך.</em></h1>
    <p class="lead">אינסטלטור בירושלים, בית שמש, מעלה אדומים ומודיעין. פתיחת סתימות, איתור נזילות במצלמה תרמית בלי לשבור קירות, החלפת צנרת ודודי שמש.</p>
    <div class="btns"><a class="cta cta-a" href="tel:0505275451">{ic("phone")}להתקשר עכשיו</a><a class="cta cta-l" href="{wa(N)}" target="_blank" rel="noopener">{ic("wa")}שליחת תמונה בוואטסאפ</a></div>
    <div class="facts"><div>{ic("clock")}שירות 24 שעות</div><div>{ic("cam")}איתור ללא הרס</div><div>{ic("pin")}4 ערים</div></div>
  </div>
  <div class="shot">
    <img src="img/hero.jpg" alt="אינסטלטור מתקן צינור מתחת לכיור" fetchpriority="high">
    <div class="float f1">{ic("cam")}<span>מצלמה תרמית<small>מוצאים את הנזילה בלי לשבור</small></span></div>
    <div class="float f2">{ic("clock")}<span>24/7<small>גם בלילה</small></span></div>
  </div>
</div></section>

<section class="fault" id="fault"><div class="wrap">
  <div class="rv"><span class="k">אבחון מהיר</span><h2>מה קרה אצלכם?</h2><p class="s">בוחרים את התקלה ואת הדחיפות, ושולחים לתדהר הודעה מוכנה. אפשר לצרף תמונה בוואטסאפ, וככה מגיעים עם הציוד הנכון.</p></div>
  <div class="card rv">
    <h3>סוג התקלה</h3>
    <div class="tiles" id="ft" data-pick>{tiles}</div>
    <h3 style="margin-top:22px">כמה דחוף?</h3>
    <div class="urg" id="fu" data-pick><button type="button" aria-pressed="true">עכשיו</button><button type="button" aria-pressed="false">היום</button><button type="button" aria-pressed="false">השבוע</button></div>
    <button class="cta cta-a" type="button" id="fgo">{ic("wa")}לשלוח לתדהר בוואטסאפ</button>
  </div>
</div></section>

<section class="sec" id="svc"><div class="wrap">
  <div class="hd rv"><div><span class="k">השירותים</span><h2>כל מה שקשור למים בבית.</h2></div><p>לדירות, לבתים פרטיים, לבניינים משותפים ולעסקים. צוות שעובר הכשרות שוטפות ועובד עם הציוד המתקדם בשוק.</p></div>
  <div class="svc">
    <article class="big rv"><img src="img/pipe.jpg" alt="התקנת צנרת" loading="lazy"><div><h3>החלפת צנרת</h3><p>צנרת ישנה גורמת לנזילות חוזרות ולחץ מים חלש. מחליפים לדירות, לבתים ולבניינים משותפים, בעבודה נקייה ומסודרת.</p></div></article>
    <article class="rv">{ic("pipe")}<h3>פתיחת סתימות</h3><p>כיורים, אסלות, מקלחות וקווים ראשיים. מהיר ונקי, גם בשעות הלילה.</p></article>
    <article class="rv">{ic("cam")}<h3>איתור נזילות</h3><p>מצלמה תרמית וטכנולוגיה שמוצאת את מקור הנזילה בלי הרס מיותר.</p></article>
    <article class="rv">{ic("sun")}<h3>דודי שמש</h3><p>תיקון והחלפה של דודים וקולטים, כשאין מים חמים או כשהדוד דולף.</p></article>
    <article class="rv">{ic("home")}<h3>שאיבת ביוב</h3><p>טיפול בגלישות, ריחות וסתימות בקווי ביוב.</p></article>
  </div>
</div></section>

<section class="sec thermal" id="leak"><div class="wrap">
  <div class="rv">
    <figure id="th"><img src="img/drip.jpg" alt="ברז מטפטף" loading="lazy"><span class="lbl">גררו כדי לראות "בעיניים של מצלמה תרמית"</span></figure>
    <input type="range" min="0" max="100" value="50" id="thr" aria-label="השוואת תמונה רגילה ותרמית">
  </div>
  <div class="rv">
    <span class="k">איתור נזילות ללא הרס</span>
    <h2>לא שוברים קיר כדי לחפש.</h2>
    <p style="color:var(--muted)">נזילה סמויה מתחת לריצוף או בתוך הקיר יכולה לגרום לנזק גדול ולחשבון מים מנופח. עם מצלמה תרמית מאתרים את הנקודה המדויקת, ופותחים רק איפה שצריך.</p>
    <ol><li><span><b>סריקה</b><span>סורקים את האזור במצלמה תרמית ובציוד ייעודי.</span></span></li><li><span><b>איתור מדויק</b><span>מסמנים את נקודת הנזילה, בלי לשבור "על עיוור".</span></span></li><li><span><b>תיקון ממוקד</b><span>פותחים רק את מה שצריך, מתקנים וסוגרים.</span></span></li></ol>
  </div>
</div></section>

<section class="sec area" id="area"><div class="wrap">
  <div class="box rv"><h3>אזורי שירות</h3><div class="chips"><span>ירושלים</span><span>בית שמש</span><span>מעלה אדומים</span><span>מודיעין</span></div><p style="color:var(--muted);margin-top:18px">המשרד: גולומב 148, ירושלים.</p></div>
  <div class="box dark rv"><h3>שעות פעילות</h3><div class="hrs"><div><span>ראשון – שבת</span><span class="t">8:00–20:00</span></div><div><span>תקלות דחופות</span><b>24 שעות</b></div><div><span>עכשיו</span><b id="now">—</b></div></div></div>
</div></section>

<section class="sec faq" id="faq" style="padding-top:20px"><div class="wrap">
  <span class="k">שאלות נפוצות</span><h2>לפני שמתקשרים.</h2>
  {faq([("אתם מגיעים גם בלילה?", "כן. לתקלות דחופות יש שירות 24 שעות. בשעות הרגילות, א׳–ש׳, עובדים בין 8:00 ל־20:00."),
        ("איך מוצאים נזילה בלי לשבור?", "בעזרת מצלמה תרמית וציוד לאיתור נזילות. מאתרים את הנקודה המדויקת ופותחים רק שם."),
        ("אפשר לשלוח תמונה של התקלה?", "בטח. שולחים בוואטסאפ תמונה או סרטון קצר, וככה מגיעים מוכנים עם הציוד הנכון."),
        ("לאילו ערים אתם מגיעים?", "ירושלים, בית שמש, מעלה אדומים ומודיעין.")])}
</div></section>

<section class="final"><div class="wrap rv">
  <h2>המים לא מחכים.</h2><p>סתימה, נזילה או דוד שהפסיק לעבוד? מתקשרים ותדהר בדרך.</p>
  <a class="tel t" href="tel:0505275451">{P}</a>
  <div class="btns"><a class="cta cta-n" href="tel:0505275451">{ic("phone")}להתקשר עכשיו</a><a class="cta cta-l" href="{wa(N)}" target="_blank" rel="noopener">{ic("wa")}וואטסאפ</a></div>
</div></section>
</main>
<footer><div class="wrap">
  <div><a class="logo" href="#top"><span class="m">{ic("drop")}</span><span><b style="color:#fff">תדהר</b><small>אינסטלציה · ירושלים</small></span></a><p style="margin-top:14px;max-width:34ch">אינסטלציה, איתור נזילות ודודי שמש בירושלים והסביבה.</p></div>
  <div><h4>יצירת קשר</h4><ul><li><a class="t" href="tel:0505275451">{P}</a></li><li><a href="mailto:lavikeren4@gmail.com">lavikeren4@gmail.com</a></li><li>גולומב 148, ירושלים</li></ul></div>
  <div><h4>שעות</h4><ul><li>א׳–ש׳ <span class="t">8:00–20:00</span></li><li>תקלות דחופות: 24 שעות</li></ul></div>
</div><div class="bottom"><span>© תדהר אינסטלציה</span><span>הצעת עיצוב מאת אורי · סטודיו לאתרים · תמונות להמחשה (Pexels)</span></div></footer>
<div class="mbar"><a class="cta cta-a" href="tel:0505275451">{ic("phone")}להתקשר</a><a class="cta cta-l" href="{wa(N)}" target="_blank" rel="noopener">{ic("wa")}וואטסאפ</a></div>
"""
    js = f"""
document.getElementById('fgo').addEventListener('click',function(){{var f=picked('ft'),u=picked('fu');WA('{N}','שלום, הגעתי מהאתר. יש לי '+(f[0]||'תקלה')+', דחוף: '+(u[0]||'')+'. אפשר לתאם אינסטלטור?')}});
var r=document.getElementById('thr'),th=document.getElementById('th');r.addEventListener('input',function(){{th.style.setProperty('--cut',r.value+'%')}});
var h=new Date().getHours(),el=document.getElementById('now');el.textContent=(h>=8&&h<20)?'פתוח עכשיו':'מענה לתקלות דחופות';
"""
    return html + tail(js)


# --------------------------------------------------------------------------
# 2) ראם איטום — אלעד. Dark charcoal + amber, full-bleed hero, "where's the leak"
#    diagnosis with a recommended solution, credentials band, work strip.
# --------------------------------------------------------------------------
def reaem():
    P, N = "053-2749984", "972532749984"
    css = """
:root{--bg:#141414;--bg2:#1d1d1d;--ink:#161616;--paper:#f4f1ea;--line:#e2ddd2;--acc:#f2a900;--acc2:#ffc233;--muted:#6b665c}
body{font:400 17px/1.6 Heebo,Arial,sans-serif;color:var(--ink);background:var(--paper)}
h1,h2,h3,.disp{font-family:'Secular One',Heebo,sans-serif;font-weight:400;letter-spacing:-.01em;line-height:1.05}
.cta{border-radius:4px}.cta-a{background:var(--acc);color:#111}.cta-o{border:1.5px solid rgba(255,255,255,.5);color:#fff}.cta-d{background:#111;color:#fff}
.nav{position:absolute;inset:auto 0;z-index:50;color:#fff;transition:background .3s,box-shadow .3s}
.nav.sh{position:fixed;top:0;background:rgba(20,20,20,.96);box-shadow:0 10px 30px -15px rgba(0,0,0,.6)}
.nav .wrap{display:flex;align-items:center;gap:34px;height:84px}
.logo b{display:block;font:400 28px/1 'Secular One'}.logo small{display:block;font-size:13px;opacity:.75;margin-top:2px;letter-spacing:.04em}
.logo b span{color:var(--acc)}
.links{display:flex;gap:26px;font-weight:500}.links a{opacity:.85}.links a:hover{opacity:1;color:var(--acc)}
.nav .cta{margin-inline-start:auto;min-height:48px;padding:0 20px}
.hero{position:relative;min-height:min(92vh,820px);color:#fff;display:flex;align-items:flex-end;isolation:isolate;overflow:hidden;background:#111}
.hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2;transform:scale(1.08);transition:transform 2s cubic-bezier(.2,.7,.2,1)}
.ready .hero img{transform:none}
.hero:before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(0deg,rgba(12,12,12,.95) 8%,rgba(12,12,12,.55) 50%,rgba(12,12,12,.35) 100%)}
.hero .wrap{padding:150px 0 0}
.lic{display:inline-flex;gap:10px;align-items:center;border:1px solid rgba(255,255,255,.3);padding:8px 14px;font-size:14.5px;font-weight:500}
.lic b{color:var(--acc)}
.hero h1{font-size:clamp(46px,7.4vw,108px);margin:20px 0 18px;max-width:13ch}
.hero h1 em{font-style:normal;color:var(--acc)}
.hero .lead{max-width:54ch;font-size:clamp(17px,1.5vw,20px);color:#ddd}
.hero .btns{display:flex;gap:12px;flex-wrap:wrap;margin:30px 0 44px}
.strip{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid rgba(255,255,255,.15)}
.strip div{padding:24px 20px 28px}.strip div+div{border-inline-start:1px solid rgba(255,255,255,.15)}
.strip b{display:block;font:400 38px/1 'Secular One';color:var(--acc)}
.strip span{font-size:15px;color:#ccc}
.sec{padding:110px 0}
.k{font-weight:700;font-size:14px;letter-spacing:.12em;color:#9a7200}
.hd{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:end;margin-bottom:48px}
.hd h2{font-size:clamp(36px,4.4vw,62px);margin-top:10px}
.hd p{color:var(--muted)}
/* diagnosis */
.diag{display:grid;grid-template-columns:340px 1fr;gap:0;background:#fff;border:1px solid var(--line)}
.where{border-inline-end:1px solid var(--line)}
.where button{display:flex;align-items:center;gap:14px;width:100%;padding:22px 24px;border-bottom:1px solid var(--line);font:400 21px 'Secular One';text-align:start;transition:background .2s}
.where button .ico{width:28px;height:28px;color:#9a7200}
.where button[aria-pressed=true]{background:var(--bg);color:#fff}.where button[aria-pressed=true] .ico{color:var(--acc)}
.where button:last-child{border-bottom:0}
.sol{display:grid;grid-template-columns:1fr 1fr}
.sol .txt{padding:44px;display:flex;flex-direction:column}
.sol .lab{font-weight:700;font-size:14px;color:#9a7200;letter-spacing:.06em}
.sol h3{font-size:clamp(30px,3vw,42px);margin:10px 0 14px}
.sol p{color:#4a463f}
.sol ul{list-style:none;margin:20px 0 28px;display:grid;gap:10px}
.sol li{display:flex;gap:10px;font-weight:500}.sol li .ico{color:#9a7200;width:20px;height:20px;margin-top:3px}
.sol .cta{margin-top:auto;align-self:flex-start}
.sol figure{position:relative;min-height:440px}.sol figure img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.fade .txt>*{opacity:0;transform:translateY(8px)}
.sol .txt>*{transition:opacity .3s,transform .3s}
/* credentials */
.cred{background:var(--bg);color:#fff}
.cred .wrap{display:grid;grid-template-columns:1fr 1.1fr;gap:70px;align-items:center}
.cred figure{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.cred figure img{width:100%;aspect-ratio:3/4.4;object-fit:cover}
.cred figure img:nth-child(2){margin-top:60px}
.cred h2{font-size:clamp(36px,4.2vw,58px);margin:12px 0 20px}
.cred p{color:#bdb8ad;margin-bottom:14px}
.badges{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:26px}
.badges div{border:1px solid #333;padding:18px;display:flex;gap:12px;align-items:center}
.badges .ico{width:34px;height:34px;color:var(--acc)}
.badges b{display:block}.badges small{color:#9d988d;font-size:14px}
/* services list */
.list{border-top:2px solid var(--ink)}
.list div{display:grid;grid-template-columns:80px 1fr 1.3fr;gap:30px;padding:26px 0;border-bottom:1px solid var(--line);align-items:baseline;transition:padding .3s}
.list div:hover{padding-inline-start:10px}
.list span{font:400 22px 'Secular One';color:#9a7200}.list h3{font-size:28px}.list p{color:var(--muted)}
.area{background:#fff}
.area .wrap{display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:start}
.area h2{font-size:clamp(34px,4vw,54px);margin:10px 0 18px}
.chips{display:flex;flex-wrap:wrap;gap:10px;margin:20px 0}
.chips span{padding:11px 16px;border:1px solid var(--line);font-weight:700}
.chips span:first-child{background:var(--acc);border-color:var(--acc)}
.hrs div{display:flex;justify-content:space-between;padding:15px 0;border-bottom:1px solid var(--line);font-weight:500}
details{border-bottom:1px solid var(--line)}
summary{display:flex;justify-content:space-between;gap:20px;align-items:center;padding:22px 0;font:400 21px/1.3 'Secular One'}
.pm{width:34px;height:34px;flex:none;border:1.5px solid var(--ink);display:grid;place-items:center;transition:transform .3s,background .2s}
details[open] .pm{transform:rotate(45deg);background:var(--acc);border-color:var(--acc)}
details p{padding:0 0 22px;color:#4a463f;max-width:62ch}
.final{background:var(--acc);color:#111}
.final .wrap{display:flex;justify-content:space-between;align-items:center;gap:40px;padding:80px 0}
.final h2{font-size:clamp(36px,4.6vw,64px);max-width:14ch}
.final .tel{font:400 clamp(40px,5.6vw,76px)/1 'Secular One';display:block;margin-bottom:16px}
footer{background:var(--bg);color:#9d988d;font-size:15px}
footer .wrap{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:40px;padding:64px 0 36px}
footer h4{color:#fff;font:400 19px 'Secular One';margin-bottom:12px}footer li{list-style:none;margin-bottom:8px}
footer .bottom{border-top:1px solid #2a2a2a;padding:18px 0;display:flex;justify-content:space-between;gap:16px;font-size:13.5px;width:min(1220px,100% - 48px);margin-inline:auto}
.mbar{background:rgba(20,20,20,.96)}
@media (max-width:1000px){.links{display:none}.diag{grid-template-columns:1fr}.where{display:flex;overflow-x:auto;border:0;border-bottom:1px solid var(--line);scrollbar-width:none}.where button{flex:none;width:auto;border-bottom:0;border-inline-end:1px solid var(--line);font-size:17px;padding:16px 18px}.sol{grid-template-columns:1fr}.sol figure{min-height:240px;order:-1}.cred .wrap,.area .wrap,.hd{grid-template-columns:1fr}.strip{grid-template-columns:1fr 1fr}.strip div:nth-child(3){border-inline-start:0}.strip div:nth-child(n+3){border-top:1px solid rgba(255,255,255,.15)}}
@media (max-width:600px){.nav .wrap{height:68px}.logo b{font-size:23px}.nav .cta .num{display:none}.nav .cta{min-height:44px;padding:0 14px}
 .hero .wrap{padding-top:120px}.hero h1{font-size:46px}.hero .btns .cta{flex:1}.strip div{padding:18px 12px}.strip b{font-size:30px}
 .sec{padding:72px 0}.sol .txt{padding:26px 20px}.cred figure img:nth-child(2){margin-top:30px}.badges{grid-template-columns:1fr}
 .list div{grid-template-columns:44px 1fr;gap:6px 14px}.list p{grid-column:2}.list h3{font-size:23px}
 .final .wrap{flex-direction:column;align-items:flex-start;padding:64px 0}.final .cta{width:100%}
 footer .wrap{grid-template-columns:1fr;gap:24px}footer .bottom{flex-direction:column}}
"""
    places = [
        ("roof", "גג בטון", "concrete"), ("home", "גג רעפים", "tiles"), ("drop", "מרפסת", "balcony"),
        ("shield", "קיר חיצוני", "wall"), ("pipe", "מקלחת או חדר רטוב", "wet"),
    ]
    btns = "".join(
        f'<button type="button" aria-pressed="{"true" if i == 0 else "false"}" data-k="{k}">{ic(n)}{t}</button>'
        for i, (n, t, k) in enumerate(places))
    html = head("ראם איטום ושיקום מבנים — קבלן רשום 35193 · אלעד",
                "איטום גגות, מרפסות וקירות, שיקום מבנים ואיתור נזילות. קבלן רשום ואוטם מוסמך, דור שלישי באיטום.",
                "family=Secular+One&family=Heebo:wght@400;500;700", css)
    html += f"""
<div class="demo">הצעה לעיצוב מחדש של האתר של <b>ראם איטום ושיקום מבנים</b> · זה עדיין לא האתר הרשמי</div>
<header class="nav"><div class="wrap">
  <a class="logo" href="#top"><b>רא<span>ם</span></b><small>איטום ושיקום מבנים</small></a>
  <nav class="links"><a href="#diag">איפה דולף?</a><a href="#svc">שירותים</a><a href="#about">מי אנחנו</a><a href="#area">אזורים</a><a href="#faq">שאלות</a></nav>
  <a class="cta cta-a" href="tel:0532749984">{ic("phone")}<span class="num t">{P}</span><span>להתקשר</span></a>
</div></header>
<main id="top">
<section class="hero">
  <img src="img/hero.jpg" alt="איש איטום פורש יריעת איטום על גג שטוח" fetchpriority="high">
  <div class="wrap">
    <div class="h-in">
      <span class="lic">קבלן רשום <b class="t">35193</b> · אוטם מוסמך · דור שלישי</span>
      <h1>נזילה מהגג? <em>עוצרים אותה בשורש.</em></h1>
      <p class="lead">איטום גגות, מרפסות וקירות, שיקום מבנים ואיתור נזילות. רק מערכות עם תו תקן ישראלי, עם אחריות ושקיפות מלאה מהייעוץ ועד הביצוע.</p>
      <div class="btns"><a class="cta cta-a" href="tel:0532749984">{ic("phone")}לייעוץ ולהצעת מחיר</a><a class="cta cta-o" href="{wa(N)}" target="_blank" rel="noopener">{ic("wa")}לשלוח תמונה של הנזילה</a></div>
    </div>
    <div class="strip">
      <div><b>5.0 ★</b><span>22 דירוגים בדפי זהב</span></div>
      <div><b>15+</b><span>שנות ניסיון</span></div>
      <div><b>דור 3</b><span>משפחת אנשי איטום</span></div>
      <div><b>ת״י</b><span>מערכות בתו תקן בלבד</span></div>
    </div>
  </div>
</section>

<section class="sec" id="diag"><div class="wrap">
  <div class="hd rv"><div><span class="k">איפה דולף?</span><h2>כל נזילה — פתרון אחר.</h2></div><p>בוחרים איפה רואים את הרטיבות, ומקבלים הסבר קצר על מה שבדרך כלל עושים. בסוף מגיעים, בודקים ונותנים הצעה מסודרת.</p></div>
  <div class="diag rv">
    <div class="where" id="where" data-pick>{btns}</div>
    <div class="sol" id="sol">
      <div class="txt"><span class="lab" id="s-lab"></span><h3 id="s-h"></h3><p id="s-p"></p><ul id="s-ul"></ul><a class="cta cta-d" id="s-cta" href="#" target="_blank" rel="noopener">{ic("wa")}<span>לבדיקה ולהצעת מחיר</span></a></div>
      <figure><img id="s-img" src="img/flat.jpg" alt=""></figure>
    </div>
  </div>
</div></section>

<section class="sec cred" id="about"><div class="wrap">
  <figure class="rv"><img src="img/torch.jpg" alt="ריתוך יריעת איטום בלהבה" loading="lazy"><img src="img/work.jpg" alt="עבודת איטום על גג" loading="lazy"></figure>
  <div class="rv">
    <span class="k" style="color:var(--acc)">מי אנחנו</span>
    <h2>סיני בן דוד. שלושה דורות של איטום.</h2>
    <p>ראם הוקמה על ידי סיני בן דוד, קבלן רשום ואוטם מוסמך, בן ונכד לאנשי איטום. מאחוריו יותר מ־15 שנות ניסיון באיטום.</p>
    <p>הוא נוכח בשטח בכל עבודה, עובד רק עם מערכות בעלות תו תקן ישראלי, ומציג בכל עת רישיון, תעודות וביטוחים.</p>
    <div class="badges">
      <div>{ic("award")}<span><b>קבלן רשום <span class="t">35193</span></b><small>רשם הקבלנים</small></span></div>
      <div>{ic("shield")}<span><b>אוטם מוסמך</b><small>תעודות וביטוחים</small></span></div>
      <div>{ic("check")}<span><b>תו תקן ישראלי</b><small>בכל מערכת איטום</small></span></div>
      <div>{ic("star")}<span><b>5.0 בדפי זהב</b><small>22 דירוגים</small></span></div>
    </div>
  </div>
</div></section>

<section class="sec" id="svc"><div class="wrap">
  <div class="hd rv"><div><span class="k">השירותים</span><h2>מהגג ועד המרתף.</h2></div><p>לבתים פרטיים ולבניינים משותפים.</p></div>
  <div class="list rv">
    <div><span>01</span><h3>איטום גגות</h3><p>גגות בטון, רעפים ומשטחים, ביריעות ובחומרים בתו תקן.</p></div>
    <div><span>02</span><h3>איטום מרפסות</h3><p>הפתרון לנזילה שמגיעה לדירה שמתחת.</p></div>
    <div><span>03</span><h3>איטום קירות חוץ</h3><p>נגד רטיבות, עובש וחדירת מים בחורף.</p></div>
    <div><span>04</span><h3>איתור נזילות</h3><p>מוצאים את המקור לפני שמאטמים, כדי שהבעיה לא תחזור.</p></div>
    <div><span>05</span><h3>שיקום מבנים</h3><p>תיקון בטון, שיקום חזיתות ומרזבים.</p></div>
    <div><span>06</span><h3>הלבנת גגות ובידוד</h3><p>גג קריר יותר בקיץ וחיסכון בחשמל.</p></div>
  </div>
</div></section>

<section class="sec area" id="area"><div class="wrap">
  <div class="rv"><span class="k">אזורי שירות</span><h2>אלעד, פתח תקווה והסביבה.</h2><div class="chips"><span>אלעד</span><span>פתח תקווה</span><span>והסביבה</span></div><p style="color:var(--muted)">רבי חייא 18, אלעד.</p></div>
  <div class="rv"><div class="hrs"><div><span>ראשון – חמישי</span><b>24 שעות</b></div><div><span>שישי</span><span class="t">6:00–13:00</span></div><div><span>שבת</span><span>סגור</span></div></div>
    <div style="margin-top:30px" id="faq">{faq([("כמה זמן לוקח איטום גג?", "תלוי בגודל הגג ובמצבו. אחרי בדיקה בשטח מקבלים הצעה מסודרת עם לוח זמנים."),
        ("מה ההבדל בין איטום לאיתור נזילה?", "קודם מאתרים את מקור המים, ורק אז מאטמים. ככה לא משלמים על איטום שלא פותר את הבעיה."),
        ("יש אחריות?", "כן. עובדים רק עם מערכות בתו תקן ישראלי, עם אחריות ושקיפות מלאה."),
        ("אפשר לראות רישיון וביטוח?", "תמיד. סיני מציג רישיון קבלן, תעודות וביטוחים לכל לקוח.")])}</div></div>
</div></section>

<section class="final"><div class="wrap rv">
  <h2>החורף בדרך. הגג מוכן?</h2>
  <div><a class="tel t" href="tel:0532749984">{P}</a><a class="cta cta-d" href="{wa(N, "שלום סיני, הגעתי מהאתר. אשמח לבדיקת איטום")}" target="_blank" rel="noopener">{ic("wa")}לתאם בדיקה</a></div>
</div></section>
</main>
<footer><div class="wrap">
  <div><a class="logo" href="#top" style="color:#fff"><b>רא<span>ם</span></b><small>איטום ושיקום מבנים</small></a><p style="margin-top:14px;max-width:34ch">קבלן רשום 35193. איטום גגות, מרפסות וקירות ושיקום מבנים.</p></div>
  <div><h4>יצירת קשר</h4><ul><li><a class="t" href="tel:0532749984">{P}</a></li><li><a href="mailto:officereaem@gmail.com">officereaem@gmail.com</a></li><li>רבי חייא 18, אלעד</li></ul></div>
  <div><h4>שעות</h4><ul><li>א׳–ה׳: 24 שעות</li><li>ו׳ <span class="t">6:00–13:00</span></li></ul></div>
</div><div class="bottom"><span>© ראם איטום ושיקום מבנים</span><span>הצעת עיצוב מאת אורי · סטודיו לאתרים · תמונות להמחשה (Pexels)</span></div></footer>
<div class="mbar"><a class="cta cta-a" href="tel:0532749984">{ic("phone")}להתקשר</a><a class="cta cta-o" href="{wa(N)}" target="_blank" rel="noopener">{ic("wa")}וואטסאפ</a></div>
"""
    js = f"""
var S={{concrete:{{lab:'גג בטון',h:'יריעות ביטומניות או ציפוי איטום',p:'בגג בטון שטוח, מים עומדים וסדקים הם הסיבה הנפוצה לנזילה לתקרה. אחרי ניקוי והכנה מיישמים מערכת איטום בתו תקן, ולפי הצורך גם הלבנה.',l:['בדיקת שיפועים וניקוז','הכנת שטח ותיקון סדקים','יריעות או ציפוי לפי סוג הגג'],img:'img/flat.jpg'}},
tiles:{{lab:'גג רעפים',h:'תיקון רעפים ואיטום מתחת',p:'ברעפים, הנזילה מגיעה בדרך כלל מרעף שבור, מחיבור לקיר או מהמרזב. מאתרים את הנקודה, מחליפים ומאטמים.',l:['החלפת רעפים שבורים','איטום חיבורים וארובות','ניקוי ותיקון מרזבים'],img:'img/tiles.jpg'}},
balcony:{{lab:'מרפסת',h:'איטום מרפסת בלי לחכות לנזק',p:'רטיבות בתקרה של השכן מתחת? לרוב זה איטום מרפסת שהתיישן. בודקים, ולפי המצב מאטמים מעל הריצוף או מתחתיו.',l:['איתור מקור הרטיבות','איטום מעל ריצוף קיים כשאפשר','טיפול בפינות ובספים'],img:'img/work.jpg'}},
wall:{{lab:'קיר חיצוני',h:'איטום קירות חוץ',p:'כתמי רטיבות ועובש בצד הפנימי של קיר חיצוני מגיעים מסדקים ומחדירת מים בגשם. מטפלים מבחוץ, במקור.',l:['סגירת סדקים','ציפוי איטום לקיר','שיקום טיח וחזית לפי הצורך'],img:'img/torch.jpg'}},
wet:{{lab:'מקלחת או חדר רטוב',h:'איתור נזילה ואיטום חדר רטוב',p:'רטיבות ליד המקלחת יכולה להגיע מאיטום שנפגע או מצנרת. קודם מאתרים, ואז מתקנים רק את מה שצריך.',l:['איתור מקור המים','איטום רצפה וקירות רטובים','תיקון ממוקד בלי שיפוץ מיותר'],img:'img/hero.jpg'}}}};
var sol=document.getElementById('sol');
function show(k,a){{var x=S[k];function f(){{document.getElementById('s-lab').textContent=x.lab;document.getElementById('s-h').textContent=x.h;document.getElementById('s-p').textContent=x.p;document.getElementById('s-ul').innerHTML=x.l.map(function(s){{return '<li><svg class="ico"><use href="#i-check"/></svg>'+s+'</li>'}}).join('');var im=document.getElementById('s-img');im.src=x.img;im.alt=x.lab;document.getElementById('s-cta').href='https://wa.me/{N}?text='+encodeURIComponent('שלום סיני, הגעתי מהאתר. יש לי נזילה ב'+x.lab+'. אפשר לתאם בדיקה?');sol.classList.remove('fade')}}if(a){{sol.classList.add('fade');setTimeout(f,200)}}else f()}}
show('concrete');document.getElementById('where').addEventListener('pick',function(e){{show(e.detail.dataset.k,1)}});
"""
    return html + tail(js)


# --------------------------------------------------------------------------
# 3) קירור רחמים — חולון. Ice white + navy + red, split hero with portrait,
#    symptom checker with brand select and a quick tip, workshop-style trust.
# --------------------------------------------------------------------------
def rahamim():
    P, P2, N = "052-2502821", "03-5031143", "972522502821"
    css = """
:root{--ink:#0d2233;--navy:#0b3954;--ice:#eef6fb;--line:#d7e6ef;--red:#e63946;--acc:#e63946;--muted:#5b7080}
body{font:400 17px/1.6 Assistant,Arial,sans-serif;color:var(--ink);background:#fff}
h1,h2,h3{font-family:Heebo,Arial,sans-serif;font-weight:900;letter-spacing:-.025em;line-height:1.02}
.cta{border-radius:999px}.cta-r{background:var(--red);color:#fff;box-shadow:0 12px 26px -14px rgba(230,57,70,.9)}.cta-n{background:var(--navy);color:#fff}.cta-l{background:#fff;color:var(--navy);border:1.5px solid var(--line)}
.nav{position:sticky;top:0;z-index:50;background:rgba(255,255,255,.96);backdrop-filter:blur(10px);transition:box-shadow .3s}
.nav.sh{box-shadow:0 10px 30px -20px rgba(11,57,84,.6)}
.nav .wrap{display:flex;align-items:center;gap:30px;height:80px}
.logo{display:flex;align-items:center;gap:12px}
.logo .m{width:46px;height:46px;border-radius:50%;background:var(--ice);color:var(--navy);display:grid;place-items:center;border:2px solid var(--navy)}
.logo b{display:block;font:900 23px/1 Heebo;color:var(--navy)}.logo small{display:block;font-size:13px;color:var(--muted);margin-top:3px}
.links{display:flex;gap:24px;font-weight:600}.links a:hover{color:var(--red)}
.phs{margin-inline-start:auto;display:flex;gap:10px;align-items:center}
.phs .o{font-weight:700;color:var(--navy)}
.hero{background:var(--ice);overflow:hidden}
.hero .wrap{display:grid;grid-template-columns:1.15fr .85fr;gap:50px;align-items:center;min-height:620px}
.since{display:inline-flex;align-items:center;gap:12px;font-weight:700;color:var(--navy)}
.since b{font:900 15px Heebo;background:var(--navy);color:#fff;border-radius:999px;padding:5px 12px}
.hero h1{font-size:clamp(44px,6vw,86px);color:var(--navy);margin:20px 0 18px}
.hero h1 em{font-style:normal;color:var(--red)}
.hero .lead{max-width:50ch;font-size:clamp(17px,1.5vw,20px);color:#365063}
.hero .btns{display:flex;gap:12px;flex-wrap:wrap;margin-top:30px}
.brands{margin-top:34px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:14.5px;color:var(--muted)}
.brands span{background:#fff;border:1px solid var(--line);border-radius:999px;padding:6px 12px;font-weight:700;color:var(--navy)}
.port{position:relative;align-self:stretch}
.port img{position:absolute;inset:40px 0 0;width:100%;height:calc(100% - 40px);object-fit:cover;object-position:50% 30%;border-radius:200px 200px 0 0;transform:translateY(30px);opacity:.001;transition:transform 1.4s cubic-bezier(.2,.7,.2,1),opacity 1s}
.ready .port img{transform:none;opacity:1}
.port .badge{position:absolute;top:90px;inset-inline-start:-30px;background:#fff;border-radius:20px;padding:18px 20px;box-shadow:0 26px 50px -26px rgba(11,57,84,.6);text-align:center}
.port .badge b{display:block;font:900 44px/1 Heebo;color:var(--red)}.port .badge span{font-weight:700;color:var(--navy);font-size:14px}
.sec{padding:100px 0}
.k{font-weight:800;font-size:14px;letter-spacing:.1em;color:var(--red)}
.hd{text-align:center;max-width:720px;margin:0 auto 46px}
.hd h2{font-size:clamp(34px,4.2vw,58px);color:var(--navy);margin:10px 0 14px}.hd p{color:var(--muted)}
/* symptom checker */
.chk{display:grid;grid-template-columns:1.25fr 1fr;gap:22px}
.sym{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.sym button{background:var(--ice);border:2px solid transparent;border-radius:20px;padding:22px 16px;display:flex;flex-direction:column;gap:10px;align-items:center;text-align:center;font-weight:800;color:var(--navy);transition:border-color .2s,background .2s,transform .2s}
.sym button:hover{transform:translateY(-2px)}
.sym button .em{font-size:30px;line-height:1}
.sym button[aria-pressed=true]{background:#fff;border-color:var(--red);box-shadow:0 18px 40px -26px rgba(230,57,70,.8)}
.tip{background:var(--navy);color:#fff;border-radius:24px;padding:32px;display:flex;flex-direction:column}
.tip .lab{font-weight:800;color:#ff8a93;font-size:14px;letter-spacing:.06em}
.tip h3{font-size:30px;margin:10px 0 12px}
.tip p{color:#c4d6e2}
.tip label{display:block;font-weight:700;margin:20px 0 8px;font-size:15px}
.tip select{width:100%;height:52px;border-radius:14px;border:0;padding:0 14px;font-weight:700;color:var(--navy);background:#fff}
.tip .cta{margin-top:18px;width:100%}
.tip small{display:block;margin-top:12px;color:#8fb0c4;font-size:13.5px;text-align:center}
.fade .tip-t>*{opacity:0}.tip-t>*{transition:opacity .25s}
/* promise */
.prom{background:var(--navy);color:#fff}
.prom .wrap{display:grid;grid-template-columns:repeat(3,1fr);gap:0}
.prom div{padding:44px 34px;border-inline-start:1px solid rgba(255,255,255,.14)}
.prom div:first-child{border:0}
.prom .ico{width:40px;height:40px;color:#ff8a93}
.prom h3{font-size:26px;margin:16px 0 8px}.prom p{color:#b8cfdd}
/* gallery */
.gal{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:14px;height:520px}
.gal img{width:100%;height:100%;object-fit:cover;border-radius:24px}
.gal .q{background:var(--ice);border-radius:24px;padding:34px;display:flex;flex-direction:column;justify-content:flex-end}
.gal .q b{font:900 64px/1 Heebo;color:var(--red)}.gal .q p{font:800 22px/1.3 Heebo;color:var(--navy);margin-top:12px}
.area{background:var(--ice)}
.area .wrap{display:grid;grid-template-columns:1fr 1fr;gap:50px;align-items:center}
.area h2{font-size:clamp(34px,4vw,54px);color:var(--navy);margin:10px 0 18px}
.chips{display:flex;flex-wrap:wrap;gap:10px}
.chips span{padding:12px 18px;border-radius:999px;background:#fff;font-weight:800;color:var(--navy)}
.cards{display:grid;gap:12px}
.cards a{display:flex;align-items:center;gap:16px;background:#fff;border-radius:20px;padding:20px 22px;font-weight:800;color:var(--navy)}
.cards a .ico{width:46px;height:46px;padding:11px;border-radius:50%;background:var(--red);color:#fff}
.cards small{display:block;font-weight:500;color:var(--muted);font-size:14px}
.cards .big{font:900 24px Heebo;direction:ltr;unicode-bidi:isolate}
.faq .wrap{max-width:820px}
details{border-bottom:1px solid var(--line)}
summary{display:flex;justify-content:space-between;gap:20px;align-items:center;padding:22px 0;font:800 19px/1.35 Heebo;color:var(--navy)}
.pm{width:34px;height:34px;flex:none;border-radius:50%;background:var(--ice);display:grid;place-items:center;transition:transform .3s,background .2s}
details[open] .pm{transform:rotate(45deg);background:var(--red);color:#fff}
details p{padding:0 0 22px;color:#3d5464;max-width:62ch}
.final{text-align:center;background:linear-gradient(180deg,#fff,var(--ice))}
.final h2{font-size:clamp(38px,5vw,70px);color:var(--navy)}
.final .tel{display:block;font:900 clamp(44px,7vw,94px)/1 Heebo;color:var(--red);margin:20px 0 26px}
.final .btns{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
footer{background:var(--ink);color:#9fb4c3;font-size:15px}
footer .wrap{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:40px;padding:64px 0 36px}
footer h4{color:#fff;font:800 17px Heebo;margin-bottom:12px}footer li{list-style:none;margin-bottom:8px}
footer .bottom{border-top:1px solid #1d3547;padding:18px 0;display:flex;justify-content:space-between;gap:16px;font-size:13.5px;width:min(1220px,100% - 48px);margin-inline:auto}
.mbar{background:rgba(13,34,51,.96)}
@media (max-width:1000px){.links,.phs .o{display:none}.hero .wrap{grid-template-columns:1fr;min-height:0;padding-top:46px}.port{height:420px}.port .badge{inset-inline-start:10px}.chk,.area .wrap{grid-template-columns:1fr}.prom .wrap{grid-template-columns:1fr}.prom div{border-inline-start:0;border-top:1px solid rgba(255,255,255,.14)}.prom div:first-child{border:0}.gal{grid-template-columns:1fr 1fr;height:auto}.gal img{aspect-ratio:3/4}.gal .q{grid-column:span 2}}
@media (max-width:600px){.nav .wrap{height:68px;gap:10px}.logo b{font-size:20px}.logo .m{width:40px;height:40px}.phs .cta{min-height:44px;padding:0 14px;font-size:15px}
 .hero h1{font-size:46px}.hero .btns .cta{flex:1}.port{height:360px}.port .badge{top:60px;padding:12px 14px}.port .badge b{font-size:34px}
 .sec{padding:70px 0}.sym{grid-template-columns:1fr 1fr}.tip{padding:24px}
 footer .wrap{grid-template-columns:1fr;gap:24px}footer .bottom{flex-direction:column}}
"""
    syms = [("🌡️", "המקרר לא מקרר", "warm"), ("🧊", "המקפיא לא מקפיא", "freezer"), ("🔊", "רעש חזק", "noise"),
            ("💧", "מים על הרצפה", "water"), ("❄️", "קרח בתא המקרר", "ice"), ("⚡", "לא נדלק בכלל", "power")]
    symb = "".join(
        f'<button type="button" aria-pressed="{"true" if i == 0 else "false"}" data-k="{k}" data-v="{t}"><span class="em" aria-hidden="true">{e}</span>{t}</button>'
        for i, (e, t, k) in enumerate(syms))
    brands = ["אמנה", "GE", "ווירפול", "ווסטינגהאוס", "אמקור", "תדיראן"]
    html = head("קירור רחמים — תיקון מקררים ומזגנים בחולון · 30+ שנה",
                "תיקון מקררים, מקפיאים ומזגנים בחולון ובכל גוש דן. חלפים מקוריים ואחריות על התיקון. יותר מ־30 שנות ניסיון.",
                "family=Heebo:wght@500;700;800;900&family=Assistant:wght@400;600;700", css)
    html += f"""
<div class="demo">הצעה לעיצוב מחדש של האתר של <b>קירור רחמים</b> · זה עדיין לא האתר הרשמי</div>
<header class="nav"><div class="wrap">
  <a class="logo" href="#top"><span class="m">{ic("snow")}</span><span><b>קירור רחמים</b><small>מקררים · מקפיאים · מזגנים</small></span></a>
  <nav class="links"><a href="#chk">מה קרה?</a><a href="#why">למה אנחנו</a><a href="#area">אזורים</a><a href="#faq">שאלות</a></nav>
  <div class="phs"><a class="o t" href="tel:035031143">{P2}</a><a class="cta cta-r" href="tel:0522502821">{ic("phone")}להתקשר</a></div>
</div></header>
<main id="top">
<section class="hero"><div class="wrap">
  <div class="h-in">
    <span class="since"><b>30+ שנה</b>מתקנים מקררים בחולון</span>
    <h1>המקרר הפסיק לקרר? <em>רחמים כבר בדרך.</em></h1>
    <p class="lead">תיקון מקררים, מקפיאים ומזגנים מכל הסוגים, עם חלפים מקוריים ואחריות על התיקון ועל החלפים. בלי מוקד: מדברים ישירות עם הטכנאי.</p>
    <div class="btns"><a class="cta cta-r" href="tel:0522502821">{ic("phone")}<span class="t">{P}</span></a><a class="cta cta-l" href="{wa(N)}" target="_blank" rel="noopener">{ic("wa")}וואטסאפ לרחמים</a></div>
    <div class="brands">מתקנים: {''.join(f'<span>{b}</span>' for b in brands)}<span>ועוד</span></div>
  </div>
  <div class="port"><img src="img/hero.jpg" alt="טכנאי מתקן מכשיר חשמלי ביתי" fetchpriority="high"><div class="badge"><b>30+</b><span>שנות ניסיון</span></div></div>
</div></section>

<section class="sec" id="chk"><div class="wrap">
  <div class="hd rv"><span class="k">בדיקה מהירה</span><h2>מה המקרר עושה?</h2><p>בוחרים מה קורה, ומקבלים טיפ ראשון שאפשר לבדוק לבד. לא עזר? שולחים לרחמים הודעה מוכנה.</p></div>
  <div class="chk">
    <div class="sym rv" id="sym" data-pick>{symb}</div>
    <div class="tip rv" id="tip">
      <div class="tip-t"><span class="lab">מה אפשר לבדוק לפני שמתקשרים</span><h3 id="t-h"></h3><p id="t-p"></p></div>
      <label for="brand">איזה מותג?</label>
      <select id="brand">{''.join(f'<option>{b}</option>' for b in brands)}<option>מותג אחר</option></select>
      <button class="cta cta-r" type="button" id="tgo">{ic("wa")}לשלוח לרחמים בוואטסאפ</button>
      <small>או בטלפון: <a class="t" href="tel:0522502821" style="color:#fff;font-weight:700">{P}</a></small>
    </div>
  </div>
</div></section>

<section class="prom" id="why"><div class="wrap">
  <div class="rv">{ic("shield")}<h3>אחריות</h3><p>על התיקון ועל החלפים שהוחלפו.</p></div>
  <div class="rv">{ic("wrench")}<h3>חלפים מקוריים</h3><p>רק חלקים מקוריים, כדי שהמקרר יחזיק עוד שנים.</p></div>
  <div class="rv">{ic("chat")}<h3>בלי מוקד</h3><p>מדברים ישירות עם הטכנאי שמגיע אליכם.</p></div>
</div></section>

<section class="sec"><div class="wrap">
  <div class="gal">
    <div class="q rv"><b>30+</b><p>שנים של תיקוני מקררים ומזגנים בחולון ובגוש דן.</p></div>
    <img class="rv" src="img/freezer.jpg" alt="תיקון מקפיא" loading="lazy">
    <img class="rv" src="img/gas.jpg" alt="טכנאי קירור עם ציוד גז" loading="lazy">
  </div>
</div></section>

<section class="sec area" id="area"><div class="wrap">
  <div class="rv"><span class="k">אזורי שירות</span><h2>כל גוש דן.</h2><div class="chips"><span>חולון</span><span>בת ים</span><span>תל אביב</span><span>ראשון לציון</span><span>רמת גן</span><span>גבעתיים</span></div><p style="color:var(--muted);margin-top:18px">יהושע חנקין 118, חולון.</p></div>
  <div class="cards rv">
    <a href="tel:0522502821">{ic("phone")}<span><small>נייד — רחמים</small><span class="big">{P}</span></span></a>
    <a href="tel:035031143">{ic("home")}<span><small>משרד</small><span class="big">{P2}</span></span></a>
    <a href="{wa(N)}" target="_blank" rel="noopener">{ic("wa")}<span><small>אפשר לשלוח תמונה של המדבקה</small>וואטסאפ</span></a>
  </div>
</div></section>

<section class="sec faq" id="faq"><div class="wrap">
  <div class="hd rv" style="margin-bottom:20px"><span class="k">שאלות נפוצות</span><h2>לפני שמתקשרים.</h2></div>
  {faq([("שווה לתקן או לקנות מקרר חדש?", "ברוב המקרים תיקון זול בהרבה. רחמים יגיד לכם ביושר אם התיקון משתלם."),
        ("אילו מותגים אתם מתקנים?", "אמנה, GE, ווירפול, ווסטינגהאוס, אמקור, תדיראן ועוד, וגם מזגנים מכל הסוגים."),
        ("יש אחריות על התיקון?", "כן. אחריות על התיקון ועל החלפים, וחלפים מקוריים בלבד."),
        ("לאן אתם מגיעים?", "חולון וכל גוש דן: בת ים, תל אביב, ראשון לציון, רמת גן, גבעתיים ועוד.")])}
</div></section>

<section class="sec final"><div class="wrap rv">
  <h2>האוכל מתחמם. בואו נתקן.</h2>
  <a class="tel t" href="tel:0522502821">{P}</a>
  <div class="btns"><a class="cta cta-r" href="tel:0522502821">{ic("phone")}להתקשר לרחמים</a><a class="cta cta-n" href="{wa(N)}" target="_blank" rel="noopener">{ic("wa")}וואטסאפ</a></div>
</div></section>
</main>
<footer><div class="wrap">
  <div><a class="logo" href="#top"><span class="m">{ic("snow")}</span><span><b style="color:#fff">קירור רחמים</b><small>מקררים · מקפיאים · מזגנים</small></span></a><p style="margin-top:14px;max-width:34ch">תיקון מקררים ומזגנים בחולון ובגוש דן, יותר מ־30 שנה.</p></div>
  <div><h4>יצירת קשר</h4><ul><li><a class="t" href="tel:0522502821">{P}</a></li><li><a class="t" href="tel:035031143">{P2}</a></li><li><a href="mailto:rahamim535@walla.co.il">rahamim535@walla.co.il</a></li></ul></div>
  <div><h4>כתובת</h4><ul><li>יהושע חנקין 118, חולון</li><li>שירות בכל גוש דן</li></ul></div>
</div><div class="bottom"><span>© קירור רחמים</span><span>הצעת עיצוב מאת אורי · סטודיו לאתרים · תמונות להמחשה (Pexels)</span></div></footer>
<div class="mbar"><a class="cta cta-r" href="tel:0522502821">{ic("phone")}להתקשר</a><a class="cta cta-l" href="{wa(N)}" target="_blank" rel="noopener">{ic("wa")}וואטסאפ</a></div>
"""
    js = f"""
var T={{warm:['קודם כל: האוויר זורם?','בודקים שהתרמוסטט לא הוזז, שהמקרר לא צמוד מדי לקיר ושהגומי בדלת אוטם. אם עדיין חם אחרי כמה שעות, כנראה צריך טכנאי.'],
freezer:['המקפיא חם והמקרר בסדר?','לפעמים זה הצטברות קרח שחוסמת את האוורור. אם יש הרבה קרח על הדופן האחורית, זו בדרך כלל תקלה בהפשרה.'],
noise:['רעש חדש שלא היה קודם','בודקים שהמקרר מאוזן ולא נוגע בקיר או בארון. רעש חזק ומתמשך מהמנוע או מהמאוורר דורש בדיקה.'],
water:['מים מתחת למקרר','לרוב זה צינור ניקוז סתום או מגש ניקוז. מנגבים, ואם זה חוזר, כדאי לקרוא לטכנאי לפני שהריצוף נפגע.'],
ice:['קרח בתוך תא המקרר','סימן לבעיה בניקוז או באטימות הדלת. בודקים שהדלת נסגרת עד הסוף.'],
power:['המקרר לא נדלק בכלל','בודקים את השקע עם מכשיר אחר ואת הפקק בלוח. אם יש חשמל והמקרר שקט, צריך טכנאי.']}};
var tip=document.getElementById('tip');
function sh(k,a){{var x=T[k];function f(){{document.getElementById('t-h').textContent=x[0];document.getElementById('t-p').textContent=x[1];tip.classList.remove('fade')}}if(a){{tip.classList.add('fade');setTimeout(f,180)}}else f()}}
sh('warm');document.getElementById('sym').addEventListener('pick',function(e){{sh(e.detail.dataset.k,1)}});
document.getElementById('tgo').addEventListener('click',function(){{var s=picked('sym')[0]||'תקלה';WA('{N}','שלום רחמים, הגעתי מהאתר. יש לי מקרר '+document.getElementById('brand').value+' — '+s+'. אפשר לתאם תיקון?')}});
"""
    return html + tail(js)


# --------------------------------------------------------------------------
# 4) אלמוג בן חמו — כרמיאל. Navy + orange, full-bleed hero, four-trade tabs
#    ("one pro for the whole house"), job-type quick request.
# --------------------------------------------------------------------------
def almog():
    P, N = "050-7996583", "972507996583"
    css = """
:root{--ink:#101828;--navy:#14213d;--navy2:#1e3160;--sand:#f6f3ee;--line:#e4ddd2;--acc:#fca311;--acc2:#ffb733;--muted:#5d6676}
body{font:400 17px/1.6 Heebo,Arial,sans-serif;color:var(--ink);background:var(--sand)}
h1,h2,h3{font-family:Rubik,Heebo,sans-serif;font-weight:800;letter-spacing:-.02em;line-height:1.04}
.cta{border-radius:8px}.cta-a{background:var(--acc);color:#111}.cta-n{background:var(--navy);color:#fff}.cta-o{border:1.5px solid rgba(255,255,255,.55);color:#fff}
.nav{position:sticky;top:0;z-index:50;background:var(--navy);color:#fff;transition:box-shadow .3s}
.nav.sh{box-shadow:0 12px 30px -16px rgba(0,0,0,.6)}
.nav .wrap{display:flex;align-items:center;gap:32px;height:74px}
.logo{display:flex;align-items:center;gap:12px}
.logo .m{width:42px;height:42px;border-radius:8px;background:var(--acc);color:var(--navy);display:grid;place-items:center;font:800 20px Rubik}
.logo b{display:block;font:800 21px/1 Rubik}.logo small{display:block;font-size:13px;opacity:.7;margin-top:3px}
.links{display:flex;gap:24px;font-weight:500;opacity:.9}.links a:hover{color:var(--acc)}
.nav .cta{margin-inline-start:auto;min-height:46px;padding:0 18px}
.hero{position:relative;color:#fff;min-height:min(84vh,760px);display:flex;align-items:center;isolation:isolate;overflow:hidden}
.hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:60% 40%;z-index:-2;transform:scale(1.07);transition:transform 1.8s cubic-bezier(.2,.7,.2,1)}
.ready .hero img{transform:none}
.hero:before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(270deg,rgba(20,33,61,.96) 0%,rgba(20,33,61,.82) 42%,rgba(20,33,61,.2) 80%)}
.hero .wrap{padding:80px 0}
.eye{display:inline-flex;gap:10px;align-items:center;font-weight:700;color:var(--acc);font-size:15px}
.hero h1{font-size:clamp(44px,6.4vw,92px);margin:16px 0 18px;max-width:11ch}
.hero h1 em{font-style:normal;color:var(--acc)}
.hero .lead{max-width:48ch;color:#d5dcea;font-size:clamp(17px,1.5vw,20px)}
.hero .btns{display:flex;gap:12px;flex-wrap:wrap;margin-top:30px}
.four{display:flex;gap:10px;flex-wrap:wrap;margin-top:34px}
.four span{display:inline-flex;gap:8px;align-items:center;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);border-radius:8px;padding:9px 13px;font-weight:600;font-size:15px}
.four .ico{width:18px;height:18px;color:var(--acc)}
.rate{position:absolute;inset-inline-end:max(24px,calc((100% - 1220px)/2));bottom:40px;background:#fff;color:var(--ink);border-radius:14px;padding:18px 22px;display:flex;gap:14px;align-items:center;box-shadow:0 30px 60px -30px rgba(0,0,0,.6)}
.rate b{font:800 40px/1 Rubik;color:var(--navy)}.rate .st{color:var(--acc);letter-spacing:2px}.rate small{display:block;color:var(--muted);font-size:13.5px}
.sec{padding:100px 0}
.k{font-weight:700;font-size:14px;letter-spacing:.1em;color:#b9740a}
.hd h2{font-size:clamp(34px,4.2vw,58px);color:var(--navy);margin:10px 0 14px;max-width:16ch}
.hd{margin-bottom:40px}.hd p{color:var(--muted);max-width:52ch}
/* trade tabs */
.tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:14px}
.tabs button{background:#fff;border:1.5px solid var(--line);border-radius:12px;padding:18px;display:flex;gap:12px;align-items:center;font:700 18px Rubik;color:var(--navy);transition:all .2s}
.tabs button .ico{width:30px;height:30px;padding:6px;border-radius:8px;background:var(--sand);color:var(--navy2)}
.tabs button[aria-pressed=true]{background:var(--navy);border-color:var(--navy);color:#fff}
.tabs button[aria-pressed=true] .ico{background:var(--acc);color:var(--navy)}
.pane{display:grid;grid-template-columns:1fr 1fr;background:#fff;border-radius:16px;overflow:hidden;min-height:460px}
.pane figure{position:relative}.pane figure img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .35s}
.pane .txt{padding:44px;display:flex;flex-direction:column}
.pane h3{font-size:clamp(30px,3vw,42px);color:var(--navy)}
.pane p{color:#475163;margin:12px 0 18px}
.pane ul{list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:10px 18px;margin-bottom:26px}
.pane li{display:flex;gap:8px;font-weight:600}.pane li .ico{width:20px;height:20px;color:#b9740a;margin-top:3px}
.pane .cta{margin-top:auto;align-self:flex-start}
.fade .txt>*,.fade figure img{opacity:0}.pane .txt>*{transition:opacity .3s}
.cert{background:var(--navy);color:#fff}
.cert .wrap{display:grid;grid-template-columns:.9fr 1.1fr;gap:70px;align-items:center}
.cert img{border-radius:16px;aspect-ratio:4/5;object-fit:cover;width:100%}
.cert h2{font-size:clamp(34px,4vw,54px);margin:12px 0 18px}
.cert p{color:#c3cbdc;margin-bottom:12px}
.cert blockquote{border-inline-start:4px solid var(--acc);padding-inline-start:18px;font:700 22px/1.45 Rubik;margin:24px 0}
.nums{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:26px}
.nums div{background:rgba(255,255,255,.06);border-radius:12px;padding:18px}
.nums b{display:block;font:800 30px Rubik;color:var(--acc)}.nums span{color:#c3cbdc;font-size:14.5px}
.area .wrap{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.box{background:#fff;border-radius:16px;padding:34px}
.box h3{font-size:26px;color:var(--navy);margin-bottom:16px}
.chips{display:flex;flex-wrap:wrap;gap:10px}.chips span{padding:11px 16px;border-radius:8px;background:var(--sand);font-weight:700;color:var(--navy)}
.hrs div{display:flex;justify-content:space-between;padding:13px 0;border-bottom:1px solid var(--line);font-weight:600}.hrs div:last-child{border:0}
details{border-bottom:1px solid var(--line)}
summary{display:flex;justify-content:space-between;gap:20px;align-items:center;padding:22px 0;font:700 19px/1.35 Rubik;color:var(--navy)}
.pm{width:34px;height:34px;flex:none;border-radius:8px;background:#fff;display:grid;place-items:center;transition:transform .3s,background .2s}
details[open] .pm{transform:rotate(45deg);background:var(--acc)}
details p{padding:0 0 22px;color:#475163;max-width:62ch}
.final{background:var(--acc)}
.final .wrap{padding:84px 0;display:grid;grid-template-columns:1.2fr 1fr;gap:40px;align-items:center}
.final h2{font-size:clamp(36px,4.8vw,66px);color:var(--navy)}
.final .tel{display:block;font:800 clamp(40px,5.4vw,72px)/1 Rubik;color:var(--navy);margin-bottom:16px}
footer{background:var(--ink);color:#9aa3b5;font-size:15px}
footer .wrap{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:40px;padding:64px 0 36px}
footer h4{color:#fff;font:700 17px Rubik;margin-bottom:12px}footer li{list-style:none;margin-bottom:8px}
footer .bottom{border-top:1px solid #1f2a3d;padding:18px 0;display:flex;justify-content:space-between;gap:16px;font-size:13.5px;width:min(1220px,100% - 48px);margin-inline:auto}
.mbar{background:rgba(20,33,61,.97)}
@media (max-width:1000px){.links{display:none}.tabs{grid-template-columns:1fr 1fr}.pane,.cert .wrap,.area .wrap,.final .wrap{grid-template-columns:1fr}.pane figure{height:240px;order:-1}.hero{flex-direction:column;align-items:stretch;justify-content:center}.hero .wrap{width:min(1220px,100% - 48px)}.rate{position:static;align-self:flex-start;margin:0 24px 36px}.cert img{max-height:420px}}
@media (max-width:600px){.nav .wrap{height:66px}.nav .cta .num{display:none}.nav .cta{min-height:44px;padding:0 14px}
 .hero{min-height:0}.hero .wrap{width:calc(100% - 36px)}.rate{margin:0 18px 30px}.hero:before{background:linear-gradient(0deg,rgba(20,33,61,.97) 30%,rgba(20,33,61,.7))}.hero .wrap{padding:70px 0 44px}.hero h1{font-size:46px}.hero .btns .cta{flex:1}
 .sec{padding:70px 0}.tabs button{padding:13px;font-size:16px}.pane .txt{padding:26px 20px}.pane ul{grid-template-columns:1fr}.nums b{font-size:24px}.box{padding:24px}
 footer .wrap{grid-template-columns:1fr;gap:24px}footer .bottom{flex-direction:column}}
"""
    tabs = [("bolt", "חשמל", "elec"), ("pipe", "אינסטלציה", "plumb"), ("sun", "דודי שמש", "solar"), ("hammer", "שיפוצים", "reno")]
    tb = "".join(f'<button type="button" aria-pressed="{"true" if i == 0 else "false"}" data-k="{k}">{ic(n)}{t}</button>'
                 for i, (n, t, k) in enumerate(tabs))
    html = head("אלמוג בן חמו — חשמל, אינסטלציה, דודי שמש ושיפוצים · כרמיאל",
                "איש מקצוע אחד לכל הבית בכרמיאל ובצפון: חשמלאי מוסמך, אינסטלציה, דודי שמש ושיפוצים כלליים.",
                "family=Rubik:wght@600;700;800&family=Heebo:wght@400;500;700", css)
    html += f"""
<div class="demo">הצעה לעיצוב מחדש של האתר של <b>אלמוג בן חמו</b> · זה עדיין לא האתר הרשמי</div>
<header class="nav"><div class="wrap">
  <a class="logo" href="#top"><span class="m">א</span><span><b>אלמוג בן חמו</b><small>חשמל · אינסטלציה · שיפוצים</small></span></a>
  <nav class="links"><a href="#work">מה אני עושה</a><a href="#me">עליי</a><a href="#area">אזורים ושעות</a><a href="#faq">שאלות</a></nav>
  <a class="cta cta-a" href="tel:0507996583">{ic("phone")}<span>להתקשר</span> <span class="num t">{P}</span></a>
</div></header>
<main id="top">
<section class="hero">
  <img src="img/hero.jpg" alt="חשמלאי עובד על לוח חשמל" fetchpriority="high">
  <div class="wrap"><div class="h-in">
    <span class="eye">{ic("pin", style="width:18px;height:18px")}כרמיאל והצפון</span>
    <h1>בעל מקצוע אחד <em>לכל הבית.</em></h1>
    <p class="lead">חשמלאי מוסמך שעושה גם אינסטלציה, דודי שמש ושיפוצים. מתקשרים פעם אחת לאלמוג, והוא פותר: בבטיחות, בזמן ובעבודה נקייה.</p>
    <div class="btns"><a class="cta cta-a" href="tel:0507996583">{ic("phone")}להתקשר לאלמוג</a><a class="cta cta-o" href="{wa(N)}" target="_blank" rel="noopener">{ic("wa")}וואטסאפ</a></div>
    <div class="four"><span>{ic("bolt")}חשמל</span><span>{ic("pipe")}אינסטלציה</span><span>{ic("sun")}דודי שמש</span><span>{ic("hammer")}שיפוצים</span></div>
  </div></div>
  <div class="rate"><b>4.95</b><span><span class="st">★★★★★</span><small>52 ביקורות באתר העסק</small></span></div>
</section>

<section class="sec" id="work"><div class="wrap">
  <div class="hd rv"><span class="k">מה אני עושה</span><h2>ארבעה מקצועות, מספר טלפון אחד.</h2><p>במקום לחפש חשמלאי, אינסטלטור ושיפוצניק — אחד שמכיר את כל הבית.</p></div>
  <div class="tabs rv" id="tabs" data-pick>{tb}</div>
  <div class="pane rv" id="pane">
    <div class="txt"><h3 id="p-h"></h3><p id="p-p"></p><ul id="p-ul"></ul><a class="cta cta-n" id="p-cta" href="#" target="_blank" rel="noopener">{ic("wa")}<span>לתאם</span></a></div>
    <figure><img id="p-img" src="img/hero.jpg" alt=""></figure>
  </div>
</div></section>

<section class="sec cert" id="me"><div class="wrap">
  <img class="rv" src="img/drill.jpg" alt="בעל מקצוע עם מקדחה" loading="lazy">
  <div class="rv">
    <span class="k" style="color:var(--acc)">עליי</span>
    <h2>אלמוג בן חמו, חשמלאי מוסמך.</h2>
    <blockquote>"כשמשהו נתקע בבית, אתם צריכים מישהו שפשוט יגיע ויפתור."</blockquote>
    <p>אני מקפיד על זמינות גבוהה, על בטיחות ועל עבודה נקייה. עובד בכרמיאל ובכל הצפון, בבתים פרטיים ובדירות.</p>
    <div class="nums"><div><b>4.95</b><span>52 ביקורות באתר</span></div><div><b>מוסמך</b><span>תעודת חשמלאי</span></div><div><b>6 ימים</b><span>בשבוע</span></div></div>
  </div>
</div></section>

<section class="sec area" id="area"><div class="wrap">
  <div class="box rv"><h3>אזורי שירות</h3><div class="chips"><span>כרמיאל</span><span>משגב</span><span>מעלות</span><span>נהריה</span><span>עכו</span><span>צפת</span></div><p style="color:var(--muted);margin-top:16px">הגליל 12, כרמיאל.</p></div>
  <div class="box rv"><h3>שעות</h3><div class="hrs"><div><span>ראשון – חמישי</span><span class="t">7:00–20:00</span></div><div><span>שישי</span><span class="t">7:00–15:00</span></div><div><span>שבת</span><span>סגור</span></div></div></div>
</div></section>

<section class="sec" id="faq" style="padding-top:0"><div class="wrap" style="max-width:860px">
  <div class="hd rv" style="margin-bottom:16px"><span class="k">שאלות נפוצות</span><h2>לפני שמתקשרים.</h2></div>
  {faq([("אתה חשמלאי מוסמך?", "כן. ולכן אפשר לסמוך גם על עבודות לוח, נקודות ודוד חשמלי."),
        ("אפשר לסגור כמה עבודות בביקור אחד?", "בדיוק בשביל זה. חשמל, אינסטלציה ודוד — אפשר לתאם הכול יחד."),
        ("לאן אתה מגיע?", "כרמיאל, משגב, מעלות, נהריה, עכו, צפת והסביבה."),
        ("מה השעות?", "א׳–ה׳ 7:00–20:00, ו׳ 7:00–15:00.")])}
</div></section>

<section class="final"><div class="wrap rv">
  <h2>משהו נתקע בבית? אלמוג פותר.</h2>
  <div><a class="tel t" href="tel:0507996583">{P}</a><a class="cta cta-n" href="{wa(N, "היי אלמוג, הגעתי מהאתר ואשמח לתאם עבודה")}" target="_blank" rel="noopener">{ic("wa")}לתאם בוואטסאפ</a></div>
</div></section>
</main>
<footer><div class="wrap">
  <div><a class="logo" href="#top" style="color:#fff"><span class="m">א</span><span><b>אלמוג בן חמו</b><small>חשמל · אינסטלציה · שיפוצים</small></span></a><p style="margin-top:14px;max-width:34ch">חשמלאי מוסמך, אינסטלציה, דודי שמש ושיפוצים בכרמיאל ובצפון.</p></div>
  <div><h4>יצירת קשר</h4><ul><li><a class="t" href="tel:0507996583">{P}</a></li><li><a href="mailto:almogbh01@walla.com">almogbh01@walla.com</a></li><li>הגליל 12, כרמיאל</li></ul></div>
  <div><h4>שעות</h4><ul><li>א׳–ה׳ <span class="t">7:00–20:00</span></li><li>ו׳ <span class="t">7:00–15:00</span></li></ul></div>
</div><div class="bottom"><span>© אלמוג בן חמו</span><span>הצעת עיצוב מאת אורי · סטודיו לאתרים · תמונות להמחשה (Pexels)</span></div></footer>
<div class="mbar"><a class="cta cta-a" href="tel:0507996583">{ic("phone")}להתקשר</a><a class="cta cta-o" href="{wa(N)}" target="_blank" rel="noopener">{ic("wa")}וואטסאפ</a></div>
"""
    js = f"""
var D={{elec:['עבודות חשמל','חשמלאי מוסמך לכל עבודה בבית: מתקלה בלוח ועד נקודות חדשות למטבח או למזגן.',['תיקון תקלות ולוחות','נקודות חשמל ושקעים','גופי תאורה','חשמל לדוד ולמזגן'],'img/hero.jpg'],
plumb:['אינסטלציה','סתימות, נזילות וצנרת. מגיעים, מאתרים את הבעיה ומתקנים בצורה נקייה.',['פתיחת סתימות','תיקון נזילות','החלפת צנרת','ברזים וכלים סניטריים'],'img/pipe.jpg'],
solar:['דודי שמש','התקנה ותיקון של דודים וקולטים, כולל החשמל לדוד — הכול אצל אותו אחד.',['התקנת דוד חדש','תיקון דוד שדולף','החלפת גוף חימום','טיימר ואלמנט חשמלי'],'img/solar.jpg'],
reno:['שיפוצים כלליים','שיפוץ מטבח, אמבטיה או חדר — עם חשמל ואינסטלציה בלי לתאם בין בעלי מקצוע.',['שיפוץ מטבח ואמבטיה','הכנות חשמל ומים','עבודות גמר','ליווי מההתחלה ועד הסוף'],'img/reno.jpg']}};
var pane=document.getElementById('pane');
function sh(k,a){{var x=D[k];function f(){{document.getElementById('p-h').textContent=x[0];document.getElementById('p-p').textContent=x[1];document.getElementById('p-ul').innerHTML=x[2].map(function(s){{return '<li><svg class="ico"><use href="#i-check"/></svg>'+s+'</li>'}}).join('');var im=document.getElementById('p-img');im.src=x[3];im.alt=x[0];document.getElementById('p-cta').href='https://wa.me/{N}?text='+encodeURIComponent('היי אלמוג, הגעתי מהאתר. אני צריך עזרה ב'+x[0]);document.querySelector('#p-cta span').textContent='לתאם '+x[0];pane.classList.remove('fade')}}if(a){{pane.classList.add('fade');setTimeout(f,200)}}else f()}}
sh('elec');document.getElementById('tabs').addEventListener('pick',function(e){{sh(e.detail.dataset.k,1)}});
"""
    return html + tail(js)


SITES = {"tidhar": tidhar, "reaem": reaem, "kerur-rahamim": rahamim, "almog": almog}

if __name__ == "__main__":
    for slug, fn in SITES.items():
        (HERE / slug / "index.html").write_text(fn(), encoding="utf-8")
        print("wrote", slug)
