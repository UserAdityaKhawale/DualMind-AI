import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: '/DualMind-AI/',
  plugins: [react(), tailwindcss()],
  build: {
    outDir: 'dist-landing',
    emptyOutDir: true,
    rollupOptions: { input: resolve(import.meta.dirname, 'landing.html') },
  },
});
