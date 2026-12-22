"""Assemble the production site for Reuven Studios into public/ (deployed to Netlify).
Main page comes from the ORBIT demo generator (sites/demo/reuven-studios), without the demo markings.
Run: python3 clients/reuven-studios/build.py   (after: python3 sites/demo/_orbit_real.py reuven-studios)"""
import os, re, shutil
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(os.path.join(H, '../..'))
DEMO = os.path.join(R, 'sites/demo/reuven-studios'); OUT = os.path.join(H, 'public')
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT + '/models'); os.makedirs(OUT + '/gallery'); os.makedirs(OUT + '/admin')
s = open(DEMO + '/index.html', encoding='utf-8').read()
s = re.sub(r'<div class="demo">.*?</div>\n', '', s, count=1)
s = s.replace('<meta name="robots" content="noindex,nofollow">', '<meta name="description" content="אולפני ראובן · צלם אירועים ואולפן הקלטות באלעד. חתונות, בר ובת מצווה, חינה, ואולפן להקלטת שיר או ברכה. 050-579-1634">')
s = s.replace('דמו · זה עדיין לא האתר הרשמי · התמונות להמחשה', '© אולפני ראובן · חלק מהתמונות להמחשה')
s = s.replace('../_models/', '/models/').replace('../_orbit_real.js', '/orbit.js').replace('href="gallery/"', 'href="/gallery/"')
# link to the style picker (clients choose the photo style they like before the event)
# "likes" section: Reuven's sample photos, visitors heart what they like (links stay hidden until photos exist)
s = s.replace('<a href="/gallery/">גלריית לקוחות</a></nav>', '<a href="#likes" hidden>הסגנון שלכם</a><a href="/gallery/">גלריית לקוחות</a></nav>')
s = s.replace('<a href="/gallery/">גלריית לקוחות</a></div>', '<a href="#likes" hidden>הסגנון שלכם</a><a href="/gallery/">גלריית לקוחות</a></div>')
s = s.replace('</style>', 'a[href="#likes"][hidden]{display:none!important}\n</style>', 1)
assert s.count('href="#likes"') == 3 and s.count('<section class="sec" id="offer"') == 1
s = s.replace('<section class="sec" id="offer"', open(H + '/src/likes.html', encoding='utf-8').read() + '\n <section class="sec" id="offer"', 1)
# Netlify shows its small badge in the bottom-right corner on phones: keep our fixed bars above it
s = s.replace('</style>', '@media(max-width:900px){.mbar{bottom:68px}footer{padding-bottom:140px}}\n</style>', 1)
assert 'דמו' not in s and 'noindex' not in s and '../' not in s, 'leftover demo bits'
open(OUT + '/index.html', 'w', encoding='utf-8').write(s)
shutil.copytree(DEMO + '/img', OUT + '/img')
shutil.copy(os.path.join(R, 'sites/demo/_models/camera.glb'), OUT + '/models/')
shutil.copy(os.path.join(R, 'sites/demo/_orbit_real.js'), OUT + '/orbit.js')
css = open(H + '/src/base.css', encoding='utf-8').read()
for name in ('gallery', 'admin'):
    p = open(H + f'/src/{name}.html', encoding='utf-8').read().replace('/*CSS*/', css)
    open(OUT + f'/{name}/index.html', 'w', encoding='utf-8').write(p)
# design sketches (s1-s3) for Reuven to compare, same paths as on GitHub Pages
for d in ('s1', 's2', 's3', 's-img'):
    shutil.copytree(os.path.join(DEMO, d), os.path.join(OUT, d))
os.makedirs(OUT + '/_models'); shutil.copy(os.path.join(R, 'sites/demo/_models/camera.glb'), OUT + '/_models/')
open(OUT + '/robots.txt', 'w').write('User-agent: *\nDisallow: /admin/\nDisallow: /gallery/\nDisallow: /api/\nDisallow: /s1/\nDisallow: /s2/\nDisallow: /s3/\n')
print('built', OUT, sum(len(f) for _, _, f in os.walk(OUT)), 'files')
