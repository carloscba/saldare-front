import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    server: {
      deps: {
        // @material/material-color-utilities 0.4.0 publica imports ESM internos
        // sin extensión `.js`; al inlinearlo, Vite resuelve los módulos y el
        // paquete funciona en los tests (los bundlers de Next ya lo resuelven).
        inline: ['@material/material-color-utilities'],
      },
    },
  },
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, './src'),
    },
  },
});
