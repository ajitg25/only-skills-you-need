import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { REPO_URL, SITE_URL } from '@/lib/skills';
import './globals.css';

const sans = Inter({ subsets: ['latin'], variable: '--sans' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--mono' });

export const metadata: Metadata = { metadataBase: new URL(SITE_URL) };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="site-header wrap">
          <Link className="brand" href="/">Only Skills You Need</Link>
          <nav aria-label="Main"><a href={REPO_URL}>GitHub</a></nav>
        </header>
        <main id="main" className="wrap">{children}</main>
        <footer className="site-footer wrap">
          <p>Made by <a href="https://www.ajitgupta.online">Ajit Gupta</a>. Skills from other authors are credited on their pages.</p>
        </footer>
      </body>
    </html>
  );
}
