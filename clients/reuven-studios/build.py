"""Assemble the production site for Reuven Studios into public/ (deployed to Netlify).
Main page = sketch s2 (sites/demo/_reuven_sketches.py), without the sketch markings.
Run: python3 clients/reuven-studios/build.py   (after: python3 sites/demo/_reuven_sketches.py)"""
import html, os, re, shutil
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(os.path.join(H, '../..'))
DEMO = os.path.join(R, 'sites/demo/reuven-studios'); OUT = os.path.join(H, 'public')
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT + '/models'); os.makedirs(OUT + '/gallery'); os.makedirs(OUT + '/admin')
# Main page = sketch 2 (3D ring of photos), the one Reuven chose. Built by sites/demo/_reuven_sketches.py
s = open(DEMO + '/s2/index.html', encoding='utf-8').read()
s = re.sub(r'<div class="demo">.*?</div>\n', '', s, count=1)
s = s.replace('<meta name="robots" content="noindex,nofollow">', '<meta name="description" content="אולפני ראובן · צלם אירועים ואולפן הקלטות באלעד. חתונות, בר ובת מצווה, חינה, ואולפן להקלטת שיר או ברכה. 050-579-1634">')
s = re.sub(r'<title>.*?</title>', '<title>אולפני ראובן · צלם אירועים ואולפן הקלטות · אלעד</title>', s, count=1)
s = s.replace('<span>סקיצה לעיצוב · התמונות להמחשה</span>', '<span>© אולפני ראובן · חלק מהתמונות להמחשה</span>')
s = s.replace('../s-img/', '/s-img/')
s = s.replace('href="https://reuven-studios.netlify.app/gallery/" target="_blank" rel="noopener"', 'href="/gallery/"')
# the event gallery is open to everyone (no code)
for a, z in [('PRIVATE GALLERY', 'EVENT GALLERY'), ('בגלריה פרטית.', 'בגלריה באתר.'),
             ('אחרי האירוע מקבלים קוד, רואים את כל התמונות ובוחרים לאלבום מהטלפון.', 'כל התמונות מהאירועים באתר. נכנסים, מסמנים ♥ על מה שאהבתם ושולחים לראובן.'),
             ('אחרי האירוע התמונות עולות לגלריה פרטית באתר. נכנסים עם קוד, בוחרים לאלבום ושולחים.', 'אחרי האירוע התמונות עולות לגלריה באתר. נכנסים, מסמנים ♥ על מה שאהבתם ושולחים לראובן.'),
             ('גלריית לקוחות', 'גלריה')]:
    assert a in s, a; s = s.replace(a, z)
# category tiles open that category's photos (with hearts) instead of WhatsApp
CAT = {'חתונה': 'wedding', 'חינה': 'henna', 'בר / בת מצווה': 'mitzvah', 'אירוע משפחתי': 'family', 'זוגיות': 'couples', 'הקלטת ברכה': 'studio'}
def tile(m):
    return f'<a class="tile rv{m[1]}" href="#work" data-cat="{CAT[html.unescape(m[3])]}"><img src="/s-img/{m[2]}.jpg" alt="{m[3]}"'
s, k = re.subn(r'<a class="tile rv([^"]*)" href="https://wa\.me/[^"]*" target="_blank" rel="noopener"><img src="/s-img/(\d+)\.jpg" alt="([^"]+)"', tile, s)
assert k == 6, k
s = s.replace('<span class="lab">לחיצה = הודעה לראובן</span>', '<span class="lab">לחיצה = תמונות · סמנו ♥</span>')
s = s.replace('</main>', '</main>\n' + open(H + '/src/likes.html', encoding='utf-8').read(), 1)
# Netlify shows its small badge in the bottom-right corner on phones: keep our fixed bars above it
s = s.replace('</style>', '@media(max-width:900px){.mbar{bottom:68px}footer{padding-bottom:140px}}\n</style>', 1)
assert 'סקיצה' not in s and 'noindex' not in s and '../' not in s and 'דמו' not in s, 'leftover sketch bits'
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
open(OUT + '/robots.txt', 'w').write('User-agent: *\nDisallow: /admin/\nDisallow: /api/\nDisallow: /s1/\nDisallow: /s2/\nDisallow: /s3/\n')
print('built', OUT, sum(len(f) for _, _, f in os.walk(OUT)), 'files')
