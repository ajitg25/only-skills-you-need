import { REPO_URL, SITE_URL, type Skill } from './skills';

const PERSON = { '@type': 'Person', '@id': 'https://www.ajitgupta.online/#person', name: 'Ajit Gupta', url: 'https://www.ajitgupta.online/', sameAs: ['https://github.com/ajitg25', 'https://x.com/unfiltered_ajit', 'https://linkedin.com/in/ajit-gupta25'] };
const SITE = { '@id': `${SITE_URL}/#website` };

export const homeSchema = (skills: { name: string; summary: string }[], description: string) => ({
  '@context': 'https://schema.org',
  '@graph': [
    PERSON,
    {
      '@type': 'WebSite', ...SITE, name: 'Only Skills You Need', url: `${SITE_URL}/`, description, inLanguage: 'en',
      keywords: 'AI agent skills, Claude Code skills, SKILL.md', author: { '@id': PERSON['@id'] }, publisher: { '@id': PERSON['@id'] }, sameAs: [REPO_URL],
    },
    {
      '@type': 'ItemList', name: 'AI agent skills', numberOfItems: skills.length,
      itemListElement: skills.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: `${SITE_URL}/${s.name}` })),
    },
  ],
});

export const skillSchema = (skill: Skill) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'SoftwareSourceCode', name: skill.name, description: skill.summary, url: `${SITE_URL}/${skill.name}`,
      codeRepository: `${REPO_URL}/tree/main/skills/${skill.name}`, isAccessibleForFree: true, isPartOf: SITE,
      author: skill.credit ? { '@type': 'Person', name: skill.credit.author } : PERSON,
      ...(skill.credit && { isBasedOn: skill.credit.url }),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'All skills', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: skill.name, item: `${SITE_URL}/${skill.name}` },
      ],
    },
  ],
});
