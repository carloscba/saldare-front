/**
 * Persistencia del modo de color (claro/oscuro/sistema) de Saldare.
 *
 * El modo elegido se guarda en una cookie (`saldare-color-scheme`) para que
 * el layout servidor pueda aplicar la clase correspondiente en `<html>`
 * antes del primer pintado (sin FOUC). Sin cookie o con `system`, se sigue
 * la preferencia del sistema operativo (`prefers-color-scheme`) mediante un
 * script inline que se ejecuta antes del hidratado.
 *
 * Este módulo se integra con MUI a través de `ThemeProvider` (ver
 * `storageManager` y `modeStorageKey` en `src/components/theme/theme-registry.tsx`).
 */

/** Nombre de la cookie que persiste el modo de color elegido. */
export const COLOR_SCHEME_COOKIE = 'saldare-color-scheme';

/** Modos de color soportados por la aplicación. */
export type ColorSchemeMode = 'light' | 'dark' | 'system';

/** Contratos mínimos del gestor de almacenamiento de MUI (estructural). */
export interface ManagedColorSchemeStorage {
  get(defaultValue: string): string;
  set(value: string): void;
  subscribe(handler: (value: string) => void): () => void;
}

export interface ColorSchemeStorageManager {
  (options: {
    key: string;
    storageWindow?: Window | null | undefined;
  }): ManagedColorSchemeStorage;
}

/**
 * Interpreta el valor crudo de la cookie. Devuelve `null` cuando el valor
 * está ausente o no es válido (equivale a "sin elección", se usa el modo
 * sistema).
 */
export function parseColorSchemeMode(
  value: string | null | undefined,
): ColorSchemeMode | null {
  if (value === 'light' || value === 'dark' || value === 'system') {
    return value;
  }
  return null;
}

/**
 * Clase que el layout servidor aplica en `<html>` según el modo persistido.
 * `dark` solo cuando hay una elección explícita de modo oscuro; en cualquier
 * otro caso se renderiza `light` como base y el script inline la corrige
 * antes del primer paint si el sistema prefiere oscuro.
 */
export function resolveServerColorSchemeClass(
  mode: ColorSchemeMode | null,
): 'light' | 'dark' {
  return mode === 'dark' ? 'dark' : 'light';
}

/**
 * Script inline (se ejecuta antes del primer paint) que aplica la clase de
 * color scheme en `<html>`: usa la cookie cuando existe y, si el modo es
 * `system` o no hay cookie, la preferencia del sistema operativo.
 */
export function buildColorSchemeScript(): string {
  return [
    '(function(){try{',
    `var m=document.cookie.match(/(?:^|;\\s*)${COLOR_SCHEME_COOKIE}=([^;]+)/);`,
    "var mode=m?decodeURIComponent(m[1]):'';",
    "var dark=mode==='dark'||((mode===''||mode==='system')&&",
    "window.matchMedia('(prefers-color-scheme: dark)').matches);",
    'var c=document.documentElement.classList;',
    "c.toggle('dark',dark);c.toggle('light',!dark);",
    '}catch(e){}})();',
  ].join('');
}

/**
 * Gestor de almacenamiento basado en cookies para `ThemeProvider.storageManager`
 * de MUI: `get`/`set` leen y escriben la cookie del modo, y `subscribe`
 * notifica cambios dentro de la misma pestaña mediante un evento custom
 * (las cookies no emiten eventos `storage` entre pestañas).
 */
const COLOR_SCHEME_CHANGE_EVENT = 'saldare:color-scheme-change';

export function createCookieStorageManager(): ColorSchemeStorageManager {
  return ({ key, storageWindow }) => {
    const read = (): string | null => {
      if (!storageWindow) {
        return null;
      }
      const match = storageWindow.document.cookie.match(
        new RegExp(`(?:^|;\\s*)${key}=([^;]+)`),
      );
      return match ? decodeURIComponent(match[1]) : null;
    };

    return {
      get(defaultValue: string): string {
        return read() ?? defaultValue;
      },
      set(value: string): void {
        if (!storageWindow) {
          return;
        }
        storageWindow.document.cookie = `${key}=${encodeURIComponent(value)}; path=/; max-age=31536000; samesite=lax`;
        storageWindow.dispatchEvent(
          new CustomEvent(COLOR_SCHEME_CHANGE_EVENT, {
            detail: { key, value },
          }),
        );
      },
      subscribe(handler: (value: string) => void): () => void {
        if (!storageWindow) {
          return () => {};
        }
        const listener = (event: Event) => {
          const detail = (event as CustomEvent<{ key: string; value: string }>)
            .detail;
          if (detail?.key === key) {
            handler(detail.value);
          }
        };
        storageWindow.addEventListener(COLOR_SCHEME_CHANGE_EVENT, listener);
        return () =>
          storageWindow.removeEventListener(
            COLOR_SCHEME_CHANGE_EVENT,
            listener,
          );
      },
    };
  };
}
