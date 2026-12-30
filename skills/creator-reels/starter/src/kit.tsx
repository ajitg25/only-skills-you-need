import { type CSSProperties, type ReactNode, useEffect, useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';

export const FPS = 60;
/** beats(140)(8) is the frame of beat 8. Put every cut on one. */
export const beats = (bpm: number) => (beat: number) => Math.round((beat * 60 * FPS) / bpm);

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const enter = (f: number, start: number, length: number) => interpolate(f, [start, start + length], [0, 1], { easing: Easing.bezier(0.16, 1, 0.3, 1), ...clamp });
export const travel = (f: number, start: number, length: number) => interpolate(f, [start, start + length], [0, 1], { easing: Easing.bezier(0.77, 0, 0.175, 1), ...clamp });
export const hit = (f: number, start = 0) => (f < start ? 0 : Math.exp(-(f - start) / 5));

export const type = (size: number, ink: string): CSSProperties => ({ fontFamily: 'Reel', fontWeight: 800, fontSize: size, lineHeight: 0.92, letterSpacing: '-0.035em', whiteSpace: 'nowrap', color: ink });
let pen: CanvasRenderingContext2D | null = null;
/** The largest size, up to max, at which the text fits the width. */
export const fit = (text: string, width: number, max: number) => {
  pen ??= document.createElement('canvas').getContext('2d')!;
  pen.font = '800 100px Reel';
  return Math.min(max, (width / (pen.measureText(text).width * 0.965)) * 100);
};

export const Fill = ({ bg, children }: { bg: string; children?: ReactNode }) => <AbsoluteFill style={{ background: bg, overflow: 'hidden' }}>{children}</AbsoluteFill>;

type SlamProps = { f: number; text: string; y: number; ink: string; from?: number; max?: number; width?: number; tilt?: number; start?: number };
/** One big line that slams in on frame `from` and then stays still. */
export const Slam = ({ f, text, y, ink, from = 0, max = 330, width = 920, tilt = 0, start = 1.5 }: SlamProps) =>
  f < from ? null : (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', transform: `translateY(-50%) rotate(${tilt}deg) scale(${interpolate(enter(f, from, 12), [0, 1], [start, 1])})`, ...type(fit(text, width, max), ink) }}>{text}</div>
  );

/** Knocks everything inside it on each frame listed in `hits`. */
export const Knock = ({ f, hits, size = 0.05, children }: { f: number; hits: number[]; size?: number; children: ReactNode }) => {
  const k = hits.reduce((sum, h) => sum + hit(f, h), 0);
  return <AbsoluteFill style={{ transform: `scale(${1 + size * k}) translate(${Math.sin(f * 2.1) * 9 * k}px, ${Math.cos(f * 2.7) * 9 * k}px)` }}>{children}</AbsoluteFill>;
};

/** Rows of one symbol sliding both ways. Use a tint close to the background. */
export const Wall = ({ f, symbol, ink, speed = 5, top = -60 }: { f: number; symbol: string; ink: string; speed?: number; top?: number }) => (
  <>
    {Array.from({ length: Math.ceil((1920 - top) / 300) }, (_, i) => (
      <div key={i} style={{ position: 'absolute', top: top + i * 300, left: -700 + (i % 2 ? 1 : -1) * f * speed, whiteSpace: 'pre', ...type(330, ink) }}>{`${symbol} `.repeat(12)}</div>
    ))}
  </>
);

export type Scene = [from: number, to: number, draw: (f: number) => ReactNode]; // in frames; f counts from the scene's start
export type Sound = [file: string, at: number, volume: number];
/** Plays the cut list with public/font.ttf, the music and the effects. */
export const Reel = ({ scenes, music, sounds = [] }: { scenes: Scene[]; music?: string; sounds?: Sound[] }) => {
  const frame = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [wait] = useState(() => delayRender('font'));
  useEffect(() => {
    new FontFace('Reel', `url(${staticFile('font.ttf')})`, { weight: '800' }).load().then((face) => {
      document.fonts.add(face);
      setReady(true);
      continueRender(wait);
    });
  }, [wait]);
  const now = scenes.find(([from, to]) => frame >= from && frame < to);
  return (
    <AbsoluteFill>
      {ready && now?.[2](frame - now[0])}
      {music && <Audio src={staticFile(music)} volume={0.95} />}
      {sounds.map(([file, at, volume], i) => <Sequence key={i} from={at} durationInFrames={90}><Audio src={staticFile(file)} volume={volume} /></Sequence>)}
    </AbsoluteFill>
  );
};
