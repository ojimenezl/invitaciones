import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';

const src = (path: string) => fileURLToPath(new URL(`./src/${path}`, import.meta.url));

export default defineConfig({
  // Absolute base so routes like /ana-luis still load /assets correctly.
  base: '/',
  appType: 'spa',
  resolve: {
    alias: {
      '@domain': src('domain'),
      '@application': src('application'),
      '@infrastructure': src('infrastructure'),
      '@presentation': src('presentation'),
      '@scenes': src('scenes'),
      '@content': src('content'),
      '@assets': src('assets'),
    },
  },
});
