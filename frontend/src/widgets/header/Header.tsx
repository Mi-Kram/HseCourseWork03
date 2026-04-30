import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import { ProfileMenu } from '@/widgets/header/ProfileMenu';
import { NavLinks } from '@/widgets/header/NavLinks';
import { ToggleTheme } from './ToggleTheme';

export function Header() {
  return (
    <AppBar position="sticky" color="transparent" elevation={0}>
      <Toolbar
        sx={{
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          gap: 2
        }}
      >
        {/* Left: profile */}
        {/* <Typography
          variant="h6"
          sx={{ fontWeight: 850, letterSpacing: '-0.02em', opacity: 0.9 }}
        >
          Библиотека
        </Typography> */}
        
        <NavLinks />

        {/* Center brand (необязательно, но помогает ориентироваться) */}

        <Box sx={{ flex: 1 }} />

        {/* Right: nav */}
        <ToggleTheme />
        <ProfileMenu />
      </Toolbar>
    </AppBar>
  );
}
