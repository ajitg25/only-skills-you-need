import { markdownFor, NOT_FOUND_MARKDOWN, PAGES } from '@/lib/content';
import { loadSkills } from '@/lib/skills';

// Serves /<name>.md, and /<name> when the request accepts text/markdown (see next.config.ts).
export function generateStaticParams() {
  return ['index', ...Object.keys(PAGES), ...loadSkills().map((s) => s.name)].map((name) => ({ name }));
}

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const markdown = markdownFor((await params).name);
  return new Response(markdown ?? NOT_FOUND_MARKDOWN, {
    status: markdown ? 200 : 404,
    headers: { 'Content-Type': 'text/markdown; charset=utf-8', Vary: 'Accept', 'X-Robots-Tag': 'noindex' },
  });
}
