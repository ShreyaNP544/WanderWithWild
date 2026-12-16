import type { Metadata } from 'next';
import { Be_Vietnam_Pro, Bodoni_Moda } from 'next/font/google';
import './globals.css';

const body = Be_Vietnam_Pro({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-body' });
const serif = Bodoni_Moda({ subsets: ['latin'], variable: '--font-serif' });

export const metadata: Metadata = {
  title: { default: 'Wander With Wild', template: '%s · Wander With Wild' },
  description: 'Find treks, expeditions and camps, book your place, and share the story when you are back.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="wild" className={`${body.variable} ${serif.variable}`}>
      <body className="min-h-dvh overflow-x-clip bg-base-100 font-sans text-base-content antialiased">{children}</body>
    </html>
  );
}
