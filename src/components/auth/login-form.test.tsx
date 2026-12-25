import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

const { signIn } = vi.hoisted(() => ({ signIn: vi.fn() }));

vi.mock('@/app/actions/auth', () => ({ signIn }));

import { LoginForm } from './login-form';

describe('LoginForm', () => {
  it('renderiza los campos de email y contraseña', () => {
    render(<LoginForm />);

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/contraseña/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /iniciar sesión/i }),
    ).toBeInTheDocument();
  });

  it('muestra el error devuelto por la acción al enviar el formulario', async () => {
    signIn.mockResolvedValue({ error: 'Credenciales inválidas' });
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.type(screen.getByLabelText(/email/i), 'usuario@empresa.com');
    await user.type(screen.getByLabelText(/contraseña/i), 'secreto123');
    await user.click(screen.getByRole('button', { name: /iniciar sesión/i }));

    expect(
      await screen.findByText('Credenciales inválidas'),
    ).toBeInTheDocument();
    expect(signIn).toHaveBeenCalled();
  });

  it('muestra el error heredado de la página (searchParams) cuando la acción no devolvió error', () => {
    render(
      <LoginForm errorMessage="Token expirado. Volvé a iniciar sesión." />,
    );

    expect(
      screen.getByText('Token expirado. Volvé a iniciar sesión.'),
    ).toBeInTheDocument();
  });
});
