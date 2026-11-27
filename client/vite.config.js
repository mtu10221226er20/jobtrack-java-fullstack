import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The client is a standalone React app. In development it proxies /api to the
// Spring Boot server; the production build is copied into the Spring Boot jar
// so a single Java process serves both the REST API and this SPA.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  },
  build: {
    outDir: '../backend/src/main/resources/static',
    emptyOutDir: true
  }
});
