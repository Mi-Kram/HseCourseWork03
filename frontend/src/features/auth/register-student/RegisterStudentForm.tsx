import { useState } from 'react';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import PersonAddAltRounded from '@mui/icons-material/PersonAddAltRounded';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { authApi } from '@/entities/auth/api/authApi';
import { useAuthStore } from '@/entities/auth/model/authStore';
import { useNavigate } from 'react-router-dom';
import { toNullable } from '@/shared/lib/format';
import { PasswordField } from '@/shared/ui/PasswordField';

const schema = z
  .object({
    firstname: z.string().trim().min(1, 'Введите имя'),
    lastname: z.string().trim().min(1, 'Введите фамилию'),
    platoon: z.string().trim().optional(),
    department: z.string().trim().optional(),
    password: z.string().trim().min(4, 'Минимум 4 символов'),
    repeated_password: z.string().trim()
  })
  .refine((v) => v.password === v.repeated_password, {
    message: 'Пароли не совпадают',
    path: ['repeated_password']
  });

type FormValues = z.infer<typeof schema>;

export function RegisterStudentForm() {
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
      password: '',
      repeated_password: ''
    }
  });

  return (
    <Stack
      spacing={2}
      component="form"
      onSubmit={handleSubmit(async (values) => {
        setError(null);
        try {
          const res = await authApi.registerStudent({
            firstname: values.firstname,
            lastname: values.lastname,
            platoon: toNullable(values.platoon ?? ''),
            department: toNullable(values.department ?? ''),
            password: values.password,
            repeated_password: values.repeated_password
          });
          setLoginResponse(res);
          navigate('/materials');
        } catch (e: any) {
          setError(e?.response?.data?.message ?? e?.message ?? 'Ошибка регистрации');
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

      <Stack direction="row" spacing={2}>
        <PasswordField
          fullWidth
          label="Пароль"
          {...register('password')}
          error={Boolean(errors.password)}
          helperText={errors.password?.message}
        />
        <PasswordField
          fullWidth
          label="Повторите пароль"
          {...register('repeated_password')}
          error={Boolean(errors.repeated_password)}
          helperText={errors.repeated_password?.message}
        />
      </Stack>

      <Button
        type="submit"
        variant="contained"
        startIcon={<PersonAddAltRounded />}
        disabled={isSubmitting}
        sx={{ alignSelf: 'flex-start' }}
      >
        Зарегистрироваться
      </Button>
    </Stack>
  );
}
