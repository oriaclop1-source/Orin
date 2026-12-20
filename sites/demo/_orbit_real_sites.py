# Batch 3 (20.12.2026) — WhatsApp-only leads, ORBIT look. Facts only from sites/leads/batch-2026-12-20b.md.
PI = 3.14159
T = 2 * PI
GLOW5 = lambda a, b, c, d: [a, b, c, d, None]

FAQ_Q = ('How do I get a quote?', 'Pick what you need above and send it on WhatsApp. Add a photo if you have one.')

GLASSES_KD = [[.22, -.55, .05, .8, .08, .9], [.04, 0, 0, 1.15, 0, 1.12], [.08, -1.15, 0, -1.15, 0, 1.05], [.18, .95, 0, .4, -.05, .78], [.22, -.55 + T, .05, 0, .25, .95]]
GLASSES_KM = [[.22, -.55, .05, 0, .95, .62], [.04, 0, 0, 0, 1.05, .7], [.08, -1.15, 0, 0, 1.05, .66], [-.85, .35, 0, 0, 1.0, .6], [.22, -.55 + T, .05, 0, 1.12, .6]]
GLASSES_HS = [[-.25, 0, .5, 0, 0, -1], [0, -.1, .3, 0, 0, -1], [.5, .15, -.2, -1, 0, 0]]

LAMP_KD = [[.12, 0, 0, 1.05, 0, .85], [.04, .7, 0, 1.15, 0, 1.08], [.1, -.7, 0, -1.15, -.05, 1.1], [-.55, .3, 0, 1.1, 0, 1], [.12, T, 0, 0, .12, .95]]
LAMP_KM = [[.12, 0, 0, 0, .9, .62], [.04, .7, 0, 0, 1.0, .66], [.1, -.7, 0, 0, 1.0, .66], [-.55, .3, 0, 0, 1.0, .62], [.12, T, 0, 0, 1.1, .6]]
LAMP_HS = [[0, .3, 0, -1, 0, 0], [0, -.2, 0, 0, 0, -1], [0, -.48, 0, 0, 0, -1]]

CHAIR_KD = [[.25, -.6, .05, 1.3, .05, .78], [.1, 0, 0, 1.15, 0, .95], [.15, PI, 0, -1.15, 0, .95], [-.9, .3, 0, 1.1, 0, .9], [.25, -.6 + T, .05, 0, .25, .85]]
CHAIR_KM = [[.25, -.6, .05, 0, .9, .6], [.1, 0, 0, 0, 1, .62], [.15, PI, 0, 0, 1, .62], [-.9, .3, 0, 0, 1, .6], [.25, -.6 + T, .05, 0, 1.1, .58]]

SOFA_KD = [[.28, -.5, .04, .75, .05, .85], [.12, .25, 0, 1.0, 0, 1.0], [.2, -.9, 0, -1.0, 0, 1.0], [.9, .2, 0, 1.0, .1, .9], [.28, -.5 + T, .04, 0, .2, .9]]
SOFA_KM = [[.28, -.5, .04, 0, .9, .58], [.12, .25, 0, 0, 1, .6], [.2, -.9, 0, 0, 1, .6], [.9, .2, 0, 0, 1.05, .56], [.28, -.5 + T, .04, 0, 1.1, .56]]

KHRONOS_GLASSES = '3D sunglasses © 2024 Darmstadt Graphics Group · CC BY 4.0'
KHRONOS_LAMP = '3D lamp © 2022 Wayfair · CC BY 4.0'
KHRONOS_CHAIR = '3D chair © 2020 Wayfair · CC0'
KHRONOS_SOFA = '3D sofa © 2021 Wayfair · CC BY 4.0'

SITES = [
# ---------------------------------------------------------------- Soleado
dict(slug='soleado', glb='glasses.glb', name='Soleado', tagline='Sun & optical boutique, Herzliya Marina', city='Herzliya Marina',
 logo='SOLEADO', sup='®', nav=['Lenses', 'Tints', 'Shop'], words=['SOL', 'LENS', 'FIT', 'LAYERS', 'TINT'], alt3d='Sunglasses in 3D',
 kicker='Boutique · sun & optical · Herzliya Marina', h1=['Made for', 'the sun.'], sub='Sunglasses, optical frames and eye tests by an optometrist. In the marina.', cta2='See the lenses',
 pbar=['Sun & optical', 'Eye tests in store', 'Herzliya Marina'],
 scenes=[dict(lab='Lenses', h='Lenses made', em='for you.', p='Personal lenses, fitted to your test and your frame.'),
         dict(lab='Eye test', h='Tested by an', em='optometrist.', p='Eye tests by an expert optometrist, in the store.'),
         dict(lab='Home', h='We come', em='to you.', p='A mobile lab that comes to the client\'s home.')],
 hs=GLASSES_HS, KD=GLASSES_KD, KM=GLASSES_KM, fit=2.6, strip=['temples', 'earhooks'], stripColor='#141414', explode=dict(at=3, k=.55),
 glows=GLOW5('rgba(240,170,60,.34)', 'rgba(59,160,246,.30)', 'rgba(139,124,246,.30)', 'rgba(240,80,110,.28)'),
 sw=[dict(label='Ocean', he='כחול ים', color='#1d7fb8', tint=[['lens_exterior', '#1d7fb8']], glow='rgba(40,150,220,.34)'),
     dict(label='Smoke', he='אפור', color='#3a3a3a', tint=[['lens_exterior', '#2b2b2b']], glow='rgba(160,160,160,.26)'),
     dict(label='Amber', he='ענבר', color='#c9822b', tint=[['lens_exterior', '#c9822b']], glow='rgba(240,150,50,.36)'),
     dict(label='Rose', he='ורוד', color='#d77a8f', tint=[['lens_exterior', '#d77a8f']], glow='rgba(240,110,140,.32)')],
 cw_lab='Lens tints', cw_h=['Try a', 'tint.'], buy_small='Your pair', buy_big='Any tint', buy_p='Pick a tint and ask if it fits your frame.',
 work_lab='In store', work_h=['Sun, optical,', 'eye tests.'],
 tiles=[dict(name='Sunglasses', he='משקפי שמש', note='boutique frames', img='11882776'), dict(name='Optical', he='משקפי ראייה', note='frames + lenses', img='15735139'),
        dict(name='Eye test', he='בדיקת ראייה', note='by an optometrist', img='33857823'), dict(name='Lenses', he='עדשות', note='made for you', img='10837794'),
        dict(name='Home visit', he='מעבדה ניידת עד הבית', note='mobile lab', img='14090246'), dict(name='Store', he='ביקור בחנות', note='Herzliya Marina', img='5201890')],
 facts=[('Where', 'HaShunit 2, Herzliya Marina', 'Arena complex'), ('Talk', '<a href="tel:+972509920300">050-992-0300</a>', 'call or WhatsApp'), ('Instagram', '8K+ followers', '@soleado.sunglasses')],
 q_h='What are you looking for?', q_area='Herzliya', q_who='Soleado', wa='972509920300',
 wa_hi='היי Soleado, הגעתי מהאתר.', wa_svc='מחפש/ת', wa_sw='צבע עדשה', wa_area='אזור', wa_name='שם',
 faq=[FAQ_Q, ('Do you do eye tests?', 'Yes. Eye tests by an expert optometrist, in the store.'), ('Can you come to me?', 'Yes. There is a mobile lab that comes to the client\'s home.'), ('Where are you?', 'HaShunit 2, Herzliya Marina, in the Arena complex.')],
 addr='HaShunit 2, Herzliya Marina', tel='+972509920300', tel_show='050-992-0300', giant='SOLEADO', credit=KHRONOS_GLASSES),

# ---------------------------------------------------------------- Mishkafaim (Ramat HaSharon)
dict(slug='mishkafaim', glb='glasses.glb', name='Mishkafaim', tagline='Vintage optics, Ramat HaSharon', city='Ramat HaSharon',
 logo='MISHKAFAIM', sup='', nav=['Multifocal', 'Frames', 'Store'], words=['SEE', 'FOCUS', 'TEST', 'NEAR', 'FRAME'], alt3d='Glasses in 3D',
 kicker='Optometrist · vintage frames · Sokolov 49', h1=['See it', 'all clearly.'], sub='Optical and sun frames with a vintage feel. Eye tests by a certified optometrist.', cta2='How multifocal works',
 pbar=['35+ years', 'Multifocal expert', 'Ramat HaSharon'],
 scenes=[dict(lab='Multifocal', h='Far, near,', em='one lens.', p='Multifocal lenses fitted by a specialist.', spec=[('35+', 'years optometrist')]),
         dict(lab='Eye test', h='A real', em='eye test.', p='Eye tests by a certified optometrist, including eye pressure.'),
         dict(lab='Frames', h='Frames with', em='character.', p='Vintage-feel frames and one-piece sunglasses.')],
 hs=GLASSES_HS, KD=[[.3, .55, -.05, .8, .05, .9]] + GLASSES_KD[1:4] + [[.3, .55 + T, -.05, 0, .25, .95]], KM=GLASSES_KM, fit=2.5,
 strip=['temples', 'earhooks'], stripColor='#5a3420', explode=dict(at=1, k=.9), rim='#ffd29a',
 glows=GLOW5('rgba(214,150,90,.34)', 'rgba(62,207,142,.26)', 'rgba(59,108,246,.28)', 'rgba(240,170,60,.30)'),
 sw=[dict(label='Clear', he='שקוף', color='#d8e6ea', tint=[['lens_exterior', '#e8f2f4']], glow='rgba(200,220,230,.26)'),
     dict(label='Green', he='ירוק', color='#3d6b4f', tint=[['lens_exterior', '#3d6b4f']], glow='rgba(62,170,110,.3)'),
     dict(label='Brown', he='חום', color='#7a4a2a', tint=[['lens_exterior', '#7a4a2a']], glow='rgba(214,140,80,.34)')],
 cw_lab='Lens colors', cw_h=['Clear or', 'sun?'], buy_small='Your glasses', buy_big='Sun or optical', buy_p='Tell us what you wear today. We take it from there.',
 work_lab='At Sokolov 49', work_h=['Tests, lenses,', 'frames.'],
 tiles=[dict(name='Multifocal', he='מולטיפוקל', note='specialist fitting', img='10837797'), dict(name='Eye test', he='בדיקת ראייה', note='certified optometrist', img='33857823'),
        dict(name='Eye pressure', he='בדיקת לחץ תוך עיני', note='in store', img='32593246'), dict(name='Sunglasses', he='משקפי שמש', note='one-piece', img='1013482'),
        dict(name='Frames', he='מסגרות', note='vintage feel', img='29074212'), dict(name='Visit', he='ביקור בחנות', note='Ramat HaSharon', img='5201891')],
 facts=[('Where', 'Sokolov 49, Ramat HaSharon', 'the optician on Sokolov'), ('Talk', '<a href="tel:+972527225566">052-722-5566</a>', 'call or WhatsApp'), ('Experience', '35+ years', 'expert optometrist')],
 q_h='What do you need?', q_area='Ramat HaSharon', q_who='The optometrist', wa='972527225566',
 wa_hi='שלום, הגעתי מהאתר של משקפיים.', wa_svc='צריך/ה', wa_sw='צבע עדשה', wa_area='אזור', wa_name='שם',
 faq=[FAQ_Q, ('Do you fit multifocal lenses?', 'Yes. Multifocal is a speciality here.'), ('Who does the eye test?', 'A certified optometrist with 35+ years of experience.'), ('Where are you?', 'Sokolov 49, Ramat HaSharon.')],
 addr='Sokolov 49, Ramat HaSharon', tel='+972527225566', tel_show='052-722-5566', giant='MISHKAFAIM', credit=KHRONOS_GLASSES),

# ---------------------------------------------------------------- Nura Gallery
dict(slug='nura', glb='lamp.glb', name='Nura Gallery', tagline='Lighting objects with a story, Tel Aviv', city='Tel Aviv',
 logo='NURA', sup='gallery', nav=['Objects', 'Light', 'Gallery'], words=['NURA', 'STORY', 'GLASS', 'ONE', 'GLOW'], alt3d='Lamp in 3D', exposure=1.0,
 kicker='Lighting studio · Shocken 27 · Tel Aviv', h1=['Light with', 'a story.'], sub='Lighting objects made in the studio, from different raw materials. One of a kind.', cta2='See the light',
 pbar=['Made in the studio', 'One of a kind', 'Shocken 27'],
 scenes=[dict(lab='Story', h='Every lamp', em='has a story.', p='Lighting objects with a story, each one unique.'),
         dict(lab='Materials', h='Different', em='raw materials.', p='Made from different raw materials, in the studio.'),
         dict(lab='Found', h='Brought from', em='the world.', p='Some pieces we travel to bring from around the world.')],
 hs=LAMP_HS, KD=LAMP_KD, KM=LAMP_KM, fit=2.3, fitAxis='y', glowMat='IridescenceLamp', night=dict(y=.12, i=7, e=.7),
 glows=GLOW5('rgba(240,170,80,.30)', 'rgba(139,124,246,.30)', 'rgba(62,207,180,.26)', 'rgba(240,80,110,.26)'),
 sw=[dict(label='Day', he='יום', color='#f3ece0', night=0, glow='rgba(240,200,150,.22)'),
     dict(label='Evening', he='ערב', color='#f0a84a', night=.55, glow='rgba(255,170,70,.36)'),
     dict(label='Night', he='לילה', color='#ff8a2a', night=1, glow='rgba(255,140,40,.48)')],
 cw_lab='Turn it on', cw_h=['Day to', 'night.'], buy_small='Your object', buy_big='One of a kind', buy_p='Ask what is in the studio right now.',
 work_lab='In the studio', work_h=['Pendants, lamps,', 'one-offs.'],
 tiles=[dict(name='Pendants', he='מנורות תלייה', note='studio made', img='16375372'), dict(name='Studio', he='ביקור בסטודיו', note='Shocken 27', img='12567711'),
        dict(name='Filament', he='גופי תאורה מיוחדים', note='one-offs', img='15082877'), dict(name='Glass', he='זכוכית', note='raw materials', img='12120347'),
        dict(name='Hanging', he='תאורה לבית', note='for the home', img='18856731'), dict(name='Statement', he='פריט מרכזי', note='for a space', img='17478199')],
 facts=[('Where', 'Shocken 27, Tel Aviv', 'the studio'), ('Talk', '<a href="tel:+972545858252">054-585-8252</a>', 'call or WhatsApp'), ('Followers', '6K+ on Facebook', '3.8K on Instagram')],
 q_h='What are you lighting?', q_area='Tel Aviv', q_who='Nura', wa='972545858252',
 wa_hi='היי נורה, הגעתי מהאתר.', wa_svc='מחפש/ת', wa_sw='אווירה', wa_area='אזור', wa_name='שם',
 faq=[FAQ_Q, ('Is every piece unique?', 'Most are one of a kind, made in the studio.'), ('Can I visit?', 'Send a message first and come to Shocken 27.'), ('Do you make to order?', 'Ask on WhatsApp with a photo of the space.')],
 addr='Shocken 27, Tel Aviv', tel='+972545858252', tel_show='054-585-8252', giant='NURA', credit=KHRONOS_LAMP),

# ---------------------------------------------------------------- Menoroni
dict(slug='menoroni', glb='lamp.glb', name='Menoroni', tagline='Family lighting store, 60 years, Tel Aviv', city='Tel Aviv',
 logo='MENORONI', sup='', nav=['Lamps', 'Shades', 'Store'], words=['60', 'SHADE', 'GLOBE', 'BASE', 'SHADE'], alt3d='Lamp in 3D',
 kicker='Lamps · family store · Ein HaKore 12', h1=['Sixty years', 'of light.'], sub='A family lighting store, open for 60 years. Lamps, shades and advice.', cta2='See the lamps',
 pbar=['Family business', '60 years', 'Ein HaKore 12'],
 scenes=[dict(lab='Shade', h='The right', em='shade.', p='Shape and color change the whole room.'),
         dict(lab='Globe', h='Light that', em='glows.', p='Lamps and shades for every room.'),
         dict(lab='Base', h='Built to', em='last.', p='A family store for 60 years.', spec=[('60', 'years'), ('1', 'family')])],
 hs=LAMP_HS, KD=[[.12, 0, 0, -.5, 0, .95]] + LAMP_KD[1:], KM=LAMP_KM, fit=2.3, fitAxis='y', glowMat='IridescenceLamp', night=dict(y=.12, i=5, e=.5),
 glows=GLOW5('rgba(240,120,80,.30)', 'rgba(240,170,60,.30)', 'rgba(139,124,246,.28)', 'rgba(59,108,246,.26)'),
 sw=[dict(label='Charcoal', he='פחם', color='#3b3632', tint=[['IridescenceLamp', '#3b3632']], glow='rgba(240,170,90,.28)'),
     dict(label='Sand', he='חול', color='#d9c3a5', tint=[['IridescenceLamp', '#d9c3a5']], glow='rgba(240,200,140,.32)'),
     dict(label='Sage', he='מרווה', color='#8fa58a', tint=[['IridescenceLamp', '#8fa58a']], glow='rgba(140,200,140,.3)'),
     dict(label='Lit', he='דלוקה', color='#ff9a3a', night=1, glow='rgba(255,140,40,.46)')],
 cw_lab='Shade colors', cw_h=['Pick a', 'shade.'], buy_small='Your lamp', buy_big='Many shades', buy_p='Send a photo of the room and we suggest.',
 work_lab='At the store', work_h=['Lamps for', 'every room.'],
 tiles=[dict(name='Table lamps', he='מנורות שולחן', note='for the home', img='16698678'), dict(name='Pendants', he='מנורות תלייה', note='kitchen + living', img='18856731'),
        dict(name='Store', he='ביקור בחנות', note='Ein HaKore 12', img='12567711'), dict(name='Bulbs', he='נורות', note='warm light', img='15082877'),
        dict(name='Shades', he='אהילים', note='many colors', img='16375372'), dict(name='Chandeliers', he='נברשות', note='statement', img='17478199')],
 facts=[('Where', 'Ein HaKore 12, Tel Aviv', 'the store'), ('Talk', '<a href="tel:+972522944389">052-294-4389</a>', 'call or WhatsApp'), ('Since', '60 years', 'family business')],
 q_h='What room is it for?', q_area='Tel Aviv', q_who='Roni', wa='972522944389',
 wa_hi='היי מנורוני, הגעתי מהאתר.', wa_svc='מחפש/ת', wa_sw='צבע אהיל', wa_area='אזור', wa_name='שם',
 faq=[FAQ_Q, ('Can you help me choose?', 'Yes. Send a photo of the room on WhatsApp.'), ('How long have you been open?', 'A family business for 60 years.'), ('Where are you?', 'Ein HaKore 12, Tel Aviv.')],
 addr='Ein HaKore 12, Tel Aviv', tel='+972522944389', tel_show='052-294-4389', giant='MENORONI', credit=KHRONOS_LAMP),

# ---------------------------------------------------------------- Max Designs (upholstery, sofa)
dict(slug='max-designs', glb='sofa.glb', name='Max Designs', tagline='Upholstery, Herzliya', city='Herzliya',
 logo='MAX', sup='designs', nav=['Craft', 'Fabrics', 'Work'], words=['MAX', 'SEAT', 'CURVE', 'LEGS', 'FABRIC'], alt3d='Sofa in 3D',
 kicker='Upholstery · Hess 32 · Herzliya', h1=['Your sofa,', 'reborn.'], sub='Sofas, chairs and seating corners, reupholstered in Herzliya.', cta2='See the craft',
 pbar=['4.5 on d.co.il', '11 ratings', 'Herzliya'],
 scenes=[dict(lab='Seat', h='Seats that', em='hold up.', p='Seating corners that last for years.'),
         dict(lab='Shape', h='Every curve', em='covered.', p='Fabric cut and fitted to the shape.'),
         dict(lab='Ratings', h='Rated', em='4.5.', p='11 ratings on d.co.il.', spec=[('4.8', 'availability'), ('4.6', 'professional')])],
 hs=[[-.2, .3, 0, 0, -1, 0], [.45, .1, .2, -1, 0, 0], [.3, -.45, .35, 0, 0, -1]], KD=SOFA_KD, KM=SOFA_KM, fit=3.3,
 glows=GLOW5('rgba(240,120,80,.30)', 'rgba(139,124,246,.30)', 'rgba(59,108,246,.28)', 'rgba(240,80,110,.28)'),
 sw=[dict(label='Navy', he='כחול', color='#1e2a54', v='Navy', glow='rgba(59,108,246,.34)'), dict(label='Champagne', he='שמפניה', color='#d8c3a0', v='Champagne', glow='rgba(230,190,140,.34)'),
     dict(label='Gray', he='אפור', color='#8a8a8a', v='Gray', glow='rgba(170,170,170,.28)'), dict(label='Pink', he='ורוד', color='#e3b6b2', v='Pale Pink', glow='rgba(240,140,150,.32)'),
     dict(label='Black', he='שחור', color='#1a1a1a', v='Black', glow='rgba(120,110,100,.26)')],
 cw_lab='Fabrics', cw_h=['Pick a', 'fabric.'], buy_small='Your sofa', buy_big='Any fabric', buy_p='Send a photo of the sofa and the color you like.',
 work_lab='What we do', work_h=['Sofas, chairs,', 'corners.'],
 tiles=[dict(name='Sofas', he='ספות', note='reupholstery', img='12289393'), dict(name='Chairs', he='כיסאות', note='dining + office', img='11607399'),
        dict(name='Leather', he='עור', note='classic', img='12905112'), dict(name='Armchairs', he='כורסאות', note='new life', img='13806257'),
        dict(name='Fabrics', he='בחירת בד', note='samples', img='11585380'), dict(name='Corners', he='פינות ישיבה', note='made to fit', img='11833895')],
 facts=[('Where', 'Hess 32, Herzliya', 'the workshop'), ('Talk', '<a href="tel:+972505509146">050-550-9146</a>', 'call or WhatsApp'), ('d.co.il', '4.5 · 11 ratings', 'availability 4.8')],
 reviews=[dict(q='Max reupholstered 2 chairs for me, to my full satisfaction and more. A professional, honest, courteous upholsterer.', who='hysrh751 · 2018 · translated'),
          dict(q='Great service, quality place and excellent availability!', who='d.co.il · 2022 · translated'),
          dict(q='Max reupholstered a seating corner that has served us for many years.', who='Sara · 2016 · translated')],
 rev_h=['In their', 'words.'], rev_src='d.co.il, translated from Hebrew',
 q_h='What should we redo?', q_area='Herzliya', q_who='Max', wa='972505509146',
 wa_hi='היי מקס, הגעתי מהאתר.', wa_svc='צריך/ה ריפוד ל', wa_sw='צבע בד', wa_area='אזור', wa_name='שם',
 faq=[FAQ_Q, ('Do you do chairs too?', 'Yes. Sofas, armchairs, chairs and seating corners.'), ('How do I choose fabric?', 'Send the color you like. Bring the sofa photo and we suggest.'), ('Where are you?', 'Hess 32, Herzliya.')],
 addr='Hess 32, Herzliya', tel='+972505509146', tel_show='050-550-9146', giant='MAX', credit=KHRONOS_SOFA),

# ---------------------------------------------------------------- Gal Tal (upholstery, chair)
dict(slug='gal-tal', glb='chair.glb', name='Gal Tal Designs', tagline='Upholstery studio, Herzliya', city='Herzliya',
 logo='GAL TAL', sup='', nav=['Craft', 'Fabrics', 'Work'], words=['GAL TAL', 'ADVICE', 'TASTE', 'DETAIL', 'FABRIC'], alt3d='Armchair in 3D',
 kicker='Upholstery · Amira Baram · Ben Gurion 23', h1=['Old chair,', 'new life.'], sub='An upholstery studio in Herzliya. Advice, taste and careful work.', cta2='See the craft',
 pbar=['4.9 on d.co.il', 'Personal advice', 'Herzliya'],
 scenes=[dict(lab='Advice', h='Advice with', em='good taste.', p='Help choosing fabric and finish, before any work starts.'),
         dict(lab='Back', h='Every side', em='done right.', p='Back, seat and frame. Nothing skipped.'),
         dict(lab='Detail', h='Small pieces,', em='same care.', p='Even a footstool gets the full treatment.')],
 hs=[[0, .1, .5, 0, 0, -1], [0, .25, -.5, 0, 0, 1], [.3, -.45, .3, 0, 0, -1]], KD=CHAIR_KD, KM=CHAIR_KM, fit=2.6, hide=['label'],
 glows=GLOW5('rgba(240,120,80,.32)', 'rgba(139,124,246,.30)', 'rgba(59,108,246,.28)', 'rgba(240,80,110,.28)'),
 sw=[dict(label='Mango', he='מנגו', color='#e4572e', v='Mango Velvet', glow='rgba(240,120,60,.34)'), dict(label='Peacock', he='טווס', color='#1d5c63', v='Peacock Velvet', glow='rgba(40,150,160,.32)')],
 cw_lab='Fabrics', cw_h=['Pick a', 'velvet.'], buy_small='Your chair', buy_big='Any fabric', buy_p='Bring the piece, choose the fabric together.',
 work_lab='What we do', work_h=['Chairs, sofas,', 'footstools.'],
 tiles=[dict(name='Armchairs', he='כורסאות', note='reupholstery', img='13806257'), dict(name='Sofas', he='ספות', note='new covers', img='11295890'),
        dict(name='Chairs', he='כיסאות', note='dining', img='11607399'), dict(name='Footstools', he='הדומים', note='small pieces', img='16698678'),
        dict(name='Fabrics', he='בחירת בד', note='with advice', img='11585380'), dict(name='Classic', he='רהיט קלאסי', note='restoration', img='10974994')],
 facts=[('Where', 'Ben Gurion 23, Herzliya', 'the studio'), ('Talk', '<a href="tel:+972502216201">050-221-6201</a>', 'call or WhatsApp'), ('d.co.il', '4.9 rating', '3 ratings')],
 reviews=[dict(q='We came in without knowing Amira. We got high-level advice with good taste, and kind, to-the-point service.', who='d.co.il · 2014 · translated'),
          dict(q='Did a good job reupholstering an armchair footstool. We were very pleased.', who='d.co.il · 2022 · translated')],
 rev_h=['In their', 'words.'], rev_src='d.co.il, translated from Hebrew',
 q_h='What should we redo?', q_area='Herzliya', q_who='Amira', wa='972502216201',
 wa_hi='היי אמירה, הגעתי מהאתר של גל טל.', wa_svc='צריך/ה ריפוד ל', wa_sw='בד', wa_area='אזור', wa_name='שם',
 faq=[FAQ_Q, ('Can you help me choose fabric?', 'Yes. Advice on fabric and finish is part of the work.'), ('Small pieces too?', 'Yes. Chairs, footstools, armchairs, sofas.'), ('Where are you?', 'Ben Gurion 23, Herzliya.')],
 addr='Ben Gurion 23, Herzliya', tel='+972502216201', tel_show='050-221-6201', giant='GAL TAL', credit=KHRONOS_CHAIR),

# ---------------------------------------------------------------- ALTERART (carpentry, exploded chair)
dict(slug='alterart', glb='chair.glb', name='ALTERART', tagline='Family carpentry, solid wood to measure', city='Ramat HaSharon',
 logo='ALTERART', sup='', nav=['Build', 'Wood', 'Work'], words=['ALTER', 'MEASURE', 'SOLID', 'JOINTS', 'FINISH'], alt3d='Wooden chair in 3D',
 kicker='Family carpentry · Ramat HaSharon', h1=['Solid wood,', 'your size.'], sub='Two brothers and a nephew. Furniture in solid wood, made to measure.', cta2='See how it\'s built',
 pbar=['Solid wood', 'Made to measure', 'Ramat HaSharon'],
 scenes=[dict(lab='Measure', h='Made to', em='your size.', p='Designed and built to measure and to order.'),
         dict(lab='Solid', h='Solid wood,', em='all through.', p='Designed and built in solid wood.'),
         dict(lab='Parts', h='Built piece', em='by piece.', p='Every part made in the family workshop.')],
 hs=[[0, .1, .5, 0, 0, -1], [0, .25, -.5, 0, 0, 1], [.3, -.45, .3, 0, 0, -1]], KD=[[.25, .6, -.05, 1.3, .05, .78]] + CHAIR_KD[1:4] + [[.25, .6 + T, -.05, 0, .25, .85]], KM=CHAIR_KM,
 fit=2.6, hide=['label'], explode=dict(at=3, k=.7), rim='#ffcf8a', strip=['fabric'], stripColor='#cfc3ad',
 glows=GLOW5('rgba(214,150,90,.34)', 'rgba(240,170,60,.30)', 'rgba(62,207,142,.24)', 'rgba(139,124,246,.28)'),
 sw=[dict(label='Oak', he='אלון', color='#b88a5a', tint=[['wood', '#c8975e']], glow='rgba(214,160,100,.34)'),
     dict(label='Walnut', he='אגוז', color='#5b3a24', tint=[['wood', '#5b3a24']], glow='rgba(180,110,60,.32)'),
     dict(label='Black', he='שחור', color='#1b1b1b', tint=[['wood', '#1b1b1b']], glow='rgba(150,140,130,.26)')],
 cw_lab='Wood finish', cw_h=['Pick a', 'finish.'], buy_small='Your piece', buy_big='To measure', buy_p='Send the size and a reference photo.',
 work_lab='In the workshop', work_h=['Tables, chairs,', 'built-ins.'],
 tiles=[dict(name='Workshop', he='ביקור בנגרייה', note='family made', img='13005858'), dict(name='Chairs', he='כיסאות', note='solid wood', img='10120258'),
        dict(name='Craft', he='עבודת יד', note='by hand', img='175709'), dict(name='Tools', he='עבודה בהתאמה', note='to measure', img='30592259'),
        dict(name='Wood', he='בחירת עץ', note='solid only', img='16151072'), dict(name='At home', he='רהיט לבית', note='made to order', img='12212553')],
 facts=[('Where', 'HaGanim, Ramat HaSharon', 'the workshop'), ('Talk', '<a href="tel:+972543506838">054-350-6838</a>', 'call or WhatsApp'), ('Who', 'Two brothers + a nephew', 'family carpentry')],
 q_h='What should we build?', q_area='Ramat HaSharon', q_who='The family', wa='972543506838',
 wa_hi='היי אלטרארט, הגעתי מהאתר.', wa_svc='רוצה לבנות', wa_sw='גימור', wa_area='אזור', wa_name='שם',
 faq=[FAQ_Q, ('Is it really solid wood?', 'Yes. Design and build in solid wood, to measure and to order.'), ('Can I bring my own design?', 'Send a photo or a sketch with sizes on WhatsApp.'), ('Where are you?', 'HaGanim street, Ramat HaSharon.')],
 addr='HaGanim, Ramat HaSharon', tel='+972543506838', tel_show='054-350-6838', giant='ALTERART', credit=KHRONOS_CHAIR),
]
