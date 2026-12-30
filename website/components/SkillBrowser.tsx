'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CopyCommand } from './CopyCommand';

export type SkillRow = {
  name: string; summary: string; description: string; category: string; personal: boolean; command: string;
};
const PERSONAL = "Built for Ajit's own work";

export function SkillBrowser({ skills, categories }: { skills: SkillRow[]; categories: string[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQuery(params.get('q') ?? '');
    const wanted = params.get('category') ?? '';
    setCategory(categories.includes(wanted) ? wanted : '');
  }, [categories]);

  function update(nextQuery: string, nextCategory: string) {
    setQuery(nextQuery);
    setCategory(nextCategory);
    const params = new URLSearchParams();
    if (nextQuery) params.set('q', nextQuery);
    if (nextCategory) params.set('category', nextCategory);
    const search = params.toString();
    window.history.replaceState(null, '', search ? `/?${search}` : '/');
  }

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = skills.filter((skill) => {
    const text = `${skill.name} ${skill.summary} ${skill.description}`.toLowerCase();
    return (!category || skill.category === category) && words.every((word) => text.includes(word));
  });
  const groups = [
    ...categories.map((name) => ({ name, note: '', rows: matches.filter((s) => !s.personal && s.category === name) })),
    { name: PERSONAL, note: 'These expect my channel, accounts or writing style. Use them as examples to adapt.', rows: matches.filter((s) => s.personal) },
  ].filter((group) => group.rows.length > 0);

  return (
    <section aria-label="Skills">
      <div className="filters">
        <label className="field">
          <span>Search</span>
          <input type="search" value={query} placeholder="SEO, captions, Supabase" onChange={(e) => update(e.target.value, category)} />
        </label>
        <label className="field">
          <span>Category</span>
          <select value={category} onChange={(e) => update(query, e.target.value)}>
            <option value="">All categories</option>
            {categories.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <p className="count" role="status">{matches.length} {matches.length === 1 ? 'skill' : 'skills'}</p>
      </div>

      {groups.map((group) => (
        <section className="group" key={group.name}>
          <div className="group-head"><h2>{group.name}</h2>{group.note && <p>{group.note}</p>}</div>
          <ul>
            {group.rows.map((skill) => (
              <li key={skill.name}>
                <div>
                  <h3><Link href={`/${skill.name}`}>{skill.name}</Link></h3>
                  <p>{skill.summary}</p>
                </div>
                <CopyCommand compact command={skill.command} label={`Copy install command for ${skill.name}`} />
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
  );
}
