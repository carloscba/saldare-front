import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const authMocks = vi.hoisted(() => ({
  signIn: vi.fn(),
  signUp: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock('@/app/actions/auth', () => authMocks);

import LoginPage from './login/page';
import SignUpPage from './signup/page';

/**
 * Test de humo por ruta: las páginas públicas se renderizan SIN el shell de
 * navegación (sin barra superior MUI ni navegación lateral).
 */
describe('rutas públicas sin shell', () => {
  it('/login renderiza el formulario sin barra de navegación', async () => {
    const html = renderToStaticMarkup(
      await LoginPage({ searchParams: Promise.resolve({}) }),
    );

    expect(html).toContain('Iniciar sesión');
    expect(html).not.toContain('MuiAppBar');
    expect(html).not.toContain('<nav');
  });

  it('/signup renderiza el formulario sin barra de navegación', async () => {
    const html = renderToStaticMarkup(await SignUpPage());

    expect(html).toContain('Crear cuenta');
    expect(html).not.toContain('MuiAppBar');
    expect(html).not.toContain('<nav');
  });
});
