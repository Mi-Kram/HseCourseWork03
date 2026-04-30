import * as React from 'react';
import TextField, { TextFieldProps } from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

type PasswordFieldProps = Omit<TextFieldProps, 'type'> & {
  defaultVisible?: boolean;
};

export const PasswordField = React.forwardRef<HTMLInputElement, PasswordFieldProps>(
  function PasswordField(
    { defaultVisible = false, InputProps, autoComplete = 'off', sx, ...props },
    ref
  ) {
    const [visible, setVisible] = React.useState(defaultVisible);

    const baseSx = {
      '& .PasswordField__toggle': {
        opacity: 0,
        pointerEvents: 'none',
        transition: 'opacity 120ms ease-in-out',
      },
      '&:hover .PasswordField__toggle, &:focus-within .PasswordField__toggle': {
        opacity: 0.75,
        pointerEvents: 'auto',
      },
    } as const;

    const mergedSx = [
      baseSx,
      ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
    ];

    return (
      <TextField
        {...props}
        inputRef={ref}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        sx={mergedSx}
        InputProps={{
          autoCapitalize: 'none',
          autoCorrect: 'none',
          ...InputProps,
          endAdornment: (
            <>
              {InputProps?.endAdornment}
              <InputAdornment position="end">
                <IconButton
                  className="PasswordField__toggle"
                  aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}
                  onClick={() => setVisible(v => !v)}
                  onMouseDown={(e) => e.preventDefault()}
                  edge="end"
                  tabIndex={-1}
                  sx={{ marginRight: 0 }}
                >
                  {visible ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            </>
          ),
        }}
      />
    );
  }
);