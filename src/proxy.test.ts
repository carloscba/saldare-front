import { describe, expect, it } from 'vitest';
import { config } from './proxy';

// Next.js compila el matcher anclándolo con `^` y `$` al evaluarlo contra el
// pathname (verificado en `.next/server/functions-config-manifest.json`:
// `^(?:...)${matcher}...$`). El test replica ese anclaje para validar la
// intención del patrón.
const matcher = new RegExp(`^${config.matcher[0]}$`);

describe('proxy config.matcher', () => {
  it.each([
    '/',
    '/dashboard',
    '/login',
    '/signup',
    '/auth/confirm?token_hash=x&type=email',
    '/auth/callback?code=x',
  ])('incluye la ruta %s', (pathname) => {
    expect(matcher.test(pathname)).toBe(true);
  });

  it.each([
    '/_next/static/chunks/main.js',
    '/_next/image?url=%2Fa.png&w=640&q=75',
    '/favicon.ico',
    '/logo.svg',
    '/images/foto.png',
    '/assets/banner.jpg',
    '/assets/foto.jpeg',
    '/assets/anim.gif',
    '/assets/hero.webp',
  ])('excluye %s', (pathname) => {
    expect(matcher.test(pathname)).toBe(false);
  });
});
