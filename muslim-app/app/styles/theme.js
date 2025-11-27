export const colors = {
  primary: '#1A5D1A', // Deep spiritual green
  primaryLight: '#4CAF50', // Lighter green for accents
  secondary: '#F1F8E9', // Very light green for backgrounds
  background: '#FFFFFF',
  surface: '#F5F5F5',
  text: '#1A1A1A',
  textSecondary: '#757575',
  accent: '#D4AF37', // Gold for verses/numbers
  white: '#FFFFFF',
  black: '#000000',
  border: '#E0E0E0',
  error: '#B00020',
};

export const spacing = {
  xs: 4,
  s: 8,
  m: 16,
  l: 24,
  xl: 32,
  xxl: 48,
};

export const typography = {
  // We will use default system fonts for now, but this setup allows easy swapping
  fontFamily: {
    regular: 'System',
    medium: 'System',
    bold: 'System',
    arabic: 'System', // Placeholder for Arabic font
  },
  fontSize: {
    xs: 12,
    s: 14,
    m: 16,
    l: 20,
    xl: 24,
    xxl: 32,
  },
};

export const shadows = {
  small: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },
  medium: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.30,
    shadowRadius: 4.65,
    elevation: 8,
  },
};
