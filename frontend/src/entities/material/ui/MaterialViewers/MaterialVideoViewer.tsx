import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';

export function MaterialVideoViewer(props: {
  title: string;
  blob: Blob | null;
  isLoading?: boolean;
}) {
  const { blob, isLoading } = props;
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!blob) {
      setObjectUrl(null);
      return;
    }

    const typed = new Blob([blob], { type: blob.type || 'video/*' });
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
    <Box onContextMenu={(e) => e.preventDefault()}>
      <video
        src={objectUrl}
        controls
        controlsList="nodownload noremoteplayback"
        disablePictureInPicture
        style={{
          width: '100%',
          maxHeight: '78vh',
          borderRadius: 12,
          border: '1px solid rgba(255,255,255,0.08)'
        }}
      />
    </Box>
  );
}
