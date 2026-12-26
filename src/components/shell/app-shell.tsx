'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import MenuIcon from '@mui/icons-material/Menu';
import { LAYOUT_CONFIG, SECTIONS } from '@/lib/theme/config';
import { UserMenu } from './user-menu';

/**
 * Secciones de navegación renderizadas desde `SECTIONS` (config central).
 * La sección activa se resalta según la ruta actual (`aria-current="page"`).
 */
function NavSections({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <List sx={{ flexGrow: 1, px: 1 }}>
      {SECTIONS.map((section) => {
        const Icon = section.icon;
        const isActive =
          pathname === section.href || pathname.startsWith(`${section.href}/`);
        return (
          <ListItem key={section.id} disablePadding sx={{ display: 'block' }}>
            <ListItemButton
              component={Link}
              href={section.href}
              selected={isActive}
              aria-current={isActive ? 'page' : undefined}
              onClick={onNavigate}
              sx={{ minHeight: 48, mb: 0.5 }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 0,
                  mr: 2,
                  justifyContent: 'center',
                  color: 'inherit',
                }}
              >
                <Icon />
              </ListItemIcon>
              <ListItemText primary={section.label} />
            </ListItemButton>
          </ListItem>
        );
      })}
    </List>
  );
}

/**
 * Shell de la aplicación autenticada.
 *
 * - Barra superior (`AppBar`) fija con la identidad de Saldare a la izquierda
 *   y el menú de usuario en el extremo derecho.
 * - Navegación lateral responsive: `Drawer` permanente en tablet/desktop y
 *   `Drawer` temporal opened por hamburguesa en mobile (patrón oficial MUI).
 */
export function AppShell({
  userEmail,
  children,
}: {
  userEmail?: string;
  children: React.ReactNode;
}) {
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const { appBarHeight, drawerWidth } = LAYOUT_CONFIG;

  const drawerSx = {
    '& .MuiDrawer-paper': {
      boxSizing: 'border-box',
      width: drawerWidth,
    },
  } as const;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          bgcolor: 'background.paper',
          color: 'text.primary',
          borderBottom: '1px solid',
          borderColor: 'divider',
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
        }}
      >
        <Toolbar sx={{ minHeight: appBarHeight }}>
          <IconButton
            edge="start"
            color="inherit"
            aria-label="Abrir navegación"
            onClick={() => setMobileNavOpen(true)}
            sx={{ mr: 1, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              aria-hidden
              sx={{
                width: 28,
                height: 28,
                borderRadius: '8px',
                bgcolor: 'primary.main',
              }}
            />
            <Typography variant="h6" component="div" sx={{ fontWeight: 700 }}>
              Saldare
            </Typography>
          </Box>
          <Box sx={{ ml: 'auto' }}>
            <UserMenu userEmail={userEmail} />
          </Box>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        aria-label="Navegación principal"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
      >
        {/* Mobile: Drawer modal abierto con la hamburguesa. */}
        <Drawer
          variant="temporary"
          open={mobileNavOpen}
          onClose={() => setMobileNavOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            ...drawerSx,
          }}
        >
          <Toolbar />
          <Divider />
          <NavSections onNavigate={() => setMobileNavOpen(false)} />
        </Drawer>

        {/* Tablet/desktop: rail permanente. */}
        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: 'none', sm: 'block' },
            ...drawerSx,
          }}
        >
          <Toolbar />
          <Divider />
          <NavSections />
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
        }}
      >
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
}
