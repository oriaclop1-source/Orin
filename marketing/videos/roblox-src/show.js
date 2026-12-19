const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] }); const p = await b.newPage();
p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://localhost:8765/index.html'); await p.waitForFunction('window.ready', null, { timeout: 90000 });
for (const bk of [false, true]) { const d = await p.evaluate(b => window.showcase(b), bk); fs.writeFileSync(`kits_${bk ? 'back' : 'front'}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
await b.close(); })();
