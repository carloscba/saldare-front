import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { createClient } from '@/lib/supabase/server';
import { listCompanies } from '@/lib/supabase/queries';
import { CompanyList } from '@/components/companies/company-list';

/**
 * Lista las companies del usuario autenticado (capability
 * `06-company-documents`). La organización a la que pertenecen nunca se
 * muestra: `listCompanies` devuelve solo `id` y `name` y el RLS filtra por
 * pertenencia a las organizaciones de la sesión.
 */
export default async function EmpresasPage() {
  const supabase = await createClient();
  const companies = await listCompanies(supabase);

  return (
    <Box>
      <Typography variant="h1" component="h1" gutterBottom>
        Empresas
      </Typography>
      {companies.length === 0 ? (
        <Typography color="text.secondary">
          Todavía no hay companies disponibles.
        </Typography>
      ) : (
        <CompanyList companies={companies} />
      )}
    </Box>
  );
}
