import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    proxy: {
      '/v3.0': {
        target: 'https://api.jamendo.com',
        changeOrigin: true,
        secure: false,
      }
    }
  }
});
