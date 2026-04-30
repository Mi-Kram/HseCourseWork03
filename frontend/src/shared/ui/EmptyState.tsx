import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <Paper 
      sx={{ 
        p: 3, 
        borderStyle: 'dashed', 
        bgcolor: 'rgba(255,255,255,0.02)',
        userSelect: 'none',
        WebkitUserSelect: 'none',
      }}
    >
      <Stack spacing={0.5}>
        <Typography sx={{ fontWeight: 800 }}>{title}</Typography>
        {description && <Typography sx={{ opacity: 0.7 }}>{description}</Typography>}
      </Stack>
    </Paper>
  );
}
