import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configure Vite to compile assets using relative path resolution (./) and predictable filenames
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    rollupOptions: {
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name].[ext]'
      }
    }
  }
});

