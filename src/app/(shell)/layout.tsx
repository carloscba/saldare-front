import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { AppShell } from '@/components/shell/app-shell';

/**
 * Layout del route group `(shell)`: envuelve todas las rutas autenticadas
 * con la barra superior y (desde la tarea 3.3) la navegación lateral.
 *
 * El proxy (`src/proxy.ts`) ya redirige a `/login` las rutas no públicas sin
 * sesión; esta verificación adicional garantiza que el shell nunca se renderice
 * sin usuario y permite mostrar su email en el menú de usuario.
 */
export default async function ShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  return <AppShell userEmail={user.email ?? undefined}>{children}</AppShell>;
}
