// Cinematic flow smoke test: envelope → opening → celestial → journey → portrait → chapters
// उपयोग: node tests/journey.mjs [url] [width] [height] [outDir]
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const url = process.argv[2] || 'http://127.0.0.1:4173/';
const W = +(process.argv[3] || 390);
const H = +(process.argv[4] || 844);
const out = process.argv[5] || 'tests/shots';
mkdirSync(out, { recursive: true });
const tag = `${W}x${H}`;

const browser = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: W < 800, isMobile: W < 800 });
const page = await ctx.newPage();
const errors = [];
const failed = [];
page.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') errors.push(`[${m.type()}] ${m.text()}`);
});
page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`));
page.on('requestfailed', (r) => failed.push(`${r.url()} ${r.failure()?.errorText}`));
page.on('response', (r) => {
  if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
});

const shot = (n) => page.screenshot({ path: `${out}/${tag}-${n}.png` });
const overflow = () => page.evaluate(() => {
  const els = [...document.querySelectorAll('.scene, body, html')];
  return els.some((e) => e.scrollWidth > e.clientWidth + 1) ? els.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.className || e.tagName) : false;
});

const t0 = Date.now();
await page.goto(url, { waitUntil: 'domcontentloaded' });
await page.waitForSelector('.loader', { state: 'detached', timeout: 30000 });
console.log('ready in', Date.now() - t0, 'ms');
await page.waitForTimeout(2200);
await shot('01-envelope');
await page.click('.btn-seal');
await page.waitForTimeout(1300);
await shot('02-opening');
await page.waitForTimeout(1500);
await shot('03-opening-late');
await page.waitForSelector('.scene-celestial, .app.scene-celestial', { timeout: 8000 }).catch(() => undefined);
await page.waitForTimeout(1800);
await shot('04-celestial');
await page.waitForSelector('.scene-video', { timeout: 12000 });
await page.waitForTimeout(800);
await shot('05-journey-start');
await page.waitForTimeout(3200);
await shot('06-journey-caption');
const vinfo = await page.evaluate(() => {
  const v = document.querySelector('video');
  return v && { t: v.currentTime, d: v.duration, paused: v.paused, muted: v.muted, rs: v.readyState, w: v.videoWidth, h: v.videoHeight, loop: v.loop, controls: v.controls };
});
console.log('video', JSON.stringify(vinfo));
await page.waitForSelector('.scene-portrait', { timeout: 15000 });
await page.waitForTimeout(3500);
await shot('07-portrait');
console.log('portrait overflow:', await overflow());
const portraitSrc = await page.$eval('.shrine-inner img', (i) => ({ src: i.currentSrc, nw: i.naturalWidth, nh: i.naturalHeight }));
console.log('portrait img', JSON.stringify(portraitSrc));

for (const [i, name] of [['08', 'invitation'], ['09', 'gallery'], ['10', 'blessings'], ['11', 'tribute']]) {
  await page.click('.chapter-bar .icon-btn-next');
  await page.waitForTimeout(name === 'invitation' ? 3600 : 2600);
  await shot(`${i}-${name}`);
  console.log(name, 'overflow:', await overflow());
}
console.log('hash', await page.evaluate(() => location.hash));
console.log('ERRORS', errors.length ? errors.join('\n') : 'none');
console.log('FAILED', failed.length ? failed.join('\n') : 'none');
await browser.close();
