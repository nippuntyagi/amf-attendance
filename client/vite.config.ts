import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';

const isSsr = process.env.VITE_SSR === '1';

// SPA fallback: serve index.html for any non-API route in dev so client-side
// routing (e.g. window.location.href = '/dashboard') works without a 404.
const spaFallback = () => ({
  configureServer(server: any) {
    server.middlewares.use((req: any, res: any, next: any) => {
      if (
        req.url!.startsWith('/api') ||
        req.url!.startsWith('/@fs') ||
        req.url!.startsWith('/@vite') ||
        req.url!.startsWith('/src')
      ) {
        return next();
      }
      const ext = path.extname(req.url!);
      if (!ext) {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/html');
        return res.end(fs.createReadStream(path.resolve(__dirname, 'index.html')));
      }
      next();
    });
  },
});

export default defineConfig(() => ({
  plugins: [react(), spaFallback()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@app': path.resolve(__dirname, './src/app'),
      '@pres': path.resolve(__dirname, './src/pres'),
      '@shares': path.resolve(__dirname, './shares'),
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
