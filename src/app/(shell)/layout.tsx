import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { listCompanies } from '@/lib/supabase/queries';
import { AppShell } from '@/components/shell/app-shell';

/**
 * Layout del route group `(shell)`: envuelve todas las rutas autenticadas
 * con la barra superior y la navegación lateral.
 *
 * El proxy (`src/proxy.ts`) ya redirige a `/login` las rutas no públicas sin
 * sesión; esta verificación adicional garantiza que el shell nunca se renderice
 * sin usuario, permite mostrar su email en el menú de usuario y obtiene las
 * companies de la sesión (RLS: solo las de sus organizaciones) para la sección
 * `Empresas` de la navegación.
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

  const companies = await listCompanies(supabase);

  return (
    <AppShell userEmail={user.email ?? undefined} companies={companies}>
      {children}
    </AppShell>
  );
}
