import type { Metadata } from 'next';
import { Inter, Fraunces } from 'next/font/google';
import { Toaster } from 'sonner';
import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

const fraunces = Fraunces({
  variable: '--font-fraunces',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Art District',
    template: '%s | Art District',
  },
  description: 'Art District landing page.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${fraunces.variable} h-full antialiased`}
    >
      {/* suppressHydrationWarning: browser extensions (e.g. shortcut
          recorders injecting cz-shortcut-listen) mutate <body> before React. */}
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-surface-50 text-surface-900"
      >
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
