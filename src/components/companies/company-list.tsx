'use client';

import Link from 'next/link';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import BusinessIcon from '@mui/icons-material/Business';
import type { CompanyNavItem } from '@/lib/supabase/queries';

/**
 * Lista de companies del usuario (presentación): cada ítem navega a
 * `/empresas/[companyId]`, la página de documentos de la company.
 *
 * Es Client Component porque MUI (`ListItemButton`) necesita el `component`
 * de `next/link` como prop; pasar una función/Componente desde un Server
 * Component a uno de cliente no está permitido por el App Router.
 */
export function CompanyList({ companies }: { companies: CompanyNavItem[] }) {
  return (
    <Box>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Seleccioná una company para ver sus documentos.
      </Typography>
      <List sx={{ maxWidth: 480 }}>
        {companies.map((company) => (
          <ListItem key={company.id} disablePadding>
            <ListItemButton
              component={Link}
              href={`/empresas/${company.id}`}
              sx={{ mb: 0.5 }}
            >
              <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
                <BusinessIcon />
              </ListItemIcon>
              <ListItemText
                primary={company.name}
                slotProps={{ primary: { noWrap: true, title: company.name } }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );
}
