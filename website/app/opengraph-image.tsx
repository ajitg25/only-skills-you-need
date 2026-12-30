import { ImageResponse } from 'next/og';

export const alt = 'Only Skills You Need: free skills for AI coding agents';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 80, background: '#0a0d0c', color: '#faf9f6' }}>
      <div style={{ fontSize: 34 }}>Only Skills You Need</div>
      <div style={{ fontSize: 118, lineHeight: 1.08, letterSpacing: -3, maxWidth: 900 }}>Your agent is missing skills.</div>
      <div style={{ fontSize: 34, color: '#ff6b3d' }}>skills.ajitgupta.online</div>
    </div>,
    size,
  );
}
