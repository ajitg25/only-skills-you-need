import { notFound } from 'next/navigation';
import { ImageResponse } from 'next/og';
import { sigilCells } from '@/components/Sigil';
import { HUES } from '@/lib/colors';
import { getSkill, loadSkills } from '@/lib/skills';

export const alt = 'A free AI agent skill from Only Skills You Need';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const dynamicParams = false;
export function generateStaticParams() {
  return loadSkills().map(({ name }) => ({ skill: name }));
}

const CELL = 44;

export default async function Image({ params }: { params: Promise<{ skill: string }> }) {
  const skill = getSkill((await params).skill);
  if (!skill) notFound();
  const hue = HUES[skill.category] ?? HUES.Other;
  const summary = skill.summary.length > 130 ? `${skill.summary.slice(0, 127).trimEnd()}...` : skill.summary;
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 72, background: '#0a0d0c', color: '#f2f6f1' }}>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', width: 690 }}>
        <div style={{ fontSize: 30, color: '#a9b6ae' }}>Free skill for your AI agent</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: skill.name.length > 18 ? 68 : 92, lineHeight: 1.05, letterSpacing: -3 }}>{skill.name}</div>
          <div style={{ marginTop: 28, fontSize: 34, lineHeight: 1.35, color: '#a9b6ae' }}>{summary}</div>
        </div>
        <div style={{ fontSize: 30, color: hue }}>skills.ajitgupta.online</div>
      </div>
      <div style={{ display: 'flex', position: 'relative', width: CELL * 7, height: CELL * 7 }}>
        {sigilCells(skill.name).map(([x, y]) => (
          <div key={`${x}-${y}`} style={{ position: 'absolute', left: x * CELL, top: y * CELL, width: CELL, height: CELL, background: hue }} />
        ))}
      </div>
    </div>,
    size,
  );
}
