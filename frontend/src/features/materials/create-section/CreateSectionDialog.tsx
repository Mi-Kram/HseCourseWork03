import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import { sectionApi } from '@/entities/section/api/sectionApi';
import { toNullable } from '@/shared/lib/format';

export function CreateSectionDialog(props: {
  open: boolean;
  onClose: () => void;
  parentId: string | null;
  afterCreated?: () => void;
}) {
  const { open, onClose, parentId, afterCreated } = props;

  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 850 }}>Создать секцию</DialogTitle>

      <DialogContent sx={{ pt: 1 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <TextField
          autoFocus
          label="Название секции"
          value={name}
          onChange={(e) => setName(e.target.value)}
          fullWidth
          sx={{ marginTop: '5px' }}
        />
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} disabled={loading}>
          Отмена
        </Button>
        <Button
          variant="contained"
          disabled={loading}
          onClick={async () => {
            setError(null);
            const trimmed = name.trim();
            if (!trimmed) {
              setError('Введите название секции');
              return;
            }

            setLoading(true);
            try {
              await sectionApi.create({ name: trimmed, parent_id: toNullable(parentId ?? '') });
              setName('');
              onClose();
              afterCreated?.();
            } catch (e: any) {
              setError(e?.response?.data?.message ?? e?.message ?? 'Ошибка создания секции');
            } finally {
              setLoading(false);
            }
          }}
        >
          Создать
        </Button>
      </DialogActions>
    </Dialog>
  );
}
