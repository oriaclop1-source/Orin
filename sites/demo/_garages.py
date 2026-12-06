#!/usr/bin/env python3
"""Generates personalised redesign demos for garages. Run: python3 sites/demo/_garages.py
Facts come only from each business's own public site / directory listing."""
from pathlib import Path
import urllib.parse

HERE = Path(__file__).parent

G = [
  dict(slug="kl-electric", name="ק.ל. אלקטריק", sub="המוסך של ג׳רי · ירושלים", city="ירושלים", addr="בית היוצר 9, ירושלים",
       phones=["02-6520646"], hours=[("א׳–ה׳", "08:00–16:00"), ("ו׳–ש׳", "סגור")],
       acc="#1f4d3a", acc2="#e9b949", h1="מוסך משפחתי.<br>מאז <mark>1946.</mark>",
       lead="קורט לנדס פתח את העסק באנגליה, עלה ארצה והמשיך אותו בירושלים. היום ג׳רי, הבן, מנהל את המוסך — עם אותה הקפדה.",
       badge=("1946", "שנת הקמה"), rating="4.6", reviews="11",
       services=[("חשמל רכב", "איתור ותיקון תקלות חשמל — ההתמחות של המוסך מהיום הראשון."), ("מכונאות רכב", "טיפולים ותיקונים לכל סוגי הרכב הפרטי."),
                 ("מיזוג אוויר", "בדיקה, מילוי גז ותיקון מזגנים."), ("מצברים", "בדיקה והחלפת מצבר במקום."),
                 ("חלפים ואביזרים", "מכירת חלפים ואביזרים לרכב, עם ייעוץ מקצועי."), ("חדר המתנה", "ממתינים בנוחות בזמן שהרכב בטיפול.")],
       story="שלושה דורות של ידע ברכב, בלי קיצורי דרך. מתקנים, מסבירים מה עשינו, ומחזירים לכם את הרכב."),
  dict(slug="russky", name="מוסך רוסקי", sub="אשדוד · א.ת. קלה", city="אשדוד", addr="העמל 13, אשדוד, א.ת. קלה",
       phones=["08-8531410", "08-8563067"], hours=[("א׳–ה׳", "08:00–17:00"), ("ו׳", "08:00–13:30"), ("ש׳", "סגור")],
       acc="#c8102e", acc2="#ffffff", h1="מדברים<br>בשפת <mark>הרכב שלך.</mark>",
       lead="חמש מחלקות תחת קורת גג אחת באזור התעשייה הקלה באשדוד. הכנה לטסט, דיאגנוסטיקה ממוחשבת, ואחריות לשנה על כל תיקון.",
       badge=("שנה", "אחריות על תיקונים"), rating="4.4", reviews="40",
       services=[("הכנה לטסט", "בדיקה מקיפה והכנת הרכב למבחן הרישוי השנתי."), ("דיאגנוסטיקה ממוחשבת", "בדיקות ממוחשבות לכל סוגי הרכב, בציוד BOSCH."),
                 ("מכונאות רכב", "טיפולים שוטפים ותיקונים, מא׳ ועד ת׳."), ("חשמלאות רכב", "איתור ותיקון תקלות חשמל."),
                 ("מיזוג אוויר", "מילוי גז, בדיקת דליפות ותיקון."), ("פחחות וצבע", "תיקוני פח וצבע אחרי תאונה או שריטה.")],
       story="מקום ישר, הוגן ומנוסה, במחירים שווים לכל כיס. בודקים גם רכב לפני קנייה."),
  dict(slug="gini", name="אחים גיני", sub="אלטרנטורים ומוסך · פתח תקווה", city="פתח תקווה", addr="הסדנא 2, קרית אריה, פתח תקווה",
       phones=["03-6961163", "03-6962120"], hours=[("א׳–ה׳", "07:30–16:30"), ("ו׳", "07:30–13:00"), ("ש׳", "סגור")],
       acc="#14213d", acc2="#fca311", h1="הרכב לא <mark>מניע?</mark><br>זה התחום שלנו.",
       lead="מפעל לשיפוץ אלטרנטורים וסטרטרים ומוסך כללי, מאז 1960. העבודה במפעל מפוקחת על ידי משרד התחבורה ומכון התקנים.",
       badge=("1960", "שנת הקמה"), rating="4.8", reviews="32",
       services=[("שיפוץ אלטרנטורים", "חידוש יסודי במפעל, לפי דרישות מכון התקנים."), ("שיפוץ סטרטרים", "מתנע שלא עובד? משפצים ומחזירים לעבודה."),
                 ("חשמל רכב", "איתור תקלות חשמל — מצבר, טעינה, התנעה."), ("מוסך כללי", "טיפולים ותיקונים לכל סוגי הרכב."),
                 ("פיקוח ותקינה", "מפעל בפיקוח משרד התחבורה ומכון התקנים."), ("ניהול משפחתי", "מנוהל היום על ידי דודו גיני.")],
       story="יותר מארבעה עשורים של עבודה על חשמל רכב. פתרון בטיחותי, יעיל ומקצועי לכל תקלה."),
  dict(slug="rafol", name="שפיק רפול וטל רכבים", sub="מוסך ומכון בדיקה · חיפה", city="חיפה", addr="שד׳ ההסתדרות 200, חיפה",
       phones=["052-9170671"], hours=None,
       acc="#0b5394", acc2="#f1c232", h1="לא קונים רכב<br><mark>לפני שבודקים.</mark>",
       lead="מוסך ותיק בחיפה עם מכון לבדיקת רכב לפני קנייה ומכירה. המוסך עבר את מבחן ״יצאת צדיק״ של חיים הכט.",
       badge=("✓", "עבר את ״יצאת צדיק״"), rating="4.7", reviews="16",
       services=[("בדיקה לפני קנייה", "בדיקה מקצועית ואמינה לפני שחותמים על רכב."), ("מכונאות רכב", "טיפולים ותיקונים לכל סוגי הרכב."),
                 ("כיוון פרונט", "כיוון גלגלים מדויק."), ("פחחות וצבע", "תיקוני פח וצבע."),
                 ("חשמל רכב", "איתור ותיקון תקלות חשמל."), ("מיזוג אוויר", "מילוי גז ותיקון מזגן.")],
       story="צוות מנוסה ומקצועי, שירות מכל הלב, ועשרות שנים באותו מקום."),
]

PHONE_SVG = '<svg viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>'


def render(g):
    tel = g["phones"][0].replace("-", "")
    q = urllib.parse.quote(g["addr"])
    hours = "".join(f"<div><span>{d}</span><span>{h}</span></div>" for d, h in g["hours"]) if g["hours"] else \
        "<div><span>שעות פתיחה</span><span>[לעדכון]</span></div>"
    svc = "".join(f'<article><span class="n">{i+1:02d}</span><h3>{t}</h3><p>{p}</p></article>' for i, (t, p) in enumerate(g["services"]))
    phones = " · ".join(f'<a href="tel:{p.replace("-", "")}">{p}</a>' for p in g["phones"])
    return f"""<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>{g['name']} · {g['city']}</title>
<meta name="description" content="{g['name']} — {g['addr']}. {g['phones'][0]}">
<meta property="og:title" content="{g['name']} · {g['city']}">
<meta property="og:image" content="../../assets/img/garage-wall.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Rubik:wght@500;700;900&family=Assistant:wght@400;600;700&display=swap" rel="stylesheet">
<style>
:root{{--bg:#efeee9;--tx:#121212;--mu:#5c5c57;--ac:{g['acc']};--ac2:{g['acc2']};--ln:#d2d1ca;--card:#fff}}
*{{box-sizing:border-box;margin:0}}
html{{scroll-behavior:smooth}}
body{{background:var(--bg);color:var(--tx);font:400 17px/1.6 Assistant,sans-serif}}
img{{display:block;max-width:100%;height:auto}}
a{{color:inherit;text-decoration:none}}
:focus-visible{{outline:3px solid var(--ac);outline-offset:2px}}
.w{{max-width:1220px;margin-inline:auto;padding-inline:20px}}
h1,h2,h3{{font-family:Rubik,sans-serif}}
.demo{{background:var(--tx);color:#eee;font-size:14px;text-align:center;padding:9px 14px}}
.demo b{{color:var(--ac2)}}
nav{{background:var(--card);border-bottom:1px solid var(--ln);position:sticky;top:0;z-index:20}}
nav .w{{display:flex;justify-content:space-between;align-items:center;height:72px;gap:14px}}
.logo b{{display:block;font:900 22px Rubik;line-height:1.05}}
.logo small{{font-size:13px;color:var(--mu)}}
.links{{display:none;gap:28px;font-weight:600}}
.links a:hover{{color:var(--ac)}}
@media(min-width:960px){{.links{{display:flex}}}}
.btn{{display:inline-flex;align-items:center;gap:10px;min-height:50px;padding:0 22px;background:var(--ac);color:#fff;font:700 16px Rubik;border-radius:6px;transition:filter .2s,transform .2s}}
.btn:hover{{filter:brightness(1.12);transform:translateY(-1px)}}
.btn svg{{width:18px;height:18px;fill:currentColor}}
.btn.alt{{background:transparent;color:var(--tx);border:2px solid var(--tx)}}
.hero{{display:grid;background:var(--card)}}
@media(min-width:980px){{.hero{{grid-template-columns:1.05fr 1fr;min-height:620px}}}}
.hero .t{{padding:56px 20px;display:flex;flex-direction:column;justify-content:center}}
@media(min-width:980px){{.hero .t{{padding:70px 64px}}}}
.rate{{display:inline-flex;align-items:center;gap:8px;font-weight:700;font-size:15px;color:var(--mu)}}
.rate i{{font-style:normal;color:#e0a800;letter-spacing:2px}}
.hero h1{{font-size:clamp(46px,7vw,92px);font-weight:900;line-height:.98;letter-spacing:-.02em;margin:18px 0 22px}}
.hero h1 mark{{background:none;color:var(--ac)}}
.hero p{{font-size:19px;color:var(--mu);max-width:36ch}}
.acts{{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}}
.hero .ph{{position:relative;min-height:340px}}
.hero .ph img{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}}
.hero .ph::after{{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.35),transparent 50%)}}
.badge{{position:absolute;z-index:2;bottom:24px;inset-inline-start:24px;background:var(--ac2);color:var(--tx);padding:16px 20px;border-radius:6px}}
.badge b{{display:block;font:900 34px/1 Rubik}}
.badge span{{font-weight:700;font-size:14px}}
.facts{{display:grid;grid-template-columns:1fr 1fr;background:var(--ac);color:#fff}}
@media(min-width:900px){{.facts{{grid-template-columns:repeat(4,1fr)}}}}
.facts div{{padding:22px 20px;border-inline-start:1px solid rgba(255,255,255,.18)}}
.facts b{{display:block;font:700 19px Rubik}}
.facts span{{font-size:14px;opacity:.85}}
section{{padding:90px 0}}
.hd{{display:flex;justify-content:space-between;align-items:end;gap:20px;flex-wrap:wrap;margin-bottom:36px}}
.hd h2{{font-size:clamp(36px,5vw,60px);font-weight:900;line-height:1;letter-spacing:-.02em}}
.hd p{{color:var(--mu);max-width:40ch}}
.svc{{display:grid;gap:14px}}
@media(min-width:700px){{.svc{{grid-template-columns:1fr 1fr}}}}
@media(min-width:1050px){{.svc{{grid-template-columns:repeat(3,1fr)}}}}
.svc article{{background:var(--card);border:1px solid var(--ln);border-radius:8px;padding:26px 24px;border-top:4px solid var(--ac);transition:transform .2s}}
.svc article:hover{{transform:translateY(-3px)}}
.svc .n{{font:700 13px Rubik;color:var(--ac)}}
.svc h3{{font-size:23px;margin:6px 0 6px}}
.svc p{{color:var(--mu);font-size:16px}}
.story{{background:var(--tx);color:#f1f1ee}}
.story .w{{display:grid;gap:30px}}
@media(min-width:960px){{.story .w{{grid-template-columns:1fr 1fr;align-items:center}}}}
.story h2{{font-size:clamp(34px,4.6vw,56px);font-weight:900;line-height:1.05}}
.story h2 span{{color:var(--ac2)}}
.story p{{color:#bdbdb6;font-size:19px;margin-top:16px}}
.story img{{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px}}
.contact .w{{display:grid;gap:30px}}
@media(min-width:960px){{.contact .w{{grid-template-columns:1fr 1.1fr}}}}
.hours{{margin:20px 0 26px;border-top:2px solid var(--tx)}}
.hours div{{display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--ln)}}
.hours span:last-child{{font-weight:700;direction:ltr}}
.contact dl{{display:grid;gap:6px;margin-bottom:20px}}
.contact dt{{color:var(--mu);font-size:14px}}
.contact dd{{font:700 19px Rubik}}
.map{{border-radius:8px;overflow:hidden;min-height:340px;background:#dcdbd4}}
.map iframe{{width:100%;height:100%;min-height:340px;border:0}}
footer{{border-top:1px solid var(--ln);padding:22px 0 90px;font-size:14px;color:var(--mu)}}
footer .w{{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px}}
.fab{{position:fixed;inset-inline:14px;bottom:14px;z-index:30;display:flex;gap:10px}}
.fab a{{flex:1;justify-content:center;box-shadow:0 10px 24px -8px rgba(0,0,0,.5)}}
@media(min-width:960px){{.fab{{display:none}}footer{{padding-bottom:22px}}}}
@media(prefers-reduced-motion:reduce){{*{{transition:none!important}}html{{scroll-behavior:auto}}}}
</style>
</head>
<body>
<div class="demo">הצעה לעיצוב מחדש של האתר של <b>{g['name']}</b>. זה עדיין לא האתר הרשמי.</div>
<nav><div class="w">
  <a class="logo" href="#"><b>{g['name']}</b><small>{g['sub']}</small></a>
  <div class="links"><a href="#services">שירותים</a><a href="#about">עלינו</a><a href="#contact">שעות והגעה</a></div>
  <a class="btn" href="tel:{tel}">{PHONE_SVG}{g['phones'][0]}</a>
</div></nav>
<header class="hero">
  <div class="t">
    <span class="rate"><i>★</i> {g['rating']} · {g['reviews']} חוות דעת בדפי זהב</span>
    <h1>{g['h1']}</h1>
    <p>{g['lead']}</p>
    <div class="acts"><a class="btn" href="tel:{tel}">{PHONE_SVG}להתקשר למוסך</a><a class="btn alt" href="https://waze.com/ul?q={q}&navigate=yes">ניווט בוויז</a></div>
  </div>
  <div class="ph"><img src="../../assets/img/garage-wall.jpg" alt="קיר כלים במוסך" width="1800" height="1200"><div class="badge"><b>{g['badge'][0]}</b><span>{g['badge'][1]}</span></div></div>
</header>
<div class="facts">
  <div><b>{g['city']}</b><span>{g['addr']}</span></div>
  <div><b>{g['hours'][0][1] if g['hours'] else g['phones'][0]}</b><span>{g['hours'][0][0] if g['hours'] else 'טלפון'}</span></div>
  <div><b>{len(g['services'])} תחומים</b><span>תחת קורת גג אחת</span></div>
  <div><b>{g['rating']} ★</b><span>{g['reviews']} חוות דעת</span></div>
</div>
<section id="services"><div class="w">
  <div class="hd"><h2>מה עושים במוסך</h2><p>מתקשרים, מספרים מה קורה עם הרכב, ומקבלים תשובה ישירה.</p></div>
  <div class="svc">{svc}</div>
</div></section>
<section class="story" id="about"><div class="w">
  <div><h2>{g['name']}<br><span>{g['city']}.</span></h2><p>{g['story']}</p><div class="acts"><a class="btn" href="tel:{tel}">{PHONE_SVG}{g['phones'][0]}</a></div></div>
  <img src="../../assets/img/garage-engine.jpg" alt="מנוע רכב בטיפול" loading="lazy" width="1000" height="667">
</div></section>
<section class="contact" id="contact"><div class="w">
  <div>
    <div class="hd" style="margin-bottom:0"><h2>שעות והגעה</h2></div>
    <div class="hours">{hours}</div>
    <dl><dt>כתובת</dt><dd>{g['addr']}</dd><dt>טלפון</dt><dd>{phones}</dd></dl>
    <a class="btn" href="https://waze.com/ul?q={q}&navigate=yes">ניווט בוויז</a>
  </div>
  <div class="map"><iframe title="מפה: {g['addr']}" loading="lazy" src="https://maps.google.com/maps?q={q}&z=16&output=embed"></iframe></div>
</div></section>
<footer><div class="w"><span>{g['name']} · {g['addr']}</span><span>הצעת עיצוב מאת אורי · סטודיו לאתרים · תמונות להמחשה</span></div></footer>
<div class="fab"><a class="btn" href="tel:{tel}">{PHONE_SVG}להתקשר</a><a class="btn alt" style="background:#fff" href="https://waze.com/ul?q={q}&navigate=yes">ניווט</a></div>
</body>
</html>
"""


if __name__ == "__main__":
    for g in G:
        d = HERE / g["slug"]
        d.mkdir(exist_ok=True)
        (d / "index.html").write_text(render(g), encoding="utf-8")
        print("wrote", g["slug"])
