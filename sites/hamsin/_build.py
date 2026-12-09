#!/usr/bin/env python3
"""Builds the HAMSIN storefront (shared header/footer). Run: python3 sites/hamsin/_build.py"""
from pathlib import Path

OUT = Path(__file__).parent
V = '1'
WA = '972502174441'
PHONE = '050-2174441'

ICON = {
    'search': '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    'bag': '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    'menu': '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    'x': '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    'truck': '<svg viewBox="0 0 32 32"><path d="M3 8h16v14H3zM19 13h6l4 5v4h-10z"/><circle cx="9" cy="24" r="2.5"/><circle cx="24" cy="24" r="2.5"/></svg>',
    'swap': '<svg viewBox="0 0 32 32"><path d="M6 11h19l-5-5M26 21H7l5 5"/></svg>',
    'ruler': '<svg viewBox="0 0 32 32"><path d="M4 22 22 4l6 6-18 18z"/><path d="m9 17 2 2m2-6 3 3m1-7 2 2"/></svg>',
    'chat': '<svg viewBox="0 0 32 32"><path d="M5 7h22v15H13l-6 5v-5H5z"/></svg>',
    'wa': '<svg viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.3.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>',
}

NAV = [('shop.html', 'כל המוצרים'), ('shop.html?c=sweats', 'סווטשירטים'), ('shop.html?c=outer', 'מעילים'),
       ('shop.html?c=shirts', 'מכופתרות'), ('index.html#stylist-sec', 'סטייליסט חכם')]

SIZE_TABLE = '''<div class="szt"><h3>חולצות, סווטשירטים ומעילים</h3>
<div class="tbl"><table><thead><tr><th>מידה</th><th>חזה (ס״מ)</th><th>אורך (ס״מ)</th><th>כתפיים (ס״מ)</th><th>מתאים לגובה</th></tr></thead><tbody>
<tr><td>XS</td><td>98</td><td>67</td><td>44</td><td>155–165</td></tr><tr><td>S</td><td>104</td><td>70</td><td>46</td><td>162–172</td></tr>
<tr><td>M</td><td>110</td><td>72</td><td>48</td><td>168–178</td></tr><tr><td>L</td><td>116</td><td>74</td><td>50</td><td>174–184</td></tr>
<tr><td>XL</td><td>122</td><td>76</td><td>52</td><td>178–190</td></tr><tr><td>XXL</td><td>128</td><td>78</td><td>54</td><td>182–195</td></tr></tbody></table></div>
<h3>מכנסיים</h3>
<div class="tbl"><table><thead><tr><th>מידה</th><th>מותן (ס״מ)</th><th>ירך (ס״מ)</th><th>אורך פנימי (ס״מ)</th><th>מקביל ל־</th></tr></thead><tbody>
<tr><td>28</td><td>72–75</td><td>96</td><td>78</td><td>XS–S</td></tr><tr><td>30</td><td>76–80</td><td>100</td><td>79</td><td>S–M</td></tr>
<tr><td>32</td><td>81–85</td><td>104</td><td>80</td><td>M–L</td></tr><tr><td>34</td><td>86–90</td><td>108</td><td>81</td><td>L–XL</td></tr>
<tr><td>36</td><td>91–96</td><td>112</td><td>82</td><td>XL–XXL</td></tr></tbody></table></div>
<p class="szn"><b>איך מודדים:</b> חזה — סביב החלק הרחב, מתחת לבתי השחי. מותן — בגובה הטבור. אורך — מהכתף ועד המכפלת, על בגד שאוהבים.
הגזרות שלנו רחבות: בין שתי מידות? הקטנה למראה נקי, הגדולה למראה רפוי. בטלפון? העוזר החכם בדף המוצר בוחר בשבילכם.</p></div>'''


def page(fname, title, desc, body, extra_js=''):
    nav = ''.join(f'<a href="{h}">{t}</a>' for h, t in NAV)
    mnav = ''.join(f'<a href="{h}">{t}</a>' for h, t in NAV + [('about.html', 'הסיפור'), ('help.html', 'עזרה ומידות')])
    ann = ' '.join(f'<span>{t}</span>' for t in ['משלוח חינם מעל ₪350', 'החלפה ראשונה עלינו', 'הזמנות ושאלות בוואטסאפ', '10% הנחה בהרשמה לניוזלטר', 'סטייליסט חכם באתר'] * 4)
    html = f'''<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#ebe4d8">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:image" content="img/coat-1.jpg"><meta property="og:type" content="website">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%231f1c17'/%3E%3Ccircle cx='32' cy='30' r='11' fill='%23e0a03a'/%3E%3Cpath d='M12 46c7-4 13-4 20 0s13 4 20 0' stroke='%23ebe4d8' stroke-width='4' fill='none'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Rubik:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/hamsin.css?v={V}">
</head>
<body>
<a class="skip" href="#main">דילוג לתוכן</a>
<div class="ann" aria-label="הודעות"><div class="track">{ann}</div></div>
<header class="hdr"><div class="w">
  <nav class="nav" aria-label="ראשי">{nav}</nav>
  <button class="ic burger" id="burger" aria-label="תפריט">{ICON['menu']}</button>
  <a class="logo" href="index.html" aria-label="HAMSIN — דף הבית">HAMSIN</a>
  <div class="tools">
    <button class="ic" data-open="search" aria-label="חיפוש">{ICON['search']}</button>
    <button class="ic" data-open="drawer" aria-label="סל קניות">{ICON['bag']}<span class="count" id="cartCount">0</span></button>
  </div>
</div></header>

<div class="menu" id="menu" aria-label="תפריט נייד">
  <div class="top"><span class="logo" style="justify-self:start">HAMSIN</span><button class="ic" data-menu-close aria-label="סגירה">{ICON['x']}</button></div>
  <nav>{mnav}</nav>
  <div class="foot"><a class="btn full" href="https://wa.me/{WA}">{ICON['wa']} דברו איתנו בוואטסאפ</a></div>
</div>

<main id="main">
{body}
</main>

<footer class="ftr"><div class="w">
  <div class="top">
    <div class="brand"><a class="logo" href="index.html">HAMSIN</a>
      <p style="max-width:36ch">בגדים לחום הישראלי. גזרות רחבות, בדים שנושמים וצבעים של מדבר — לגברים ולנשים.</p>
      <p style="margin-top:14px"><a class="ltr" href="tel:0502174441">{PHONE}</a> · <a href="https://wa.me/{WA}">וואטסאפ</a></p></div>
    <div><h4>חנות</h4><ul><li><a href="shop.html?c=tees">טישירטים</a></li><li><a href="shop.html?c=shirts">מכופתרות</a></li><li><a href="shop.html?c=sweats">סווטשירטים וסטים</a></li><li><a href="shop.html?c=outer">מעילים וג'קטים</a></li><li><a href="shop.html?c=pants">מכנסיים</a></li><li><a href="shop.html?c=acc">אקססוריז</a></li></ul></div>
    <div><h4>עזרה</h4><ul><li><a href="help.html#shipping">משלוחים</a></li><li><a href="help.html#returns">החלפות והחזרות</a></li><li><a href="help.html#sizes">טבלת מידות</a></li><li><a href="help.html#faq">שאלות נפוצות</a></li><li><a href="help.html#contact">צור קשר</a></li></ul></div>
    <div><h4>HAMSIN</h4><ul><li><a href="about.html">הסיפור</a></li><li><a href="index.html#stylist-sec">סטייליסט חכם</a></li><li><a href="help.html#terms">תקנון ופרטיות</a></li><li><a href="help.html#a11y">הצהרת נגישות</a></li></ul></div>
  </div>
  <div class="bot"><span>© 2026 HAMSIN · בבעלות אורי אליהו</span>
    <div class="pay" aria-label="אמצעי תשלום"><span>ביט</span><span>פייבוקס</span><span>אשראי</span></div></div>
  <div class="big-mark" aria-hidden="true">HAMSIN</div>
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
  <div class="sugg" id="searchSugg"><button class="chip">קפוצ'ון</button><button class="chip">מעיל</button><button class="chip">טי</button><button class="chip">פשתן</button><button class="chip">חול</button></div>
  <div class="res" id="searchRes"></div>
</div></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<div class="modal" id="sizeModal" role="dialog" aria-label="טבלת מידות"><div class="box">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px"><h2 class="h-m">טבלת מידות</h2><button class="ic" data-close aria-label="סגירה">{ICON['x']}</button></div>
  {SIZE_TABLE}
</div></div>
<div class="mbuy" id="mbuy"></div>
<a class="fwa" href="https://wa.me/{WA}" aria-label="וואטסאפ" target="_blank" rel="noopener">{ICON['wa']}</a>
<script src="assets/products.js?v={V}"></script>
<script src="assets/hamsin.js?v={V}"></script>
{extra_js}
</body>
</html>
'''
    (OUT / fname).write_text(html, encoding='utf-8')


PERKS = f'''<ul class="perks">
  <li>{ICON['truck']}<div><b>משלוח חינם מעל ₪350</b><span>שליח עד הבית תוך 2–5 ימי עסקים</span></div></li>
  <li>{ICON['swap']}<div><b>החלפה ראשונה עלינו</b><span>לא עלה טוב? מחליפים תוך 14 יום</span></div></li>
  <li>{ICON['ruler']}<div><b>עוזר מידות חכם</b><span>גובה ומשקל — וקיבלתם מידה</span></div></li>
  <li>{ICON['chat']}<div><b>שירות בוואטסאפ</b><span>אדם אמיתי עונה, לא בוט</span></div></li>
</ul>'''

HOME = f'''
<section class="hero2"><div class="w">
  <div class="hx">
    <span class="eyebrow">קולקציה 01 · חורף 26</span>
    <h1 class="h-xl">בגדים <mark>לחום</mark> הישראלי.</h1>
    <p class="lead">גזרות רחבות, בדים שנושמים וצבעים של מדבר. HAMSIN נבנה לישראל של עכשיו — חם בצהריים, קריר בערב, ותמיד בתנועה.</p>
    <div class="acts"><a class="btn" href="shop.html">לקולקציה</a><a class="btn line" href="#stylist-sec">✦ סטייליסט חכם</a></div>
    <div class="hx-stats"><div><b>25</b><span>פריטים בקולקציה</span></div><div><b>XS–XXL</b><span>לגברים ולנשים</span></div><div><b>₪350</b><span>ומעלה — משלוח חינם</span></div></div>
  </div>
  <div class="hv">
    <a class="hv1" href="product.html?id=coat-hamsin"><img src="img/coat-1.jpg" alt="דוגמן במעיל Hamsin בצבע חול" width="933" height="1400" fetchpriority="high"></a>
    <a class="hv2" href="product.html?id=hoodie-dune"><img src="img/hoodie-dune-1.jpg" alt="קפוצ׳ון Dune בצבע חול" width="933" height="1400"></a>
    <a class="hv-tag" href="product.html?id=coat-hamsin"><span>מעיל Hamsin</span><b>₪690</b><i>←</i></a>
  </div>
</div></section>

<div class="words" aria-hidden="true"><div class="track"><span>DUNE</span><span>SALT</span><span>WADI</span><span>OASIS</span><span>CLOUD</span><span>NIGHT</span><span>DUNE</span><span>SALT</span><span>WADI</span><span>OASIS</span><span>CLOUD</span><span>NIGHT</span></div></div>

<section class="sec tight"><div class="w">
  <div class="shead"><div><span class="eyebrow">לפי קטגוריה</span><h2 class="h-m">מה מחפשים היום?</h2></div><a class="link" href="shop.html">לכל המוצרים</a></div>
  <div class="cats" id="catGrid"></div>
</div></section>

<section class="sec" style="padding-top:0"><div class="w">
  <div class="shead"><div><span class="eyebrow">הכי נמכרים</span><h2 class="h-l">מה כולם לובשים.</h2></div><a class="link" href="shop.html">לכל ה־25 פריטים</a></div>
  <div class="grid" id="homeGrid"></div>
</div></section>

<section class="sec stylist" id="stylist-sec"><div class="w">
  <div class="sty-intro" data-rv>
    <span class="badge-ai"><i></i>סטייליסט חכם · חדש</span>
    <h2 class="h-l">לא יודעים מה ללבוש? תגידו לאן הולכים.</h2>
    <p class="lead">כותבים במילים שלכם או בוחרים: אירוע, סטייל, מזג אוויר ותקציב. הסטייליסט מרכיב לוק שלם מהקולקציה, במידה שלכם ובמלאי — ומכניס לסל בלחיצה.</p>
  </div>
  <div id="stylist" data-rv></div>
</div></section>

<section class="sec"><div class="w split">
  <figure data-rv><img src="img/life-rooftop.jpg" alt="לוק עירוני על גג" loading="lazy" width="933" height="1400"></figure>
  <div class="txt" data-rv>
    <span class="eyebrow">למה HAMSIN</span>
    <h2 class="h-l" style="margin-top:12px">נולד מחמסין, לא מקטלוג אירופאי.</h2>
    <p class="lead">רוב הבגדים בארץ מתוכננים לחורף של מישהו אחר. אנחנו מתחילים מהמזג האוויר שלנו: בדים שנושמים ביום ומחממים בערב, גזרות שלא נדבקות לגוף, וצבעים של חול, אבן וזית שהולכים אחד עם השני.</p>
    <a class="btn line" href="about.html">הסיפור המלא</a>
    <div class="nums"><div><b>6</b><span>צבעי בסיס, הכל משתלב</span></div><div><b>14</b><span>ימים להחלפה</span></div><div><b>1</b><span>וואטסאפ, אדם אמיתי</span></div></div>
  </div>
</div></section>

<section class="sec statement"><div class="w">
  <p data-rv>חם בצהריים. קריר בערב. <em>לבוש נכון בשניהם.</em></p>
</div></section>

<section class="sec" id="look"><div class="w">
  <div class="shead"><div><span class="eyebrow">לוקבוק · קולקציה 01</span><h2 class="h-l">שלושה לוקים לשבוע.</h2></div></div>
  <div class="look">
    <a href="product.html?id=sweater-salt"><img src="img/sweater-salt-3.jpg" alt="סוודר Salt בצבע שמנת" loading="lazy" width="933" height="1400"><figcaption>סוודר Salt · ₪329</figcaption></a>
    <a href="product.html?id=leather-jacket"><img src="img/leather-1.jpg" alt="ג׳קט עור Night" loading="lazy" width="933" height="1400"><figcaption>ג'קט עור Night · ₪890</figcaption></a>
    <a href="product.html?id=set-ash"><img src="img/set-ash-1.jpg" alt="סט Ash אפור" loading="lazy" width="933" height="1400"><figcaption>סט Ash · ₪449</figcaption></a>
  </div>
</div></section>

<section class="sec tight" style="padding-top:0"><div class="w">{PERKS}</div></section>

<section class="sec" style="padding-bottom:0"><div class="w">
  <div class="news">
    <div><span class="eyebrow">ניוזלטר</span><h2 class="h-l" style="margin-top:12px">10% על ההזמנה הראשונה.</h2>
      <p class="lead" style="margin-top:14px">מייל אחד בחודש: דרופים חדשים, החזרות למלאי ומבצעים לנרשמים בלבד.</p></div>
    <div><form data-news class="field" novalidate><input type="email" placeholder="כתובת המייל שלך" aria-label="כתובת מייל" required><button>הרשמה ←</button></form><div class="msg"></div></div>
  </div>
</div></section>
'''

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

PRODUCT = '''
<div class="w"><div class="pdp" id="pdp"></div></div>
<section class="sec"><div class="w">
  <div class="shead"><div><span class="eyebrow">להשלים את הלוק</span><h2 class="h-m">הולך טוב עם</h2></div><a class="link" href="shop.html">לכל המוצרים</a></div>
  <div class="grid" id="relGrid"></div>
</div></section>
'''

CHECKOUT = '''
<div class="phead"><div class="w"><nav class="crumbs"><a href="index.html">בית</a> / קופה</nav><h1 class="h-l">קופה</h1></div></div>
<div class="w"><div class="co" id="checkout">
  <form id="coForm" novalidate>
    <fieldset><legend>פרטים</legend>
      <div class="frow"><label class="in">שם מלא<input name="name" required autocomplete="name"><small></small></label>
      <label class="in">טלפון<input name="phone" type="tel" required autocomplete="tel" inputmode="tel" placeholder="050-0000000"><small></small></label></div>
    </fieldset>
    <fieldset><legend>משלוח</legend>
      <label class="radio"><input type="radio" name="ship" value="courier" checked><span>שליח עד הבית<small>2–5 ימי עסקים</small></span><b id="shipPrice"></b></label>
      <label class="radio"><input type="radio" name="ship" value="pickup"><span>איסוף עצמי<small>בתיאום בוואטסאפ</small></span><b>חינם</b></label>
      <div id="addrBox" style="margin-top:16px">
        <div class="frow"><label class="in">עיר<input name="city" required autocomplete="address-level2"><small></small></label>
        <label class="in">רחוב ומספר<input name="street" required autocomplete="street-address"><small></small></label></div>
      </div>
      <label class="in" style="margin-top:4px">הערות להזמנה (קומה, קוד לבניין, מתנה)<textarea name="notes" rows="2"></textarea></label>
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

ABOUT = f'''
<div class="phead"><div class="w"><nav class="crumbs"><a href="index.html">בית</a> / הסיפור</nav>
  <span class="eyebrow">הסיפור של HAMSIN</span><h1 class="h-xl" style="margin-top:14px;max-width:13ch">רוח חמה. בגדים קלים.</h1></div></div>
<div class="w"><img class="wide-img" src="img/life-rack.jpg" alt="קולב עם בגדי HAMSIN בגווני חול" loading="lazy" data-rv></div>
<section class="sec"><div class="w split">
  <div class="txt" data-rv><span class="eyebrow">איך זה התחיל</span><h2 class="h-l" style="margin-top:12px">מותג ישראלי, מאפס.</h2>
    <p class="lead">חמסין הוא רוח מדברית חמה שמגיעה בלי להודיע ומשנה את כל היום. HAMSIN, המותג של אורי אליהו, נבנה בדיוק לזה: בגדים שמתאימים לישראל שמתחלפת בין חום לקריר כמה פעמים ביום. התחלנו מקולקציה אחת, קטנה ומדויקת — 25 פריטים, שישה צבעי בסיס, הכל משתלב עם הכל.</p></div>
  <figure data-rv><img src="img/life-folded.jpg" alt="טישירטים מקופלים בגוונים חמים" loading="lazy"></figure>
</div></section>
<section class="sec statement" id="fabric"><div class="w"><p data-rv>פחות פריטים. <em>יותר שילובים.</em> בלי לוגו ענק.</p></div></section>
<section class="sec"><div class="w">
  <div class="shead"><div><span class="eyebrow">במה אנחנו מתעקשים</span><h2 class="h-l">שלושה כללים.</h2></div></div>
  <div class="values">
    <div><b>מזג אוויר מקומי</b><p>בדים נושמים לקיץ, שכבות קלות למעבר, ומעילים שלא מחממים מדי בחורף הישראלי.</p></div>
    <div><b>גזרה רחבה ונוחה</b><p>כתפיים נשמטות, אורכים שעובדים גם בחוץ וגם בפנים. מ־XS עד XXL, לגברים ולנשים.</p></div>
    <div><b>שירות של אדם</b><p>כל שאלה, מידה או החלפה — בוואטסאפ, מול אדם אמיתי. בלי טפסים ובלי מוקד.</p></div>
  </div>
</div></section>
<section class="sec" style="padding-top:0"><div class="w">{PERKS}</div></section>
<div class="w" style="text-align:center"><a class="btn" href="shop.html">לחנות</a></div>
'''

FAQ = [
    ('כמה זמן לוקח משלוח?', 'הזמנות יוצאות תוך יום עסקים. שליח עד הבית מגיע תוך 2–5 ימי עסקים ברוב הארץ.'),
    ('איך יודעים איזו מידה להזמין?', 'בכל דף מוצר יש עוזר מידות חכם: מכניסים גובה, משקל ואיך אוהבים שזה יושב, ומקבלים מידה מומלצת. יש גם טבלת מידות מלאה למעלה.'),
    ('איך מחליפים מידה?', 'כותבים לנו בוואטסאפ עם מספר ההזמנה תוך 14 יום, ומתאמים החלפה. ההחלפה הראשונה עלינו.'),
    ('איך משלמים?', 'בסיום ההזמנה היא נשלחת אלינו בוואטסאפ, ואנחנו שולחים קישור תשלום בביט, פייבוקס או אשראי (דף מאובטח). לא שומרים פרטי אשראי באתר.'),
    ('אפשר לבטל הזמנה?', 'כן, בהתאם לחוק הגנת הצרכן: ביטול תוך 14 יום מקבלת המוצר, כשהפריט לא נלבש והתוויות עליו. ההחזר לאמצעי התשלום המקורי.'),
    ('מה זה הסטייליסט החכם?', 'כלי בדף הבית שמרכיב לכם לוק שלם מהקולקציה לפי אירוע, סטייל, מזג אוויר ותקציב — במידה שלכם ובמה שיש במלאי.'),
]
HELP = f'''
<div class="phead"><div class="w"><nav class="crumbs"><a href="index.html">בית</a> / עזרה</nav><h1 class="h-l">עזרה ומידות</h1>
  <p class="lead" style="margin-top:10px">עונים בוואטסאפ ב־<a class="ltr" href="https://wa.me/{WA}">{PHONE}</a>, א׳–ה׳ 10:00–19:00.</p></div></div>
<div class="w">
  <div class="tabs"><a class="chip" href="#shipping">משלוחים</a><a class="chip" href="#returns">החלפות והחזרות</a><a class="chip" href="#sizes">טבלת מידות</a><a class="chip" href="#faq">שאלות נפוצות</a><a class="chip" href="#contact">צור קשר</a></div>
  <div class="prose">
    <h2 id="shipping">משלוחים</h2>
    <ul><li>שליח עד הבית: ₪29, חינם בהזמנה מעל ₪350.</li><li>זמן אספקה: 2–5 ימי עסקים.</li><li>איסוף עצמי: חינם, בתיאום בוואטסאפ.</li></ul>
    <h2 id="returns">החלפות והחזרות</h2>
    <p>אפשר להחליף או להחזיר כל פריט תוך 14 יום מהקבלה, כל עוד לא נלבש, לא כובס, והתוויות עליו. ההחלפה הראשונה בחינם. בהחזרה כספית מזכים את אמצעי התשלום המקורי, בהתאם לחוק הגנת הצרכן.</p>
    <h2 id="sizes">טבלת מידות</h2>
  </div>
  <div class="szwrap">{SIZE_TABLE}</div>
  <div class="prose"><h2 id="faq">שאלות נפוצות</h2></div>
  <div class="acc prose" style="margin-top:0">{''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in FAQ)}</div>
  <div class="prose">
    <h2 id="contact">צור קשר</h2>
    <form id="contactForm" style="margin-top:16px">
      <div class="frow"><label class="in">שם<input name="name" required></label><label class="in">מספר הזמנה (אם יש)<input name="order"></label></div>
      <div class="frow one"><label class="in">במה אפשר לעזור?<textarea name="msg" rows="4" required></textarea></label></div>
      <button class="btn">שליחה בוואטסאפ</button><div class="msg"></div>
    </form>
    <h2 id="terms">תקנון ופרטיות</h2>
    <p>האתר מופעל על ידי HAMSIN, בבעלות אורי אליהו (טלפון {PHONE}). הרכישה באתר כפופה לחוק הגנת הצרכן. אנחנו שומרים רק את הפרטים שנדרשים למשלוח ההזמנה, לא מוכרים אותם ולא שומרים פרטי אשראי. הסל והעדפות המידה נשמרים בדפדפן שלך בלבד.</p>
    <h2 id="a11y">הצהרת נגישות</h2>
    <p>האתר נבנה לפי הנחיות WCAG 2.1 ברמה AA: ניווט מלא במקלדת, ניגודיות צבעים, תמיכה בקוראי מסך וכיבוד הגדרת "הפחתת תנועה". נתקלת בבעיה? נשמח לשמוע בוואטסאפ.</p>
  </div>
</div>
'''

NOTFOUND = '''<div class="phead"><div class="w" style="text-align:center;padding:80px 0">
<span class="eyebrow">404</span><h1 class="h-xl" style="margin:16px auto">החמסין העיף את הדף הזה.</h1>
<p class="lead" style="margin:0 auto 28px">אבל כל השאר עדיין כאן.</p><a class="btn" href="shop.html">לחנות</a></div></div>'''

if __name__ == '__main__':
    page('index.html', 'HAMSIN — בגדים לחום הישראלי', 'HAMSIN: מותג בגדים ישראלי לגברים ולנשים. קפוצ׳ונים, מעילים, מכופתרות וטישירטים בגווני מדבר. סטייליסט חכם ועוזר מידות באתר.', HOME)
    page('shop.html', 'כל המוצרים · HAMSIN', 'כל בגדי HAMSIN: טישירטים, מכופתרות, סווטשירטים, מעילים, מכנסיים ואקססוריז.', SHOP)
    page('product.html', 'מוצר · HAMSIN', 'בגדים לחום הישראלי.', PRODUCT)
    page('checkout.html', 'קופה · HAMSIN', 'השלמת הזמנה.', CHECKOUT)
    page('about.html', 'הסיפור · HAMSIN', 'הסיפור של HAMSIN: מותג ישראלי לחום הישראלי.', ABOUT)
    page('help.html', 'עזרה ומידות · HAMSIN', 'משלוחים, החלפות, טבלת מידות ושאלות נפוצות.', HELP)
    page('404.html', 'לא נמצא · HAMSIN', 'הדף לא נמצא.', NOTFOUND)
    print('built')
