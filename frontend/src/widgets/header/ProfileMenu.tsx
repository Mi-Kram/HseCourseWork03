import { useEffect, useMemo, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import LogoutRounded from '@mui/icons-material/LogoutRounded';
import { useAuthStore } from '@/entities/auth/model/authStore';
import { formatUserLabel } from '@/shared/lib/format';

export function ProfileMenu() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const label = useMemo(() => formatUserLabel(user), [user]);

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  useEffect(() => {
    if (!open && buttonRef.current) {
      buttonRef.current.focus();
    }
  }, [open]);

  const handleOpen = (el: HTMLElement) => setAnchorEl(el);
  const handleClose = () => setAnchorEl(null);

  const handleMenuKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      handleClose();
    }
  };

  return (
    <Box>
      <ButtonBase
        ref={buttonRef}
        // onMouseEnter={(e) => handleOpen(e.currentTarget)}
        onClick={(e) => handleOpen(e.currentTarget)}
        onKeyDown={handleMenuKeyDown}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Меню пользователя ${label}`}
        sx={{
          px: 1.5,
          py: 1,
          borderRadius: 2,
          border: '1px solid rgba(255,255,255,0.10)',
          bgcolor: 'rgba(255,255,255,0.03)',
          
        }}
      >
        <Typography sx={{ fontWeight: 700, textDecoration: anchorEl == null ? 'none' : 'underline' }}>{label}</Typography>
      </ButtonBase>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          onMouseLeave: handleClose,
          sx: { minWidth: 220 },
          'aria-labelledby': 'profile-menu-button'
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        disableAutoFocus={false}
        disableEnforceFocus={false}
        autoFocus={open}
        onKeyDown={handleMenuKeyDown}
      >
        <Typography 
          sx={{ 
            px: 2, 
            py: 1.5, 
            opacity: 0.8, 
            fontSize: 13,
            userSelect: 'none',
            WebkitUserSelect: 'none',
          }}
        >
          Профиль
        </Typography>
        <Divider />
        <MenuItem
          onClick={() => {
            logout();
            handleClose();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              handleClose();
            }
          }}
        >
          <LogoutRounded fontSize="small" style={{ marginRight: 10 }} />
          Выйти
        </MenuItem>
      </Menu>
    </Box>
  );
}
