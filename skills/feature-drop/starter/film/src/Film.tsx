import { type CSSProperties, type ReactNode, useEffect, useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame } from 'remotion';
import titles from './titles.json';

// 128 BPM. The drop is on beat 7.5 and the last big hit is beat 56.
const at = (b: number) => Math.round((0.02 + (b * 60) / 128) * 60) - (b === 0 ? 1 : 0);
const len = (b: number) => Math.round((b * 3600) / 128);
const C = { ink: '#1d2a6b', deep: '#0b1030', mint: '#d9efe3', red: '#c2321f', orange: '#ff4500', green: '#12c46b', sun: '#ffd23f', white: '#fff', black: '#080b1c', paper: '#f7f9fc', blue: '#2f55e0' };
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const out = (f: number, s: number, l: number) => interpolate(f, [s, s + l], [0, 1], { easing: Easing.bezier(0.16, 1, 0.3, 1), ...clamp });
const move = (f: number, s: number, l: number) => interpolate(f, [s, s + l], [0, 1], { easing: Easing.bezier(0.77, 0, 0.175, 1), ...clamp });
const hit = (f: number, s = 0) => (f < s ? 0 : Math.exp(-(f - s) / 5));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

let pen: CanvasRenderingContext2D | null = null;
const fit = (s: string, width: number, max: number) => { pen ??= document.createElement('canvas').getContext('2d')!; pen.font = '800 100px Bri'; return Math.min(max, (width / (pen.measureText(s).width * 0.965)) * 100); };
const type = (size: number, color: string, w = 800): CSSProperties => ({ fontFamily: 'Bri', fontWeight: w, fontSize: size, lineHeight: 0.92, letterSpacing: '-0.035em', whiteSpace: 'nowrap', color });
const Fill = ({ bg, children }: { bg: string; children?: ReactNode }) => <AbsoluteFill style={{ background: bg, overflow: 'hidden' }}>{children}</AbsoluteFill>;
const Box = ({ x, y, w, h, style, children }: { x: number; y: number; w?: number; h?: number; style?: CSSProperties; children?: ReactNode }) => <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, ...style }}>{children}</div>;
/** One big line that slams in and stays still. x is set for lines that start at the left. */
const Slam = ({ f, s, y, ink, from = 0, max = 260, width = 1720, rot = 0, big = 1.5, x }: { f: number; s: string; y: number; ink: string; from?: number; max?: number; width?: number; rot?: number; big?: number; x?: number }) =>
  f < from ? null : <div style={{ position: 'absolute', left: x ?? 0, right: x == null ? 0 : undefined, top: y, textAlign: x == null ? 'center' : 'left', transformOrigin: x == null ? '50% 50%' : '0 50%', transform: `translateY(-50%) rotate(${rot}deg) scale(${interpolate(out(f, from, 12), [0, 1], [big, 1])})`, ...type(fit(s, width, max), ink) }}>{s}</div>;
const Knock = ({ f, hits, children, size = 0.045 }: { f: number; hits: number[]; children: ReactNode; size?: number }) => { const k = hits.reduce((a, h) => a + hit(f, h), 0); return <AbsoluteFill style={{ transform: `scale(${1 + size * k}) translate(${Math.sin(f * 2.1) * 10 * k}px, ${Math.cos(f * 2.7) * 10 * k}px)` }}>{children}</AbsoluteFill>; };
/** Rows of real job titles sliding both ways. */
const Titles = ({ f, ink, speed = 6 }: { f: number; ink: string; speed?: number }) => <>{Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: 'absolute', top: 14 + i * 122, left: (i % 2 ? -1500 : -300) + (i % 2 ? 1 : -1) * f * speed, whiteSpace: 'pre', ...type(92, ink) }}>{Array.from({ length: 6 }, (_, k) => titles[(i * 5 + k) % titles.length]).join('   /   ')}</div>)}</>;
const bits = [C.sun, C.white, C.red, C.ink, C.orange];
const Confetti = ({ f, n = 130, seed = 'a' }: { f: number; n?: number; seed?: string }) => <>{Array.from({ length: n }, (_, i) => {
  const a = random(seed + i) * Math.PI * 2, v = 14 + random(seed + 'v' + i) * 34, d = (1 - Math.exp(-f / 22)) * 22; const s = 16 + random(seed + 's' + i) * 26;
  return <div key={i} style={{ position: 'absolute', left: 960 + Math.cos(a) * v * d * 1.7, top: 540 + Math.sin(a) * v * d + 0.09 * f * f, width: s, height: s * 0.55, background: bits[i % 5], transform: `rotate(${f * (random('r' + i) * 18 - 9)}deg) scaleY(${Math.cos(f * 0.2 + i)})` }} />;
})}</>;
const Burst = ({ f, x, y, ink, r = 420 }: { f: number; x: number; y: number; ink: string; r?: number }) => f < 0 || f > 50 ? null : <svg style={{ position: 'absolute', left: x - r, top: y - r }} width={r * 2} height={r * 2}>{Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2, e = out(f, 0, 34), s = Math.max(0, out(f, 8, 40)); return <line key={i} x1={r + Math.cos(a) * r * s} y1={r + Math.sin(a) * r * s} x2={r + Math.cos(a) * r * e} y2={r + Math.sin(a) * r * e} stroke={ink} strokeWidth={14} strokeLinecap="round" opacity={s > 0.985 ? 0 : 1} />; })}</svg>;
const Cursor = ({ x, y, press }: { x: number; y: number; press: number }) => <svg width="96" height="110" viewBox="0 0 24 28" style={{ position: 'absolute', left: x - 12, top: y - 8, transformOrigin: '12px 8px', transform: `scale(${1 - 0.28 * press})`, filter: 'drop-shadow(0 8px 10px #0007)' }}><path d="M3 2v20l5.2-4.8 3.6 8 3.6-1.6-3.6-7.8H19z" fill="#080b1c" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" /></svg>;
const Ring = ({ f, x, y }: { f: number; x: number; y: number }) => f < 0 || f > 26 ? null : <Box x={x - 130} y={y - 130} w={260} h={260} style={{ borderRadius: 200, border: `10px solid ${C.green}`, boxSizing: 'border-box', transform: `scale(${out(f, 0, 24)})`, opacity: 1 - f / 26 }} />;
const Envelope = ({ size, flap = C.mint }: { size: number; flap?: string }) => <svg width={size} height={size * 0.7} viewBox="0 0 100 70"><rect x="1.5" y="1.5" width="97" height="67" rx="7" fill="#fff" stroke={C.black} strokeWidth="3" /><path d="M3 5 50 41 97 5" fill={flap} stroke={C.black} strokeWidth="3" strokeLinejoin="round" /></svg>;
type S = { f: number };

const Hook = ({ f }: S) => (
  <Fill bg={C.deep}><Knock f={f + 4} hits={[len(1), len(2), len(3)]}>
    <Burst f={f + 9} x={330} y={760} ink={C.orange} /><Burst f={f - len(1)} x={1600} y={690} ink={C.sun} /><Burst f={f - len(2)} x={300} y={700} ink={C.green} /><Burst f={f - len(3)} x={1620} y={800} ink={C.orange} />
    <Slam f={f + 20} s="DON'T BE UNEMPLOYED" y={240} ink={C.white} max={230} />
    <Slam f={f + 20} s="IN 2027" y={690} ink={C.sun} max={520} width={1640} />
  </Knock></Fill>
);
const Three = ({ f, n }: S & { n: number }) => {
  const [bg, ink, ring] = [[C.sun, C.black, '#f0bd1c'], [C.orange, C.white, '#e33d00'], [C.red, C.white, '#a62817']][3 - n];
  const turn = Math.min(1, f / len(1)) * 360;
  return <Fill bg={bg}><AbsoluteFill style={{ background: `conic-gradient(${ring} ${turn}deg, transparent 0)`, transform: 'scale(1.6)' }} /><AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}><div style={{ ...type(1050, ink), transform: `scale(${interpolate(out(f, 0, 12), [0, 1], [1.5, 1])})` }}>{n}</div></AbsoluteFill></Fill>;
};
const Drop = ({ f }: S) => (
  <Fill bg={C.green}><Knock f={f} hits={[0, len(1.5), len(2.5)]} size={0.06}><Titles f={f} ink="#0fb360" />
    <Slam f={f} s="GETTING THE LATEST JOB" y={250} ink={C.black} max={220} /><Slam f={f} from={len(1.5)} s="IS EASIER" y={510} ink={C.white} max={330} /><Slam f={f} from={len(2.5)} s="THAN EVER." y={810} ink={C.white} max={330} />
    <Confetti f={f} /></Knock></Fill>
);
const Count = ({ f }: S) => (
  <Fill bg={C.mint}><Knock f={f} hits={[0, len(1), len(2)]}><Titles f={f} ink="#c9e5d6" speed={9} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', transform: 'translateY(-50%)', fontVariantNumeric: 'tabular-nums', ...type(620, C.ink) }}>{Math.round(411 * out(f, 0, 30))}</div>
    <Slam f={f} from={len(1)} s="NEW JOBS FOUND IN ONE DAY" y={800} ink={C.red} max={170} width={1560} /><Slam f={f} from={len(2)} s="30 December 2026" y={945} ink={C.ink} max={72} big={1.2} />
  </Knock></Fill>
);
const posts = ["I'm humbled to announce...", 'Agree?', '10 lessons from my morning coffee', 'We are NOT hiring, but...', 'My dog taught me leadership', 'Thoughts?', 'I cried in a meeting today', 'Read that again.'];
const Scroll = ({ f }: S) => {
  const y = 9 * f + 0.32 * f * f;
  return <Fill bg={C.blue}>
    <div style={{ position: 'absolute', left: 560, width: 800, top: 40 - y, display: 'grid', gap: 34, filter: `blur(${Math.min(5, f / 20)}px)` }}>{Array.from({ length: 34 }, (_, i) => <div key={i} style={{ height: 330, borderRadius: 28, background: C.white, padding: 40, boxSizing: 'border-box' }}><div style={{ display: 'flex', gap: 22, alignItems: 'center' }}><div style={{ width: 82, height: 82, borderRadius: 50, background: bits[(i % 4) + (i % 4 > 0 ? 1 : 0)] }} /><div><div style={{ width: 260, height: 22, borderRadius: 9, background: '#b8c1dc' }} /><div style={{ width: 170, height: 16, borderRadius: 9, background: '#dde2f0', marginTop: 14 }} /></div></div><div style={{ ...type(44, C.black), marginTop: 44 }}>{posts[i % posts.length]}</div><div style={{ width: 640, height: 18, borderRadius: 9, background: '#dde2f0', marginTop: 34 }} /></div>)}</div>
    <Knock f={f} hits={[len(1), len(2)]}>
      {f >= len(1) && <Box x={-60} y={345} w={2040} h={560} style={{ background: C.black, transform: `rotate(-4deg) scaleX(${out(f, len(1), 9)})`, transformOrigin: '0 50%' }} />}
      <Slam f={f} from={len(1)} s="DON'T DOOMSCROLL" y={465} ink={C.white} rot={-4} max={210} /><Slam f={f} from={len(2)} s="LINKEDIN." y={665} ink={C.sun} rot={-4} max={240} />
    </Knock></Fill>;
};
const stale = [['Posted 30 days ago', '500+ applicants'], ['Posted 6 weeks ago', 'Reposted 4 times'], ['Posted 2 months ago', 'Still "reviewing"']];
const Stale = ({ f }: S) => (
  <Fill bg={C.red}><Knock f={f} hits={[0, len(1), len(2), len(2.5), len(3)]} size={0.03}>
    <Slam f={f} s="OR APPLY TO" y={170} ink={C.white} max={190} /><Slam f={f} from={len(1)} s="STALE JOBS." y={390} ink={C.sun} max={270} />
    {stale.map(([a, b], i) => { const e = out(f, i * 5, 22), st = len(2 + i * 0.5); return <Box key={i} x={110 + i * 580} y={590} w={540} h={360} style={{ background: C.paper, borderRadius: 30, padding: 44, boxSizing: 'border-box', transform: `translateY(${(1 - e) * 700}px) rotate(${[-3, 2, -2][i]}deg)`, filter: f >= st ? 'grayscale(1)' : undefined }}>
      <div style={{ width: 320, height: 34, borderRadius: 10, background: '#9aa5c9' }} /><div style={{ width: 210, height: 22, borderRadius: 10, background: '#cdd4e6', marginTop: 20 }} /><div style={{ ...type(50, C.ink), marginTop: 50 }}>{a}</div><div style={{ ...type(46, C.red), marginTop: 26 }}>{b}</div>
      {f >= st && <div style={{ position: 'absolute', left: 60, top: 100, padding: '18px 34px 22px', border: `14px solid ${C.black}`, borderRadius: 20, background: '#f7f9fce0', ...type(130, C.black), transform: `rotate(-12deg) scale(${interpolate(out(f, st, 9), [0, 1], [2.2, 1])})` }}>STALE</div>}
    </Box>; })}
  </Knock></Fill>
);
const Person = ({ ink, h = 150 }: { ink: string; h?: number }) => <svg width={h * 0.66} height={h} viewBox="0 0 66 100"><circle cx="33" cy="20" r="18" fill={ink} /><path d="M4 100V72a29 29 0 0 1 58 0v28z" fill={ink} /></svg>;
const Ahead = ({ f }: S) => {
  const go = out(f, len(2), 34), run = f * 1.4;
  return <Fill bg={C.sun}><Knock f={f} hits={[0, len(1), len(2)]}>
    <Slam f={f} s="BE AHEAD" y={190} ink={C.black} max={300} width={1500} /><Slam f={f} from={len(1)} s="OF THE CROWD." y={440} ink={C.black} max={250} width={1500} />
    {Array.from({ length: 48 }, (_, i) => { const r = Math.floor(i / 16), k = i % 16; return <Box key={i} x={-60 + k * 72 + r * 24 + run * 0.3} y={650 + r * 100 - Math.abs(Math.sin(f * 0.22 + i)) * 12} style={{ zIndex: r }}><Person ink={['#e3b325', '#caa01f', '#b18b17'][r]} h={190} /></Box>; })}
    {go > 0 && Array.from({ length: 5 }, (_, i) => <Box key={i} x={1130 + i * 20} y={760 + i * 44} w={(330 - i * 40) * go} h={14} style={{ background: C.white, borderRadius: 9 }} />)}
    <Box x={mix(1010, 1530, go)} y={680 - 60 * Math.sin(Math.PI * go)}><Person ink={C.red} h={340} /></Box>
    {go > 0 && <Box x={mix(1010, 1530, go) + 60} y={800 - 60 * Math.sin(Math.PI * go)} style={{ transform: `rotate(-10deg) scale(${go})` }}><Envelope size={270} flap={C.green} /></Box>}
  </Knock></Fill>;
};
const Site = ({ f }: S) => {
  const e = out(f, 0, 30), z = move(f, len(0.7), 36), tap = len(2), s = mix(0.92, 2.05, z) + 0.9 * interpolate(f, [len(2.35), len(3)], [0, 1], { easing: Easing.in(Easing.cubic), ...clamp });
  const bx = 207 * 1.5, by = 440.5 * 1.5; // middle of the site's Subscribe free button
  const tx = mix(960, bx + 235, z), ty = mix(540, by - 75, z); const c = out(f, len(0.8), len(1.1));
  return <Fill bg={C.green}><AbsoluteFill style={{ perspective: 1800 }}>
    <div style={{ position: 'absolute', width: 1920, height: 1080, borderRadius: 26, overflow: 'hidden', boxShadow: '0 50px 120px #0008', transformOrigin: '0 0', transform: `translate(${960 - tx * s}px, ${540 - ty * s + (1 - e) * 1100}px) rotateX(${(1 - z) * 14 * e}deg) scale(${s})` }}>
      <Img src={staticFile('ui/home.png')} style={{ width: 1920, height: 1080 }} />
      <Ring f={f - tap} x={bx} y={by} /><div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(.62)', transformOrigin: `${bx}px ${by}px` }}><Cursor x={mix(bx + 900, bx + 60, c)} y={mix(by + 500, by, c)} press={hit(f, tap)} /></div>
    </div></AbsoluteFill></Fill>;
};
const Join = ({ f }: S) => {
  const k = 1.9, X = 950, Y = mix(36, -210, move(f, len(3.1), 26)), t0 = len(2), send = len(4), pick = len(1), sent = f >= send + 6; const typed = Math.max(0, Math.min(15, Math.floor((f - t0) / 3)));
  const src = f < pick ? 'd0' : typed ? `t${typed}` : 'd1'; const p1 = [517.6 - 400, 369.5 - 34.3], p2 = [650 - 400, 232 - 34.3], p3 = [560 - 400, 640 - 34.3];
  const a = move(f, len(1.2), 22), b = move(f, len(3.2), 24), c0 = out(f, 4, 24);
  const cx = mix(mix(mix(700, p1[0], c0), p2[0], a), p3[0], b) * k, cy = mix(mix(mix(700, p1[1], c0), p2[1], a), p3[1], b) * k;
  const line = (n: number, from: number, to: number, l1: string, l2: string) => f >= from && f < to && <><Slam key={n} f={f - from} x={90} s={l1} y={420} ink={C.white} width={770} max={230} /><Slam f={f - from} from={6} x={90} s={l2} y={640} ink={C.sun} width={770} max={260} /></>;
  return <Fill bg={C.ink}><Knock f={f} hits={[0, t0, send]} size={0.025}>
    {line(1, 0, t0, 'PICK YOUR', 'ROLES.')}{line(2, t0, send, 'DROP YOUR', 'EMAIL.')}{line(3, send, 9999, 'TAP TO', 'CONFIRM.')}
    <div style={{ position: 'absolute', left: X, top: Y, width: 480 * k, height: 652 * k, transform: `translateY(${(1 - out(f, 0, 18)) * 900}px) rotate(${(1 - out(f, 0, 22)) * 6}deg) scale(${1 - 0.02 * (hit(f, pick) + hit(f, send))})` }}>
      {sent ? <Img src={staticFile('ui/done.png')} style={{ position: 'absolute', top: 465, width: 480 * k, borderRadius: 22, boxShadow: '0 40px 90px #0008', transform: `scale(${interpolate(out(f, send + 6, 12), [0, 1], [1.12, 1])})` }} />
        : <Img src={staticFile(`ui/${src}.png`)} style={{ width: 480 * k, borderRadius: 22, boxShadow: '0 40px 90px #0008' }} />}
      <Ring f={f - pick} x={p1[0] * k} y={p1[1] * k} />{!sent && <Cursor x={cx} y={cy} press={hit(f, pick) + hit(f, send)} />}{!sent && <Ring f={f - send} x={p3[0] * k} y={p3[1] * k} />}
    </div></Knock></Fill>;
};
const Ping = ({ f }: S) => (
  <Fill bg={C.green}><Knock f={f} hits={[0, len(1)]} size={0.05}><Titles f={f} ink="#0fb360" speed={8} />
    <Slam f={f} s="NEW MATCH?" y={230} ink={C.black} max={270} /><Slam f={f} from={len(1)} s="NEW EMAIL." y={840} ink={C.white} max={320} />
    <div style={{ position: 'absolute', left: 310, top: 390, width: 1300, height: 240, borderRadius: 48, background: C.paper, boxShadow: '0 40px 90px #0006', display: 'flex', alignItems: 'center', gap: 44, padding: '0 50px', boxSizing: 'border-box', transform: `translateY(${(1 - out(f, 4, 16)) * -760}px) rotate(${Math.sin(f * 0.9) * 2.4 * hit(f / 4, 4)}deg)` }}>
      <Img src={staticFile('logo.svg')} style={{ width: 142, borderRadius: 34 }} /><div><div style={{ ...type(46, '#5a6694'), display: 'flex', justifyContent: 'space-between', width: 1010 }}><span>Funded & Hiring</span><span>now</span></div><div style={{ ...type(78, C.ink), marginTop: 24, lineHeight: 1.05 }}>5 new jobs for you today</div></div>
    </div></Knock></Fill>
);
// The user's own Gmail, cropped to the message. 2090 x 1160.
const Mail = ({ f }: S) => {
  const half = len(2), z = move(f, len(1.6), 34), w = 1800, k = w / 2090, s = mix(1, 1.62, z), mark = len(2.6);
  const fx = mix(1045, 1010, z) * k, fy = mix(480, 880, z) * k;
  return <Fill bg={C.ink}>
    <div style={{ position: 'absolute', left: 0, top: 250, width: 1920, height: 830, overflow: 'hidden', background: C.paper }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: w, transformOrigin: '0 0', transform: `translate(${960 - fx * s}px, ${415 - fy * s + (1 - out(f, 0, 18)) * 900}px) scale(${s})` }}>
        <Img src={staticFile('ui/gmail.png')} style={{ width: w }} />
        {f >= mark && <Box x={556 * k} y={952 * k} w={600 * k} h={134 * k} style={{ borderRadius: 14, border: `7px solid ${C.green}`, boxSizing: 'border-box', transform: `scale(${1 + 0.1 * hit(f, mark)})` }} />}
      </div></div>
    <Box x={0} y={0} w={1920} h={250} style={{ background: f < half ? C.ink : C.sun }} />
    {f < half ? <Slam f={f} s="THIS LANDS IN YOUR INBOX" y={130} ink={C.white} max={170} /> : <Slam f={f - half} s="BE THE FIRST TO KNOW." y={130} ink={C.black} max={180} />}
  </Fill>;
};
const ROW = { w: 720, h: 156, bx: 40, by: 120, bw: 80, bh: 40 };
const Apply = ({ f, row = ROW }: S & { row?: typeof ROW }) => {
  const k = 1500 / row.w, tap = len(2), c = out(f, 8, len(1.6)); const x = row.bx * k, y = row.by * k;
  return <Fill bg={C.orange}><Knock f={f} hits={[0, len(1), tap]} size={0.04}>
    <Slam f={f} s="APPLY" y={210} ink={C.black} max={330} /><Slam f={f} from={len(1)} s="RIGHT AWAY." y={475} ink={C.white} max={290} />
    <div style={{ position: 'absolute', left: 210, top: 690, width: 1500, height: row.h * k, transform: `translateY(${(1 - out(f, 3, 18)) * 600}px)` }}>
      <div style={{ position: 'absolute', inset: '-24px -44px', background: '#f7f9fc', borderRadius: 40, boxShadow: '0 40px 90px #0006' }} /><Img src={staticFile('ui/row.png')} style={{ position: 'absolute', width: 1500 }} />
      {f >= tap && <Box x={x - (row.bw * k) / 2 - 10} y={y - (row.bh * k) / 2 - 10} w={row.bw * k + 20} h={row.bh * k + 20} style={{ borderRadius: 26, border: `10px solid ${C.green}`, boxSizing: 'border-box', transform: `scale(${1 + 0.15 * hit(f, tap)})` }} />}
      <Ring f={f - tap} x={x} y={y} /><Cursor x={mix(x + 900, x + 60, c)} y={mix(y + 200, y + 6, c)} press={hit(f, tap)} />
    </div></Knock></Fill>;
};
const Word = ({ f, s, bg, ink }: S & { s: string; bg: string; ink: string }) => <Fill bg={bg}><Knock f={f} hits={[0]} size={0.07}><Slam f={f} s={s} y={540} ink={ink} max={620} width={1700} /></Knock></Fill>;
const Build = ({ f }: S) => { const u = f / len(3); return <Fill bg={C.ink}><Titles f={f * (1 + 2 * u)} ink="#26347f" speed={9} /><AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}><div style={{ transform: `rotate(${360 * u * u}deg) scale(${0.6 + 0.5 * out(f, 0, 14) + 9 * u ** 5})` }}><Envelope size={620} flap={C.sun} /></div></AbsoluteFill></Fill>; };
const End = ({ f }: S) => {
  const btn = len(4), e = out(f, 0, 14);
  return <Fill bg={C.ink}><Knock f={f} hits={[0, btn]} size={0.05}>
    {f >= btn && <Confetti f={f - btn} seed="end" n={110} />}
    <div style={{ position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 40, transform: `scale(${interpolate(e, [0, 1], [1.8, 1])})` }}><Img src={staticFile('logo.svg')} style={{ width: 150, borderRadius: 34, boxShadow: '0 0 0 5px #fff' }} /><div style={type(130, C.white)}>Funded & Hiring</div></div>
    <Slam f={f} from={len(1)} s="New jobs, straight to your inbox" y={430} ink={C.white} max={120} width={1640} />
    <Box x={360} y={545} w={1200} h={150} style={{ borderRadius: 34, background: C.mint, display: 'grid', placeItems: 'center', transform: `scale(${out(f, len(2), 12)})`, ...type(fit('fundedandhiring.pages.dev', 1060, 98), C.ink) }}>fundedandhiring.pages.dev</Box>
    {f >= btn && <Box x={560} y={760} w={800} h={180} style={{ borderRadius: 34, background: C.sun, display: 'grid', placeItems: 'center', transform: `scale(${interpolate(out(f, btn, 14), [0, 1], [1.7, 1])})`, ...type(fit('Subscribe free', 640, 118), C.ink) }}>Subscribe free</Box>}
  </Knock></Fill>;
};

const scenes: [number, number, (f: number) => ReactNode][] = [
  [0, 4.5, (f) => <Hook f={f} />], [4.5, 5.5, (f) => <Three f={f} n={3} />], [5.5, 6.5, (f) => <Three f={f} n={2} />], [6.5, 7.5, (f) => <Three f={f} n={1} />],
  [7.5, 12, (f) => <Drop f={f} />], [12, 16, (f) => <Count f={f} />], [16, 20, (f) => <Scroll f={f} />], [20, 24, (f) => <Stale f={f} />], [24, 28, (f) => <Ahead f={f} />],
  [28, 31, (f) => <Site f={f} />], [31, 37, (f) => <Join f={f} />], [37, 39, (f) => <Ping f={f} />], [39, 43, (f) => <Mail f={f} />], [43, 47, (f) => <Apply f={f} />],
  [47, 48, (f) => <Word f={f} s="FREE." bg={C.green} ink={C.black} />], [48, 49, (f) => <Word f={f} s="NO LOGIN." bg={C.orange} ink={C.white} />], [49, 52, (f) => <Build f={f} />], [52, 99, (f) => <End f={f} />],
];
const sfx: [string, number, number][] = [ // file, beat, volume
  ['impact-bass-1', 0, 0.6], ['click', 4.5, 0.8], ['click', 5.5, 0.8], ['click', 6.5, 0.8], ['impact-bass-2', 7.5, 0.8], ['pop', 12, 0.5], ['whoosh-short', 16, 0.6], ['impact-bass-1', 17, 0.5],
  ['impact-bass-1', 22, 0.45], ['impact-bass-1', 22.5, 0.45], ['impact-bass-1', 23, 0.55], ['whoosh-short', 26, 0.7], ['whoosh-short', 28, 0.5], ['click', 30, 1], ['click', 32, 1], ['typing', 33, 0.7], ['click', 35, 1], ['notification', 37.1, 0.9], ['whoosh-short', 39, 0.5], ['pop', 41.6, 0.6], ['click', 45, 1], ['impact-bass-1', 47, 0.5], ['impact-bass-2', 48, 0.5], ['riser', 45.7, 0.35], ['impact-bass-1', 52, 0.8], ['impact-bass-2', 56, 0.8],
];
export const Film = () => {
  const frame = useCurrentFrame(); const [ready, setReady] = useState(false); const [wait] = useState(() => delayRender('fonts'));
  useEffect(() => { Promise.all([['800', 'bricolage-800.ttf'], ['500', 'bricolage-500.ttf']].map(([w, u]) => new FontFace('Bri', `url(${staticFile(u)})`, { weight: w }).load().then((x) => document.fonts.add(x)))).then(() => { setReady(true); continueRender(wait); }); }, [wait]);
  const now = scenes.find(([a, b]) => frame >= at(a) && frame < at(b));
  return <AbsoluteFill>{ready && now?.[2](frame - at(now[0]))}<Audio src={staticFile('music.wav')} volume={0.9} />{sfx.map(([s, b, v], i) => <Sequence key={i} from={at(b)} durationInFrames={s === 'typing' ? 48 : s === 'riser' ? at(52) - at(45.7) : 90}><Audio src={staticFile(`${s}.mp3`)} volume={v} /></Sequence>)}</AbsoluteFill>;
};
