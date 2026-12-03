// Envelope + celestial frame sampler
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
const [W, H] = [+(process.argv[2] || 1920), +(process.argv[3] || 1080)];
const out = 'tests/shots'; mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: W, height: H } })).newPage();
const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.goto('http://127.0.0.1:4173/'); await p.waitForSelector('.loader', { state: 'detached', timeout: 30000 });
await p.mouse.move(W * 0.7, H * 0.3); await p.waitForTimeout(2500);
await p.screenshot({ path: `${out}/intro-${W}-env.png` });
await p.click('.btn-seal');
for (const t of [700, 1600, 2600, 3600, 4400, 5200, 6200, 7400, 8600]) {
  await p.waitForTimeout(t - (globalThis.last || 0)); globalThis.last = t;
  await p.screenshot({ path: `${out}/intro-${W}-t${t}.png` });
}
console.log('errors:', errs.length ? errs : 'none'); await b.close();
