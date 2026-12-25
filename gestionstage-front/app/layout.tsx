import type { Metadata } from 'next';
import './globals.css';
import './interface.css';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import BackgroundEffects from '@/components/ui/BackgroundEffects';
import ThemeProvider from '@/components/providers/ThemeProvider';
import PWAInstallPrompt from '@/components/ui/PWAInstallPrompt';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'NexusIntern · Offres de stage au Maroc',
  description: 'Trouvez un stage au Maroc par ville, durée ou spécialité. Consultez les offres et échangez avec les entreprises qui recrutent.',
  manifest: '/manifest.json',
  icons: {
    icon: { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
    apple: '/icon-192.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'NexusIntern',
  },
};

export const viewport = {
  themeColor: '#5644d0',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <link rel="preload" as="font" type="font/woff2" href="/fonts/inter.woff2" crossOrigin="anonymous" />
        <link rel="preload" as="font" type="font/woff2" href="/fonts/plusjakartasans.woff2" crossOrigin="anonymous" />
      </head>
      <body className="bg-background text-on-background min-h-screen flex flex-col font-sans antialiased selection:bg-primary-container selection:text-on-primary-container relative">
        <a className="skip-link sr-only focus:not-sr-only" href="#contenu">Aller au contenu</a>
        <ThemeProvider>
          <BackgroundEffects />
          <Navbar />
          <Toaster 
            position="top-right"
            toastOptions={{
              className: 'font-sans text-sm rounded-xl border border-outline-variant/30 shadow-lg',
              style: {
                background: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(10px)',
                color: '#1a1a1a',
              },
              success: {
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
          <PWAInstallPrompt />
          <div id="contenu" className="flex min-w-0 flex-1 flex-col" tabIndex={-1}>{children}</div>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
