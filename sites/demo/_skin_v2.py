#!/usr/bin/env python3
"""Apply the v2 'cream / mono / pill-bar' skin (same look as the live PRIME
store) on top of the KAV demo pages. Idempotent: re-running replaces the skin.
Facts in the pill bar come from each site's own marquee (public listing).
Run: python3 sites/demo/_skin_v2.py [slug ...]
"""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))

FACTS = {
 'hatan': ['מדבירים מאז 1978', '4.8 בדפי זהב', 'קריית אונו והסביבה'],
 'tidhar': ['שירות 24 שעות', 'איתור נזילות תרמי', 'ירושלים והסביבה'],
 'reaem': ['קבלן רשום 35193', '5.0 בדפי זהב', 'תו תקן ישראלי'],
 'kerur-rahamim': ['30+ שנה בחולון', 'חלפים מקוריים', 'ישירות מול הטכנאי'],
 'almog': ['חשמלאי מוסמך', '4.95 · 52 ביקורות', 'כרמיאל והצפון'],
}

FONTS = '<link id="v2f" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&family=Inter+Tight:wght@700;800&display=swap" rel="stylesheet">'

CSS = """<style id="v2">
:root{--bg:#f3ece0;--paper:#fbf7f0;--card:#ebe3d5;--ink:#1d1a17;--mu:#6f675d;--ln:#ddd3c3;--mono:'JetBrains Mono','Heebo',monospace;--c1:#8b7cf6;--c2:#f0506e;--c3:#3b6cf6;--r:22px}
body{background:var(--bg);background-image:radial-gradient(rgba(29,26,23,.13) 1px,transparent 1.4px);background-size:24px 24px}
body::before{content:"";position:fixed;inset:-20% -10% auto;height:70vh;background:radial-gradient(closest-side,rgba(255,196,140,.35),transparent);pointer-events:none;z-index:-1}
.eyebrow{font:500 12px/1.2 var(--mono);letter-spacing:.12em;text-transform:uppercase;color:var(--mu);display:inline-flex;align-items:center;gap:8px}
.eyebrow::before{content:"+";color:var(--c2);font-weight:700}
.h-xl,.h-l,.h-m{font-family:'Inter Tight','Heebo',sans-serif}
.demo{background:var(--ink);font:500 13px/1.4 'Heebo',sans-serif}
.ann{background:transparent;color:var(--mu);font-family:var(--mono);font-size:12px;border-bottom:1px dashed var(--ln)}
.hdr{background:transparent!important;border:0!important;padding-top:10px}
.hdr>.w{width:calc(100% - 2*var(--g));background:var(--ink);color:#f3ece0;border-radius:999px;padding-inline:22px;box-shadow:0 10px 30px -14px rgba(0,0,0,.5)}
.hdr .logo,.hdr .nav a,.hdr .tel,.hdr .ic{color:#f3ece0}.hdr .logo small{color:#bdb3a4}
.hdr .ic svg{stroke:#f3ece0}
.btn{border-radius:999px}
.btn:not(.white):not(.ghost-w):not(.line){background:var(--ink)}
.hero{margin:14px var(--g) 0;border-radius:var(--r);overflow:hidden}
.hero .rate{font-family:var(--mono);font-size:13px}
.pbar{display:flex;justify-content:center;margin:22px auto 6px;padding:0 var(--g)}
.pbar ul{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px 18px;background:var(--ink);color:#f3ece0;border-radius:999px;padding:12px 22px;font:500 13px/1.3 var(--mono)}
.pbar li{display:inline-flex;align-items:center;gap:7px;white-space:nowrap}
.pbar .pl{color:#bdb3a4;font-weight:700}
.pbar .ck{display:inline-grid;place-items:center;width:18px;height:18px;border-radius:5px;color:#fff;font-size:11px;font-weight:700}
.pbar li:nth-child(2) .ck{background:var(--c1)}.pbar li:nth-child(3) .ck{background:var(--c2)}.pbar li:nth-child(4) .ck{background:var(--c3)}
.cat,.card .im,.split figure,.split figure img,.look img,.map,.drawer .dbody img{border-radius:var(--r);overflow:hidden}
.cat span{font-family:'Heebo',sans-serif}
.card .tag,.card .cta{border-radius:999px;font-family:var(--mono);font-size:11px;letter-spacing:.06em}
.sec.statement{background:var(--ink);border-radius:var(--r);margin-inline:var(--g)}
.chips button,.chips label,.chips span{border-radius:999px}
.faq details,.hours,.perks>*{border-radius:14px}
.nums b{font-family:'Inter Tight','Heebo',sans-serif}
.ft,.giant{font-family:'Inter Tight','Heebo',sans-serif}
.mbar a{border-radius:999px}
@media(max-width:700px){.hdr>.w{width:calc(100% - 20px);padding-inline:14px}.hero{margin:10px 10px 0}.pbar ul{border-radius:20px;padding:12px 16px;gap:8px 14px;font-size:12px}}
</style>"""


def apply(slug):
    p = os.path.join(HERE, slug, 'index.html')
    h = open(p, encoding='utf-8').read()
    h = re.sub(r'<link id="v2f"[^>]*>', '', h)
    h = re.sub(r'<style id="v2">.*?</style>', '', h, flags=re.S)
    h = re.sub(r'<div class="pbar".*?</div>\n?', '', h, flags=re.S)
    h = h.replace('</head>', FONTS + CSS + '</head>', 1)
    lis = '<li class="pl">+</li>' + ''.join(f'<li>{f} <span class="ck">✓</span></li>' for f in FACTS[slug])
    bar = f'<div class="pbar" aria-label="בקצרה"><ul>{lis}</ul></div>\n'
    i = h.find('</section>', h.find('<section class="hero'))
    h = h[:i + 10] + '\n' + bar + h[i + 10:]
    open(p, 'w', encoding='utf-8').write(h)
    print('skinned', slug)


if __name__ == '__main__':
    for s in sys.argv[1:] or list(FACTS):
        apply(s)
