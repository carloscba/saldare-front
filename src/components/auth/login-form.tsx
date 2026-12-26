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
import { signIn } from '@/app/actions/auth';

export function LoginForm({ errorMessage }: { errorMessage?: string }) {
  const [state, formAction, pending] = useActionState(signIn, {});
  const error = state.error ?? errorMessage;

  return (
    <Card variant="outlined">
      <Box sx={{ p: 3, pb: 0 }}>
        <Typography variant="h5" component="h1" gutterBottom>
          Iniciar sesión
        </Typography>
        <Typography color="text.secondary">
          Ingresá con tu email y contraseña.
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
              autoComplete="current-password"
              required
              fullWidth
            />
            {error ? (
              <Typography role="alert" color="error" variant="body2">
                {error}
              </Typography>
            ) : null}
            <Button
              type="submit"
              variant="contained"
              disabled={pending}
              fullWidth
            >
              {pending ? 'Ingresando…' : 'Iniciar sesión'}
            </Button>
            <Typography variant="body2" color="text.secondary">
              ¿No tenés cuenta?{' '}
              <Link
                href="/signup"
                style={{
                  color: 'inherit',
                  fontWeight: 600,
                  textDecoration: 'underline',
                }}
              >
                Registrate
              </Link>
            </Typography>
          </Stack>
        </form>
      </CardContent>
    </Card>
  );
}
