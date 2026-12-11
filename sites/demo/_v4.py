#!/usr/bin/env python3
"""Template v4 — editorial (KAV design language) + smart quote assistant per trade.
Data lives in _garages.py. Shared assets: sites/demo/v4/v4.css, v4/smart.js."""
import json
import re
import urllib.parse

from _v3 import IC, icon, _lum, _rgb, PHONE, WA, PIN

V = '1'
MENU = '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg>'
X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>'


KINDS = {'garage': 'kl-electric russky gini rafol asyag sun-motors gil-ram girim-2000 hamania auto-fix',
         'roof': 'zafririm moran-itum dudi-gag ziput10 halabi reaem', 'moving': 'goldraych ahim-levi zohar-express',
         'lock': 'tanami key-man donlock', 'plumb': 'or-experts alush-plumbing bengolan tidhar almog', 'pest': 'elad-hadbara hatan',
         'ac': 'alex-ac hazvi kfir-ac haim-ac', 'appliance': 'pablo kerur-rahamim', 'heat': 'shemesh'}


def kind(g):
    if g.get('kind'):
        return g['kind']
    for k, v in KINDS.items():
        if g['slug'] in v.split():
            return k
    t = g['sub'] + ' ' + ' '.join(s for s, _ in g['services'])
    for k, rx in [('appliance', 'מקרר.*כביסה|כביסה.*מקרר'), ('heat', 'משאבות חום|דוד'), ('garage', 'מוסך|רכב|גיר'),
                  ('ac', 'מיזוג|מזגנ'), ('moving', 'הובל'), ('lock', 'מנעול|מפתח|צילינדר'),
                  ('roof', 'איטום|גג'), ('plumb', 'אינסטל|נזיל|סתימ'), ('pest', 'הדבר')]:
        if re.search(rx, t):
            return k
    return 'garage'


INTRO = {
    'garage': ('כמה זה יעלה? תדעו לפני שמגיעים.', 'כותבים מה קורה לרכב, בוחרים סוג ושנה, ומקבלים טווח מחיר משוער. אחר כך שולחים את הכל בלחיצה, ומתאמים.'),
    'ac': ('מה קורה עם המזגן? תשאלו אותנו קודם.', 'מתארים את התקלה או את החדר, ומקבלים הערכה ראשונית — כולל איזה מזגן מתאים לגודל החדר.'),
    'heat': ('מים חמים, חימום, חיסכון. מה מתאים לכם?', 'מתארים מה קורה בבית ומקבלים כיוון ראשוני ומחיר משוער, עוד לפני שמתקשרים.'),
    'appliance': ('משהו התקלקל? תבדקו כמה זה יעלה.', 'בוחרים מכשיר ומתארים את התקלה. מקבלים הערכה ראשונית ושולחים בלחיצה.'),
    'lock': ('נתקעתם? תדעו מה המחיר לפני שמגיעים.', 'כותבים מה קרה ומתי, ומקבלים טווח מחיר שקוף. בלי הפתעות כשהמנעולן כבר ליד הדלת.'),
    'moving': ('כמה תעלה ההובלה? חצי דקה ויש כיוון.', 'גודל דירה, קומות, מרחק ואריזה. מקבלים טווח מחיר וגודל צוות, ושולחים את הפרטים לתיאום.'),
    'roof': ('כמה יעלה לאטום? חשבו לבד.', 'סוג המשטח, שטח ומצב. מקבלים טווח מחיר ושיטת איטום מומלצת, ואז מתאמים בדיקה.'),
    'plumb': ('מה הבעיה? תקבלו כיוון ומחיר.', 'מתארים מה רואים — כתם, סתימה, חשבון מים — ומקבלים הערכה ראשונית ומה עושים בדרך כלל.'),
    'pest': ('מה צריך להדביר? כמה זה עולה?', 'בוחרים מזיק וגודל נכס, ומקבלים הערכה ראשונית ומה כולל הטיפול.'),
}


def esc(s):
    return s.replace('"', '&quot;')


def render4(g):
    k = kind(g)
    tel = g['phones'][0].replace('-', '')
    q = urllib.parse.quote(g['addr'])
    waze = f'https://waze.com/ul?q={q}&navigate=yes'
    mob = next((p for p in g['phones'] if p.startswith('05')), None)
    wa = f"https://wa.me/972{mob.replace('-', '')[1:]}" if mob else ''
    nomap = g.get('nomap')
    img1 = g.get('img1', 'garage-wall'); img2 = g.get('img2', 'garage-engine')
    img3 = g.get('img3') or ('garage-oil' if img1 == 'garage-wall' else img2)
    avail = g.get('avail') or (f"{g['hours'][0][0]} {g['hours'][0][1]}" if g['hours'] else 'זמינים בטלפון')
    name = g['name']

    acc, acc2 = g['acc'], g['acc2']
    ac = acc if 40 < _lum(acc) < 190 else (acc2 if 40 < _lum(acc2) < 200 else '#151412')
    actx = '#111' if _lum(ac) > 165 else '#fff'
    ac2 = ac if _lum(ac) < 150 else '#151412'  # accent used as text on light bg
    hi = acc2 if _lum(acc2) > 110 else '#e09a7c'
    h1_plain = re.sub('<[^>]+>', ' ', g['h1']).strip()
    h1 = g['h1']

    # announcement + perks — facts only
    promise = g.get('promise') or [f"{g['badge'][0]} · {g['badge'][1]}", g['city'] + ' והסביבה', avail]
    ann_items = list(dict.fromkeys(promise + [avail, f"{g['phones'][0]}"]))
    ann = ''.join(f'<span>{t}</span>' for t in ann_items) * 4
    perk_src = [(g['badge'][0], g['badge'][1])]
    if g.get('rating'):
        perk_src.append((f"{g['rating']}★ בדפי זהב", f"{g['reviews']} חוות דעת"))
    perk_src += [tuple(t) for t in g.get('trust', [])]
    perk_src += [(p, '') for p in promise]
    seen, perks = set(), []
    for a, b in perk_src:
        if a not in seen and len(perks) < 4:
            seen.add(a); perks.append((a, b))
    perk_icons = ['shield', 'chat', 'bolt', 'wrench']
    def picon(txt, i):
        ic = icon(txt)
        return ic if IC['wrench'] not in ic else f'<svg viewBox="0 0 24 24" class="s">{IC[perk_icons[i]]}</svg>'
    perks_html = ''.join(f'<li>{picon(a + " " + b, i)}<div><b>{a}</b><span>{b}</span></div></li>' for i, (a, b) in enumerate(perks))

    svc = ''.join(f'<li class="rvi"><span class="n">{i + 1:02d}</span><div><h3>{t}</h3><p>{p}</p></div><span class="ic">{icon(t)}</span></li>'
                  for i, (t, p) in enumerate(g['services']))

    stats = [(g['badge'][0], g['badge'][1])]
    if g.get('rating'):
        stats.append((g['rating'] + '★', f'{g["reviews"]} חוות דעת'))
    stats += [tuple(t) for t in g.get('trust', [])]
    stats.append((str(len(g['services'])), 'תחומי שירות'))
    s2, st = set(), []
    for a, b in stats:
        if a not in s2:
            s2.add(a); st.append((a, b))
    nums = ''.join(f'<div><b data-count="{a}">{a}</b><span>{b}</span></div>' for a, b in st[:3])

    steps = g.get('steps') or [('מתקשרים או שולחים מהאתר', 'מספרים מה קרה. עונה בעל המקצוע, לא מוקד.'),
                               ('מקבלים הסבר ומחיר', 'מה צריך לעשות, כמה זה עולה ומתי. בלי הפתעות.'),
                               ('גומרים עם זה', 'עושים את העבודה כמו שצריך ומשאירים מסודר.')]
    steps_html = ''.join(f'<li><span>{i + 1}</span><h3>{a}</h3><p>{b}</p></li>' for i, (a, b) in enumerate(steps))

    areas = g.get('areas')
    areas_html = ''.join(f'<li>{a}</li>' for a in areas) if areas else f'<li>{g["city"]}</li><li>והסביבה</li>'
    hours_html = ''.join(f'<div><span>{d}</span><b class="ltr">{h}</b></div>' for d, h in g['hours']) if g['hours'] else f'<div><span>זמינות</span><b>{avail}</b></div><div><span>תיאום</span><b>בטלפון</b></div>'
    phones_html = '<br>'.join(f'<a class="ltr" href="tel:{p.replace("-", "")}">{p}</a>' for p in g['phones'])

    faq = [('איך מקבלים הצעת מחיר?', f'אפשר לקבל הערכה ראשונית בעוזר החכם למעלה, ואז להתקשר ל־<a class="ltr" href="tel:{tel}">{g["phones"][0]}</a>' + (' או לשלוח את הפרטים בוואטסאפ' if wa else '') + '.'),
           ('ההערכה באתר היא המחיר הסופי?', 'לא. זו הערכה ראשונית שעוזרת לדעת למה לצפות. המחיר הסופי נקבע אחרי בדיקה, ותמיד מאושר מראש.'),
           ('באילו אזורים אתם נותנים שירות?', (', '.join(areas) + '.') if areas else f'{g["addr"]} והסביבה.'),
           ('מה שעות הפעילות?', ('; '.join(f'{d} {h}' for d, h in g['hours']) + '.') if g['hours'] else f'{avail}. אפשר לתאם בטלפון.')]
    if not nomap:
        faq.append(('איך מגיעים?', f'{g["addr"]}. <a href="{waze}">ניווט בוויז</a>.'))
    faq_html = ''.join(f'<details><summary>{qq}</summary><p>{aa}</p></details>' for qq, aa in faq)

    media = (f'<figure class="map"><img src="../../assets/img/{img3}.jpg" alt="" loading="lazy"></figure>' if nomap else
             f'<div class="map"><iframe title="מפה: {g["addr"]}" loading="lazy" src="https://maps.google.com/maps?q={q}&z=16&output=embed"></iframe></div>')
    nav_btn = f'<a class="btn line" href="tel:{tel}">{PHONE}{g["phones"][0]}</a>' if nomap else f'<a class="btn line" href="{waze}">{PIN}ניווט בוויז</a>'
    alt_btn = f'<a class="btn line" href="{wa}">{WA}וואטסאפ</a>' if wa else nav_btn
    intro_h, intro_p = INTRO[k]
    mark_len = len(name)
    big = name if mark_len <= 14 else name.split()[0] if len(name.split()[0]) > 3 else name

    biz = json.dumps({'kind': k, 'name': name, 'tel': tel, 'wa': wa, 'pension': 'פנסיונר' in json.dumps(g, ensure_ascii=False),
                      'waIc': WA, 'telIc': PHONE}, ensure_ascii=False)

    nav = '<a href="#smart-sec">הצעת מחיר</a><a href="#services">שירותים</a><a href="#about">עלינו</a><a href="#faq">שאלות</a><a href="#contact">צור קשר</a>'

    return f"""<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<title>{name} · {g['city']}</title>
<meta name="description" content="{esc(name)} — {esc(h1_plain)}. {g['phones'][0]}">
<meta property="og:title" content="{esc(name)} · {g['city']}"><meta property="og:image" content="../../assets/img/{img1}.jpg">
<meta name="theme-color" content="#f3f0ea">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@400;500&family=Heebo:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../v4/v4.css?v={V}">
<style>:root{{--ac:{ac};--actx:{actx};--ac2:{ac2};--hi:{hi}}}</style>
</head>
<body>
<div class="demo">הצעה לעיצוב מחדש של האתר של <b>{name}</b> · זה עדיין לא האתר הרשמי</div>
<div class="ann" aria-hidden="true"><div class="track">{ann}</div></div>
<header class="hdr"><div class="w">
  <nav class="nav" aria-label="ראשי">{nav}</nav>
  <button class="burger" id="burger" aria-label="תפריט">{MENU}</button>
  <a class="brand" href="#"><b>{name}</b><small>{g['sub']}</small></a>
  <div class="tools"><a class="tel ltr" href="tel:{tel}">{g['phones'][0]}</a><a class="btn acc" href="#smart-sec">הצעת מחיר <span>ב־30 שניות</span></a></div>
</div></header>
<div class="menu" id="menu"><div class="top"><b style="font:800 20px var(--sans)">{name}</b><button class="burger" style="display:grid" data-close aria-label="סגירה">{X}</button></div>
  <nav>{nav}</nav>
  <div class="foot"><a class="btn acc" href="tel:{tel}">{PHONE}{g['phones'][0]}</a>{alt_btn}</div></div>

<main>
<section class="hero">
  <img src="../../assets/img/{img1}.jpg" alt="{g.get('alt1', '')}" fetchpriority="high">
  <div class="w">
    <div class="in">
      <span class="eyebrow"><i class="dot"></i>{g['sub']} · {avail}</span>
      <h1 class="h-xl">{h1}</h1>
      <p class="lead">{g['lead']}</p>
    </div>
    <div class="acts"><a class="btn white" href="#smart-sec">הצעת מחיר משוערת</a><a class="btn ghost-w" href="tel:{tel}">{PHONE}{g.get('cta', 'להתקשר עכשיו')}</a></div>
  </div>
</section>

<div class="w"><ul class="perks">{perks_html}</ul></div>

<section class="sec smart" id="smart-sec"><div class="w">
  <div class="intro rv">
    <span class="badge-ai"><i></i>עוזר חכם · חדש באתר</span>
    <h2 class="h-l">{intro_h}</h2>
    <p class="lead">{intro_p}</p>
    <ul><li><b>01</b>כותבים במילים שלכם, העוזר מזהה את הבעיה</li><li><b>02</b>מקבלים טווח מחיר ומה כלול</li><li><b>03</b>שולחים {'בוואטסאפ' if wa else 'או מתקשרים'} — והפרטים כבר אצלנו</li></ul>
  </div>
  <div id="smart" class="rv"></div>
</div></section>

<section class="sec" id="services"><div class="w">
  <div class="shead rv"><div><span class="eyebrow">{g.get('svc_sub', 'השירותים שלנו')}</span><h2 class="h-l">{g.get('svc_h', 'מה אנחנו עושים')}</h2></div>
    <p>{g['city']} והסביבה. מתקשרים, מספרים מה צריך, ומקבלים תשובה ישירה מבעל המקצוע.</p></div>
  <ul class="svc">{svc}</ul>
</div></section>

<section class="sec" id="about" style="padding-top:0"><div class="w split">
  <figure class="rv"><img src="../../assets/img/{img2}.jpg" alt="{g.get('alt2', '')}" loading="lazy"><figcaption>תמונה להמחשה</figcaption></figure>
  <div class="txt rv">
    <span class="eyebrow">איך זה עובד</span>
    <h2 class="h-l" style="margin-top:12px">פשוט, ישר וברור.</h2>
    <ol class="steps">{steps_html}</ol>
    <div class="nums">{nums}</div>
  </div>
</div></section>

<section class="sec statement"><div class="w rv">
  <p>{g['story']}</p><span class="who">{name} · {g['city']}</span>
</div></section>

<section class="sec" id="faq"><div class="w two">
  <div class="rv"><span class="eyebrow">אזורי שירות</span><h2 class="h-l" style="margin-top:12px">איפה אנחנו עובדים</h2><ul class="chips">{areas_html}</ul></div>
  <div class="rv"><span class="eyebrow">שאלות נפוצות</span><div class="acc" style="margin-top:22px">{faq_html}</div></div>
</div></section>

<section style="padding-bottom:clamp(64px,9vw,128px)"><div class="w"><div class="cbox rv">
  <div><span class="eyebrow">מוכנים?</span><h2 class="h-l" style="margin-top:12px">{g.get('cta_h', 'צריכים אותנו? אנחנו פה.')}</h2><p>{g.get('cta_p', 'מתקשרים ומקבלים תשובה ישירה, בלי מוקדים ובלי סיבובים.')}</p></div>
  <div><a class="bigtel ltr" href="tel:{tel}">{g['phones'][0]}</a><div class="acts"><a class="btn" href="tel:{tel}">{PHONE}{g.get('cta', 'להתקשר עכשיו')}</a>{alt_btn}</div></div>
</div></div></section>

<section id="contact"><div class="w ct">
  <div class="rv"><h3>{'שעות פעילות' if g['hours'] else 'זמינות'}</h3><div class="hrs">{hours_html}</div></div>
  <div class="rv"><h3>פרטי קשר</h3><dl><dt>כתובת</dt><dd>{g['addr']}</dd><dt>טלפון</dt><dd>{phones_html}</dd></dl>{nav_btn}</div>
  {media}
</div></section>
</main>

<footer class="ftr"><div class="w">
  <div class="top">
    <div><span class="nm">{name}</span><p style="max-width:36ch">{g['sub']}. {g['addr']}.</p></div>
    <div><h4>ניווט</h4><ul><li><a href="#smart-sec">הצעת מחיר</a></li><li><a href="#services">שירותים</a></li><li><a href="#faq">שאלות נפוצות</a></li><li><a href="#contact">צור קשר</a></li></ul></div>
    <div><h4>דברו איתנו</h4><ul>{''.join(f'<li><a class="ltr" href="tel:{p.replace("-", "")}">{p}</a></li>' for p in g['phones'])}{f'<li><a href="{wa}">וואטסאפ</a></li>' if wa else ''}</ul></div>
  </div>
  <div class="bot"><span>© {name}</span><span>הצעת עיצוב מאת אורי · סטודיו לאתרים · תמונות להמחשה</span></div>
  <div class="big-mark" aria-hidden="true">{big}</div>
</div></footer>
<div class="mbar" id="mbar"><a class="btn acc" href="tel:{tel}">{PHONE}להתקשר</a><a class="btn line" href="#smart-sec">הצעת מחיר</a></div>

<script>window.BIZ={biz};</script>
<script src="../v4/smart.js?v={V}"></script>
<script>
(function(){{var h=document.querySelector('.hdr'),mb=document.getElementById('mbar'),m=document.getElementById('menu');
addEventListener('scroll',function(){{var y=scrollY;h.classList.toggle('sc',y>20);mb.classList.toggle('on',y>500)}},{{passive:true}});
document.getElementById('burger').onclick=function(){{m.classList.add('open')}};
m.addEventListener('click',function(e){{if(e.target.closest('[data-close],nav a,.foot a'))m.classList.remove('open')}});
var els=document.querySelectorAll('.rv,.svc li');
if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches){{els.forEach(function(e){{e.classList.add('on')}});return}}
var io=new IntersectionObserver(function(es){{es.forEach(function(e){{if(!e.isIntersecting)return;var t=e.target;t.classList.add('on');io.unobserve(t);
t.querySelectorAll('[data-count]').forEach(function(b){{var mm=b.dataset.count.match(/^(\\D*)(\\d+(?:\\.\\d)?)(.*)$/);if(!mm)return;var n=parseFloat(mm[2]),d=mm[2].indexOf('.')>-1?1:0;if(n>1900&&n<2100)return;var s=performance.now();
(function f(now){{var p=Math.min(1,(now-s)/1400);b.textContent=mm[1]+(n*(1-Math.pow(1-p,3))).toFixed(d)+mm[3];if(p<1)requestAnimationFrame(f)}})(s)}})}})}},{{rootMargin:'0px 0px -8% 0px'}});
els.forEach(function(el){{if(!el.classList.contains('rv'))el.classList.add('rv');var i=[].indexOf.call(el.parentNode.children,el);el.style.transitionDelay=(i%4)*90+'ms';io.observe(el)}});}})();
</script>
</body>
</html>
"""
