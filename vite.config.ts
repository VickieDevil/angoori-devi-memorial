import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { rmSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * public/assets/ में परिवार की ORIGINAL फ़ाइलें हैं (भारी + EXIF metadata)।
 * इन्हें GitHub Pages पर publish नहीं करना — build के बाद dist से हटा देते हैं।
 * Website केवल public/media/ के optimized derivatives उपयोग करती है।
 */
function excludeOriginals(): Plugin {
  return {
    name: 'exclude-original-assets',
    apply: 'build',
    closeBundle() {
      const p = resolve(__dirname, 'dist/assets');
      if (existsSync(p)) rmSync(p, { recursive: true, force: true });
    },
  };
}

/**
 * WhatsApp/Facebook preview हेतु og:image का absolute URL चाहिए।
 * Build के समय SITE_URL (जैसे https://user.github.io/repo/) दें — GitHub Actions यह स्वयं देता है।
 */
function absoluteOg(): Plugin {
  return {
    name: 'absolute-og',
    transformIndexHtml(html) {
      const site = process.env.SITE_URL;
      if (!site) return html;
      const base = site.endsWith('/') ? site : site + '/';
      return html
        .replace('content="./media/og-portrait.jpg"', `content="${base}media/og-portrait.jpg"`)
        .replace('<meta property="og:type"', `<meta property="og:url" content="${base}" />
    <meta property="og:type"`);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), excludeOriginals(), absoluteOg()],
  build: {
    assetsDir: 'static',
    target: 'es2019',
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three', '@react-three/fiber'],
          drei: ['@react-three/drei'],
          gsap: ['gsap'],
        },
      },
    },
  },
  server: { port: 4173, strictPort: false },
});
