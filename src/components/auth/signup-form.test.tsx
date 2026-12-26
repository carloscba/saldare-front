import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

const { signUp } = vi.hoisted(() => ({ signUp: vi.fn() }));
vi.mock('@/app/actions/auth', () => ({ signUp }));

import { SignUpForm } from './signup-form';

describe('SignUpForm', () => {
  it('renderiza los campos de email y contraseña', () => {
    render(<SignUpForm />);

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/contraseña/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /registrarse/i }),
    ).toBeInTheDocument();
  });

  it('muestra el mensaje de confirmación devuelto por la acción', async () => {
    signUp.mockResolvedValue({
      message: 'Revisá tu email para confirmar la cuenta.',
    });
    const user = userEvent.setup();
    render(<SignUpForm />);

    await user.type(screen.getByLabelText(/email/i), 'usuario@empresa.com');
    await user.type(screen.getByLabelText(/contraseña/i), 'secreto123');
    await user.click(screen.getByRole('button', { name: /registrarse/i }));

    expect(
      await screen.findByText('Revisá tu email para confirmar la cuenta.'),
    ).toBeInTheDocument();
    expect(signUp).toHaveBeenCalled();
  });

  it('muestra el error devuelto por la acción', async () => {
    signUp.mockResolvedValue({ error: 'Credenciales inválidas' });
    const user = userEvent.setup();
    render(<SignUpForm />);

    await user.type(screen.getByLabelText(/email/i), 'usuario@empresa.com');
    await user.type(screen.getByLabelText(/contraseña/i), 'secreto123');
    await user.click(screen.getByRole('button', { name: /registrarse/i }));

    expect(
      await screen.findByText('Credenciales inválidas'),
    ).toBeInTheDocument();
  });
});
