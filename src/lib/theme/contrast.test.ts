import { describe, expect, it } from 'vitest';
import {
  argbFromHex,
  hexFromArgb,
  themeFromSourceColor,
} from '@material/material-color-utilities';
import { SEED_COLOR } from './config';

/**
 * Verifica el requisito de accesibilidad del theme (spec `10-saldare-theme`):
 * los pares texto/fondo generados desde la semilla cumplen WCAG AA (contraste
 * >= 4.5:1 para texto normal) en modo claro y oscuro.
 *
 * La fórmula es la oficial de WCAG 2.1 (lumínancia relativa sRGB).
 */
function relativeLuminance(argb: number): number {
  const [r, g, b] = [(argb >> 16) & 0xff, (argb >> 8) & 0xff, argb & 0xff].map(
    (channel) => {
      const c = channel / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    },
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(argbA: number, argbB: number): number {
  const la = relativeLuminance(argbA);
  const lb = relativeLuminance(argbB);
  const [higher, lower] = la > lb ? [la, lb] : [lb, la];
  return (higher + 0.05) / (lower + 0.05);
}

const WCAG_AA = 4.5;

describe('contraste WCAG AA de la paleta Saldare', () => {
  const schemes = themeFromSourceColor(argbFromHex(SEED_COLOR)).schemes;

  const pares: {
    nombre: string;
    foreground: number;
    background: number;
  }[] = [
    {
      nombre: 'onPrimary sobre primary',
      foreground: schemes.light.onPrimary,
      background: schemes.light.primary,
    },
    {
      nombre: 'onPrimaryContainer sobre primaryContainer',
      foreground: schemes.light.onPrimaryContainer,
      background: schemes.light.primaryContainer,
    },
    {
      nombre: 'onSurface sobre surface (claro)',
      foreground: schemes.light.onSurface,
      background: schemes.light.surface,
    },
    {
      nombre: 'onSurfaceVariant sobre surface (claro)',
      foreground: schemes.light.onSurfaceVariant,
      background: schemes.light.surface,
    },
    {
      nombre: 'onError sobre error',
      foreground: schemes.light.onError,
      background: schemes.light.error,
    },
    {
      nombre: 'onPrimary sobre primary (oscuro)',
      foreground: schemes.dark.onPrimary,
      background: schemes.dark.primary,
    },
    {
      nombre: 'onPrimaryContainer sobre primaryContainer (oscuro)',
      foreground: schemes.dark.onPrimaryContainer,
      background: schemes.dark.primaryContainer,
    },
    {
      nombre: 'onSurface sobre surface (oscuro)',
      foreground: schemes.dark.onSurface,
      background: schemes.dark.surface,
    },
    {
      nombre: 'onSurfaceVariant sobre surface (oscuro)',
      foreground: schemes.dark.onSurfaceVariant,
      background: schemes.dark.surface,
    },
    {
      nombre: 'onError sobre error (oscuro)',
      foreground: schemes.dark.onError,
      background: schemes.dark.error,
    },
  ];

  for (const par of pares) {
    it(`cumple AA en ${par.nombre} (${contrastRatio(par.foreground, par.background).toFixed(2)}:1)`, () => {
      expect(
        contrastRatio(par.foreground, par.background),
      ).toBeGreaterThanOrEqual(WCAG_AA);
      // El ratio también debe poder reportarse en hex para revisión manual.
      expect(hexFromArgb(par.background)).toMatch(/^#[0-9a-f]{6}$/i);
    });
  }
});
