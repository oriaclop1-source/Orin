/* KAV — product catalog. Edit here: prices, stock, images. */
window.KAV_CONFIG = {
  brand: 'KAV',
  currency: '₪',
  freeShipFrom: 300,
  shipPrice: 29,
  /* WhatsApp number for orders, international format without "+" (e.g. 972501234567).
     Empty = WhatsApp opens and lets the customer pick the chat. */
  whatsapp: '',
  coupons: { KAV10: 0.10 }
};

const S = (map) => Object.entries(map).map(([s, q]) => ({ s, q }));
const TEE = 'כותנה סרוקה 100%, 240 גרם. כביסה עד 30°, ייבוש על חבל. לא מתכווצת אחרי הכביסה הראשונה.';

window.KAV_CATS = [
  { id: 'tees', name: 'חולצות', img: 'tee-white-2' },
  { id: 'tops', name: 'עליוניות', img: 'crew' },
  { id: 'jackets', name: "ג'קטים", img: 'denim-jacket' },
  { id: 'pants', name: 'מכנסיים', img: 'chino' },
  { id: 'acc', name: 'אקססוריז', img: 'beanie' }
];

window.KAV_PRODUCTS = [
  { id: 'base-tee-white', name: 'טי בסיס — לבן', cat: 'tees', price: 119, imgs: ['tee-white', 'tee-white-2', 'tee-white-3'], color: 'לבן', hex: '#f4f2ee', tag: 'רב מכר',
    sizes: S({ XS: 4, S: 12, M: 20, L: 15, XL: 6, XXL: 0 }),
    desc: 'הטי שכל השאר בנוי סביבו. גזרה ישרה, כתפיים טיפה נשמטות, צווארון מצולע שלא מתרחב.', fabric: TEE },
  { id: 'heavy-tee-black', name: 'טי כבדה — שחור', cat: 'tees', price: 149, imgs: ['tee-black'], color: 'שחור', hex: '#151412', tag: 'חדש',
    sizes: S({ S: 8, M: 14, L: 9, XL: 3, XXL: 2 }),
    desc: 'גרסה עבה ומובנית של הטי שלנו, 280 גרם. נופלת ישר ושומרת צורה גם אחרי עשרות כביסות.', fabric: 'כותנה 100%, 280 גרם, צבועה בבגד. כביסה הפוכה עד 30°.' },
  { id: 'base-tee-mist', name: 'טי בסיס — ערפל', cat: 'tees', price: 119, imgs: ['tee-mist'], color: 'כחול ערפל', hex: '#b9c4cc',
    sizes: S({ XS: 2, S: 6, M: 9, L: 7, XL: 0 }),
    desc: 'אותו טי בסיס, בגוון כחול־אפור שקט שהולך עם ג׳ינס, צ׳ינו ושחור.', fabric: TEE },
  { id: 'tee-pack', name: 'שלישיית טי — בחירה', cat: 'tees', price: 299, was: 357, imgs: ['tee-pack'], color: '3 צבעים לבחירה', hex: 'linear-gradient(90deg,#8e1b1b 33%,#151412 33% 66%,#f4f2ee 66%)', tag: 'משתלם',
    sizes: S({ S: 10, M: 18, L: 14, XL: 8, XXL: 3 }),
    desc: 'שלוש טי בסיס במחיר של שתיים וחצי. את הצבעים בוחרים בהערות להזמנה: לבן, שחור, בורדו, נייבי או חרדל.', fabric: TEE },
  { id: 'pique-polo', name: 'פולו פיקה', cat: 'tees', price: 169, imgs: ['polo'], color: 'מרווה / אלמוג / אפור', hex: 'linear-gradient(90deg,#5fa7a0 33%,#f07b62 33% 66%,#9a9a96 66%)',
    sizes: S({ S: 5, M: 8, L: 8, XL: 4 }),
    desc: 'פולו מבד פיקה נושם עם צווארון רך. נראה מסודר בלי להתאמץ.', fabric: 'כותנה פיקה 100%, 220 גרם. כביסה עד 30°.' },

  { id: 'hoodie-grey', name: "קפוצ'ון — אפור מלאנז'", cat: 'tops', price: 289, imgs: ['hoodie'], color: "אפור מלאנז'", hex: '#a7a8a6', tag: 'רב מכר',
    sizes: S({ S: 6, M: 11, L: 10, XL: 5, XXL: 2 }),
    desc: "קפוצ'ון פליז מוברש מבפנים, ברדס כפול וכיס קנגורו עמוק. בלי שרוכים, בלי לוגו.", fabric: 'כותנה 80% / פוליאסטר ממוחזר 20%, 400 גרם.' },
  { id: 'crew-white', name: 'סווטשירט עגול — שמנת', cat: 'tops', price: 249, imgs: ['crew'], color: 'שמנת', hex: '#efebe2', tag: 'חדש',
    sizes: S({ XS: 3, S: 7, M: 9, L: 6, XL: 2 }),
    desc: 'סווטשירט צווארון עגול בגזרה רחבה מעט. שכבה ראשונה לחורף, שכבה עליונה לאביב.', fabric: 'כותנה 80% / פוליאסטר ממוחזר 20%, 360 גרם.' },
  { id: 'knit-orange', name: 'סוודר סרוג — כתום שרוף', cat: 'tops', price: 279, imgs: ['sweater'], color: 'כתום שרוף', hex: '#e4782c',
    sizes: S({ S: 4, M: 6, L: 0, XL: 2 }),
    desc: 'סריגה רכה בצבע שמדליק כל לוק אפור. גזרה קלאסית, שוליים מצולעים.', fabric: 'כותנה 70% / צמר 30%. כביסת יד או תוכנית צמר.' },

  { id: 'bomber-rust', name: "בומבר — חלודה", cat: 'jackets', price: 449, imgs: ['bomber'], color: 'חלודה', hex: '#b5603f', tag: 'חדש',
    sizes: S({ S: 3, M: 5, L: 4, XL: 1 }),
    desc: "ג'קט בומבר קל עם ריצ'רץ' מתכת וכיסים צדדיים. בדיוק לחורף הישראלי.", fabric: 'ניילון ממוחזר, בטנה פוליאסטר. ניקוי יבש או כביסה עדינה.' },
  { id: 'denim-jacket', name: "ג'קט ג'ינס — כהה", cat: 'jackets', price: 429, imgs: ['denim-jacket'], color: 'אינדיגו', hex: '#2c3e5c',
    sizes: S({ S: 2, M: 6, L: 5, XL: 3 }),
    desc: "ג'קט טראקר קלאסי מג'ינס 13 אונקיות, צווארון קורדרוי. מתרכך ומקבל אופי עם הזמן.", fabric: "ג'ינס כותנה 100%, 13oz. כביסה הפוכה, קרה." },
  { id: 'biker', name: "ג'קט אופנוענים — שחור", cat: 'jackets', price: 649, imgs: ['biker'], color: 'שחור', hex: '#151412',
    sizes: S({ S: 1, M: 3, L: 2, XL: 0 }),
    desc: "הקלאסיקה עם רוכסן אלכסוני וחגורה במותן. מעור טבעוני רך שלא מרגיש פלסטיק.", fabric: 'עור טבעוני (PU) על בסיס ויסקוזה. ניגוב במטלית לחה.' },

  { id: 'oxford-white', name: 'חולצה מכופתרת — לבן', cat: 'tees', price: 229, imgs: ['shirt'], color: 'לבן', hex: '#f6f6f3',
    sizes: S({ S: 4, M: 8, L: 7, XL: 3 }),
    desc: 'אוקספורד לבנה עם צווארון מכופתר. לבד, מעל טי, או מתחת לסוודר.', fabric: 'כותנה אוקספורד 100%. כביסה עד 40°, גיהוץ בחום בינוני.' },
  { id: 'chambray', name: "חולצת שמבריי", cat: 'tees', price: 249, imgs: ['denim-shirt'], color: 'כחול נקודות', hex: '#4b6d93',
    sizes: S({ S: 3, M: 5, L: 4, XL: 2 }),
    desc: "חולצה מבד שמבריי קל עם הדפס נקודות קטן. מרגישה כמו ג'ינס ונושמת כמו פשתן.", fabric: 'כותנה 100%, שמבריי. כביסה עד 30°.' },

  { id: 'chino-sand', name: "צ'ינו — חול", cat: 'pants', price: 269, imgs: ['chino'], color: 'חול', hex: '#b9a37f', tag: 'רב מכר',
    sizes: S({ 28: 3, 30: 8, 32: 10, 34: 6, 36: 2 }),
    desc: "צ'ינו בגזרה צרה עם קצת גמישות, שוליים מעט מקוצרים. הולך עם כל טי בחנות.", fabric: 'כותנה 98% / אלסטן 2%. כביסה עד 30°.' },
  { id: 'jeans-wide', name: "ג'ינס רחב — כחול עמוק", cat: 'pants', price: 329, imgs: ['jeans-wide'], color: 'כחול עמוק', hex: '#1f2a3d', tag: 'חדש',
    sizes: S({ 28: 2, 30: 5, 32: 6, 34: 4, 36: 1 }),
    desc: "ג'ינס רחב וישר מהמותן עד הקרסול. ג'ינס קשיח שמתרכך תוך כמה שבועות.", fabric: "ג'ינס כותנה 100%, 14oz. כביסה הפוכה, קרה." },
  { id: 'jeans-light', name: "ג'ינס צר — בהיר", cat: 'pants', price: 299, imgs: ['jeans-light'], color: 'כחול בהיר', hex: '#9db6d1',
    sizes: S({ 26: 3, 28: 6, 30: 7, 32: 4 }),
    desc: "ג'ינס צר עם מותן גבוה ושטיפה בהירה. נמתח איתך ולא מאבד צורה.", fabric: "כותנה 92% / פוליאסטר 6% / אלסטן 2%." },
  { id: 'jogger-rose', name: "ג'וגר — ורוד עתיק", cat: 'pants', price: 229, imgs: ['jogger'], color: 'ורוד עתיק', hex: '#d9a99c',
    sizes: S({ XS: 3, S: 5, M: 6, L: 3 }),
    desc: "ג'וגר מבד זורם עם כיסים קדמיים ושוליים מכווצים. נוח כמו טרנינג, נראה כמו מכנס.", fabric: 'ויסקוזה 95% / אלסטן 5%. כביסה עדינה.' },

  { id: 'cap-white', name: 'כובע מצחייה — לבן', cat: 'acc', price: 89, imgs: ['cap'], color: 'לבן', hex: '#f4f2ee',
    sizes: S({ 'מידה אחת': 25 }),
    desc: 'כובע חמישה פאנלים עם רשת מאחור וסוגר מתכוונן. בלי לוגו, רק צורה טובה.', fabric: 'כותנה / רשת פוליאסטר.' },
  { id: 'beanie', name: 'כובע גרב', cat: 'acc', price: 79, imgs: ['beanie'], color: 'שחור / ורוד / חרדל', hex: 'linear-gradient(90deg,#151412 33%,#e8a9b0 33% 66%,#e9c341 66%)',
    sizes: S({ 'מידה אחת': 40 }),
    desc: 'כובע גרב סרוג עם קיפול כפול. את הצבע בוחרים בהערות להזמנה.', fabric: 'אקריליק רך 100%.' },
  { id: 'backpack', name: 'תיק גב יומי — נייבי', cat: 'acc', price: 249, imgs: ['backpack'], color: 'נייבי', hex: '#25304a',
    sizes: S({ 'מידה אחת': 12 }),
    desc: 'תיק גב 20 ליטר עם תא מרופד למחשב עד 15", כיס קדמי ובד דוחה מים.', fabric: 'פוליאסטר ממוחזר דוחה מים.' }
];
