# אולפני ראובן — האתר האמיתי (Netlify)

- כתובת: https://reuven-studios.netlify.app (Netlify site id `39e615a9-0425-4b41-8980-aaac0116f7ba`)
- דף הבית נבנה מהדמו: `python3 sites/demo/_orbit_real.py reuven-studios && python3 clients/reuven-studios/build.py`
- גלריית לקוחות: `/gallery/` (קוד בן 6 תווים) · ניהול לראובן: `/admin/` (לא מקושר מהאתר)
- שרת: `netlify/functions/api.mjs` (Netlify Functions + Netlify Blobs). תמונות נשמרות בשני גדלים (700px ו־2048px).
- סודות: `netlify/lib/secrets.mjs` לא נמצא בגיט. לפני deploy ממכונה חדשה — להעתיק מ־`secrets.example.mjs`.
  אחרי שראובן משנה סיסמה באזור הניהול, הסיסמה נשמרת ב־Blobs והסיסמה בקובץ כבר לא משנה. SECRET חדש רק מנתק את המחוברים.
- deploy: כלי Netlify `deploy-site` → מריצים את פקודת ה־npx שהוא נותן מתוך התיקייה הזו.
