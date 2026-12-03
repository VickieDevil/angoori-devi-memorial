// WebGL-disabled + reduced-motion resilience
import { chromium } from 'playwright-core';
for (const [label, args, rm] of [['no-webgl', ['--disable-3d-apis', '--disable-webgl'], 'no-preference'], ['reduced-motion', [], 'reduce']]) {
  const b = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required', ...args] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: rm });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://127.0.0.1:4174/'); await p.waitForSelector('.loader', { state: 'detached', timeout: 30000 });
  await p.waitForTimeout(1000);
  const hasCanvas = !!(await p.$('canvas'));
  const cssEnv = !!(await p.$('.css-env'));
  await p.screenshot({ path: `tests/shots/${label}-envelope.png` });
  await p.click('.btn-seal');
  const t0 = Date.now();
  await p.waitForSelector('.scene-video', { timeout: 15000 });
  const tVideo = Date.now() - t0;
  await p.waitForSelector('.scene-portrait', { timeout: 25000 });
  console.log(label, { webglCanvas: hasCanvas, cssEnvelope: cssEnv, secondsToVideo: (tVideo / 1000).toFixed(1), reachedPortrait: true, errors: errs.length ? errs : 'none' });
  await b.close();
}
