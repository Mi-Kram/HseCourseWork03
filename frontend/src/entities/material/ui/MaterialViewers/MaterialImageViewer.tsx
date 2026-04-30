import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';

import { FullScreenViewer } from '@/shared/ui/FullScreenViewer';
import { getFilenameWithoutExtension } from '@/shared/lib/file';

export function MaterialImageViewer(props: {
  title: string;
  blob: Blob | null;
  isLoading?: boolean;
}) {
  const { title, blob, isLoading } = props;
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!blob) {
      setObjectUrl(null);
      return;
    }

    const typed = new Blob([blob], { type: blob.type || 'image/*' });
    const url = URL.createObjectURL(typed);
    setObjectUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [blob]);

  if (isLoading) {
    return (
      <Box sx={{ minHeight: 260, display: 'grid', placeItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!blob || !objectUrl) {
    return (
      <Paper sx={{ p: 3, borderStyle: 'dashed' }}>
        <Typography sx={{ opacity: 0.75 }}>Файл не загружен.</Typography>
      </Paper>
    );
  }
  

  return (
    <FullScreenViewer
      title={title ? getFilenameWithoutExtension(title) : 'Изображение'}
      openOn="click"
      trigger={
        <Box
          onContextMenu={(e) => e.preventDefault()}
          draggable={false}
        >
          <Box
            component="img"
            src={objectUrl}
            alt={title}
            onContextMenu={(e) => e.preventDefault()}
            draggable={false}
            sx={{
              maxWidth: '100%',
              maxHeight: '78vh',
              borderRadius: 2,
              objectFit: 'contain',
              border: '1px solid rgba(255,255,255,0.08)',
              cursor: 'zoom-in',
              userSelect: 'none'
            }}
          />
        </Box>
      }
      renderContent={() => (
        <Box
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onContextMenu={(e) => e.preventDefault()}
          draggable={false}
        >
          <Box
            component="img"
            onContextMenu={(e) => e.preventDefault()}
            draggable={false}
            alt={title}
            src={objectUrl}
            sx={{ 
              maxWidth: '100%',
              maxHeight: '100%',
              objectFit: 'contain',
              userSelect: 'none'
            }}
          />
        </Box>
      )}
    />
  );
}