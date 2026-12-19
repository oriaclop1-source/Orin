// Quick "does this business need a new site?" check (Playwright).
// Usage: node tools/site_check.js <url> [<url> ...]   → one JSON line per site.
// Signals: reachable, https, mobile viewport, real mobile fit, copyright year, builder, load time, title.
const { chromium } = require('playwright');
(async () => {
  const urls = process.argv.slice(2);
  if (!urls.length) { console.error('usage: node tools/site_check.js <url> ...'); process.exit(1); }
  const b = await chromium.launch();
  for (let u of urls) {
    if (!/^https?:/.test(u)) u = 'http://' + u;
    const out = { url: u };
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, ignoreHTTPSErrors: true });
    const pg = await ctx.newPage(); const t0 = Date.now();
    try {
      const r = await pg.goto(u, { waitUntil: 'domcontentloaded', timeout: 25000 });
      await pg.waitForTimeout(1500);
      out.status = r ? r.status() : null; out.final = pg.url(); out.https = pg.url().startsWith('https:'); out.load_ms = Date.now() - t0;
      Object.assign(out, await pg.evaluate(() => {
        const h = document.documentElement.outerHTML, txt = document.body ? document.body.innerText : '';
        const yrs = [...txt.matchAll(/(?:©|copyright|כל הזכויות)[^\n]{0,40}?((?:19|20)\d\d)/gi)].map(m => +m[1]);
        const b = /wix\.com|wixstatic/.test(h) ? 'wix' : /wp-content|wordpress/i.test(h) ? 'wordpress' : /cdn\.shopify/.test(h) ? 'shopify' : /webflow/.test(h) ? 'webflow' : /site123|s123/.test(h) ? 'site123' : /tapuz|mysites|homepage\.co\.il|maavarim|webs\.com|tripod|geocities/.test(h) ? 'old-builder' : /<frameset|<marquee|<font /i.test(h) ? 'very-old-html' : 'custom/unknown';
        return { title: document.title.slice(0, 80), viewport_meta: !!document.querySelector('meta[name=viewport]'), overflow_px: Math.max(0, document.documentElement.scrollWidth - innerWidth), copyright_year: yrs.length ? Math.max(...yrs) : null, builder: b, has_booking: /book|הזמ(נ|ן) תור|קבע(ו)? תור|calendly|bookit|tor4you/i.test(h), has_whatsapp: /wa\.me|whatsapp/i.test(h), words: txt.split(/\s+/).length };
      }));
      // need score 0-3: no https, not mobile, old year, broken
      const y = new Date().getFullYear();
      out.need = [!out.https && 'no-https', (!out.viewport_meta || out.overflow_px > 20) && 'not-mobile', out.copyright_year && out.copyright_year < y - 3 && 'old-' + out.copyright_year, out.status >= 400 && 'broken', out.words < 60 && 'nearly-empty', ['old-builder', 'very-old-html'].includes(out.builder) && out.builder].filter(Boolean);
    } catch (e) { out.error = String(e.message).split('\n')[0]; out.need = ['unreachable']; }
    console.log(JSON.stringify(out)); await ctx.close();
  }
  await b.close();
})();
