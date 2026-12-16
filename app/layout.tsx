import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, Spline_Sans_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const splineMono = Spline_Sans_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-spline-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Vértice CRM — Bandeja, Comprobantes IA y Líneas WhatsApp',
  description:
    'CRM operativo para gestión de conversaciones por WhatsApp, auditoría de comprobantes con IA, rendimiento y líneas.',
  openGraph: {
    title: 'Vértice CRM',
    description:
      'CRM operativo para gestión de conversaciones por WhatsApp, auditoría de comprobantes con IA, rendimiento y líneas.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vértice CRM',
    description:
      'CRM operativo para gestión de conversaciones por WhatsApp, auditoría de comprobantes con IA, rendimiento y líneas.',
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
      className={`dark ${plusJakarta.variable} ${dmSans.variable} ${splineMono.variable}`}
    >
      <body
        className="bg-canvas text-text-1 font-body antialiased selection:bg-accent selection:text-on-accent"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
