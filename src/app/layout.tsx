import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { Geist, Geist_Mono } from 'next/font/google';
import { ThemeRegistry } from '@/components/theme/theme-registry';
import {
  COLOR_SCHEME_COOKIE,
  buildColorSchemeScript,
  parseColorSchemeMode,
  resolveServerColorSchemeClass,
} from '@/lib/theme/color-scheme';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Saldare',
  description: 'Plataforma de gestión de extractos bancarios de Saldare',
};

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  // El modo de color persistido en cookie se aplica en servidor para evitar
  // parpadeo (FOUC). Sin elección explícita, el script inline resuelve la
  // preferencia del sistema antes del primer paint.
  const cookieStore = await cookies();
  const mode = parseColorSchemeMode(
    cookieStore.get(COLOR_SCHEME_COOKIE)?.value,
  );
  const colorSchemeClass = resolveServerColorSchemeClass(mode);

  return (
    <html
      lang="es"
      // La clase de color scheme la ajusta el script inline / MUI en cliente.
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${colorSchemeClass} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* Script síncrono: resuelve la clase de color scheme antes del primer paint. */}
        <script
          dangerouslySetInnerHTML={{ __html: buildColorSchemeScript() }}
        />
        <ThemeRegistry>{children}</ThemeRegistry>
      </body>
    </html>
  );
}
