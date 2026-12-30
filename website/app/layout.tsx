import { Analytics } from '@vercel/analytics/next';
import type { Metadata, Viewport } from 'next';
import { Archivo, JetBrains_Mono } from 'next/font/google';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Footer } from '@/components/Footer';
import { XLogo } from '@/components/XLogo';
import { REPO_URL, SITE_URL, X_HANDLE, X_URL } from '@/lib/skills';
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
          <nav aria-label="Main"><Link href="/#skills">All skills</Link><Link href="/agents">For agents</Link><a href={REPO_URL}>GitHub</a><a className="nav-x" href={X_URL} aria-label={`${X_HANDLE} on X`}><XLogo /></a></nav>
        </header>
        <main id="main">{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
