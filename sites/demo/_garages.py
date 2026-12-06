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
  dict(slug="asyag", name="מרכז שירות אסייג", sub="מוסך מורשה · ירושלים", city="ירושלים", addr="התעשייה 5, תלפיות, ירושלים",
       phones=["072-3253767"], hours=None,
       acc="#7a1f2b", acc2="#e8c27a", h1="מוסך מורשה בירושלים.<br>כבר <mark>40 שנה.</mark>",
       lead="מרכז שירות ותיק בתלפיות: ייעוץ נכון ברגע הנכון, פתרון מהיר במקום, וצוות שמדבר איתכם בגובה העיניים.",
       badge=("40+", "שנות ניסיון"), rating="4.6", reviews="43",
       services=[("מכונאות רכב", "טיפולים ותיקונים לכל סוגי הרכב."), ("חשמל ומיזוג אוויר", "איתור תקלות חשמל ותיקון מזגנים."),
                 ("דיאגנוסטיקה", "מכשור חדשני לאבחון מהיר של תקלות."), ("מחסן חלפים", "חלפים במקום, בלי לחכות."),
                 ("פחחות וצבע", "תיקוני פח וצבע."), ("מוסך מורשה", "מורשה למותגי רכב מובילים.")],
       story="שהביקור במוסך יהפוך ממטלה לחוויה. מתאמים טיפול, ומקבלים מוסך שדואג גם לכם וגם לרכב."),
  dict(slug="sun-motors", name="סאן מוטורס", sub="מוסך מורשה · הרצליה", city="הרצליה", addr="גלגלי הפלדה 23, הרצליה",
       phones=["09-9515811", "09-9549748"], hours=[("א׳–ה׳", "07:30–16:30"), ("ו׳", "07:30–12:30"), ("ש׳", "סגור")],
       acc="#0c3c78", acc2="#ffb703", h1="גם מוסך יכול<br>להיות <mark>נעים.</mark>",
       lead="מתי רוזנוולד, סא״ל במילואים ואיש הייטק לשעבר, הקים את המוסך לפני יותר מ־20 שנה. מאז הכלל אחד: שירות ואמינות מעל הכול.",
       badge=("20+", "שנים בהרצליה"), rating=None, reviews=None,
       services=[("מכונאות רכב", "טיפולים שוטפים ותיקונים."), ("חשמל ודיאגנוסטיקה", "אבחון ממוחשב ותיקון תקלות חשמל."),
                 ("פחחות וצבע", "תיקוני פח וצבע."), ("איסוף רכב", "מזמינים טיפול, ואנחנו מתאמים איסוף."),
                 ("שירות אישי", "תוכנית ״קסם השירות״ לכל לקוח."), ("חוות דעת אמיתיות", "נאספות על ידי מידרג, בלי שליטה שלנו.")],
       story="לא נכתוב שאנחנו הכי טובים — כולם כותבים את זה. תקראו מה הלקוחות אומרים, ותשפטו בעצמכם."),
  dict(slug="gil-ram", name="מרכז שירות גיל רם", sub="מורשה מאזדה ופורד · כרמיאל", city="כרמיאל", addr="בזלת 11, כרמיאל",
       phones=["1-700-500-320"], hours=[("א׳–ה׳", "07:30–16:00"), ("ו׳", "07:30–12:00"), ("ש׳", "סגור")],
       acc="#1d3557", acc2="#e63946", h1="מורשה מאזדה ופורד.<br><mark>4,000 מ״ר</mark> בכרמיאל.",
       lead="מרכז שירות לפי תקן ISO 9002, עם חלפים מקוריים בלבד, אחריות מלאה על החלקים ועל העבודה, ומכון בדיקה לפני קנייה לכל סוגי הרכב.",
       badge=("ISO", "9002"), rating=None, reviews=None,
       services=[("מורשה מאזדה ופורד", "טיפולים לפי הוראות היצרן."), ("בדיקה לפני קנייה", "מכון בדיקה לכל סוגי הרכבים."),
                 ("אבחון WDS", "איתור תקלות במכשור המתקדם בתחום."), ("שירות אקספרס", "כשצריך את הרכב מהר."),
                 ("הסדר עם ביטוחים", "איילון והכשרת הישוב."), ("פריסת תשלומים", "בכרטיס אשראי.")],
       story="חניה גדולה, חדר המתנה ממוזג, וצוות מקצועי שמקפיד על כל עבודה ועבודה."),
  dict(slug="girim-2000", name="מוסך 2000", sub="מכון גירים · ראשון לציון", city="ראשון לציון", addr="אצ״ל 49, ראשון לציון",
       phones=["03-6500232"], hours=[("א׳–ה׳", "07:00–17:00"), ("ו׳–ש׳", "סגור")],
       acc="#222222", acc2="#ff5a1f", h1="הגיר מחליק?<br><mark>זה בדיוק התחום שלנו.</mark>",
       lead="מכון גירים ומוסך בראשון לציון: שיפוץ, החלפה ותיקון של גירים אוטומטיים, רציפים, רובוטיים וידניים, לכל סוגי הרכב.",
       badge=("DSG", "CVT · DCT"), rating=None, reviews=None,
       services=[("גיר אוטומטי", "שיפוץ ותיקון, כולל טיפטרוניק ומולטיטרוניק."), ("גיר רציף CVT", "שיפוץ ובדיקה ממוחשבת."),
                 ("גיר רובוטי DSG / DCT", "איתור תקלות ושיפוץ."), ("גיר ידני", "שיפוץ ותיקון."),
                 ("טיפול 10,000", "טיפול יסודי עם חלקים מקוריים."), ("מוסך חדש", "ציוד אבחון מתקדם ואזור המתנה ממוזג.")],
       story="מתמחים בגירים של יונדאי, מאזדה, רנו, סקודה, מיצובישי ועוד. מאבחנים לפני שמחליפים."),
  dict(slug="hamania", name="המניע – יוסי גז", sub="מיזוג וחשמל לרכב · באר שבע", city="באר שבע", addr="דרך חברון 1, באר שבע",
       phones=["08-6230245"], hours=[("א׳–ה׳", "07:30–17:30"), ("ו׳", "07:30–14:30"), ("ש׳", "סגור")],
       acc="#006d77", acc2="#ffd166", h1="המזגן לא מקרר?<br><mark>מגיעים למניע.</mark>",
       lead="מוסך בבאר שבע שמתמחה במיזוג אוויר וחשמל לרכב, מיגון, מערכות שמע ואיתור לוויני. תקלות מאתרים עם סורק.",
       badge=("❄", "מיזוג אוויר"), rating=None, reviews=None,
       services=[("מיזוג אוויר לרכב", "מילוי גז, איתור דליפות ותיקון."), ("חשמל רכב", "איתור ותיקון תקלות חשמל."),
                 ("איתור תקלות בסורק", "אבחון ממוחשב מדויק."), ("מיגון לרכב", "מערכות מיגון ואזעקה."),
                 ("מערכות שמע", "התקנת מערכות שמע ברכב."), ("איתור לוויני", "התקנת מערכות איתור.")],
       story="המומחים של באר שבע למזגן ולחשמל ברכב. מגיעים, בודקים בסורק, ומקבלים תשובה ברורה."),
  dict(slug="auto-fix", name="מוסך אוטו פיקס", sub="מוסך מורשה · אשקלון", city="אשקלון", addr="הפנינים 19, אשקלון",
       phones=["072-3251462"], hours=[("א׳–ה׳", "08:00–17:00"), ("ו׳", "08:00–13:00"), ("ש׳", "סגור")],
       acc="#3a0ca3", acc2="#f72585", h1="טיפול 10,000?<br>המזגן שוב <mark>התקלקל?</mark>",
       lead="מוסך מורשה באשקלון, באישור מכון התקנים. מכונאות לבנזין ולדיזל, דיאגנוסטיקה ומיזוג אוויר, לרכב פרטי ומסחרי.",
       badge=("✓", "באישור מכון התקנים"), rating=None, reviews=None,
       services=[("מכונאות כללית", "לרכבי בנזין ודיזל."), ("דיאגנוסטיקה", "אבחון ומחשוב לרכב."),
                 ("ניקוי והזרקת מערכות", "שומר על המנוע תקין."), ("מיזוג אוויר", "תיקון ומילוי גז."),
                 ("טיפול 10,000", "טיפול תקופתי מלא."), ("פרטי ומסחרי", "שירות לכל סוגי הרכב.")],
       story="שירות ברמה הגבוהה ביותר, לקהל הרחב, בשעות הפעילות. מגיעים ומקבלים יחס אישי."),
  dict(slug="zafririm", name="איטום צפרירים", sub="קבלן איטום מורשה · חולון", city="חולון", addr="שד׳ דב הוז 70, חולון",
       phones=["03-6510360", "03-6510634"], hours=[("א׳–ה׳", "08:00–13:30"), ("ו׳–ש׳", "סגור")],
       acc="#0b4f6c", acc2="#f4a259", h1="הגג שוב <mark>דולף?</mark><br>נגמור עם זה.",
       lead="קבלן איטום מורשה מאז 1979. הקים אותו ניצ׳קו, והיום הבנים ממשיכים — עם התמחות מיוחדת בעבודות בגובה ובסנפלינג.",
       badge=("1979", "שנת הקמה"), rating=None, reviews=None,
       img1="roof-worker", alt1="איש מקצוע עובד על גג", img2="build-site", alt2="עבודה באתר בנייה",
       svc_h="עבודות איטום", svc_sub="לפרטיים, עסקים ומוסדות", cta="להתקשר עכשיו",
       services=[("איטום גגות", "כולל גגות מרוצפים והלבנת גגות."), ("איטום בסנפלינג", "עבודות בגובה בלי פיגומים."),
                 ("איטום קירות", "עצירת רטיבות מבחוץ."), ("איטום חלונות", "סוף לחדירת מים סביב החלון."),
                 ("איתור נזילות ועובש", "מאתרים את המקור לפני שמתקנים."), ("מרזבים", "התקנה ותיקון.")],
       story="ניסיון שעובר במשפחה מדור לדור, כל הרישיונות הנדרשים, ועבודה בפיקוח. משרתים פרטיים, חברות, עיריות ומוסדות."),
  dict(slug="goldraych", name="א. גולדרייך הובלות", sub="הובלה ואחסנה · חיפה והקריות", city="חיפה", addr="חיפה, הקריות והכרמל",
       phones=["04-8622557", "04-8704171", "052-2691374"], hours=None,
       acc="#1b3a4b", acc2="#ffba08", h1="מובילים בצפון<br>מאז <mark>1951.</mark>",
       lead="אחת מחברות ההובלה והאחסנה הגדולות בצפון. דירות, משרדים, מנוף ואחסנה במכולות — בחיפה, בקריות ובכרמל.",
       badge=("70+", "שנות ניסיון"), rating="5.0", reviews="19",
       img1="moving-box", alt1="ארגז הובלה בדירה חדשה", img2="storage", alt2="מחסן אחסנה עם ארגזים",
       svc_h="השירותים שלנו", svc_sub="הובלה, מנוף ואחסנה", cta="הצעת מחיר בטלפון",
       services=[("הובלת דירות", "בחיפה, בקריות ובכל הצפון."), ("הובלת משרדים", "העברת ציוד משרדי בצפון."),
                 ("הובלות מנוף", "כשהרהיטים לא נכנסים במדרגות."), ("אחסנה במכולות", "אחסון בטוח לטווח קצר או ארוך."),
                 ("פינוי תכולה", "פינוי, אחסון והעברה."), ("משרד בקריות", "וגם משרד בחיפה.")],
       story="עוברים לחיפה, עוזבים אותה, או רק צריכים לאחסן — מתקשרים, ואנחנו לוקחים את זה משם."),
  dict(slug="ahim-levi", name="אחים לוי הובלות", sub="הובלות · חיפה והצפון", city="חיפה", addr="שד׳ ההסתדרות 141, חיפה",
       phones=["052-5209107"], hours=[("א׳–ה׳", "08:00–16:00"), ("ו׳", "08:00–13:00"), ("ש׳", "סגור")],
       acc="#c1121f", acc2="#fdf0d5", h1="עוברים דירה?<br><mark>אתם לא לבד.</mark>",
       lead="חברת הובלות בחיפה ובצפון כבר יותר מ־30 שנה. דירות, משרדים ומפעלים בביטוח מלא, אריזה, אחסנה ומנוף — בכל הארץ.",
       badge=("30+", "שנים בצפון"), rating=None, reviews=None,
       img1="moving-box", alt1="ארגז הובלה בדירה חדשה", img2="storage", alt2="מחסן אחסנה עם ארגזים",
       svc_h="השירותים שלנו", svc_sub="הובלה, אריזה ואחסנה", cta="הצעת מחיר בטלפון",
       services=[("הובלת דירות", "בביטוח מלא, בחיפה ובכל הארץ."), ("משרדים ומפעלים", "העברה מסודרת עם מינימום השבתה."),
                 ("אריזה", "שירותי אריזה מלאים."), ("אחסנה", "אחסון תכולה וציוד."),
                 ("מנוף", "הובלה דרך החלון כשצריך."), ("קרטונים", "קרטון דו־גלי ב־5 ₪, איסוף עצמי מהמשרד.")],
       story="בין שאתם עוברים לצפון ובין שאתם עוזבים לדרום — נהיה זמינים. מתקשרים ומקבלים הצעת מחיר."),
  dict(slug="tanami", name="תנעמי מפתחות", sub="מפתחות, מנעולים ושלטים · כפר סבא", city="כפר סבא", addr="רוטשילד 67, כפר סבא",
       phones=["09-7654756"], hours=[("א׳, ב׳, ד׳, ה׳", "09:00–13:00, 16:00–19:00"), ("ג׳, ו׳", "09:00–13:00"), ("ש׳", "סגור")],
       acc="#14213d", acc2="#ffd60a", h1="מפתח, שלט<br>או <mark>חותמת?</mark>",
       lead="חנות מפתחות ומנעולים ברחוב רוטשילד בכפר סבא. שכפול מפתחות וצילינדרים, שלטים ומגנים, חותמות ומנעולים.",
       badge=("4.8 ★", "14 חוות דעת"), rating="4.8", reviews="14",
       img1="lock-vault", alt1="מנעול כספת", img2="lock-smart", alt2="מנעול דלת חכם",
       svc_h="מה עושים אצלנו", svc_sub="מפתחות, שלטים וחותמות", cta="להתקשר לחנות",
       services=[("שכפול מפתחות", "לבית, לעסק ולכספת."), ("צילינדרים", "החלפה ושדרוג צילינדר."),
                 ("שלטים ומגנים", "שלטים לבית ולעסק."), ("חותמות", "חותמות לפי הזמנה."),
                 ("מנעולים", "מכירה והתקנה."), ("במרכז העיר", "רוטשילד 67, כפר סבא.")],
       story="חנות שכונתית עם יחס אישי. קופצים, ויוצאים עם מה שצריך."),
  dict(slug="key-man", name="איש מפתח", sub="מנעולן · אור יהודה והסביבה", city="אור יהודה", addr="דרך העצמאות 40, יהוד-מונוסון",
       phones=["072-2657841"], hours=[("כל השבוע", "24 שעות")],
       acc="#111111", acc2="#e5383b", h1="נעלת את עצמך בחוץ?<br>אני שם <mark>תוך 20 דקות.</mark>",
       lead="שמי אבי אקשוטה, מנעולן באור יהודה והסביבה מאז 1998. פריצת דלתות ורכבים בלי נזק, שכפול וקידוד מפתחות ושלטים.",
       badge=("24/7", "זמין תמיד"), rating=None, reviews=None,
       img1="lock-vault", alt1="מנעול כספת", img2="lock-smart", alt2="מנעול דלת חכם",
       svc_h="מה אני עושה", svc_sub="בית, עסק ורכב", cta="להתקשר עכשיו",
       services=[("פריצת דלתות", "דלתות פלדה, עץ ואש."), ("פריצת רכבים", "עם כלים ייעודיים, בלי נזק."),
                 ("מפתחות לרכב", "שכפול, קידוד אימובילייזר, וגם אחרי אובדן כל המפתחות."), ("שלטים", "לשערים, מחסומים ורכבים."),
                 ("מערכות מאסטר", "מאסטר וגרנד מאסטר לבניינים ולעסקים."), ("כספות וחותמות", "מפתחות לכספות וחותמות לפי דרישה.")],
       story="המפתח מסתובב על ריק, הדלת תקועה, והלחץ עולה. מתקשרים — ואני בדרך.")
]

PHONE_SVG = '<svg viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>'


def render(g):
    tel = g["phones"][0].replace("-", "")
    q = urllib.parse.quote(g["addr"])
    hours = "".join(f"<div><span>{d}</span><span>{h}</span></div>" for d, h in g["hours"]) if g["hours"] else \
        "<div><span>שעות פתיחה</span><span>[לעדכון]</span></div>"
    svc = "".join(f'<article><span class="n">{i+1:02d}</span><h3>{t}</h3><p>{p}</p></article>' for i, (t, p) in enumerate(g["services"]))
    rate = f'<span class="rate"><i>★</i> {g["rating"]} · {g["reviews"]} חוות דעת בדפי זהב</span>' if g.get("rating") else f'<span class="rate">{g["sub"]}</span>'
    last = f'<div><b>{g["rating"]} ★</b><span>{g["reviews"]} חוות דעת</span></div>' if g.get("rating") else f'<div><b>{g["phones"][0]}</b><span>טלפון</span></div>'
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
<meta property="og:image" content="../../assets/img/{g.get('img1','garage-wall')}.jpg">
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
.btn{{white-space:nowrap}}.cl{{display:none}}@media(max-width:480px){{nav .num{{display:none}}nav .cl{{display:inline}}}}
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
  <a class="btn" href="tel:{tel}">{PHONE_SVG}<span class="num">{g['phones'][0]}</span><span class="cl">התקשרו</span></a>
</div></nav>
<header class="hero">
  <div class="t">
    {rate}
    <h1>{g['h1']}</h1>
    <p>{g['lead']}</p>
    <div class="acts"><a class="btn" href="tel:{tel}">{PHONE_SVG}{g.get('cta','להתקשר למוסך')}</a><a class="btn alt" href="https://waze.com/ul?q={q}&navigate=yes">ניווט בוויז</a></div>
  </div>
  <div class="ph"><img src="../../assets/img/{g.get('img1','garage-wall')}.jpg" alt="{g.get('alt1','קיר כלים במוסך')}" width="1800" height="1200"><div class="badge"><b>{g['badge'][0]}</b><span>{g['badge'][1]}</span></div></div>
</header>
<div class="facts">
  <div><b>{g['city']}</b><span>{g['addr']}</span></div>
  <div><b>{g['hours'][0][1] if g['hours'] else g['phones'][0]}</b><span>{g['hours'][0][0] if g['hours'] else 'טלפון'}</span></div>
  <div><b>{len(g['services'])} תחומים</b><span>{g.get('svc_sub','תחת קורת גג אחת')}</span></div>
  {last}
</div>
<section id="services"><div class="w">
  <div class="hd"><h2>{g.get('svc_h','מה עושים במוסך')}</h2><p>מתקשרים, מספרים מה קורה עם הרכב, ומקבלים תשובה ישירה.</p></div>
  <div class="svc">{svc}</div>
</div></section>
<section class="story" id="about"><div class="w">
  <div><h2>{g['name']}<br><span>{g['city']}.</span></h2><p>{g['story']}</p><div class="acts"><a class="btn" href="tel:{tel}">{PHONE_SVG}{g['phones'][0]}</a></div></div>
  <img src="../../assets/img/{g.get('img2','garage-engine')}.jpg" alt="{g.get('alt2','מנוע רכב בטיפול')}" loading="lazy" width="1000" height="667">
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
