import './globals.css';

export const metadata = {
  title: 'Su Propiedad — Portal del Propietario',
  description:
    'Vea en tiempo real lo que pasa en su departamento en Cancún: reservaciones, ingresos, limpiezas e incidencias.',
  manifest: '/manifest.webmanifest',
  applicationName: 'Su Propiedad',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Su Propiedad',
  },
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#0A2540',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es-MX">
      <body>{children}</body>
    </html>
  );
}
