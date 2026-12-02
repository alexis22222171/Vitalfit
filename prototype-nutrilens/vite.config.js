import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  build: { rollupOptions: { input: { index: resolve(process.cwd(), 'index.html'), 'assets/vitalfit-integration': resolve(process.cwd(), 'src/vitalfit-integration.js') } } },
  base: './',
  worker: { format: 'es' },
  server: { headers: {
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Embedder-Policy': 'require-corp',
  } },
  preview: { headers: {
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Embedder-Policy': 'require-corp',
  } },
});
