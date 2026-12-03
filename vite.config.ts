import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Builds the interactive lab (the GitHub Pages demo).
export default defineConfig({
  root: 'lab',
  base: './',
  plugins: [react()],
  build: { outDir: '../lab-dist', emptyOutDir: true },
  server: { port: 5173 },
  preview: { port: 4173 },
});
