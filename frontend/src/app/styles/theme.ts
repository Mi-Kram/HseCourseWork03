import { createTheme } from '@mui/material/styles';

export const darkTheme = createTheme({
  palette: {
    mode: 'dark',

    background: {
      default: '#0b1020',
      paper: '#0f1833'
    },

    primary: {
      main: '#7c5cff',
      light: '#9a83ff',
      dark: '#5b3fe6',
      // c белым контраст чуть-чуть не дотягивает до 4.5, но для bold/кнопок обычно ок
      contrastText: '#ffffff'
    },

    secondary: {
      main: '#337d15',
      light: '#42b116',
      dark: '#1d5208',
      contrastText: '#ffffff'
    },

    text: {
      primary: 'rgba(255,255,255,0.92)',
      secondary: 'rgba(255,255,255,0.70)',
      disabled: 'rgba(255,255,255,0.42)'
    },

    // границы/разделители
    divider: 'rgba(255,255,255,0.10)',

    // очень полезно: MUI берёт отсюда hover/disabled/цвет иконок (action.active)
    action: {
      active: 'rgba(255,255,255,0.76)',

      hover: 'rgba(255,255,255,0.06)',
      hoverOpacity: 0.06,

      selected: 'rgba(124,92,255,0.18)',
      selectedOpacity: 0.18,

      disabled: 'rgba(255,255,255,0.32)',
      disabledBackground: 'rgba(255,255,255,0.08)',

      focus: 'rgba(124,92,255,0.28)',
      focusOpacity: 0.28
    },

    // нейтральная шкала (удобна для внутренних поверхностей/бордеров/мутных текстов)
    // оставляю в "обычном" порядке: 50 светлее, 900 темнее
    grey: {
      50: '#f2f4ff',
      100: '#dfe4ff',
      200: '#c3cbe8',
      300: '#a6aecb',
      400: '#7d89b0',
      500: '#5c6a95',
      600: '#3f4a72',
      700: '#2a3357',
      800: '#141a2e',
      900: '#0b1020'
    },

    // семантические цвета (под алерты/статусы/бейджи)
    success: { main: '#1fd18b' },
    error: { main: '#ff4d6d' },
    warning: { main: '#f6b84c' },
    info: { main: '#16c7ff' }
  },

  shape: {
    borderRadius: 14
  },

  typography: {
    fontFamily: [
      'Inter',
      'system-ui',
      '-apple-system',
      'Segoe UI',
      'Roboto',
      'Arial',
      'sans-serif'
    ].join(','),
    h4: {
      fontWeight: 700,
      letterSpacing: '-0.02em'
    },
    h5: {
      fontWeight: 700,
      letterSpacing: '-0.02em'
    },
    button: {
      fontWeight: 650
    }
  },

  // Тени для dark UI: меньше “серой грязи”, больше аккуратной глубины
  // (25 значений: 0..24)
  shadows: [
    'none', // 0
    '0 1px 0 rgba(255,255,255,0.04), 0 10px 30px rgba(0,0,0,0.35)', // 1
    '0 1px 0 rgba(255,255,255,0.04), 0 12px 36px rgba(0,0,0,0.40)', // 2
    '0 1px 0 rgba(255,255,255,0.04), 0 14px 42px rgba(0,0,0,0.44)', // 3
    '0 1px 0 rgba(255,255,255,0.04), 0 18px 54px rgba(0,0,0,0.48)', // 4
    '0 1px 0 rgba(255,255,255,0.04), 0 22px 66px rgba(0,0,0,0.52)', // 5
    '0 1px 0 rgba(255,255,255,0.04), 0 26px 78px rgba(0,0,0,0.56)', // 6
    '0 1px 0 rgba(255,255,255,0.04), 0 30px 90px rgba(0,0,0,0.58)', // 7
    '0 1px 0 rgba(255,255,255,0.04), 0 34px 102px rgba(0,0,0,0.60)', // 8
    '0 1px 0 rgba(255,255,255,0.04), 0 38px 114px rgba(0,0,0,0.62)', // 9
    '0 1px 0 rgba(255,255,255,0.04), 0 42px 126px rgba(0,0,0,0.64)', // 10
    '0 1px 0 rgba(255,255,255,0.04), 0 46px 138px rgba(0,0,0,0.66)', // 11
    '0 1px 0 rgba(255,255,255,0.04), 0 50px 150px rgba(0,0,0,0.68)', // 12
    '0 1px 0 rgba(255,255,255,0.04), 0 54px 162px rgba(0,0,0,0.70)', // 13
    '0 1px 0 rgba(255,255,255,0.04), 0 58px 174px rgba(0,0,0,0.72)', // 14
    '0 1px 0 rgba(255,255,255,0.04), 0 62px 186px rgba(0,0,0,0.74)', // 15
    '0 1px 0 rgba(255,255,255,0.04), 0 66px 198px rgba(0,0,0,0.76)', // 16
    '0 1px 0 rgba(255,255,255,0.04), 0 70px 210px rgba(0,0,0,0.78)', // 17
    '0 1px 0 rgba(255,255,255,0.04), 0 74px 222px rgba(0,0,0,0.80)', // 18
    '0 1px 0 rgba(255,255,255,0.04), 0 78px 234px rgba(0,0,0,0.82)', // 19
    '0 1px 0 rgba(255,255,255,0.04), 0 82px 246px rgba(0,0,0,0.84)', // 20
    '0 1px 0 rgba(255,255,255,0.04), 0 86px 258px rgba(0,0,0,0.86)', // 21
    '0 1px 0 rgba(255,255,255,0.04), 0 90px 270px rgba(0,0,0,0.88)', // 22
    '0 1px 0 rgba(255,255,255,0.04), 0 94px 282px rgba(0,0,0,0.90)', // 23
    '0 1px 0 rgba(255,255,255,0.04), 0 98px 294px rgba(0,0,0,0.92)'  // 24
  ],

  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#0b1020',
          color: 'rgba(255,255,255,0.92)'
        },
        '*::selection': {
          background: 'rgba(124,92,255,0.35)'
        }
      }
    },

    MuiPaper: {
      defaultProps: {
        elevation: 0
      },
      styleOverrides: {
        root: ({ theme }) => ({
          border: '1px solid rgba(255,255,255,0.08)',
          backgroundImage:
            'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.0))',
          boxShadow: theme.shadows[1]
        })
      }
    },

    // для “всплывающих” поверхностей тень сильнее + граница чуть явнее
    MuiPopover: {
      styleOverrides: {
        paper: ({ theme }) => ({
          boxShadow: theme.shadows[8],
          border: '1px solid rgba(255,255,255,0.10)'
        })
      }
    },
    MuiMenu: {
      styleOverrides: {
        paper: ({ theme }) => ({
          boxShadow: theme.shadows[8],
          border: '1px solid rgba(255,255,255,0.10)'
        })
      }
    },
    MuiDialog: {
      styleOverrides: {
        paper: ({ theme }) => ({
          boxShadow: theme.shadows[9],
          border: '1px solid rgba(255,255,255,0.10)'
        })
      }
    },

    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 650
        },
        containedPrimary: {
          boxShadow: '0 14px 40px rgba(124,92,255,0.28)',
          '&:hover': {
            boxShadow: '0 18px 52px rgba(124,92,255,0.34)'
          }
        },
        containedSecondary: {
          // вторичную лучше делать “кислотной”, но с тёмным текстом
          boxShadow: '0 14px 40px rgba(22,199,255,0.18)',
          '&:hover': {
            boxShadow: '0 18px 52px rgba(22,199,255,0.24)'
          }
        },
        outlined: ({ theme }) => ({
          borderColor: 'rgba(255,255,255,0.18)',
          '&:hover': {
            borderColor: 'rgba(255,255,255,0.28)',
            backgroundColor: theme.palette.action.hover
          }
        })
      }
    },

    // цвет иконок “из коробки” через palette.action.active
    MuiIconButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          color: theme.palette.action.active,
          '&:hover': {
            backgroundColor: theme.palette.action.hover
          }
        })
      }
    },

    // инпуты: читаемые бордеры + нормальный focus ring
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 12,
          backgroundColor: 'rgba(255,255,255,0.02)',
          transition: 'box-shadow 120ms ease, border-color 120ms ease',

          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(255,255,255,0.14)'
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(255,255,255,0.24)'
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.primary.main
          },
          '&.Mui-focused': {
            boxShadow: '0 0 0 3px rgba(124,92,255,0.26)'
          }
        })
      }
    },

    MuiInputLabel: {
      styleOverrides: {
        root: ({ theme }) => ({
          color: theme.palette.text.secondary,
          '&.Mui-focused': {
            color: theme.palette.primary.main
          }
        })
      }
    },

    MuiDivider: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderColor: theme.palette.divider
        })
      }
    },

    // тултип: в dark логичнее держать его “paper”-подобным, а не чёрным
    MuiTooltip: {
      styleOverrides: {
        tooltip: ({ theme }) => ({
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
          border: '1px solid rgba(255,255,255,0.10)',
          boxShadow: theme.shadows[8]
        }),
        arrow: ({ theme }) => ({
          color: theme.palette.background.paper
        })
      }
    },
  }
});

export const lightTheme = createTheme({
  palette: {
    mode: 'light',

    // Фоны (слегка "холодные", чтобы перекликались с твоей темной #0b1020)
    background: {
      default: '#f6f7ff',
      paper: '#ffffff'
    },

    // Брендовые акценты (primary чуть темнее, чем в dark, чтобы белый текст проходил по контрасту)
    primary: {
      main: '#6a4cff',
      light: '#8b73ff',
      dark: '#4a2fd6',
      contrastText: '#ffffff'
    },
    secondary: {
      // secondary.main сделан темнее, чтобы на нем нормально читался белый текст
      main: '#337d15',
      light: '#42b116',
      dark: '#1d5208',
      contrastText: '#ffffff'
    },

    // Текст
    text: {
      primary: '#0b1020',
      secondary: 'rgba(11,16,32,0.72)',
      disabled: 'rgba(11,16,32,0.42)'
    },

    // Разделители/границы “по умолчанию”
    divider: 'rgba(11,16,32,0.12)',

    // Важный блок: именно отсюда MUI часто берет цвета иконок/hover/disabled
    action: {
      active: 'rgba(11,16,32,0.72)',          // цвет иконок по умолчанию (MuiSvgIcon color="action", IconButton default и т.п.)
      hover: 'rgba(11,16,32,0.04)',
      hoverOpacity: 0.04,

      selected: 'rgba(106,76,255,0.10)',
      selectedOpacity: 0.10,

      disabled: 'rgba(11,16,32,0.30)',
      disabledBackground: 'rgba(11,16,32,0.06)',

      focus: 'rgba(106,76,255,0.18)',
      focusOpacity: 0.18
    },

    // Нейтральная шкала (удобно для границ, фонов, “muted” элементов)
    grey: {
      50:  '#fafbff',
      100: '#f3f5ff',
      200: '#e7eaf7',
      300: '#d6dbea',
      400: '#b8bfda',
      500: '#8f98b8',
      600: '#6f789b',
      700: '#4f5776',
      800: '#2f3652',
      900: '#141a2e'
    },

    // Семантические цвета (очень пригодятся под алерты/статусы)
    success: { main: '#1aa36f' },
    error:   { main: '#e5484d' },
    warning: { main: '#f59e0b' },
    info:    { main: '#3b82f6' }
  },

  shape: {
    borderRadius: 14
  },

  typography: {
    fontFamily: [
      'Inter',
      'system-ui',
      '-apple-system',
      'Segoe UI',
      'Roboto',
      'Arial',
      'sans-serif'
    ].join(','),
    h4: {
      fontWeight: 700,
      letterSpacing: '-0.02em'
    },
    h5: {
      fontWeight: 700,
      letterSpacing: '-0.02em'
    },
    button: {
      fontWeight: 650
    }
  },

  // Тени: более “современные” и мягкие, чем дефолтные MUI
  // (в MUI shadows[0..24], поэтому массив из 25 значений)
  shadows: [
    'none', // 0
    '0 1px 2px rgba(11,16,32,0.06)',  // 1
    '0 2px 6px rgba(11,16,32,0.08)',  // 2
    '0 4px 12px rgba(11,16,32,0.10)', // 3
    '0 8px 24px rgba(11,16,32,0.12)', // 4
    '0 12px 32px rgba(11,16,32,0.14)',// 5
    '0 16px 40px rgba(11,16,32,0.16)',// 6
    '0 20px 52px rgba(11,16,32,0.18)',// 7
    '0 24px 64px rgba(11,16,32,0.20)',// 8
    '0 28px 72px rgba(11,16,32,0.22)',// 9
    '0 32px 80px rgba(11,16,32,0.24)',// 10
    '0 36px 88px rgba(11,16,32,0.26)',// 11
    '0 40px 96px rgba(11,16,32,0.28)',// 12
    '0 44px 104px rgba(11,16,32,0.30)',// 13
    '0 48px 112px rgba(11,16,32,0.32)',// 14
    '0 52px 120px rgba(11,16,32,0.34)',// 15
    '0 56px 128px rgba(11,16,32,0.36)',// 16
    '0 60px 136px rgba(11,16,32,0.38)',// 17
    '0 64px 144px rgba(11,16,32,0.40)',// 18
    '0 68px 152px rgba(11,16,32,0.42)',// 19
    '0 72px 160px rgba(11,16,32,0.44)',// 20
    '0 76px 168px rgba(11,16,32,0.46)',// 21
    '0 80px 176px rgba(11,16,32,0.48)',// 22
    '0 84px 184px rgba(11,16,32,0.50)',// 23
    '0 88px 192px rgba(11,16,32,0.52)' // 24
  ],

  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#f6f7ff',
          color: '#0b1020'
        },
        '*::selection': {
          background: 'rgba(106,76,255,0.22)'
        }
      }
    },

    MuiPaper: {
      defaultProps: {
        elevation: 0
      },
      styleOverrides: {
        root: ({ theme }) => ({
          border: '1px solid rgba(11,16,32,0.08)',
          backgroundImage:
            'linear-gradient(180deg, rgba(106,76,255,0.05), rgba(255,255,255,0.0))',
          boxShadow: theme.shadows[1]
        })
      }
    },

    // Для всплывающих поверхностей делаем тень сильнее, иначе будет “плоско”
    MuiPopover: {
      styleOverrides: {
        paper: ({ theme }) => ({
          boxShadow: theme.shadows[8]
        })
      }
    },
    MuiMenu: {
      styleOverrides: {
        paper: ({ theme }) => ({
          boxShadow: theme.shadows[8]
        })
      }
    },
    MuiDialog: {
      styleOverrides: {
        paper: ({ theme }) => ({
          boxShadow: theme.shadows[9]
        })
      }
    },

    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 650
        },
        containedPrimary: {
          // Чуть “брендовая” тень под primary-кнопку
          boxShadow: '0 12px 32px rgba(106,76,255,0.22)',
          '&:hover': {
            boxShadow: '0 16px 40px rgba(106,76,255,0.28)'
          }
        },
        outlined: ({ theme }) => ({
          borderColor: 'rgba(11,16,32,0.18)',
          '&:hover': {
            borderColor: 'rgba(11,16,32,0.26)',
            backgroundColor: theme.palette.action.hover
          }
        })
      }
    },

    // Иконки (и IconButton) — через palette.action.active
    MuiIconButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          color: theme.palette.action.active,
          '&:hover': {
            backgroundColor: theme.palette.action.hover
          }
        })
      }
    },

    // Поля ввода: границы, hover, фокус-обводка (focus ring)
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 12,
          backgroundColor: 'rgba(255,255,255,0.72)',
          transition: 'box-shadow 120ms ease, border-color 120ms ease',

          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(11,16,32,0.16)'
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(11,16,32,0.26)'
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.primary.main
          },
          '&.Mui-focused': {
            boxShadow: '0 0 0 3px rgba(106,76,255,0.18)'
          }
        })
      }
    },
    MuiInputLabel: {
      styleOverrides: {
        root: ({ theme }) => ({
          color: theme.palette.text.secondary,
          '&.Mui-focused': {
            color: theme.palette.primary.main
          }
        })
      }
    },

    MuiDivider: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderColor: theme.palette.divider
        })
      }
    },

    // Тултип: читаемый и контрастный (в светлой теме лучше темный тултип)
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: '#0b1020',
          color: '#ffffff',
          border: '1px solid rgba(255,255,255,0.10)',
          boxShadow: '0 12px 32px rgba(11,16,32,0.30)'
        },
        arrow: {
          color: '#0b1020'
        }
      }
    },

    // (Опционально) AppBar “glass”
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: 'rgba(255,255,255,0.72)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(11,16,32,0.08)'
        }
      }
    },
  }
});
