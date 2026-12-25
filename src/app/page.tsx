import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-3xl font-semibold tracking-tight">Saldare</h1>
      <p className="max-w-md text-center text-muted-foreground">
        Plataforma de gestión de extractos bancarios. Iniciá sesión o creá una
        cuenta para continuar.
      </p>
      <div className="flex gap-4">
        <Link href="/login">
          <Button>Iniciar sesión</Button>
        </Link>
        <Link href="/signup">
          <Button variant="outline">Registrarse</Button>
        </Link>
      </div>
    </main>
  );
}
