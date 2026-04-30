import { Outlet } from 'react-router-dom';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import { Header } from '@/widgets/header/Header';

export function AppShell() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <Container
        maxWidth={false}
        sx={{
          flex: 1,
          py: 3,
          width: 'min(1500px, 100%)'
        }}
      >
        <Outlet />
      </Container>
    </Box>
  );
}
