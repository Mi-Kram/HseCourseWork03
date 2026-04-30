import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ButtonBase from '@mui/material/ButtonBase';
import Box from '@mui/material/Box';

export type BreadcrumbPart = { id: string; label: string };

export function BreadcrumbsPath(props: {
  parts: BreadcrumbPart[];
  tail?: string;
  onRootClick: () => void;
  onPartClick: (id: string) => void;
}) {
  const { parts, tail, onRootClick, onPartClick } = props;

  return (
    <Stack direction="row" alignItems="center" spacing={0.5} sx={{ flexWrap: 'wrap' }}>
      <ButtonBase
        onClick={onRootClick}
        sx={{
          px: 0.8,
          py: 0.3,
          borderRadius: 1,
          '&:hover': { bgcolor: 'rgba(255,255,255,0.06)' }
        }}
      >
        <Typography sx={{ fontWeight: 700, opacity: 0.9 }}>Корень</Typography>
      </ButtonBase>

      {parts.map((p) => (
        <Box key={p.id} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Typography 
            sx={{ 
              opacity: 0.55,
              userSelect: 'none',
              WebkitUserSelect: 'none'
            }}
          >
            {`>`}
          </Typography>
          <ButtonBase
            onClick={() => onPartClick(p.id)}
            sx={{
              px: 0.8,
              py: 0.3,
              borderRadius: 1,
              '&:hover': { bgcolor: 'rgba(255,255,255,0.06)' }
            }}
          >
            <Typography sx={{ fontWeight: 700 }}>{p.label}</Typography>
          </ButtonBase>
        </Box>
      ))}

      {tail && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Typography 
            sx={{ 
              opacity: 0.55,
              userSelect: 'none',
              WebkitUserSelect: 'none'
            }}
          >
            {`>`}
          </Typography>
          <Typography sx={{ fontWeight: 800 }}>{tail}</Typography>
        </Box>
      )}
    </Stack>
  );
}
