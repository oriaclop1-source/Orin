/* Smart quote assistant for v4 demos.
   Rule-based: free text is matched against keywords, choices adjust a price range.
   Prices are illustrative demo ranges — each business sets its own before going live. */
(function () {
  var B = window.BIZ || {};
  var G = "['׳]";
  // ---------- per-trade configs ----------
  var CFG = {
    garage: {
      title: 'כמה יעלה התיקון?', ph: 'למשל: יש רעש חריקה כשאני בולם, מאזדה 3 משנת 2016',
      main: { q: 'מה קורה לרכב?', opts: [
        { t: 'טיפול תקופתי', kw: 'טיפול|10,?000|15,?000|קילומטר|החלפת שמן|שמן', lo: 450, hi: 950, time: '2–3 שעות', inc: 'שמן, מסננים ובדיקה כללית' },
        { t: 'בלמים / חריקות', kw: 'בלמ|בולם|רפיד|דיסק|חורק|חריק|עוצר', lo: 350, hi: 900, time: '1–2 שעות', inc: 'רפידות ובדיקת דיסקים' },
        { t: 'הרכב לא מניע', kw: 'לא מניע|לא נדלק|מצבר|מתנע|סטרטר|קליק', lo: 350, hi: 1100, time: '30 דק׳–שעתיים', inc: 'בדיקת מצבר, מתנע וטעינה' },
        { t: 'המזגן לא מקרר', kw: 'מזגן|מיזוג|לא מקרר|חם באוטו|גז', lo: 250, hi: 750, time: '1–2 שעות', inc: 'בדיקת דליפות ומילוי גז' },
        { t: 'נורת מנוע / תקלה', kw: 'נורה|נורת|צ׳ק|צק|check|אבחון|סורק|מהבהב|תקלה', lo: 150, hi: 400, time: 'כשעה', inc: 'אבחון ממוחשב. התיקון לפי מה שנמצא', diag: 1 },
        { t: 'רעשים / מתלים', kw: 'רעש|דפיק|טרטור|מתלה|בולמי זעזוע|הגה רוטט|רוטט|פרונט', lo: 400, hi: 1600, time: '2–4 שעות', inc: 'אבחון והחלפת חלקים לפי הצורך' },
        { t: 'גיר מחליק / מכה', kw: 'גיר|הילוך|מחליק|מכה|קופץ|CVT|DSG', lo: 250, hi: 600, time: 'כשעה', inc: 'בדיקת גיר ממוחשבת. שיפוץ לפי ממצא', diag: 1 },
        { t: 'בעיית חשמל / טעינה', kw: 'חשמל|אלטרנטור|דינמו|טעינה|נורות|פנסים', lo: 450, hi: 1400, time: '1–3 שעות', inc: 'איתור תקלה ותיקון' },
        { t: 'הכנה לטסט', kw: 'טסט|רישוי|מבחן', lo: 250, hi: 600, time: '1–2 שעות', inc: 'בדיקה מקיפה ותיקונים קלים' },
        { t: 'בדיקה לפני קנייה', kw: 'לפני קני|קונה רכב|יד שני|בדיקת רכב', lo: 350, hi: 650, time: 'כשעה וחצי', inc: 'בדיקה מקיפה ודו״ח' }
      ] },
      mods: [
        { q: 'סוג הרכב', opts: [
          { t: 'קטן', m: .9, kw: 'קטן|פיקנטו|i10|יאריס|ספארק|מיקרה' },
          { t: 'משפחתי', m: 1, kw: 'משפחתי|מאזדה 3|קורולה|אלנטרה|סיוויק|אוקטביה|i30|גולף' },
          { t: 'ג׳יפ / SUV', m: 1.25, kw: 'ג׳יפ|גיפ|ג\'יפ|SUV|קרוסאובר|ראב|טוסון|ספורטאז|קשקאי' },
          { t: 'היברידי / יוקרה', m: 1.4, kw: 'היברי|חשמלי|טסלה|ב\\.?מ\\.?וו|BMW|מרצדס|אאודי|לקסוס' },
          { t: 'מסחרי', m: 1.2, kw: 'מסחרי|טנדר|ואן|משאית' }
        ] },
        { q: 'שנת ייצור', opts: [
          { t: 'עד 2012', m: .95, kw: '(19|200)\\d|201[0-2]' },
          { t: '2013–2019', m: 1, kw: '201[3-9]' },
          { t: '2020 ומעלה', m: 1.1, kw: '202\\d' }
        ] }
      ]
    },

    ac: {
      title: 'מה קורה עם המזגן?', ph: 'למשל: המזגן בסלון מטפטף מים ולא מקרר כמו פעם',
      main: { q: 'מה צריך?', opts: [
        { t: 'לא מקרר / לא מחמם', kw: 'לא מקרר|לא מחמם|חלש|חם|קר|לא קר', lo: 250, hi: 650, time: '1–2 שעות', inc: 'אבחון, בדיקת לחצים ותיקון' },
        { t: 'מטפטף מים', kw: 'מטפטף|טפטוף|נוזל|מים|דולף', lo: 200, hi: 450, time: 'כשעה', inc: 'פתיחת ניקוז וניקוי' },
        { t: 'לא נדלק / קוד שגיאה', kw: 'לא נדלק|לא עובד|מהבהב|שגיאה|קוד|שלט|כבה', lo: 250, hi: 750, time: '1–2 שעות', inc: 'אבחון ותיקון כרטיס/רכיב' },
        { t: 'רעש או ריח', kw: 'רעש|ריח|רועש|מסריח|זמזום', lo: 200, hi: 500, time: 'כשעה', inc: 'בדיקה, ניקוי וחיזוק' },
        { t: 'ניקוי וחיטוי', kw: 'ניקוי|חיטוי|טיפול|אבק|פילטר|סינון', lo: 200, hi: 350, time: 'כשעה ליחידה', inc: 'ניקוי יסודי, חיטוי ופילטרים' },
        { t: 'מילוי גז', kw: 'גז', lo: 300, hi: 650, time: 'כשעה', inc: 'בדיקת דליפה ומילוי' },
        { t: 'התקנת מזגן חדש', kw: 'התקנ|התקי|להתקין|חדש|לקנות|איזה מזגן|כמה כוח|BTU|כ״ס|כוח סוס', lo: 650, hi: 1300, time: '3–5 שעות', inc: 'התקנה סטנדרטית עד 3 מ׳ צנרת', size: 1 },
        { t: 'פירוק והרכבה (מעבר דירה)', kw: 'פירוק|הרכבה|מעבר|עוברים|להעביר', lo: 700, hi: 1400, time: 'חצי יום', inc: 'פירוק, שמירת גז והרכבה' }
      ] },
      mods: [
        { q: 'סוג המערכת', opts: [
          { t: 'מזגן עילי', m: 1, kw: 'עילי|קיר|חדר שינה|סלון' },
          { t: 'מיני מרכזי', m: 1.6, kw: 'מיני מרכזי|מיני-מרכזי|תעלות' },
          { t: 'מרכזי / VRF', m: 0, kw: 'מרכזי|VRF|VRV|צ׳ילר|צילר|בניין|משרד', survey: 1 }
        ] }
      ],
      num: { q: 'גודל החדר', unit: 'מ״ר', min: 8, max: 60, def: 16, when: 'size' }
    },

    heat: {
      title: 'מה צריך בבית?', ph: 'למשל: אין מים חמים בבוקר, הדוד בן 12 שנה',
      main: { q: 'במה מדובר?', opts: [
        { t: 'אין מים חמים', kw: 'אין מים חמים|מים קרים|לא מחמם|גוף חימום|טרמוסטט', lo: 250, hi: 650, time: '1–2 שעות', inc: 'בדיקה והחלפת גוף חימום/טרמוסטט' },
        { t: 'הדוד דולף', kw: 'דוד|דולף|נוזל|טפטוף', lo: 300, hi: 900, time: '1–3 שעות', inc: 'איתור ותיקון. לפעמים עדיף להחליף' },
        { t: 'החלפת דוד / קולטים', kw: 'החלפ|דוד חדש|קולט|קולטים|ישן', lo: 2200, hi: 4200, time: 'חצי יום', inc: 'דוד, התקנה ופינוי הישן' },
        { t: 'משאבת חום', kw: 'משאב|חיסכון|חשבון חשמל', lo: 6500, hi: 12000, time: 'יום עבודה', inc: 'ייעוץ, מערכת והתקנה', survey: 1 },
        { t: 'חימום תת־רצפתי', kw: 'רצפ|תת|חימום בבית|הסקה', lo: 0, hi: 0, time: '—', inc: 'תכנון לפי שטח הבית', survey: 1 },
        { t: 'מזגן', kw: 'מזגן|מיזוג|לא מקרר', lo: 250, hi: 650, time: '1–2 שעות', inc: 'אבחון ותיקון' }
      ] },
      mods: [
        { q: 'סוג הבית', opts: [
          { t: 'דירה', m: 1, kw: 'דירה|קומה' }, { t: 'בית פרטי', m: 1.15, kw: 'בית פרטי|וילה|קוטג' }
        ] }
      ]
    },

    appliance: {
      title: 'מה התקלקל?', ph: 'למשל: המקרר מקפיא למטה אבל למעלה חם',
      main: { q: 'איזה מכשיר?', opts: [
        { t: 'מקרר לא מקרר', kw: 'מקרר|מקפיא|קרח|לא קר|פריזר', lo: 250, hi: 750, time: '1–2 שעות', inc: 'אבחון ותיקון בבית' },
        { t: 'מכונת כביסה', kw: 'כביסה|מסחרר|סחיטה|ניקוז|תוף', lo: 250, hi: 650, time: '1–2 שעות', inc: 'אבחון ותיקון בבית' },
        { t: 'מדיח כלים', kw: 'מדיח|כלים', lo: 250, hi: 600, time: '1–2 שעות', inc: 'אבחון ותיקון בבית' },
        { t: 'תנור / כיריים', kw: 'תנור|כיריים|אפייה|לא מחמם', lo: 250, hi: 650, time: '1–2 שעות', inc: 'אבחון ותיקון בבית' },
        { t: 'מזגן', kw: 'מזגן|מיזוג', lo: 250, hi: 650, time: '1–2 שעות', inc: 'אבחון ותיקון' }
      ] },
      mods: [
        { q: 'הנחת פנסיונרים', opts: [ { t: 'לא', m: 1 }, { t: 'כן, אני פנסיונר/ית', m: .8, kw: 'פנסיונר|פנסיה|גמלאי' } ], only: 'pension' }
      ]
    },

    lock: {
      title: 'מה קרה?', ph: 'למשל: טרקתי את הדלת והמפתח בפנים, עכשיו בלילה',
      main: { q: 'במה מדובר?', opts: [
        { t: 'נעול בחוץ', kw: 'נעול|ננעל|טרקתי|נטרק|בחוץ|נשאר בפנים|פריצת דלת|לפרוץ', lo: 250, hi: 450, time: 'הגעה מהירה, פתיחה בדקות', inc: 'פתיחה בלי נזק ככל שאפשר' },
        { t: 'החלפת צילינדר', kw: 'צילינדר|מנעול חדש|החלפת מנעול|איבדתי|אבד|גנבו', lo: 250, hi: 550, time: 'כ־30 דק׳', inc: 'צילינדר והתקנה' },
        { t: 'פריצה לרכב', kw: 'רכב|אוטו|מכונית', lo: 250, hi: 450, time: 'כ־30 דק׳', inc: 'פתיחה בלי נזק' },
        { t: 'מפתח / שלט לרכב', kw: 'מפתח לרכב|שלט|קוד|אימובילייזר|שכפול', lo: 200, hi: 900, time: '30–60 דק׳', inc: 'שכפול וקידוד' },
        { t: 'מנעול חכם', kw: 'חכם|דיגיטלי|קוד|טביעת', lo: 900, hi: 1900, time: '1–2 שעות', inc: 'מנעול והתקנה' },
        { t: 'כספת', kw: 'כספת', lo: 400, hi: 1200, time: '1–2 שעות', inc: 'פתיחה ותיקון' }
      ] },
      mods: [
        { q: 'מתי?', opts: [
          { t: 'שעות היום', m: 1, kw: 'בוקר|צהריים|עכשיו ביום' },
          { t: 'ערב / לילה', m: 1.4, kw: 'לילה|ערב|מאוחר|חצות' },
          { t: 'שבת / חג', m: 1.6, kw: 'שבת|חג|ערב חג' }
        ] },
        { q: 'סוג הדלת', opts: [ { t: 'רגילה', m: 1 }, { t: 'פלדלת / רב־בריח', m: 1.2, kw: 'פלדלת|רב בריח|רב-בריח|ביטחון' } ] }
      ]
    },

    moving: {
      title: 'כמה תעלה ההובלה?', ph: 'למשל: דירת 4 חדרים בקומה 3 בלי מעלית, לקריות',
      main: { q: 'גודל הדירה', opts: [
        { t: '1–2 חדרים', kw: '(1|2|שני|שתי|חד) ?חד|סטודיו|יחידת דיור', lo: 1400, hi: 2400, crew: 'משאית קטנה + 2 מובילים', time: '3–4 שעות' },
        { t: '3 חדרים', kw: '(3|שלוש|שלושה) ?חד', lo: 2300, hi: 3800, crew: 'משאית + 3 מובילים', time: '4–6 שעות' },
        { t: '4 חדרים', kw: '(4|ארבע|ארבעה) ?חד', lo: 3200, hi: 5200, crew: 'משאית גדולה + 4 מובילים', time: '5–7 שעות' },
        { t: '5 חדרים ומעלה', kw: '(5|6|חמש|שש) ?חד|בית פרטי|וילה|קוטג', lo: 4500, hi: 7800, crew: '2 משאיות / משאית גדולה + 5 מובילים', time: 'יום עבודה' },
        { t: 'משרד / עסק', kw: 'משרד|עסק|מפעל|חנות', lo: 0, hi: 0, crew: 'לפי סקר', time: 'לפי היקף', survey: 1 }
      ] },
      mods: [
        { q: 'קומות בלי מעלית (בשני הצדדים יחד)', opts: [
          { t: 'יש מעלית', add: 0, kw: 'יש מעלית|עם מעלית|קרקע' }, { t: '1–2', add: 300, kw: 'קומה (1|2|א|ב)' }, { t: '3–4', add: 650, kw: 'קומה (3|4|ג|ד)|בלי מעלית' }, { t: '5+', add: 1100, kw: 'קומה ([5-9])' }
        ] },
        { q: 'מרחק', opts: [
          { t: 'באותה עיר', m: 1, kw: 'באותה עיר|באותה שכונה|קרוב' }, { t: 'עד 30 ק״מ', m: 1.15, kw: 'לקריות|לחיפה|ליד' }, { t: '30–100 ק״מ', m: 1.4, kw: 'למרכז|לתל אביב|לירושלים' }, { t: 'מעל 100 ק״מ', m: 1.8, kw: 'לאילת|לדרום|לבאר שבע' }
        ] },
        { q: 'אריזה', opts: [ { t: 'אורזים לבד', m: 1 }, { t: 'אריזה חלקית', m: 1.2, kw: 'עזרה באריזה|חלקית' }, { t: 'אריזה מלאה', m: 1.4, kw: 'אריזה מלאה|יארזו|תארזו|הכל' } ] },
        { q: 'פריטים כבדים', opts: [ { t: 'אין', add: 0 }, { t: 'פסנתר / כספת', add: 700, kw: 'פסנתר|כספת' }, { t: 'צריך מנוף', add: 900, kw: 'מנוף|חלון|מרפסת' } ] }
      ]
    },

    roof: {
      title: 'כמה יעלה האיטום?', ph: 'למשל: גג בטון של 80 מ״ר, יש נזילה בחורף בחדר השינה',
      main: { q: 'מה צריך לאטום?', opts: [
        { t: 'גג בטון — יריעות', kw: 'גג|בטון|שטוח|יריע|ביטומ|זפת', rate: [90, 150], min: 2500, time: '1–3 ימים', inc: 'ניקוי, פריימר, יריעות ובדיקת הצפה' },
        { t: 'גג — ציפוי אקרילי/פוליאוריטן', kw: 'ציפוי|אקריל|פוליאורי|לבן|ריסוס', rate: [70, 130], min: 2000, time: '1–2 ימים', inc: 'ניקוי, תיקוני סדקים וציפוי' },
        { t: 'גג רעפים', kw: 'רעפ|רעף|גג משופע', rate: [120, 260], min: 3000, time: '1–3 ימים', inc: 'החלפת רעפים שבורים, איטום ובידוד' },
        { t: 'מרפסת', kw: 'מרפסת|ריצוף|אריחים', rate: [180, 320], min: 3500, time: '2–4 ימים', inc: 'פירוק, איטום ובדיקת הצפה לפני ריצוף' },
        { t: 'קיר חיצוני', kw: 'קיר|רטיבות בקיר|עובש|חוץ|חזית', rate: [90, 190], min: 2500, time: '1–3 ימים', inc: 'איטום חיצוני, לפעמים בסנפלינג' }
      ] },
      mods: [
        { q: 'מצב היום', opts: [
          { t: 'מונע — אין נזילה', m: .9, kw: 'מונע|לפני החורף|אין נזילה' },
          { t: 'יש נזילה', m: 1.12, kw: 'נזיל|דולף|טפטוף|רטוב|כתם' },
          { t: 'צריך פירוק שכבה ישנה', m: 1.35, kw: 'פירוק|ישן|מתקלף|בועות' }
        ] }
      ],
      num: { q: 'שטח משוער', unit: 'מ״ר', min: 10, max: 400, def: 60, always: 1 }
    },

    plumb: {
      title: 'מה הבעיה?', ph: 'למשל: יש כתם רטיבות בתקרה של האמבטיה וחשבון המים קפץ',
      main: { q: 'במה מדובר?', opts: [
        { t: 'כתם רטיבות בקיר/תקרה', kw: 'כתם|רטיב|תקרה|קיר|עובש|שכן|מטפטף מלמעלה', lo: 650, hi: 1300, time: '1–3 שעות', inc: 'איתור במצלמה תרמית/אקוסטית ודו״ח' },
        { t: 'חשבון מים גבוה', kw: 'חשבון|מונה|שעון מים|קפץ', lo: 600, hi: 1200, time: '1–3 שעות', inc: 'איתור נזילה סמויה בלי הרס' },
        { t: 'סתימה בכיור/אסלה', kw: 'סתימ|סתום|אסלה|כיור|מקלחת|לא יורד|ניקוז', lo: 250, hi: 550, time: 'כשעה', inc: 'פתיחה במכשיר מקצועי' },
        { t: 'סתימה ראשית / ביוב', kw: 'ביוב|ראשית|שוחה|מצוף|הצפה|ריח ביוב', lo: 450, hi: 1000, time: '1–2 שעות', inc: 'פתיחה בלחץ מים / קפיץ' },
        { t: 'פיצוץ צנרת', kw: 'פיצוץ|פרץ|שפריץ|צינור|צנרת', lo: 450, hi: 1500, time: '1–3 שעות', inc: 'סגירה, תיקון והחלפת קטע' },
        { t: 'ברז / כלים סניטריים', kw: 'ברז|מטפטף|ניאגרה|מיכל הדחה|סוללה|כיור חדש', lo: 200, hi: 500, time: 'כשעה', inc: 'החלפה או תיקון' }
      ] },
      mods: [
        { q: 'כמה דחוף?', opts: [
          { t: 'השבוע', m: 1, kw: 'השבוע|לא דחוף' },
          { t: 'היום, עכשיו', m: 1.25, kw: 'דחוף|עכשיו|מיד|הצפה|מציף' }
        ] }
      ]
    },

    pest: {
      title: 'מה צריך להדביר?', ph: 'למשל: ג׳וקים במטבח, דירת 4 חדרים, יש ילדים קטנים',
      main: { q: 'איזה מזיק?', opts: [
        { t: 'ג׳וקים', kw: 'ג׳וק|גוק|ג\'וק|תיקן|תיקנים', lo: 250, hi: 450, time: 'כשעה', inc: 'ריסוס או ג׳ל + אחריות לפי סוג הטיפול' },
        { t: 'נמלים', kw: 'נמל', lo: 250, hi: 420, time: 'כשעה', inc: 'טיפול ממוקד, אפשרות ירוקה' },
        { t: 'מכרסמים', kw: 'עכבר|עכברוש|חולד|מכרס', lo: 450, hi: 950, time: '2–3 ביקורים', inc: 'מלכודות, תחנות האכלה וסגירת פתחים' },
        { t: 'פשפש המיטה', kw: 'פשפש|עקיצות|מיטה', lo: 700, hi: 1600, time: '2 טיפולים', inc: 'טיפול יסודי וחזרה' },
        { t: 'טרמיטים', kw: 'טרמיט|עץ|נמלה לבנה', lo: 1200, hi: 3500, time: 'לפי היקף', inc: 'בדיקה וטיפול' },
        { t: 'פרעושים / קרציות', kw: 'פרעוש|קרצי|כלב|חתול', lo: 300, hi: 550, time: 'כשעה', inc: 'ריסוס בית וחצר' }
      ] },
      mods: [
        { q: 'גודל הנכס', opts: [
          { t: 'עד 3 חדרים', m: 1, kw: '(1|2|3) ?חד' }, { t: '4–5 חדרים', m: 1.25, kw: '(4|5) ?חד' }, { t: 'בית פרטי', m: 1.6, kw: 'בית פרטי|וילה|חצר|קוטג' }, { t: 'עסק / מסעדה', m: 1.8, kw: 'עסק|מסעד|קפה|מטבח מסחרי|משרד' }
        ] }
      ]
    }
  };

  var cfg = CFG[B.kind];
  var root = document.getElementById('smart');
  if (!cfg || !root) return;
  if (B.pension) { } else cfg.mods = cfg.mods.filter(function (m) { return m.only !== 'pension'; });

  var st = { main: -1, mods: cfg.mods.map(function () { return 0; }), num: cfg.num ? cfg.num.def : 0 };
  var sel = function (s) { return root.querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  // ---------- UI ----------
  var html = '<div class="sm-in"><label class="sm-q" for="smText"><span>תארו במילים שלכם</span><em>העוזר יזהה לבד</em></label>' +
    '<div class="sm-txt"><textarea id="smText" rows="2" placeholder="' + esc(cfg.ph) + '"></textarea></div>' +
    '<div class="sm-det" id="smDet" aria-live="polite"></div>' +
    '<fieldset><legend class="sm-q"><span>' + cfg.main.q + '</span></legend><div class="sm-ch" data-g="main">' +
    cfg.main.opts.map(function (o, i) { return '<button type="button" data-i="' + i + '">' + o.t + '</button>'; }).join('') + '</div></fieldset>';
  if (cfg.num) {
    html += '<fieldset class="sm-num" id="smNum"' + (cfg.num.always ? '' : ' hidden') + '><legend class="sm-q"><span>' + cfg.num.q + '</span><b id="smNumV">' + cfg.num.def + ' ' + cfg.num.unit + '</b></legend>' +
      '<input type="range" id="smRange" min="' + cfg.num.min + '" max="' + cfg.num.max + '" value="' + cfg.num.def + '" step="1" aria-label="' + cfg.num.q + '"></fieldset>';
  }
  cfg.mods.forEach(function (m, j) {
    html += '<fieldset><legend class="sm-q"><span>' + m.q + '</span></legend><div class="sm-ch" data-g="' + j + '">' +
      m.opts.map(function (o, i) { return '<button type="button" data-i="' + i + '"' + (i === 0 ? ' aria-pressed="true"' : '') + '>' + o.t + '</button>'; }).join('') + '</div></fieldset>';
  });
  html += '</div><div class="sm-out" id="smOut"></div>';
  root.innerHTML = html;

  root.addEventListener('click', function (e) {
    var b = e.target.closest('.sm-ch button'); if (!b) return;
    var g = b.parentNode.dataset.g, i = +b.dataset.i;
    if (g === 'main') st.main = i; else st.mods[+g] = i;
    paint(); calc();
  });
  var rg = sel('#smRange');
  if (rg) rg.addEventListener('input', function () { st.num = +rg.value; sel('#smNumV').textContent = st.num + ' ' + cfg.num.unit; calc(); });

  // ---------- free-text understanding ----------
  var tmr, ta = sel('#smText'), det = sel('#smDet');
  function rx(k) { try { return new RegExp(k, 'i'); } catch (e) { return null; } }
  ta.addEventListener('input', function () {
    clearTimeout(tmr);
    var v = ta.value.trim();
    if (v.length < 3) { det.innerHTML = ''; return; }
    det.innerHTML = '<span class="sm-think"><i></i><i></i><i></i></span>';
    tmr = setTimeout(function () { understand(v); }, 650);
  });
  function understand(v) {
    var found = [];
    var best = -1, bestLen = 0;
    cfg.main.opts.forEach(function (o, i) {
      var r = o.kw && rx(o.kw), m = r && v.match(r);
      if (m && m[0].length > bestLen) { best = i; bestLen = m[0].length; }
    });
    if (best > -1) { st.main = best; found.push(cfg.main.opts[best].t); }
    cfg.mods.forEach(function (md, j) {
      var bi = -1, bl = 0;
      md.opts.forEach(function (o, i) { var r = o.kw && rx(o.kw), mm = r && v.match(r); if (mm && mm[0].length > bl) { bi = i; bl = mm[0].length; } });
      if (bi > -1) { st.mods[j] = bi; found.push(md.opts[bi].t); }
    });
    if (cfg.num) {
      var n = v.match(/(\d{1,3})\s*(מ״ר|מ"ר|מטר|מ'ר|מר\b)/);
      if (n) { st.num = Math.max(cfg.num.min, Math.min(cfg.num.max, +n[1])); if (rg) { rg.value = st.num; sel('#smNumV').textContent = st.num + ' ' + cfg.num.unit; } found.push(st.num + ' ' + cfg.num.unit); }
    }
    det.innerHTML = found.length
      ? '<span class="sm-ok">זיהינו:</span> ' + found.map(function (f) { return '<b>' + esc(f) + '</b>'; }).join('')
      : '<span class="sm-no">לא בטוחים שהבנו. בחרו מהאפשרויות למטה, או פשוט התקשרו.</span>';
    paint(); calc();
  }

  function paint() {
    root.querySelectorAll('.sm-ch').forEach(function (c) {
      var g = c.dataset.g, cur = g === 'main' ? st.main : st.mods[+g];
      c.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.i === cur ? 'true' : 'false'); });
    });
    var nf = sel('#smNum');
    if (nf && !cfg.num.always) { var o = cfg.main.opts[st.main]; nf.hidden = !(o && o[cfg.num.when]); }
  }

  // ---------- pricing ----------
  var r50 = function (x) { return Math.round(x / 50) * 50; };
  var fmt = function (x) { return '₪' + x.toLocaleString('he-IL'); };
  function btu(m2) {
    var t = [[12, '9,000 BTU (1 כ״ס)'], [18, '12,000 BTU (1.25 כ״ס)'], [25, '18,000 BTU (2 כ״ס)'], [35, '24,000 BTU (2.5 כ״ס)']];
    for (var i = 0; i < t.length; i++) if (m2 <= t[i][0]) return t[i][1];
    return 'מיני מרכזי — מומלץ סקר בבית';
  }
  var prev = [0, 0];
  function calc() {
    var out = sel('#smOut');
    var o = cfg.main.opts[st.main];
    if (!o) {
      out.innerHTML = '<div class="sm-empty"><span class="sm-big">₪ — —</span><p>כתבו מה קרה או בחרו אפשרות, וההערכה תופיע כאן.</p></div>';
      return;
    }
    var m = 1, add = 0, survey = !!o.survey, lines = [], picks = [o.t];
    cfg.mods.forEach(function (md, j) {
      var x = md.opts[st.mods[j]];
      if (x.m === 0 || x.survey) survey = true;
      if (x.m) m *= x.m; if (x.add) add += x.add;
      picks.push(md.q + ': ' + x.t);
    });
    var lo, hi;
    if (o.rate) {
      lo = Math.max(o.min, st.num * o.rate[0] * m); hi = Math.max(o.min * 1.3, st.num * o.rate[1] * m);
      picks.push('שטח: ' + st.num + ' מ״ר');
    } else { lo = o.lo * m + add; hi = o.hi * m + add * 1.3; }
    lo = r50(lo); hi = r50(hi);
    if (o.time) lines.push(['זמן משוער', o.time]);
    if (o.crew) lines.push(['צוות', o.crew]);
    if (o.inc) lines.push(['מה כלול בדרך כלל', o.inc]);
    if (cfg.num && o[cfg.num.when]) { var rec = btu(st.num); lines.unshift(['מזגן מתאים ל־' + st.num + ' מ״ר', rec]); picks.push('חדר: ' + st.num + ' מ״ר'); }
    if (o.diag) lines.push(['שימו לב', 'זה מחיר האבחון. אחריו מקבלים הצעה מסודרת לתיקון, ומחליטים.']);

    var priceHTML = survey
      ? '<span class="sm-big sm-sv">בהצעה אישית</span><p class="sm-sub">עבודה כזו מתמחרים אחרי סקר קצר במקום.</p>'
      : '<span class="sm-big"><b id="smLo">' + fmt(lo) + '</b><i>–</i><b id="smHi">' + fmt(hi) + '</b></span><p class="sm-sub">כולל מע״מ · הערכה ראשונית</p>';
    var summary = picks.join(' · ');
    var msg = 'שלום ' + B.name + ', הגעתי מהאתר.\n' + picks.join('\n') + (survey ? '' : '\nהערכה באתר: ' + fmt(lo) + '–' + fmt(hi)) + '\nאשמח לתאם.';
    var acts = (B.wa ? '<a class="btn" target="_blank" rel="noopener" href="' + B.wa + '?text=' + encodeURIComponent(msg) + '">' + (B.waIc || '') + 'שליחת הפרטים בוואטסאפ</a>' : '') +
      '<a class="btn ' + (B.wa ? 'line' : '') + '" href="tel:' + B.tel + '">' + (B.telIc || '') + 'להתקשר ולתאם</a>' +
      (B.wa ? '' : '<button type="button" class="btn line" id="smCopy">העתקת הסיכום</button>');
    out.innerHTML = '<div class="sm-res"><span class="sm-ey">הערכה ראשונית · ' + esc(o.t) + '</span>' + priceHTML +
      '<dl>' + lines.map(function (l) { return '<div><dt>' + l[0] + '</dt><dd>' + l[1] + '</dd></div>'; }).join('') + '</dl>' +
      '<div class="sm-acts">' + acts + '</div>' +
      '<p class="sm-fine">טווחי המחירים בדמו הם להמחשה. ' + esc(B.name) + ' יגדיר את המחירים האמיתיים, והמחיר הסופי נקבע רק אחרי בדיקה.</p></div>';
    if (!survey) count(lo, hi);
    var cp = sel('#smCopy');
    if (cp) cp.onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(msg) : Promise.reject()).then(function () { cp.textContent = 'הועתק ✓'; }, function () { cp.textContent = summary; }); };
  }
  function count(lo, hi) {
    var a = sel('#smLo'), b = sel('#smHi'), s = performance.now(), p0 = prev.slice();
    prev = [lo, hi];
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    (function f(t) {
      var k = Math.min(1, (t - s) / 700), e = 1 - Math.pow(1 - k, 3);
      a.textContent = fmt(r50(p0[0] + (lo - p0[0]) * e)); b.textContent = fmt(r50(p0[1] + (hi - p0[1]) * e));
      if (k < 1) requestAnimationFrame(f);
    })(s);
  }
  paint(); calc();
})();
