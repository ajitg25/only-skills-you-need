import type { MetadataRoute } from 'next';
import { PAGES } from '@/lib/content';
import { loadSkills, SITE_URL } from '@/lib/skills';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE_URL}/` }, ...Object.keys(PAGES).map((name) => ({ url: `${SITE_URL}/${name}` })), ...loadSkills().map(({ name }) => ({ url: `${SITE_URL}/${name}` }))];
}
