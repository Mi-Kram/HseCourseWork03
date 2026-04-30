import Box from '@mui/material/Box';

export function TextClamp({ children, lines = 2 }: { children: string; lines?: number }) {
  return (
    <Box
      sx={{
        display: '-webkit-box',
        WebkitLineClamp: lines,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden'
      }}
    >
      {children}
    </Box>
  );
}
