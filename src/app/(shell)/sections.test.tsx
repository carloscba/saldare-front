import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SECTIONS } from '@/lib/theme/config';

import DocumentosPage from './documentos/page';
import MovimientosPage from './movimientos/page';
import ExportacionesPage from './exportaciones/page';
import ConfiguracionPage from './configuracion/page';

const PAGES: Record<string, () => React.JSX.Element> = {
  documentos: DocumentosPage,
  movimientos: MovimientosPage,
  exportaciones: ExportacionesPage,
  configuracion: ConfiguracionPage,
};

describe('secciones del shell', () => {
  it('cada sección configurada tiene su página placeholder', async () => {
    expect(Object.keys(PAGES).sort()).toEqual(SECTIONS.map((s) => s.id).sort());

    for (const section of SECTIONS) {
      const page = PAGES[section.id];
      expect(page, `falta la página de ${section.id}`).toBeDefined();
      const html = renderToStaticMarkup(await page());
      expect(html).toContain(section.label);
    }
  });
});
