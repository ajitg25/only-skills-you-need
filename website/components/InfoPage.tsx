import type { Metadata } from 'next';
import Markdown from 'react-markdown';
import { PAGES } from '@/lib/content';

export function infoMetadata(name: string): Metadata {
  const { title, description } = PAGES[name];
  const url = `/${name}`;
  return {
    title, description,
    alternates: { canonical: url, types: { 'text/markdown': `${url}.md` } },
    openGraph: { title, description, url, type: 'website', siteName: 'Only Skills You Need', images: ['/opengraph-image'] },
    twitter: { card: 'summary_large_image', title, description, images: ['/opengraph-image'] },
  };
}

export function InfoPage({ name }: { name: string }) {
  return (
    <article className="info wrap prose">
      <Markdown components={{ pre: ({ children }) => <pre tabIndex={0}>{children}</pre> }}>{PAGES[name].markdown}</Markdown>
    </article>
  );
}
