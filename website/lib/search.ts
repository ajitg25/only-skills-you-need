type Searchable = { name: string; summary: string; description: string; personal: boolean };

// Example requests shown on the home page. The tests check each one finds the right skill.
export const EXAMPLES = [
  { text: 'Get my site on Google', expect: 'nextjs-app-seo' },
  { text: 'Make a launch video', expect: 'launch-kit' },
  { text: 'Fix writing that sounds like AI', expect: 'humanizer' },
  { text: 'Add Google login', expect: 'supabase-google-signin' },
  { text: 'Protect my site from bots', expect: 'cloudflare-ddos-guard' },
];

const FILLER = new Set('a an and are be can do for from get give help how i in is it like me my need of on or please so some that the this to up want with you your'.split(' '));
const RELATED: Record<string, string[]> = {
  login: ['sign-in', 'signin', 'auth'], google: ['seo', 'search'], rank: ['seo'], ranking: ['seo'], traffic: ['seo'],
  bots: ['bot', 'ddos'], attack: ['ddos'], sounds: ['sounding'], ugly: ['slop', 'design'], ui: ['design'],
  site: ['website'], subtitles: ['captions'], voice: ['voiceover'], tiktok: ['shorts', 'vertical'], ideas: ['idea', 'creative'],
  blog: ['article'], database: ['supabase'], '3d': ['three.js', 'blender'],
};

function wordScore(skill: Searchable, word: string): number {
  const starts = (text: string) => text.toLowerCase().split(/[^a-z0-9.]+/).some((part) => part.startsWith(word)) || (word.includes('-') && text.toLowerCase().includes(word));
  if (starts(skill.name)) return 6;
  if (starts(skill.summary)) return 4;
  return starts(skill.description) ? 1.5 : 0;
}

export function searchSkills<T extends Searchable>(skills: T[], query: string): T[] {
  const all = query.toLowerCase().split(/[^a-z0-9.-]+/).filter(Boolean);
  if (all.length === 0) return skills;
  const exact = all.join('-');
  const words = all.filter((word) => !FILLER.has(word));
  if (words.length === 0) return [];
  return skills
    .map((skill) => {
      const scores = words.map((word) => Math.max(wordScore(skill, word), ...(RELATED[word] ?? []).map((other) => wordScore(skill, other) * 0.8)));
      const matched = scores.filter(Boolean).length;
      const total = matched / words.length < 0.5 ? 0 : scores.reduce((a, b) => a + b, 0) * (matched / words.length);
      return { skill, score: total * (skill.personal ? 0.5 : 1) + (skill.name === exact ? 100 : 0) };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ skill }) => skill);
}
