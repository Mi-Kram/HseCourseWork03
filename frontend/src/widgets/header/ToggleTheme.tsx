import { ColorModeContext } from "@/app/providers/ThemeProvider";
import { IconButton, Tooltip } from "@mui/material";
import { useContext } from "react";
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';


export function ToggleTheme() {
  const { mode, toggleColorMode } = useContext(ColorModeContext);

  const isDark = mode === 'dark';

  return (
    <Tooltip title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
      <IconButton
        onClick={toggleColorMode}
        color="inherit"
        aria-label="toggle theme"
        sx={{
          transition: 'transform 0.2s ease',
          '&:hover': {
            transform: 'rotate(20deg)'
          }
        }}
      >
        {isDark ? <DarkModeIcon /> : <LightModeIcon />}
      </IconButton>
    </Tooltip>
  );
}

