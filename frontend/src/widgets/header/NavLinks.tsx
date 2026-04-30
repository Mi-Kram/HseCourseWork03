import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import { NavLink as RouterNavLink } from 'react-router-dom';
import { useAuthStore } from '@/entities/auth/model/authStore';
import { hasRole } from '@/entities/auth/lib/roles';

function LinkButton({ to, label }: { to: string; label: string }) {
  return (
    <Button
      component={RouterNavLink}
      to={to}
      sx={{
        '&.active': {
          bgcolor: 'rgba(124,92,255,0.18)'
        }
      }}
    >
      {label}
    </Button>
  );
}

export function NavLinks() {
  const roles = useAuthStore((s) => s.roles);

  return (
    <Stack direction="row" spacing={1} sx={{}}>
      <LinkButton to="/materials" label="Материалы" />
      {hasRole(roles, 'admin') && <LinkButton to="/students" label="Студенты" />}
    </Stack>
  );
}
