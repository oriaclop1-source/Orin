#!/usr/bin/env python3
"""Builds the KAV static storefront pages (shared header/footer). Run: python3 sites/kav/_build.py"""
from pathlib import Path

OUT = Path(__file__).parent
V = '4'  # cache-bust for assets

ICON = {
    'search': '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    'bag': '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    'menu': '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    'x': '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    'truck': '<svg viewBox="0 0 32 32"><path d="M3 8h16v14H3zM19 13h6l4 5v4h-10z"/><circle cx="9" cy="24" r="2.5"/><circle cx="24" cy="24" r="2.5"/></svg>',
    'swap': '<svg viewBox="0 0 32 32"><path d="M6 11h19l-5-5M26 21H7l5 5"/></svg>',
    'thread': '<svg viewBox="0 0 32 32"><path d="M8 26 24 6M12 26c6-2 10-8 12-14M5 20c3 0 5 2 6 6"/></svg>',
    'pin': '<svg viewBox="0 0 32 32"><path d="M16 29s9-8.5 9-15a9 9 0 0 0-18 0c0 6.5 9 15 9 15Z"/><circle cx="16" cy="14" r="3"/></svg>',
}

NAV = [('shop.html', 'כל המוצרים'), ('shop.html?c=tees', 'חולצות'), ('shop.html?c=jackets', "ג'קטים"),
       ('shop.html?c=pants', 'מכנסיים'), ('about.html', 'הסיפור')]


def page(fname, title, desc, body, extra_js=''):
    nav = ''.join(f'<a href="{h}">{t}</a>' for h, t in NAV)
    mnav = ''.join(f'<a href="{h}">{t}</a>' for h, t in NAV + [('help.html', 'עזרה ושירות')])
    ann = ' '.join(f'<span>{t}</span>' for t in ['משלוח חינם בהזמנה מעל ₪300', 'החלפה חינם תוך 30 יום', 'נשלח מתל אביב תוך 24 שעות', '10% הנחה בהרשמה לניוזלטר'] * 4)
    html = f'''<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#f3f0ea">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:image" content="img/hero.jpg"><meta property="og:type" content="website">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23151412'/%3E%3Cpath d='M14 36h36' stroke='%23f3f0ea' stroke-width='6'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@400;500&family=Heebo:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/kav.css?v={V}">
</head>
<body>
<a class="skip" href="#main">דילוג לתוכן</a>
<div class="ann" aria-label="הודעות"><div class="track">{ann}</div></div>
<header class="hdr"><div class="w">
  <nav class="nav" aria-label="ראשי">{nav}</nav>
  <button class="ic burger" id="burger" aria-label="תפריט">{ICON['menu']}</button>
  <a class="logo" href="index.html" aria-label="KAV — דף הבית">KAV</a>
  <div class="tools">
    <button class="ic" data-open="search" aria-label="חיפוש">{ICON['search']}</button>
    <button class="ic" data-open="drawer" aria-label="סל קניות">{ICON['bag']}<span class="count" id="cartCount">0</span></button>
  </div>
</div></header>

<div class="menu" id="menu" aria-label="תפריט נייד">
  <div class="top"><span class="logo" style="justify-self:start">KAV</span><button class="ic" data-menu-close aria-label="סגירה">{ICON['x']}</button></div>
  <nav>{mnav}</nav>
  <div class="foot">סטודיו ואיסוף עצמי: תל אביב · א׳–ה׳ 10:00–19:00</div>
</div>

<main id="main">
{body}
</main>

<footer class="ftr"><div class="w">
  <div class="top">
    <div class="brand"><a class="logo" href="index.html">KAV</a>
      <p style="max-width:34ch">בגדי בסיס שעושים מעט, וטוב. מתוכננים בתל אביב, נבנים ללבישה יומיומית שנים קדימה.</p></div>
    <div><h4>חנות</h4><ul><li><a href="shop.html?c=tees">חולצות</a></li><li><a href="shop.html?c=tops">עליוניות</a></li><li><a href="shop.html?c=jackets">ג'קטים</a></li><li><a href="shop.html?c=pants">מכנסיים</a></li><li><a href="shop.html?c=acc">אקססוריז</a></li></ul></div>
    <div><h4>עזרה</h4><ul><li><a href="help.html#shipping">משלוחים</a></li><li><a href="help.html#returns">החלפות והחזרות</a></li><li><a href="help.html#sizes">מדריך מידות</a></li><li><a href="help.html#faq">שאלות נפוצות</a></li><li><a href="help.html#contact">צור קשר</a></li></ul></div>
    <div><h4>KAV</h4><ul><li><a href="about.html">הסיפור שלנו</a></li><li><a href="about.html#fabric">בדים וייצור</a></li><li><a href="help.html#terms">תקנון ופרטיות</a></li><li><a href="help.html#a11y">הצהרת נגישות</a></li></ul></div>
  </div>
  <div class="bot"><span>© 2026 KAV · מותג בדיוני — אתר לדוגמה מאת אורי · סטודיו לאתרים · תמונות להמחשה</span>
    <div class="pay" aria-label="אמצעי תשלום"><span>ביט</span><span>פייבוקס</span><span>אשראי</span><span>Apple Pay</span></div></div>
  <div class="big-mark" aria-hidden="true">KAV</div>
</div></footer>

<div class="scrim" id="scrim"></div>
<aside class="drawer" id="drawer" aria-label="סל קניות" role="dialog">
  <div class="dh"><h2>הסל שלך <span id="drawerCount" style="font-weight:400;color:var(--mu)"></span></h2><button class="ic" data-close aria-label="סגירה">{ICON['x']}</button></div>
  <div class="ship"><span id="shipMsg"></span><div class="bar"><i id="shipBar"></i></div></div>
  <div class="db" id="drawerBody"></div>
  <div class="df" id="drawerFoot" hidden>
    <div class="sum"><span>סכום ביניים</span><span id="drawerSub"></span></div>
    <p class="note">משלוח וקופונים מחושבים בקופה.</p>
    <a class="btn full" href="checkout.html">לקופה</a>
  </div>
</aside>
<div class="search" id="search" role="dialog" aria-label="חיפוש"><div class="w">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><span class="eyebrow">חיפוש</span><button class="ic" data-close aria-label="סגירה">{ICON['x']}</button></div>
  <div class="field"><input id="searchInput" type="search" placeholder="מה מחפשים?" aria-label="חיפוש מוצרים" autocomplete="off"></div>
  <div class="sugg" id="searchSugg"><button class="chip">טי</button><button class="chip">ג'ינס</button><button class="chip">קפוצ'ון</button><button class="chip">ג'קט</button><button class="chip">שחור</button></div>
  <div class="res" id="searchRes"></div>
</div></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<div class="modal" id="sizeModal" role="dialog" aria-label="מדריך מידות"><div class="box">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px"><h2 class="h-m">מדריך מידות</h2><button class="ic" data-close aria-label="סגירה">{ICON['x']}</button></div>
  {SIZE_TABLE}
  <p style="color:var(--mu);font-size:14px;margin-top:16px">הגזרות שלנו ישרות ומעט רחבות. בין שתי מידות? לקחת את הקטנה למראה מחויט, את הגדולה למראה רפוי.</p>
</div></div>
<div class="mbuy" id="mbuy"></div>
<script src="assets/products.js?v={V}"></script>
<script src="assets/kav.js?v={V}"></script>
{extra_js}
</body>
</html>
'''
    (OUT / fname).write_text(html, encoding='utf-8')


SIZE_TABLE = '''<table><thead><tr><th>מידה</th><th>חזה (ס״מ)</th><th>אורך (ס״מ)</th><th>מותן במכנס</th></tr></thead><tbody>
<tr><td>XS</td><td>96</td><td>66</td><td>26–27</td></tr><tr><td>S</td><td>102</td><td>69</td><td>28–29</td></tr>
<tr><td>M</td><td>108</td><td>72</td><td>30–31</td></tr><tr><td>L</td><td>114</td><td>74</td><td>32–33</td></tr>
<tr><td>XL</td><td>120</td><td>76</td><td>34–35</td></tr><tr><td>XXL</td><td>126</td><td>78</td><td>36</td></tr></tbody></table>'''

PERKS = f'''<ul class="perks">
  <li>{ICON['truck']}<div><b>משלוח חינם מעל ₪300</b><span>שליח עד הבית תוך 2–4 ימי עסקים</span></div></li>
  <li>{ICON['swap']}<div><b>החלפה חינם, 30 יום</b><span>לא עלה טוב? מחליפים בלי שאלות</span></div></li>
  <li>{ICON['thread']}<div><b>בדים כבדים, תפרים כפולים</b><span>בגדים שמחזיקים שנים, לא עונה</span></div></li>
  <li>{ICON['pin']}<div><b>איסוף עצמי בתל אביב</b><span>מהסטודיו, באותו יום</span></div></li>
</ul>'''

# ---------------- home ----------------
HOME = f'''
<section class="hero">
  <img src="img/hero.jpg" alt="דוגמן בבגדי KAV יושב בפתח עגול" width="2200" height="1467" fetchpriority="high">
  <div class="w">
    <div class="in">
      <span class="eyebrow">קולקציית חורף 26 · עכשיו באתר</span>
      <h1 class="h-xl">פחות בגדים. יותר שימוש.</h1>
    </div>
    <div class="acts"><a class="btn white" href="shop.html">לקנות את הקולקציה</a><a class="btn ghost-w" href="#look">ללוקבוק</a></div>
  </div>
</section>

<section class="sec tight"><div class="w">
  <div class="shead"><div><span class="eyebrow">לפי קטגוריה</span><h2 class="h-m">מה חסר לך בארון?</h2></div><a class="link" href="shop.html">לכל המוצרים</a></div>
  <div class="cats" id="catGrid"></div>
</div></section>

<section class="sec" style="padding-top:0"><div class="w">
  <div class="shead"><div><span class="eyebrow">הכי נמכרים השבוע</span><h2 class="h-l">הבסיס של כולם.</h2></div><a class="link" href="shop.html">לכל ה־20 מוצרים</a></div>
  <div class="grid" id="homeGrid"></div>
</div></section>

<section class="sec" style="padding-top:0"><div class="w split">
  <figure data-rv><img src="img/rack-neutral.jpg" alt="קולב עם בגדי KAV בגווני טבע" loading="lazy" width="1800" height="1200"></figure>
  <div class="txt" data-rv>
    <span class="eyebrow">למה KAV</span>
    <h2 class="h-l" style="margin-top:12px">קו אחד, נקי, שעובר בכל הארון.</h2>
    <p class="lead">התחלנו מתסכול פשוט: חולצה טובה שנהרסת אחרי עשר כביסות. אז בנינו מחדש את הבסיס — בדים כבדים, גזרות שעובדות על הרבה גופים, וצבעים שמשתלבים אחד עם השני. בלי לוגו ענק על החזה, בלי טרנד של עונה אחת.</p>
    <a class="btn line" href="about.html">הסיפור המלא</a>
    <div class="nums"><div><b>240<small style="font-size:.5em">g</small></b><span>משקל הטי שלנו</span></div><div><b>20</b><span>פריטים, לא 2,000</span></div><div><b>30</b><span>ימים להחלפה</span></div></div>
  </div>
</div></section>

<section class="sec statement"><div class="w">
  <p data-rv>כותנה סרוקה. תפרים כפולים. <em>בלי לוגו גדול על החזה.</em></p>
</div></section>

<section class="sec" id="look"><div class="w">
  <div class="shead"><div><span class="eyebrow">לוקבוק · חורף 26</span><h2 class="h-l">שלושה לוקים, שמונה פריטים.</h2></div></div>
  <div class="look">
    <a href="product.html?id=chino-sand"><img src="img/look-stool.jpg" alt="לוק עם צ׳ינו וז׳קט" loading="lazy" width="1400" height="1750"><figcaption>צ'ינו חול · ₪269</figcaption></a>
    <a href="product.html?id=base-tee-white"><img src="img/look-tee.jpg" alt="טי לבן" loading="lazy" width="1400" height="1750"><figcaption>טי בסיס לבן · ₪119</figcaption></a>
    <a href="product.html?id=jogger-rose"><img src="img/look-yellow.jpg" alt="לוק צבעוני" loading="lazy" width="1400" height="1750"><figcaption>להשלים עם ג'וגר · ₪229</figcaption></a>
  </div>
</div></section>

<section class="sec tight" style="padding-top:0"><div class="w">{PERKS}</div></section>

<section class="sec" style="padding-bottom:0"><div class="w">
  <div class="news">
    <div><span class="eyebrow">ניוזלטר</span><h2 class="h-l" style="margin-top:12px">10% על ההזמנה הראשונה.</h2>
      <p class="lead" style="margin-top:14px">מייל אחד בחודש: דרופים חדשים, החזרות למלאי ומבצעים לנרשמים בלבד. בלי ספאם.</p></div>
    <div><form data-news class="field" novalidate><input type="email" placeholder="כתובת המייל שלך" aria-label="כתובת מייל" required><button>הרשמה ←</button></form><div class="msg"></div></div>
  </div>
</div></section>
'''

# ---------------- shop ----------------
SHOP = '''
<div class="phead"><div class="w">
  <nav class="crumbs"><a href="index.html">בית</a> / חנות</nav>
  <h1 class="h-l" id="shopTitle">כל המוצרים</h1>
  <p class="lead" id="shopCount" style="margin-top:8px"></p>
</div></div>
<div class="filters"><div class="w">
  <div style="display:flex;gap:8px" id="catChips"></div><span class="sp"></span>
  <select id="sizeSel" aria-label="סינון לפי מידה"></select>
  <select id="sortSel" aria-label="מיון"><option value="feat">מומלצים</option><option value="new">חדש קודם</option><option value="low">מחיר: מהנמוך</option><option value="high">מחיר: מהגבוה</option></select>
</div></div>
<div class="w"><div class="grid" id="shopGrid"></div></div>
'''

# ---------------- product ----------------
PRODUCT = '''
<div class="w"><div class="pdp" id="pdp"></div></div>
<section class="sec"><div class="w">
  <div class="shead"><div><span class="eyebrow">להשלים את הלוק</span><h2 class="h-m">הולך טוב עם</h2></div><a class="link" href="shop.html">לכל המוצרים</a></div>
  <div class="grid" id="relGrid"></div>
</div></section>
'''

# ---------------- checkout ----------------
CHECKOUT = '''
<div class="phead"><div class="w"><nav class="crumbs"><a href="index.html">בית</a> / קופה</nav><h1 class="h-l">קופה</h1></div></div>
<div class="w"><div class="co" id="checkout">
  <form id="coForm" novalidate>
    <fieldset><legend>פרטים</legend>
      <div class="frow"><label class="in">שם מלא<input name="name" required autocomplete="name"><small></small></label>
      <label class="in">טלפון<input name="phone" type="tel" required autocomplete="tel" inputmode="tel" placeholder="050-0000000"><small></small></label></div>
    </fieldset>
    <fieldset><legend>משלוח</legend>
      <label class="radio"><input type="radio" name="ship" value="courier" checked><span>שליח עד הבית<small>2–4 ימי עסקים</small></span><b id="shipPrice"></b></label>
      <label class="radio"><input type="radio" name="ship" value="pickup"><span>איסוף עצמי מהסטודיו בתל אביב<small>מוכן לאיסוף באותו יום</small></span><b>חינם</b></label>
      <div id="addrBox" style="margin-top:16px">
        <div class="frow"><label class="in">עיר<input name="city" required autocomplete="address-level2"><small></small></label>
        <label class="in">רחוב ומספר<input name="street" required autocomplete="street-address"><small></small></label></div>
      </div>
      <label class="in" style="margin-top:4px">הערות להזמנה (צבעים לשלישייה, קומה, קוד לבניין)<textarea name="notes" rows="2"></textarea></label>
    </fieldset>
    <fieldset><legend>תשלום</legend>
      <label class="radio"><input type="radio" name="pay" value="ביט" checked><span>ביט</span></label>
      <label class="radio"><input type="radio" name="pay" value="פייבוקס"><span>פייבוקס</span></label>
      <label class="radio"><input type="radio" name="pay" value="כרטיס אשראי (קישור מאובטח)"><span>כרטיס אשראי<small>נשלח קישור תשלום מאובטח</small></span></label>
      <p class="note" style="margin-top:8px">אחרי השליחה ההזמנה עוברת אלינו בוואטסאפ, ואנחנו שולחים קישור לתשלום. לא נשמרים פרטי אשראי באתר.</p>
    </fieldset>
    <button class="btn full" type="submit">לביצוע ההזמנה · <span id="coTotal"></span></button>
  </form>
  <aside class="osum"><h2 class="h-m" style="font-size:22px;margin-bottom:12px">סיכום הזמנה</h2><div id="coSum"></div></aside>
</div></div>
'''

# ---------------- about ----------------
ABOUT = f'''
<div class="phead"><div class="w"><nav class="crumbs"><a href="index.html">בית</a> / הסיפור</nav>
  <span class="eyebrow">הסיפור של KAV</span><h1 class="h-xl" style="margin-top:14px;max-width:12ch">קו אחד. בלי רעש.</h1></div></div>
<div class="w"><img class="wide-img" src="img/rack-green.jpg" alt="טישירטים של KAV על קולבים" loading="lazy" data-rv></div>
<section class="sec"><div class="w split">
  <div class="txt" data-rv><span class="eyebrow">איך התחלנו</span><h2 class="h-l" style="margin-top:12px">חולצה אחת שלא נהרסה.</h2>
    <p class="lead">KAV ("קו") נולד מחיפוש אחרי טי לבנה שנשארת לבנה, שומרת צורה, ולא מסתובבת אחרי כביסה. כשלא מצאנו, בנינו אחת. אחריה באו הקפוצ'ון, הצ'ינו והג'קט. היום יש לנו 20 פריטים, וכל אחד מהם עבר שלושה סבבי דוגמאות לפני שעלה לאתר.</p></div>
  <figure data-rv><img src="img/flatlay.jpg" alt="בגדים מקופלים על שולחן" loading="lazy"></figure>
</div></section>
<section class="sec statement" id="fabric"><div class="w"><p data-rv>קונים פחות. <em>לובשים יותר.</em> מחזיקים שנים.</p></div></section>
<section class="sec"><div class="w">
  <div class="shead"><div><span class="eyebrow">במה אנחנו מתעקשים</span><h2 class="h-l">שלושה כללים.</h2></div></div>
  <div class="values">
    <div><b>בד לפני הכל</b><p>כותנה סרוקה כבדה (240–400 גרם), צבועה בבגד כדי שהצבע לא ידהה. בדקנו כל בד ב־30 כביסות לפני שבחרנו.</p></div>
    <div><b>גזרה שעובדת</b><p>כתפיים נשמטות מעט, אורך שמתאים גם לתחוב וגם לשחרר. מידות מ־XS עד XXL, אותה גזרה לכולם.</p></div>
    <div><b>מעט פריטים, הרבה שילובים</b><p>כל צבע בקולקציה הולך עם כל צבע אחר. 20 פריטים שנותנים עשרות לוקים.</p></div>
  </div>
</div></section>
<section class="sec" style="padding-top:0"><div class="w">{PERKS}</div></section>
<div class="w" style="text-align:center"><a class="btn" href="shop.html">לחנות</a></div>
'''

# ---------------- help ----------------
FAQ = [
    ('כמה זמן לוקח משלוח?', 'הזמנות שמתקבלות עד 14:00 יוצאות באותו יום. שליח עד הבית מגיע תוך 2–4 ימי עסקים ברוב הארץ, ואילת והערבה עד 6 ימים.'),
    ('איך מחליפים מידה?', 'כותבים לנו בוואטסאפ עם מספר ההזמנה, ואנחנו מתאמים שליח שמביא את המידה החדשה ולוקח את הישנה באותו ביקור. ההחלפה הראשונה עלינו.'),
    ('הבגדים מתכווצים?', 'הכותנה שלנו עוברת כיווץ מוקדם במפעל. בכביסה עד 30° וייבוש על חבל המידה נשארת כמו שקנית.'),
    ('איך משלמים?', 'בסיום ההזמנה היא נשלחת אלינו בוואטסאפ, ואנחנו שולחים קישור תשלום בביט, פייבוקס או אשראי (דף מאובטח). לא שומרים פרטי אשראי באתר.'),
    ('אפשר לראות את הבגדים לפני שקונים?', 'כן. הסטודיו בתל אביב פתוח למדידות ואיסוף עצמי בימים א׳–ה׳, 10:00–19:00. כדאי לתאם בוואטסאפ לפני.'),
    ('יש לכם כרטיס מתנה?', 'כן, בכל סכום מ־₪100. כותבים לנו בוואטסאפ ונשלח קוד שאפשר להפעיל בקופה.'),
]
HELP = f'''
<div class="phead"><div class="w"><nav class="crumbs"><a href="index.html">בית</a> / עזרה</nav><h1 class="h-l">עזרה ושירות</h1>
  <p class="lead" style="margin-top:10px">עונים בוואטסאפ תוך שעה, א׳–ה׳ 10:00–19:00.</p></div></div>
<div class="w">
  <div class="tabs"><a class="chip" href="#shipping">משלוחים</a><a class="chip" href="#returns">החלפות והחזרות</a><a class="chip" href="#sizes">מידות</a><a class="chip" href="#faq">שאלות נפוצות</a><a class="chip" href="#contact">צור קשר</a></div>
  <div class="prose">
    <h2 id="shipping">משלוחים</h2>
    <ul><li>שליח עד הבית: ₪29, חינם בהזמנה מעל ₪300.</li><li>זמן אספקה: 2–4 ימי עסקים (אילת והערבה עד 6).</li><li>איסוף עצמי מהסטודיו בתל אביב: חינם, מוכן באותו יום.</li></ul>
    <h2 id="returns">החלפות והחזרות</h2>
    <p>אפשר להחליף או להחזיר כל פריט תוך 30 יום מהקבלה, כל עוד לא נלבש, לא כובס, והתוויות עליו. ההחלפה הראשונה בחינם. בהחזרה כספית מזכים את אמצעי התשלום המקורי תוך 7 ימי עסקים, בהתאם לחוק הגנת הצרכן.</p>
    <h2 id="sizes">מדריך מידות</h2>
    {SIZE_TABLE}
    <h2 id="faq">שאלות נפוצות</h2>
  </div>
  <div class="acc prose" style="margin-top:0">{''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in FAQ)}</div>
  <div class="prose">
    <h2 id="contact">צור קשר</h2>
    <form id="contactForm" style="margin-top:16px">
      <div class="frow"><label class="in">שם<input name="name" required></label><label class="in">מספר הזמנה (אם יש)<input name="order"></label></div>
      <div class="frow one"><label class="in">במה אפשר לעזור?<textarea name="msg" rows="4" required></textarea></label></div>
      <button class="btn">שליחה בוואטסאפ</button><div class="msg"></div>
    </form>
    <h2 id="terms">תקנון ופרטיות</h2>
    <p>הרכישה באתר כפופה לחוק הגנת הצרכן. אנחנו שומרים רק את הפרטים שנדרשים למשלוח ההזמנה, לא מוכרים אותם ולא שומרים פרטי אשראי. הסל והעדפות נשמרים בדפדפן שלך בלבד.</p>
    <h2 id="a11y">הצהרת נגישות</h2>
    <p>האתר נבנה לפי הנחיות WCAG 2.1 ברמה AA: ניווט מלא במקלדת, ניגודיות צבעים, תמיכה בקוראי מסך וכיבוד הגדרת "הפחתת תנועה". נתקלת בבעיה? נשמח לשמוע בוואטסאפ.</p>
  </div>
</div>
'''

NOTFOUND = '''<div class="phead"><div class="w" style="text-align:center;padding:80px 0">
<span class="eyebrow">404</span><h1 class="h-xl" style="margin:16px auto">הדף הזה יצא מהקו.</h1>
<p class="lead" style="margin:0 auto 28px">אבל כל השאר עדיין כאן.</p><a class="btn" href="shop.html">לחנות</a></div></div>'''

if __name__ == '__main__':
    page('index.html', 'KAV — בגדי בסיס מתל אביב', 'בגדי בסיס איכותיים מתל אביב: טישירטים כבדים, קפוצ׳ונים, ג׳ינס וג׳קטים. משלוח חינם מעל ₪300 והחלפה חינם 30 יום.', HOME)
    page('shop.html', 'כל המוצרים · KAV', 'כל בגדי KAV: חולצות, עליוניות, ג׳קטים, מכנסיים ואקססוריז.', SHOP)
    page('product.html', 'מוצר · KAV', 'בגדי בסיס מתל אביב.', PRODUCT)
    page('checkout.html', 'קופה · KAV', 'השלמת הזמנה.', CHECKOUT)
    page('about.html', 'הסיפור · KAV', 'הסיפור של KAV: בגדי בסיס שמחזיקים שנים.', ABOUT)
    page('help.html', 'עזרה ושירות · KAV', 'משלוחים, החלפות, מידות ושאלות נפוצות.', HELP)
    page('404.html', 'לא נמצא · KAV', 'הדף לא נמצא.', NOTFOUND)
    print('built')
