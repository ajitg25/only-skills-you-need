// Hand-written details for the site. A skill without an entry still gets a page,
// using the description from its own SKILL.md.
export type Credit = { author: string; url: string; license: string };
export type CatalogEntry = {
  category: string;
  summary: string;
  needs?: string;
  personal?: boolean;
  credit?: Credit;
};

// Never published on the site.
export const HIDDEN = ['faceless-reel-script-studio', 'x-creator-paid-deals-guide'];

export const CATEGORIES = ['Websites and SEO', 'Launch and demo videos', 'Video building blocks', 'Writing and ideas', 'Data and automation', 'Other'];

const WEB = CATEGORIES[0];
const LAUNCH = CATEGORIES[1];
const BLOCKS = CATEGORIES[2];
const WRITING = CATEGORIES[3];
const DATA = CATEGORIES[4];
const HF = 'Node.js 22.19 or newer, FFmpeg and the HyperFrames CLI';

export const CATALOG: Record<string, CatalogEntry> = {
  'anti-slop-web': { category: WEB, summary: 'Design and copy rules that stop a website looking AI-generated.' },
  'ahref-fixes': { category: WEB, summary: 'Finds and fixes the problems an Ahrefs site audit reports, or would report.' },
  'nextjs-app-seo': { category: WEB, summary: 'Sets up and checks SEO for Next.js App Router sites.', needs: 'A Next.js App Router project' },
  'cloudflare-ddos-guard': { category: WEB, summary: 'Protects a Cloudflare site from bot floods and surprise bills.', needs: 'A site on Cloudflare Pages or Workers' },
  'supabase-google-signin': { category: WEB, summary: "Adds Google sign-in to a Supabase app using Google's own popup.", needs: 'An app that uses Supabase Auth' },
  'blender-to-webgl-assets': { category: WEB, summary: 'Makes low-poly 3D models in Blender and loads them in three.js as plain JSON.', needs: 'Blender and a three.js app' },

  'launch-kit': { category: LAUNCH, summary: 'Makes a launch video, a vertical version and the post text for a project.', needs: 'The HyperFrames skill for its 30-second film, and rclone to sync to Google Drive' },
  'creator-reels': { category: LAUNCH, summary: 'Makes a fast vertical Reel or Short for your product, with the caption and title.', needs: 'Node.js and FFmpeg' },
  'launch-video': { category: LAUNCH, summary: 'Makes a 7-second logo film with scenes drawn from the brand.', needs: 'Node.js 20 or newer, Google Chrome and FFmpeg', credit: { author: 'Siddharth', url: 'https://github.com/SiddDevZ/launch-video-skill', license: 'MIT' } },
  'viral-hook-launch': { category: LAUNCH, summary: 'Turns a website link into a 7-second launch video with 30 fast cuts.', needs: 'Remotion, which larger companies need a licence for', credit: { author: 'Atharva Mhaske', url: 'https://github.com/atharvamhaske/viral-hook-launch', license: 'MIT' } },
  'web-app-demo-video': { category: LAUNCH, summary: 'Records a demo of a live web app without anyone moving the mouse.', needs: 'Playwright, FFmpeg and OpenScreen' },
  'faceless-explainer': { category: LAUNCH, summary: 'Makes an animated explainer video from scratch, with voice and captions.', needs: HF },
  'mascot-narrated-video': { category: LAUNCH, summary: 'Adds a 2D mascot that narrates your video with lip sync.', needs: HF },
  'daily-video-series': { category: LAUNCH, summary: 'Runs a "Day N" video series from data that changes daily.' },
  'shorts-converter': { category: LAUNCH, summary: 'Turns a finished video into a vertical Short without re-editing it.' },

  'video-env-setup': { category: BLOCKS, summary: 'Sets up a computer for making videos with an AI agent. Start here.' },
  'social-video-framing': { category: BLOCKS, summary: 'Picks sizes, safe zones and text sizes for each social platform.' },
  'heygen-voice-captions-mix': { category: BLOCKS, summary: 'Adds voiceover, synced captions, music and sound effects.', needs: `${HF}, plus a HeyGen login` },
  'hyperframes-threejs-3d': { category: BLOCKS, summary: 'Builds 3D scenes and logo reveals that render the same every time.', needs: HF },
  'hyperframes-canvas-effects': { category: BLOCKS, summary: 'Draws blur, pixelation and emoji effects on a canvas.', needs: HF },
  'hyperframes-qa-loop': { category: BLOCKS, summary: 'Checks a video for layout, timing and sound problems before and after rendering.', needs: HF },

  'humanizer': { category: WRITING, summary: 'Rewrites AI-sounding text so it reads like you wrote it.', credit: { author: 'Siqi Chen', url: 'https://github.com/blader/humanizer', license: 'MIT' } },
  'human-article-writing': { category: WRITING, summary: 'Writes articles and social posts in simple English.' },
  'creative-thinking': { category: WRITING, summary: 'Gets past the obvious ideas before you start making something.' },

  'supabase-mcp-read-only': { category: DATA, summary: 'Lets an agent read your Supabase database but not change it.', needs: 'The Supabase MCP server' },
  'github-actions-daily-snapshot': { category: DATA, summary: 'Saves a daily copy of your data and a screenshot with GitHub Actions.', needs: 'A GitHub repository' },

  'reel-pipeline': { category: BLOCKS, personal: true, summary: 'Runs a Hinglish psychology Reel from topic to finished video.' },
  'reel-topics': { category: BLOCKS, personal: true, summary: 'Suggests five topics for the next Reel.' },
  'reel-script': { category: BLOCKS, personal: true, summary: 'Writes the narration script and captions for a Reel.' },
  'reel-script-review': { category: BLOCKS, personal: true, summary: 'Reviews and scores a Reel script before it is voiced.' },
  'reel-video-review': { category: BLOCKS, personal: true, summary: "Checks a Reel's pictures and whether it works on mute." },
  'reel-post-copy': { category: BLOCKS, personal: true, summary: 'Writes the caption, title and description for a finished Reel.' },
  'storybook-reel-video': { category: BLOCKS, personal: true, summary: 'Renders a Reel in a flat storybook style.', needs: 'Blender and ElevenLabs' },
  'toy3d-reel-video': { category: BLOCKS, personal: true, summary: 'Renders a Reel with soft 3D toy characters.', needs: 'Blender' },
  'medium-article-writer': { category: WRITING, personal: true, summary: "Writes Medium articles in Ajit's own style." },
  'x-paid-promo-finder': { category: DATA, personal: true, summary: "Checks creator platforms for paid X deals for Ajit's account." },
};
