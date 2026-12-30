export function xShareUrl(name: string, summary: string, url: string): string {
  const query = new URLSearchParams({ text: `${name}: ${summary}`, url, via: 'unfiltered_ajit' });
  return `https://x.com/intent/tweet?${query}`;
}
