import { installCommand, loadSkills, SITE_URL } from '@/lib/skills';

export const dynamic = 'force-static';

export function GET() {
  const lines = loadSkills().map((s) => `- [${s.name}](${SITE_URL}/${s.name}): ${s.summary}`);
  return new Response(
    `# Only Skills You Need\n\n> Free skills for AI coding agents, by Ajit Gupta.\n\nInstall one skill: \`${installCommand('<name>')}\`\n\n## Skills\n\n${lines.join('\n')}\n`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
}
