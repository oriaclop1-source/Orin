#!/usr/bin/env python3
"""Template v3 for local-business redesign demos (data lives in _garages.py).
Run: python3 sites/demo/_garages.py  (it renders every entry with render3)."""
import re
import urllib.parse

PHONE = '<svg viewBox="0 0 24 24" class="f"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>'
WA = '<svg viewBox="0 0 24 24" class="f"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.3.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>'
PIN = '<svg viewBox="0 0 24 24" class="f"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>'
ARROW = '<svg viewBox="0 0 24 24" class="s ar"><path d="M19 12H5m6-6-6 6 6 6"/></svg>'

# line icons (stroke) picked by keywords in the service title
IC = {
    'snow': '<path d="M12 2v20M4.9 6l14.2 12M19.1 6 4.9 18M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5"/>',
    'flame': '<path d="M12 22c4 0 7-2.7 7-6.7 0-4.3-3.6-6.6-4.3-10.3-2.3 1.4-3.4 3.6-3.2 6.2C10 10 9 8.6 8.8 7 6.5 9 5 11.6 5 15.3 5 19.3 8 22 12 22z"/>',
    'key': '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9m-3 3 3 3m-6 0 2 2"/>',
    'drop': '<path d="M12 3s7 7.6 7 12.2A7 7 0 0 1 5 15.2C5 10.6 12 3 12 3z"/>',
    'roof': '<path d="m2 12 10-8 10 8M5 10v10h14V10M10 20v-6h4v6"/>',
    'truck': '<path d="M2 6h12v10H2zM14 10h4l4 4v2h-8z"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
    'car': '<path d="M5 16h14M3 16v-4l2-5h14l2 5v4h-2M5 16H3"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/>',
    'bolt': '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    'bug': '<path d="M9 7a3 3 0 0 1 6 0M8 9h8v6a4 4 0 0 1-8 0zM4 12h4M16 12h4M5 7l3 2M19 7l-3 2M5 19l3-2M19 19l-3-2"/>',
    'hammer': '<path d="m14 6 4 4M3 21l9-9M12 4l6 6-3 3-6-6z"/>',
    'chat': '<path d="M4 5h16v11H9l-5 4z"/>',
    'box': '<path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>',
    'shield': '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    'wrench': '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-2.5z"/>',
}
KW = [('snow', 'מזג|מיזוג|VRF|VRV|צ׳ילר|קירור|מקרר'), ('flame', 'חימום|משאב|דוד|הסקה|מחמם|תנור'), ('key', 'מנעול|צילינדר|פריצ|מפתח|כספ|מאסטר|שלט|חותמ'),
      ('drop', 'צנרת|סתימ|ברז|אינסטל|נזיל|מים|רטיב|עובש|ביוב|כביסה|מדיח'), ('roof', 'גג|איטום|זפת|יריע|רעפ|בידוד|מרזב|הצפה|תשתית'),
      ('truck', 'הובל'), ('box', 'אריזה|אחסנ|פירוק|פריטים'), ('car', 'רכב|מוסך|מנוע|בלמ|טסט|צמיג|גיר|פחחות|מיזוג לרכב|דיאגנוסטיקה|טיפול'),
      ('bolt', 'חשמל|מצבר'), ('bug', 'הדבר|ג׳וק|ג׳ל|נמל|מזיק|מכרס|יונים'), ('hammer', 'שיפוץ|גבס|אמבט|בנייה|תיקון|חלונות'),
      ('chat', 'ייעוץ|חוות דעת|בדק'), ('shield', 'אחריות|ביטוח|פיקוח|פרויקט')]


def icon(title):
    for k, rx in KW:
        if re.search(rx, title):
            return f'<svg viewBox="0 0 24 24" class="s">{IC[k]}</svg>'
    return f'<svg viewBox="0 0 24 24" class="s">{IC["wrench"]}</svg>'


def _rgb(h):
    h = h.lstrip('#'); h = ''.join(c * 2 for c in h) if len(h) == 3 else h
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def _lum(h):
    r, g, b = _rgb(h); return 0.299 * r + 0.587 * g + 0.114 * b


def render3(g):
    tel = g['phones'][0].replace('-', '')
    q = urllib.parse.quote(g['addr'])
    waze = f'https://waze.com/ul?q={q}&navigate=yes'
    mob = next((p for p in g['phones'] if p.startswith('05')), None)
    wa = f"https://wa.me/972{mob.replace('-', '')[1:]}" if mob else None
    nomap = g.get('nomap')
    img1 = g.get('img1', 'garage-wall'); img2 = g.get('img2', 'garage-engine')
    img3 = g.get('img3') or ('garage-oil' if img1 == 'garage-wall' else img2)
    avail = g.get('avail') or (f"{g['hours'][0][0]} {g['hours'][0][1]}" if g['hours'] else 'זמינים בטלפון')

    # colors: --br brand (dark surfaces), --cta button, --hi highlight on dark
    acc, acc2 = g['acc'], g['acc2']
    br = acc if _lum(acc) < 120 else '#14171c'
    cta = acc if 40 < _lum(acc) < 190 else (acc2 if _lum(acc2) < 200 else '#14171c')
    ctx = '#111' if _lum(cta) > 165 else '#fff'
    hi = acc2 if _lum(acc2) > 110 else '#ffd166'
    soft = 'rgba(%d,%d,%d,.10)' % _rgb(cta)

    name = g['name']
    initial = re.sub(r'^[^֐-׿A-Za-z0-9]+', '', name)[:1]
    btn_alt = f'<a class="btn ghost" href="{wa}">{WA}וואטסאפ</a>' if wa else (f'<a class="btn ghost" href="{waze}">{PIN}ניווט בוויז</a>' if not nomap else '')

    # hero floating cards — facts only
    float1 = f'<div class="fc fc1"><b>{g["badge"][0]}</b><span>{g["badge"][1]}</span></div>'
    if g.get('rating'):
        float2 = f'<div class="fc fc2"><b><i>★</i> {g["rating"]}</b><span>{g["reviews"]} חוות דעת · דפי זהב</span></div>'
    elif g.get('trust'):
        float2 = f'<div class="fc fc2"><b>{g["trust"][0][0]}</b><span>{g["trust"][0][1]}</span></div>'
    else:
        float2 = ''
    trust_row = ''.join(f'<li>{x}</li>' for x in (g.get('promise') or [f"{g['badge'][0]} · {g['badge'][1]}", g['city'] + ' והסביבה', avail])[:3])

    marquee_items = ''.join(f'<span>{t}</span>' for t, _ in g['services']) * 3

    # bento services: first card is a photo card
    cards = []
    for i, (t, p) in enumerate(g['services']):
        cards.append(f'<article class="card" data-rv><div class="ic">{icon(t)}</div><h3>{t}</h3><p>{p}</p></article>')
    photo_card = (f'<article class="card photo" data-rv><img src="../../assets/img/{img2}.jpg" alt="{g.get("alt2", "")}" loading="lazy">'
                  f'<div><span>צריכים הצעת מחיר?</span><a href="tel:{tel}" class="ltr">{g["phones"][0]}</a></div></article>')
    cards.insert(min(2, len(cards)), photo_card)

    # stats — facts only
    stats = [(g['badge'][0], g['badge'][1])]
    if g.get('rating'):
        stats.append((g['rating'] + '★', f'{g["reviews"]} חוות דעת בדפי זהב'))
    stats += [tuple(t) for t in g.get('trust', [])]
    stats.append((str(len(g['services'])), 'תחומי שירות'))
    seen, st = set(), []
    for a, b in stats:
        if a not in seen:
            seen.add(a); st.append((a, b))
    stats_html = ''.join(f'<div data-rv><b data-count="{a}">{a}</b><span>{b}</span></div>' for a, b in st[:4])

    steps = g.get('steps') or [('מתקשרים', 'מספרים מה קרה. עונה בעל המקצוע, לא מוקד.'), ('מתאמים', 'קובעים מועד שנוח לכם ומקבלים הסבר ברור מראש.'), ('גומרים עם זה', 'עושים את העבודה כמו שצריך ומשאירים מסודר.')]
    steps_html = ''.join(f'<li data-rv><span>{i + 1:02d}</span><h3>{a}</h3><p>{b}</p></li>' for i, (a, b) in enumerate(steps))

    areas = g.get('areas')
    areas_html = ''.join(f'<li>{a}</li>' for a in areas) if areas else ''

    hours_html = ''.join(f'<div><span>{d}</span><b class="ltr">{h}</b></div>' for d, h in g['hours']) if g['hours'] else f'<div><span>זמינות</span><b>{avail}</b></div><div><span>תיאום</span><b>בטלפון</b></div>'
    phones_html = '<br>'.join(f'<a class="ltr" href="tel:{p.replace("-", "")}">{p}</a>' for p in g['phones'])

    faq = [('איך מקבלים הצעת מחיר?', f'מתקשרים ל־<a class="ltr" href="tel:{tel}">{g["phones"][0]}</a>' + (' או שולחים הודעה בוואטסאפ' if wa else '') + ', מספרים מה צריך ומקבלים תשובה ישירה.'),
           ('באילו אזורים אתם נותנים שירות?', (', '.join(areas) + '.') if areas else f'{g["addr"]} והסביבה.'),
           ('מה שעות הפעילות?', ('; '.join(f'{d} {h}' for d, h in g['hours']) + '.') if g['hours'] else f'{avail}. אפשר לתאם בטלפון.')]
    if not nomap:
        faq.append(('איך מגיעים?', f'{g["addr"]}. <a href="{waze}">ניווט בוויז</a>.'))
    faq_html = ''.join(f'<details data-rv><summary>{qq}<i></i></summary><p>{aa}</p></details>' for qq, aa in faq)

    media = (f'<figure class="map"><img src="../../assets/img/{img3}.jpg" alt="" loading="lazy"></figure>' if nomap else
             f'<div class="map"><iframe title="מפה: {g["addr"]}" loading="lazy" src="https://maps.google.com/maps?q={q}&z=16&output=embed"></iframe></div>')
    nav_btn = f'<a class="btn" href="tel:{tel}">{PHONE}{g["phones"][0]}</a>' if nomap else f'<a class="btn" href="{waze}">{PIN}ניווט בוויז</a>'
    bar2 = f'<a href="{wa}">{WA}וואטסאפ</a>' if wa else (f'<a href="{waze}">{PIN}ניווט</a>' if not nomap else '<a href="#services">השירותים</a>')
    float_wa = f'<a class="fwa" href="{wa}" aria-label="וואטסאפ">{WA}</a>' if wa else ''
    h1_plain = re.sub('<[^>]+>', ' ', g['h1'])

    return f"""<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>{name} · {g['city']}</title>
<meta name="description" content="{name} — {h1_plain.strip()}. {g['phones'][0]}">
<meta property="og:title" content="{name} · {g['city']}"><meta property="og:image" content="../../assets/img/{img1}.jpg">
<meta name="theme-color" content="{br}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
<style>
:root{{--bg:#f7f6f2;--card:#fff;--tx:#0f1115;--mu:#5d6168;--ln:#e6e3dc;--br:{br};--cta:{cta};--ctx:{ctx};--hi:{hi};--soft:{soft};--r:22px;--e:cubic-bezier(.2,.7,.2,1)}}
*{{box-sizing:border-box;margin:0;padding:0}}
html{{scroll-behavior:smooth}}
body{{background:var(--bg);color:var(--tx);font:400 17px/1.65 Heebo,system-ui,sans-serif;-webkit-font-smoothing:antialiased;overflow-x:hidden}}
img{{display:block;max-width:100%}} a{{color:inherit;text-decoration:none}} ul,ol{{list-style:none}}
svg.f{{width:18px;height:18px;fill:currentColor;flex:none}}
svg.s{{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none}}
:focus-visible{{outline:3px solid var(--cta);outline-offset:3px}}
.ltr{{direction:ltr;unicode-bidi:isolate;display:inline-block}}
.w{{max-width:1240px;margin-inline:auto;padding-inline:clamp(18px,4vw,40px)}}
.demo{{background:#0f1115;color:#cfcfc9;font-size:12.5px;text-align:center;padding:7px 14px}}
.demo b{{color:#fff}}
/* header */
.hdr{{position:sticky;top:0;z-index:50;padding:12px 0;transition:padding .35s var(--e)}}
.hdr .w{{display:flex;align-items:center;gap:18px;background:rgba(255,255,255,.82);backdrop-filter:blur(14px) saturate(1.5);border:1px solid rgba(15,17,21,.06);border-radius:999px;padding:8px 8px 8px 22px;box-shadow:0 6px 30px rgba(15,17,21,.06);max-width:1200px;transition:box-shadow .35s}}
.hdr.sc{{padding:6px 0}}.hdr.sc .w{{box-shadow:0 10px 40px rgba(15,17,21,.12)}}
.logo{{display:flex;align-items:center;gap:10px;margin-inline-end:auto;min-width:0}}
.mk{{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:var(--br);color:var(--hi);font:900 20px Heebo;flex:none}}
.logo b{{display:block;font:800 16px/1.15 Heebo;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
.logo small{{display:block;font-size:12px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
.nav{{display:none;gap:26px;font-weight:500;font-size:15px}}
.nav a{{opacity:.75;transition:opacity .2s}}.nav a:hover{{opacity:1}}
@media(min-width:1000px){{.nav{{display:flex}}}}
.btn{{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:54px;padding:0 26px;border-radius:999px;background:var(--cta);color:var(--ctx);font:700 16.5px Heebo;white-space:nowrap;overflow:hidden;isolation:isolate;transition:transform .3s var(--e),box-shadow .3s var(--e)}}
.btn::after{{content:"";position:absolute;inset:0;background:linear-gradient(120deg,transparent 30%,rgba(255,255,255,.35) 50%,transparent 70%);transform:translateX(100%);transition:transform .7s var(--e);z-index:-1}}
.btn:hover{{transform:translateY(-2px);box-shadow:0 12px 28px -10px var(--cta)}}.btn:hover::after{{transform:translateX(-100%)}}
.btn .ar{{transition:transform .3s var(--e)}}.btn:hover .ar{{transform:translateX(-4px)}}
.btn.ghost{{background:transparent;color:var(--tx);box-shadow:inset 0 0 0 1.5px rgba(15,17,21,.18)}}
.btn.ghost:hover{{box-shadow:inset 0 0 0 1.5px var(--tx)}}
.hdr .btn{{min-height:46px;padding:0 20px;font-size:15px}}
@media(max-width:560px){{.hdr .btn .num{{display:none}}.hdr .w{{padding-inline-start:14px}}}}
@media(min-width:561px){{.hdr .btn .cl{{display:none}}}}
/* hero */
.hero{{padding:clamp(26px,5vw,64px) 0 clamp(48px,7vw,96px)}}
.hero .w{{display:grid;gap:clamp(28px,5vw,64px);align-items:center}}
@media(min-width:980px){{.hero .w{{grid-template-columns:1.05fr 1fr}}}}
.pill{{display:inline-flex;align-items:center;gap:10px;background:var(--card);border:1px solid var(--ln);border-radius:999px;padding:7px 16px 7px 14px;font-size:14px;font-weight:500}}
.dot{{width:9px;height:9px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 0 rgba(34,197,94,.6);animation:pulse 2s infinite}}
@keyframes pulse{{70%{{box-shadow:0 0 0 10px rgba(34,197,94,0)}}100%{{box-shadow:0 0 0 0 rgba(34,197,94,0)}}}}
.hero h1{{font:900 clamp(42px,6.6vw,86px)/1.0 Heebo;letter-spacing:-.035em;margin:22px 0 20px}}
.hero h1 mark{{background:none;color:var(--cta)}}
.hero .lead{{font-size:clamp(17px,1.5vw,20px);color:var(--mu);max-width:50ch}}
.acts{{display:flex;flex-wrap:wrap;gap:12px;margin-top:32px}}
.tick{{display:flex;flex-wrap:wrap;gap:10px 22px;margin-top:30px;font-size:15px;font-weight:500}}
.tick li{{display:flex;align-items:center;gap:8px}}
.tick li::before{{content:"";width:18px;height:18px;border-radius:50%;background:var(--soft) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2322a35a' stroke-width='3'%3E%3Cpath d='m6 12 4 4 8-8'/%3E%3C/svg%3E") center/12px no-repeat}}
.hv{{position:relative}}
.hv .im{{border-radius:calc(var(--r) + 10px);overflow:hidden;aspect-ratio:4/4.4;background:#ddd;clip-path:inset(0 0 0 0 round 32px);animation:reveal 1.3s var(--e) both .15s}}
.hv .im img{{width:100%;height:100%;object-fit:cover;animation:zoom 2.4s var(--e) both}}
@keyframes reveal{{from{{clip-path:inset(100% 0 0 0 round 32px)}}}}
@keyframes zoom{{from{{transform:scale(1.15)}}}}
.fc{{position:absolute;background:rgba(255,255,255,.9);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.6);border-radius:18px;padding:14px 18px;box-shadow:0 18px 40px -12px rgba(15,17,21,.28);animation:float 6s ease-in-out infinite, up 1s var(--e) both .8s}}
.fc b{{display:block;font:900 26px/1.05 Heebo;letter-spacing:-.02em}}.fc b i{{font-style:normal;color:#f5a524}}
.fc span{{font-size:13px;color:var(--mu)}}
.fc1{{bottom:7%;inset-inline-start:-6%;}}
.fc2{{top:8%;inset-inline-end:-5%;animation-delay:-3s,1s}}
@media(max-width:700px){{.fc1{{inset-inline-start:10px;bottom:12px}}.fc2{{inset-inline-end:10px;top:12px}}.fc b{{font-size:21px}}}}
@keyframes float{{50%{{transform:translateY(-10px)}}}}
@keyframes up{{from{{opacity:0;transform:translateY(24px)}}}}
.hero .tx>*{{animation:up .9s var(--e) both}}
.hero .tx>:nth-child(2){{animation-delay:.08s}}.hero .tx>:nth-child(3){{animation-delay:.16s}}.hero .tx>:nth-child(4){{animation-delay:.24s}}.hero .tx>:nth-child(5){{animation-delay:.32s}}
/* marquee */
.mq{{background:var(--br);color:#fff;overflow:hidden;padding:20px 0;white-space:nowrap}}
.mq .t{{display:inline-flex;gap:46px;animation:mq 40s linear infinite;font:700 clamp(18px,2vw,24px) Heebo}}
.mq span{{display:inline-flex;align-items:center;gap:46px}}.mq span::after{{content:"✦";color:var(--hi);font-size:.7em}}
@keyframes mq{{to{{transform:translateX(33.333%)}}}}
/* sections */
section{{padding:clamp(72px,10vw,130px) 0}}
.hd{{display:flex;justify-content:space-between;align-items:end;gap:24px;flex-wrap:wrap;margin-bottom:clamp(32px,4vw,56px)}}
.ey{{display:inline-block;font-size:14px;font-weight:600;color:var(--cta);background:var(--soft);padding:6px 14px;border-radius:999px}}
.hd h2,.h2{{font:800 clamp(34px,4.6vw,60px)/1.04 Heebo;letter-spacing:-.03em;margin-top:16px;max-width:16ch}}
.hd p{{color:var(--mu);max-width:42ch}}
/* bento */
.bento{{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}}
.card{{background:var(--card);border:1px solid var(--ln);border-radius:var(--r);padding:28px;transition:transform .45s var(--e),box-shadow .45s var(--e),border-color .3s}}
.card:hover{{transform:translateY(-6px);box-shadow:0 26px 50px -24px rgba(15,17,21,.25);border-color:transparent}}
.card .ic{{display:grid;place-items:center;width:54px;height:54px;border-radius:16px;background:var(--soft);color:var(--cta);margin-bottom:22px;transition:transform .45s var(--e),background .3s,color .3s}}
.card:hover .ic{{background:var(--cta);color:var(--ctx);transform:rotate(-8deg) scale(1.06)}}
.card h3{{font:700 21px/1.25 Heebo;margin-bottom:8px;letter-spacing:-.01em}}
.card p{{color:var(--mu);font-size:16px}}
@media(max-width:600px){{.card{{display:grid;grid-template-columns:50px 1fr;gap:2px 16px;padding:20px;align-items:start}}.card .ic{{grid-row:span 2;margin:0;width:50px;height:50px}}.card h3{{font-size:19px;margin:2px 0 2px}}.card p{{font-size:15px}}}}
.card.photo{{position:relative;display:block;padding:0;overflow:hidden;min-height:300px;grid-row:span 2;border:0;color:#fff}}
.card.photo img{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform 1.2s var(--e)}}
.card.photo:hover img{{transform:scale(1.06)}}
.card.photo div{{position:absolute;inset:auto 0 0 0;padding:26px;background:linear-gradient(0deg,rgba(0,0,0,.78),transparent)}}
.card.photo span{{display:block;font-size:15px;opacity:.85}}.card.photo a{{font:800 28px Heebo;letter-spacing:-.01em}}
/* stats */
.stats{{background:var(--br);color:#fff;border-radius:calc(var(--r) + 12px);margin-inline:clamp(10px,2vw,24px);padding:clamp(48px,7vw,90px) 0;position:relative;overflow:hidden}}
.stats::before{{content:"";position:absolute;width:600px;height:600px;border-radius:50%;background:radial-gradient(circle,var(--hi),transparent 65%);opacity:.18;top:-260px;inset-inline-start:-160px}}
.stats .g{{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:28px;position:relative}}
.stats b{{display:block;font:900 clamp(44px,6vw,76px)/1 Heebo;letter-spacing:-.04em;color:var(--hi)}}
.stats span{{display:block;margin-top:10px;color:rgba(255,255,255,.75);font-size:16px;max-width:22ch}}
/* story */
.story .w{{display:grid;gap:clamp(32px,5vw,80px);align-items:center}}
@media(min-width:980px){{.story .w{{grid-template-columns:1fr 1.05fr}}}}
.story figure{{position:relative}}
.story figure img{{width:100%;aspect-ratio:5/4;object-fit:cover;border-radius:calc(var(--r) + 6px)}}
.story figure::before{{content:"";position:absolute;inset:18px -18px -18px 18px;border:2px solid var(--cta);border-radius:calc(var(--r) + 6px);z-index:-1;opacity:.35}}
.story blockquote{{font:600 clamp(22px,2.4vw,30px)/1.4 Heebo;letter-spacing:-.01em;margin:22px 0 26px}}
.story blockquote::before{{content:"״";display:block;font:900 90px/0.6 Heebo;color:var(--cta);opacity:.35;margin-bottom:6px}}
.sig{{display:flex;align-items:center;gap:14px}}.sig .mk{{width:48px;height:48px}}
.sig b{{display:block}}.sig span{{color:var(--mu);font-size:14px}}
/* steps */
.steps{{display:grid;gap:16px;counter-reset:s;position:relative}}
@media(min-width:900px){{.steps{{grid-template-columns:repeat(3,1fr)}}.steps::before{{content:"";position:absolute;top:44px;inset-inline:60px;border-top:2px dashed var(--ln)}}}}
.steps li{{position:relative;background:var(--card);border:1px solid var(--ln);border-radius:var(--r);padding:30px}}
.steps span{{display:grid;place-items:center;width:56px;height:56px;border-radius:50%;background:var(--tx);color:#fff;font:800 18px Heebo;margin-bottom:22px;position:relative}}
.steps li:first-child span{{background:var(--cta);color:var(--ctx)}}
.steps h3{{font:700 23px Heebo;margin-bottom:6px}}.steps p{{color:var(--mu)}}
/* areas */
.chips{{display:flex;flex-wrap:wrap;gap:10px}}
.chips li{{background:var(--card);border:1px solid var(--ln);border-radius:999px;padding:10px 20px;font-weight:600;transition:all .25s}}
.chips li:hover{{background:var(--tx);color:#fff;border-color:var(--tx)}}
/* faq */
.faq{{max-width:820px}}
details{{border-bottom:1px solid var(--ln)}}
summary{{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:20px;padding:24px 0;font:700 20px Heebo}}
summary::-webkit-details-marker{{display:none}}
summary i{{position:relative;width:34px;height:34px;border-radius:50%;background:var(--soft);flex:none;transition:transform .35s var(--e),background .3s}}
summary i::before,summary i::after{{content:"";position:absolute;inset:50% 10px auto;height:2px;background:var(--cta);transform:translateY(-50%)}}
summary i::after{{transform:translateY(-50%) rotate(90deg);transition:transform .35s var(--e)}}
details[open] summary i::after{{transform:translateY(-50%) rotate(0)}}
details p{{padding:0 0 24px;color:var(--mu);font-size:17px;max-width:62ch}}
details p a{{color:var(--cta);font-weight:600}}
/* cta */
.cta{{padding-top:0}}
.cbox{{position:relative;overflow:hidden;border-radius:calc(var(--r) + 14px);background:var(--br);color:#fff;padding:clamp(44px,7vw,96px) clamp(24px,5vw,80px);text-align:center;isolation:isolate}}
.cbox img{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.22;z-index:-1;filter:grayscale(.3)}}
.cbox::after{{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 120%,var(--cta),transparent 60%);opacity:.55;z-index:-1}}
.cbox h2{{font:900 clamp(34px,5.4vw,70px)/1.02 Heebo;letter-spacing:-.035em;max-width:16ch;margin:0 auto}}
.cbox p{{color:rgba(255,255,255,.8);margin:16px auto 0;max-width:46ch;font-size:19px}}
.cbox .tel{{display:inline-block;font:900 clamp(40px,7.5vw,96px)/1 Heebo;letter-spacing:-.03em;margin:30px 0 28px;color:var(--hi)}}
.cbox .acts{{justify-content:center;margin:0}}
.cbox .btn.ghost{{color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.4)}}
/* contact */
.ct .w{{display:grid;gap:16px}}
@media(min-width:980px){{.ct .w{{grid-template-columns:1fr 1fr 1.3fr}}}}
.ct .card h3{{margin-bottom:16px}}
.hrs div{{display:flex;justify-content:space-between;gap:14px;padding:11px 0;border-bottom:1px solid var(--ln);font-size:16px}}
.hrs div:last-child{{border:0}}
.ct dl dt{{color:var(--mu);font-size:14px;margin-top:10px}}.ct dl dd{{font:700 19px Heebo}}
.ct .card .btn{{margin-top:22px;width:100%}}
.map{{border-radius:var(--r);overflow:hidden;min-height:340px;background:#e5e3dc}}
.map iframe,.map img{{width:100%;height:100%;min-height:340px;border:0;display:block;object-fit:cover}}
footer{{padding:56px 0 110px;color:var(--mu);font-size:14px}}
footer .w{{display:flex;flex-wrap:wrap;gap:16px 30px;justify-content:space-between;align-items:center;border-top:1px solid var(--ln);padding-top:28px}}
@media(min-width:980px){{footer{{padding-bottom:56px}}}}
.bar{{position:fixed;inset-inline:12px;bottom:12px;z-index:40;display:grid;grid-template-columns:1.35fr 1fr;gap:8px;padding:8px;background:rgba(255,255,255,.88);backdrop-filter:blur(14px);border-radius:999px;box-shadow:0 14px 40px -10px rgba(0,0,0,.3);transform:translateY(140%);transition:transform .45s var(--e)}}
.bar.on{{transform:none}}
.bar a{{display:flex;align-items:center;justify-content:center;gap:8px;height:50px;border-radius:999px;font:700 16px Heebo;background:var(--cta);color:var(--ctx)}}
.bar a+a{{background:transparent;color:var(--tx);box-shadow:inset 0 0 0 1.5px rgba(15,17,21,.15)}}
@media(min-width:980px){{.bar{{display:none}}}}
.fwa{{position:fixed;bottom:26px;inset-inline-start:26px;z-index:40;width:58px;height:58px;border-radius:50%;background:#25d366;color:#fff;display:none;place-items:center;box-shadow:0 12px 30px -8px rgba(37,211,102,.7);transition:transform .3s var(--e)}}
.fwa svg{{width:28px;height:28px}}.fwa:hover{{transform:scale(1.08)}}
@media(min-width:980px){{.fwa{{display:grid}}}}
/* reveal */
.rv{{opacity:0;transform:translateY(30px);transition:opacity .9s var(--e),transform .9s var(--e)}}
.rv.on{{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){{*,*::before,*::after{{animation:none!important;transition:none!important}}.rv{{opacity:1;transform:none}}}}
</style>
</head>
<body>
<div class="demo">הצעה לעיצוב מחדש של האתר של <b>{name}</b> · זה עדיין לא האתר הרשמי</div>
<header class="hdr"><div class="w">
  <a class="logo" href="#"><span class="mk">{initial}</span><span><b>{name}</b><small>{g['sub']}</small></span></a>
  <nav class="nav"><a href="#services">שירותים</a><a href="#about">עלינו</a><a href="#how">איך זה עובד</a><a href="#faq">שאלות</a><a href="#contact">צור קשר</a></nav>
  <a class="btn" href="tel:{tel}">{PHONE}<span class="num ltr">{g['phones'][0]}</span><span class="cl">התקשרו</span></a>
</div></header>

<section class="hero" style="padding-top:clamp(20px,4vw,48px)"><div class="w">
  <div class="tx">
    <span class="pill"><i class="dot"></i>{avail}</span>
    <h1>{g['h1']}</h1>
    <p class="lead">{g['lead']}</p>
    <div class="acts"><a class="btn" href="tel:{tel}">{PHONE}{g.get('cta', 'להתקשר עכשיו')}{ARROW}</a>{btn_alt}</div>
    <ul class="tick">{trust_row}</ul>
  </div>
  <div class="hv">
    <div class="im"><img src="../../assets/img/{img1}.jpg" alt="{g.get('alt1', '')}" fetchpriority="high"></div>
    {float1}{float2}
  </div>
</div></section>

<div class="mq" aria-hidden="true"><div class="t">{marquee_items}</div></div>

<section id="services"><div class="w">
  <div class="hd"><div><span class="ey">{g.get('svc_sub', 'השירותים שלנו')}</span><h2>{g.get('svc_h', 'מה אנחנו עושים')}</h2></div>
    <p>{g['city']} והסביבה. מתקשרים, מספרים מה צריך, ומקבלים תשובה ישירה מבעל המקצוע.</p></div>
  <div class="bento">{''.join(cards)}</div>
</div></section>

<div class="stats"><div class="w g">{stats_html}</div></div>

<section class="story" id="about"><div class="w">
  <figure data-rv><img src="../../assets/img/{img3}.jpg" alt="" loading="lazy"></figure>
  <div data-rv>
    <span class="ey">קצת עלינו</span>
    <blockquote>{g['story']}</blockquote>
    <div class="sig"><span class="mk">{initial}</span><div><b>{name}</b><span>{g['sub']}</span></div></div>
  </div>
</div></section>

<section id="how" style="padding-top:0"><div class="w">
  <div class="hd"><div><span class="ey">פשוט וברור</span><h2>איך זה עובד</h2></div></div>
  <ol class="steps">{steps_html}</ol>
</div></section>

{f'<section style="padding-top:0"><div class="w"><div class="hd"><div><span class="ey">אזורי שירות</span><h2>איפה אנחנו עובדים</h2></div></div><ul class="chips" data-rv>{areas_html}</ul></div></section>' if areas else ''}

<section id="faq" style="padding-top:0"><div class="w">
  <div class="hd"><div><span class="ey">שאלות נפוצות</span><h2>לפני שמתקשרים</h2></div></div>
  <div class="faq">{faq_html}</div>
</div></section>

<section class="cta"><div class="w"><div class="cbox" data-rv>
  <img src="../../assets/img/{img1}.jpg" alt="" loading="lazy">
  <h2>{g.get('cta_h', 'צריכים אותנו? אנחנו פה.')}</h2>
  <p>{g.get('cta_p', 'מתקשרים ומקבלים תשובה ישירה, בלי מוקדים ובלי סיבובים.')}</p>
  <a class="tel ltr" href="tel:{tel}">{g['phones'][0]}</a>
  <div class="acts"><a class="btn" href="tel:{tel}">{PHONE}{g.get('cta', 'להתקשר עכשיו')}</a>{btn_alt}</div>
</div></div></section>

<section class="ct" id="contact" style="padding-top:0"><div class="w">
  <div class="card" data-rv><h3>{'שעות פעילות' if g['hours'] else 'זמינות'}</h3><div class="hrs">{hours_html}</div></div>
  <div class="card" data-rv><h3>פרטי קשר</h3><dl><dt>כתובת</dt><dd>{g['addr']}</dd><dt>טלפון</dt><dd>{phones_html}</dd></dl>{nav_btn}</div>
  {media}
</div></section>

<footer><div class="w"><span>© {name} · {g['addr']}</span><span>הצעת עיצוב מאת אורי · סטודיו לאתרים · תמונות להמחשה</span></div></footer>
<div class="bar" id="bar"><a href="tel:{tel}">{PHONE}להתקשר עכשיו</a>{bar2}</div>
{float_wa}
<script>
(function(){{var h=document.querySelector('.hdr'),bar=document.getElementById('bar');
addEventListener('scroll',function(){{var y=scrollY;h.classList.toggle('sc',y>30);bar.classList.toggle('on',y>420)}},{{passive:true}});
if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var io=new IntersectionObserver(function(es){{es.forEach(function(e){{if(!e.isIntersecting)return;var t=e.target;t.classList.add('on');io.unobserve(t);
var b=t.querySelector('[data-count]');if(b){{var m=b.dataset.count.match(/^(\\D*)(\\d+(?:\\.\\d)?)(.*)$/);if(m){{var n=parseFloat(m[2]),d=m[2].indexOf('.')>-1?1:0,yr=n>1900&&n<2100,s=performance.now();
(function f(now){{var p=Math.min(1,(now-s)/1400),v=yr?n:n*(1-Math.pow(1-p,3));b.textContent=m[1]+v.toFixed(d)+m[3];if(p<1&&!yr)requestAnimationFrame(f)}})(s)}}}}}})}},{{rootMargin:'0px 0px -8% 0px'}});
document.querySelectorAll('[data-rv],.stats .g>div').forEach(function(el){{var i=[].indexOf.call(el.parentNode.children,el);el.style.transitionDelay=(i%4)*90+'ms';el.classList.add('rv');io.observe(el)}});}})();
</script>
</body>
</html>
"""
