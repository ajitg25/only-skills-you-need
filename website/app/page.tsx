import type { Metadata } from 'next';
import { CopyCommand } from '@/components/CopyCommand';
import { SkillBrowser } from '@/components/SkillBrowser';
import { CATEGORIES } from '@/lib/catalog';
import { installCommand, loadSkills } from '@/lib/skills';

const title = 'Free skills for AI coding agents | Ajit Gupta';
const description = 'Install free skills that teach your AI agent to fix SEO, make launch videos, edit writing and more. Each one installs with a single command.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/' },
  openGraph: { title, description, url: '/', type: 'website', siteName: 'Only Skills You Need', images: ['/opengraph-image'] },
  twitter: { card: 'summary_large_image', title, description, images: ['/opengraph-image'] },
};

export default function Home() {
  const skills = loadSkills().map(({ body: _body, credit: _credit, needs: _needs, ...skill }) => ({
    ...skill,
    command: installCommand(skill.name),
  }));
  const categories = CATEGORIES.filter((name) => skills.some((skill) => skill.category === name));
  return (
    <>
      <div className="intro">
        <div>
          <h1>Teach your AI agent a new skill</h1>
          <p>Free instructions I wrote or collected while building real projects. They work with Claude Code and other agents that read SKILL.md files.</p>
        </div>
        <div className="intro-command">
          <p>Run this in your project and choose the skills you want:</p>
          <CopyCommand command={installCommand()} label="Copy command to choose skills" />
        </div>
      </div>
      <SkillBrowser skills={skills} categories={categories} />
    </>
  );
}
