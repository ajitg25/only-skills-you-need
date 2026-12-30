import { beforeEach, expect, test, vi } from 'vitest';

const sql = vi.fn();
vi.mock('@neondatabase/serverless', () => ({ neon: () => sql }));
import { GET, POST } from './route';

const post = (headers: Record<string, string>) => POST(new Request('https://skills.ajitgupta.online/api/visits', { method: 'POST', headers }));
const person = { 'sec-fetch-site': 'same-origin', 'user-agent': 'Mozilla/5.0 Safari/605' };

beforeEach(() => { sql.mockReset(); vi.stubEnv('DATABASE_URL', 'postgres://test'); });

test('a visit adds one and returns the total', async () => {
  sql.mockResolvedValue([{ total: '42' }]);
  const res = await post(person);
  expect(await res.json()).toEqual({ total: 42 });
  expect(sql.mock.calls[0][0].join('')).toMatch(/total = visits.total \+ 1/);
  expect(res.headers.get('cache-control')).toBe('no-store');
});
test('bots and other sites are not counted', async () => {
  expect((await post({ ...person, 'user-agent': 'Googlebot/2.1' })).status).toBe(403);
  expect((await post({ ...person, 'sec-fetch-site': 'cross-site' })).status).toBe(403);
  expect(sql).not.toHaveBeenCalled();
});
test('reading the total does not add to it', async () => {
  sql.mockResolvedValue([{ total: '42' }]);
  expect(await (await GET()).json()).toEqual({ total: 42 });
  expect(sql.mock.calls[0][0].join('')).not.toMatch(/insert|update/i);
});
test('a database problem gives 503, not a wrong number', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  sql.mockRejectedValue(new Error('down'));
  expect((await GET()).status).toBe(503);
  expect((await post(person)).status).toBe(503);
  vi.stubEnv('DATABASE_URL', '');
  expect((await GET()).status).toBe(503);
});
