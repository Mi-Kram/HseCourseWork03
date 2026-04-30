import { useState } from 'react';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import FolderRounded from '@mui/icons-material/FolderRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { sectionApi } from '@/entities/section/api/sectionApi';

export function SectionCard(props: {
  name: string;
  onClick: () => void;
  showDelete?: boolean;
  sectionId?: string;
  afterDeleted?: () => void;
}) {
  const { name, onClick, showDelete, sectionId, afterDeleted } = props;
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  let clicks = 0;
  let prevClick = Date.now();

  const handleClick = () => {
    let curClick = Date.now();

    if (++clicks == 2 && curClick - prevClick <= 500) {
      clicks = 0;
      onClick();
      return;
    }

    clicks = 1;
    prevClick = curClick;
  };

  return (
    <>
      <Paper
        onClick={handleClick}
        sx={{
          p: 1.5,
          cursor: 'pointer',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          '&:hover': {
            borderColor: 'rgba(124,92,255,0.5)',
            bgcolor: 'rgba(124,92,255,0.06)'
          }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <FolderRounded color='action' sx={{ width: '24px', height: '24px' }} />
          <Typography sx={{ fontWeight: 800, flex: 1 }}>{name}</Typography>

          {showDelete && sectionId && (
            <IconButton
              onClick={(e) => {
                e.stopPropagation();
                setConfirmOpen(true);
              }}
              size="small"
              sx={{ 
                opacity: 0.8,
                flexShrink: 0,
                width:  '24px',
                height: '24px',
              }}
            >
              <DeleteOutlineRounded fontSize="small" />
            </IconButton>
          )}
        </Box>
      </Paper>

      <ConfirmDialog
        open={confirmOpen}
        title="Удалить секцию?"
        description="Секция будет удалена. Это действие нельзя отменить."
        confirmText="Удалить"
        danger
        isLoading={loading}
        onClose={() => setConfirmOpen(false)}
        onConfirm={async () => {
          if (!sectionId) return;
          setLoading(true);
          try {
            await sectionApi.deleteById(sectionId);
            setConfirmOpen(false);
            afterDeleted?.();
          } finally {
            setLoading(false);
          }
        }}
      />
    </>
  );
}
