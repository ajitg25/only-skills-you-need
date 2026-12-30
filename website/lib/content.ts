import { CATEGORIES } from './catalog';
import { installCommand, loadSkills, REPO_URL, resolveSkillLink, SITE_URL, type Skill, X_HANDLE, X_URL } from './skills';

export const FAQ = [
  { q: 'What is an AI agent skill?', a: 'A skill is a folder with a SKILL.md file: step-by-step instructions that an AI agent reads when a task needs them. Some skills also include scripts or reference files.' },
  { q: 'How do I install one?', a: `Run \`${installCommand()}\` in your project and choose the skills you want. To install just one, add \`--skill\` and its name, for example \`${installCommand('humanizer')}\`.` },
  { q: 'Which agents can use them?', a: 'Claude Code and other agents that support SKILL.md files. The installer lets you choose which of your agents to add a skill to. An agent without skill support can still read the instructions as plain Markdown.' },
  { q: 'Are they free?', a: 'Yes, every skill on this site is free to install. Some use other tools or services that may have their own costs or licences, and each skill page lists the ones I have confirmed.' },
  { q: 'Can my agent find skills by itself?', a: `Yes. Connect it to the MCP server at ${SITE_URL}/mcp, or tell it to read ${SITE_URL}/llms.txt.` },
];

const AGENTS = `# Use these skills with your agent

An agent can search, read and install every skill on this site without a browser or an account.

## Let your agent find skills (MCP)

The MCP server is at \`${SITE_URL}/mcp\`. It is read-only and needs no login. In Claude Code, add it with:

\`\`\`bash
claude mcp add --transport http only-skills-you-need ${SITE_URL}/mcp
\`\`\`

It has two tools:

- \`search_skills\` finds skills for a task written in plain words, such as "add Google login".
- \`get_skill\` returns the full instructions for one skill.

## Install a skill

\`\`\`bash
${installCommand('humanizer')}
\`\`\`

Leave out \`--skill humanizer\` to choose from a list.

## Read a skill without installing it

Add \`.md\` to any skill's address to get plain Markdown, for example [${SITE_URL}/humanizer.md](${SITE_URL}/humanizer.md). Requests that send \`Accept: text/markdown\` get Markdown from the normal address too.

Some skills include scripts or reference files. Install those skills instead of only reading them, so the agent has every file.

## Files for agents

- [llms.txt](${SITE_URL}/llms.txt) lists every skill and when to use it.
- [Skills index](${SITE_URL}/.well-known/agent-skills/index.json) is the JSON that installers read, with a checksum for each skill.
- [Sitemap](${SITE_URL}/sitemap.xml) lists every page.

## Before you run a skill

A skill tells your agent what to do, and some run scripts. Read it first, as you would any code you install.
`;

const ABOUT = `# About Only Skills You Need

Only Skills You Need is a free collection of skills for AI agents, made by [Ajit Gupta](https://www.ajitgupta.online), a software engineer who works on backend systems, cloud infrastructure and data.

I wrote or collected these skills while building real projects. When something went wrong and I found a fix that would help next time, I put it in a skill so my agent would not repeat the mistake.

## Skills from other people

A few skills were written by someone else. Their pages name the original author, link to the source and show the licence.

## Skills built for my own work

Some skills are for my own channel, accounts or writing style. They are labelled, and you can use them as examples to adapt.

## Contact

- To report a problem with a skill or suggest a change, [open an issue on GitHub](${REPO_URL}/issues).
- For anything else, message me on X at [${X_HANDLE}](${X_URL}) or use the [contact page on my website](https://www.ajitgupta.online/contact).
`;

const PRIVACY = `# Privacy

This site has no accounts, forms or advertising. This page explains what is recorded when you visit.

## Visit count

The site adds one to a single total for each visit. Only that number is stored. To avoid counting you again on every page, your browser keeps a small marker until you close the tab.

## Analytics

The site uses [Vercel Web Analytics](https://vercel.com/docs/analytics/privacy-policy) to see which pages are read and where visits come from. It does not use cookies.

## Search and the MCP server

Search on the home page runs in your browser. Your search words are added to the page address so you can share the result, so they can be part of the page address that analytics records. Requests to the MCP server are handled by the site's host, Vercel, which may keep short-term technical logs. I do not store what agents search for.

## Installing skills

The installer is a separate open-source tool, [skills](https://github.com/vercel-labs/skills), with its own usage reporting. Installed skills run on your computer, not on this site.

## Questions

Use the [contact page on my website](https://www.ajitgupta.online/contact).
`;

export const PAGES: Record<string, { title: string; description: string; markdown: string }> = {
  agents: { title: 'Use these skills with your AI agent (MCP and Markdown)', description: 'Connect your AI agent to the MCP server, install skills with one command, or read any skill as plain Markdown. No login or account is needed.', markdown: AGENTS },
  about: { title: 'About Only Skills You Need', description: 'Only Skills You Need is a free collection of AI agent skills by software engineer Ajit Gupta, written or collected while building real projects.', markdown: ABOUT },
  privacy: { title: 'Privacy | Only Skills You Need', description: 'What Only Skills You Need records when you visit: one total visit count and cookie-free page analytics. There are no accounts, forms or advertising.', markdown: PRIVACY },
};

export function homeMarkdown(): string {
  const skills = loadSkills();
  const line = (s: Skill) => `- [${s.name}](${SITE_URL}/${s.name}.md): ${s.summary}${s.needs ? ` Needs: ${s.needs}.` : ''}`;
  const groups = CATEGORIES.map((category) => ({ category, rows: skills.filter((s) => !s.personal && s.category === category) })).filter((g) => g.rows.length);
  return `# Only Skills You Need

> Free skills for AI agents, by Ajit Gupta. Each skill is a set of step-by-step instructions (SKILL.md) that an agent reads to do one kind of task well.

## When to use this

Look here before starting a task that one of these skills covers: ${groups.map((g) => g.category.toLowerCase()).join(', ')}. Read the matching skill, then follow it. If nothing below fits the task, carry on without a skill.

## How to use it

- Search and read skills with the MCP server: ${SITE_URL}/mcp (read-only, no login)
- Read one skill: open its link below, which returns Markdown
- Install one skill: \`${installCommand('<name>')}\`
- Ask the user before installing a skill or running its scripts

${groups.map((g) => `## ${g.category}\n\n${g.rows.map(line).join('\n')}`).join('\n\n')}

## Built for Ajit's own work

These expect his channel, accounts or writing style. Use them as examples to adapt.

${skills.filter((s) => s.personal).map(line).join('\n')}

## Questions

${FAQ.map(({ q, a }) => `### ${q}\n\n${a}`).join('\n\n')}

## More

- [Use with your agent](${SITE_URL}/agents.md)
- [About](${SITE_URL}/about.md)
- [Privacy](${SITE_URL}/privacy.md)
- [Skills index (JSON)](${SITE_URL}/.well-known/agent-skills/index.json)
- [Source on GitHub](${REPO_URL})
- [Ajit on X, ${X_HANDLE}](${X_URL})
`;
}

export function skillMarkdown(skill: Skill): string {
  const facts = [
    `- Install: \`${installCommand(skill.name)}\``,
    skill.needs && `- Needs: ${skill.needs}`,
    skill.credit && `- Original author: [${skill.credit.author}](${skill.credit.url}), ${skill.credit.license} licence`,
    skill.personal && "- Built for Ajit's own work, so it needs adapting",
    `- All files: ${REPO_URL}/tree/main/skills/${skill.name}`,
    `- More skills: ${SITE_URL}/llms.txt`,
  ].filter(Boolean);
  const body = skill.body.replace(/\]\(([^)\s]+)\)/g, (_, href) => `](${resolveSkillLink(skill.name, href)})`);
  return `# ${skill.name}\n\n> ${skill.summary}\n\n${facts.join('\n')}\n\n## When to use\n\n${skill.description}\n\n---\n\n${body.trim()}\n`;
}

export const NOT_FOUND_MARKDOWN = `# Page not found

There is no page or skill at this address. It may have been renamed or removed.

- [All skills](${SITE_URL}/llms.txt)
- [Use with your agent](${SITE_URL}/agents.md)
- [Sitemap](${SITE_URL}/sitemap.xml)
`;

export function markdownFor(name: string): string | undefined {
  if (name === 'index') return homeMarkdown();
  if (Object.hasOwn(PAGES, name)) return PAGES[name].markdown;
  const skill = loadSkills().find((s) => s.name === name);
  return skill && skillMarkdown(skill);
}
