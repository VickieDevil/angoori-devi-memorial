# श्रीमती अंगूरी देवी — A Journey to Eternity

पूज्या दादी जी श्रीमती अंगूरी देवी (शतायु, 100+ वर्ष) की स्मृति में एक cinematic 3D डिजिटल श्रद्धांजलि एवं श्राद्ध-निमंत्रण।
यह पूरी तरह static website है — कोई backend, database या paid API नहीं। GitHub Pages पर निःशुल्क host हो सकती है।

## अनुभव (8 दृश्य)

| # | दृश्य | तकनीक |
|---|------|--------|
| 01 | पवित्र लिफ़ाफ़ा | Three.js / React Three Fiber — असली 3D लिफ़ाफ़ा, hinged flap, कमल-आकार wax seal (extruded), procedural कागज़ व सोने की पन्नी (bump + metalness maps), स्वर्ण-कण, mouse/touch/gyro parallax |
| 02 | दिव्य संक्रमण | 3D बादलों के गलियारे में camera-flight, सूर्य-किरणें, गिरती चमेली (instanced) |
| 03 | स्वर्गारोहण यात्रा | Primary video (`…4d36c257.mp4`) एक बार, मूल 9:16 अनुपात; desktop पर उसी video से बना धुंधला atmospheric extension; अंत में स्वर्णिम-श्वेत प्रकाश में विलय |
| 04 | शाश्वत चित्र | चुना गया portrait — मंदिर-शैली मेहराब, नक्काशीदार frame, श्वेत कमल, चमेली माला, पीतल के दीये (जीवंत लौ) |
| 05 | श्राद्ध निमंत्रण | CSS 3D tri-fold पत्र जो खुलता है; रास्ता / कॉल / WhatsApp / लिंक कॉपी / स्मृतियाँ |
| 06 | शताब्दी की स्मृतियाँ | 3D coverflow, swipe, full-screen lightbox |
| 07 | अनंत आशीर्वाद | Secondary video (`…a609d325.mp4`) वैकल्पिक, फिर संदेश |
| 08 | डिजिटल श्रद्धांजलि | दीप प्रज्वलन (मंदिर-घंटी ध्वनि), पुष्प अर्पण, साझा करें |

Controls: परिचय छोड़ें · कार्यक्रम तुरंत देखें · यात्रा पुनः देखें · Animation रोकें · ध्वनि · WhatsApp · लिंक कॉपी · Full-screen gallery।

Direct links: `#shraddhanjali`, `#karyakram`, `#smritiyan`, `#aashirwad`, `#deep`

## चलाना

```bash
npm install
npm run dev        # http://127.0.0.1:4173
npm run build      # dist/ (production)
npm run preview    # http://127.0.0.1:4174 (production preview)
```

## Tests (local Chrome आवश्यक)

```bash
node tests/functional.mjs http://127.0.0.1:4174/ 390 844   # 44 functional checks
node tests/journey.mjs    http://127.0.0.1:4174/ 1920 1080 # पूरा cinematic flow + screenshots
node tests/fallback.mjs                                     # WebGL-बंद व reduced-motion
node tools/make-og.mjs                                      # WhatsApp preview image पुनः बनाएँ
```

## जानकारी बदलना

सभी तथ्य केवल एक फ़ाइल में हैं: `src/data/memorial.ts`
(नाम, तिथियाँ, समय, स्थान, संपर्क, श्लोक, map link)।
Exact location मिलने पर `MAP_URL` में verified Google Maps link डालें।

## संगीत

`public/assets/audio/` खाली है, इसलिए WebAudio से बना शांत तानपुरा-drone व घंटी उपयोग होती है।
अपना संगीत जोड़ने हेतु: फ़ाइल को `public/media/audio/ambient.mp3` में रखें और
`src/lib/audio.ts` में `AMBIENT_FILE` को `` `${import.meta.env.BASE_URL}media/audio/ambient.mp3` `` करें।

**Live:** https://vickiedevil.github.io/angoori-devi-memorial/

## GitHub Pages पर publish

1. GitHub पर नया repository बनाएँ और यह folder push करें (`main` branch)।
2. Repository → Settings → Pages → Source: **GitHub Actions**।
3. `.github/workflows/deploy.yml` अपने-आप build कर publish करेगा, और WhatsApp preview हेतु absolute `og:image` लगाएगा।

**निजता:** `public/assets/` की original फ़ाइलें (EXIF/location metadata सहित) build से स्वतः हटा दी जाती हैं।
फिर भी यदि repository public होगी तो originals repository में दिखेंगे — चाहें तो `public/assets/` को `.gitignore` में जोड़ें
(website केवल `public/media/` उपयोग करती है)।
