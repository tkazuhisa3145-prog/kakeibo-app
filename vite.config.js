import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // API_PORTだけを参照する。APIキーは VITE_ 接頭辞がないためブラウザ側には埋め込まれない
  const { API_PORT = '3001' } = loadEnv(mode, process.cwd(), 'API_PORT');
  return {
    plugins: [react()],
    server: {
      port: 5173,
      strictPort: true,
      // /api へのリクエストはバックエンドに転送する
      proxy: { '/api': `http://127.0.0.1:${API_PORT}` },
    },
  };
});
