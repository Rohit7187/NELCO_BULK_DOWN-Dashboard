import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  // 👇 IMPORTANT: set base to your repo name for GitHub Pages
  base: '/NELCO_BULK_DOWN-Dashboard/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'), // cleaner alias to src folder
    },
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    cors: true,
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    cors: true,
  },
});
