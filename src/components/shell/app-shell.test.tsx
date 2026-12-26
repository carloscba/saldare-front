import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

const { usePathnameMock } = vi.hoisted(() => ({
  usePathnameMock: vi.fn(() => '/movimientos'),
}));
vi.mock('next/navigation', () => ({ usePathname: usePathnameMock }));

import { AppShell } from './app-shell';
import { SECTIONS } from '@/lib/theme/config';

function renderShell() {
  return render(
    <AppShell userEmail="usuario@empresa.com">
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

describe('AppShell', () => {
  it('renderiza la navegación con todas las secciones configuradas', () => {
    renderShell();

    const nav = screen.getByRole('navigation', {
      name: /navegación principal/i,
    });
    expect(nav).toBeInTheDocument();

    for (const section of SECTIONS) {
      expect(
        within(nav).getAllByRole('link', { name: section.label }).length,
      ).toBeGreaterThan(0);
    }
    expect(screen.getByText('Saldare')).toBeInTheDocument();
    expect(screen.getByText('Contenido de la sección')).toBeInTheDocument();
  });

  it('resalta la sección activa según la ruta actual', () => {
    renderShell();

    const activos = screen
      .getAllByRole('link', { name: 'Movimientos' })
      .filter((el) => el.getAttribute('aria-current') === 'page');
    expect(activos.length).toBeGreaterThan(0);

    for (const section of SECTIONS.filter((s) => s.id !== 'movimientos')) {
      for (const el of screen.getAllByRole('link', { name: section.label })) {
        expect(el.getAttribute('aria-current')).not.toBe('page');
      }
    }
  });

  it('en mobile la hamburguesa abre el drawer y seleccionar una sección lo cierra', async () => {
    const user = userEvent.setup();
    renderShell();

    const { temporary } = getDrawers();
    expect(temporary).toBeDefined();

    // Cerrado: sus enlaces no son accesibles.
    expect(
      within(temporary as HTMLElement).queryByRole('link', {
        name: 'Documentos',
      }),
    ).toBeNull();

    const burger = screen.getByRole('button', { name: /abrir navegación/i });
    await user.click(burger);

    // Abierto: los enlaces del drawer temporal son accesibles.
    await waitFor(() => {
      expect(
        within(temporary as HTMLElement).queryByRole('link', {
          name: 'Documentos',
        }),
      ).not.toBeNull();
    });

    // Seleccionar una sección navega y cierra el drawer.
    await user.click(
      within(temporary as HTMLElement).getByRole('link', {
        name: 'Documentos',
      }),
    );
    await waitFor(() => {
      expect(
        within(temporary as HTMLElement).queryByRole('link', {
          name: 'Documentos',
        }),
      ).toBeNull();
    });
  });
});
