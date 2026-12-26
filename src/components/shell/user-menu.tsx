'use client';

import * as React from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import CheckIcon from '@mui/icons-material/Check';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import LogoutIcon from '@mui/icons-material/Logout';
import SettingsBrightnessIcon from '@mui/icons-material/SettingsBrightness';
import { useColorScheme } from '@mui/material/styles';
import { signOut } from '@/app/actions/auth';
import type { ColorSchemeMode } from '@/lib/theme/color-scheme';

/** Opciones de tema del menú de usuario. */
const THEME_OPTIONS: {
  value: ColorSchemeMode;
  label: string;
  icon: React.ReactElement;
}[] = [
  {
    value: 'light',
    label: 'Tema claro',
    icon: <LightModeIcon fontSize="small" />,
  },
  {
    value: 'dark',
    label: 'Tema oscuro',
    icon: <DarkModeIcon fontSize="small" />,
  },
  {
    value: 'system',
    label: 'Tema del sistema',
    icon: <SettingsBrightnessIcon fontSize="small" />,
  },
];

function getInitials(email?: string): string {
  if (!email) {
    return '?';
  }
  return email.slice(0, 2).toUpperCase();
}

/**
 * Menú del usuario en el extremo derecho de la barra superior: avatar con
 * dropdown que muestra los datos de la cuenta, el control de tema
 * (claro/oscuro/sistema) y la opción de cerrar sesión.
 *
 * La elección de tema se persiste vía el `storageManager` de cookies del
 * `ThemeProvider` (ver `src/components/theme/theme-registry.tsx`).
 */
export function UserMenu({ userEmail }: { userEmail?: string }) {
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
  const { mode, setMode } = useColorScheme();
  const open = Boolean(anchorEl);

  const handleClose = () => setAnchorEl(null);

  const handleSelectMode = (nextMode: ColorSchemeMode) => {
    setMode(nextMode);
    handleClose();
  };

  return (
    <>
      <IconButton
        onClick={(event) => setAnchorEl(event.currentTarget)}
        aria-label="Menú de usuario"
        aria-haspopup="menu"
        aria-expanded={open}
        size="small"
      >
        <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
          {getInitials(userEmail)}
        </Avatar>
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{ paper: { sx: { minWidth: 240 } } }}
      >
        <Box sx={{ px: 2, py: 1.25 }}>
          <Typography variant="caption" color="text.secondary">
            Cuenta
          </Typography>
          <Typography variant="subtitle2" noWrap>
            {userEmail ?? 'Usuario'}
          </Typography>
        </Box>
        <Divider />
        {THEME_OPTIONS.map((option) => (
          <MenuItem
            key={option.value}
            selected={mode === option.value}
            onClick={() => handleSelectMode(option.value)}
          >
            <ListItemIcon>{option.icon}</ListItemIcon>
            <ListItemText>{option.label}</ListItemText>
            {mode === option.value ? (
              <CheckIcon fontSize="small" color="primary" />
            ) : null}
          </MenuItem>
        ))}
        <Divider />
        <MenuItem
          onClick={() => {
            handleClose();
            void signOut();
          }}
        >
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Cerrar sesión</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
}
