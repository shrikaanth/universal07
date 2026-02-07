import { createTheme } from '@mui/material/styles';

/**
 * Universal Cables - Incentive System Theme
 * Based on UI Design Documentation
 * Color Palette: Modern Indigo/Slate with Clean Professional Aesthetic
 */

const theme = createTheme({
    palette: {
        // PRIMARY COLORS (Indigo)
        primary: {
            main: '#6366f1',        // Primary brand color
            dark: '#4f46e5',        // Hover state
            light: '#e0e7ff',       // Light backgrounds
            contrastText: '#ffffff',
        },

        // SECONDARY COLORS
        secondary: {
            main: '#8b5cf6',        // Used in gradients
            contrastText: '#ffffff',
        },

        // BACKGROUND COLORS
        background: {
            default: '#f8fafc',     // Page background (Slate-50)
            paper: '#ffffff',       // Cards and elevated surfaces
        },

        // TEXT COLORS
        text: {
            primary: '#0f172a',     // Slate-900, main headings
            secondary: '#64748b',   // Slate-500, labels and secondary info
            disabled: '#94a3b8',    // Slate-400
        },

        // DIVIDER COLOR
        divider: '#e2e8f0',       // Slate-200

        // STATUS/SEMANTIC COLORS
        success: {
            main: '#059669',        // Success green
            light: '#ecfdf5',       // Light green background
            dark: '#047857',
            contrastText: '#ffffff',
        },

        warning: {
            main: '#f59e0b',        // Warning orange
            light: '#fffbeb',       // Light amber background
            dark: '#d97706',
            contrastText: '#000000',
        },

        error: {
            main: '#dc2626',        // Error red
            light: '#fef2f2',       // Light red background
            dark: '#b91c1c',
            contrastText: '#ffffff',
        },

        info: {
            main: '#4f46e5',        // Info blue (indigo)
            light: '#eef2ff',       // Light blue background
            dark: '#4338ca',
            contrastText: '#ffffff',
        },
    },

    // TYPOGRAPHY
    typography: {
        fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',

        h4: {
            fontWeight: 700,
            letterSpacing: '-0.5px',
        },

        h6: {
            fontWeight: 700,
        },

        subtitle1: {
            fontWeight: 600,
        },

        subtitle2: {
            fontWeight: 600,
        },

        body1: {
            fontSize: '1rem',
        },

        body2: {
            fontSize: '0.875rem',
            fontWeight: 500,
        },

        caption: {
            fontSize: '0.75rem',
            letterSpacing: '1.5px',
            fontWeight: 600,
        },

        button: {
            textTransform: 'none',
            fontWeight: 600,
        },
    },

    // SPACING (Material-UI uses 8px base unit)
    spacing: 8,

    // SHAPE & BORDERS
    shape: {
        borderRadius: 8,
    },

    // SHADOWS
    shadows: [
        'none',
        '0 1px 2px 0 rgb(0 0 0 / 0.05)',                                           // sm
        '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',          // DEFAULT
        '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',       // md
        '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',     // lg
        '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',    // xl
        '0 25px 50px -12px rgb(0 0 0 / 0.25)',                                     // 2xl
        '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
        '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
        '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
        '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
        '0 25px 50px -12px rgb(0 0 0 / 0.25)',
        '0 25px 50px -12px rgb(0 0 0 / 0.25)',
        '0 25px 50px -12px rgb(0 0 0 / 0.25)',
        '0 25px 50px -12px rgb(0 0 0 / 0.25)',
        '0 25px 50px -12px rgb(0 0 0 / 0.25)',
        '0 25px 50px -12px rgb(0 0 0 / 0.25)',
        '0 25px 50px -12px rgb(0 0 0 / 0.25)',
    ],

    // COMPONENT OVERRIDES
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    scrollbarWidth: 'thin',
                    scrollbarColor: '#cbd5e1 transparent',
                    '&::-webkit-scrollbar': {
                        width: '8px',
                        height: '8px',
                    },
                    '&::-webkit-scrollbar-track': {
                        background: 'transparent',
                    },
                    '&::-webkit-scrollbar-thumb': {
                        background: '#cbd5e1',
                        borderRadius: '4px',
                    },
                    '&::-webkit-scrollbar-thumb:hover': {
                        background: '#94a3b8',
                    },
                },
            },
        },

        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: '8px',
                    textTransform: 'none',
                    fontWeight: 600,
                    padding: '8px 16px',
                    transition: 'all 200ms',
                },
                outlined: {
                    borderWidth: '1px',
                },
            },
            defaultProps: {
                disableElevation: true,
            },
        },

        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: '24px',
                    border: '1px solid #e2e8f0',
                },
            },
            defaultProps: {
                elevation: 0,
            },
        },

        MuiChip: {
            styleOverrides: {
                root: {
                    fontWeight: 600,
                    borderRadius: '16px',
                },
                outlined: {
                    borderWidth: '1px',
                },
            },
        },

        MuiTableHead: {
            styleOverrides: {
                root: {
                    backgroundColor: '#f8fafc',
                    '& .MuiTableCell-head': {
                        fontWeight: 600,
                        color: '#64748b',
                        textTransform: 'uppercase',
                        fontSize: '0.75rem',
                    },
                },
            },
        },

        MuiTableRow: {
            styleOverrides: {
                root: {
                    '&:hover': {
                        backgroundColor: 'rgba(99, 102, 241, 0.04)',
                    },
                },
            },
        },

        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        backgroundColor: '#ffffff',
                        '& fieldset': {
                            borderColor: '#e2e8f0',
                        },
                        '&:hover fieldset': {
                            borderColor: '#cbd5e1',
                        },
                        '&.Mui-focused fieldset': {
                            borderColor: '#6366f1',
                            borderWidth: '2px',
                        },
                    },
                },
            },
        },

        MuiDrawer: {
            styleOverrides: {
                paper: {
                    borderRight: '1px solid #e2e8f0',
                    backgroundColor: '#ffffff',
                },
            },
        },

        // Fix: Make InputLabel always visible above the field
        MuiInputLabel: {
            styleOverrides: {
                root: {
                    '&.MuiInputLabel-shrink': {
                        transform: 'translate(14px, -9px) scale(0.75)',
                    },
                },
                outlined: {
                    '&.MuiInputLabel-shrink': {
                        transform: 'translate(14px, -9px) scale(0.75)',
                    },
                },
            },
            defaultProps: {
                shrink: true, // Always show label above field
            },
        },

        // Fix: Ensure Select has proper notched outline
        MuiSelect: {
            styleOverrides: {
                root: {
                    borderRadius: '8px',
                    backgroundColor: '#ffffff',
                    '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#e2e8f0',
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#cbd5e1',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#6366f1',
                        borderWidth: '2px',
                    },
                },
            },
            defaultProps: {
                notched: true, // Ensure outline is notched for label
            },
        },

        // Fix: OutlinedInput should have notched outline
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    borderRadius: '8px',
                    backgroundColor: '#ffffff',
                    '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#e2e8f0',
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#cbd5e1',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#6366f1',
                        borderWidth: '2px',
                    },
                },
                notchedOutline: {
                    borderColor: '#e2e8f0',
                },
            },
            defaultProps: {
                notched: true,
            },
        },

        // Fix: FormControl should be outlined by default
        MuiFormControl: {
            defaultProps: {
                variant: 'outlined',
            },
        },
    },
});

// Custom alpha values for backgrounds (not directly supported in theme)
export const customColors = {
    primaryAlpha: {
        4: 'rgba(99, 102, 241, 0.04)',
        5: 'rgba(99, 102, 241, 0.05)',
        8: 'rgba(99, 102, 241, 0.08)',
        12: 'rgba(99, 102, 241, 0.12)',
    },
    textPrimaryAlpha: {
        4: 'rgba(15, 23, 42, 0.04)',
    },
    slate: {
        50: '#f8fafc',
        100: '#f1f5f9',
        200: '#e2e8f0',
        300: '#cbd5e1',
        400: '#94a3b8',
        500: '#64748b',
        600: '#475569',
        700: '#334155',
        800: '#1e293b',
        900: '#0f172a',
    },
};

export default theme;
