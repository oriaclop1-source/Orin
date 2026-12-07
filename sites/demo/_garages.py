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
       img1="storage", alt1="מחסן אחסנה עם ארגזים", img2="moving-box", alt2="ארגז הובלה בדירה חדשה",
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
       img1="storage", alt1="מחסן אחסנה עם ארגזים", img2="moving-box", alt2="ארגז הובלה בדירה חדשה",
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
       story="המפתח מסתובב על ריק, הדלת תקועה, והלחץ עולה. מתקשרים — ואני בדרך."),
  dict(slug="zohar-express", name="זוהר אקספרס", sub="הובלות ואחסנה · חיפה והצפון", city="חיפה", addr="חיפה, הקריות והצפון", nomap=True,
       phones=["052-4244400"], hours=None, avail="זמינות מלאה · ביטוח מלא",
       acc="#e8590c", acc2="#ffd8a8", h1="עוברים דירה בצפון?<br><mark>זוהר בדרך.</mark>",
       lead="31 שנות ניסיון בהובלת דירות, משרדים ופריטים גדולים בחיפה, בקריות ובצפון. אריזה, פירוק והרכבה ואחסנה — עם ביטוח מלא על כל הובלה.",
       badge=("31", "שנות ניסיון בשטח"), rating=None, reviews=None, trust=[("100%", "ביטוח מלא")],
       img1="storage", alt1="מחסן אחסנה עם ארגזים", img2="moving-box", alt2="ארגז הובלה בדירה חדשה",
       svc_h="השירותים שלנו", svc_sub="הובלה, אריזה ואחסנה", cta="הצעת מחיר בטלפון",
       promise=["ביטוח מלא על כל הובלה", "31 שנות ניסיון", "חיפה, הקריות והצפון"], areas=["חיפה", "הקריות", "הכרמל", "הצפון"],
       services=[("הובלת דירות", "בחיפה, בקריות ובכל הצפון, בביטוח מלא."), ("הובלת משרדים", "העברה מסודרת של משרד וציוד."),
                 ("פריטים גדולים", "רהיטים, מוצרי חשמל ופריטים כבדים."), ("אחסנה", "תכולת דירה, משרד או פריט בודד — בביטוח ובאבטחה היקפית."),
                 ("אריזה", "צוות מקצועי וחומרי אריזה איכותיים."), ("פירוק והרכבה", "פירוק והרכבת רהיטים כחלק מההובלה.")],
       story="שירות אישי וזמינות מלאה. אמינות, יושרה ודיוק — ולקוחות שחוזרים אלינו שוב ושוב, הובלה אחרי הובלה."),
  dict(slug="moran-itum", name="מורן — המרכז לאיטום ובידוד", sub="איטום ובידוד · ירושלים", city="ירושלים", addr="האומן 24, תלפיות, ירושלים",
       phones=["073-7823133"], hours=[("א׳–ה׳", "07:00–20:00")], avail="מוקד מאויש 24 שעות ביממה",
       acc="#1d3557", acc2="#ffb703", h1="גג דולף בירושלים?<br><mark>זה התחום שלנו.</mark>",
       lead="יותר מ־30 שנות פעילות בעבודות איטום ובידוד — שגרתיות ומורכבות. קבלנים, מוסדות, גופים ציבוריים ולקוחות פרטיים.",
       badge=("30+", "שנות פעילות"), rating=None, reviews=None, trust=[("24/7", "מוקד מאויש")],
       img1="roof-worker", alt1="איש מקצוע עובד על גג", img2="tool-belt", alt2="בעל מקצוע עם חגורת כלים", img3="build-site",
       svc_h="איטום ובידוד", svc_sub="לפרטיים, קבלנים ומוסדות", cta="להתקשר עכשיו",
       promise=["30+ שנות פעילות", "מוקד 24 שעות", "תלפיות, ירושלים"],
       services=[("איטום גגות בטון", "איטום גגות שטוחים בירושלים והסביבה."), ("יריעות ביטומניות", "התקנת יריעות לאיטום עמיד לאורך שנים."),
                 ("איטום קירות חיצוניים", "עצירת רטיבות שחודרת מבחוץ."), ("בידוד קירות חיצוניים", "בית חם בחורף וקריר בקיץ."),
                 ("בידוד גגות רעפים", "בידוד מקצועי לגגות רעפים."), ("חוות דעת מקצועיות", "לבתי משפט, וגישור בין שכנים במחלוקות איטום.")],
       story="מיומנים בעבודות השגרתיות ומומחים בעבודות שדורשות מורכבות מיוחדת. אלפי לקוחות מהמגזר הפרטי והציבורי."),
  dict(slug="dudi-gag", name="דודי את דודי", sub="בנייה ותיקון גגות רעפים", city="ירושלים", addr="ירושלים, הרי יהודה ומודיעין", nomap=True,
       phones=["052-2601863"], hours=None, avail="ירושלים והסביבה",
       acc="#9d0208", acc2="#ffba08", h1="גגות רעפים.<br>מאז <mark>1987.</mark>",
       lead="בונים, מתקנים, משפצים ומחליפים גגות רעפים כבר יותר מ־30 שנה — עם אחריות מלאה מפני חדירת מי גשם על כל תיקון.",
       badge=("1987", "בונים גגות מאז"), rating=None, reviews=None, trust=[("אחריות", "מלאה על איטום")],
       img1="roof-worker", alt1="איש מקצוע עובד על גג", img2="tool-belt", alt2="בעל מקצוע עם חגורת כלים", img3="build-site",
       svc_h="מה אנחנו עושים", svc_sub="גגות רעפים מא׳ ועד ת׳", cta="להתקשר עכשיו",
       promise=["אחריות מלאה מפני נזילות", "מאז 1987", "ירושלים והרי יהודה"], areas=["ירושלים", "הרי יהודה", "מודיעין מכבים", "בנימין", "גוש עציון"],
       services=[("בניית גגות רעפים", "קונסטרוקציה מעץ מחוטא ומעץ רב־שכבתי."), ("תיקון גגות", "תיקון, שיפוץ והחלפה של גגות קיימים."),
                 ("איטום גגות", "איטום מלא מפני נזילות, עם אחריות."), ("בידוד גגות", "בידוד שחוסך בחשמל כל השנה."),
                 ("מרזבים", "ניקוי ותיקון מרזבים לפני החורף."), ("חלונות גג והרחקת יונים", "חלונות קוקיה, ופתרונות נגד יונים.")],
       story="אלפי גגות רעפים מאחורינו, ומאות לקוחות ממליצים מירושלים, הרי יהודה, מודיעין, בנימין וגוש עציון."),
  dict(slug="ziput10", name="א.ב. זיפות 10", sub="מערכות איטום · שירות בכל הארץ", city="בכל הארץ", addr="שירות בכל הארץ", nomap=True,
       phones=["050-5307553"], hours=None, avail="שירות בכל הארץ",
       acc="#2b9348", acc2="#d8f3dc", h1="איטום מקצועי.<br><mark>בלי פשרות.</mark>",
       lead="מעל 35 שנות ותק באיטום — פרויקטים מורכבים מכל הסוגים, עם פיקוח וליווי מלא לאורך כל העבודה.",
       badge=("35+", "שנות ותק"), rating=None, reviews=None,
       img1="roof-worker", alt1="איש מקצוע עובד על גג", img2="tool-belt", alt2="בעל מקצוע עם חגורת כלים", img3="build-site",
       svc_h="השירותים שלנו", svc_sub="השותפים שלכם לאיטום", cta="ייעוץ בטלפון",
       promise=["מעל 35 שנות ותק", "פיקוח וליווי מלא", "שירות בכל הארץ"],
       services=[("מערכות איטום מתקדמות", "פתרון יעיל ואמיתי לכל עבודת איטום."), ("פרויקטים מורכבים", "ניסיון בפרויקטים מכל הסוגים והגדלים."),
                 ("פיקוח וליווי מלא", "ליווי צמוד מהבדיקה ועד סיום העבודה."), ("שירות בכל הארץ", "מענה מקצועי בלי תלות גאוגרפית.")],
       story="שירות אמין ואדיב, עמידה בסטנדרטים המחמירים בענף, וביצוע ללא פשרות. זה הסטנדרט של זיפות 10."),
  dict(slug="or-experts", name="א.ר מומחים", sub="איתור נזילות ואינסטלציה · הקריות", city="קריית ביאליק", addr="הזית 21, קריית ביאליק",
       phones=["054-4526283"], hours=None, avail="איתור נזילות · אינסטלציה",
       acc="#0077b6", acc2="#90e0ef", h1="כתם רטוב על הקיר?<br><mark>נמצא את המקור.</mark>",
       lead="איתור נזילות ורטיבות מדויק שחוסך שבירה מיותרת — וגם אינסטלציה, פתיחת סתימות ובדק בית. מקריית ביאליק.",
       badge=("4", "תחומי שירות"), rating=None, reviews=None, trust=[("מדויק", "לפני ששוברים")],
       img1="pipes-wall", alt1="צנרת מים על קיר", img2="bathroom", alt2="חדר רחצה", img3="faucet",
       svc_h="השירותים שלנו", svc_sub="איתור, תיקון ומניעה", cta="להתקשר עכשיו",
       promise=["איתור בלי שבירה מיותרת", "אינסטלציה ופתיחת סתימות", "קריית ביאליק והקריות"],
       steps=[("מתקשרים", "מספרים מה רואים: כתם, ריח עובש או חשבון מים גבוה."), ("מאתרים", "מוצאים את מקור הנזילה בצורה מדויקת."), ("מתקנים", "מתקנים רק את מה שצריך — בלי לשבור סתם.")],
       services=[("איתור נזילות מים", "מבדילים בין נזילה פעילה, כשל איטום או עיבוי."), ("איתור רטיבות בקירות", "כתמי לחות, התקלפות צבע או ריח טחב."),
                 ("עובש ורטיבות", "טיפול בשורש הבעיה, לא רק בכתם."), ("פתיחת סתימות", "אבחון מקור החסימה ופתיחה נקייה."),
                 ("בדק בית", "בדיקה מקצועית לפני קנייה או אחרי שיפוץ."), ("אינסטלציה", "תיקונים ועבודות אינסטלציה כלליות.")],
       story="כשכתם לח הופך לריח עובש ולחשבון מים מנופח, אין זמן לניחושים. איתור מקצועי חוסך שבירה, מקצר זמנים ומונע נזק מתמשך."),
  dict(slug="alush-plumbing", name="אלוש יהודה — אינסטלציה", sub="אינסטלטור · באר שבע", city="באר שבע", addr="צפת 30, באר שבע",
       phones=["050-7949515"], hours=[("א׳–ה׳", "08:00–20:00")], avail="אינסטלציה, שיפוצים ותיקונים",
       acc="#03045e", acc2="#48cae4", h1="צריכים אינסטלטור<br>ב<mark>באר שבע?</mark>",
       lead="עבודות אינסטלציה, שיפוצים ותיקונים בבאר שבע והסביבה. מתקשרים ליהודה ומקבלים מענה ישיר.",
       badge=("א׳–ה׳", "08:00–20:00"), rating=None, reviews=None,
       img1="pipes-wall", alt1="צנרת מים על קיר", img2="bathroom", alt2="חדר רחצה", img3="faucet",
       svc_h="במה אפשר לעזור", svc_sub="אינסטלציה לבית ולעסק", cta="להתקשר ליהודה",
       promise=["מענה ישיר מבעל המקצוע", "באר שבע והסביבה", "א׳–ה׳ 08:00–20:00"],
       services=[("עבודות אינסטלציה", "תיקונים והתקנות בבית ובעסק."), ("תיקון נזילות", "ברזים, צנרת וניקוז."),
                 ("שיפוצים", "עבודות אינסטלציה במסגרת שיפוץ."), ("מענה מהיר", "מתקשרים ומתאמים הגעה.")],
       story="אינסטלטור מקומי מבאר שבע. בלי מוקדים ובלי סיבובים — מדברים ישירות עם מי שמגיע לעבוד."),
  dict(slug="elad-hadbara", name="אלעד הדברות", sub="הדברה לבית ולעסק · תל אביב", city="תל אביב", addr="המערכה 36, תל אביב",
       phones=["050-2282912"], hours=None, avail="מענה זמין 24/7",
       acc="#2d6a4f", acc2="#b7e4c7", h1="ג׳וקים? נמלים?<br><mark>מטפלים בזה.</mark>",
       lead="הדברה לבתים פרטיים, לעסקים ולמסעדות. בין הלקוחות: עיריית תל אביב, רשתות מזון ואופנה, בתי קפה, מסעדות ובתי מלון.",
       badge=("24/7", "מענה זמין"), rating=None, reviews=None,
       img1="kitchen-clean", alt1="מטבח נקי", img2="pest-spray", alt2="ריסוס", 
       svc_h="השירותים שלנו", svc_sub="לבית, לעסק ולמסעדה", cta="לתיאום הדברה",
       promise=["מענה 24/7", "בתים, עסקים ומסעדות", "משרד ראשי בתל אביב"],
       services=[("הדברה לבית", "ריסוס וטיפול בבית פרטי ובדירה."), ("הדברה לעסקים", "משרדים, חנויות ורשתות."),
                 ("מסעדות ובתי קפה", "הדברה שמתאימה לעסקי מזון."), ("הדברת נמלים ירוקה", "פתרון ידידותי לבית."),
                 ("ג׳לים למטבח", "טיפול ממוקד במטבח."), ("ייעוץ", "שאלה או התייעצות — מתקשרים.")],
       story="לא מכניסים כל אחד לעסק. לפני הדברה חשוב לוודא שהמדביר עובד ברישיון בתוקף של המשרד להגנת הסביבה.")
]

PHONE_SVG = '<svg viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>'


WA_SVG = '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.3.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>'
PIN_SVG = '<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>'


def render(g):
    tel = g["phones"][0].replace("-", "")
    q = urllib.parse.quote(g["addr"])
    waze = f"https://waze.com/ul?q={q}&navigate=yes"
    mob = next((p for p in g["phones"] if p.startswith("05")), None)
    wa = f"https://wa.me/972{mob.replace('-', '')[1:]}" if mob else None
    hours = "".join(f"<div><span>{d}</span><span>{h}</span></div>" for d, h in g["hours"]) if g["hours"] else \
        "<div><span>שעות פתיחה</span><span>בתיאום טלפוני</span></div>"
    avail = g.get("avail") or (f"{g['hours'][0][0]} {g['hours'][0][1]}" if g["hours"] else "זמינים בטלפון")
    svc = "".join(f'<li><span class="n">{i+1:02d}</span><div><h3>{t}</h3><p>{p}</p></div></li>' for i, (t, p) in enumerate(g["services"]))
    trust = []
    if g.get("rating"):
        trust.append(f'<div class="tr"><b><i>★</i> {g["rating"]}</b><span>{g["reviews"]} חוות דעת · דפי זהב</span></div>')
    trust.append(f'<div class="tr"><b>{g["badge"][0]}</b><span>{g["badge"][1]}</span></div>')
    for t in g.get("trust", [])[:2]:
        trust.append(f'<div class="tr"><b>{t[0]}</b><span>{t[1]}</span></div>')
    promise = g.get("promise") or [g["badge"][1] + " · " + g["badge"][0], g["city"] + " והסביבה", avail]
    prom = "".join(f"<li>{x}</li>" for x in promise)
    steps = g.get("steps") or [("מתקשרים", "מספרים לנו מה קרה. עונים אדם אמיתי, לא מוקד."), ("מתאמים", "קובעים מועד שמתאים לכם ומקבלים הסבר ברור מראש."), ("גומרים עם זה", "עושים את העבודה כמו שצריך ומשאירים מסודר.")]
    stp = "".join(f'<li><span>{i+1}</span><h3>{a}</h3><p>{b}</p></li>' for i, (a, b) in enumerate(steps))
    areas = g.get("areas")
    area_html = ("<section class=\"area\"><div class=\"w\"><div class=\"hd\"><span class=\"ey\">אזורי שירות</span><h2>איפה אנחנו עובדים</h2></div><ul class=\"chips\">"
                 + "".join(f"<li>{a}</li>" for a in areas) + "</ul></div></section>") if areas else ""
    phones = " · ".join(f'<a href="tel:{p.replace("-", "")}">{p}</a>' for p in g["phones"])
    alt_btn = f'<a class="btn ghost" href="{wa}">{WA_SVG}וואטסאפ</a>' if wa else f'<a class="btn ghost" href="{waze}">{PIN_SVG}ניווט בוויז</a>'
    if g.get('nomap') and not wa: alt_btn = ''
    bar2 = f'<a href="{wa}">{WA_SVG}וואטסאפ</a>' if wa else f'<a href="{waze}">{PIN_SVG}ניווט</a>'
    if g.get('nomap') and not wa: bar2 = f'<a href="#services">השירותים</a>'
    nomap = g.get('nomap')
    map_html = f'<figure class="map"><img src="../../assets/img/{g.get("img3") or g.get("img2","garage-engine")}.jpg" alt="" loading="lazy" style="width:100%;height:100%;min-height:380px;object-fit:cover"></figure>' if nomap else \
        f'<div class="map"><iframe title="מפה: {g["addr"]}" loading="lazy" src="https://maps.google.com/maps?q={q}&z=16&output=embed"></iframe></div>'
    nav_btn = f'<a class="btn" href="tel:{tel}">{PHONE_SVG}{g["phones"][0]}</a>' if nomap else f'<a class="btn" href="{waze}">{PIN_SVG}ניווט בוויז</a>'
    img1 = g.get('img1', 'garage-wall'); img2 = g.get('img2', 'garage-engine')
    img3 = g.get('img3', 'garage-oil' if img1 == 'garage-wall' else None)
    h = g['acc'].lstrip('#'); h = ''.join(c*2 for c in h) if len(h) == 3 else h
    dark = sum(int(h[i:i+2], 16) for i in (0, 2, 4)) / 3 < 40
    cta = g['acc2'] if dark else g['acc']
    ch = cta.lstrip('#'); ch = ''.join(c*2 for c in ch) if len(ch) == 3 else ch
    r_, g_, b_ = (int(ch[i:i+2], 16) for i in (0, 2, 4))
    ctx = '#111' if (0.299*r_ + 0.587*g_ + 0.114*b_) > 160 else '#fff'
    story_media = f'<img src="../../assets/img/{img3}.jpg" alt="" loading="lazy" width="1000" height="800">' if img3 else \
        '<ul class="facts">' + ''.join(f'<li><b>{t}</b><span>{d}</span></li>' for t, d in g['services'][:4]) + '</ul>'
    return f"""<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>{g['name']} · {g['city']}</title>
<meta name="description" content="{g['name']} — {g['addr']}. {g['phones'][0]}">
<meta property="og:title" content="{g['name']} · {g['city']}">
<meta property="og:image" content="../../assets/img/{img1}.jpg">
<meta name="theme-color" content="{g['acc']}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Rubik:wght@500;700;800&family=Assistant:wght@400;600;700&display=swap" rel="stylesheet">
<style>
:root{{--bg:#f6f5f1;--tx:#111;--mu:#55554f;--ac:{g['acc']};--ac2:{g['acc2']};--ln:#dcdbd3;--card:#fff;--dk:#121212;--cta:{cta};--ctx:{ctx}}}
*{{box-sizing:border-box;margin:0;padding:0}}
html{{scroll-behavior:smooth}}
body{{background:var(--bg);color:var(--tx);font:400 17px/1.6 Assistant,sans-serif;-webkit-font-smoothing:antialiased}}
img{{display:block;max-width:100%;height:auto}}
a{{color:inherit;text-decoration:none}} ul,ol{{list-style:none}}
svg{{width:18px;height:18px;fill:currentColor;flex:none}}
:focus-visible{{outline:3px solid var(--ac2);outline-offset:2px}}
.w{{max-width:1200px;margin-inline:auto;padding-inline:20px}}
h1,h2,h3{{font-family:Rubik,sans-serif;letter-spacing:-.015em}}
.demo{{background:#000;color:#ddd;font-size:13px;text-align:center;padding:8px 14px}}
.demo b{{color:#fff}}
.util{{background:var(--ac);color:#fff;font-size:14px;font-weight:600}}
.util .w{{display:flex;justify-content:space-between;align-items:center;height:38px;gap:12px}}
.util span{{display:inline-flex;align-items:center;gap:6px;opacity:.95}}
.util .hide{{display:none}}@media(min-width:760px){{.util .hide{{display:inline-flex}}}}
nav{{background:#fff;position:sticky;top:0;z-index:20;box-shadow:0 1px 0 var(--ln)}}
nav .w{{display:flex;justify-content:space-between;align-items:center;height:70px;gap:14px}}
.logo b{{display:block;font:800 21px/1.05 Rubik}}
.logo small{{font-size:13px;color:var(--mu)}}
.links{{display:none;gap:30px;font-weight:700;font-size:16px}}
.links a:hover{{color:var(--ac)}}
@media(min-width:980px){{.links{{display:flex}}}}
.btn{{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:54px;padding:0 24px;background:var(--cta);color:var(--ctx);font:700 17px Rubik;border-radius:6px;white-space:nowrap;transition:filter .2s,transform .2s}}
.btn:hover{{filter:brightness(1.1);transform:translateY(-1px)}}
nav .btn{{min-height:46px;padding:0 18px;font-size:16px}}
.cl{{display:none}}@media(max-width:480px){{nav .num{{display:none}}nav .cl{{display:inline}}}}
.btn.ghost{{background:rgba(255,255,255,.12);border:2px solid rgba(255,255,255,.75);color:#fff;backdrop-filter:blur(2px)}}
.btn.light{{background:#fff;color:var(--tx)}}
.hero{{position:relative;color:#fff;min-height:min(88vh,760px);display:flex;align-items:flex-end;isolation:isolate}}
.hero>img{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}}
.hero::before{{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(0deg,rgba(0,0,0,.88) 0%,rgba(0,0,0,.6) 45%,rgba(0,0,0,.25) 100%)}}
@media(min-width:980px){{.hero::before{{background:linear-gradient(270deg,rgba(0,0,0,.86) 0%,rgba(0,0,0,.55) 50%,rgba(0,0,0,.1) 100%)}}.hero{{align-items:center}}}}
.hero .w{{width:100%;padding-block:64px 40px}}
.hero .in{{max-width:640px}}
.ey{{display:inline-flex;align-items:center;gap:10px;font:700 14px Rubik;letter-spacing:.02em;color:var(--ac2)}}
.ey::before{{content:"";width:28px;height:3px;background:currentColor}}
.hero h1{{font-size:clamp(38px,6.2vw,74px);font-weight:800;line-height:1.04;margin:16px 0 18px}}
.hero h1 mark{{background:none;color:var(--ac2)}}
.hero p{{font-size:19px;color:rgba(255,255,255,.86);max-width:44ch}}
.acts{{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}}
.trust{{display:flex;flex-wrap:wrap;gap:0;margin-top:34px;border-top:1px solid rgba(255,255,255,.22);padding-top:20px}}
.tr{{padding-inline-end:22px;margin-inline-end:22px;border-inline-end:1px solid rgba(255,255,255,.22);margin-bottom:8px}}
.tr:last-child{{border:0}}
.tr b{{display:block;font:800 24px/1.1 Rubik}}
.tr i{{font-style:normal;color:#ffc531}}
.tr span{{font-size:14px;color:rgba(255,255,255,.75)}}
.prom{{background:var(--ac2);color:var(--dk)}}
.prom ul{{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 28px;padding:16px 20px;font:700 16px Rubik;text-align:center}}
.prom li+li{{border-inline-start:2px solid rgba(0,0,0,.25);padding-inline-start:28px}}
@media(max-width:600px){{.prom li+li{{border:0;padding:0}}.prom ul{{flex-direction:column;gap:2px}}}}
section{{padding:88px 0}}
@media(max-width:700px){{section{{padding:64px 0}}}}
.hd{{margin-bottom:36px}}
.hd h2{{font-size:clamp(32px,4.4vw,54px);font-weight:800;line-height:1.05;margin-top:10px}}
.hd .ey{{color:var(--ac)}}
.svcw{{display:grid;gap:36px}}
@media(min-width:980px){{.svcw{{grid-template-columns:1.25fr 1fr;gap:56px;align-items:start}}}}
.svc{{display:grid;border-top:2px solid var(--tx)}}
@media(min-width:640px){{.svc{{grid-template-columns:1fr 1fr;column-gap:32px}}}}
.svc li{{display:flex;gap:16px;padding:22px 0;border-bottom:1px solid var(--ln)}}
.svc .n{{font:800 15px Rubik;color:var(--ac);min-width:26px;padding-top:4px}}
.svc h3{{font-size:21px;font-weight:700;margin-bottom:4px}}
.svc p{{color:var(--mu);font-size:16px}}
.svcw figure{{position:relative}}
@media(min-width:980px){{.svcw figure{{position:sticky;top:96px}}}}
.svcw figure img{{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:4px}}
.svcw figcaption{{position:absolute;bottom:0;inset-inline:0;background:var(--cta);color:var(--ctx);padding:20px 22px;border-radius:0 0 4px 4px}}
.svcw figcaption b{{display:block;font:800 26px/1.1 Rubik}}
.svcw figcaption a{{font-weight:700;opacity:.9}}
.story{{background:var(--dk);color:#f2f2ee}}
.story .w{{display:grid;gap:40px}}
@media(min-width:980px){{.story .w{{grid-template-columns:1fr 1fr;align-items:center;gap:64px}}}}
.story .big{{font:800 clamp(80px,13vw,170px)/.85 Rubik;color:var(--ac2);letter-spacing:-.04em}}
.story .big small{{display:block;font-size:18px;letter-spacing:0;color:#bdbdb6;font-weight:500;margin-top:14px}}
.story h2{{font-size:clamp(30px,4vw,48px);font-weight:800;line-height:1.1;margin:26px 0 14px}}
.story p{{color:#c4c4bd;font-size:19px;max-width:46ch}}
.story img{{width:100%;aspect-ratio:5/4;object-fit:cover;border-radius:4px}}
.facts{{display:grid;gap:0;border-top:1px solid #333}}
.facts li{{padding:20px 0;border-bottom:1px solid #333}}
.facts b{{display:block;font:700 22px Rubik;color:#fff}}
.facts span{{color:#a9a9a2}}
.steps{{display:grid;gap:14px;counter-reset:s}}
@media(min-width:860px){{.steps{{grid-template-columns:repeat(3,1fr)}}}}
.steps li{{background:var(--card);border:1px solid var(--ln);border-radius:4px;padding:30px 26px;position:relative}}
.steps span{{display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:var(--cta);color:var(--ctx);font:800 20px Rubik;margin-bottom:18px}}
.steps h3{{font-size:23px;margin-bottom:6px}}
.steps p{{color:var(--mu)}}
.area{{padding-top:0}}
.chips{{display:flex;flex-wrap:wrap;gap:10px}}
.chips li{{border:1.5px solid var(--tx);border-radius:999px;padding:8px 18px;font-weight:700}}
.cta{{background:var(--cta);color:var(--ctx);text-align:center}}
.cta h2{{font-size:clamp(32px,5vw,60px);font-weight:800;line-height:1.05}}
.cta p{{font-size:19px;opacity:.85;margin-top:10px}}
.cta .tel{{display:inline-block;font:800 clamp(40px,7vw,84px)/1 Rubik;margin-top:26px;direction:ltr;letter-spacing:-.02em;border-bottom:4px solid currentColor;padding-bottom:6px}}
.contact .w{{display:grid;gap:36px}}
@media(min-width:980px){{.contact .w{{grid-template-columns:1fr 1.15fr;gap:56px}}}}
.hours{{margin:4px 0 26px;border-top:2px solid var(--tx)}}
.hours div{{display:flex;justify-content:space-between;gap:16px;padding:13px 0;border-bottom:1px solid var(--ln)}}
.hours span:last-child{{font-weight:700;direction:ltr;text-align:left}}
.contact dl{{display:grid;gap:4px;margin-bottom:24px}}
.contact dt{{color:var(--mu);font-size:14px;margin-top:8px}}
.contact dd{{font:700 19px Rubik}}
.map{{border-radius:4px;overflow:hidden;min-height:380px;background:#dcdbd4}}
.map iframe{{width:100%;height:100%;min-height:380px;border:0;display:block}}
footer{{background:var(--dk);color:#a9a9a2;font-size:14px;padding:44px 0 100px}}
footer .w{{display:grid;gap:22px}}
@media(min-width:860px){{footer .w{{grid-template-columns:2fr 1fr 1fr}}footer{{padding-bottom:44px}}}}
footer b{{display:block;color:#fff;font:800 20px Rubik;margin-bottom:6px}}
footer h4{{color:#fff;font:700 15px Rubik;margin-bottom:8px}}
footer .cr{{grid-column:1/-1;border-top:1px solid #2b2b2b;padding-top:18px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px}}
.bar{{position:fixed;inset-inline:0;bottom:0;z-index:30;display:grid;grid-template-columns:1.4fr 1fr;box-shadow:0 -6px 20px rgba(0,0,0,.18)}}
.bar a{{display:flex;align-items:center;justify-content:center;gap:9px;height:60px;font:700 17px Rubik;background:var(--cta);color:var(--ctx)}}
.bar a+a{{background:#fff;color:var(--tx)}}
@media(min-width:980px){{.bar{{display:none}}}}
@keyframes up{{from{{opacity:0;transform:translateY(22px)}}}}
@keyframes zoom{{from{{transform:scale(1.07)}}}}
.hero>img{{animation:zoom 2.6s cubic-bezier(.2,.7,.2,1) both}}
.hero .in>*{{animation:up .9s cubic-bezier(.2,.7,.2,1) both}}
.hero .in>:nth-child(2){{animation-delay:.08s}}.hero .in>:nth-child(3){{animation-delay:.16s}}.hero .in>:nth-child(4){{animation-delay:.24s}}.hero .in>:nth-child(5){{animation-delay:.34s}}
.rv{{opacity:0;transform:translateY(26px);transition:opacity .8s cubic-bezier(.2,.7,.2,1),transform .8s cubic-bezier(.2,.7,.2,1)}}
.rv.on{{opacity:1;transform:none}}
nav{{transition:box-shadow .3s}}nav.sc{{box-shadow:0 6px 24px rgba(0,0,0,.08)}}
@media(prefers-reduced-motion:reduce){{*{{transition:none!important;animation:none!important}}.rv{{opacity:1;transform:none}}html{{scroll-behavior:auto}}}}
</style>
</head>
<body>
<div class="demo">הצעה לעיצוב מחדש של האתר של <b>{g['name']}</b> · זה עדיין לא האתר הרשמי</div>
<div class="util"><div class="w"><span>{avail}</span><span class="hide">{PIN_SVG}{g['addr']}</span><a href="tel:{tel}" style="direction:ltr">{g['phones'][0]}</a></div></div>
<nav><div class="w">
  <a class="logo" href="#"><b>{g['name']}</b><small>{g['sub']}</small></a>
  <div class="links"><a href="#services">שירותים</a><a href="#about">עלינו</a><a href="#how">איך זה עובד</a><a href="#contact">צור קשר</a></div>
  <a class="btn" href="tel:{tel}">{PHONE_SVG}<span class="num">{g['phones'][0]}</span><span class="cl">התקשרו</span></a>
</div></nav>
<header class="hero">
  <img src="../../assets/img/{img1}.jpg" alt="{g.get('alt1','קיר כלים במוסך')}" width="1800" height="1200" fetchpriority="high">
  <div class="w"><div class="in">
    <span class="ey">{g['sub']}</span>
    <h1>{g['h1']}</h1>
    <p>{g['lead']}</p>
    <div class="acts"><a class="btn" href="tel:{tel}">{PHONE_SVG}{g.get('cta','להתקשר למוסך')}</a>{alt_btn}</div>
    <div class="trust">{''.join(trust)}</div>
  </div></div>
</header>
<div class="prom"><ul>{prom}</ul></div>
<section id="services"><div class="w svcw">
  <div>
    <div class="hd"><span class="ey">{g.get('svc_sub','תחת קורת גג אחת')}</span><h2>{g.get('svc_h','מה עושים במוסך')}</h2></div>
    <ul class="svc">{svc}</ul>
  </div>
  <figure><img src="../../assets/img/{img2}.jpg" alt="{g.get('alt2','מנוע רכב בטיפול')}" loading="lazy" width="1000" height="1250"><figcaption><b>צריכים הצעת מחיר?</b><a href="tel:{tel}">התקשרו: {g['phones'][0]}</a></figcaption></figure>
</div></section>
<section class="story" id="about"><div class="w">
  <div>
    <div class="big">{g['badge'][0]}<small>{g['badge'][1]}</small></div>
    <h2>{g['name']}, {g['city']}.</h2>
    <p>{g['story']}</p>
  </div>
  {story_media}
</div></section>
<section id="how"><div class="w">
  <div class="hd"><span class="ey">פשוט וברור</span><h2>איך זה עובד</h2></div>
  <ol class="steps">{stp}</ol>
</div></section>
{area_html}
<section class="cta"><div class="w">
  <h2>{g.get('cta_h','צריכים אותנו?')}</h2>
  <p>{g.get('cta_p','מתקשרים ומקבלים תשובה ישירה, בלי מוקדים ובלי סיבובים.')}</p>
  <a class="tel" href="tel:{tel}">{g['phones'][0]}</a>
</div></section>
<section class="contact" id="contact"><div class="w">
  <div>
    <div class="hd" style="margin-bottom:18px"><span class="ey">{'צור קשר' if g.get('nomap') else 'שעות והגעה'}</span><h2>{'מדברים?' if g.get('nomap') else 'מחכים לכם'}</h2></div>
    <div class="hours">{hours}</div>
    <dl><dt>כתובת</dt><dd>{g['addr']}</dd><dt>טלפון</dt><dd>{phones}</dd></dl>
    {nav_btn}
  </div>
  {map_html}
</div></section>
<footer><div class="w">
  <div><b>{g['name']}</b>{g['sub']}<br>{g['addr']}</div>
  <div><h4>טלפון</h4>{phones}</div>
  <div><h4>ניווט</h4><a href="#services">שירותים</a> · <a href="#about">עלינו</a> · <a href="#contact">צור קשר</a></div>
  <div class="cr"><span>© {g['name']}</span><span>הצעת עיצוב מאת אורי · סטודיו לאתרים · תמונות להמחשה</span></div>
</div></footer>
<div class="bar"><a href="tel:{tel}">{PHONE_SVG}להתקשר עכשיו</a>{bar2}</div>
<script>
(function(){{var n=document.querySelector('nav');addEventListener('scroll',function(){{n.classList.toggle('sc',scrollY>40)}},{{passive:true}});
if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var io=new IntersectionObserver(function(es){{es.forEach(function(e){{if(e.isIntersecting){{e.target.classList.add('on');io.unobserve(e.target)}}}})}},{{rootMargin:'0px 0px -8% 0px'}});
document.querySelectorAll('.hd,.svc li,.svcw figure,.story .w>*,.steps li,.chips,.cta .w>*,.contact .w>*,.facts li').forEach(function(el){{var s=el.parentNode.children,i=[].indexOf.call(s,el);el.style.transitionDelay=(i%4)*90+'ms';el.classList.add('rv');io.observe(el)}});}})();
</script>
</body>
</html>
"""


if __name__ == "__main__":
    for g in G:
        d = HERE / g["slug"]
        d.mkdir(exist_ok=True)
        (d / "index.html").write_text(render(g), encoding="utf-8")
        print("wrote", g["slug"])
