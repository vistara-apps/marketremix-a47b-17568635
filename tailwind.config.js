module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: 'hsl(210 40% 96%)',
        accent: 'hsl(220 80% 50%)',
        primary: 'hsl(220 4% 28%)',
        surface: 'hsl(0 0% 100%)',
      },
      borderRadius: {
        lg: '16px',
        md: '10px',
        sm: '6px',
      },
      boxShadow: {
        card: '0 8px 24px hsla(220, 30%, 10%, 0.12)',
      },
      spacing: {
        lg: '20px',
        md: '12px',
        sm: '8px',
      },
      fontSize: {
        display: ['2.25rem', { fontWeight: '700' }],
        body: ['1rem', { lineHeight: '1.75' }],
      },
      container: {
        center: true,
        padding: '1.5rem',
        screens: {
          '2xl': '1792px',
        },
      },
    },
  },
  plugins: [],
};
  