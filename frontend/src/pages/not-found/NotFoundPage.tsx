import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { useNavigate } from 'react-router-dom';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <Paper sx={{ p: 4 }}>
      <Stack spacing={2}>
        <Typography variant="h4">404</Typography>
        <Typography sx={{ opacity: 0.75 }}>
          Такой страницы нет. Вернуться на главную?
        </Typography>
        <Button variant="contained" onClick={() => navigate('/materials')}>
          Перейти к материалам
        </Button>
      </Stack>
    </Paper>
  );
}
