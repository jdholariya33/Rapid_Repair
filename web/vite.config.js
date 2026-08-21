import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configure Vite to compile assets using relative path resolution (./)
export default defineConfig({
  plugins: [react()],
  base: './'
});
