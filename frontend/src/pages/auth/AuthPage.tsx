import { useContext, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import { LoginUsernameForm } from '@/features/auth/login-username/LoginUsernameForm';
import { LoginNameForm } from '@/features/auth/login-name/LoginNameForm';
import { RegisterStudentForm } from '@/features/auth/register-student/RegisterStudentForm';
import { ColorModeContext } from '@/app/providers/ThemeProvider';
import { ToggleTheme } from '@/widgets/header/ToggleTheme';
import { Fab } from '@mui/material';

type TabKey = 'username' | 'name' | 'register';

export function AuthPage() {
  const [tab, setTab] = useState<TabKey>('name');

  const { mode, toggleColorMode } = useContext(ColorModeContext);
  const isDark = mode === 'dark';

  const title = useMemo(() => {
    if (tab === 'name') return 'Вход по ФИО';
    if (tab === 'username') return 'Вход по username';
    return 'Регистрация студента';
  }, [tab]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        px: 3,
        background: isDark ? `
          radial-gradient(1200px 700px at 10% 10%, rgba(124,92,255,0.30), transparent 60%),
          radial-gradient(900px 600px at 90% 20%, rgba(22,199,255,0.20), transparent 60%),
          linear-gradient(180deg, #070a14, #0b1020)
        ` : `
          radial-gradient(1200px 700px at 8% 8%, rgba(106,76,255,0.18), transparent 60%),
          radial-gradient(900px 600px at 92% 18%, rgba(22,199,255,0.16), transparent 60%),
          radial-gradient(800px 500px at 50% 100%, rgba(106,76,255,0.10), transparent 70%),
          linear-gradient(180deg, #f8f9ff 0%, #f1f3ff 50%, #eef1ff 100%)
        `
      }}
    >
      <Box
        sx={{
          position: 'fixed',
          top: 12,
          right: 12,
          zIndex: (theme) => theme.zIndex.tooltip + 1
        }}
      >
        <ToggleTheme />
      </Box>
    
      <Paper
        sx={{
          width: 980,
          maxWidth: '100%',
          overflow: 'hidden'
        }}
      >
        {/* <Box sx={{ p: 3, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <Typography variant="h4" sx={{ fontWeight: 850, textAlign: 'center' }}>
            Авторизация
          </Typography>
          <Typography sx={{ mt: 0.5, opacity: 0.75 }}>
            Авторизация и регистрация
          </Typography>
        </Box> */}

        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="fullWidth"
          sx={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}
        >
          <Tab value="name" label="ФИО" />
          <Tab value="username" label="Username" />
          <Tab value="register" label="Регистрация" />
        </Tabs>

        <Stack direction="row" sx={{ minHeight: 520 }}>
          <Box sx={{ p: 3, width: '100%' }}>
            <Typography variant="h5" sx={{ mb: 2 }}>
              {title}
            </Typography>

            {tab === 'name' && <LoginNameForm />}
            {tab === 'username' && <LoginUsernameForm />}
            {tab === 'register' && <RegisterStudentForm />}
          </Box>
        </Stack>
      </Paper>
    </Box>
  );
}
