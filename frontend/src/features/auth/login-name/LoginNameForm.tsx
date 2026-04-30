import { useState } from 'react';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import LoginRounded from '@mui/icons-material/LoginRounded';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { authApi } from '@/entities/auth/api/authApi';
import { useAuthStore } from '@/entities/auth/model/authStore';
import { useNavigate } from 'react-router-dom';
import { toNullable } from '@/shared/lib/format';
import { PasswordField } from '@/shared/ui/PasswordField';

const schema = z.object({
  firstname: z.string().trim().min(1, 'Введите имя'),
  lastname: z.string().trim().min(1, 'Введите фамилию'),
  platoon: z.string().trim().optional(),
  department: z.string().trim().optional(),
  password: z.string().trim().min(1, 'Введите пароль')
});

type FormValues = z.infer<typeof schema>;

export function LoginNameForm() {
  const setLoginResponse = useAuthStore((s) => s.setLoginResponse);
  const navigate = useNavigate();

  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstname: '',
      lastname: '',
      platoon: '',
      department: '',
      password: ''
    }
  });

  return (
    <Stack
      spacing={2}
      component="form"
      onSubmit={handleSubmit(async (values) => {
        setError(null);
        try {
          const res = await authApi.loginName({
            firstname: values.firstname,
            lastname: values.lastname,
            platoon: toNullable(values.platoon ?? ''),
            department: toNullable(values.department ?? ''),
            password: values.password
          });
          setLoginResponse(res);
          navigate('/materials');
        } catch (e: any) {
          setError(e?.response?.data?.message ?? e?.message ?? 'Ошибка авторизации');
        }
      })}
    >
      {error && <Alert severity="error">{error}</Alert>}

      <Stack direction="row" spacing={2}>
        <TextField
          fullWidth
          label="Фамилия"
          {...register('lastname')}
          error={Boolean(errors.lastname)}
          helperText={errors.lastname?.message}
        />
        <TextField
          fullWidth
          label="Имя"
          {...register('firstname')}
          error={Boolean(errors.firstname)}
          helperText={errors.firstname?.message}
        />
      </Stack>

      <Stack direction="row" spacing={2}>
        <TextField fullWidth label="Взвод (опционально)" {...register('platoon')} />
        <TextField fullWidth label="Отделение (опционально)" {...register('department')} />
      </Stack>

      <PasswordField
        label="Пароль"
        {...register('password')}
        error={Boolean(errors.password)}
        helperText={errors.password?.message}
      />

      <Button
        type="submit"
        variant="contained"
        startIcon={<LoginRounded />}
        disabled={isSubmitting}
        sx={{ alignSelf: 'flex-start' }}
      >
        Войти
      </Button>
    </Stack>
  );
}
