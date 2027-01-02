import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Next.js 16 bloquea por defecto los recursos del dev server (HMR, etc.)
  // para origins que no sean `localhost`. Al desarrollar desde la IP LAN de
  // la máquina, sin esta entrada el HMR devuelve 403 y la pestaña del
  // navegador no recibe actualizaciones en caliente (queda con estado viejo).
  // Solo afecta al modo dev; solo hace falta el hostname, sin scheme ni puerto.
  allowedDevOrigins: ['192.168.1.200'],
  // Root explícito para Turbopack: sin él, autodetecta el directorio padre
  // (que contiene un package-lock.json ajeno a este repo) y emite un warning
  // en cada build.
  turbopack: {
    root: dirname(fileURLToPath(import.meta.url)),
  },
};

export default nextConfig;
