import { useMemo, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import { materialApi } from '@/entities/material/api/materialApi';
import { MaterialType } from '@/entities/material/model/types';
import { inferMaterialTypeByFileName, humanFileSize } from '@/shared/lib/file';
import { toNullable } from '@/shared/lib/format';

const FILE_LIMIT = 1024 * 1024 * 1024; // 1GB

export function CreateMaterialDialog(props: {
  open: boolean;
  onClose: () => void;
  sectionId: string | null;
  afterCreated?: () => void;
}) {
  const { open, onClose, sectionId, afterCreated } = props;

  const [file, setFile] = useState<File | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<MaterialType>('pdf');

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fileInfo = useMemo(() => {
    if (!file) return null;
    return `${file.name} • ${humanFileSize(file.size)}`;
  }, [file]);

  const reset = () => {
    setFile(null);
    setTitle('');
    setDescription('');
    setType('pdf');
    setError(null);
    setLoading(false);
  };

  return (
    <Dialog
      open={open}
      onClose={() => {
        onClose();
        reset();
      }}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle sx={{ fontWeight: 850 }}>Создать материал</DialogTitle>

      <DialogContent sx={{ pt: 1 }}>
        <Stack spacing={2}>
          {error && <Alert severity="error">{error}</Alert>}

          <Stack direction="row" spacing={2} alignItems="center">
            <Button variant="outlined" component="label" disabled={loading}>
              {file ? 'Сменить файл' : 'Выбрать файл'}
              <input
                hidden
                type="file"
                accept=".pdf,video/*,image/*,.html"
                onChange={(e) => {
                  setError(null);
                  const f = e.target.files?.[0] ?? null;
                  if (!f) return;

                  if (f.size > FILE_LIMIT) {
                    setError('Файл слишком большой. Лимит — 1 ГБ.');
                    return;
                  }

                  const inferred = inferMaterialTypeByFileName(f.name);
                  if (!inferred) {
                    setError('Неподдерживаемый тип файла. Разрешены: pdf, video, image.');
                    return;
                  }

                  setFile(f);

                  let fileWE = f.name
                  let dotIdx = f.name.lastIndexOf('.')
                  if (dotIdx != -1) {
                    fileWE = fileWE.substring(0, dotIdx)
                  }

                  setTitle(fileWE);
                  setType(inferred);
                }}
              />
            </Button>

            <Typography sx={{ opacity: 0.8 }}>{fileInfo ?? 'PDF / Video / Image / Test (html)'}</Typography>
          </Stack>

          {file && (
            <>
              <TextField
                label="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                fullWidth
              />

              <TextField
                label="Description (опционально)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                fullWidth
                multiline
                minRows={3}
              />

              <TextField
                select
                label="Type"
                value={type}
                onChange={(e) => setType(e.target.value as MaterialType)}
              >
                <MenuItem value="pdf">pdf</MenuItem>
                <MenuItem value="video">video</MenuItem>
                <MenuItem value="image">image</MenuItem>
                <MenuItem value="statictest">test</MenuItem>
              </TextField>
            </>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button
          onClick={() => {
            onClose();
            reset();
          }}
          disabled={loading}
        >
          Отмена
        </Button>
        <Button
          variant="contained"
          disabled={loading || !file}
          onClick={async () => {
            setError(null);
            if (!file) {
              setError('Выберите файл');
              return;
            }
            if (file.size > 1024*1024*1024) {
              reset();
              setError('Файл слишком большой');
              return;
            }
            if (!title.trim()) {
              setError('Введите Title');
              return;
            }

            setLoading(true);
            try {
              await materialApi.create({
                file,
                title: title.trim(),
                description: toNullable(description),
                type,
                section_id: toNullable(sectionId ?? '')
              });
              onClose();
              reset();
              afterCreated?.();
            } catch (e: any) {
              setError(e?.response?.data?.message ?? e?.message ?? 'Ошибка создания материала');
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
