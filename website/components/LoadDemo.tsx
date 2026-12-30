'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { HUES } from '@/lib/colors';
import { Sigil } from './Sigil';

export type Demo = { request: string; name: string; category: string; steps: string[]; words: number };

export function LoadDemo({ demos }: { demos: Demo[] }) {
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(99); // Everything is visible until the animation starts.
  const ref = useRef<HTMLDivElement>(null);
  const demo = demos[index];

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      setShown(0);
      timer = setInterval(() => setShown((n) => {
        if (n > demo.steps.length + 2) clearInterval(timer);
        return n + 1;
      }), 330);
    }, { threshold: 0.35 });
    seen.observe(ref.current!);
    return () => { seen.disconnect(); clearInterval(timer); };
  }, [demo]);

  return (
    <section className="load" aria-labelledby="load-title" ref={ref}>
      <div className="load-copy">
        <h2 id="load-title">It reads the skill. Then it does the job.</h2>
        <p>A skill is a file of detailed instructions. Your agent opens the right one when a task needs it. Pick a request to see what it reads.</p>
        <div className="load-picks">
          {demos.map((item, i) => (
            <button key={item.name} type="button" aria-pressed={i === index} onClick={() => { setIndex(i); setShown(0); }}>{item.request}</button>
          ))}
        </div>
      </div>
      <div className="trace" style={{ '--hue': HUES[demo.category] } as React.CSSProperties}>
        <p className="trace-you">{demo.request}</p>
        <div className={`trace-skill ${shown >= 1 ? 'on' : ''}`}>
          <Sigil key={demo.name} name={demo.name} />
          <div><strong>{demo.name}</strong><span>{demo.words.toLocaleString('en')} words of instructions</span></div>
        </div>
        <ol>
          {demo.steps.map((step, i) => <li key={step} className={shown >= i + 2 ? 'on' : ''}>{step}</li>)}
        </ol>
        <Link href={`/${demo.name}`}>Read the full skill</Link>
      </div>
    </section>
  );
}
