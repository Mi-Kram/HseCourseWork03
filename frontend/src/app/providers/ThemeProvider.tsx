import { createContext, PropsWithChildren, useEffect, useMemo, useState } from 'react';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import { lightTheme, darkTheme } from '@/app/styles/theme';
import { CssBaseline, useMediaQuery } from '@mui/material';

type ThemeMode = 'light' | 'dark';

type ContextType = {
  mode: ThemeMode;
  toggleColorMode: () => void;
};

export const ColorModeContext = createContext<ContextType>({
  mode: 'light',
  toggleColorMode: () => {}
});

// export function ThemeProvider({ children }: PropsWithChildren) {
//   return <MuiThemeProvider theme={darkTheme}>{children}</MuiThemeProvider>;
// }

export function ThemeProvider({ children }: PropsWithChildren) {
  const prefersDarkMode = useMediaQuery(
    '(prefers-color-scheme: dark)',
    { noSsr: true }
  );

  const [mode, setMode] = useState<ThemeMode>('light');

  useEffect(() => {
    const savedMode = localStorage.getItem('themeMode') as ThemeMode | null;

    if (savedMode) {
      setMode(savedMode);
    } else {
      setMode(prefersDarkMode ? 'dark' : 'light');
    }
  }, [prefersDarkMode]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", mode);
  }, [mode]);

  const toggleColorMode = () => {
    setMode(prev => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('themeMode', next);
      return next;
    });
  };

  const theme = useMemo(
    () => (mode === 'dark' ? darkTheme : lightTheme),
    [mode]
  );

  return (
    <ColorModeContext.Provider value={{ mode, toggleColorMode }}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ColorModeContext.Provider>
  );
}