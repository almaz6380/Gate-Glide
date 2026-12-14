import { defineConfig } from 'vite';

// ⚠ Relative Pfade: Dieselbe Seite laeuft in der App (capacitor://localhost/) und
// im Browser unter https://almaz6380.github.io/gate-glide/ (Unterordner).
export default defineConfig({
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 0 },
});
