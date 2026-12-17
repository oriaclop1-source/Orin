// Site "design DNA" analyzer (Playwright).
// Usage: node tools/site_dna.js <url> [outDir]
// Writes <outDir>/dna.md (human summary), dna.json and full-page screenshots
// (desktop + mobile). Used as step 1 of every new site: study a proven
// reference in the niche, then write spec.md, then build (see skills).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');

const url = process.argv[2];
const out = process.argv[3] || 'dna';
if (!url) { console.error('usage: node tools/site_dna.js <url> [outDir]'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });

const TRUST = /review|ביקורת|חוות דעת|★|stars?|rated|guarantee|אחריות|החזר|free shipping|משלוח חינם|returns?|החזרות|secure|מאובטח|trusted|as seen|customers|לקוחות|certified|מוסמך|רישיון|warranty|since|מאז|years|שנות/i;

async function analyze(page) {
  return page.evaluate((trustSrc) => {
    const TRUST = new RegExp(trustSrc, 'i');
    const cs = el => getComputedStyle(el);
    const txt = el => (el.innerText || '').replace(/\s+/g, ' ').trim();
    const vis = el => { const r = el.getBoundingClientRect(); const s = cs(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
    const font = el => el ? cs(el).fontFamily.split(',')[0].replace(/["']/g, '') + ' ' + cs(el).fontWeight + ' ' + cs(el).fontSize : null;
    const h1 = document.querySelector('h1');
    const header = document.querySelector('header') || document.querySelector('[class*=header]');
    // sections = direct big blocks of main (or body)
    const root = document.querySelector('main') || document.body;
    // split any block taller than ~1.3 screens into its children, until sections look like sections
    const tall = innerHeight * 1.3;
    let blocks = [...root.children].filter(vis);
    for (let pass = 0; pass < 8; pass++) {
      let changed = false;
      blocks = blocks.flatMap(b => {
        const kids = [...b.children].filter(vis).filter(k => k.getBoundingClientRect().height > 40);
        if (b.getBoundingClientRect().height > tall && kids.length > 1) { changed = true; return kids; }
        return [b];
      });
      if (!changed) break;
    }
    const sections = blocks.filter(b => b.getBoundingClientRect().height > 80).map(b => {
      const r = b.getBoundingClientRect();
      const h = b.querySelector('h1,h2,h3');
      const btns = [...b.querySelectorAll('a,button')].filter(vis).map(txt).filter(t => t && t.length < 40);
      return {
        heading: h ? txt(h).slice(0, 80) : '',
        height: Math.round(r.height),
        bg: cs(b).backgroundColor,
        images: b.querySelectorAll('img,picture,video').length,
        ctas: [...new Set(btns)].slice(0, 6),
        trust: (txt(b).match(TRUST) || [null])[0],
        text: txt(b).slice(0, 140),
      };
    });
    const buttons = [...document.querySelectorAll('button,a[class*=btn],a[class*=button],.button,[type=submit]')].filter(vis).filter(b => txt(b) && !b.closest('header,nav') && !/cookie|preferences|accept|decline|עוגיות/i.test(txt(b))).slice(0, 8);
    const colorCount = {};
    [...document.querySelectorAll('body *')].slice(0, 3000).forEach(el => { if (!vis(el)) return; const s = cs(el); [s.color, s.backgroundColor].forEach(c => { if (c && c !== 'rgba(0, 0, 0, 0)') colorCount[c] = (colorCount[c] || 0) + 1; }); });
    return {
      title: document.title,
      lang: document.documentElement.lang, dir: document.documentElement.dir,
      fonts: { h1: font(h1), body: font(document.body), button: font(buttons[0]) },
      h1: h1 ? txt(h1) : '',
      header: header ? { sticky: ['sticky', 'fixed'].includes(cs(header).position), height: Math.round(header.getBoundingClientRect().height), nav: [...header.querySelectorAll('a')].filter(vis).map(txt).filter(Boolean).slice(0, 12) } : null,
      announcement: (() => { const f = document.body.querySelector('*'); const el = [...document.querySelectorAll('[class*=announce],[class*=marquee],[class*=promo],[class*=topbar]')].find(vis); return el ? txt(el).slice(0, 120) : ''; })(),
      buttons: buttons.map(b => ({ text: txt(b).slice(0, 30), bg: cs(b).backgroundColor, color: cs(b).color, radius: parseFloat(cs(b).borderRadius) > 100 ? 'pill' : cs(b).borderRadius, height: Math.round(b.getBoundingClientRect().height) })),
      palette: Object.entries(colorCount).sort((a, b) => b[1] - a[1]).slice(0, 8).map(e => e[0]),
      pageHeight: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight),
      sections,
    };
  }, TRUST.source);
}

(async () => {
  const b = await chromium.launch();
  const res = {};
  for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
    const p = await b.newPage({ viewport: vp, locale: 'he-IL' });
    try { await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); } catch (e) { console.error('load:', e.message); }
    await p.waitForTimeout(2500);
    // close cookie / newsletter popups so they don't lock scroll or pollute the analysis
    for (const t of ['Accept', 'Accept all', 'Decline', 'אישור', 'מסכים', 'Close', 'סגור', 'No thanks']) {
      const el = p.getByRole('button', { name: t, exact: true }).first();
      if (await el.isVisible().catch(() => false)) { await el.click({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(400); }
    }
    await p.keyboard.press('Escape').catch(() => {});
    await p.evaluate(() => { document.querySelectorAll('[role=dialog],[aria-modal=true],[id*=cookie],[class*=cookie],[id*=onetrust]').forEach(e => e.remove()); document.documentElement.style.overflow = document.body.style.overflow = 'visible'; });
    for (let y = 0; y < 30000; y += 800) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(80); }
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(800);
    res[name] = await analyze(p);
    await p.screenshot({ path: path.join(out, name + '.jpg'), fullPage: true, type: 'jpeg', quality: 55 }).catch(() => {});
    await p.close();
  }
  await b.close();
  fs.writeFileSync(path.join(out, 'dna.json'), JSON.stringify({ url, ...res }, null, 2));
  const d = res.desktop, m = res.mobile;
  const md = [
    `# Design DNA — ${d.title}`, `${url}`, '',
    `- **Fonts:** h1 ${d.fonts.h1} · body ${d.fonts.body} · button ${d.fonts.button}`,
    `- **H1:** ${d.h1}`,
    `- **Header:** ${d.header ? `${d.header.sticky ? 'sticky' : 'static'}, ${d.header.height}px, nav: ${d.header.nav.join(' | ')}` : '—'}`,
    `- **Announcement bar:** ${d.announcement || '—'}`,
    `- **Buttons:** ${d.buttons.slice(0, 4).map(x => `"${x.text}" ${x.bg} r=${x.radius} h=${x.height}`).join(' · ')}`,
    `- **Palette (most used):** ${d.palette.join(' · ')}`,
    `- **Page height:** desktop ${d.pageHeight}px · mobile ${m.pageHeight}px · sections ${d.sections.length}`,
    '', '## Section order (desktop)', '',
    '| # | heading | h | imgs | CTAs | trust signal |', '|---|---|---|---|---|---|',
    ...d.sections.map((s, i) => `| ${i + 1} | ${s.heading || s.text.slice(0, 50)} | ${s.height} | ${s.images} | ${s.ctas.slice(0, 3).join(' / ')} | ${s.trust || ''} |`),
    '', 'Screenshots: desktop.jpg, mobile.jpg',
  ].join('\n');
  fs.writeFileSync(path.join(out, 'dna.md'), md);
  console.log(md);
})();
