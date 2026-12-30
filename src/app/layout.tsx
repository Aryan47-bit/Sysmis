import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import '@xyflow/react/dist/style.css';
import './globals.css';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { AuthProvider } from '@/components/providers/AuthProvider';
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

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Sysmis — Interactive System Design Practice',
    template: '%s | Sysmis',
  },
  description:
    'Master system design interviews with interactive architecture diagrams, animated bottleneck walkthroughs, and instant deterministic verification.',
  openGraph: {
    type: 'website',
    siteName: 'Sysmis',
    title: 'Sysmis — Interactive System Design Practice',
    description:
      'Learn system design visually with 6 starter puzzles, 60 interview problems, and instant deterministic architecture feedback.',
    url: siteUrl,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sysmis — Interactive System Design Practice',
    description:
      'Learn system design visually with 6 starter puzzles, 60 interview problems, and instant deterministic architecture feedback.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} dark`}>
      <body className="min-h-screen bg-[#0B0D12] font-sans text-slate-100 antialiased selection:bg-indigo-500/30 selection:text-indigo-200">
        <AuthProvider>
          <Navbar />
          <main>{children}</main>
        </AuthProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
