# Project Status — 3 दिसंबर 2026

**स्थिति:** Live — https://vickiedevil.github.io/angoori-devi-memorial/ (GitHub Pages, repo `VickieDevil/angoori-devi-memorial`)।
स्थान अपडेट: श्री दाऊजी मंदिर, होली चौक, जेवर — exact Google Maps directions (28.12045367526704, 77.55625207857275)।

- Dev: http://127.0.0.1:4173
- Production preview: http://127.0.0.1:4174 (`npm run build && npm run preview`)

## पूर्ण

- [x] Scene 01 — 3D लिफ़ाफ़ा (seal टूटना, flap खुलना, पत्र ऊपर आना, camera dolly)
- [x] Scene 02 — 3D बादल-गलियारा, सूर्य-किरणें, चमेली
- [x] Scene 03 — Primary video, एक बार, कोई native controls नहीं, desktop atmospheric extension, caption, प्रकाश-विलय
- [x] Scene 04 — चुना गया portrait (अपरिवर्तित) + मेहराब, frame, कमल, माला, दीये
- [x] Scene 05 — Tri-fold निमंत्रण, सभी पुष्ट जानकारी, 5 कार्यशील बटन
- [x] Scene 06 — 4 स्मृति चित्र, coverflow, swipe, keyboard, full-screen lightbox
- [x] Scene 07 — Secondary video (वैकल्पिक) → संदेश
- [x] Scene 08 — दीप प्रज्वलन, पुष्प अर्पण, साझा, पुनः देखें
- [x] State machine (`src/lib/machine.ts`), Skip / View ceremony / Replay (पूर्ण reset) / Pause / Mute
- [x] Hash deep-links व browser back/forward
- [x] WebGL fallback (CSS लिफ़ाफ़ा), reduced-motion, adaptive DPR/quality, video load/stall fallback, autoplay-block fallback
- [x] Optimized WebP/MP4 derivatives; originals build से बाहर
- [x] GitHub Pages workflow, OG preview image

## Test परिणाम (production build, system Chrome 158 via playwright-core)

| Viewport | Functional checks | Cinematic flow | Console errors | Horizontal overflow |
|----------|------------------|----------------|----------------|--------------------|
| 360×800 | 44/44 | ✓ | 0 | नहीं |
| 390×844 | 44/44 | ✓ | 0 | नहीं |
| 412×915 | 44/44 | ✓ | 0 | नहीं |
| 768×1024 | 44/44 | ✓ | 0 | नहीं |
| 1920×1080 | 43/43 (swipe check केवल touch पर) | ✓ | 0 | नहीं |

अतिरिक्त: WebGL-बंद → CSS लिफ़ाफ़ा से portrait तक ✓ · reduced-motion ✓ · कोई 4xx/failed request नहीं।
Screenshots: `docs/screenshots/`

## सीमाएँ / शेष

2. संगीत file नहीं दी गई — procedural तानपुरा-drone उपयोग (README में बदलने की विधि)।
3. Testing Chrome (desktop + mobile emulation) में हुई; **असली iPhone Safari / Android पर जाँच अभी शेष** (autoplay नीतियाँ device पर भिन्न हो सकती हैं — fallbacks मौजूद हैं)।
4. 3D library chunk ~223 KB gzip — धीमे नेटवर्क पर लिफ़ाफ़ा आने में कुछ सेकंड (loader दिखता है)।
5. स्मृति चित्र 1 पर मूल "Shot on OnePlus" watermark है — मूल चित्र अपरिवर्तित रखा गया।
6. WhatsApp preview image का absolute URL केवल GitHub Actions build (या `SITE_URL` env) में लगता है।
7. `robots: noindex` रखा गया है — site link से खुलती है पर Google search में नहीं दिखेगी (पारिवारिक निजता हेतु)।
