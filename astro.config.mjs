import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

const fontFile = /\.(?:woff2?|ttf|otf|eot)$/i;

export default defineConfig({
  output: 'static',
  build: {
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      // The CSP allows fonts from 'self' only, so a font must never be inlined as a data URI.
      // Returning undefined keeps the default limit for every other asset.
      assetsInlineLimit: (filePath) => (fontFile.test(filePath) ? false : undefined),
    },
  },
  integrations: [react()],
});
