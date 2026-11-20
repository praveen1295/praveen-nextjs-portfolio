import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';
import Navbar from '@/components/Navbar';
import VisitorTracker from '@/components/VisitorTracker';

export const metadata: Metadata = {
  title: 'Praveen Bankhede — Full-Stack (MERN) & Frontend Engineer',
  description:
    'Portfolio of Praveen Bankhede, Full-Stack MERN & Frontend Software Engineer specializing in React.js, Next.js, TypeScript, Node.js, and MongoDB.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors antialiased">
        <Navbar />
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14">
          {children}
        </main>
        <footer className="border-t border-slate-200 dark:border-slate-800 py-8 text-center text-xs text-slate-500">
          © 2026 Praveen Bankhede · Built with Next.js (App Router), TypeScript &amp; Tailwind CSS
        </footer>
        <VisitorTracker />
        <Analytics />
      </body>
    </html>
  );
}
