# Asset Manifest

## Originals (अपरिवर्तित — `public/assets/`, build में शामिल नहीं)

| फ़ाइल | आकार | उपयोग |
|------|------|------|
| `photos/ChatGPT Image Dec 3, 2026, 09_08_21 AM.png` | 1086×1448, 2.9 MB | **मुख्य स्मृति portrait** (user द्वारा चुना गया) |
| `photos/IMG_20180605_080024.jpg` | 3456×4608, 2.6 MB | स्मृति चित्र 1 |
| `photos/20240911_192613.jpg` | 4000×1848 (EXIF rotate 90°), 5.1 MB | स्मृति चित्र 2 |
| `photos/20240917_171402.jpg` | 4000×1848 (EXIF rotate 90°), 6.6 MB | स्मृति चित्र 3 |
| `photos/20250618_112340.jpg` | 4000×2252 (EXIF rotate 90°), 6.7 MB | स्मृति चित्र 4 |
| `videos/Grandmother_ascending_golden_sta…_4d36c257.mp4` | 720×1280, 24fps, 8.0s, AAC, 5.6 MB | **Primary** — स्वर्गारोहण यात्रा |
| `videos/Grandmother_ascending_golden_sta…_a609d325.mp4` | 720×1280, 24fps, 8.0s, AAC, 5.4 MB | **Secondary** — अनंत आशीर्वाद |
| `audio/` | खाली | — |

## Optimized derivatives (`public/media/` — website यही उपयोग करती है)

| फ़ाइल | स्रोत | प्रक्रिया |
|------|------|---------|
| `photos/portrait.webp` (1086×1448, 412 KB) | मुख्य portrait | केवल format परिवर्तन, WebP q92 — **कोई crop/retouch/face edit नहीं** |
| `photos/portrait-sm.webp` (640×853) | मुख्य portrait | आकार छोटा (tribute medallion, fallback) |
| `photos/memory-1.webp` (1350×1800) + `-sm` | IMG_20180605_080024.jpg | resize, WebP q84, EXIF हटाया |
| `photos/memory-2.webp` (832×1800) + `-sm` | 20240911_192613.jpg | EXIF orientation लागू, resize, WebP |
| `photos/memory-3.webp` (832×1800) + `-sm` | 20240917_171402.jpg | EXIF orientation लागू, resize, WebP |
| `photos/memory-4.webp` (1013×1800) + `-sm` | 20250618_112340.jpg | EXIF orientation लागू, resize, WebP |
| `videos/journey.mp4` (2.3 MB) | `…4d36c257.mp4` | H.264 CRF23 + faststart, AAC 96k — अनुपात/अवधि अपरिवर्तित |
| `videos/blessings.mp4` (2.2 MB) | `…a609d325.mp4` | वही |
| `videos/*-first.webp`, `*-last.webp` | videos | पहला/अंतिम frame — poster, fallback, background |
| `og-image.jpg` (1200×630) | portrait + text | WhatsApp/social preview (`tools/make-og.mjs` से) |

Derivatives का कोई EXIF/GPS metadata नहीं है।

## Code से बने (original, procedural) assets

| Asset | स्थान |
|------|------|
| लिफ़ाफ़े का कागज़, सोने की नक्काशी, बेलें, rosettes, बूटियाँ (color + bump/roughness/metalness maps) | `src/three/textures.ts` |
| कमल-आकार wax seal (ExtrudeGeometry) व ॐ embossing | `src/three/World.tsx`, `textures.ts` |
| बादल, सूर्य-किरणें, चमेली के फूल, स्वर्ण-कण | `src/three/textures.ts` |
| पीतल दीया + CSS जीवंत लौ, श्वेत कमल, चमेली माला, मंदिर मेहराब, विभाजक, frame band | `src/components/Ornaments.tsx`, `styles.css` |
| तानपुरा-drone, मंदिर घंटी, chime (WebAudio) | `src/lib/audio.ts` |

## External

- Fonts: Google Fonts — *Tiro Devanagari Hindi*, *Noto Serif Devanagari* (SIL Open Font License)।
- कोई बाहरी photograph, stock asset, paid API या external image-generation उपयोग नहीं हुआ।
- External image generation की आवश्यकता नहीं पड़ी, इसलिए कोई generation prompt लंबित नहीं है।
