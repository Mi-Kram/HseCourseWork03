import { useNavigate } from 'react-router-dom';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import EditRounded from '@mui/icons-material/EditRounded';
import DeleteRounded from '@mui/icons-material/DeleteRounded';
import Divider from '@mui/material/Divider';
import { studentApi } from '@/entities/student/api/studentApi';
import { LoadingScreen } from '@/shared/ui/LoadingScreen';
import { useState } from 'react';
import { Alert, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Snackbar } from '@mui/material';
import { Student } from '@/entities/student/model/types';

interface StudentCommonInfoProps {
  student: Student | undefined;
}

export function StudentCommonInfo({ student }: StudentCommonInfoProps) {
  if (!student) return <LoadingScreen minHeight='20vh' />;

  const navigate = useNavigate();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!student.id) return;
    
    setIsDeleting(true);
    setError(null);
    
    try {
      await studentApi.delete(student.id);
      setDeleteDialogOpen(false);
      setShowSuccess(true);
      
      navigate('/students', { 
        replace: true,
        state: { showDeleteSuccess: true, studentName: `${student.lastname} ${student.firstname}` }
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось удалить студента');
      setDeleteDialogOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
  };

  const handleCloseError = () => {
    setError(null);
  };

  const handleCloseSuccess = () => {
    setShowSuccess(false);
  };

  return (
    <>
      <Paper sx={{ p: 2.5 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
          <Typography variant="h5">Студент</Typography>
          <Stack direction="row" spacing={2}>
            <Button
              variant="contained"
              startIcon={<EditRounded />}
              onClick={() => navigate(`/students/${student.id}/edit`)}
            >
              Редактировать
            </Button>
            <Button
              variant="contained"
              color="error"
              startIcon={<DeleteRounded />}
              onClick={handleDeleteClick}
              disabled={isDeleting}
            >
              Удалить
            </Button>
          </Stack>
        </Stack>

        <Divider sx={{ my: 2 }} />

        <Stack spacing={1}>
          <Field label="ID" value={student.id} />
          <Field label="Фамилия" value={student.lastname ?? '—'} />
          <Field label="Имя" value={student.firstname ?? '—'} />
          <Field label="Username" value={student.username ?? '—'} />
          <Field label="Взвод" value={student.platoon ?? '—'} />
          <Field label="Отделение" value={student.department ?? '—'} />
        </Stack>
      </Paper>

      {/* Диалог подтверждения удаления */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <DialogTitle id="delete-dialog-title">
          Подтверждение удаления
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            Вы уверены, что хотите удалить студента {student.lastname} {student.firstname}?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel} disabled={isDeleting}>
            Отмена
          </Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error" 
            disabled={isDeleting}
            autoFocus
          >
            {isDeleting ? 'Удаление...' : 'Удалить'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Уведомление об ошибке */}
      <Snackbar 
        open={!!error} 
        autoHideDuration={3000} 
        onClose={handleCloseError}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseError} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>

      {/* Уведомление об успешном удалении */}
      <Snackbar 
        open={showSuccess} 
        autoHideDuration={1500} 
        onClose={handleCloseSuccess}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSuccess} severity="success" sx={{ width: '100%' }}>
          Студент успешно удален
        </Alert>
      </Snackbar>
    </>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" spacing={2} alignItems="baseline">
      <Typography sx={{ width: 160, opacity: 0.7 }}>{label}</Typography>
      <Typography sx={{ fontWeight: 650 }}>{value}</Typography>
    </Stack>
  );
}
