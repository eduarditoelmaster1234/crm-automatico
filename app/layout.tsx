import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Vértice Casino CRM — Lounge Operativo VIP & Meta CAPI Nativo',
  description:
    'CRM omnicanal para operaciones iGaming / Casino VIP: bandeja de cajeros, auditoría IA, Meta CAPI automático, tracking de clics, líneas WhatsApp propias y gestión de días.',
  openGraph: {
    title: 'Vértice Casino CRM',
    description:
      'CRM omnicanal para operaciones iGaming / Casino VIP con auditoría IA y Meta CAPI nativo.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vértice Casino CRM',
    description:
      'CRM omnicanal para operaciones iGaming / Casino VIP con auditoría IA y Meta CAPI nativo.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es-AR"
      className={`dark ${plusJakarta.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body
        className="bg-canvas text-text-1 font-body antialiased selection:bg-gold selection:text-on-gold overflow-hidden"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
