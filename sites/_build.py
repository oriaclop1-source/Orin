#!/usr/bin/env python3
"""Builds the studio site pages in sites/ from shared header/footer.
Run: python3 sites/_build.py
"""
from pathlib import Path

ROOT = Path(__file__).parent
WA = "972502174441"
PHONE = "050-2174441"
UPDATED = "5 בדצמבר 2026"
BIZ_ID = "[מספר עוסק]"

WA_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>'
WA_LINK = f"https://wa.me/{WA}?text=%D7%94%D7%99%D7%99%20%D7%90%D7%95%D7%A8%D7%99%2C%20%D7%90%D7%A9%D7%9E%D7%97%20%D7%9C%D7%93%D7%9E%D7%95%20%D7%A9%D7%9C%20%D7%90%D7%AA%D7%A8%20%D7%9C%D7%A2%D7%A1%D7%A7%20%D7%A9%D7%9C%D7%99"

NAV = [("index.html", "בית"), ("work.html", "עבודות"), ("process.html", "תהליך וחבילות"), ("faq.html", "שאלות"), ("contact.html", "צור קשר")]


def page(slug, title, desc, body):
    nav = "".join(
        f'<a href="{h}"{' aria-current="page"' if h == slug else ''}>{t}</a>' for h, t in NAV
    )
    mnav = "".join(f'<a href="{h}">{t}<span aria-hidden="true">←</span></a>' for h, t in NAV)
    return f"""<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:locale" content="he_IL">
<meta property="og:image" content="assets/img/work-barber.jpg">
<meta name="theme-color" content="#f3eee5">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='3' fill='%23161412'/><text x='16' y='23' font-size='19' text-anchor='middle' fill='%23f3eee5' font-family='serif' font-weight='700'>א</text><circle cx='25' cy='23' r='2.4' fill='%23c8410b'/></svg>">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@500;700;800&family=Assistant:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/studio.css">
</head>
<body>
<a class="skip" href="#main">דילוג לתוכן</a>
<header class="site-h">
  <div class="w">
    <a class="brand" href="index.html">אורי<b>.</b> <small>סטודיו לאתרים</small></a>
    <nav class="nav" aria-label="ראשי">{nav}</nav>
    <a class="btn cta" href="{WA_LINK}">{WA_ICON}דמו חינם</a>
    <button class="menu-btn" aria-expanded="false" aria-controls="m-nav" aria-label="תפריט"><span></span></button>
  </div>
  <nav class="m-nav" id="m-nav" aria-label="ראשי (נייד)">{mnav}<a class="btn" href="{WA_LINK}">{WA_ICON}דמו חינם בוואטסאפ</a></nav>
</header>
<main id="main">
{body}
</main>
<footer class="site-f">
  <div class="w top">
    <div>
      <a class="brand" href="index.html">אורי<b>.</b></a>
      <p class="small">אתרים לעסקים קטנים בישראל. קודם רואים דמו, אחר כך מחליטים.</p>
    </div>
    <div><h4>האתר</h4><ul><li><a href="work.html">עבודות</a></li><li><a href="process.html">תהליך וחבילות</a></li><li><a href="faq.html">שאלות נפוצות</a></li><li><a href="contact.html">צור קשר</a></li></ul></div>
    <div><h4>מידע</h4><ul><li><a href="terms.html">תנאי שימוש ושירות</a></li><li><a href="privacy.html">מדיניות פרטיות</a></li><li><a href="accessibility.html">הצהרת נגישות</a></li></ul></div>
    <div><h4>דברו איתי</h4><ul><li><a href="{WA_LINK}">וואטסאפ</a></li><li><a href="tel:{PHONE.replace('-', '')}">{PHONE}</a></li><li>א׳–ה׳ 09:00–20:00</li></ul></div>
  </div>
  <div class="w"><div class="bot"><span>© <span data-year>2026</span> אורי · סטודיו לאתרים · עוסק {BIZ_ID}</span><span>נבנה ביד, בלי תבניות.</span></div></div>
</footer>
<a class="wa-float" href="{WA_LINK}" aria-label="שליחת הודעה בוואטסאפ"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg></a>
<script src="assets/studio.js" defer></script>
</body>
</html>
"""


ARR = '<span class="arr" aria-hidden="true">←</span>'

PROJECTS = [
    ("demos/barber/", "work-barber.jpg", "mispara-hapina", "מספרת הפינה", "קונספט · מספרה",
     "אתר כהה וחם בצבעי פליז ולבנים. מחירון בסגנון תפריט, תור בלחיצה אחת, ושעות פתיחה שאי אפשר לפספס."),
    ("demos/garage/", "work-garage.jpg", "musach-hatzafon", "מוסך הצפון", "קונספט · מוסך",
     "תעשייתי וישיר: מחירון שקוף בטבלה, שלושה צעדים לתיאום, וכפתור שליחת פרטי רכב בוואטסאפ."),
    ("demos/bistro/", "work-bistro.jpg", "zait-umelach", "זית ומלח", "קונספט · מסעדה",
     "רגוע ואלגנטי: תפריט קריא, סיפור קצר על המקום, והזמנת שולחן בהודעה אחת."),
    ("https://oriaclop1-source.github.io/Orin/", "work-jersey.jpg", "primejersey.il", "primejersey.il", "חנות אונליין · באוויר",
     "חנות חולצות כדורגל שאני בונה ומפעיל: מאות מוצרים, קטגוריות, מבצעים והזמנה ישירה בוואטסאפ."),
    ("https://oriaclop1-source.github.io/Orin/stocks/", "work-stocks.jpg", "stocks", "הבורסה של החבר׳ה", "אפליקציית נתונים · באוויר",
     "אתר מניות עם כ־1,400 מניות שמתעדכן אוטומטית כל יום, עם חיפוש, מסננים ומחירי יעד."),
]


def project(p, wide=False):
    href, img, url, name, tag, text = p
    ext = ' target="_blank" rel="noopener"' if href.startswith("http") else ""
    return f"""<a class="project{' wide' if wide else ''}" href="{href}"{ext}>
  <div class="frame"><div class="bar"><i></i><i></i><i></i><span>{url}</span></div><img src="assets/img/{img}" alt="צילום מסך: {name}" loading="lazy" width="1440" height="900"></div>
  <div class="meta"><h3>{name}</h3><span class="tag">{tag}</span></div>
  <p>{text}</p>
</a>"""


ICONS = {
    "wa": '<svg viewBox="0 0 24 24"><path d="M4 20l1.3-3.8A8 8 0 1 1 8 19z"/><path d="M9 10c0 3 2 5 5 5"/></svg>',
    "phone": '<svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/></svg>',
    "map": '<svg viewBox="0 0 24 24"><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/></svg>',
    "search": '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/></svg>',
    "img": '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 16l5-5 4 4 3-3 6 6"/></svg>',
    "share": '<svg viewBox="0 0 24 24"><path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
}

INCL = [
    ("wa", "וואטסאפ וחיוג בלחיצה", "הלקוח מגיע אליכם מכל מקום באתר, בלי לחפש מספר."),
    ("phone", "בנוי קודם לטלפון", "רוב מי שמחפש עסק מקומי עושה את זה מהנייד. משם מתחילים."),
    ("map", "כתובת, מפה ושעות", "התשובות לשאלות שהלקוחות שואלים אתכם כל יום, במקום אחד."),
    ("search", "מוכן לגוגל", "כותרות, תיאורים ומבנה שגוגל קורא נכון, וחיבור לפרופיל העסק."),
    ("img", "גלריה, מחירון או תפריט", "מה שמוכר אצלכם. מהתמונות שלכם, או מתמונות שאני מביא."),
    ("share", "קישור שנראה טוב", "כשמשתפים בוואטסאפ או בפייסבוק — מופיעים תמונה, שם ותיאור."),
]


def incl():
    return '<div class="incl">' + "".join(
        f'<div>{ICONS[i]}<h3>{h}</h3><p>{p}</p></div>' for i, h, p in INCL) + "</div>"


STEPS = [
    ("היום", "שולחים הודעה", "שם העסק, מה אתם עושים ואיפה. אם יש אינסטגרם, פייסבוק או פרופיל בגוגל — שלחו קישור, ומשם אני לוקח תמונות ופרטים."),
    ("תוך 48 שעות", "מקבלים דמו", "קישור לאתר אמיתי של העסק שלכם, שעובד בטלפון. לא סקיצה ולא מצגת. פותחים, מסתכלים, מראים למי שרוצים."),
    ("סבב תיקונים", "מכוונים יחד", "מה להוסיף, מה להוריד, איזה צבע. עד שני סבבי תיקונים כלולים, ובדרך כלל אחד מספיק."),
    ("עולים לאוויר", "דומיין, גוגל, וזהו", "מחברים כתובת משלכם, מוסיפים לפרופיל העסק בגוגל ומוודאים שהכול עובד. משלמים רק בשלב הזה."),
]


def steps():
    return '<ol class="steps">' + "".join(
        f'<li><span class="n">0{i+1}</span><h3><span class="t">{t}</span>{h}</h3><p>{p}</p></li>'
        for i, (t, h, p) in enumerate(STEPS)) + "</ol>"


FAQ = [
    ("כמה זה עולה?", "מחיר קבוע, שסוגרים אחרי שראיתם את הדמו ולפי מה שהאתר צריך. אין תשלום על הדמו, ואין מחיר שמשתנה באמצע העבודה."),
    ("למה הדמו בחינם? איפה הקאץ׳?", "אין קאץ׳. רוב בעלי העסקים לא יודעים להחליט על אתר מתוך שיחה או מצגת. כשרואים את האתר של העסק שלכם באמת, קל להחליט. אם לא מתאים — לא שילמתם ולא התחייבתם."),
    ("אני צריך לכתוב טקסטים או לצלם?", "לא. אני כותב את הטקסטים. תמונות אני לוקח מהאינסטגרם או מהפייסבוק שלכם, ואם אין — משתמש בתמונות מתאימות עם רישיון שימוש עד שתצלמו משלכם."),
    ("כמה זמן לוקח עד שהאתר באוויר?", "דמו תוך 48 שעות מרגע שיש לי את הפרטים. אחרי שאישרתם, האתר עולה בדרך כלל תוך כמה ימים, תלוי בדומיין ובתיקונים."),
    ("האתר יהיה שלי?", "כן. אחרי התשלום התוכן והעיצוב שלכם, והדומיין רשום על שמכם. אם תרצו לעבור למישהו אחר — אתם לוקחים את האתר איתכם."),
    ("יש תשלום חודשי?", "לא חובה. יש חבילת ליווי חודשית למי שרוצה שאעדכן מחירים, תמונות ושעות בשבילו. אפשר לבטל בכל זמן בהודעה של 30 יום."),
    ("האתר יביא לי לקוחות?", "האתר הוא המקום שבו לקוח שמחפש אתכם מחליט להתקשר. הוא לא מחליף פרסום, אבל בלי אתר, הלקוח שכבר חיפש אתכם ממשיך לתוצאה הבאה. אני לא מבטיח מקום ראשון בגוגל — מי שמבטיח את זה לא אומר אמת."),
    ("אפשר לשנות דברים אחרי שהאתר עלה?", "כן. שינויים קטנים כמו מחיר או שעות — שולחים הודעה. בחבילת הליווי זה כלול."),
]


def faq(items):
    return '<div class="faq">' + "".join(
        f'<details><summary>{q}<i aria-hidden="true"></i></summary><p>{a}</p></details>' for q, a in items) + "</div>"


BIG_CTA = f"""<section class="big-cta"><div class="w">
  <h2>רוצים לראות איך האתר שלכם ייראה?</h2>
  <div><p>הודעה אחת. תוך 48 שעות יש לכם קישור.</p><a class="btn" href="{WA_LINK}">{WA_ICON}שליחת הודעה בוואטסאפ</a></div>
</div></section>"""

# ---------------- pages ----------------

HOME = f"""
<section class="hero"><div class="w g">
  <div>
    <span class="eyebrow">אתרים לעסקים קטנים · בכל הארץ</span>
    <h1>קודם רואים את האתר. <em>אחר כך משלמים.</em></h1>
    <p class="lead">אני בונה אתרים לעסקים מקומיים — מספרות, מוסכים, מסעדות, קבלנים. שולחים לי את שם העסק, ותוך 48 שעות מקבלים דמו אמיתי של האתר שלכם. אהבתם? עולים לאוויר. לא? לא שילמתם שקל.</p>
    <div class="acts">
      <a class="btn accent" href="{WA_LINK}">{WA_ICON}אני רוצה דמו</a>
      <a class="btn ghost" href="work.html">לראות עבודות {ARR}</a>
    </div>
    <p class="note">בלי התחייבות · בלי פגישות · הודעה אחת בוואטסאפ</p>
  </div>
  <div>
    <div class="serp" role="img" aria-label="המחשה: תוצאות חיפוש בגוגל. עסק עם אתר מקבל את הלקוח, עסק בלי אתר מפסיד אותו.">
      <div class="q"><svg viewBox="0 0 24 24"><path d="M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 14 15.5l.3.3v.8l5 5 1.5-1.5-5-5Zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Z"/></svg>מוסך קרוב אליי</div>
      <div class="r on"><div class="site"><i>מ</i>garage-example.co.il</div><b>מוסך לדוגמה — מחירון, טסט ותיאום בוואטסאפ</b><p>טיפול תקופתי מ־390 ₪. שולחים פרטי רכב ומקבלים מחיר…</p></div>
      <div class="r off"><div class="site"><i>?</i>—</div><b>המוסך שלכם</b><p>4.8 ★ · 37 ביקורות · אין מידע נוסף</p></div>
    </div>
    <p class="serp-cap">אותן ביקורות, אותו שירות. רק אחד מהם מקבל את השיחה.</p>
  </div>
</div></section>

<section class="dark statement"><div class="w sec">
  <span class="eyebrow">למה בכלל</span>
  <p style="margin-top:22px">לקוח שמחפש אתכם בגוגל ולא מוצא אתר <span>ממשיך לתוצאה הבאה.</span> זה קורה כל יום, ואתם אף פעם לא שומעים על זה.</p>
</div></section>

<section class="sec"><div class="w">
  <div class="sec-h"><div><span class="eyebrow">איך זה עובד</span><h2 style="margin-top:16px">ארבעה שלבים. אף אחד מהם לא דורש מכם לשבת מול מחשב.</h2></div><p class="lead">את כל העבודה אני עושה. אתם רק מסתכלים, אומרים מה אתם חושבים, ומחליטים.</p></div>
  {steps()}
</div></section>

<section class="sec rule-top"><div class="w">
  <div class="sec-h"><div><span class="eyebrow">עבודות</span><h2 style="margin-top:16px">כל אתר נראה כמו העסק שלו.</h2></div><p class="lead">לא תבנית אחת עם לוגו מוחלף. מספרה לא צריכה להיראות כמו מוסך.</p></div>
  <div class="work-grid">
    {project(PROJECTS[0], wide=True)}
    {project(PROJECTS[1])}
    {project(PROJECTS[2])}
  </div>
  <p class="marquee-note">אתרי הקונספט בנויים לעסקים דמיוניים, כדי להראות כיוון. <a class="u-link" href="work.html">לכל העבודות</a></p>
</div></section>

<section class="sec rule-top"><div class="w">
  <div class="sec-h"><div><span class="eyebrow">מה כלול</span><h2 style="margin-top:16px">אתר שיש לו תפקיד אחד: שהלקוח יתקשר.</h2></div><p class="lead">בלי פיצ׳רים שאף אחד לא ישתמש בהם. כל מה שכאן קיים כי הוא מביא פניות.</p></div>
  {incl()}
</div></section>

<section class="sec rule-top"><div class="w">
  <div class="sec-h"><div><span class="eyebrow">שאלות</span><h2 style="margin-top:16px">מה ששואלים אותי הכי הרבה.</h2></div><p class="lead"><a class="u-link" href="faq.html">לכל השאלות</a></p></div>
  {faq(FAQ[:4])}
</div></section>
{BIG_CTA}
"""

WORK = f"""
<section class="ph"><div class="w">
  <span class="eyebrow">עבודות</span>
  <h1>אתרים שנבנו מאפס, כל אחד לעסק שלו.</h1>
  <p class="lead">שלושה אתרי קונספט לעסקים דמיוניים, כדי שתראו איך אתר לתחום שלכם יכול להיראות — ושני פרויקטים שאני מפעיל בעצמי ונמצאים באוויר.</p>
</div></section>
<section class="sec" style="padding-top:clamp(48px,6vw,80px)"><div class="w">
  <div class="work-grid">
    {project(PROJECTS[0], wide=True)}
    {project(PROJECTS[1])}
    {project(PROJECTS[2])}
    {project(PROJECTS[3])}
    {project(PROJECTS[4])}
  </div>
</div></section>
<section class="sec rule-top"><div class="w">
  <div class="sec-h"><div><span class="eyebrow">העסק שלכם לא ברשימה?</span><h2 style="margin-top:16px">זה בדיוק מה שהדמו בשביל.</h2></div><p class="lead">שלחו שם עסק ותחום, ותוך 48 שעות תקבלו אתר שבנוי בשבילכם — לא תבנית מהרשימה הזאת.</p></div>
  <a class="btn accent" href="{WA_LINK}">{WA_ICON}דמו לעסק שלי</a>
</div></section>
"""

PROCESS = f"""
<section class="ph"><div class="w">
  <span class="eyebrow">תהליך וחבילות</span>
  <h1>מהודעה ראשונה ועד אתר באוויר.</h1>
  <p class="lead">בלי פגישות, בלי שאלונים ארוכים ובלי מקדמה. הכול קורה בוואטסאפ, ואתם משלמים רק כשהאתר מוכן ואהבתם אותו.</p>
</div></section>
<section class="sec"><div class="w">{steps()}</div></section>
<section class="sec rule-top"><div class="w">
  <div class="sec-h"><div><span class="eyebrow">חבילות</span><h2 style="margin-top:16px">שלושה גדלים. מחיר קבוע לכל אחד.</h2></div><p class="lead">המחיר נסגר אחרי הדמו, כשברור מה האתר צריך. הוא לא משתנה באמצע.</p></div>
  <div class="pk">
    <article><span class="k">כרטיס ביקור</span><h3>עמוד אחד</h3><p>לעסק שצריך שימצאו אותו ויתקשרו.</p>
      <ul><li>עמוד אחד מעוצב, מותאם לנייד</li><li>וואטסאפ, חיוג, מפה ושעות</li><li>מוכן לגוגל ולשיתוף</li><li>חיבור דומיין</li></ul>
      <a class="btn ghost" href="contact.html">דמו לחבילה הזאת</a></article>
    <article class="hl"><span class="k">עסק</span><h3>אתר מלא</h3><p>הבחירה של רוב העסקים: כל מה שלקוח רוצה לדעת לפני שהוא מתקשר.</p>
      <ul><li>עד 5 עמודים: בית, שירותים, גלריה, אודות, צור קשר</li><li>מחירון, תפריט או רשימת שירותים</li><li>גלריית עבודות</li><li>חיבור לפרופיל העסק בגוגל</li><li>שני סבבי תיקונים</li></ul>
      <a class="btn" href="contact.html">דמו לחבילה הזאת</a></article>
    <article><span class="k">ליווי</span><h3>חודשי</h3><p>אתם עובדים, אני מעדכן. אופציונלי לכל אתר.</p>
      <ul><li>עדכוני מחירים, שעות ותמונות</li><li>בדיקה חודשית שהכול עובד</li><li>אחסון ודומיין בטיפולי</li><li>ביטול בהודעה של 30 יום</li></ul>
      <a class="btn ghost" href="contact.html">לשאול על ליווי</a></article>
  </div>
</div></section>
<section class="sec rule-top"><div class="w">
  <div class="sec-h"><div><span class="eyebrow">בכל חבילה</span><h2 style="margin-top:16px">מה שתמיד כלול.</h2></div></div>
  {incl()}
</div></section>
{BIG_CTA}
"""

FAQ_PAGE = f"""
<section class="ph"><div class="w">
  <span class="eyebrow">שאלות נפוצות</span>
  <h1>תשובות ישרות לשאלות שכולם שואלים.</h1>
  <p class="lead">לא מצאתם תשובה? <a class="u-link" href="{WA_LINK}">שלחו לי הודעה</a> ואענה בעצמי.</p>
</div></section>
<section class="sec" style="padding-top:clamp(48px,6vw,80px)"><div class="w">{faq(FAQ)}</div></section>
{BIG_CTA}
"""

TYPES = ["מספרה / יופי", "מסעדה / אוכל", "מוסך", "קבלן / שיפוצים", "קליניקה", "חנות", "מאמן / מורה", "אחר"]
chips = "".join(
    f'<input type="radio" name="type" id="t{i}" value="{t}"><label for="t{i}">{t}</label>' for i, t in enumerate(TYPES))

CONTACT = f"""
<section class="ph"><div class="w">
  <span class="eyebrow">צור קשר</span>
  <h1>ספרו לי על העסק. אני אבנה את הדמו.</h1>
  <p class="lead">ממלאים כמה פרטים, לוחצים, וההודעה נפתחת אצלכם בוואטסאפ מוכנה לשליחה. שום דבר לא נשמר באתר.</p>
</div></section>
<section class="sec" style="padding-top:clamp(48px,6vw,80px)"><div class="w contact">
  <form class="form" id="lead-form" novalidate>
    <div class="field"><label for="name">איך קוראים לכם?</label><input id="name" name="name" autocomplete="name"></div>
    <div class="field"><label for="biz">שם העסק</label><input id="biz" name="biz" autocomplete="organization"></div>
    <div class="field"><label>תחום</label><div class="chips">{chips}</div></div>
    <div class="field"><label for="city">עיר</label><input id="city" name="city" autocomplete="address-level2"></div>
    <div class="field"><label for="link">קישור לאינסטגרם, פייסבוק או גוגל <small>(לא חובה)</small></label><input id="link" name="link" inputmode="url" dir="ltr"></div>
    <div class="field"><label for="msg">משהו שחשוב לכם שיהיה באתר? <small>(לא חובה)</small></label><textarea id="msg" name="msg"></textarea></div>
    <button class="btn accent" type="submit">{WA_ICON}פתיחת ההודעה בוואטסאפ</button>
    <p class="fine">הלחיצה פותחת את וואטסאפ עם ההודעה. הפרטים לא נשלחים לשום מקום אחר. <a class="u-link" href="privacy.html">מדיניות פרטיות</a></p>
  </form>
  <div class="direct">
    <span class="eyebrow">או ישירות</span>
    <h2 style="font-size:clamp(30px,3.6vw,44px);margin:16px 0 28px">מעדיפים לדבר?</h2>
    <dl>
      <div><dt>וואטסאפ</dt><dd><a href="{WA_LINK}">שליחת הודעה ←</a></dd></div>
      <div><dt>טלפון</dt><dd><a href="tel:{PHONE.replace('-', '')}" dir="ltr">{PHONE}</a></dd></div>
      <div><dt>זמני מענה</dt><dd>א׳–ה׳ 09:00–20:00</dd></div>
      <div><dt>אזור שירות</dt><dd>כל הארץ, הכול מרחוק</dd></div>
    </dl>
  </div>
</div></section>
"""

LEGAL_HEAD = lambda t, l: f"""<section class="ph"><div class="w"><span class="eyebrow">מידע משפטי</span><h1>{t}</h1><p class="lead">{l}</p></div></section>"""

TERMS = LEGAL_HEAD("תנאי שימוש ושירות", "הכללים שחלים על השימוש באתר ועל הזמנת אתר. כתבתי אותם בשפה פשוטה.") + f"""
<div class="w"><article class="prose">
<p class="upd">עודכן לאחרונה: {UPDATED}</p>
<nav class="toc" aria-label="תוכן העניינים"><a href="#t1">כללי</a><a href="#t2">דמו</a><a href="#t3">הזמנה ותשלום</a><a href="#t4">תוכן וזכויות</a><a href="#t5">בעלות</a><a href="#t6">דומיין ואחסון</a><a href="#t7">ביטול</a><a href="#t8">אחריות</a><a href="#t9">דין</a></nav>
<h2 id="t1">1. כללי</h2>
<p>האתר והשירותים המוצעים בו מופעלים על ידי אורי, עוסק {BIZ_ID} ("הסטודיו", "אני"). השימוש באתר ופנייה לקבלת שירות מהווים הסכמה לתנאים אלה. התנאים מנוסחים בלשון זכר מטעמי נוחות ופונים לכל המגדרים.</p>
<h2 id="t2">2. דמו ללא עלות</h2>
<ul><li>הדמו ניתן ללא תשלום וללא התחייבות מצדכם להזמין.</li><li>עד לתשלום, הדמו, העיצוב והקוד שייכים לסטודיו. אין להעתיק אותו, לפרסם אותו או להעביר אותו לגורם אחר.</li><li>דמו שלא אושר נשמר עד 30 יום ולאחר מכן עשוי להימחק.</li></ul>
<h2 id="t3">3. הזמנה ותשלום</h2>
<ul><li>המחיר, היקף העבודה ומה כלול בה נקבעים בכתב (גם בהודעת וואטסאפ) לפני תחילת העבודה, ואינם משתנים ללא הסכמת שני הצדדים.</li><li>התשלום מתבצע לפני העלאת האתר לדומיין של הלקוח, אלא אם סוכם אחרת בכתב.</li><li>שני סבבי תיקונים כלולים לפני העלייה לאוויר. שינויים מעבר לכך, או שינויים בהיקף העבודה, יתומחרו מראש.</li><li>חבילת ליווי חודשית היא אופציונלית, ניתנת לביטול בהודעה של 30 יום מראש, ואינה מתחדשת על תשלום שכבר בוצע.</li></ul>
<h2 id="t4">4. תוכן וזכויות</h2>
<ul><li>הלקוח אחראי לכך שיש לו זכות להשתמש בכל תוכן שהוא מוסר: תמונות, לוגו, טקסטים וסימנים מסחריים.</li><li>תמונות שהסטודיו מוסיף נלקחות ממאגרים שמאפשרים שימוש מסחרי, או מהעמודים הציבוריים של העסק באישור הלקוח.</li><li>הסטודיו רשאי לסרב לבנות אתר שתוכנו מטעה, פוגעני או מפר זכויות של אחרים.</li></ul>
<h2 id="t5">5. בעלות</h2>
<p>לאחר תשלום מלא, הלקוח רשאי להשתמש בעיצוב ובתוכן האתר לצורכי העסק שלו ללא הגבלת זמן, ולהעביר את האתר לכל ספק אחר. הסטודיו רשאי להציג את האתר בתיק העבודות שלו, אלא אם הלקוח ביקש אחרת בכתב.</p>
<h2 id="t6">6. דומיין ואחסון</h2>
<p>הדומיין נרשם על שם הלקוח, ועלות רישומו וחידושו חלה על הלקוח. אם האחסון ניתן במסגרת חבילת הליווי, הסטודיו יעביר את האתר ללקוח או לספק שיבחר בעת סיום ההתקשרות.</p>
<h2 id="t7">7. ביטול</h2>
<ul><li>לפני תחילת העבודה בתשלום — ניתן לבטל ללא עלות.</li><li>לאחר אישור הדמו ותחילת העבודה — הלקוח ישלם רק על החלק שבוצע בפועל, לפי ההיקף שסוכם.</li><li>על לקוחות שהם צרכנים חלות גם הוראות חוק הגנת הצרכן, התשמ"א-1981, ככל שהן חלות על העסקה.</li></ul>
<h2 id="t8">8. אחריות</h2>
<ul><li>הסטודיו פועל במיומנות ובזהירות סבירה, אך אינו מתחייב לתוצאות עסקיות, למספר פניות או למיקום מסוים בגוגל.</li><li>הסטודיו אינו אחראי לתקלות אצל צדדים שלישיים, כגון ספקי אחסון, רשמי דומיינים, וואטסאפ או גוגל.</li><li>ככל שתחול אחריות, היא מוגבלת לסכום ששולם בפועל עבור השירות שבו מדובר.</li></ul>
<h2 id="t9">9. דין ושיפוט</h2>
<p>על תנאים אלה יחולו דיני מדינת ישראל. לשאלות ולפניות: <a href="{WA_LINK}">וואטסאפ</a> או טלפון {PHONE}.</p>
</article></div>
"""

PRIVACY = LEGAL_HEAD("מדיניות פרטיות", "איזה מידע נאסף כשאתם משתמשים באתר, ומה קורה איתו. בקצרה: כמעט כלום.") + f"""
<div class="w"><article class="prose">
<p class="upd">עודכן לאחרונה: {UPDATED}</p>
<h2>מה נאסף</h2>
<ul><li><strong>פרטים שאתם שולחים לי בעצמכם</strong> — בוואטסאפ, בטלפון או בטופס שבעמוד צור קשר. הטופס לא שולח מידע לשרת: הוא רק פותח את וואטסאפ אצלכם עם הודעה מוכנה, ואתם מחליטים אם לשלוח.</li><li><strong>מידע טכני</strong> — האתר מאוחסן ב־GitHub Pages ומשתמש בגופנים של Google Fonts. ספקים אלה עשויים לרשום כתובת IP ופרטי דפדפן לצורכי אבטחה ותפעול, לפי מדיניות הפרטיות שלהם.</li><li><strong>אין</strong> באתר עוגיות מעקב, כלי ניתוח תנועה או פרסום ממוקד.</li></ul>
<h2>למה משתמשים במידע</h2>
<p>רק כדי לחזור אליכם, לבנות את הדמו שביקשתם ולתת את השירות. לא אמכור, אשכיר או אעביר את הפרטים שלכם לאף אחד, למעט ספקים שנדרשים לביצוע העבודה (למשל רשם הדומיין), ורק במידה הנדרשת.</p>
<h2>פרסומות</h2>
<p>לא אשלח לכם הודעות פרסומיות בלי שהסכמתם לכך מראש, בהתאם לסעיף 30א לחוק התקשורת (בזק ושידורים), התשמ"ב-1982.</p>
<h2>כמה זמן נשמר</h2>
<p>פרטי פנייה שלא הפכה לעבודה נמחקים תוך 12 חודשים. פרטי לקוחות נשמרים כל עוד יש התקשרות, ולאחר מכן לפי מה שנדרש בחוק (למשל לצורכי מס).</p>
<h2>הזכויות שלכם</h2>
<p>לפי חוק הגנת הפרטיות, התשמ"א-1981, אתם רשאים לבקש לעיין במידע שנשמר עליכם, לתקן אותו או למחוק אותו. שלחו בקשה ב<a href="{WA_LINK}">וואטסאפ</a> או בטלפון {PHONE}, ואטפל בה תוך 30 יום.</p>
</article></div>
"""

ACCESS = LEGAL_HEAD("הצהרת נגישות", "אני רוצה שכל אחד יוכל להשתמש באתר, כולל אנשים עם מוגבלות.") + f"""
<div class="w"><article class="prose">
<p class="upd">עודכן לאחרונה: {UPDATED}</p>
<h2>רמת הנגישות</h2>
<p>האתר נבנה בהתאם לתקנות שוויון זכויות לאנשים עם מוגבלות (התאמות נגישות לשירות), התשע"ג-2013, ולתקן הישראלי ת"י 5568, המבוסס על הנחיות WCAG 2.0 ברמה AA.</p>
<h2>מה נעשה באתר</h2>
<ul><li>ניווט מלא במקלדת, עם סימון ברור של האלמנט שבפוקוס וקישור "דילוג לתוכן".</li><li>מבנה כותרות היררכי ותגיות סמנטיות, שמאפשרים ניווט עם קורא מסך.</li><li>ניגודיות צבעים מספקת בין טקסט לרקע.</li><li>טקסט חלופי לתמונות, ותוויות לכל שדות הטופס.</li><li>תצוגה מותאמת לנייד, וטקסט שאפשר להגדיל עד 200% בלי לאבד תוכן.</li><li>כיבוי אנימציות למי שהגדיר "הפחתת תנועה" במכשיר.</li><li>תמיכה מלאה בכיוון ימין-לשמאל.</li></ul>
<h2>מגבלות ידועות</h2>
<p>אתרי הקונספט שבעמוד העבודות הם הדגמות עיצוב, וייתכן שלא כל רכיביהם נבדקו באותה רמה. האתרים החיצוניים שמקושרים מהעמוד אינם בשליטת הסטודיו.</p>
<h2>נתקלתם בבעיה?</h2>
<p>אם משהו באתר לא נגיש עבורכם, אשמח לשמוע ולתקן. <strong>רכז הנגישות:</strong> אורי · טלפון {PHONE} · <a href="{WA_LINK}">וואטסאפ</a>. אשתדל לחזור אליכם תוך 3 ימי עסקים.</p>
</article></div>
"""

PAGES = [
    ("index.html", "אורי · סטודיו לאתרים — דמו של האתר שלכם תוך 48 שעות", "אתרים לעסקים קטנים בישראל. שולחים שם עסק, מקבלים דמו אמיתי תוך 48 שעות, ומשלמים רק אם אהבתם.", HOME),
    ("work.html", "עבודות — אורי · סטודיו לאתרים", "אתרי קונספט למספרה, מוסך ומסעדה, ופרויקטים שנמצאים באוויר.", WORK),
    ("process.html", "תהליך וחבילות — אורי · סטודיו לאתרים", "איך עובדים: דמו תוך 48 שעות, סבב תיקונים, ועלייה לאוויר. שלוש חבילות במחיר קבוע.", PROCESS),
    ("faq.html", "שאלות נפוצות — אורי · סטודיו לאתרים", "מחיר, זמנים, בעלות על האתר, ומה קורה אם לא אוהבים את הדמו.", FAQ_PAGE),
    ("contact.html", "צור קשר — אורי · סטודיו לאתרים", "ספרו לי על העסק ואבנה לכם דמו של אתר תוך 48 שעות.", CONTACT),
    ("terms.html", "תנאי שימוש ושירות — אורי · סטודיו לאתרים", "תנאי השימוש באתר ותנאי ההזמנה של אתר.", TERMS),
    ("privacy.html", "מדיניות פרטיות — אורי · סטודיו לאתרים", "איזה מידע נאסף באתר ומה נעשה בו.", PRIVACY),
    ("accessibility.html", "הצהרת נגישות — אורי · סטודיו לאתרים", "הצהרת הנגישות של האתר ופרטי רכז הנגישות.", ACCESS),
]

if __name__ == "__main__":
    for slug, title, desc, body in PAGES:
        (ROOT / slug).write_text(page(slug, title, desc, body), encoding="utf-8")
        print("wrote", slug)
