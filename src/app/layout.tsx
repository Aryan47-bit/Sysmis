import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import '@xyflow/react/dist/style.css';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Sysmis — Interactive System Design Practice',
  description:
    'Master system design interviews with interactive architecture diagrams, animated bottleneck walkthroughs, and instant deterministic verification.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} dark`}>
      <body className="min-h-screen bg-[#0B0D12] font-sans text-slate-100 antialiased selection:bg-indigo-500/30 selection:text-indigo-200">
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
