import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api/v1': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (/\/node_modules\/(react|react-dom|react-router|scheduler)\//.test(id)) {
              return 'vendor-react';
            }
            if (id.includes('/node_modules/@tanstack/react-query/')) {
              return 'vendor-query';
            }
            if (
              id.includes('/node_modules/lucide-react/') ||
              id.includes('/node_modules/motion/') ||
              id.includes('/node_modules/framer-motion/')
            ) {
              return 'vendor-ui';
            }
            if (
              id.includes('/node_modules/react-hook-form/') ||
              id.includes('/node_modules/@hookform/') ||
              id.includes('/node_modules/zod/')
            ) {
              return 'vendor-form';
            }
            if (id.includes('/node_modules/recharts/')) {
              return 'vendor-charts';
            }
            if (id.includes('/node_modules/@tiptap/')) {
              return 'vendor-editor';
            }
          }
        },
      },
    },
  },
});
