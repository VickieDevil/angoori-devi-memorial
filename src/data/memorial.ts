/**
 * पुष्टि की गई स्मृति-जानकारी — इसी एक फ़ाइल से पूरी website पढ़ती है।
 * कोई तथ्य बदलना हो तो केवल यहाँ बदलें।
 */
export const MEMORIAL = {
  honorific: 'पूज्या दादी जी',
  name: 'श्रीमती अंगूरी देवी',
  age: 'शतायु, 100+ वर्ष',
  passing: '30 नवंबर 2026',
  ceremony: {
    rituals: 'द्वादशा, पगड़ी बंधन, ब्राह्मण भोज व प्रीतिभोज',
    day: 'शुक्रवार',
    date: '11 दिसंबर 2026',
    time: 'प्रातः 11 बजे से',
    venue: 'श्री दाऊजी मंदिर, होली चौक, जेवर, गौतम बुद्ध नगर, उत्तर प्रदेश',
  },
  family: 'समस्त वशिष्ठ परिवार',
  /** शोकाकुल परिवार — क्रम व वर्तनी परिवार द्वारा दी गई, अपरिवर्तित रखें */
  familyGroups: [
    { relation: 'पुत्रगण', names: ['श्री राम प्रकाश शर्मा', 'श्री नन्द किशोर शर्मा'] },
    { relation: 'पुत्रवधुएँ', names: ['श्रीमती बृजेश शर्मा', 'श्रीमती गीता शर्मा'] },
    { relation: 'भतीजा', names: ['श्री रामकुमार शर्मा'] },
    {
      relation: 'पौत्रगण',
      names: ['संजीव शर्मा', 'विकास शर्मा', 'आकाश शर्मा', 'शिवा शर्मा', 'यतीश शर्मा', 'दीपक शर्मा', 'दुष्यंत शर्मा', 'देव शर्मा'],
    },
    { relation: 'पौत्रवधुएँ', names: ['कविता शर्मा', 'छाया शर्मा'] },
    { relation: 'पौत्रियाँ', names: ['मोहिनी शर्मा', 'लक्ष्मी शर्मा'] },
    { relation: 'प्रपौत्रगण', names: ['माधव शर्मा', 'केशव शर्मा'] },
    { relation: 'प्रपौत्रियाँ', names: ['यस्वी', 'पायल', 'सिद्धि'] },
  ],
  specialNote: {
    heading: 'विशेष निवेदन',
    text: 'कृपया अंतिम यात्रा में सम्मिलित होने वाले सभी महानुभाव महाप्रसादी ग्रहण करने हेतु अवश्य पधारें।',
  },
  contact: { name: 'विकास शर्मा', phone: '9837265494' },
  shloka: [
    'नैनं छिन्दन्ति शस्त्राणि नैनं दहति पावकः।',
    'न चैनं क्लेदयन्त्यापो न शोषयति मारुतः॥',
  ],
  shlokaSource: '— श्रीमद्भगवद्गीता 2.23',
  blessing: [
    'आपका आशीर्वाद सदा हम पर बना रहे।',
    'ईश्वर पुण्यात्मा को अपने श्रीचरणों में स्थान दें।',
  ],
} as const;

/** परिवार द्वारा दिया गया सत्यापित स्थान — श्री दाऊजी मंदिर (Google Maps directions; Android/iPhone पर Maps app खुलता है) */
export const VENUE_COORDS = { lat: 28.12045367526704, lng: 77.55625207857275 };
export const MAP_URL = 'https://www.google.com/maps/dir/?api=1&destination=28.12045367526704,77.55625207857275';

export const TEL_URL = `tel:+91${MEMORIAL.contact.phone}`;

const BASE = import.meta.env.BASE_URL;
export const media = (p: string) => `${BASE}media/${p}`;

export const ASSETS = {
  portrait: media('photos/portrait.webp'),
  portraitSm: media('photos/portrait-sm.webp'),
  memories: [1, 2, 3, 4].map((i) => ({
    full: media(`photos/memory-${i}.webp`),
    thumb: media(`photos/memory-${i}-sm.webp`),
  })),
  journey: {
    src: media('videos/journey.mp4'),
    poster: media('videos/journey-first.webp'),
    last: media('videos/journey-last.webp'),
  },
  blessings: {
    src: media('videos/blessings.mp4'),
    poster: media('videos/blessings-first.webp'),
    last: media('videos/blessings-last.webp'),
  },
};

/** Build के समय दिया गया public URL (GitHub Pages) — sharing हमेशा इसी से */
const SITE_URL: string | undefined = import.meta.env.VITE_SITE_URL;

export function pageUrl(): string {
  if (SITE_URL) return SITE_URL;
  const u = new URL(window.location.href);
  u.hash = '';
  u.search = '';
  return u.toString();
}

export function shareText(url = pageUrl()): string {
  const c = MEMORIAL.ceremony;
  return [
    'ॐ',
    `विनम्र श्रद्धांजलि — ${MEMORIAL.honorific} ${MEMORIAL.name} (${MEMORIAL.age})`,
    `स्वर्गवास : ${MEMORIAL.passing}`,
    '',
    `श्राद्ध कार्यक्रम : ${c.rituals}`,
    `दिनांक : ${c.day}, ${c.date}`,
    `समय : ${c.time}`,
    `स्थान : ${c.venue}`,
    `रास्ता : ${MAP_URL}`,
    '',
    `शोकाकुल : ${MEMORIAL.family}`,
    `संपर्क : ${MEMORIAL.contact.name}, ${MEMORIAL.contact.phone}`,
    ...(url ? ['', `डिजिटल श्रद्धांजलि : ${url}`] : []),
  ].join('\n');
}

export const WHATSAPP_URL = () => `https://wa.me/?text=${encodeURIComponent(shareText())}`;
