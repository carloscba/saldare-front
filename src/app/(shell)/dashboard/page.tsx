import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { signOut } from '@/app/actions/auth';
import { createClient } from '@/lib/supabase/server';

/**
 * Landing post-login dentro del shell. El layout del route group `(shell)`
 * ya garantiza la sesión (redirige a `/login` sin usuario); aquí solo se
 * consulta al usuario para mostrar su email.
 */
export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <Box sx={{ maxWidth: 480, mx: 'auto', mt: 4 }}>
      <Card variant="outlined">
        <CardContent>
          <Typography variant="h5" component="h1" gutterBottom>
            Dashboard
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Sesión iniciada como {user?.email ?? 'usuario'}
          </Typography>
          <form action={signOut}>
            <Button type="submit" variant="outlined" color="error">
              Cerrar sesión
            </Button>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}
