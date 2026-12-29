---
name: clothing-store
description: בניית אתר/חנות בגדים לעסק (דמו או אמיתי) מקובץ נתונים אחד, בשיטה של הסרטון "How to Build a Full Shopify Store using AI (Claude Code)". השתמש בסקיל כשאורי מבקש חנות בגדים, אתר אופנה, סקיצה לחנות, דמו לחנות בגדים לעסק, או נותן קבצים/תמונות/מחירים של מוצרים כדי לבנות מהם חנות.
---

# חנות בגדים מקובץ נתונים (store-kit)

מדברים עם אורי בעברית, קצר. הוא שולח מהטלפון: תמונות, רשימת מוצרים, מחירים. אתה עושה את כל השאר.

## מה הסרטון מלמד (ומה לקחנו)
הסרטון: https://youtu.be/HsMGvW2TE64
1. קודם **נתונים**: מוצרים (שם, תיאור, תמונות, מחיר, מלאי, מידות) וקולקציות.
2. אחר כך **השראה**: צילומי מסך של חנויות שאהבנו + לוגו + תמונות מוצר + תמונות לייפסטייל, בתיקיות נפרדות.
3. בונים על תבנית בסיס (בשופיפיי: Horizon) עם הסקשנים:
   hero → קנייה לפי קטגוריה → מוצרים נבחרים → ביקורות → סיפור.
4. ליטוש בשפה פשוטה: אנימציות כניסה בגלילה, אייקונים אחידים, תפריט המבורגר, עמודי מוצר וקטלוג.
5. פרסום. בשופיפיי: מדיניות, משלוחים ומיסים מוגדרים באדמין.

## Level Ori wants (29.12.2026: "תעשה אתרים כאלו גם")
Two approved references, use them as the bar for every store/fashion/luxury site:
- **Maison Sorel** (luxury, calm): `design-refs/maison-sorel/` (README, CSS, scroll screenshots). Dark espresso + ivory + bronze, Bellefair display, full-bleed hero photo, studio product shots in one light, category list rows, appointment booking, giant faded footer word.
- **OFFDAY** (young, playful daily-drop): `sites/demo/offday/`, notes in `design-refs/offday/`. Heavy Inter Tight + serif italic, real lifestyle photos, store mechanics that bring people back.
Pick the one that fits the business; never mix them on one site.

## הכלי
- `sites/store-kit/build.py` בונה חנות שלמה מ־JSON אחד:
  - פס הודעות רץ;
  - header עם תפריט המבורגר;
  - hero;
  - אריחי קטגוריה;
  - גריד מוצרים: פילטרים, תמונה שנייה ב־hover, תגיות ומחיר מבצע;
  - מגירת מוצר עם בחירת מידה;
  - סל עם פס "עוד X למשלוח חינם" והזמנה בוואטסאפ;
  - לוקבוק, סיפור, ביקורות, יתרונות, שאלות ו־footer;
  - fade-in בגלילה.
- הרצה: `python3 sites/store-kit/build.py sites/store-kit/stores/<name>.json`
- התוצאה נכתבת ל־`sites/demo/<slug>/` (התמונות מוקטנות ל־1400px ומועתקות).
- כתובת אחרי מיזוג ל־main: `https://oriaclop1-source.github.io/Orin/sites/demo/<slug>/`
- **סגנון אחד בלבד: העיצובים של אורי** (`design-refs/README.md`):
  - header בצורת pill צף, hero בכרטיס מעוגל עם פס pill לבן;
  - פס עובדות כהה עם צ'קים צבעוניים;
  - קטגוריות bento, רקע קרם עם נקודות, תוויות מונו.
- אין ערכות נושא אחרות. לא מוסיפים סגנון שאורי לא שלח.
- דוגמאות להעתקה ב־`sites/store-kit/stores/`: `sade.json` (בייסיק), `asfalt.json` (סטריטוור), `pika.json` (סריגים).

## תלת־ממד (אורי: "תשלב המון תלת מימד") — `sites/store-kit/fx3d.js`
- **Hero:** התמונה הראשית היא משטח "בד" חי ב־three.js: גלים עדינים, והבד מתנפח איפה שהעכבר או הטלפון מכוונים. מעליו מרחפים 2–3 כרטיסי מוצר בתלת־ממד עם פרלקסה, והכותרת והפס זזים לפי העכבר.
- **סקשן 360°:** טבעת של כל המוצרים. גוררים כדי לסובב, ולחיצה על פריט פותחת אותו.
- **כרטיסי מוצר ואריחי קטגוריה:** הטיה תלת־ממדית אחרי העכבר, עם ברק.
- **גלילה:** כניסה עם rotateX.
- **מגירת המוצר:** כרטיס שמסתובב בגרירה בין תמונה 1 לתמונה 2.
- **בלי WebGL:** האתר עובד רגיל, עם תמונה סטטית.

## רמת "דגל" (שילוב 3 הסרטונים): `stores/luma.json` → https://oriaclop1-source.github.io/Orin/sites/demo/luma/
- **`"intro": true`:** מסך פתיחה כהה. אותיות הלוגו עולות, ואז מסך נפתח כמו וילון.
- **`hero.layout: "split"`** (NORDLYS × Cypress):
  - טקסט בצד אחד, ובצד השני תמונה עם "בד" תלת־ממדי וכרטיסים מרחפים;
  - `hero.accent`: מילה בסריף דק וורוד, כמו Halftone Studio;
  - `hero.h1` עם `|` מחלק לשורות שעולות במסכה;
  - `hero.sub2`, `hero.rating` (לסמן "לדוגמה" כשהביקורות לא אמיתיות), `hero.checks[]`.
- **`marquee[]`:** טקסט ענק רץ במתאר (outline).
- **`rows[]` {h,p,img}** + `rows_h`/`rows_accent`: רשימת שורות בסגנון Halftone. השורה מתמלאת בכהה ב־hover, החץ מסתובב, ותמונה צפה אחרי העכבר.
- **`"rail": true`:** מסילת "מה לובשים השבוע" בסגנון Cypress, עם חיצים. מציגה את המוצרים שסומנו `featured`.
- **`*_accent`:** מילת סריף בכל כותרת (`cats_accent`, `rail_accent`, `story.accent`).
- **תמונת הסיפור:** מקבלת נקודות halftone בצבע מבטא.

## שדות ה־JSON
- **בסיס:** `slug`, `brand`, `currency`, `wa` (מספר וואטסאפ בפורמט 972..., או ריק), `free_ship`, `announce[]` (3 עובדות קצרות לפס ה־pill הכהה).
- **`hero`:** `img`, `label`, `h1`, `sub`, `cta`, `cta2`.
- **`categories[]`:** `id`, `name`, `img`.
- **`products[]`:**
  - חובה: `id`, `name`, `cat`, `price`, `img`.
  - אופציונלי: `compare` (מחיר לפני הנחה), `img2`, `color`, `badge`, `sizes[]`, `desc`.
- **סקשנים:** `lookbook[]`, `story{img,label,h,p,cta}`, `reviews[]{name,item,text,stars}`, `reviews_placeholder`, `perks[][2]`, `faq[][2]`, `footer`, `css` (תוספת CSS).
- **תמונות:** נתיב יחסי ל־`sites/`, או נתיב מלא. תמונות שאורי שולח שומרים ב־`sites/store-kit/assets/<brand>/`.

## כשאורי נותן נתונים אמיתיים
1. שומרים את התמונות ב־`sites/store-kit/assets/<brand>/`. כל קובץ מקבל שם קצר באנגלית, למשל `tee-black-1.jpg`.
2. מעתיקים את הדוגמה הקרובה ביותר ל־`stores/<brand>.json` וממלאים **רק עובדות שלו**: מחירים, מידות, משלוח, החזרות, וואטסאפ.
3. ביקורות:
   - יש ביקורות אמיתיות: שמים אותן ומגדירים `"reviews_placeholder": false`.
   - אין: מוחקים את `reviews`. לא ממציאים ביקורות לעסק אמיתי.
4. בונים, בודקים עם Playwright (גלישה לרוחב = 0, אין תמונות שבורות, הוספה לסל עובדת), מצלמים מחשב + נייד.
5. commit → PR → מיזוג ל־main, ושולחים לאורי לינק.

## שופיפיי (כשרוצים חנות אמיתית)
- מעלים מוצרים וקולקציות עם GraphQL (`productCreate`, `collectionCreate`). מעלים תמונות עם `fileCreate` מכתובת של GitHub Pages.
- את העיצוב מעבירים לסקשנים של Liquid כמו שעשינו ב־primejersey:
  - `sections/pj-*.liquid`;
  - `snippets/pj-card.liquid`;
  - `assets/pj.css` + `assets/pj.js`;
  - הכול שמור ב־`sites/primejersey/shopify/`.
- עובדים על **עותק טיוטה** של התבנית, ומפרסמים רק באישור מפורש של אורי.

## כללי תוכן (חובה)
- **בלי טקסט בגרדיאנט.** גרדיאנט מותר רק כהצללה על תמונה.
- **בלי טקסט שיווקי גנרי.** לא "איכות ללא פשרות" ולא "החוויה המושלמת". רק עובדות: בד, משקל, גזרה, מחיר, זמן משלוח.
- **טקסט קצר וקריא:** כותרת עד 5 מילים, תת־כותרת שורה אחת.
- דמו מקבל באנר "סקיצה לדוגמה · מוצרים, מחירים ותמונות להמחשה" ו־noindex. ביקורות לדוגמה מסומנות ככאלה.
- לא כותבים "רפליקה" או "1:1", ולא מציגים לוגו של מותג שהעסק לא מוכר באופן רשמי.
- דמו לעסק אמיתי במסגרת outreach: גם הכללים של סקיל `local-business-site` (מייל אחד, לינק, שורת הסרה, בלי מחיר).

## מאגר תמונות לסקיצות
כ־120 תמונות בגדים חופשיות כבר נמצאות בריפו:
- `sites/hamsin/img/`
- `sites/kav/img/`
- `sites/sheket/img/`

לבנות מהן סקיצות כשאין עדיין תמונות של העסק.
