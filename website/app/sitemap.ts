import type { MetadataRoute } from 'next';
import { loadSkills, SITE_URL } from '@/lib/skills';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE_URL}/` }, ...loadSkills().map(({ name }) => ({ url: `${SITE_URL}/${name}` }))];
}
