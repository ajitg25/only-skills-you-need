import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CopyCommand } from '@/components/CopyCommand';
import { JsonLd } from '@/components/JsonLd';
import { ShareSkill } from '@/components/ShareSkill';
import { Sigil } from '@/components/Sigil';
import { HUES } from '@/lib/colors';
import { skillSchema } from '@/lib/schema';
import { getSkill, hasScripts, installCommand, loadSkills, REPO_URL, resolveSkillLink, SITE_URL, X_HANDLE } from '@/lib/skills';

type Props = { params: Promise<{ skill: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return loadSkills().map(({ name }) => ({ skill: name }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const skill = getSkill((await params).skill);
  if (!skill) return {};
  const title = `${skill.name}: AI agent skill`;
  const description = `${skill.summary} A free skill for Claude Code and other AI agents. Install it with one command.`;
  const url = `/${skill.name}`;
  return {
    title,
    description,
    alternates: { canonical: url, types: { 'text/markdown': `${url}.md` } },
    openGraph: { title, description, url, type: 'article', siteName: 'Only Skills You Need' },
    twitter: { card: 'summary_large_image', creator: X_HANDLE, title, description },
  };
}

export default async function SkillPage({ params }: Props) {
  const skill = getSkill((await params).skill);
  if (!skill) notFound();
  return (
    <article className="skill wrap" style={{ '--hue': HUES[skill.category] } as React.CSSProperties}>
      <JsonLd data={skillSchema(skill)} />
      <Link className="back" href="/#skills">All skills</Link>
      <div className="skill-top">
        <div>
          <h1>{skill.name}</h1>
          <p className="lede">{skill.summary}</p>
          <ShareSkill name={skill.name} summary={skill.summary} url={`${SITE_URL}/${skill.name}`} />
        </div>
        <Sigil name={skill.name} />
      </div>
      {skill.personal && <p className="notice">I built this for my own work, so it expects my channel, accounts or writing style. You will need to adapt it.</p>}
      <CopyCommand command={installCommand(skill.name)} label={`Copy install command for ${skill.name}`} />
      {!hasScripts(skill.name) && (
        <>
          <p className="or">Or paste this to your agent to use it without installing:</p>
          <CopyCommand command={`Read ${SITE_URL}/${skill.name}.md and follow it for this task.`} label={`Copy prompt for ${skill.name}`} />
        </>
      )}

      <dl>
        <div><dt>When your agent uses it</dt><dd>{skill.description}</dd></div>
        {skill.needs && <div><dt>What you need</dt><dd>{skill.needs}</dd></div>}
        {skill.credit && <div><dt>Original author</dt><dd><a href={skill.credit.url}>{skill.credit.author}</a>, {skill.credit.license} licence</dd></div>}
        <div><dt>Files</dt><dd><a href={`${REPO_URL}/tree/main/skills/${skill.name}`}>View on GitHub</a></dd></div>
      </dl>

      <section className="source" aria-labelledby="source-title">
        <h2 id="source-title">Full instructions</h2>
        <div className="prose">
          <Markdown
            remarkPlugins={[remarkGfm]}
            urlTransform={(url) => resolveSkillLink(skill.name, url)}
            components={{
              h1: 'h3', h2: 'h3', h3: 'h4', h4: 'h5',
              table: ({ children }) => <div className="table-scroll" tabIndex={0}><table>{children}</table></div>,
              pre: ({ children }) => <pre tabIndex={0}>{children}</pre>,
            }}
          >
            {skill.body}
          </Markdown>
        </div>
      </section>
    </article>
  );
}
