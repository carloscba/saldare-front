'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { signIn } from '@/app/actions/auth';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function LoginForm({ errorMessage }: { errorMessage?: string }) {
  const [state, formAction, pending] = useActionState(signIn, {});
  const error = state.error ?? errorMessage;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Iniciar sesión</CardTitle>
        <CardDescription>Ingresá con tu email y contraseña.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="vos@empresa.com"
              autoComplete="email"
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </div>
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <Button type="submit" disabled={pending}>
            {pending ? 'Ingresando…' : 'Iniciar sesión'}
          </Button>
          <p className="text-sm text-muted-foreground">
            ¿No tenés cuenta?{' '}
            <Link
              href="/signup"
              className="font-medium underline underline-offset-4"
            >
              Registrate
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
