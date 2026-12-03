// OG/WhatsApp preview image बनाता है: node tools/make-og.mjs
import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.goto(pathToFileURL(resolve('tools/og.html')).href, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: 'public/media/og-image.jpg', type: 'jpeg', quality: 86 });
await b.close();
console.log('public/media/og-image.jpg');
