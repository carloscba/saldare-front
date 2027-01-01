import { describe, expect, it } from 'vitest';
import {
  argbFromHex,
  hexFromArgb,
  themeFromSourceColor,
} from '@material/material-color-utilities';
import {
  LAYOUT_CONFIG,
  SECTIONS,
  SEED_COLOR,
  buildColorSchemes,
  theme,
} from './config';

describe('theme de Saldare (MD3)', () => {
  it('deriva la paleta de la semilla y expone los roles esperados en light y dark', () => {
    const schemes = buildColorSchemes();
    const reference = themeFromSourceColor(argbFromHex(SEED_COLOR));

    for (const mode of ['light', 'dark'] as const) {
      const palette = schemes[mode].palette;
      const expected = reference.schemes[mode];

      expect(palette.primary.main).toBe(hexFromArgb(expected.primary));
      expect(palette.primary.contrastText).toBe(
        hexFromArgb(expected.onPrimary),
      );
      expect(palette.secondary.main).toBe(hexFromArgb(expected.secondary));
      expect(palette.info.main).toBe(hexFromArgb(expected.tertiary));
      expect(palette.error.main).toBe(hexFromArgb(expected.error));
      expect(palette.background.default).toBe(hexFromArgb(expected.background));
      expect(palette.background.paper).toBe(hexFromArgb(expected.surface));
      expect(palette.text.primary).toBe(hexFromArgb(expected.onSurface));
      expect(palette.text.secondary).toBe(
        hexFromArgb(expected.onSurfaceVariant),
      );
      expect(palette.divider).toBe(hexFromArgb(expected.outlineVariant));
      expect(palette.action.selected).toBe(
        hexFromArgb(expected.primaryContainer),
      );
      expect(palette.action.hover).toBe(hexFromArgb(expected.surfaceVariant));
    }
  });

  it('usa la paleta propia de Saldare y no la azul por defecto de MUI', () => {
    const { light, dark } = buildColorSchemes();
    // El azul por defecto de MUI es #1976d2; la paleta propia debe diferir.
    expect(light.palette.primary.main.toLowerCase()).not.toBe('#1976d2');
    // Light y dark derivan de la misma semilla pero son esquemas distintos.
    expect(light.palette.primary.main).not.toBe(dark.palette.primary.main);
  });

  it('construye el theme de MUI con los dos esquemas de color', () => {
    expect(theme).toBeDefined();
    expect(theme.colorSchemes).toBeDefined();
    expect(Object.keys(theme.colorSchemes)).toContain('light');
    expect(Object.keys(theme.colorSchemes)).toContain('dark');
  });

  it('define las constantes de layout configurables', () => {
    expect(LAYOUT_CONFIG.appBarHeight).toBeGreaterThan(0);
    expect(LAYOUT_CONFIG.drawerWidth).toBeGreaterThan(0);
    expect(LAYOUT_CONFIG.mobileBreakpoint).toBe(600);
  });

  it('expone las secciones del sistema con ruta e icono', () => {
    expect(SECTIONS.map((s) => s.id)).toEqual(['empresas', 'configuracion']);
    for (const section of SECTIONS) {
      expect(section.href).toMatch(/^\/[a-z]+$/);
      expect(section.label).toBeTruthy();
      expect(section.icon).toBeTruthy();
    }
  });

  it('no hornea las companies en SECTIONS: las inyecta el shell en render', () => {
    // Los hijos de `empresas` son datos por sesión (companies del usuario):
    // la configuración estática no puede definirlos.
    const empresas = SECTIONS.find((s) => s.id === 'empresas');
    expect(empresas).toBeDefined();
    expect(empresas?.children).toBeUndefined();
  });
});
