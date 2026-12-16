#!/usr/bin/env python3
"""KAV-style demo generator for local-business sites.

Builds sites/demo/<slug>/index.html from a config dict, reusing the design
system of sites/demo/hatan/index.html (the hand-built KAV reference).
Run: python3 sites/demo/_kav.py [slug ...]
"""
import json, os, re, sys, urllib.parse
from html import escape as E
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
REF = open(os.path.join(HERE, 'hatan', 'index.html'), encoding='utf-8').read()
CSS = re.search(r'<style>(.*?)</style>', REF, re.S).group(1)
CSS += """
.cts{border-top:1px solid var(--ln)}
.cts a,.cts div{display:flex;justify-content:space-between;align-items:center;padding:14px 0;border-bottom:1px solid var(--ln)}
.cts a b{font-weight:600}
.brands{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}
.brands li{border:1px solid rgba(255,255,255,.35);padding:6px 14px;font-size:14px;color:#e9e5dd}
"""

ICON = {
 'tel': '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
 'wa': '<svg viewBox="0 0 24 24"><path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.3z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .8a5 5 0 0 1-2.7-2.7l.8-1-1-2z"/></svg>',
 'arrow': '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
 'close': '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 'shield': '<svg viewBox="0 0 32 32"><path d="M16 3l11 4v8c0 7-5 12-11 14C10 27 5 22 5 15V7z"/><path d="m11 16 4 4 7-8"/></svg>',
 'clock': '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12"/><path d="M16 9v7l5 3"/></svg>',
 'pin': '<svg viewBox="0 0 32 32"><path d="M16 29s9-8.5 9-15a9 9 0 0 0-18 0c0 6.5 9 15 9 15Z"/><circle cx="16" cy="14" r="3"/></svg>',
 'home': '<svg viewBox="0 0 32 32"><path d="M4 15 16 5l12 10M7 13v14h18V13"/><path d="M13 27v-8h6v8"/></svg>',
 'eye': '<svg viewBox="0 0 32 32"><path d="M3 16s5-9 13-9 13 9 13 9-5 9-13 9S3 16 3 16Z"/><circle cx="16" cy="16" r="4"/></svg>',
 'tool': '<svg viewBox="0 0 32 32"><path d="M20 4a6 6 0 0 0-5.6 8.2L4 22.6V28h5.4l10.4-10.4A6 6 0 0 0 28 12l-4 1-3-3 1-4z"/></svg>',
 'star': '<svg viewBox="0 0 32 32"><path d="m16 4 3.6 7.6 8.4 1-6.2 5.8 1.6 8.3L16 22.6l-7.4 4.1 1.6-8.3L4 12.6l8.4-1z"/></svg>',
 'bolt': '<svg viewBox="0 0 32 32"><path d="M18 3 7 18h8l-2 11 12-16h-8z"/></svg>',
 'drop': '<svg viewBox="0 0 32 32"><path d="M16 4s9 10 9 16a9 9 0 0 1-18 0c0-6 9-16 9-16Z"/></svg>',
 'snow': '<svg viewBox="0 0 32 32"><path d="M16 3v26M4.7 9.5l22.6 13M4.7 22.5l22.6-13M12 5l4 4 4-4M12 27l4-4 4 4"/></svg>',
 'phone': '<svg viewBox="0 0 32 32"><rect x="9" y="3" width="14" height="26" rx="2"/><path d="M14 25h4"/></svg>',
}

def isz(slug, name):
    w, h = Image.open(os.path.join(HERE, slug, 'img', name + '.jpg')).size
    return w, h

def img(slug, name, alt='', lazy=True, extra=''):
    w, h = isz(slug, name)
    return f'<img src="img/{name}.jpg" alt="{E(alt)}"{" loading=\"lazy\"" if lazy else " fetchpriority=\"high\""} width="{w}" height="{h}"{extra}>'

def T(s):
    """wrap times / phone numbers so they render LTR inside RTL text"""
    return re.sub(r'(\d{1,2}:\d{2}\s*[–-]\s*\d{1,2}:\d{2}|0\d{1,2}-\d{7})', r'<span class="t">\1</span>', s)

def build(c):
    s = c['slug']
    tel = c['tel']; tel_d = c['tel_display']; wa = c['wa']
    q = urllib.parse.quote(c['address'])
    ann = ''.join(f'<span>{T(x)}</span>' for x in c['marquee'])
    nav = ''.join(f'<a href="#{h}">{E(t)}</a>' for h, t in c['nav'])
    cats = ''.join(
        f'<button class="cat" data-pest="{k}">{img(s, im, extra=(f" style=\"object-position:{pos}\"" if pos else ""))}<span>{E(n)}{ICON["arrow"]}</span></button>'
        for k, n, im, pos in c['cats'])
    more = ''
    if c.get('more'):
        more = '<p class="more">וגם: ' + ' · '.join(f'<button data-pest="{k}">{E(n)}</button>' for k, n in c['more']) + '</p>'
    cards = ''.join(
        f'<a class="card" data-rv data-wa="{E(m)}" href="#"><div class="im"><span class="tag">{E(tag)}</span>{img(s, im, alt)}<span class="cta">{E(cta)}</span></div><div class="meta"><b>{E(t)}</b></div><p class="sub">{E(sub)}</p></a>'
        for tag, im, alt, cta, t, sub, m in c['cards'])
    nums = ''.join(f'<div><b>{(f'<span class="t">{E(b)}</span>') if b[:1].isdigit() else E(b)}</b><span>{E(l)}</span></div>' for b, l in c['nums'])
    chips = ''.join(f'<button type="button" aria-pressed="{"true" if i == 0 else "false"}" data-v="{E(v)}">{E(v)}</button>' for i, v in enumerate(c['form']['chips']))
    sels = ''.join(
        f'<label><span class="lab">{E(lab)}</span><select id="q{i}">' + ''.join(f'<option>{E(o)}</option>' for o in opts) + '</select></label>'
        for i, (lab, opts) in enumerate(c['form']['selects']))
    look = ''.join(f'<figure data-rv>{img(s, im, alt)}<figcaption>{E(cap)}</figcaption></figure>' for im, alt, cap in c['look'])
    steps = ''.join(f'<div data-rv><b>0{i+1}</b><h3>{E(h)}</h3><p>{E(p)}</p></div>' for i, (h, p) in enumerate(c['steps']))
    perks = ''.join(f'<li>{ICON[ic]}<div><b>{E(b)}</b><span>{E(sp)}</span></div></li>' for ic, b, sp in c['perks'])
    cities = ''.join(f'<li>{E(x)}</li>' for x in c['cities'])
    if c.get('hours'):
        hours = '<div class="hours" id="hours">' + ''.join(
            f'<div data-d="{d}"><span>{E(lab)}</span><span{" class=\"t\"" if re.search(r"\d", val) else ""}>{E(val)}</span></div>'
            for d, lab, val in c['hours']) + '</div><p class="openst" id="openst"><i></i><span></span></p>'
    else:
        hours = '<div class="cts">' + ''.join(
            f'<a href="{h}"><span>{E(lab)}</span><b class="t">{E(v)}</b></a>' for lab, v, h in c['contacts']) + '</div>'
    faq = ''.join(f'<details><summary>{E(qq)}</summary><p>{E(a)}</p></details>' for qq, a in c['faq'])
    fserv = ''.join(f'<li>{E(x)}</li>' for x in c['footer_services'])
    fhours = ''.join(f'<li>{T(E(x))}</li>' for x in c['footer_hours'])
    fcont = ''.join(f'<li><a class="t" href="tel:{t}">{E(d)}</a></li>' for t, d in c.get('phones', [(tel, tel_d)]))
    brands = ''
    if c.get('brands'):
        brands = '<ul class="brands">' + ''.join(f'<li>{E(b)}</li>' for b in c['brands']) + '</ul>'
    jscfg = json.dumps({'wa': wa, 'hi': c['hi'], 'P': c['P'], 'dmsg': c['dmsg'], 'fmsg': c['fmsg'], 'fmsg_def': c.get('fmsg_def', 'תקלה'),
                        'H': c.get('open_rules'), 'off': c.get('off_text', 'סגור עכשיו · אפשר להשאיר הודעה בוואטסאפ')}, ensure_ascii=False)
    hero_pos = c.get('hero_pos', '58% 40%')
    hw, hh = isz(s, 'hero')

    return f'''<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{E(c['title'])}</title>
<meta name="description" content="{E(c['desc'])}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#f3f0ea">
<meta property="og:title" content="{E(c['title'])}"><meta property="og:description" content="{E(c['desc'])}"><meta property="og:image" content="img/hero.jpg">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23151412'/%3E%3Cpath d='M14 36h36' stroke='%23f3f0ea' stroke-width='6'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@400;500&family=Heebo:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<style>{CSS}.hero>img{{object-position:{hero_pos}}}</style>
</head>
<body>
<div class="demo">הצעה לעיצוב מחדש · זה עדיין לא האתר הרשמי</div>
<div class="ann" aria-label="הודעות"><div class="track">
{ann}
{ann}
</div></div>

<header class="hdr" id="hdr"><div class="w">
  <nav class="nav" aria-label="ראשי">{nav}</nav>
  <button class="ic burger" id="burger" aria-label="תפריט"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg></button>
  <a class="logo" href="#top">{E(c['logo'])}<small>{E(c['logo_sub'])}</small></a>
  <div class="tools">
    <a class="tel t" href="tel:{tel}">{tel_d}</a>
    <a class="ic" href="tel:{tel}" aria-label="להתקשר">{ICON['tel']}</a>
    <a class="ic" href="https://wa.me/{wa}" target="_blank" rel="noopener" aria-label="וואטסאפ">{ICON['wa']}</a>
  </div>
</div></header>

<div class="menu" id="menu" aria-label="תפריט נייד">
  <div class="top"><span class="logo" style="justify-self:start;text-align:start">{E(c['logo'])}</span><button class="ic" data-close aria-label="סגירה">{ICON['close']}</button></div>
  <nav>{nav}<a href="#quote">הודעה מהירה</a></nav>
  <div class="foot">{E(c['address'])} · <a class="t" href="tel:{tel}">{tel_d}</a></div>
</div>

<main id="top">
<section class="hero">
  {img(s, 'hero', c['hero_alt'], lazy=False)}
  <div class="w">
    <div class="in">
      <span class="eyebrow">{E(c['hero_eyebrow'])}</span>
      <h1 class="h-xl">{c['hero_h1']}</h1>
      <p class="rate">{c['hero_rate']}</p>
    </div>
    <div class="acts"><a class="btn white" href="tel:{tel}">להתקשר</a><a class="btn ghost-w" href="#quote">הודעה בוואטסאפ</a></div>
  </div>
</section>

<section class="sec tight" id="what"><div class="w">
  <div class="shead"><div><span class="eyebrow">{E(c['cats_eyebrow'])}</span><h2 class="h-m">{E(c['cats_h'])}</h2></div><a class="link" href="#quote">לא בטוחים? תשלחו הודעה</a></div>
  <div class="cats">{cats}</div>
  {more}
</div></section>

<section class="sec" style="padding-top:0" id="services"><div class="w">
  <div class="shead"><div><span class="eyebrow">{E(c['cards_eyebrow'])}</span><h2 class="h-l">{E(c['cards_h'])}</h2></div><a class="link" href="tel:{tel}">לתאם בטלפון</a></div>
  <div class="grid">{cards}</div>
</div></section>

<section class="sec" style="padding-top:0" id="story"><div class="w split">
  <figure data-rv>{img(s, c['story_img'], c['story_alt'])}</figure>
  <div class="txt" data-rv>
    <span class="eyebrow">{E(c['story_eyebrow'])}</span>
    <h2 class="h-l">{E(c['story_h'])}</h2>
    <blockquote>{E(c['story_quote'])}</blockquote>
    <p class="lead">{E(c['story_p'])}</p>
    <a class="btn line" href="tel:{tel}">{E(c['story_cta'])}</a>
    <div class="nums">{nums}</div>
  </div>
</div></section>

<section class="sec statement"><div class="w">
  <p data-rv>{c['statement']}</p>
  <small>{E(c['statement_small'])}</small>
  {brands}
</div></section>

<section class="sec" id="quote"><div class="w">
  <form class="qq" id="qq" data-rv>
    <div><span class="eyebrow">הודעה מהירה</span><h2 class="h-l" style="margin-top:12px">{E(c['form']['h'])}</h2><p class="lead" style="margin-top:14px">{E(c['form']['p'])}</p></div>
    <div>
      <span class="lab" id="l1">{E(c['form']['chips_label'])}</span>
      <div class="chips" role="group" aria-labelledby="l1">{chips}</div>
      <div class="row2">{sels}</div>
      <button class="btn" type="submit" style="width:100%">{E(c['form']['btn'])}</button>
      <p class="note">מעדיפים לדבר? <a class="link t" href="tel:{tel}">{tel_d}</a></p>
    </div>
  </form>
</div></section>

<section class="sec" style="padding-top:0"><div class="w">
  <div class="shead"><div><span class="eyebrow">איך זה עובד</span><h2 class="h-l">{E(c['steps_h'])}</h2></div></div>
  <div class="look">{look}</div>
  <div class="steps">{steps}</div>
</div></section>

<section class="sec tight" style="padding-top:0"><div class="w"><ul class="perks">{perks}</ul></div></section>

<section class="sec" style="padding-top:0" id="area"><div class="w area">
  <div data-rv>
    <span class="eyebrow">{E(c['area_eyebrow'])}</span>
    <h2 class="h-l" style="margin-top:12px">{E(c['area_h'])}</h2>
    <p class="lead" style="margin-top:14px">{E(c['area_p'])}</p>
    <ul class="cities">{cities}</ul>
    {hours}
  </div>
  <div class="map" data-rv><iframe title="מפה: {E(c['address'])}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q={q}&amp;z=15&amp;output=embed"></iframe></div>
</div></section>

<section class="sec" style="padding-top:0" id="faq"><div class="w">
  <div class="shead"><div><span class="eyebrow">שאלות נפוצות</span><h2 class="h-l">לפני שמתקשרים.</h2></div></div>
  <div class="faq">{faq}</div>
</div></section>
</main>

<footer><div class="w">
  <div class="ft">
    <div><span class="logo">{E(c['logo'])}<small>{E(c['logo_sub'])}</small></span><p style="max-width:34ch;margin-top:16px">{E(c['footer_about'])}</p></div>
    <div><h4>שירותים</h4><ul>{fserv}</ul></div>
    <div><h4>{E(c.get('footer_hours_h', 'שעות'))}</h4><ul>{fhours}</ul></div>
    <div><h4>יצירת קשר</h4><ul>{fcont}<li><a href="mailto:{c['email']}">{c['email']}</a></li><li>{E(c['address'])}</li><li><a href="https://waze.com/ul?q={q}" target="_blank" rel="noopener">ניווט ב־Waze</a></li></ul></div>
  </div>
  <div class="fine"><span>© {E(c['name'])}</span><span>הצעת עיצוב מאת אורי · סטודיו לאתרים · תמונות להמחשה (Pexels)</span></div>
  <div class="giant" aria-hidden="true">{E(c['giant'])}</div>
</div></footer>

<div class="scrim" id="scrim"></div>
<aside class="drawer" id="drawer" aria-label="{E(c['drawer_title'])}" aria-hidden="true">
  <div class="dh"><b>{E(c['drawer_title'])}</b><button class="ic" data-close aria-label="סגירה">{ICON['close']}</button></div>
  <div class="dtabs" id="dtabs" role="tablist"></div>
  <div class="dbody" id="dbody"></div>
  <div class="df"><a class="btn" id="dwa" target="_blank" rel="noopener">{E(c['drawer_btn'])}</a><a class="btn line" href="tel:{tel}">להתקשר <span class="t">{tel_d}</span></a></div>
</aside>

<nav class="mbar" id="mbar" aria-label="פעולות מהירות">
  <a href="tel:{tel}">{ICON['tel']}להתקשר</a>
  <a href="https://wa.me/{wa}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.3z"/></svg>וואטסאפ</a>
</nav>

<script>
var C={jscfg};
{JS}
</script>
</body>
</html>
'''

JS = r"""(function(){
var d=document,H=d.documentElement;H.classList.add('js');
function wa(t){return 'https://wa.me/'+C.wa+'?text='+encodeURIComponent(C.hi+' '+t)}
var hdr=d.getElementById('hdr'),mbar=d.getElementById('mbar');
function onS(){var y=scrollY;hdr.classList.toggle('sc',y>10);mbar.classList.toggle('on',y>500)}
addEventListener('scroll',onS,{passive:true});onS();
var els=[].slice.call(d.querySelectorAll('[data-rv]'));
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var el=e.target,sib=[].slice.call(el.parentNode.children).filter(function(x){return x.hasAttribute('data-rv')});el.style.transitionDelay=Math.max(0,sib.indexOf(el))*90+'ms';el.classList.add('in');io.unobserve(el)}})},{rootMargin:'0px 0px -8% 0px'});els.forEach(function(el){io.observe(el)})}else els.forEach(function(el){el.classList.add('in')});
[].forEach.call(d.querySelectorAll('[data-wa]'),function(a){a.href=wa(a.dataset.wa);a.target='_blank';a.rel='noopener'});
var menu=d.getElementById('menu');
d.getElementById('burger').onclick=function(){menu.classList.add('open')};
[].forEach.call(menu.querySelectorAll('nav a'),function(a){a.addEventListener('click',function(){menu.classList.remove('open')})});
var P=C.P,dr=d.getElementById('drawer'),sc=d.getElementById('scrim'),tabs=d.getElementById('dtabs'),body=d.getElementById('dbody'),dwa=d.getElementById('dwa');
tabs.innerHTML=P.map(function(x){return '<button role="tab" data-k="'+x.k+'">'+x.n+'</button>'}).join('');
function show(k){var x=P.filter(function(p){return p.k===k})[0];
 [].forEach.call(tabs.children,function(b){b.setAttribute('aria-selected',b.dataset.k===k)});
 body.innerHTML='<img src="img/'+x.img+'.jpg" alt=""><div class="in"><span class="eyebrow">'+x.t+'</span><h3>'+x.n+'</h3><p>'+x.p+'</p><ul>'+x.l.map(function(i){return '<li>'+i+'</li>'}).join('')+'</ul></div>';
 dwa.href=wa(C.dmsg.replace('{n}',x.m||x.n));body.scrollTop=0;}
function openD(k){show(k);dr.classList.add('open');sc.classList.add('on');dr.setAttribute('aria-hidden','false')}
function close(){dr.classList.remove('open');sc.classList.remove('on');dr.setAttribute('aria-hidden','true');menu.classList.remove('open')}
d.addEventListener('click',function(e){var b=e.target.closest('[data-pest]');if(b)openD(b.dataset.pest);var t=e.target.closest('#dtabs [data-k]');if(t)show(t.dataset.k);if(e.target.closest('[data-close]'))close()});
sc.onclick=close;addEventListener('keydown',function(e){if(e.key==='Escape')close()});
var chips=[].slice.call(d.querySelectorAll('.chips button'));
chips.forEach(function(c){c.onclick=function(){c.setAttribute('aria-pressed',c.getAttribute('aria-pressed')==='true'?'false':'true')}});
d.getElementById('qq').addEventListener('submit',function(e){e.preventDefault();
 var p=chips.filter(function(c){return c.getAttribute('aria-pressed')==='true'}).map(function(c){return c.dataset.v});
 var a=d.getElementById('q0'),b=d.getElementById('q1');
 window.open(wa(C.fmsg.replace('{p}',p.length?p.join(', '):C.fmsg_def||'תקלה').replace('{a}',a?a.value:'').replace('{b}',b?b.value:'')),'_blank','noopener')});
if(C.H){try{var now=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Jerusalem'})),day=now.getDay(),m=now.getHours()*60+now.getMinutes();
 [].forEach.call(d.querySelectorAll('#hours [data-d]'),function(r){if(r.dataset.d.split(',').indexOf(String(day))>-1)r.classList.add('now')});
 var op=C.H.some(function(h){return h[0].indexOf(day)>-1&&m>=h[1]&&m<h[2]});var st=d.getElementById('openst');
 st.querySelector('span').textContent=op?'פתוח עכשיו':C.off;if(!op)st.classList.add('off');}catch(e){}}
})();"""

def main():
    sys.path.insert(0, HERE)
    from _kav_sites import SITES
    want = sys.argv[1:] or list(SITES)
    for slug in want:
        c = SITES[slug]; c['slug'] = slug
        html = build(c)
        open(os.path.join(HERE, slug, 'index.html'), 'w', encoding='utf-8').write(html)
        print('built', slug, len(html))

if __name__ == '__main__':
    main()
