import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import legacy from '@vitejs/plugin-legacy';
import customProperties from 'postcss-custom-properties';

// У розробці запити до API, фото і прев'ю йдуть на бек (backend/, порт 3000)
const API = process.env.API_URL || 'http://localhost:3000';

// Старі браузери, які ще маємо підтримувати (старі телефони, вбудовані браузери).
const OLD_BROWSERS = ['defaults', 'chrome >= 61', 'safari >= 11', 'ios >= 11', 'firefox >= 60', 'samsung >= 8', 'not dead'];

export default defineConfig({
  plugins: [
    react(),
    // Окремий ES5-бандл + поліфіли для браузерів без сучасного JS / type="module"
    legacy({ targets: OLD_BROWSERS, modernPolyfills: true }),
  ],
  css: {
    postcss: {
      // Дублює кожне var(--x) статичним значенням із :root — браузери без CSS-змінних отримають кольори
      plugins: [customProperties({ preserve: true })],
    },
  },
  build: {
    // lightningcss додасть префікси (-webkit-…) і перепише inset тощо під старі браузери
    cssTarget: ['chrome61', 'safari11', 'ios11', 'firefox60', 'edge79'],
  },
  server: {
    proxy: {
      '/api': API,
      '/uploads': API,
      '/thumbs': API,
    },
  },
});
