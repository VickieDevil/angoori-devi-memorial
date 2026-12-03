// Functional QA — node tests/functional.mjs [baseUrl] [W] [H]
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const base = process.argv[2] || 'http://127.0.0.1:4173/';
const W = +(process.argv[3] || 390);
const H = +(process.argv[4] || 844);
const tag = `${W}x${H}`;
mkdirSync('tests/shots', { recursive: true });
const results = [];
const ok = (name, pass, info = '') => {
  results.push({ name, pass, info });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${info ? '  — ' + info : ''}`);
};

const browser = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: W < 800, isMobile: W < 800, permissions: ['clipboard-read', 'clipboard-write'] });
const page = await ctx.newPage();
const errors = [];
const bad = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(e.message));
page.on('response', (r) => r.status() >= 400 && bad.push(`${r.status()} ${r.url()}`));
page.on('requestfailed', (r) => !/googleapis|gstatic/.test(r.url()) && bad.push(`FAILED ${r.url()} ${r.failure()?.errorText}`));
await page.addInitScript(() => {
  window.__opened = [];
  window.open = (u) => {
    window.__opened.push(String(u));
    return null;
  };
});

const docOverflow = () => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth || document.body.scrollWidth > window.innerWidth);
const sceneScrollX = () => page.evaluate(() => {
  const s = document.querySelector('.scene-holder .scene');
  if (!s) return 0;
  s.scrollLeft = 500;
  const v = s.scrollLeft;
  s.scrollLeft = 0;
  return v;
});
const ready = () => page.waitForSelector('.loader', { state: 'detached', timeout: 30000 });

// 1. Envelope + View Ceremony Immediately
await page.goto(base);
await ready();
await page.waitForTimeout(800);
ok('envelope title', (await page.textContent('.envelope-title')).includes('श्रीमती अंगूरी देवी'));
ok('envelope: no doc overflow', !(await docOverflow()));
await page.click('text=कार्यक्रम तुरंत देखें');
await page.waitForSelector('.scene-invite .letter-open', { timeout: 10000 });
await page.waitForTimeout(600);
const letter = await page.textContent('.letter-open');
for (const s of ['द्वादशा, पगड़ी बंधन, ब्राह्मण भोज व प्रीतिभोज', 'शुक्रवार', '11 दिसंबर 2026', 'प्रातः 11 बजे से', 'होली चौक, जेवर, गौतम बुद्ध नगर', 'समस्त वशिष्ठ परिवार', 'विकास शर्मा', '9837265494', 'श्रीमती अंगूरी देवी']) {
  ok(`ceremony text: ${s}`, letter.includes(s));
}
// शोकाकुल परिवार — क्रम सहित
const famOrder = ['विशेष निवेदन', 'कृपया अंतिम यात्रा में सम्मिलित होने वाले सभी महानुभाव महाप्रसादी ग्रहण करने हेतु अवश्य पधारें।', 'शोकाकुल परिवार', 'पुत्रगण', 'श्री राम प्रकाश शर्मा', 'श्री नन्द किशोर शर्मा', 'भतीजा', 'श्री रामकुमार शर्मा', 'पौत्रगण', 'संजीव शर्मा', 'विकास शर्मा', 'आकाश शर्मा', 'शिवा शर्मा', 'यतीश शर्मा', 'दीपक शर्मा', 'दुष्यंत शर्मा', 'देव शर्मा', 'प्रपौत्रगण', 'माधव शर्मा', 'केशव शर्मा', 'समस्त वशिष्ठ परिवार', 'संपर्क', 'विकास शर्मा — 9837265494'];
let pos = letter.indexOf('होली चौक'), inOrder = true;
for (const t of famOrder) { const i = letter.indexOf(t, pos); if (i < 0) { inOrder = false; console.log('  missing/out of order:', t); break; } pos = i; }
ok('special note below ceremony + family names in exact order', inOrder);
const clipped = await page.evaluate(async () => {
  const s = document.querySelector('.scene-invite');
  const out = [];
  for (const el of document.querySelectorAll('.special-note, .family-h, .family-rel, .family-names li, .family-all, .family-contact')) {
    el.scrollIntoView({ block: 'center' });
    await new Promise((r) => setTimeout(r, 30));
    if (el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().right > innerWidth || el.getBoundingClientRect().left < 0) out.push(el.textContent);
  }
  s.scrollTo(0, 0);
  return out;
});
ok('family section: no clipping', clipped.length === 0, clipped.join(' | '));
await page.$eval('.family', (e) => e.scrollIntoView({ block: 'start' }));
await page.waitForTimeout(1300);
await page.screenshot({ path: `tests/shots/${tag}-f-family.png` });
await page.$eval('.special-note', (e) => e.scrollIntoView({ block: 'center' }));
await page.waitForTimeout(300);
await page.screenshot({ path: `tests/shots/${tag}-f-note.png` });
await page.$eval('.scene-invite', (e) => e.scrollTo(0, 0));
ok('hash = #karyakram', (await page.evaluate(() => location.hash)) === '#karyakram');
const tel = await page.getAttribute('.letter-actions a[href^="tel:"]', 'href');
ok('call button href', tel === 'tel:+919837265494', tel);
const map = await page.getAttribute('.letter-actions a[href*="google.com/maps"]', 'href');
ok('map button (exact directions)', map === 'https://www.google.com/maps/dir/?api=1&destination=28.12045367526704,77.55625207857275', map);
await page.click('.letter-actions >> text=WhatsApp पर भेजें');
const wa = await page.evaluate(() => window.__opened.at(-1) || '');
ok('WhatsApp share url', wa.startsWith('https://wa.me/?text=') && decodeURIComponent(wa).includes('11 दिसंबर 2026') && decodeURIComponent(wa).includes('9837265494'));
await page.click('.letter-actions >> text=लिंक कॉपी करें');
await page.waitForTimeout(300);
ok('copy link toast', (await page.textContent('.toast')).includes('कॉपी'));
ok('invitation: no horizontal scroll', !(await docOverflow()) && (await sceneScrollX()) === 0);
await page.screenshot({ path: `tests/shots/${tag}-f-invite.png` });

// 2. Gallery — 4 photos + lightbox
await page.click('.letter-actions >> text=स्मृतियाँ देखें');
await page.waitForSelector('.scene-gallery');
await page.waitForTimeout(2200);
const photos = await page.$$eval('.cf-item img', (imgs) => imgs.map((i) => ({ src: i.currentSrc, w: i.naturalWidth })));
ok('gallery: 4 photos', photos.length === 4, photos.map((p) => p.src.split('/').pop()).join(', '));
// lazy images: सबको active बनाकर load कराएँ
for (let i = 1; i < 4; i++) {
  await page.click('.gallery-nav .icon-btn[aria-label="अगला चित्र"]');
  await page.waitForTimeout(700);
}
await page.waitForTimeout(800);
const loaded = await page.$$eval('.cf-item img', (imgs) => imgs.map((i) => i.complete && i.naturalWidth > 0));
ok('gallery: all 4 loaded', loaded.every(Boolean), JSON.stringify(loaded));
ok('gallery: no horizontal scroll', !(await docOverflow()) && (await sceneScrollX()) === 0);
// swipe (touch) back
if (W < 800) {
  const box = await page.$eval('.coverflow', (e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  // असली touch swipe (CDP)
  const cdp = await ctx.newCDPSession(page);
  const tp = (x) => [{ x, y: box.y }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp(box.x - 110) });
  for (let k = 1; k <= 6; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp(box.x - 110 + k * 37) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(500);
  const act = await page.$eval('.gallery-dots .on', (e) => [...e.parentNode.children].indexOf(e));
  ok('gallery: swipe navigation', act === 2, `active=${act}`);
}
await page.click('text=पूर्ण स्क्रीन');
await page.waitForSelector('.lightbox-img');
await page.waitForTimeout(700);
const lb = await page.$eval('.lightbox-img', (i) => ({ w: i.naturalWidth, r: i.getBoundingClientRect() }));
ok('lightbox opens full photo', lb.w > 600 && lb.r.width <= W + 1, `natural ${lb.w}, shown ${Math.round(lb.r.width)}x${Math.round(lb.r.height)}`);
await page.screenshot({ path: `tests/shots/${tag}-f-lightbox.png` });
await page.keyboard.press('Escape');
await page.waitForTimeout(300);
ok('lightbox closes (Esc)', !(await page.$('.lightbox')));

// 3. Blessings video
await page.click('.chapter-bar .icon-btn-next');
await page.waitForSelector('.scene-blessings');
await page.waitForTimeout(1200);
await page.click('text=चलचित्र देखें');
await page.waitForSelector('.scene-video video');
await page.waitForTimeout(2500);
const bv = await page.evaluate(() => { const v = document.querySelector('video'); return { t: v.currentTime, src: v.currentSrc, loop: v.loop, controls: v.controls, w: v.videoWidth, h: v.videoHeight }; });
ok('secondary video plays', bv.t > 0.5 && bv.src.includes('blessings.mp4') && !bv.loop && !bv.controls, JSON.stringify(bv));
await page.screenshot({ path: `tests/shots/${tag}-f-blessings-video.png` });
await page.waitForSelector('.bl-message', { timeout: 15000 });
await page.waitForTimeout(2500);
const msg = await page.textContent('.bl-message');
ok('blessings message after video', msg.includes('आपका स्नेह हमारी धरोहर है।') && msg.includes('ॐ शान्तिः शान्तिः शान्तिः'));
await page.screenshot({ path: `tests/shots/${tag}-f-blessings-msg.png` });

// 4. Tribute — diya + flowers
await page.click('text=दीप प्रज्वलित करें');
await page.waitForSelector('.scene-tribute');
await page.waitForTimeout(1500);
const lit0 = await page.$$eval('.tr-diyas .diya.lit', (d) => d.length);
await page.click('.tr-actions >> text=दीप प्रज्वलित करें');
await page.click('.tr-actions >> text=दीप प्रज्वलित करें');
await page.waitForTimeout(400);
const lit1 = await page.$$eval('.tr-diyas .diya.lit', (d) => d.length);
ok('diya lighting', lit1 === lit0 + 2, `${lit0} → ${lit1}`);
await page.click('.tr-actions >> text=पुष्प अर्पित करें');
await page.waitForTimeout(3600);
const blooms = await page.$$eval('.offer-bloom', (b) => b.length);
ok('flower offering', blooms > 0, `${blooms} blooms`);
ok('tribute: no horizontal scroll', !(await docOverflow()) && (await sceneScrollX()) === 0);
await page.screenshot({ path: `tests/shots/${tag}-f-tribute.png` });

// 5. Pause
await page.click('.top-controls [aria-label="Animation रोकें"]');
ok('pause toggles', await page.evaluate(() => document.documentElement.classList.contains('is-paused')));
await page.click('.top-controls [aria-label="Animation पुनः चलाएँ"]');

// 6. Replay → envelope reset, then Skip Introduction
await page.click('.tr-actions >> text=पुनः देखें');
await page.waitForSelector('.envelope-ui', { timeout: 5000 });
await page.waitForTimeout(800);
const rs = await page.evaluate(() => ({ scene: document.querySelector('.app').className.match(/scene-(\w+)/)[1], hash: location.hash }));
ok('replay resets to envelope', rs.scene === 'envelope' && rs.hash === '', JSON.stringify(rs));
await page.waitForSelector('.loader', { state: 'detached', timeout: 20000 });
await page.click('.btn-seal');
await page.waitForTimeout(1500);
await page.click('text=परिचय छोड़ें');
await page.waitForSelector('.scene-portrait', { timeout: 5000 });
await page.waitForTimeout(2500);
const pimg = await page.$eval('.shrine-inner img', (i) => ({ src: i.currentSrc, w: i.naturalWidth, h: i.naturalHeight }));
ok('skip intro → portrait (selected portrait)', pimg.src.endsWith('portrait.webp') && pimg.w === 1086 && pimg.h === 1448, JSON.stringify(pimg));
const ptxt = await page.textContent('.tribute-text');
for (const s of ['विनम्र श्रद्धांजलि', 'पूज्या दादी जी', 'श्रीमती अंगूरी देवी', '(शतायु, 100+ वर्ष)', '30 नवंबर 2026', 'नैनं छिन्दन्ति शस्त्राणि नैनं दहति पावकः।', 'न चैनं क्लेदयन्त्यापो न शोषयति मारुतः॥', '— श्रीमद्भगवद्गीता 2.23', 'आपका आशीर्वाद सदा हम पर बना रहे।', 'ईश्वर पुण्यात्मा को अपने श्रीचरणों में स्थान दें।']) {
  ok(`portrait text: ${s}`, ptxt.includes(s));
}
ok('portrait: no horizontal scroll', !(await docOverflow()) && (await sceneScrollX()) === 0);
const jv = await page.evaluate(() => [...document.querySelectorAll('video')].length);
ok('videos detached after skip', jv === 0, `${jv} video elements in DOM`);

// 7. Deep link
await page.goto(base + '#smritiyan');
await ready();
await page.waitForTimeout(1000);
ok('deep link #smritiyan', !!(await page.$('.scene-gallery')));

console.log('\nCONSOLE ERRORS:', errors.length ? errors : 'none');
console.log('BAD RESPONSES:', bad.length ? bad : 'none');
const failed = results.filter((r) => !r.pass);
console.log(`\n${tag}: ${results.length - failed.length}/${results.length} passed`);
await browser.close();
process.exit(failed.length || errors.length ? 1 : 0);
