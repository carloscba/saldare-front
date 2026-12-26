'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { signUp } from '@/app/actions/auth';

export function SignUpForm() {
  const [state, formAction, pending] = useActionState(signUp, {});

  return (
    <Card variant="outlined">
      <Box sx={{ p: 3, pb: 0 }}>
        <Typography variant="h5" component="h1" gutterBottom>
          Crear cuenta
        </Typography>
        <Typography color="text.secondary">
          Registrate con tu email y contraseña para empezar.
        </Typography>
      </Box>
      <CardContent>
        <form action={formAction}>
          <Stack spacing={2}>
            <TextField
              label="Email"
              name="email"
              type="email"
              placeholder="vos@empresa.com"
              autoComplete="email"
              required
              fullWidth
            />
            <TextField
              label="Contraseña"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              fullWidth
            />
            {state.error ? (
              <Typography role="alert" color="error" variant="body2">
                {state.error}
              </Typography>
            ) : null}
            {state.message ? (
              <Typography role="status" color="text.secondary" variant="body2">
                {state.message}
              </Typography>
            ) : null}
            <Button
              type="submit"
              variant="contained"
              disabled={pending}
              fullWidth
            >
              {pending ? 'Registrando…' : 'Registrarse'}
            </Button>
            <Typography variant="body2" color="text.secondary">
              ¿Ya tenés cuenta?{' '}
              <Link
                href="/login"
                style={{
                  color: 'inherit',
                  fontWeight: 600,
                  textDecoration: 'underline',
                }}
              >
                Iniciá sesión
              </Link>
            </Typography>
          </Stack>
        </form>
      </CardContent>
    </Card>
  );
}
