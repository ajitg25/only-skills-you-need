'use client';
import { useState } from 'react';
import { xShareUrl } from '@/lib/share';
import { XLogo } from './XLogo';

type Props = { name: string; summary: string; url: string; compact?: boolean };

export function ShareSkill({ name, summary, url, compact = false }: Props) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');

  // Phones and tablets open their own share menu. Computers copy the link.
  async function share() {
    if ('share' in navigator && matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title: name, text: summary, url });
        return;
      } catch (error) {
        if ((error as Error).name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setState('copied');
    } catch {
      setState('failed');
    }
    setTimeout(() => setState('idle'), 4000);
  }

  const button = (
    <button type="button" className="copy copy-quiet" onClick={share} aria-label={`Share ${name}`}>
      {state !== 'copied' ? 'Share' : compact ? 'Copied' : 'Link copied'}
    </button>
  );
  const status = <span className="sr-only" role="status">{state === 'copied' ? 'Link copied' : ''}</span>;
  const fallback = state === 'failed' && <code className="copy-fallback" role="alert">{url}</code>;
  if (compact) return <div className="copy-compact">{button}{status}{fallback}</div>;
  return (
    <div className="share">
      {button}{status}
      <a className="copy copy-quiet" href={xShareUrl(name, summary, url)} target="_blank" rel="noopener"><XLogo />Post on X</a>
      {fallback}
    </div>
  );
}
