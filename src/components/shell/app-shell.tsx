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
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import MenuIcon from '@mui/icons-material/Menu';
import { LAYOUT_CONFIG, SECTIONS, type ShellSection } from '@/lib/theme/config';
import type { CompanyNavItem } from '@/lib/supabase/queries';
import { UserMenu } from './user-menu';

/** Sección de navegación de las companies (ítem hijo dinámico). */
interface NavCompany {
  id: string;
  label: string;
  href: string;
}

/** La ruta actual pertenece a la sección si coincide o está dentro de ella. */
function isRouteActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Id de la sección cuyos hijos son las companies del usuario. */
const EMPRESAS_SECTION_ID = 'empresas';

/**
 * Secciones de navegación renderizadas desde `SECTIONS` (config central).
 * La sección activa se resalta según la ruta actual (`aria-current="page"`).
 * La sección `empresas` se expande con las companies del usuario (datos de la
 * sesión, inyectados por el layout desde el servidor): un ítem por company
 * hacia `/empresas/[companyId]`.
 */
function NavSections({
  companies,
  empresasExpanded,
  onToggleEmpresas,
  onEmpresasExpand,
  onNavigate,
}: {
  companies: CompanyNavItem[];
  empresasExpanded: boolean;
  onToggleEmpresas: () => void;
  onEmpresasExpand: () => void;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  const navCompanies: NavCompany[] = companies.map((company) => ({
    id: company.id,
    label: company.name,
    href: `/empresas/${company.id}`,
  }));

  const renderCompany = (company: NavCompany) => {
    const isActive = isRouteActive(pathname, company.href);
    return (
      <ListItem key={company.id} disablePadding sx={{ display: 'block' }}>
        <ListItemButton
          component={Link}
          href={company.href}
          selected={isActive}
          aria-current={isActive ? 'page' : undefined}
          onClick={onNavigate}
          sx={{ minHeight: 40, mb: 0.5, pl: 4 }}
        >
          <ListItemText
            primary={company.label}
            slotProps={{ primary: { noWrap: true, title: company.label } }}
          />
        </ListItemButton>
      </ListItem>
    );
  };

  return (
    <List sx={{ flexGrow: 1, px: 1 }}>
      {SECTIONS.map((section: ShellSection) => {
        const Icon = section.icon;
        const isActive = isRouteActive(pathname, section.href);
        const isEmpresas = section.id === EMPRESAS_SECTION_ID;
        const showChildren = isEmpresas && empresasExpanded;

        return (
          <React.Fragment key={section.id}>
            <ListItem
              disablePadding
              sx={{ display: 'block', position: 'relative' }}
            >
              <ListItemButton
                component={Link}
                href={section.href}
                selected={isActive}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  if (isEmpresas) onEmpresasExpand();
                  onNavigate?.();
                }}
                sx={{ minHeight: 48, mb: 0.5, pr: isEmpresas ? 6 : 2 }}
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
              {isEmpresas && (
                <IconButton
                  size="small"
                  aria-label={
                    empresasExpanded ? 'Plegar empresas' : 'Expandir empresas'
                  }
                  aria-expanded={empresasExpanded}
                  onClick={onToggleEmpresas}
                  sx={{
                    position: 'absolute',
                    right: 4,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: 1,
                  }}
                >
                  {empresasExpanded ? (
                    <ExpandLessIcon fontSize="small" />
                  ) : (
                    <ExpandMoreIcon fontSize="small" />
                  )}
                </IconButton>
              )}
            </ListItem>
            {showChildren && navCompanies.map(renderCompany)}
          </React.Fragment>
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
 * - La sección `Empresas` expande las companies de la sesión (prop
 *   `companies`, obtenida en el servidor por el layout): abierta cuando la
 *   ruta actual está dentro de `/empresas`, conmutable por el usuario.
 */
export function AppShell({
  userEmail,
  companies,
  children,
}: {
  userEmail?: string;
  companies: CompanyNavItem[];
  children: React.ReactNode;
}) {
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const { appBarHeight, drawerWidth } = LAYOUT_CONFIG;
  const pathname = usePathname();

  // Expansión de `Empresas`: sin interacción del usuario sigue la ruta
  // (abierta dentro de `/empresas`); el chevron fija la preferencia.
  const [empresasOverride, setEmpresasOverride] = React.useState<
    boolean | null
  >(null);
  const empresasExpanded =
    empresasOverride ?? isRouteActive(pathname, '/empresas');

  const drawerSx = {
    '& .MuiDrawer-paper': {
      boxSizing: 'border-box',
      width: drawerWidth,
    },
  } as const;

  const navSectionsProps = {
    companies,
    empresasExpanded,
    onToggleEmpresas: () => setEmpresasOverride(!empresasExpanded),
    onEmpresasExpand: () => setEmpresasOverride(true),
  };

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
                bgcolor: 'primary.main',
                borderRadius: '8px',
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
          <NavSections
            {...navSectionsProps}
            onNavigate={() => setMobileNavOpen(false)}
          />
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
          <NavSections {...navSectionsProps} />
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
