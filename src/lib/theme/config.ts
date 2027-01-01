/**
 * Configuración central del theme y del layout de Saldare (Material Design 3).
 *
 * Este archivo es el ÚNICO lugar donde se cambia la paleta de colores o los
 * aspectos principales del layout. Ningún componente debe definir colores
 * propios: todos consumen el `theme` exportado aquí.
 *
 * ## Cómo cambiar la paleta de colores
 *
 * 1. Modificá `SEED_COLOR` (un solo color hex). Toda la paleta tonal MD3
 *    (roles primary, secondary, tertiary, surface, outline, error, containers,
 *    etc. en modo claro Y oscuro) se deriva automáticamente de la semilla
 *    usando `@material/material-color-utilities`; no hay que tocar valores
 *    sueltos.
 * 2. Si necesitás ajustar un rol puntual (por ejemplo, el color de
 *    `action.selected` usado para resaltar la navegación), editá
 *    `paletteFromScheme`, que traduce los roles tonales MD3 a los tokens del
 *    palette de MUI. La correspondencia documentada es:
 *
 *    | Rol MD3                | Token MUI                          |
 *    |------------------------|------------------------------------|
 *    | primary / onPrimary   | primary.main / primary.contrastText|
 *    | secondary / onSecondary | secondary.main / .contrastText    |
 *    | tertiary / onTertiary | info.main / info.contrastText      |
 *    | error / onError       | error.main / error.contrastText    |
 *    | background            | background.default                 |
 *    | surface               | background.paper                   |
 *    | onSurface             | text.primary                       |
 *    | onSurfaceVariant      | text.secondary                     |
 *    | outlineVariant        | divider                            |
 *    | primaryContainer      | action.selected (ítem activo del nav) |
 *    | surfaceVariant        | action.hover                       |
 *
 * ## Cómo cambiar los aspectos del layout
 *
 * Editá `LAYOUT_CONFIG`: alto de la barra superior (`appBarHeight`), ancho de
 * la barra lateral (`drawerWidth`) y breakpoint mobile (`mobileBreakpoint`,
 * en píxeles; por debajo se muestra hamburguesa + Drawer modal en vez del
 * rail permanente).
 *
 * ## Cómo agregar o renombrar secciones de navegación
 *
 * Editá `SECTIONS`: cada entrada define id, etiqueta, ruta e icono, y opcionalmente
 * `children` (ítems hijo de un solo nivel, p. ej. las companies del usuario bajo
 * `Empresas`, inyectadas en render desde el servidor). El rail (desktop/tablet) y
 * el Drawer (mobile) se renderizan a partir de este array; agregar una sección es
 * agregar una entrada.
 */
import { createTheme } from '@mui/material/styles';
// Augmenta el tipo `Theme` con las propiedades de CSS variables
// (colorSchemes, vars, etc.) generadas por createTheme.
import '@mui/material/themeCssVarsAugmentation';
import BusinessIcon from '@mui/icons-material/Business';
import SettingsIcon from '@mui/icons-material/Settings';
import {
  argbFromHex,
  hexFromArgb,
  themeFromSourceColor,
  type Scheme,
} from '@material/material-color-utilities';

/** Semilla de color de la marca Saldare (teal profundo). Cambiar este valor
 *  regenera toda la paleta tonal en modo claro y oscuro. */
export const SEED_COLOR = '#00796B';

/** Aspectos principales del layout. Cambiar aquí ajusta toda la aplicación. */
export const LAYOUT_CONFIG = {
  /** Alto de la barra superior (px). */
  appBarHeight: 64,
  /** Ancho de la barra lateral de navegación (px). */
  drawerWidth: 240,
  /** Breakpoint mobile en px: por debajo, el rail se reemplaza por
   *  hamburguesa + Drawer modal. Coincide con el breakpoint `sm` de MUI. */
  mobileBreakpoint: 600,
} as const;

/** Sección del sistema mostrada en la navegación lateral. */
export interface ShellSection {
  id: string;
  label: string;
  href: string;
  icon: typeof BusinessIcon;
  /**
   * Ítems hijo (un solo nivel) que la sección puede expandir en la
   * navegación. Se usan para datos dinámicos por sesión: la sección
   * `empresas` recibe las companies del usuario en render (ver `AppShell`);
   * por eso `SECTIONS` no las hornea.
   */
  children?: ShellSection[];
}

/** Secciones de la barra vertical izquierda (y del Drawer en mobile). */
export const SECTIONS: ShellSection[] = [
  {
    id: 'empresas',
    label: 'Empresas',
    href: '/empresas',
    icon: BusinessIcon,
  },
  {
    id: 'configuracion',
    label: 'Configuración',
    href: '/configuracion',
    icon: SettingsIcon,
  },
];

function toHex(argb: number): string {
  return hexFromArgb(argb);
}

/**
 * Traduce un esquema tonal MD3 (roles de `@material/material-color-utilities`)
 * a los tokens del palette de MUI. Ver la tabla de correspondencia en la
 * cabecera de este archivo.
 */
export function paletteFromScheme(scheme: Scheme) {
  return {
    primary: {
      main: toHex(scheme.primary),
      contrastText: toHex(scheme.onPrimary),
    },
    secondary: {
      main: toHex(scheme.secondary),
      contrastText: toHex(scheme.onSecondary),
    },
    info: {
      main: toHex(scheme.tertiary),
      contrastText: toHex(scheme.onTertiary),
    },
    error: {
      main: toHex(scheme.error),
      contrastText: toHex(scheme.onError),
    },
    background: {
      default: toHex(scheme.background),
      paper: toHex(scheme.surface),
    },
    text: {
      primary: toHex(scheme.onSurface),
      secondary: toHex(scheme.onSurfaceVariant),
    },
    divider: toHex(scheme.outlineVariant),
    action: {
      hover: toHex(scheme.surfaceVariant),
      // El ítem activo de la navegación se resalta con el container primario.
      selected: toHex(scheme.primaryContainer),
      selectedOpacity: 1,
    },
  };
}

/** Esquemas tonal light/dark derivados de la semilla de marca. */
export function buildColorSchemes() {
  const mdTheme = themeFromSourceColor(argbFromHex(SEED_COLOR));
  return {
    light: { palette: paletteFromScheme(mdTheme.schemes.light) },
    dark: { palette: paletteFromScheme(mdTheme.schemes.dark) },
  };
}

/**
 * Theme de MUI construido una sola vez a partir de la configuración de
 * arriba. `colorSchemeSelector: 'class'` permite aplicar el modo claro/oscuro
 * con una clase en `<html>` (ver `src/lib/theme/color-scheme.ts`).
 */
export const theme = createTheme({
  colorSchemes: buildColorSchemes(),
  cssVariables: { colorSchemeSelector: 'class' },
  typography: {
    fontFamily: 'var(--font-geist-sans), system-ui, sans-serif',
    h1: { fontSize: '1.75rem' },
  },
  shape: {
    borderRadius: 12,
  },
});

export default theme;
