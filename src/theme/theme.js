import { createTheme, alpha } from '@mui/material/styles'

const brand = {
  50: '#eef2ff',
  100: '#e0e7ff',
  200: '#c7d2fe',
  300: '#a5b4fc',
  400: '#818cf8',
  500: '#6366f1',
  600: '#4f46e5',
  700: '#4338ca',
  800: '#3730a3',
  900: '#312e81',
}

const accent = {
  400: '#c084fc',
  500: '#a855f7',
  600: '#9333ea',
}

export const getDesignTokens = (mode) => {
  const isLight = mode === 'light'

  return {
    palette: {
      mode,
      primary: {
        main: isLight ? brand[600] : brand[400],
        light: brand[400],
        dark: brand[800],
        contrastText: '#ffffff',
      },
      secondary: {
        main: isLight ? accent[600] : accent[400],
        light: accent[400],
        dark: '#7e22ce',
        contrastText: '#ffffff',
      },
      success: { main: isLight ? '#059669' : '#34d399' },
      warning: { main: isLight ? '#d97706' : '#fbbf24' },
      error: { main: isLight ? '#dc2626' : '#f87171' },
      info: { main: isLight ? '#0284c7' : '#38bdf8' },
      background: {
        default: isLight ? '#f7f8fc' : '#0b1020',
        paper: isLight ? '#ffffff' : '#141a2e',
      },
      text: {
        primary: isLight ? '#0f172a' : '#e8ecf7',
        secondary: isLight ? '#64748b' : '#98a2b8',
      },
      divider: isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.09)',
    },

    shape: { borderRadius: 14 },

    typography: {
      fontFamily: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      h1: { fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1.08 },
      h2: { fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.14 },
      h3: { fontWeight: 700, letterSpacing: '-0.025em' },
      h4: { fontWeight: 700, letterSpacing: '-0.02em' },
      h5: { fontWeight: 700, letterSpacing: '-0.015em' },
      h6: { fontWeight: 700, letterSpacing: '-0.01em' },
      subtitle1: { fontWeight: 600 },
      subtitle2: { fontWeight: 600 },
      button: { fontWeight: 600, textTransform: 'none', letterSpacing: 0 },
      body1: { lineHeight: 1.65 },
      body2: { lineHeight: 1.6 },
    },

    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            transition: 'background-color .35s ease, color .35s ease',
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: 12,
            paddingInline: 20,
            paddingBlock: 9,
            transition: 'transform .18s ease, box-shadow .18s ease, background-color .18s ease',
            '&:active': { transform: 'scale(.97)' },
          },
          containedPrimary: ({ theme }) => ({
            background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            boxShadow: `0 8px 22px ${alpha(theme.palette.primary.main, 0.32)}`,
            '&:hover': {
              boxShadow: `0 12px 28px ${alpha(theme.palette.primary.main, 0.42)}`,
              transform: 'translateY(-1px)',
            },
          }),
          sizeLarge: { paddingBlock: 12, fontSize: '1rem' },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: 'none' },
          rounded: { borderRadius: 16 },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: ({ theme }) => ({
            borderRadius: 18,
            border: `1px solid ${theme.palette.divider}`,
            boxShadow:
              theme.palette.mode === 'light'
                ? '0 1px 2px rgba(15,23,42,.04), 0 8px 24px rgba(15,23,42,.05)'
                : '0 1px 2px rgba(0,0,0,.4), 0 8px 24px rgba(0,0,0,.35)',
          }),
        },
      },
      MuiTextField: {
        defaultProps: { size: 'small' },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: { borderRadius: 12 },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { borderRadius: 8, fontWeight: 600 },
        },
      },
      MuiAppBar: {
        defaultProps: { elevation: 0, color: 'inherit' },
      },
      MuiTooltip: {
        defaultProps: { arrow: true },
      },
      MuiTableCell: {
        styleOverrides: {
          head: { fontWeight: 700, whiteSpace: 'nowrap' },
        },
      },
      MuiLinearProgress: {
        styleOverrides: { root: { borderRadius: 999, height: 6 } },
      },
    },
  }
}

export const buildTheme = (mode) => createTheme(getDesignTokens(mode))
