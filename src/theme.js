import { createTheme } from '@mui/material/styles';

const proTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#EC4899', // Rose from gradient
      light: '#f472b6',
      dark: '#db2777',
    },
    secondary: {
      main: '#0F172A', // Slate 900
    },
    background: {
      default: '#f8fafc',
      paper: '#ffffff',
    },
    divider: '#f1f5f9',
  },
  typography: {
    fontFamily: '"Montserrat", "Inter", sans-serif',
    h1: { fontWeight: 800, letterSpacing: '-0.02em' },
    h2: { fontWeight: 700, letterSpacing: '-0.01em' },
    h3: { fontWeight: 600 },
    button: { fontWeight: 600, textTransform: 'none', letterSpacing: '0.01em' },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#f8fafc',
          fontFamily: '"Montserrat", sans-serif',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          padding: '10px 24px',
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-1px)',
            boxShadow: '0 10px 15px -3px rgba(236, 72, 153, 0.2)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
          border: '1px solid #f1f5f9',
        },
      },
    },
  },
});

export default proTheme;

