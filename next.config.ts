import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Root explícito para Turbopack: sin él, autodetecta el directorio padre
  // (que contiene un package-lock.json ajeno a este repo) y emite un warning
  // en cada build.
  turbopack: {
    root: dirname(fileURLToPath(import.meta.url)),
  },
};

export default nextConfig;
