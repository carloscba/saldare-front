import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@mui/material/styles';
import { afterEach, describe, expect, it, vi } from 'vitest';

const { signOutMock } = vi.hoisted(() => ({ signOutMock: vi.fn() }));
vi.mock('@/app/actions/auth', () => ({ signOut: signOutMock }));

import { UserMenu } from './user-menu';
import { theme } from '@/lib/theme/config';
import {
  COLOR_SCHEME_COOKIE,
  createCookieStorageManager,
} from '@/lib/theme/color-scheme';

const cookieStorageManager = createCookieStorageManager();

function setCookie(value: string) {
  document.cookie = `${COLOR_SCHEME_COOKIE}=${value}; path=/`;
}

function clearCookie() {
  document.cookie = `${COLOR_SCHEME_COOKIE}=; path=/; max-age=0`;
}

function renderUserMenu() {
  return render(
    <ThemeProvider
      theme={theme}
      defaultMode="system"
      modeStorageKey={COLOR_SCHEME_COOKIE}
      storageManager={cookieStorageManager}
    >
      <UserMenu userEmail="usuario@empresa.com" />
    </ThemeProvider>,
  );
}

async function openMenu(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: /menú de usuario/i }));
}

describe('UserMenu', () => {
  afterEach(() => {
    clearCookie();
  });

  it('muestra el avatar y abre el dropdown con cuenta, temas y cerrar sesión', async () => {
    const user = userEvent.setup();
    renderUserMenu();

    expect(
      screen.getByRole('button', { name: /menú de usuario/i }),
    ).toBeInTheDocument();

    await openMenu(user);

    expect(screen.getByText('usuario@empresa.com')).toBeInTheDocument();
    expect(
      screen.getByRole('menuitem', { name: /tema claro/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('menuitem', { name: /tema oscuro/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('menuitem', { name: /tema del sistema/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('menuitem', { name: /cerrar sesión/i }),
    ).toBeInTheDocument();
  });

  it('al elegir "Tema oscuro" escribe la cookie (persiste tras recarga) y cierra el menú', async () => {
    const user = userEvent.setup();
    renderUserMenu();

    await openMenu(user);
    await user.click(screen.getByRole('menuitem', { name: /tema oscuro/i }));

    expect(document.cookie).toContain(`${COLOR_SCHEME_COOKIE}=dark`);
    expect(
      screen.queryByRole('menuitem', { name: /cerrar sesión/i }),
    ).not.toBeInTheDocument();
  });

  it('respeta el modo persistido en la cookie al abrirse', async () => {
    setCookie('dark');
    const user = userEvent.setup();
    renderUserMenu();

    await openMenu(user);

    expect(screen.getByRole('menuitem', { name: /tema oscuro/i })).toHaveClass(
      'Mui-selected',
    );
  });

  it('al elegir "Cerrar sesión" invoca la server action', async () => {
    const user = userEvent.setup();
    renderUserMenu();

    await openMenu(user);
    await user.click(screen.getByRole('menuitem', { name: /cerrar sesión/i }));

    expect(signOutMock).toHaveBeenCalled();
  });
});
