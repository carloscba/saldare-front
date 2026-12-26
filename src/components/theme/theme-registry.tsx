'use client';

import * as React from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import { theme } from '@/lib/theme/config';
import {
  COLOR_SCHEME_COOKIE,
  createCookieStorageManager,
} from '@/lib/theme/color-scheme';

// El gestor de cookies se crea una vez a nivel de módulo para mantener una
// referencia estable entre renders (ThemeProvider lo usa como dependencia).
const cookieStorageManager = createCookieStorageManager();

/**
 * Registra el theme de MUI (paleta MD3 propia de Saldare) para toda la
 * aplicación. Debe montarse en el layout raíz envolviendo `children`.
 *
 * El modo de color (claro/oscuro/sistema) se persiste en la cookie
 * `saldare-color-scheme` mediante un `storageManager` propio de MUI; el modo
 * por defecto sigue la preferencia del sistema operativo.
 */
export function ThemeRegistry({ children }: { children: React.ReactNode }) {
  return (
    <AppRouterCacheProvider>
      <ThemeProvider
        theme={theme}
        defaultMode="system"
        modeStorageKey={COLOR_SCHEME_COOKIE}
        storageManager={cookieStorageManager}
      >
        <CssBaseline enableColorScheme />
        {children}
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
