import { type CSSProperties, type ReactNode, useEffect, useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame } from 'remotion';
import titles from './titles.json';
import lines from '../public/voice/voice.json';

// 128 BPM. The drop is on beat 7.5 and the last big hit is beat 44.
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
const Slam = ({ f, s, y, ink, from = 0, max = 260, width = 900, rot = 0, big = 1.5, x }: { f: number; s: string; y: number; ink: string; from?: number; max?: number; width?: number; rot?: number; big?: number; x?: number }) =>
  f < from ? null : <div style={{ position: 'absolute', left: x ?? 0, right: x == null ? 0 : undefined, top: y, textAlign: x == null ? 'center' : 'left', transformOrigin: x == null ? '50% 50%' : '0 50%', transform: `translateY(-50%) rotate(${rot}deg) scale(${interpolate(out(f, from, 12), [0, 1], [big, 1])})`, ...type(fit(s, width, max), ink) }}>{s}</div>;
const Knock = ({ f, hits, children, size = 0.045 }: { f: number; hits: number[]; children: ReactNode; size?: number }) => { const k = hits.reduce((a, h) => a + hit(f, h), 0); return <AbsoluteFill style={{ transform: `scale(${1 + size * k}) translate(${Math.sin(f * 2.1) * 10 * k}px, ${Math.cos(f * 2.7) * 10 * k}px)` }}>{children}</AbsoluteFill>; };
/** Rows of real job titles sliding both ways. */
const Titles = ({ f, ink, speed = 6 }: { f: number; ink: string; speed?: number }) => <>{Array.from({ length: 16 }, (_, i) => <div key={i} style={{ position: 'absolute', top: 14 + i * 122, left: (i % 2 ? -1500 : -300) + (i % 2 ? 1 : -1) * f * speed, whiteSpace: 'pre', ...type(92, ink) }}>{Array.from({ length: 6 }, (_, k) => titles[(i * 5 + k) % titles.length]).join('   /   ')}</div>)}</>;
const bits = [C.sun, C.white, C.red, C.ink, C.orange];
const Confetti = ({ f, n = 130, seed = 'a' }: { f: number; n?: number; seed?: string }) => <>{Array.from({ length: n }, (_, i) => {
  const a = random(seed + i) * Math.PI * 2, v = 14 + random(seed + 'v' + i) * 34, d = (1 - Math.exp(-f / 22)) * 22; const s = 16 + random(seed + 's' + i) * 26;
  return <div key={i} style={{ position: 'absolute', left: 540 + Math.cos(a) * v * d, top: 800 + Math.sin(a) * v * d * 1.6 + 0.09 * f * f, width: s, height: s * 0.55, background: bits[i % 5], transform: `rotate(${f * (random('r' + i) * 18 - 9)}deg) scaleY(${Math.cos(f * 0.2 + i)})` }} />;
})}</>;
const Burst = ({ f, x, y, ink, r = 420 }: { f: number; x: number; y: number; ink: string; r?: number }) => f < 0 || f > 50 ? null : <svg style={{ position: 'absolute', left: x - r, top: y - r }} width={r * 2} height={r * 2}>{Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2, e = out(f, 0, 34), s = Math.max(0, out(f, 8, 40)); return <line key={i} x1={r + Math.cos(a) * r * s} y1={r + Math.sin(a) * r * s} x2={r + Math.cos(a) * r * e} y2={r + Math.sin(a) * r * e} stroke={ink} strokeWidth={14} strokeLinecap="round" opacity={s > 0.985 ? 0 : 1} />; })}</svg>;
const Cursor = ({ x, y, press }: { x: number; y: number; press: number }) => <svg width="96" height="110" viewBox="0 0 24 28" style={{ position: 'absolute', left: x - 12, top: y - 8, transformOrigin: '12px 8px', transform: `scale(${1 - 0.28 * press})`, filter: 'drop-shadow(0 8px 10px #0007)' }}><path d="M3 2v20l5.2-4.8 3.6 8 3.6-1.6-3.6-7.8H19z" fill="#080b1c" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" /></svg>;
const Ring = ({ f, x, y }: { f: number; x: number; y: number }) => f < 0 || f > 26 ? null : <Box x={x - 130} y={y - 130} w={260} h={260} style={{ borderRadius: 200, border: `10px solid ${C.green}`, boxSizing: 'border-box', transform: `scale(${out(f, 0, 24)})`, opacity: 1 - f / 26 }} />;
const Envelope = ({ size, flap = C.mint }: { size: number; flap?: string }) => <svg width={size} height={size * 0.7} viewBox="0 0 100 70"><rect x="1.5" y="1.5" width="97" height="67" rx="7" fill="#fff" stroke={C.black} strokeWidth="3" /><path d="M3 5 50 41 97 5" fill={flap} stroke={C.black} strokeWidth="3" strokeLinejoin="round" /></svg>;
type S = { f: number };
// Main words stay between y 250 and 1250, clear of the app's buttons and caption. No web address in any frame.
const lineAt = [0.3, 7.5, 11.5, 17.5, 22, 26, 31.7, 37.2, 40.2]; // the beat each line starts on
const voice = lines.map((l, i) => ({ beat: lineAt[i], seconds: l.seconds }));
/** 0 to 1: how far the music steps back while someone speaks. */
const talking = (f: number) => Math.max(0, ...voice.map((v) => { const s = at(v.beat); return interpolate(f, [s - 6, s + 3, s + v.seconds * 60 - 4, s + v.seconds * 60 + 12], [0, 1, 1, 0], clamp); }));

const Hook = ({ f }: S) => (
  <Fill bg={C.deep}><Knock f={f + 4} hits={[len(1), len(2), len(3)]}>
    <Burst f={f + 9} x={200} y={1250} ink={C.orange} /><Burst f={f - len(1)} x={880} y={1330} ink={C.sun} /><Burst f={f - len(2)} x={260} y={1500} ink={C.green} /><Burst f={f - len(3)} x={820} y={1560} ink={C.orange} />
    <Slam f={f + 20} s="DON'T BE" y={340} ink={C.white} max={250} /><Slam f={f + 20} s="UNEMPLOYED" y={530} ink={C.white} max={250} /><Slam f={f + 20} s="IN" y={740} ink={C.sun} max={200} /><Slam f={f + 20} s="2027" y={1010} ink={C.sun} max={520} width={960} />
  </Knock></Fill>
);
const Three = ({ f, n }: S & { n: number }) => {
  const [bg, ink, ring] = [[C.sun, C.black, '#f0bd1c'], [C.orange, C.white, '#e33d00'], [C.red, C.white, '#a62817']][3 - n];
  const turn = Math.min(1, f / len(1)) * 360;
  return <Fill bg={bg}><AbsoluteFill style={{ background: `conic-gradient(${ring} ${turn}deg, transparent 0)`, transform: 'scale(2.2)' }} /><AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}><div style={{ ...type(1150, ink), transform: `scale(${interpolate(out(f, 0, 12), [0, 1], [1.5, 1])})` }}>{n}</div></AbsoluteFill></Fill>;
};
const Drop = ({ f }: S) => (
  <Fill bg={C.green}><Knock f={f} hits={[0, len(1.5), len(2.5)]} size={0.06}><Titles f={f} ink="#0fb360" />
    <Slam f={f} s="GETTING THE" y={360} ink={C.black} max={190} /><Slam f={f} from={6} s="LATEST JOB" y={530} ink={C.black} max={220} /><Slam f={f} from={len(1.8)} s="IS EASIER" y={780} ink={C.white} max={300} /><Slam f={f} from={len(2.8)} s="THAN EVER." y={1020} ink={C.white} max={300} />
    <Confetti f={f} /></Knock></Fill>
);
const posts = ["I'm humbled to announce...", 'Agree?', '10 lessons from my morning coffee', 'We are NOT hiring, but...', 'My dog taught me leadership', 'Thoughts?', 'I cried in a meeting today', 'Read that again.'];
const Scroll = ({ f }: S) => {
  const y = 14 * f + 0.5 * f * f;
  return <Fill bg={C.blue}>
    <div style={{ position: 'absolute', left: 90, width: 900, top: 60 - y, display: 'grid', gap: 40, filter: `blur(${Math.min(5, f / 16)}px)` }}>{Array.from({ length: 34 }, (_, i) => <div key={i} style={{ height: 400, borderRadius: 34, background: C.white, padding: 48, boxSizing: 'border-box' }}><div style={{ display: 'flex', gap: 26, alignItems: 'center' }}><div style={{ width: 104, height: 104, borderRadius: 60, background: bits[(i % 4) + (i % 4 > 0 ? 1 : 0)] }} /><div><div style={{ width: 330, height: 26, borderRadius: 9, background: '#b8c1dc' }} /><div style={{ width: 210, height: 20, borderRadius: 9, background: '#dde2f0', marginTop: 16 }} /></div></div><div style={{ ...type(52, C.black), marginTop: 56 }}>{posts[i % posts.length]}</div><div style={{ width: 700, height: 22, borderRadius: 9, background: '#dde2f0', marginTop: 40 }} /></div>)}</div>
    <Knock f={f} hits={[0, len(1.6)]}>
      <Box x={-80} y={470} w={1240} h={660} style={{ background: C.black, transform: `rotate(-5deg) scaleX(${out(f, 0, 9)})`, transformOrigin: '0 50%' }} />
      <Slam f={f} from={5} s="STOP" y={600} ink={C.white} rot={-5} max={230} /><Slam f={f} from={len(0.6)} s="DOOMSCROLLING" y={790} ink={C.white} rot={-5} max={230} width={930} /><Slam f={f} from={len(1.6)} s="LINKEDIN." y={980} ink={C.sun} rot={-5} max={240} />
    </Knock></Fill>;
};
const stale = [['Posted 30 days ago', '500+ applicants'], ['Posted 6 weeks ago', 'Reposted 4 times'], ['Posted 2 months ago', 'Still "reviewing"']];
const Stale = ({ f }: S) => (
  <Fill bg={C.red}><Knock f={f} hits={[0, len(1), len(1.8), len(2.2), len(2.6)]} size={0.03}>
    <Slam f={f} s="STOP APPLYING TO" y={330} ink={C.white} max={190} /><Slam f={f} from={len(1)} s="STALE JOBS." y={500} ink={C.sun} max={270} />
    {stale.map(([a, b], i) => { const e = out(f, i * 4, 20), st = len(1.8 + i * 0.4); return <Box key={i} x={130} y={660 + i * 330} w={820} h={290} style={{ background: C.paper, borderRadius: 34, padding: 44, boxSizing: 'border-box', transform: `translateX(${(1 - e) * (i % 2 ? -1100 : 1100)}px) rotate(${[-2, 2, -2][i]}deg)`, filter: f >= st ? 'grayscale(1)' : undefined }}>
      <div style={{ width: 420, height: 36, borderRadius: 10, background: '#9aa5c9' }} /><div style={{ ...type(66, C.ink), marginTop: 40 }}>{a}</div><div style={{ ...type(58, C.red), marginTop: 22 }}>{b}</div>
      {f >= st && <div style={{ position: 'absolute', left: 230, top: 50, padding: '18px 40px 24px', border: `15px solid ${C.black}`, borderRadius: 22, background: '#f7f9fce0', ...type(150, C.black), transform: `rotate(-10deg) scale(${interpolate(out(f, st, 9), [0, 1], [2.2, 1])})` }}>STALE</div>}
    </Box>; })}
  </Knock></Fill>
);
const Person = ({ ink, h = 150 }: { ink: string; h?: number }) => <svg width={h * 0.66} height={h} viewBox="0 0 66 100"><circle cx="33" cy="20" r="18" fill={ink} /><path d="M4 100V72a29 29 0 0 1 58 0v28z" fill={ink} /></svg>;
const Ahead = ({ f }: S) => {
  const go = out(f, len(1), 34);
  return <Fill bg={C.sun}><Knock f={f} hits={[0, len(0.5), len(1)]}>
    <Slam f={f} s="GET AHEAD" y={350} ink={C.black} max={300} /><Slam f={f} from={len(0.5)} s="OF THE CROWD." y={540} ink={C.black} max={250} />
    {Array.from({ length: 50 }, (_, i) => { const r = Math.floor(i / 10), k = i % 10; return <Box key={i} x={-50 + k * 118 + (r % 2) * 55} y={1190 + r * 145 - Math.abs(Math.sin(f * 0.22 + i)) * 14} style={{ zIndex: r }}><Person ink={['#e3b325', '#d5a920', '#c69d1e', '#b8901b', '#a88318'][r]} h={260} /></Box>; })}
    {go > 0 && Array.from({ length: 5 }, (_, i) => <Box key={i} x={400 + i * 66} y={1130} w={16} h={(230 - Math.abs(i - 2) * 50) * go} style={{ background: C.white, borderRadius: 9 }} />)}
    <Box x={430} y={mix(1080, 720, go)}><Person ink={C.red} h={360} /></Box>
    {go > 0 && <Box x={500} y={mix(1080, 720, go) + 130} style={{ transform: `rotate(-10deg) scale(${go})` }}><Envelope size={330} flap={C.green} /></Box>}
  </Knock></Fill>;
};
const K = 1080 / 390; // site pixels to film pixels
const Site = ({ f }: S) => {
  const e = out(f, 0, 22), tap = len(1.3), z = move(f, len(0.25), 28), s = mix(0.94, 1.06, z) + 0.7 * interpolate(f, [len(1.6), len(2)], [0, 1], { easing: Easing.in(Easing.cubic), ...clamp });
  const bx = 195 * K, by = 486 * K, c = out(f, 6, len(0.9));
  return <Fill bg={C.green}><div style={{ position: 'absolute', left: 0, top: -210, width: 1080, height: 844 * K, borderRadius: 60, overflow: 'hidden', transformOrigin: `${bx}px ${by}px`, transform: `translateY(${(1 - e) * 1900}px) scale(${s})` }}>
    <Img src={staticFile('ui/home.png')} style={{ width: 1080 }} /><Ring f={f - tap} x={bx} y={by} /><Finger x={bx + 120} y={mix(by + 700, by + 10, c)} press={hit(f, tap)} /></div></Fill>;
};
const Finger = ({ x, y, press }: { x: number; y: number; press: number }) => <Box x={x - 65} y={y - 65} w={130} h={130} style={{ borderRadius: 80, background: '#080b1c66', border: `8px solid ${C.white}`, boxSizing: 'border-box', transform: `scale(${1 - 0.3 * press})`, boxShadow: '0 12px 26px #0006' }} />;
const Join = ({ f }: S) => {
  const k = 920 / 352, pick = len(0.8), t0 = len(1.6), send = len(3.4), typed = Math.max(0, Math.min(15, Math.floor((f - t0) / 2))), sent = f >= send + 6;
  const src = f < pick ? 'd0' : typed ? `t${typed}` : 'd1'; const p1 = [136.3 - 19, 438.5 - 79.2], p2 = [230 - 19, 301 - 79.2], p3 = [134 - 19, 716 - 79.2];
  const a = move(f, len(0.95), 18), b = move(f, len(2.7), 20), c0 = out(f, 0, 18); const px = mix(mix(p1[0], p2[0], a), p3[0], b) * k, py = mix(mix(mix(620, p1[1], c0), p2[1], a), p3[1], b) * k; const top = mix(560, 30, b);
  const say = (from: number, to: number, l1: string, l2: string) => f >= from && f < to && <><Slam f={f - from} s={l1} y={320} ink={C.white} max={180} width={860} /><Slam f={f - from} from={4} s={l2} y={478} ink={C.sun} max={210} width={860} /></>;
  return <Fill bg={C.ink}><Knock f={f} hits={[0, t0, send]} size={0.025}>
    <div style={{ position: 'absolute', left: 80, top: top + (1 - out(f, 0, 16)) * 1500, width: 920, height: 685.5 * k, transform: `scale(${1 - 0.02 * (hit(f, pick) + hit(f, send))})` }}>
      {!sent && <Img src={staticFile(`ui/${src}.png`)} style={{ width: 920, borderRadius: 36, boxShadow: '0 40px 90px #0008' }} />}<Ring f={f - pick} x={p1[0] * k} y={p1[1] * k} />{!sent && <Finger x={px + 40} y={py + 12} press={hit(f, pick) + hit(f, send)} />}
    </div>
    <Box x={0} y={0} w={1080} h={590} style={{ background: C.ink }} />
    {say(0, t0, 'CHOOSE YOUR', 'ROLES.')}{say(t0, send, 'DROP YOUR', 'EMAIL.')}{say(send, 9999, 'TAP TO', 'CONFIRM.')}
    {sent && <Img src={staticFile('ui/done.png')} style={{ position: 'absolute', left: 80, top: 690, width: 920, borderRadius: 36, transform: `scale(${interpolate(out(f, send + 6, 12), [0, 1], [1.12, 1])})` }} />}
  </Knock></Fill>;
};
const Ping = ({ f }: S) => (
  <Fill bg={C.green}><Knock f={f} hits={[0, len(1.2)]} size={0.05}><Titles f={f} ink="#0fb360" speed={8} />
    <Slam f={f} s="NEW MATCH?" y={400} ink={C.black} max={270} /><Slam f={f} from={len(1.2)} s="NEW EMAIL." y={1080} ink={C.white} max={270} />
    <div style={{ position: 'absolute', left: 60, top: 600, width: 960, height: 270, borderRadius: 56, background: C.paper, boxShadow: '0 40px 90px #0006', display: 'flex', alignItems: 'center', gap: 36, padding: '0 44px', boxSizing: 'border-box', transform: `translateY(${(1 - out(f, 3, 15)) * -1000}px) rotate(${Math.sin(f * 0.9) * 2.4 * hit(f / 4, 4)}deg)` }}>
      <Img src={staticFile('logo.svg')} style={{ width: 150, borderRadius: 36 }} /><div><div style={{ ...type(44, '#5a6694'), display: 'flex', justifyContent: 'space-between', width: 680 }}><span>Funded & Hiring</span><span>now</span></div><div style={{ ...type(66, C.ink), marginTop: 26, lineHeight: 1.05 }}>5 new jobs for you</div></div>
    </div></Knock></Fill>
);
// The user's own email, cropped so that no address shows. 1130 x 944.
const Mail = ({ f, half }: S & { half: number }) => {
  const z = move(f, half - 14, 28), w = 1080, k = w / 1130, s = mix(1.42, 1.82, z), mark = half + len(0.7);
  return <Fill bg={C.paper}>
    <div style={{ position: 'absolute', left: 0, top: 620, width: 1080, height: 1300, overflow: 'hidden', background: '#f8faff' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: w, transformOrigin: '0 0', transform: `translate(${mix(16, 6, z)}px, ${mix(30, -830, z) + (1 - out(f, 0, 18)) * 1300}px) scale(${s})` }}><Img src={staticFile('ui/mail.png')} style={{ width: w }} />
        {f >= mark && <Box x={16 * k} y={718 * k} w={600 * k} h={138 * k} style={{ borderRadius: 16, border: `7px solid ${C.green}`, boxSizing: 'border-box', transform: `scale(${1 + 0.1 * hit(f, mark)})` }} />}</div></div>
    <Box x={0} y={0} w={1080} h={620} style={{ background: f < half ? C.ink : C.sun }} />
    {f < half ? <><Slam f={f} s="IT LANDS IN" y={330} ink={C.white} max={190} /><Slam f={f} from={6} s="YOUR INBOX." y={490} ink={C.sun} max={210} /></> : <><Slam f={f - half} s="BE THE FIRST" y={330} ink={C.black} max={200} /><Slam f={f - half} from={6} s="TO KNOW." y={490} ink={C.black} max={220} /></>}
  </Fill>;
};
const Apply = ({ f }: S) => {
  const k = 900 / 350, tap = len(1.6), c = out(f, 4, len(1.3)), x = 40 * k, y = 120 * k;
  return <Fill bg={C.orange}><Knock f={f} hits={[0, len(0.6), tap]} size={0.04}><Titles f={f} ink="#ea3f00" speed={8} />
    <Slam f={f} s="APPLY" y={360} ink={C.black} max={340} /><Slam f={f} from={len(0.6)} s="RIGHT AWAY." y={590} ink={C.white} max={270} />
    <div style={{ position: 'absolute', left: 90, top: 780, width: 900, height: 157 * k, transform: `translateY(${(1 - out(f, 2, 16)) * 1200}px)` }}>
      <div style={{ position: 'absolute', inset: '-20px -40px -26px', background: '#f7f9fc', borderRadius: 44, boxShadow: '0 40px 90px #0006' }} /><Img src={staticFile('ui/row.png')} style={{ position: 'absolute', width: 900 }} />
      {f >= tap && <Box x={-9} y={100 * k - 9} w={80 * k + 18} h={40 * k + 18} style={{ borderRadius: 28, border: `10px solid ${C.green}`, boxSizing: 'border-box', transform: `scale(${1 + 0.15 * hit(f, tap)})` }} />}
      <Ring f={f - tap} x={x} y={y} /><Finger x={mix(x + 700, x + 90, c)} y={mix(y + 500, y + 30, c)} press={hit(f, tap)} />
    </div></Knock></Fill>;
};
const Word = ({ f, s, bg, ink }: S & { s: string; bg: string; ink: string }) => <Fill bg={bg}><Knock f={f} hits={[0]} size={0.07}><Slam f={f} s={s} y={760} ink={ink} max={460} width={920} /></Knock></Fill>;
const End = ({ f, hitAt }: S & { hitAt: number }) => {
  const t = len(2.1), letters = Math.max(0, Math.min(3, Math.floor((f - t) / 8) + 1)), sent = f >= hitAt;
  return <Fill bg={C.ink}><Titles f={f} ink="#223077" speed={3} /><Knock f={f} hits={[0, len(1.15), hitAt]} size={0.05}>
    {sent && <Confetti f={f - hitAt} seed="end" n={120} />}
    <Slam f={f} s="COMMENT" y={350} ink={C.white} max={210} /><Slam f={f} from={len(1.15)} s="JOB" y={660} ink={C.sun} max={520} width={900} big={2} />
    <div style={{ position: 'absolute', left: 90, top: 930, width: 880, height: 150, borderRadius: 80, background: C.white, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px 0 56px', boxSizing: 'border-box', transform: `scale(${out(f, len(1.5), 12)})` }}>
      <div style={type(76, letters ? C.black : '#9aa3bd')}>{letters ? 'JOB'.slice(0, letters) : 'Add a comment'}{f >= t && Math.floor(f / 16) % 2 === 0 && !sent ? '|' : ''}</div>
      <div style={{ width: 106, height: 106, borderRadius: 60, background: sent ? C.green : C.blue, display: 'grid', placeItems: 'center' }}><svg width="58" height="58" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d={sent ? 'M4 12.5 10 18 20 6.500' : 'M12 20V4M5 11l7-7 7 7'} /></svg></div>
    </div>
    <Slam f={f} from={len(3.1)} s="TO GET THE LINK" y={1190} ink={C.white} max={130} width={800} />
    <Box x={400} y={1330 + Math.abs(Math.sin(f * 0.09)) * 36} style={{ transform: `scale(${out(f, len(3.1), 12)})` }}><svg width="280" height="280" viewBox="0 0 24 24" fill="none" stroke={C.sun} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v17M5 13l7 7 7-7" /></svg></Box>
  </Knock></Fill>;
};
const B = { drop: 7.5, scroll: 11.5, stale: 14.4, ahead: 17.5, site: 20, join: 22, ping: 26, mail: 28.5, first: 31.7, apply: 34, free: 37.2, login: 38.5, end: 40.2, last: 44 };
const scenes: [number, number, (f: number) => ReactNode][] = [
  [0, 4.5, (f) => <Hook f={f} />], [4.5, 5.5, (f) => <Three f={f} n={3} />], [5.5, 6.5, (f) => <Three f={f} n={2} />], [6.5, B.drop, (f) => <Three f={f} n={1} />],
  [B.drop, B.scroll, (f) => <Drop f={f} />], [B.scroll, B.stale, (f) => <Scroll f={f} />], [B.stale, B.ahead, (f) => <Stale f={f} />], [B.ahead, B.site, (f) => <Ahead f={f} />], [B.site, B.join, (f) => <Site f={f} />], [B.join, B.ping, (f) => <Join f={f} />],
  [B.ping, B.mail, (f) => <Ping f={f} />], [B.mail, B.apply, (f) => <Mail f={f} half={at(B.first) - at(B.mail)} />], [B.apply, B.free, (f) => <Apply f={f} />], [B.free, B.login, (f) => <Word f={f} s="FREE." bg={C.green} ink={C.black} />], [B.login, B.end, (f) => <Word f={f} s="NO LOGIN." bg={C.orange} ink={C.white} />], [B.end, 99, (f) => <End f={f} hitAt={at(B.last) - at(B.end)} />],
];
const sfx: [string, number, number][] = [ // file, beat, volume
  ['click', 4.5, 0.8], ['click', 5.5, 0.8], ['click', 6.5, 0.8], ['impact-bass-2', B.drop, 0.7], ['whoosh-short', B.scroll, 0.4], ['impact-bass-1', B.stale + 1.8, 0.35], ['impact-bass-1', B.stale + 2.2, 0.35], ['impact-bass-1', B.stale + 2.6, 0.35], ['whoosh-short', B.ahead + 1, 0.5],
  ['whoosh-short', B.site, 0.4], ['click', B.site + 1.3, 0.9], ['click', B.join + 0.8, 0.9], ['typing', B.join + 1.6, 0.4], ['click', B.join + 3.4, 0.9], ['notification', B.ping + 0.1, 0.7], ['pop', B.first + 0.7, 0.5], ['click', B.apply + 1.6, 0.9], ['impact-bass-1', B.free, 0.4], ['impact-bass-2', B.login, 0.4], ['impact-bass-1', B.end, 0.5], ['typing', B.end + 2.1, 0.4], ['impact-bass-2', B.last, 0.7],
];
export const Reel = () => {
  const frame = useCurrentFrame(); const [ready, setReady] = useState(false); const [wait] = useState(() => delayRender('fonts'));
  useEffect(() => { Promise.all([['800', 'bricolage-800.ttf'], ['500', 'bricolage-500.ttf']].map(([w, u]) => new FontFace('Bri', `url(${staticFile(u)})`, { weight: w }).load().then((x) => document.fonts.add(x)))).then(() => { setReady(true); continueRender(wait); }); }, [wait]);
  const now = scenes.find(([a, b]) => frame >= at(a) && frame < at(b));
  return <AbsoluteFill>{ready && now?.[2](frame - at(now[0]))}<Audio src={staticFile('music.wav')} volume={(f) => 0.9 - 0.52 * talking(f)} />{voice.map((v, i) => <Sequence key={`v${i}`} from={at(v.beat)}><Audio src={staticFile(`voice/0${i + 1}.wav`)} volume={1} /></Sequence>)}{sfx.map(([s, b, v], i) => <Sequence key={i} from={at(b)} durationInFrames={s === 'typing' ? 48 : 90}><Audio src={staticFile(`${s}.mp3`)} volume={v} /></Sequence>)}</AbsoluteFill>;
};
