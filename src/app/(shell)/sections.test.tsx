import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SECTIONS } from '@/lib/theme/config';

import EmpresasPage from './empresas/page';
import ConfiguracionPage from './configuracion/page';

const PAGES: Record<
  string,
  () => React.JSX.Element | Promise<React.JSX.Element>
> = {
  empresas: EmpresasPage,
  configuracion: ConfiguracionPage,
};

describe('secciones del shell', () => {
  it('cada sección configurada tiene su página', () => {
    expect(Object.keys(PAGES).sort()).toEqual(SECTIONS.map((s) => s.id).sort());
  });

  it('la sección configuración mantiene su placeholder', async () => {
    const html = renderToStaticMarkup(await ConfiguracionPage());
    expect(html).toContain('Configuración');
  });
});
