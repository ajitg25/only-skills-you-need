'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type PointerEvent, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { HUES } from '@/lib/colors';
import { EXAMPLES, searchSkills } from '@/lib/search';
import { CopyCommand } from './CopyCommand';
import { Core } from './Core';
import { ShareSkill } from './ShareSkill';
import { Sigil } from './Sigil';

export type SkillRow = {
  name: string; summary: string; description: string; category: string; personal: boolean; command: string; url: string;
};
type Props = { skills: SkillRow[]; categories: string[]; intro: ReactNode; children: ReactNode };
const NONE: string[] = [];

export function SkillBrowser({ skills, categories, intro, children }: Props) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [ghost, setGhost] = useState('');
  const [focus, setFocus] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQuery(params.get('q') ?? '');
    const wanted = params.get('category') ?? '';
    setCategory(categories.includes(wanted) ? wanted : '');
  }, [categories]);

  // While the box is empty, type example requests into it and let the core answer them.
  useEffect(() => {
    if (query) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setGhost(EXAMPLES[0].text); return; }
    let example = 0, length = 0, timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const { text } = EXAMPLES[example];
      if (length < text.length) { length += 1; setGhost(text.slice(0, length)); timer = setTimeout(tick, length === text.length ? 3400 : 48); return; }
      example = (example + 1) % EXAMPLES.length; length = 0; setGhost('');
      timer = setTimeout(tick, 700);
    };
    timer = setTimeout(tick, 500);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || (e.target as HTMLElement).closest('input, select, textarea')) return;
      e.preventDefault(); input.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function update(nextQuery: string, nextCategory: string) {
    setQuery(nextQuery);
    setCategory(nextCategory);
    setFocus('');
    const params = new URLSearchParams();
    if (nextQuery) params.set('q', nextQuery);
    if (nextCategory) params.set('category', nextCategory);
    const search = params.toString();
    window.history.replaceState(null, '', search ? `/?${search}` : '/');
  }

  const found = useMemo(() => searchSkills(skills, query), [skills, query]);
  const active = useMemo(() => {
    if (focus) return [focus];
    if (query.trim()) return found.slice(0, 5).map((s) => s.name);
    return EXAMPLES.some((e) => e.text === ghost) ? searchSkills(skills, ghost).slice(0, 3).map((s) => s.name) : NONE;
  }, [skills, found, query, ghost, focus]);
  const matches = found.filter((s) => !category || s.category === category);
  const groups = [
    ...categories.map((name) => ({ name, note: '', rows: matches.filter((s) => !s.personal && s.category === name) })),
    { name: "Built for Ajit's own work", note: 'These expect my channel, accounts or writing style. Use them as examples to adapt.', rows: matches.filter((s) => s.personal) },
  ].filter((group) => group.rows.length > 0);

  function light(e: PointerEvent<HTMLLIElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty('--y', `${e.clientY - box.top}px`);
  }

  return (
    <>
      <section className="hero wrap">
        <div className="hero-copy">
          {intro}
          <form className="ask" role="search" onSubmit={(e) => { e.preventDefault(); if (query.trim() && found[0]) router.push(`/${found[0].name}`); }}>
            <label htmlFor="ask">What should your agent do?</label>
            <div className="ask-box">
              <input ref={input} id="ask" type="search" autoComplete="off" value={query} placeholder={ghost} onChange={(e) => update(e.target.value, category)} />
              <button type="submit">Find skill</button>
            </div>
          </form>
          <div className="answers">
            {!query.trim() && (
              <div className="tries">
                {EXAMPLES.map(({ text }) => <button key={text} type="button" onClick={() => { update(text, ''); input.current?.focus(); }}>{text}</button>)}
              </div>
            )}
            {query.trim() && found.length > 0 && (
              <ul>
                {found.slice(0, 3).map((skill, i) => (
                  <li key={skill.name} style={{ '--hue': HUES[skill.category], animationDelay: `${i * 60}ms` } as React.CSSProperties} onPointerEnter={() => setFocus(skill.name)} onPointerLeave={() => setFocus('')}>
                    <Sigil name={skill.name} />
                    <Link href={`/${skill.name}`}><strong>{skill.name}</strong><span>{skill.summary}</span></Link>
                  </li>
                ))}
              </ul>
            )}
            {query.trim() && found.length === 0 && <p>Nothing matches that yet. Try fewer or simpler words.</p>}
          </div>
        </div>
        <Core nodes={skills} active={active} />
      </section>

      {children}

      <section className="library wrap" id="skills" aria-labelledby="library-title">
        <div className="library-head">
          <h2 id="library-title">Load your agent</h2>
          <p className="count" role="status">{matches.length} {matches.length === 1 ? 'skill' : 'skills'}{query.trim() && ` for "${query.trim()}"`}</p>
        </div>
        <div className="cats" role="group" aria-label="Category">
          {['', ...categories].map((name) => (
            <button key={name} type="button" aria-pressed={category === name} style={{ '--hue': HUES[name] ?? '#f2f6f1' } as React.CSSProperties} onClick={() => update(query, name)}>{name || 'All'}</button>
          ))}
        </div>

        {groups.map((group) => (
          <section className="group" key={group.name}>
            <h3>{group.name}</h3>
            {group.note && <p className="group-note">{group.note}</p>}
            <ul>
              {group.rows.map((skill) => (
                <li key={skill.name} onPointerMove={light} style={{ '--hue': HUES[skill.category] } as React.CSSProperties}>
                  <Sigil name={skill.name} />
                  <h4><Link href={`/${skill.name}`}>{skill.name}</Link></h4>
                  <p>{skill.summary}</p>
                  <div className="card-actions">
                    <CopyCommand compact command={skill.command} label={`Copy install command for ${skill.name}`} />
                    <ShareSkill compact name={skill.name} summary={skill.summary} url={skill.url} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {matches.length === 0 && (
          <div className="empty">
            <p>No skills match your search.</p>
            <button type="button" className="copy" onClick={() => update('', '')}>Show all skills</button>
          </div>
        )}
      </section>
    </>
  );
}
