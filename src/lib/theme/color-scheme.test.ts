import { afterEach, describe, expect, it } from 'vitest';
import {
  COLOR_SCHEME_COOKIE,
  buildColorSchemeScript,
  createCookieStorageManager,
  parseColorSchemeMode,
  resolveServerColorSchemeClass,
} from './color-scheme';

describe('parseColorSchemeMode', () => {
  it('acepta los tres modos válidos', () => {
    expect(parseColorSchemeMode('light')).toBe('light');
    expect(parseColorSchemeMode('dark')).toBe('dark');
    expect(parseColorSchemeMode('system')).toBe('system');
  });

  it('devuelve null para valores ausentes o inválidos', () => {
    expect(parseColorSchemeMode(undefined)).toBeNull();
    expect(parseColorSchemeMode(null)).toBeNull();
    expect(parseColorSchemeMode('')).toBeNull();
    expect(parseColorSchemeMode('sepia')).toBeNull();
  });
});

describe('resolveServerColorSchemeClass', () => {
  it('aplica la clase dark solo con elección explícita de modo oscuro', () => {
    expect(resolveServerColorSchemeClass('dark')).toBe('dark');
    expect(resolveServerColorSchemeClass('light')).toBe('light');
    expect(resolveServerColorSchemeClass('system')).toBe('light');
    expect(resolveServerColorSchemeClass(null)).toBe('light');
  });
});

describe('buildColorSchemeScript', () => {
  it('lee la cookie y recurre a prefers-color-scheme para el modo sistema', () => {
    const script = buildColorSchemeScript();
    expect(script).toContain(COLOR_SCHEME_COOKIE);
    expect(script).toContain('prefers-color-scheme: dark');
    expect(script).toContain('classList');
    expect(script).toContain("toggle('dark'");
  });
});

describe('createCookieStorageManager', () => {
  afterEach(() => {
    document.cookie = `${COLOR_SCHEME_COOKIE}=; path=/; max-age=0`;
  });

  it('guarda y lee el valor en la cookie indicada', () => {
    const storage = createCookieStorageManager()({
      key: COLOR_SCHEME_COOKIE,
      storageWindow: window,
    });

    expect(storage.get('system')).toBe('system');
    storage.set('dark');
    expect(storage.get('system')).toBe('dark');
    expect(document.cookie).toContain(`${COLOR_SCHEME_COOKIE}=dark`);
  });

  it('sin window (contexto servidor) devuelve el valor por defecto y no escribe', () => {
    const storage = createCookieStorageManager()({
      key: COLOR_SCHEME_COOKIE,
      storageWindow: undefined,
    });

    expect(storage.get('light')).toBe('light');
    expect(() => storage.set('dark')).not.toThrow();
  });

  it('notifica a los suscriptores al cambiar el valor', () => {
    const storage = createCookieStorageManager()({
      key: COLOR_SCHEME_COOKIE,
      storageWindow: window,
    });
    const seen: string[] = [];
    const unsubscribe = storage.subscribe((value) => seen.push(value));

    storage.set('light');
    expect(seen).toEqual(['light']);

    unsubscribe();
    storage.set('dark');
    expect(seen).toEqual(['light']);
  });
});
