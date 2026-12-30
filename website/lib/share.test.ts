import { expect, test } from 'vitest';
import { xShareUrl } from './share';

test('an X post carries the skill, its own link and the account', () => {
  const { searchParams } = new URL(xShareUrl('humanizer', 'Fixes "AI" text & more.', 'https://skills.ajitgupta.online/humanizer'));
  expect(searchParams.get('text')).toBe('humanizer: Fixes "AI" text & more.');
  expect(searchParams.get('url')).toBe('https://skills.ajitgupta.online/humanizer');
  expect(searchParams.get('via')).toBe('unfiltered_ajit');
});
