import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const clientDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(clientDir, '..');

export default defineConfig({
  root: clientDir,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@shared': path.resolve(rootDir, 'shared/src'),
      '@': path.resolve(clientDir, 'src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
      '/media': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: path.resolve(rootDir, 'dist/client'),
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('node_modules/prosemirror-') ||
            id.includes('node_modules/@tiptap/core') ||
            id.includes('node_modules/@tiptap/pm') ||
            id.includes('node_modules/@tiptap/starter-kit') ||
            id.includes('node_modules/@tiptap/extension-')
          ) {
            return 'editor-vendor';
          }
        },
      },
    },
  },
});
