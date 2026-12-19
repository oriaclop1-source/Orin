const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [from, to, only] = [+process.argv[2], +process.argv[3], process.argv[4]];
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => console.log('LOG', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8765/index4.html'); await p.waitForFunction('window.ready', null, { timeout: 60000 });
  fs.mkdirSync('frames4', { recursive: true });
  const times = only ? only.split(',').map(Number) : null;
  const list = times || Array.from({ length: to - from }, (_, i) => (from + i) / 30);
  for (const [i, t] of list.entries()) {
    const d = await p.evaluate(t => window.renderAt(t), t);
    const name = times ? `test_${t}.jpg` : `f_${String(from + i).padStart(4, '0')}.jpg`;
    fs.writeFileSync('frames4/' + name, Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close();
})();
