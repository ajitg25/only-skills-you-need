import type { NextConfig } from 'next';

const wantsMarkdown = [{ type: 'header' as const, key: 'accept', value: '.*text/markdown.*' }];
const discovery = { key: 'Link', value: '</llms.txt>; rel="describedby"; type="text/markdown", </.well-known/agent-skills/index.json>; rel="service-desc"; type="application/json"' };

const config: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: import.meta.dirname },
  // These two run on request, so the skill files must ship with them.
  outputFileTracingIncludes: { '/mcp': ['./.skills-src/skills/*/SKILL.md'], '/md/[name]': ['./.skills-src/skills/*/SKILL.md'] },
  async headers() {
    return [
      { source: '/', headers: [{ key: 'Vary', value: 'Accept' }, discovery] },
      { source: '/:name((?!mcp$)[^/.]+)', headers: [{ key: 'Vary', value: 'Accept' }] },
      { source: '/.well-known/agent-skills/:path*', headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }] },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/', has: wantsMarkdown, destination: '/md/index' },
        { source: '/:name((?!mcp$)[^/.]+)', has: wantsMarkdown, destination: '/md/:name' },
        { source: '/:path((?!_next/|api/|md/|\\.well-known/).+/.+)', has: wantsMarkdown, destination: '/md/not-found' },
        { source: '/:name([^/.]+).md', destination: '/md/:name' },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};
export default config;
