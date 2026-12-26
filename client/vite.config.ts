import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

const isSsr = process.env.VITE_SSR === '1';

export default defineConfig(() => ({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5001',
    },
  },
  build: {
    outDir: isSsr ? path.resolve(__dirname, 'dist/server') : 'dist/client',
    ...(isSsr
      ? {
          ssr: path.resolve(__dirname, 'server/index.ts'),
          target: 'node20',
          noExternal: [
            // Bundle the app's own source + UI deps so the prod server is a
            // single self-contained file. express/cookie-parser stay external
            // (resolved from node_modules at runtime by node).
            'react',
            'react-dom',
            'react-dom/server',
            'react-router-dom',
            'react-router-dom/server.mjs',
            'lucide-react',
            'axios',
          ],
        }
      : {}),
  },
}));
