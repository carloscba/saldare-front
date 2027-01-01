import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { usePathnameMock } = vi.hoisted(() => ({
  usePathnameMock: vi.fn(() => '/empresas'),
}));
vi.mock('next/navigation', () => ({ usePathname: usePathnameMock }));

import { AppShell } from './app-shell';
import { SECTIONS } from '@/lib/theme/config';
import type { CompanyNavItem } from '@/lib/supabase/queries';

const COMPANY_UNO: CompanyNavItem = {
  id: '11111111-1111-1111-1111-111111111111',
  name: 'Empresa Uno',
};
const COMPANY_DOS: CompanyNavItem = {
  id: '22222222-2222-2222-2222-222222222222',
  name: 'Empresa Dos',
};

function renderShell(companies: CompanyNavItem[] = [COMPANY_UNO, COMPANY_DOS]) {
  return render(
    <AppShell userEmail="usuario@empresa.com" companies={companies}>
      <p>Contenido de la sección</p>
    </AppShell>,
  );
}

/**
 * El Drawer temporal (mobile) se monta en un portal de `document.body`
 * (keepMounted) y el permanente queda inline dentro de `<nav>`. Se
 * identifican por la clase `MuiDrawer-docked` que solo lleva el permanente.
 */
function getDrawers() {
  const all = Array.from(document.querySelectorAll('.MuiDrawer-root'));
  const permanent = all.find((el) => el.classList.contains('MuiDrawer-docked'));
  const temporary = all.find(
    (el) => !el.classList.contains('MuiDrawer-docked'),
  );
  return { permanent, temporary };
}

function getNav() {
  return screen.getByRole('navigation', { name: /navegación principal/i });
}

describe('AppShell', () => {
  beforeEach(() => {
    // Cada test parte de `/empresas` salvo que indique otra ruta: los
    // `mockReturnValue` persisten entre tests si no se restauran.
    usePathnameMock.mockReturnValue('/empresas');
  });

  it('renderiza las secciones configuradas y las companies de la sesión', () => {
    renderShell();

    const nav = getNav();
    expect(nav).toBeInTheDocument();

    for (const section of SECTIONS) {
      expect(
        within(nav).getAllByRole('link', { name: section.label }).length,
      ).toBeGreaterThan(0);
    }
    // En `/empresas` el árbol se expande automáticamente con las companies.
    expect(
      within(nav).getByRole('link', { name: 'Empresa Uno' }),
    ).toHaveAttribute('href', `/empresas/${COMPANY_UNO.id}`);
    expect(
      within(nav).getByRole('link', { name: 'Empresa Dos' }),
    ).toHaveAttribute('href', `/empresas/${COMPANY_DOS.id}`);
    expect(screen.getByText('Saldare')).toBeInTheDocument();
    expect(screen.getByText('Contenido de la sección')).toBeInTheDocument();
  });

  it('muestra el nombre de la organización en ninguna parte', () => {
    renderShell();

    // La navegación solo expone companies: ningún rótulo de organización.
    expect(screen.queryByText(/organización/i)).not.toBeInTheDocument();
  });

  it('resalta la company activa cuando la ruta está dentro de su ruta', () => {
    usePathnameMock.mockReturnValue(
      `/empresas/${COMPANY_UNO.id}/documentos/abc`,
    );
    renderShell();

    const nav = getNav();
    const activa = within(nav)
      .getAllByRole('link', { name: 'Empresa Uno' })
      .filter((el) => el.getAttribute('aria-current') === 'page');
    expect(activa.length).toBeGreaterThan(0);

    for (const el of within(nav).getAllByRole('link', {
      name: 'Empresa Dos',
    })) {
      expect(el.getAttribute('aria-current')).not.toBe('page');
    }
    for (const el of within(nav).getAllByRole('link', {
      name: 'Configuración',
    })) {
      expect(el.getAttribute('aria-current')).not.toBe('page');
    }
  });

  it('colapsa y expande el árbol de empresas con el chevron', async () => {
    usePathnameMock.mockReturnValue('/dashboard');
    const user = userEvent.setup();
    renderShell();

    const nav = getNav();
    // Fuera de `/empresas` el árbol nace plegado.
    expect(within(nav).queryByRole('link', { name: 'Empresa Uno' })).toBeNull();

    await user.click(
      within(nav).getByRole('button', { name: 'Expandir empresas' }),
    );
    expect(
      within(nav).getByRole('link', { name: 'Empresa Uno' }),
    ).toBeDefined();

    await user.click(
      within(nav).getByRole('button', { name: 'Plegar empresas' }),
    );
    expect(within(nav).queryByRole('link', { name: 'Empresa Uno' })).toBeNull();
  });

  it('en mobile la hamburguesa abre el drawer y navegar a una company lo cierra', async () => {
    const user = userEvent.setup();
    renderShell();

    const { temporary } = getDrawers();
    expect(temporary).toBeDefined();

    // Cerrado: sus enlaces no son accesibles.
    expect(
      within(temporary as HTMLElement).queryByRole('link', {
        name: 'Empresa Uno',
      }),
    ).toBeNull();

    const burger = screen.getByRole('button', { name: /abrir navegación/i });
    await user.click(burger);

    // Abierto: el árbol de companies del drawer temporal es accesible.
    await waitFor(() => {
      expect(
        within(temporary as HTMLElement).queryByRole('link', {
          name: 'Empresa Uno',
        }),
      ).not.toBeNull();
    });

    // Seleccionar una company navega y cierra el drawer.
    await user.click(
      within(temporary as HTMLElement).getByRole('link', {
        name: 'Empresa Uno',
      }),
    );
    await waitFor(() => {
      expect(
        within(temporary as HTMLElement).queryByRole('link', {
          name: 'Empresa Uno',
        }),
      ).toBeNull();
    });
  });

  it('renderiza la navegación sin companies (estado vacío de la sesión)', () => {
    renderShell([]);

    const nav = getNav();
    expect(
      within(nav).getAllByRole('link', { name: 'Empresas' }).length,
    ).toBeGreaterThan(0);
    expect(within(nav).queryByRole('link', { name: 'Empresa Uno' })).toBeNull();
  });
});
