import Box from '@mui/material/Box';
import { SignUpForm } from '@/components/auth/signup-form';

export default function SignUpPage() {
  return (
    <Box
      component="main"
      sx={{
        minHeight: '100svh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
      }}
    >
      <Box sx={{ width: '100%', maxWidth: 420 }}>
        <SignUpForm />
      </Box>
    </Box>
  );
}
