import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const { cookiesMock } = vi.hoisted(() => ({ cookiesMock: vi.fn() }));

vi.mock('next/headers', () => ({ cookies: cookiesMock }));
vi.mock('next/font/google', () => ({
  Geist: () => ({ variable: '--font-geist-sans' }),
  Geist_Mono: () => ({ variable: '--font-geist-mono' }),
}));
// El ThemeRegistry se verifica en el build/dev; aquí se aísla la lógica de
// cookie → clase en <html> del layout servidor.
vi.mock('@/components/theme/theme-registry', () => ({
  ThemeRegistry: ({ children }: { children: React.ReactNode }) => children,
}));

import RootLayout from './layout';

function mockColorSchemeCookie(value?: string) {
  cookiesMock.mockResolvedValue({
    get: (name: string) =>
      name === 'saldare-color-scheme' && value !== undefined
        ? { name, value }
        : undefined,
  });
}

async function renderRootLayout(): Promise<string> {
  return renderToStaticMarkup(
    await RootLayout({ children: null, params: Promise.resolve({}) }),
  );
}

describe('RootLayout — modo de color', () => {
  it('con cookie "dark" renderiza <html> con la clase dark', async () => {
    mockColorSchemeCookie('dark');
    const html = await renderRootLayout();

    expect(html).toMatch(/<html[^>]*class="[^"]*\bdark\b[^"]*"/);
    expect(html).not.toMatch(/<html[^>]*class="[^"]*\blight\b[^"]*"/);
  });

  it('con cookie "light" renderiza <html> con la clase light', async () => {
    mockColorSchemeCookie('light');
    const html = await renderRootLayout();

    expect(html).toMatch(/<html[^>]*class="[^"]*\blight\b[^"]*"/);
  });

  it('sin cookie renderiza light como base y deja que el script inline resuelva "system"', async () => {
    mockColorSchemeCookie(undefined);
    const html = await renderRootLayout();

    expect(html).toMatch(/<html[^>]*class="[^"]*\blight\b[^"]*"/);
    expect(html).toContain('prefers-color-scheme: dark');
    expect(html).toContain('saldare-color-scheme');
  });

  it('el script inline de color scheme se renderiza dentro del body', async () => {
    mockColorSchemeCookie(undefined);
    const html = await renderRootLayout();

    expect(html).toMatch(/<body[^>]*>\s*<script/);
  });
});
