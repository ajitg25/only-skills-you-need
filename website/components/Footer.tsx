import Link from 'next/link';
import { HUES } from '@/lib/colors';
import { X_HANDLE, X_URL, loadSkills } from '@/lib/skills';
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
          <Link href="/#skills">All skills</Link>
          <Link href="/agents">For agents</Link>
          <Link href="/about">About</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
      </div>
      <div className="foot-end wrap">
        <p>Skills from other authors are credited on their pages.</p>
        <VisitCount />
      </div>
    </footer>
  );
}
