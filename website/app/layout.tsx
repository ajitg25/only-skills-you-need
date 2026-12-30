import { Analytics } from '@vercel/analytics/next';
import type { Metadata, Viewport } from 'next';
import { Archivo, JetBrains_Mono } from 'next/font/google';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { VisitCount } from '@/components/VisitCount';
import { REPO_URL, SITE_URL } from '@/lib/skills';
import './globals.css';

const sans = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--sans' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--mono' });

export const metadata: Metadata = { metadataBase: new URL(SITE_URL) };

export const viewport: Viewport = { themeColor: '#0a0d0c' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="site-header wrap">
          <Link className="brand" href="/">Only Skills You Need</Link>
          <nav aria-label="Main"><Link href="/#skills">All skills</Link><Link href="/agents">For agents</Link><a href={REPO_URL}>GitHub</a></nav>
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer wrap">
          <p>Made by <a href="https://www.ajitgupta.online">Ajit Gupta</a>. Skills from other authors are credited on their pages. <Link href="/about">About</Link>, <Link href="/privacy">Privacy</Link></p>
          <VisitCount />
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
