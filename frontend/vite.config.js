import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const createApiProxy = (target) => ({
  '/api': {
    target,
    changeOrigin: true,
  },
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiProxyTarget = env.VITE_API_PROXY_TARGET || 'http://localhost:5000';

  return {
    plugins: [react()],
    server: {
      host: '0.0.0.0',
      port: 5173,
      proxy: createApiProxy(apiProxyTarget),
    },
    preview: {
      host: '0.0.0.0',
      port: 5173,
      proxy: createApiProxy(apiProxyTarget),
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
    },
  };
});
