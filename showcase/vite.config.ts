import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function resolveBasePath(): string {
  const raw = (process.env.VITE_BASE_PATH ?? '').trim();
  if (!raw) return './';
  return raw.endsWith('/') ? raw : `${raw}/`;
}

export default defineConfig({
  base: resolveBasePath(),
  // Block Vite from exposing VITE_SITE_PASSCODE on import.meta.env while preserving BASE_URL
  envPrefix: 'SHOWCASE_PUBLIC_',
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
  },
});
