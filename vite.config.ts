import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // Benarkan semua host
      allowedHosts: true,

      // Proxy API ke Ubuntu Server anda
      proxy: {
        '/api': {
          target: env.VITE_API_URL || 'http://192.168.0.18:3000',
          changeOrigin: true,
        }
      }
    },
  };
});