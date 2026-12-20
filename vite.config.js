import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Use './' so built assets resolve cleanly on any GitHub Pages repository URL
// (e.g. https://<user>.github.io/<repo-name>/) as well as root/custom domains.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
  },
});
