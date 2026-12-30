import Link from 'next/link';
import { HUES } from '@/lib/colors';
import { REPO_URL, X_HANDLE, X_URL, loadSkills } from '@/lib/skills';
import { Sigil } from './Sigil';
import { VisitCount } from './VisitCount';
import { XLogo } from './XLogo';

export function Footer() {
  return (
    <footer className="site-footer">
      <nav className="lineup wrap" aria-label="Every skill">
        {loadSkills().map(({ name, category }) => (
          <Link key={name} href={`/${name}`} prefetch={false} title={name} aria-label={name} style={{ '--hue': HUES[category] ?? HUES.Other } as React.CSSProperties}>
            <Sigil name={name} />
          </Link>
        ))}
      </nav>
      <div className="foot-main wrap">
        <div className="foot-x">
          <h2>Tried a skill? Tell me on X.</h2>
          <a className="x-button" href={X_URL}><XLogo />{X_HANDLE}</a>
        </div>
        <nav aria-label="Site">
          <h3>Site</h3>
          <Link href="/#skills">All skills</Link>
          <Link href="/agents">For agents</Link>
          <Link href="/about">About</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
        <nav aria-label="Ajit Gupta">
          <h3>Ajit Gupta</h3>
          <a href="https://www.ajitgupta.online">Portfolio</a>
          <a href={X_URL}>X</a>
          <a href="https://linkedin.com/in/ajit-gupta25">LinkedIn</a>
          <a href={REPO_URL}>GitHub</a>
        </nav>
      </div>
      <div className="foot-end wrap">
        <p>Skills from other authors are credited on their pages.</p>
        <VisitCount />
      </div>
    </footer>
  );
}
