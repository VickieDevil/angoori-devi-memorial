import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
await p.goto('http://127.0.0.1:4173/'); await p.waitForSelector('.loader', { state: 'detached', timeout: 30000 });
await p.waitForTimeout(1200); await p.click('.btn-seal');
await p.waitForSelector('.app.scene-celestial', { timeout: 10000 });
const t0 = Date.now();
for (const t of [600, 2000, 3600, 5000]) { await p.waitForTimeout(Math.max(0, t - (Date.now() - t0))); await p.screenshot({ path: `tests/shots/cel-${t}.png` }); }
await b.close();
