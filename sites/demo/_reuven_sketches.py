"""Three alternative sketches for Reuven Studios (Hebrew, within Ori's design refs: cream dot grid, floating pill
header, rounded hero card + white pill bar, dark mono fact pill with colored checks, GoalFit bento).
Each sketch has a different 3D idea: s1 = turntable camera card, s2 = 3D ring of event photos, s3 = scroll dolly into the lens.
Run: python3 sites/demo/_reuven_sketches.py  -> sites/demo/reuven-studios/s1|s2|s3/
"""
import html, os
E = html.escape
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, 'reuven-studios')
TEL, TEL_SHOW, WA = '+972505791634', '050-579-1634', '972505791634'
WA_LINK = f'https://wa.me/{WA}?text=' + 'היי%20ראובן%2C%20הגעתי%20מהאתר.%20רציתי%20לבדוק%20תאריך%20לאירוע.'
GALLERY = 'https://reuven-studios.netlify.app/gallery/'
IMG = '../s-img/'

TILES = [('חתונה', 'WEDDING', '3014856', 'wide'), ('חינה', 'HENNA', '1456613', ''), ('בר / בת מצווה', 'BAR MITZVAH', '26886881', ''),
         ('אירוע משפחתי', 'FAMILY', '169190', ''), ('זוגיות', 'COUPLES', '1730877', ''), ('הקלטת ברכה', 'STUDIO', '12120347', 'wide')]
REVIEWS = [('עשה לנו עבודה מעולה, יחס טוב ושירות באמת מצוין. זמינות בכל שעה, ממליץ מאוד, בן אדם זהב.', 'נריה · יוני 2026'),
           ('איזה שירות מעולה, מקצועי, גם עמידה בזמנים. עבודה מקצועית תוך כיסוי כל האירוע, מומלץ מאוד.', 'יוסף · B144')]
FAQ = [('איך בודקים תאריך?', 'שולחים הודעה בוואטסאפ עם התאריך, סוג האירוע והמיקום. ראובן חוזר אליכם.'),
       ('איך מקבלים את התמונות?', 'אחרי האירוע התמונות עולות לגלריה פרטית באתר. נכנסים עם קוד, בוחרים לאלבום ושולחים.'),
       ('יש לכם אולפן הקלטות?', 'כן. הקלטת שיר או ברכה ב־₪100 במקום ₪200.'),
       ('איפה אתם?', 'רש"י 22, אלעד. אזור פתח תקווה.')]
STEPS = [('שולחים הודעה', 'תאריך, סוג האירוע ומיקום.'), ('מתאמים', 'עוברים יחד על מה חשוב לכם.'), ('מקבלים גלריה', 'בוחרים תמונות לאלבום מהטלפון.')]
RING = ['3014856', '1456613', '26886881', '169190', '1730877', '12120347', '2253870', '28678990', '1444442', '17478199', '1024993', '18285958']

WA_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="20" height="20"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3a.4.4 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z"/></svg>'

CSS = r"""
:root{--cr:#f3ece0;--cr2:#ebe2d3;--ink:#151311;--pill:#1d1a17;--mu:#7d756b;--ac:#b5582f;--c1:#8b7cf6;--c2:#f0506e;--c3:#3b6cf6;--grn:#3ecf8e;--wa:#25d366;
 --sans:'Heebo',system-ui,sans-serif;--serif:'Frank Ruhl Libre',Georgia,serif;--mono:'JetBrains Mono',ui-monospace,monospace;--e:cubic-bezier(.2,.7,.2,1);--g:clamp(14px,2.6vw,36px)}
*{box-sizing:border-box;margin:0;padding:0}html{scroll-behavior:smooth}
body{font:400 17px/1.6 var(--sans);color:var(--ink);background:var(--cr);-webkit-font-smoothing:antialiased;overflow-x:hidden}
body::before{content:"";position:fixed;inset:0;z-index:-1;background:radial-gradient(circle at 1px 1px,rgba(21,19,17,.13) 1px,transparent 0) 0 0/24px 24px,radial-gradient(60% 40% at 80% 0%,rgba(240,170,90,.18),transparent 70%)}
a{color:inherit;text-decoration:none}button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}img{display:block;max-width:100%}
.w{max-width:1360px;margin:0 auto;padding:0 var(--g)}
.demo{position:relative;z-index:70;background:var(--ink);color:#bdb4a7;font:500 12px/1.4 var(--sans);text-align:center;padding:7px 12px}.demo b{color:#fff}
.lab{font:500 12px/1 var(--mono);letter-spacing:.12em;text-transform:uppercase;color:var(--mu);display:inline-flex;gap:8px;align-items:center}.lab::before{content:"+";color:var(--grn);font-weight:700}
em.s{font:500 1em/1 var(--serif);font-style:normal;color:var(--ac)}
/* floating pill header */
.nav{position:fixed;top:12px;left:0;right:0;z-index:60;padding:0 var(--g);transition:transform .5s var(--e)}
.nav .in{max-width:1360px;margin:0 auto;height:62px;background:#fff;border-radius:999px;display:flex;align-items:center;justify-content:space-between;padding:0 10px 0 10px;padding-inline-start:26px;box-shadow:0 12px 40px -20px rgba(0,0,0,.35)}
.logo{font:900 22px/1 var(--sans);letter-spacing:-.02em}.logo small{font:500 10px var(--mono);letter-spacing:.12em;color:var(--mu);margin-inline-start:6px}
.links{display:flex;gap:26px;font-size:15px;font-weight:500}.links a:hover{color:var(--ac)}
.pbtn{height:46px;padding:0 20px;border-radius:999px;background:var(--pill);color:#fff;font-weight:700;font-size:15px;display:inline-flex;align-items:center;gap:10px;white-space:nowrap}
.pbtn .ar{width:26px;height:26px;border-radius:50%;background:#fff;color:var(--ink);display:grid;place-items:center;font-size:13px}
.pbtn.lt{background:#fff;color:var(--ink)}.pbtn.lt .ar{background:var(--ink);color:#fff}.pbtn.wa{background:var(--wa);color:#06301a}
/* dark fact pill */
.facts{display:flex;justify-content:center;margin:26px 0 0}
.fp{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px 18px;background:var(--pill);color:#efe7da;border-radius:999px;padding:14px 26px;font:500 14px/1.3 var(--sans)}
.fp b{color:var(--grn);font:700 18px var(--mono)}.fp span{display:inline-flex;align-items:center;gap:8px}
.fp i{width:18px;height:18px;border-radius:5px;display:inline-grid;place-items:center;font:700 11px/1 var(--sans);font-style:normal;color:#fff}
.fp span:nth-of-type(1) i{background:var(--c1)}.fp span:nth-of-type(2) i{background:var(--c2)}.fp span:nth-of-type(3) i{background:var(--c3)}
/* sections */
.sec{padding:clamp(70px,9vw,130px) 0 0}
.sh{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin-bottom:28px;flex-wrap:wrap}
.h2{font:900 clamp(38px,5.4vw,84px)/.98 var(--sans);letter-spacing:-.03em;margin-top:12px}
.rv{opacity:0;transform:translateY(34px);transition:opacity .9s var(--e),transform .9s var(--e)}.rv.in{opacity:1;transform:none}
/* bento (GoalFit) */
.bento{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:clamp(170px,19vw,280px);gap:14px}
.tile{position:relative;border-radius:28px;overflow:hidden;background:var(--cr2)}
.tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform 1.2s var(--e)}.tile:hover img{transform:scale(1.06)}
.tile::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 40%,rgba(0,0,0,.62))}
.tile .t{position:absolute;inset-inline:22px;bottom:20px;z-index:2;color:#fff}.tile .t b{display:block;font:900 clamp(24px,2.6vw,40px)/1 var(--sans);letter-spacing:-.02em}
.tile .t small{font:500 11px var(--mono);letter-spacing:.14em;opacity:.85}
.tile .go{position:absolute;top:16px;inset-inline-end:16px;z-index:2;width:42px;height:42px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:16px;transition:transform .4s var(--e)}.tile:hover .go{transform:rotate(-45deg)}
.tile.wide{grid-column:span 2}.tile.tall{grid-row:span 2}
/* offer + steps + reviews + gallery cta */
.duo{display:grid;grid-template-columns:1.15fr 1fr;gap:14px}
.dark{background:var(--pill);color:#efe7da;border-radius:32px;padding:clamp(26px,3.6vw,52px);display:flex;flex-direction:column;gap:16px;position:relative;overflow:hidden}
.dark .lab{color:#9c9386}.price{font:900 clamp(70px,10vw,150px)/.85 var(--sans);letter-spacing:-.03em;direction:ltr;text-align:right}.price s{font-size:.3em;color:#8b8276;margin-left:14px}
.card{background:#fffaf2;border:1px solid #e2d8c6;border-radius:32px;padding:clamp(24px,3vw,44px)}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.step b{display:block;font:900 26px/1.15 var(--sans);margin:14px 0 6px}.step span{color:var(--mu)}
.step .n{font:700 13px var(--mono);color:#fff;background:var(--ink);border-radius:999px;padding:6px 11px}
.revs{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.rev q{display:block;font:500 clamp(22px,2.3vw,32px)/1.3 var(--serif);quotes:none;margin:16px 0 18px}.rev .st{color:#f0a020;letter-spacing:3px}.rev small{font:500 12px var(--mono);color:var(--mu);letter-spacing:.06em}
.gal{display:grid;grid-template-columns:1fr 1fr;gap:0;border-radius:32px;overflow:hidden;background:var(--pill);color:#efe7da}
.gal .tx{padding:clamp(26px,3.6vw,56px);display:flex;flex-direction:column;gap:16px;justify-content:center}
.gal .ph{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;padding:6px}.gal .ph img{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:18px}
.gal .ph img:nth-child(2){transform:translateY(24px)}
.faq details{border-bottom:1px solid #dcd2c1}.faq summary{list-style:none;display:flex;justify-content:space-between;align-items:center;padding:24px 0;font:800 clamp(19px,1.9vw,25px) var(--sans);cursor:pointer}
.faq summary::-webkit-details-marker{display:none}.faq summary i{font-style:normal;width:36px;height:36px;border-radius:50%;background:var(--ink);color:#fff;display:grid;place-items:center;transition:transform .3s}
.faq details[open] summary i{transform:rotate(45deg)}.faq p{padding:0 0 24px;color:var(--mu);max-width:60ch}
footer{margin-top:clamp(80px,10vw,140px);background:var(--ink);color:#d8cfc1;border-radius:36px 36px 0 0;padding:56px 0 24px;overflow:hidden}
.fg{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:24px}.fg b{display:block;color:#fff;margin-bottom:8px;font-size:14px}.fg a,.fg span{display:block;color:#a59c8f;font-size:15px;line-height:1.9}
.big{font:900 clamp(110px,24vw,380px)/.8 var(--sans);letter-spacing:-.05em;color:#f3ece0;margin:40px 0 10px;white-space:nowrap}
.fine{display:flex;justify-content:space-between;gap:20px;font:500 12px var(--mono);color:#7d756b;flex-wrap:wrap}
.mbar{display:none}
@media(max-width:900px){
 .links{display:none}.nav .in{height:56px}.bento{grid-template-columns:1fr 1fr;grid-auto-rows:180px}.tile.wide{grid-column:span 2}.tile.tall{grid-row:span 1}
 .duo,.steps,.revs,.gal,.fg{grid-template-columns:1fr}.gal .ph{order:-1}.fp{border-radius:22px;justify-content:center}
 .mbar{display:flex;position:fixed;left:10px;right:10px;bottom:10px;z-index:60;gap:8px}.mbar a{flex:1;height:52px;border-radius:999px;display:flex;align-items:center;justify-content:center;gap:8px;font-weight:800;background:#fff;box-shadow:0 10px 30px -12px rgba(0,0,0,.4)}
 .mbar a.wa{background:var(--wa);color:#06301a}footer{padding-bottom:90px}
}
"""


def head(title, extra_css='', preload=''):
    return f'''<!doctype html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>אולפני ראובן · {E(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;700;800;900&family=Frank+Ruhl+Libre:wght@500;700&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
{preload}<style>{CSS}{extra_css}</style>
<script type="importmap">{{"imports":{{"three":"https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/"}}}}</script>
</head>
<body>
<div class="demo">סקיצה לעיצוב · <b>{E(title)}</b> · התמונות להמחשה</div>
<header class="nav" id="nav"><div class="in">
 <a class="logo" href="#top">ראובן<small>STUDIOS</small></a>
 <nav class="links"><a href="#work">מה מצלמים</a><a href="#studio">אולפן</a><a href="#gallery">גלריית לקוחות</a><a href="#faq">שאלות</a></nav>
 <a class="pbtn" href="{WA_LINK}" target="_blank" rel="noopener">לבדיקת תאריך <span class="ar">↖</span></a>
</div></header>
'''


def facts():
    return '''<div class="facts rv"><div class="fp"><b>+</b><span>צילום אירועים מלא <i>✓</i></span><span>אולפן הקלטות באלעד <i>✓</i></span><span>זמינים בכל שעה <i>✓</i></span></div></div>'''


def body_sections():
    tiles = ''.join(f'<a class="tile rv {c}" href="{WA_LINK}" target="_blank" rel="noopener"><img src="{IMG}{img}.jpg" alt="{E(n)}" loading="lazy"><span class="go">↖</span><span class="t"><small>{en}</small><b>{E(n)}</b></span></a>'
                    for n, en, img, c in TILES)
    steps = ''.join(f'<div class="card step rv"><span class="n">0{i+1}</span><b>{E(a)}</b><span>{E(b)}</span></div>' for i, (a, b) in enumerate(STEPS))
    revs = ''.join(f'<figure class="card rev rv"><span class="st">★★★★★</span><q>{E(q)}</q><small>{E(w)}</small></figure>' for q, w in REVIEWS)
    faq = ''.join(f'<details><summary>{E(q)}<i>+</i></summary><p>{E(a)}</p></details>' for q, a in FAQ)
    return f'''
<section class="sec" id="work"><div class="w">
 <div class="sh"><div><span class="lab">WHAT WE SHOOT</span><h2 class="h2 rv">מה <em class="s">מצלמים</em> היום?</h2></div><span class="lab">לחיצה = הודעה לראובן</span></div>
 <div class="bento">{tiles}</div>
</div></section>

<section class="sec" id="studio"><div class="w">
 <div class="duo">
  <div class="dark rv"><span class="lab">STUDIO OFFER</span><h2 class="h2" style="color:#fff">שיר או ברכה, <em class="s">בקול שלכם.</em></h2>
   <div class="price">₪100<s>₪200</s></div><p style="color:#bdb4a7;max-width:38ch">הקלטה באולפן לחתונה, לבר מצווה או סתם מתנה מרגשת.</p>
   <a class="pbtn lt" style="align-self:flex-start" href="{WA_LINK}" target="_blank" rel="noopener">לתיאום הקלטה <span class="ar">↖</span></a></div>
  <div class="tile rv" style="min-height:360px"><img src="{IMG}1581711.jpg" alt="" loading="lazy"><span class="t"><small>RASHI 22 · ELAD</small><b>האולפן באלעד</b></span></div>
 </div>
</div></section>

<section class="sec"><div class="w">
 <div class="sh"><div><span class="lab">HOW IT WORKS</span><h2 class="h2 rv">שלושה <em class="s">צעדים.</em></h2></div></div>
 <div class="steps">{steps}</div>
</div></section>

<section class="sec" id="gallery"><div class="w">
 <div class="gal rv"><div class="tx"><span class="lab">PRIVATE GALLERY</span><h2 class="h2" style="color:#fff">התמונות שלכם, <em class="s">בגלריה פרטית.</em></h2>
  <p style="color:#bdb4a7;max-width:40ch">אחרי האירוע מקבלים קוד, רואים את כל התמונות ובוחרים לאלבום מהטלפון.</p>
  <a class="pbtn lt" style="align-self:flex-start" href="{GALLERY}" target="_blank" rel="noopener">כניסה לגלריה <span class="ar">↖</span></a></div>
  <div class="ph"><img src="{IMG}2253870.jpg" alt="" loading="lazy"><img src="{IMG}1730877.jpg" alt="" loading="lazy"><img src="{IMG}28678990.jpg" alt="" loading="lazy"></div></div>
</div></section>

<section class="sec"><div class="w">
 <div class="sh"><div><span class="lab">REVIEWS · B144</span><h2 class="h2 rv">מה <em class="s">אומרים.</em></h2></div></div>
 <div class="revs">{revs}</div>
</div></section>

<section class="sec" id="faq"><div class="w">
 <div class="sh"><div><span class="lab">FAQ</span><h2 class="h2 rv">שאלות.</h2></div></div>
 <div class="faq">{faq}</div>
</div></section>

<footer><div class="w">
 <div class="fg"><div><span class="lab" style="color:#9c9386">REUVEN STUDIOS</span><p style="font:900 30px/1.1 var(--sans);color:#fff;margin-top:12px">היום שלכם, <em class="s">נשמר לתמיד.</em></p></div>
  <div><b>כתובת</b><span>רש"י 22, אלעד</span><span>אזור פתח תקווה</span></div>
  <div><b>דברו איתנו</b><a href="tel:{TEL}">{TEL_SHOW}</a><a href="{WA_LINK}" target="_blank" rel="noopener">וואטסאפ</a></div>
  <div><b>באתר</b><a href="#work">מה מצלמים</a><a href="{GALLERY}" target="_blank" rel="noopener">גלריית לקוחות</a></div></div>
 <div class="big">ראובן</div>
 <div class="fine"><span>סקיצה לעיצוב · התמונות להמחשה</span><span>מודל תלת־ממד: camera, UX3D (CC0)</span></div>
</div></footer>
<div class="mbar"><a href="tel:{TEL}">התקשרו</a><a class="wa" href="{WA_LINK}" target="_blank" rel="noopener">{WA_SVG} וואטסאפ</a></div>
<script>
const io=new IntersectionObserver(es=>es.forEach(e=>{{if(e.isIntersecting){{e.target.classList.add('in');io.unobserve(e.target)}}}}),{{threshold:.12}});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
let ly=0;addEventListener('scroll',()=>{{const n=document.getElementById('nav'),y=scrollY;n.style.transform=y>ly&&y>300?'translateY(-120%)':'none';ly=y}},{{passive:true}});
</script>
'''


# ---------------------------------------------------------------- S1: rounded hero card + 3D turntable card
S1_CSS = r"""
.hero{padding:88px var(--g) 0}
.hc{position:relative;max-width:1360px;margin:0 auto;height:min(86vh,820px);min-height:560px;border-radius:36px;overflow:hidden}
.hc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scale(1.08);animation:zo 2.4s var(--e) forwards}@keyframes zo{to{transform:scale(1)}}
.hc::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.45),transparent 45%,rgba(0,0,0,.35))}
.hc h1{position:absolute;top:clamp(26px,4vw,56px);inset-inline-start:clamp(22px,4vw,60px);z-index:2;color:#fff;font:900 clamp(52px,8.4vw,140px)/.92 var(--sans);letter-spacing:-.035em}
.hc h1 em{color:#f3d9b8}
.mask{display:block;overflow:hidden;padding-bottom:.06em}.mask>span{display:block;transform:translateY(105%);animation:up 1.1s var(--e) forwards}.mask:nth-child(2)>span{animation-delay:.12s}@keyframes up{to{transform:none}}
.hbar{position:absolute;bottom:22px;left:50%;transform:translateX(-50%);z-index:3;width:min(720px,calc(100% - 28px));background:#fff;border-radius:999px;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:8px;padding-inline-start:26px;box-shadow:0 20px 50px -20px rgba(0,0,0,.5)}
.hbar p{font-weight:600;font-size:16px}
.turn{display:grid;grid-template-columns:1fr 1.2fr;gap:14px}
.stage{position:relative;border-radius:32px;background:radial-gradient(70% 60% at 50% 45%,#3a2d22,#141210);min-height:560px;overflow:hidden;cursor:grab}
.stage canvas{position:absolute;inset:0;width:100%;height:100%}
.stage .hint{position:absolute;bottom:18px;left:50%;transform:translateX(-50%);font:500 11px var(--mono);letter-spacing:.14em;color:#bdb4a7;background:rgba(0,0,0,.35);padding:8px 14px;border-radius:999px;white-space:nowrap}
.spec{display:grid;gap:10px;margin-top:8px}.spec div{display:flex;justify-content:space-between;border-bottom:1px solid #dcd2c1;padding:14px 0;font-weight:600}.spec span{color:var(--mu);font-weight:400}
@media(max-width:900px){.hc{height:78vh;min-height:520px}.hbar p{font-size:14px}.hbar{padding-inline-start:18px}.turn{grid-template-columns:1fr}.stage{min-height:420px}}
"""

S1_JS = r"""
import * as THREE from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const box=document.getElementById('stage'),cv=box.querySelector('canvas');let r;try{r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){}
if(r){r.setPixelRatio(Math.min(devicePixelRatio,2));r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;
const sc=new THREE.Scene();sc.environment=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;
const cam=new THREE.PerspectiveCamera(30,1,.01,50);cam.position.set(0,.15,6.2);
const k=new THREE.DirectionalLight(0xffe2c0,2);k.position.set(2,3,4);sc.add(k);const rim=new THREE.DirectionalLight(0xff9a5a,1.6);rim.position.set(-3,1,-3);sc.add(rim);
const spin=new THREE.Group();sc.add(spin);let vis=false;new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(box);
const l=new GLTFLoader();l.setMeshoptDecoder(MeshoptDecoder);l.load('../../_models/camera.glb',g=>{const m=g.scene,b=new THREE.Box3().setFromObject(m),c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3());m.position.sub(c);spin.add(m);spin.scale.setScalar(2.9/s.y)});
function size(){const w=box.clientWidth,h=box.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}size();addEventListener('resize',size);
let drag=null,v=.004,ry=.5;box.addEventListener('pointerdown',e=>{drag=e.clientX;box.style.cursor='grabbing'});addEventListener('pointerup',()=>{drag=null;box.style.cursor=''});
addEventListener('pointermove',e=>{if(drag!==null){v=(e.clientX-drag)*.006;drag=e.clientX}});
(function f(){requestAnimationFrame(f);if(!vis)return;if(drag===null)v+=(.004-v)*.03;ry+=v;spin.rotation.y=ry;spin.position.y=Math.sin(performance.now()/900)*.04;r.render(sc,cam)})();}
"""


def s1():
    hero = f'''<main id="top">
<section class="hero"><div class="hc">
 <img src="{IMG}3014856.jpg" alt="חתונה">
 <h1><span class="mask"><span>היום שלכם,</span></span><span class="mask"><span><em class="s">נשמר לתמיד.</em></span></span></h1>
 <div class="hbar"><p>צלם אירועים ואולפן הקלטות · אלעד</p><a class="pbtn" href="{WA_LINK}" target="_blank" rel="noopener">לבדיקת תאריך <span class="ar">↖</span></a></div>
</div>{facts()}</section>

<section class="sec"><div class="w"><div class="turn">
 <div class="card rv"><span class="lab">THE GEAR</span><h2 class="h2">מאחורי <em class="s">העדשה.</em></h2>
  <p style="color:var(--mu);margin:14px 0 6px">צילום מהחופה ועד הריקוד האחרון. בלי לפספס רגע.</p>
  <div class="spec"><div>כיסוי האירוע<span>מההתחלה עד הסוף</span></div><div>זמינות<span>בכל שעה</span></div><div>אחרי האירוע<span>גלריה פרטית עם קוד</span></div></div></div>
 <div class="stage rv" id="stage"><canvas aria-label="מצלמה בתלת־ממד"></canvas><span class="hint">גררו כדי לסובב ⟲</span></div>
</div></div></section>
'''
    return head('סקיצה 1 · כרטיס', S1_CSS, '<link rel="preload" href="../../_models/camera.glb" as="fetch" crossorigin>\n') + hero + body_sections() + f'</main>\n<script type="module">{S1_JS}</script>\n</body>\n</html>\n'


# ---------------------------------------------------------------- S2: 3D ring of event photos
S2_CSS = r"""
.hero{padding:120px var(--g) 0;text-align:center;position:relative}
.hero .lab{justify-content:center}
.hero h1{font:900 clamp(56px,8.4vw,140px)/.9 var(--sans);letter-spacing:-.04em;margin:18px auto 0}
.mask{display:block;overflow:hidden;padding-bottom:.06em}.mask>span{display:block;transform:translateY(105%);animation:up 1.1s var(--e) forwards}.mask:nth-child(2)>span{animation-delay:.12s}@keyframes up{to{transform:none}}
#ringBox{position:relative;height:min(62vh,600px);min-height:380px;margin-top:-30px;cursor:grab;touch-action:pan-y}
#gl{position:absolute;inset:0;width:100%;height:100%}
.hbar{position:relative;margin:-40px auto 0;width:min(720px,calc(100% - 4px));background:#fff;border-radius:999px;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:8px;padding-inline-start:26px;box-shadow:0 20px 50px -20px rgba(0,0,0,.35);z-index:3}
.hbar p{font-weight:600}
.drag{font:500 11px var(--mono);letter-spacing:.14em;color:var(--mu);margin-top:10px}
@media(max-width:900px){.hero{padding-top:104px}#ringBox{height:46vh;min-height:300px;margin-top:-10px}.hbar p{font-size:14px}.hbar{padding-inline-start:18px;margin-top:-20px}}
"""

S2_JS = r"""
import * as THREE from 'three';
const cv=document.getElementById('gl'),box=document.getElementById('ringBox');let r;try{r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){}
if(r){r.setPixelRatio(Math.min(devicePixelRatio,2));r.outputColorSpace=THREE.SRGBColorSpace;
const sc=new THREE.Scene();sc.fog=new THREE.Fog(0xf3ece0,10,16);const cam=new THREE.PerspectiveCamera(30,1,.1,60);cam.position.set(0,1.1,12.5);
const ring=new THREE.Group(),tilt=new THREE.Group();tilt.add(ring);sc.add(tilt);tilt.rotation.set(.12,0,-.035);
const imgs=cv.dataset.imgs.split(','),N=imgs.length,R=3.9,gap=.06,th=Math.PI*2/N-gap,pw=R*th,ph=pw*1.3;const L=new THREE.TextureLoader(),mats=[];
imgs.forEach((n,i)=>{const t=L.load('../s-img/'+n+'.jpg',t=>{const a=t.image.width/t.image.height,pa=pw/ph;if(a>pa){t.repeat.set(pa/a,1);t.offset.set((1-pa/a)/2,0)}else{const q=a/pa;t.repeat.set(1,q);t.offset.set(0,(1-q)/2)}t.needsUpdate=true});
 t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const g=new THREE.CylinderGeometry(R,R,ph,24,1,true,i*(th+gap),th);
 const m=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0}),mesh=new THREE.Mesh(g,m);const bk=new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,transparent:true,opacity:0});bk.userData.b=1;mesh.add(new THREE.Mesh(g,bk));
 mesh.userData.p=i*.7;ring.add(mesh);mats.push(m,bk)});
function size(){const w=box.clientWidth,h=box.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();const mob=w<700;tilt.scale.setScalar(mob?Math.max(.62,Math.min(.95,w/h*1.25)):Math.min(1.1,w/h*.7));tilt.position.y=mob?-.2:-.35}
size();addEventListener('resize',size);
let drag=false,lx=0,sp=0,vel=0,ly=scrollY,tx=0,ty=0,mx=0,my=0;box.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX});addEventListener('pointerup',()=>drag=false);
addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;if(drag){const dx=e.clientX-lx;lx=e.clientX;sp=dx*.0045;ring.rotation.y+=sp}},{passive:true});
addEventListener('scroll',()=>{vel+=(scrollY-ly)*.0003;ly=scrollY},{passive:true});
let vis=false,t0=0;new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&!t0)t0=performance.now()}).observe(box);const ez=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
(function f(now){requestAnimationFrame(f);if(!vis)return;const t=(now-t0)/1000,intro=ez(t/1.6);
 mats.forEach((m,i)=>{const o=ez((t-(i>>1)*.05)/1);m.opacity=m.userData.b?o*.28:o});tilt.position.z=(1-intro)*-5;vel*=.92;
 if(!drag){sp*=.95;ring.rotation.y+=sp+.0028+vel+(1-intro)*.03}ring.children.forEach(c=>c.position.y=Math.sin(t*.8+c.userData.p)*.06);
 mx+=(tx-mx)*.05;my+=(ty-my)*.05;cam.position.x=mx*.8;cam.position.y=1.1-my*.5;cam.lookAt(0,tilt.position.y*.5,0);r.render(sc,cam)})(performance.now());}
"""


def s2():
    hero = f'''<main id="top">
<section class="hero">
 <span class="lab">EVENT PHOTOGRAPHER · RECORDING STUDIO · ELAD</span>
 <h1><span class="mask"><span>היום שלכם,</span></span><span class="mask"><span><em class="s">נשמר לתמיד.</em></span></span></h1>
 <div id="ringBox"><canvas id="gl" data-imgs="{','.join(RING)}" aria-label="טבעת תמונות מאירועים"></canvas></div>
 <div class="hbar"><p>צילום אירועים + אולפן · רש"י 22, אלעד</p><a class="pbtn" href="{WA_LINK}" target="_blank" rel="noopener">לבדיקת תאריך <span class="ar">↖</span></a></div>
 <div class="drag">גררו את הטבעת ⟲</div>
 {facts()}
</section>
'''
    return head('סקיצה 2 · טבעת תמונות', S2_CSS) + hero + body_sections() + f'</main>\n<script type="module">{S2_JS}</script>\n</body>\n</html>\n'


# ---------------------------------------------------------------- S3: scroll dolly into the lens -> flash -> photos
S3_CSS = r"""
.nav .in{background:rgba(255,255,255,.96)}
#lens{position:relative;height:340vh;background:#0f0d0c}
#lens .pin{position:sticky;top:0;height:100vh;overflow:hidden}
#lens canvas{position:absolute;inset:0;width:100%;height:100%}
#lens .glow{position:absolute;inset:0;background:radial-gradient(50% 45% at 50% 45%,rgba(214,150,90,.28),transparent 70%)}
.ln{position:absolute;inset-inline-start:clamp(20px,5vw,80px);bottom:clamp(90px,14vh,150px);color:#f3ece0;z-index:3;transition:opacity .5s,transform .7s var(--e)}
.ln.off{opacity:0;transform:translateY(30px);pointer-events:none}
.ln h1,.ln h2{font:900 clamp(52px,8.6vw,140px)/.92 var(--sans);letter-spacing:-.035em}.ln em{color:#f3d9b8}
.ln .lab{color:#a39a8d;margin-bottom:16px}
.ln p{color:#cfc6b8;margin-top:14px;max-width:34ch}
#flash{position:absolute;inset:0;background:#fff;opacity:0;z-index:4;pointer-events:none}
.shots{position:absolute;inset:0;z-index:5;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:90px var(--g) 30px;opacity:0;pointer-events:none;background:var(--cr)}
.shots img{width:100%;height:100%;object-fit:cover;border-radius:22px;transform:scale(.9);transition:transform 1s var(--e)}
.shots.on img{transform:none}
.shots .cap{position:absolute;inset-inline-start:calc(var(--g) + 20px);bottom:46px;background:#fff;border-radius:999px;padding:10px 10px 10px 10px;padding-inline-start:24px;display:flex;align-items:center;gap:14px;box-shadow:0 20px 50px -20px rgba(0,0,0,.5);font-weight:700}
.prog{position:absolute;top:50%;inset-inline-end:22px;z-index:6;display:grid;gap:8px;transform:translateY(-50%)}.prog i{width:6px;height:24px;border-radius:9px;background:rgba(243,236,224,.25)}.prog i.on{background:#f3ece0}
.after{padding-top:30px}
@media(max-width:900px){.shots{grid-template-columns:1fr 1fr;padding-top:80px}.shots img:nth-child(n+5){display:none}.ln{bottom:120px}.shots .cap{inset-inline:14px;bottom:80px;justify-content:space-between}.prog{display:none}}
"""

S3_JS = r"""
import * as THREE from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const sec=document.getElementById('lens'),cv=sec.querySelector('canvas'),fl=document.getElementById('flash'),shots=document.querySelector('.shots'),L=[...document.querySelectorAll('.ln')],P=[...document.querySelectorAll('.prog i')];
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),ez=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;let r;try{r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){}
let prog=0;function read(){const b=sec.getBoundingClientRect();prog=cl(-b.top/(b.height-innerHeight),0,1);
 const st=prog<.3?0:prog<.66?1:2;L.forEach((el,i)=>el.classList.toggle('off',i!==st||prog>.8));P.forEach((p,i)=>p.classList.toggle('on',i===st));
 const f=cl((prog-.7)/.06,0,1),g=cl((prog-.76)/.08,0,1);fl.style.opacity=f*(1-g);shots.style.opacity=g;shots.classList.toggle('on',g>.5);shots.style.pointerEvents=g>.5?'auto':'none'}
addEventListener('scroll',read,{passive:true});read();
if(r){r.setPixelRatio(Math.min(devicePixelRatio,2));r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.1;
const sc=new THREE.Scene();sc.environment=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;
const cam=new THREE.PerspectiveCamera(32,1,.005,50);const k=new THREE.DirectionalLight(0xffe2c0,2.2);k.position.set(2,3,4);sc.add(k);const rim=new THREE.DirectionalLight(0xff9a5a,2);rim.position.set(-3,1,-3);sc.add(rim);
const g=new THREE.Group();sc.add(g);let lens=new THREE.Vector3(.1,.975,.45),ok=false;
const ld=new GLTFLoader();ld.setMeshoptDecoder(MeshoptDecoder);ld.load('../../_models/camera.glb',gl=>{const m=gl.scene,b=new THREE.Box3().setFromObject(m),c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3());m.position.sub(c);const S=2.6/s.y;g.add(m);g.scale.setScalar(S);
 // find the front of the lens: cast a ray from the front toward the model at lens height
 const rc=new THREE.Raycaster();g.updateMatrixWorld(true);rc.set(new THREE.Vector3(.1,.975,10),new THREE.Vector3(0,0,-1));const h=rc.intersectObject(g,true)[0];lens.set(.1,.975,h?h.point.z:.45);ok=true});
function size(){const w=innerWidth,h=innerHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<.8?44:32;cam.updateProjectionMatrix()}size();addEventListener('resize',size);
let mx=0,tx=0;addEventListener('pointermove',e=>tx=e.clientX/innerWidth-.5,{passive:true});let cur=0;
(function f(t){requestAnimationFrame(f);if(sec.getBoundingClientRect().bottom<0)return;cur=lerp(cur,prog,.1);mx=lerp(mx,tx,.05);
 const a=ez(cl(cur/.3,0,1)),b=ez(cl((cur-.3)/.42,0,1));
 g.rotation.y=lerp(lerp(.9,.35,a),0,b)+mx*.3*(1-b)+Math.sin(t/1400)*.04*(1-b);g.position.y=Math.sin(t/900)*.03*(1-b);
 const side=innerWidth>900?-.9:0;g.position.x=lerp(side,0,b);
 const far=new THREE.Vector3(0,.15,innerWidth<900?8.4:6.6),near=lens.clone().add(new THREE.Vector3(0,0,.32));
 cam.position.lerpVectors(far,near,Math.pow(b,1.6));cam.lookAt(lerp(0,lens.x,b),lerp(.1,lens.y,b),lens.z);r.render(sc,cam)})(0);}
"""


def s3():
    shots = ''.join(f'<img src="{IMG}{i}.jpg" alt="" loading="lazy">' for i in ['3014856', '1456613', '26886881', '1730877', '169190', '2253870', '28678990', '12120347'])
    hero = f'''<main id="top">
<section id="lens"><div class="pin">
 <div class="glow"></div><canvas aria-label="מצלמה בתלת־ממד"></canvas>
 <div class="ln"><span class="lab">EVENT PHOTOGRAPHER · ELAD</span><h1>היום שלכם,<br><em class="s">נשמר לתמיד.</em></h1><p>גללו פנימה, לתוך העדשה.</p></div>
 <div class="ln off"><span class="lab">ONE MOMENT</span><h2>רגע אחד <em class="s">לפני.</em></h2><p>החיוך, הדמעה, הריקוד הראשון. בדיוק כמו שהיה.</p></div>
 <div class="ln off"><span class="lab">CLICK</span><h2>קליק.</h2></div>
 <div id="flash"></div>
 <div class="shots">{shots}<div class="cap">כל האירוע. בגלריה פרטית שלכם.<a class="pbtn" href="{WA_LINK}" target="_blank" rel="noopener">לבדיקת תאריך <span class="ar">↖</span></a></div></div>
 <div class="prog"><i class="on"></i><i></i><i></i></div>
</div></section>
<section class="after">{facts()}</section>
'''
    return head('סקיצה 3 · לתוך העדשה', S3_CSS, '<link rel="preload" href="../../_models/camera.glb" as="fetch" crossorigin>\n') + hero + body_sections() + f'</main>\n<script type="module">{S3_JS}</script>\n</body>\n</html>\n'


if __name__ == '__main__':
    for name, fn in (('s1', s1), ('s2', s2), ('s3', s3)):
        d = os.path.join(ROOT, name); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(fn())
        print('built', name)
