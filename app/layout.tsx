import type { Metadata } from 'next';
import { Poppins, Roboto } from 'next/font/google';
import { Toaster } from 'sonner';
import './globals.css';
import { cn } from '@/lib/utils';
import ReactQueryProvider from '@/providers/react-query.provider';
import { AuthRehydrate } from '@/components/auth-rehydrate';

const poppins = Poppins({
  weight: ['200', '300', '400', '500', '600', '700', '800'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-poppins',
});

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['100', '300', '400', '500', '700', '900'],
  display: 'swap',
  variable: '--font-roboto',
});

export const metadata: Metadata = {
  title: 'SyncScript — Collaborative Research Vault',
  description: 'Organize research, manage sources, and collaborate with your team',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light">
      <body className={cn('antialiased overflow-x-clip min-h-screen', poppins.className, roboto.variable)}>
        <ReactQueryProvider>
          <AuthRehydrate />
          <Toaster position="top-right" richColors />
          {children}
        </ReactQueryProvider>
      </body>
    </html>
  );
}
