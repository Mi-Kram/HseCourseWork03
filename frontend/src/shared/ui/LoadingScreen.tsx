import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';

interface LoadingScreenProps {
  minHeight?: string;
}

export function LoadingScreen({ minHeight } : LoadingScreenProps) {
  return (
    <Box
      sx={{
        minHeight: minHeight ?? '50vh',
        display: 'grid',
        placeItems: 'center'
      }}
    >
      <CircularProgress />
    </Box>
  );
}
