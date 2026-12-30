import { createMcpHandler } from 'mcp-handler';
import { z } from 'zod';
import { skillMarkdown } from '@/lib/content';
import { searchSkills } from '@/lib/search';
import { getSkill, installCommand, loadSkills, SITE_URL } from '@/lib/skills';

const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const text = (value: string) => ({ content: [{ type: 'text' as const, text: value }] });

const handler = createMcpHandler((server) => {
  server.registerTool(
    'search_skills',
    {
      title: 'Search skills',
      description: 'Find skills (step-by-step instructions) for a task, such as SEO, launch videos, sign-in, site protection or editing text. Call this before starting a task a skill might cover. Leave query empty to list every skill.',
      inputSchema: z.object({
        query: z.string().max(200).optional().describe('The task in a few plain words, for example "add Google login"'),
        limit: z.number().int().min(1).max(50).optional().describe('How many results to return. Default 5, or all when query is empty'),
      }),
      annotations: readOnly,
    },
    async ({ query = '', limit }) => {
      const found = searchSkills(loadSkills(), query).slice(0, limit ?? (query.trim() ? 5 : 50));
      if (found.length === 0) return text('No skill matches. Try fewer or simpler words, or leave query empty to list every skill.');
      return text(JSON.stringify(found.map((s) => ({
        name: s.name, summary: s.summary, category: s.category, needs: s.needs,
        builtForAuthorsOwnWork: s.personal || undefined, install: installCommand(s.name), url: `${SITE_URL}/${s.name}`,
      })), null, 2));
    },
  );
  server.registerTool(
    'get_skill',
    {
      title: 'Get a skill',
      description: 'Get the full instructions for one skill by its exact name from search_skills. Ask the user before installing a skill or running its scripts.',
      inputSchema: z.object({ name: z.string().max(64).describe('Exact skill name, for example "humanizer"') }),
      annotations: readOnly,
    },
    async ({ name }) => {
      const skill = getSkill(name);
      return skill ? text(skillMarkdown(skill)) : { ...text(`There is no skill called "${name}". Use search_skills to find the right name.`), isError: true };
    },
  );
}, { serverInfo: { name: 'only-skills-you-need', version: '1.0.0' } });

export { handler as GET, handler as POST, handler as DELETE };
