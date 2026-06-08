/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/app/**/*.{js,jsx}',
    './src/components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Paleta: blanco + azul marino + acento turquesa
        marino: {
          DEFAULT: '#0A2540',
          claro: '#163A5F',
          suave: '#E8EEF4',
        },
        turquesa: {
          DEFAULT: '#0FB5BA',
          claro: '#1FD6DB',
          suave: '#E0F7F8',
        },
      },
      fontFamily: {
        sans: [
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
};
