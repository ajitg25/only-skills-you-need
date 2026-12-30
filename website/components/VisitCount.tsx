'use client';
import { useEffect, useState } from 'react';

const KEY = 'visit-counted';
let request: Promise<number | null> | undefined;

// Counts one visit per browser session, however many pages are opened.
async function load(): Promise<number | null> {
  let counted = false;
  try { counted = sessionStorage.getItem(KEY) === '1'; } catch { /* storage is blocked */ }
  try {
    const res = await fetch('/api/visits', { method: counted ? 'GET' : 'POST' });
    if (!res.ok) return null;
    if (!counted) try { sessionStorage.setItem(KEY, '1'); } catch { /* storage is blocked */ }
    return (await res.json()).total;
  } catch {
    return null;
  }
}

export function VisitCount() {
  const [total, setTotal] = useState<number | null>(null);
  useEffect(() => { (request ??= load()).then(setTotal); }, []);
  if (!total) return null;
  return <p className="visits"><strong>{total.toLocaleString('en')}</strong> {total === 1 ? 'visit' : 'visits'} so far</p>;
}
