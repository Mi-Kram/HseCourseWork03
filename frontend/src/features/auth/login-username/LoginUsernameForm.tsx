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
import { PasswordField } from '@/shared/ui/PasswordField';

const schema = z.object({
  username: z.string().trim().min(1, 'Введите username'),
  password: z.string().trim().min(1, 'Введите пароль')
});

type FormValues = z.infer<typeof schema>;

export function LoginUsernameForm() {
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
      username: '',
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
          const res = await authApi.loginUsername(values);
          setLoginResponse(res);
          navigate('/materials');
        } catch (e: any) {
          setError(e?.response?.data?.message ?? e?.message ?? 'Ошибка авторизации');
        }
      })}
    >
      {error && <Alert severity="error">{error}</Alert>}

      <TextField
        label="Username"
        {...register('username')}
        error={Boolean(errors.username)}
        helperText={errors.username?.message}
        autoComplete='off'
        inputProps={{autoCapitalize: 'none',autoCorrect: 'none'}}
      />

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
