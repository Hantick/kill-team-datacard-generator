import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './', // relative, because GitHub Pages serves the site from a subfolder
  plugins: [react()],
});
