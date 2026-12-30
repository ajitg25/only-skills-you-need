import { ImageResponse } from 'next/og';

export const alt = 'Only Skills You Need: free skills for AI coding agents';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 80, background: '#1c2621', color: '#faf9f6' }}>
      <div style={{ fontSize: 34 }}>Only Skills You Need</div>
      <div style={{ fontSize: 88, lineHeight: 1.08, letterSpacing: -3, maxWidth: 900 }}>Teach your AI agent a new skill</div>
      <div style={{ fontSize: 34, color: '#f0a58c' }}>skills.ajitgupta.online</div>
    </div>,
    size,
  );
}
