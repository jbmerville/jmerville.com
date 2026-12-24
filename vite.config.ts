import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // firebase.json serves the "build" folder.
  build: { outDir: 'build' },
  server: { port: 3055 },
  preview: { port: 3055 },
});
