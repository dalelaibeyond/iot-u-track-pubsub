import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    port: 3111,
    host: '0.0.0.0',
    open: true
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  }
});
