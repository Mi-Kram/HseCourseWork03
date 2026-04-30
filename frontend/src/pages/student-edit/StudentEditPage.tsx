import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import SaveRounded from '@mui/icons-material/SaveRounded';
import { useQuery, useMutation } from '@tanstack/react-query';
import { studentApi } from '@/entities/student/api/studentApi';
import { LoadingScreen } from '@/shared/ui/LoadingScreen';
import { toNullable } from '@/shared/lib/format';
import { PasswordField } from '@/shared/ui/PasswordField';

export function StudentEditPage() {
  const { studentId } = useParams<{ studentId: string }>();
  const navigate = useNavigate();

  const q = useQuery({
    queryKey: ['student', studentId],
    queryFn: async () => studentApi.getById(studentId!),
    enabled: Boolean(studentId)
  });

  const [form, setForm] = useState({
    username: '',
    firstname: '',
    lastname: '',
    platoon: '',
    department: '',
    password: '',
    repeated_password: ''
  });

  useEffect(() => {
    if (!q.data) return;
    setForm({
      username: q.data.username ?? '',
      firstname: q.data.firstname ?? '',
      lastname: q.data.lastname ?? '',
      platoon: q.data.platoon ?? '',
      department: q.data.department ?? '',
      password: '',
      repeated_password: ''
    });
  }, [q.data]);

  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async () => {
      if (form.firstname.trim().length < 1) throw new Error('Имя не указано');
      if (form.lastname.trim().length < 1) throw new Error('Фамилия не указана');

      if (form.password || form.repeated_password) {
        if (form.password !== form.repeated_password) throw new Error('Пароли не совпадают');
        if (form.password.trim().length < 5) throw new Error('Пароль слишком короткий (минимум 5 символов)');
      }

      return studentApi.update(studentId!, {
        username: toNullable(form.username),
        firstname: toNullable(form.firstname),
        lastname: toNullable(form.lastname),
        platoon: toNullable(form.platoon),
        department: toNullable(form.department),
        password: toNullable(form.password),
        repeated_password: toNullable(form.repeated_password)
      });
    },
    onSuccess: () => navigate(`/students/${studentId}`),
    onError: (e: any) => setError(e?.message ?? 'Ошибка сохранения')
  });

  const isSaveDisabled = useMemo(() => mutation.isPending, [mutation.isPending]);

  if (q.isLoading) return <LoadingScreen />;

  if (!q.data) return <LoadingScreen />;

  return (
    <Paper sx={{ p: 2.5, maxWidth: 800, margin: '0 auto' }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
        <Typography variant="h5">Редактирование студента</Typography>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" onClick={() => navigate(-1)}>
            Отмена
          </Button>
          <Button
            variant="contained"
            startIcon={<SaveRounded />}
            disabled={isSaveDisabled}
            onClick={() => {
              setError(null);
              mutation.mutate();
            }}
          >
            Сохранить
          </Button>
        </Stack>
      </Stack>

      <Divider sx={{ my: 2 }} />

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Stack spacing={2}>
        <TextField
          label="Username"
          value={form.username}
          onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
          inputProps={{autoCapitalize: 'none',autoCorrect: 'none'}}
        />
        <TextField
          label="Имя"
          value={form.firstname}
          onChange={(e) => setForm((p) => ({ ...p, firstname: e.target.value }))}
        />
        <TextField
          label="Фамилия"
          value={form.lastname}
          onChange={(e) => setForm((p) => ({ ...p, lastname: e.target.value }))}
        />
        <TextField
          label="Взвод (Опционально)"
          value={form.platoon}
          onChange={(e) => setForm((p) => ({ ...p, platoon: e.target.value }))}
        />
        <TextField
          label="Отделение (Опционально)"
          value={form.department}
          onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
        />

        <Divider />

        <Typography sx={{ opacity: 0.75 }}>
          Пароль меняется только если заполнить оба поля. Если оставить пустым — пароль не изменится.
        </Typography>

        <PasswordField
          label="Новый пароль"
          value={form.password}
          onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
        />
        <PasswordField
          label="Повторите пароль"
          value={form.repeated_password}
          onChange={(e) => setForm((p) => ({ ...p, repeated_password: e.target.value }))}
        />

        {/* <TextField
          label="Новый пароль"
          type="password"
          value={form.password}
          onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
        />
        <TextField
          label="Повторите пароль"
          type="password"
          value={form.repeated_password}
          onChange={(e) => setForm((p) => ({ ...p, repeated_password: e.target.value }))}
        /> */}
      </Stack>
    </Paper>
  );
}
