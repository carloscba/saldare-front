import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

export default function HomePage() {
  return (
    <Box
      component="main"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        p: 4,
        minHeight: '100svh',
      }}
    >
      <Typography variant="h3" component="h1" sx={{ fontWeight: 600 }}>
        Saldare
      </Typography>
      <Typography
        color="text.secondary"
        sx={{ maxWidth: 480, textAlign: 'center' }}
      >
        Plataforma de gestión de extractos bancarios. Iniciá sesión o creá una
        cuenta para continuar.
      </Typography>
      <Box sx={{ display: 'flex', gap: 2 }}>
        <Link href="/login" style={{ textDecoration: 'none' }}>
          <Button variant="contained">Iniciar sesión</Button>
        </Link>
        <Link href="/signup" style={{ textDecoration: 'none' }}>
          <Button variant="outlined">Registrarse</Button>
        </Link>
      </Box>
    </Box>
  );
}
