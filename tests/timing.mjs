import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
p.on('console', (m) => console.log('console:', m.text()));
await p.goto('http://127.0.0.1:4173/'); await p.waitForSelector('.loader', { state: 'detached', timeout: 30000 });
await p.waitForTimeout(1500);
await p.click('.btn-seal'); const t0 = Date.now(); let last = '';
while (Date.now() - t0 < 20000) {
  const c = await p.evaluate(() => (document.querySelector('.app').className.match(/scene-(\w+)/) || [])[1]);
  if (c !== last) { console.log(((Date.now() - t0) / 1000).toFixed(2), c); last = c; }
  await p.waitForTimeout(100);
}
await b.close();
