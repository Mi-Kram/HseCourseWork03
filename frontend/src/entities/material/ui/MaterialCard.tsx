import { useMemo, useState } from 'react';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import InsertDriveFileOutlined from '@mui/icons-material/InsertDriveFileOutlined';
import PictureAsPdfOutlined from '@mui/icons-material/PictureAsPdfOutlined';
import ImageOutlined from '@mui/icons-material/ImageOutlined';
import OndemandVideoOutlined from '@mui/icons-material/OndemandVideoOutlined';
import { Material } from '@/entities/material/model/types';
import { TextClamp } from '@/shared/ui/TextClamp';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { materialApi } from '@/entities/material/api/materialApi';
import { getFilenameWithoutExtension } from '@/shared/lib/file';
import FormatListNumberedRoundedIcon from '@mui/icons-material/FormatListNumberedRounded';

export function MaterialCard(props: {
  material: Material;
  onClick: () => void;
  showDelete?: boolean;
  afterDeleted?: () => void;
}) {
  const { material, onClick, showDelete, afterDeleted } = props;

  const Icon = useMemo(() => {
    if (material.type === 'pdf') return PictureAsPdfOutlined;
    if (material.type === 'video') return OndemandVideoOutlined;
    if (material.type === 'image') return ImageOutlined;
    if (material.type === 'statictest') return FormatListNumberedRoundedIcon;
    return InsertDriveFileOutlined;
  }, [material.type]);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  return (
    <>
      <Paper
        onDoubleClick={onClick}
        sx={{
          p: 1.5,
          cursor: 'pointer',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          '&:hover': {
            borderColor: 'rgba(22,199,255,0.5)',
            bgcolor: 'rgba(22,199,255,0.05)'
          }
        }}
      >
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Box sx={{ mt: 0.2, opacity: 0.9 }}>
            <Icon sx={{ width: '24px', height: '24px' }} />
          </Box>

          <Box sx={{ flex: 1 }}>
            <Typography 
              sx={{ 
                fontWeight: 850,
                lineHeight: 1.2,
                marginTop: material.description ? 0 : '4px'
              }}
            >
              {getFilenameWithoutExtension(material.title)}
            </Typography>

            {material.description && (
              <Typography component='div' sx={{ mt: 0.5, opacity: 0.75, fontSize: 14 }}>
                <TextClamp lines={2}>{material.description}</TextClamp>
              </Typography>
            )}
          </Box>

          {showDelete && (
            <IconButton
              onClick={(e) => {
                e.stopPropagation();
                setConfirmOpen(true);
              }}
              size="small"
              sx={{ 
                opacity: 0.85,
                flexShrink: 0,
                width: '24px',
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
        title="Удалить материал?"
        description="Материал будет удалён. Это действие нельзя отменить."
        confirmText="Удалить"
        danger
        isLoading={loading}
        onClose={() => setConfirmOpen(false)}
        onConfirm={async () => {
          setLoading(true);
          try {
            await materialApi.deleteById(material.id);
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
