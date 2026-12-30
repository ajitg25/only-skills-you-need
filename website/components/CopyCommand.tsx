'use client';
import { useState } from 'react';

type Props = { command: string; label: string; compact?: boolean };

export function CopyCommand({ command, label, compact = false }: Props) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setState('copied');
    } catch {
      setState('failed');
    }
    setTimeout(() => setState('idle'), 4000);
  }

  const button = (
    <button type="button" className={compact ? 'copy copy-quiet' : 'copy'} onClick={copy} aria-label={label}>
      {state === 'copied' ? 'Copied' : compact ? 'Copy command' : 'Copy'}
    </button>
  );
  const status = (
    <span className="sr-only" role="status">{state === 'copied' ? 'Command copied' : ''}</span>
  );
  // If the browser blocks copying, show the command so it can be selected by hand.
  if (compact) {
    return (
      <div className="copy-compact">
        {button}{status}
        {state === 'failed' && <code className="copy-fallback" role="alert">{command}</code>}
      </div>
    );
  }
  return (
    <div>
      <div className="command"><code tabIndex={0}>{command}</code>{button}{status}</div>
      {state === 'failed' && <p className="copy-error" role="alert">Your browser blocked copying. Select the command instead.</p>}
    </div>
  );
}
