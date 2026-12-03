import { chromium } from 'playwright-core';
const [url, W, H] = [process.argv[2], +process.argv[3], +process.argv[4]];
const b = await chromium.launch({ channel: 'chrome' });
const p = await (await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true })).newPage();
await p.goto(url); await p.waitForSelector('.loader', { state: 'detached', timeout: 30000 }); await p.waitForTimeout(2500);
console.log(await p.evaluate((W) => {
  const s = document.querySelector('.scene-holder .scene');
  const out = [];
  s.querySelectorAll('*').forEach((e) => { const r = e.getBoundingClientRect(); if (r.right > W + 1 || r.left < -1) out.push(`${e.tagName}.${(e.className.baseVal ?? e.className)} L${r.left|0} R${r.right|0}`); });
  return `scrollW=${s.scrollWidth} clientW=${s.clientWidth}\n` + out.slice(0, 12).join('\n');
}, W));
await b.close();
