import type { Metadata } from 'next';
import Markdown from 'react-markdown';
import { CopyCommand } from '@/components/CopyCommand';
import { JsonLd } from '@/components/JsonLd';
import { LoadDemo } from '@/components/LoadDemo';
import { SkillBrowser } from '@/components/SkillBrowser';
import { CATEGORIES } from '@/lib/catalog';
import { FAQ } from '@/lib/content';
import { homeSchema } from '@/lib/schema';
import { getSkill, getSteps, installCommand, loadSkills, SITE_URL, X_HANDLE } from '@/lib/skills';

const title = 'Free skills for AI coding agents | Ajit Gupta';
const description = 'Install free skills that teach your AI agent to fix SEO, make launch videos, edit writing and more. Each one installs with a single command.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/', types: { 'text/markdown': '/llms.txt' } },
  openGraph: { title, description, url: '/', type: 'website', siteName: 'Only Skills You Need', images: ['/opengraph-image'] },
  twitter: { card: 'summary_large_image', creator: X_HANDLE, title, description, images: ['/opengraph-image'] },
};

const DEMOS = [
  { request: 'Get my site on Google', name: 'nextjs-app-seo' },
  { request: 'Make this site look less AI-generated', name: 'anti-slop-web' },
  { request: 'Make a launch video', name: 'launch-kit' },
];

export default function Home() {
  const skills = loadSkills().map(({ body: _body, credit: _credit, needs: _needs, ...skill }) => ({
    ...skill,
    command: installCommand(skill.name),
    url: `${SITE_URL}/${skill.name}`,
  }));
  const categories = CATEGORIES.filter((name) => skills.some((skill) => skill.category === name));
  const demos = DEMOS.map(({ request, name }) => {
    const skill = getSkill(name);
    if (!skill) throw new Error(`The home page demo needs the skill ${name}`);
    return { request, name, category: skill.category, steps: getSteps(skill.body).slice(0, 6), words: skill.body.split(/\s+/).length };
  });
  return (
    <>
    <JsonLd data={homeSchema(skills, description)} />
    <SkillBrowser
      skills={skills}
      categories={categories}
      intro={
        <>
          <h1>Your agent is missing skills.</h1>
          <p className="hero-lede">AI agents are taking on real work. Give yours the exact steps to do it well. Free, and one command to install.</p>
        </>
      }
    >
      <LoadDemo demos={demos} />
      <section className="grab wrap">
        <h2>One command. Pick what you need.</h2>
        <CopyCommand command={installCommand()} label="Copy command to choose skills" />
        <p>Works with Claude Code and other agents that read SKILL.md files.</p>
      </section>
    </SkillBrowser>
    <section className="faq wrap" aria-labelledby="faq-title">
      <h2 id="faq-title">Questions</h2>
      <div>
        {FAQ.map(({ q, a }) => <div key={q}><h3>{q}</h3><Markdown>{a}</Markdown></div>)}
      </div>
    </section>
    </>
  );
}
