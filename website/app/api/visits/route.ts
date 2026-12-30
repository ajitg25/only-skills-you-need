import { neon } from '@neondatabase/serverless';

export const dynamic = 'force-dynamic';

const BOTS = /bot|crawl|spider|slurp|headless|preview|lighthouse/i;

async function respond(query: (sql: ReturnType<typeof neon>) => Promise<unknown>, cache: string) {
  const url = process.env.DATABASE_URL;
  if (!url) return Response.json({ error: 'Visit count unavailable' }, { status: 503 });
  try {
    const rows = (await query(neon(url))) as { total: string }[];
    return Response.json({ total: Number(rows[0]?.total ?? 0) }, { headers: { 'Cache-Control': cache } });
  } catch (error) {
    console.error('Visit count failed', error);
    return Response.json({ error: 'Visit count unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}

export function GET() {
  return respond((sql) => sql`select total from visits where id = 1`, 'public, s-maxage=60');
}

// Adds one visit. The browser calls this once per session.
export async function POST(request: Request) {
  if (request.headers.get('sec-fetch-site') !== 'same-origin' || BOTS.test(request.headers.get('user-agent') ?? '')) {
    return Response.json({ error: 'Not counted' }, { status: 403 });
  }
  return respond(
    (sql) => sql`insert into visits (id, total) values (1, 1) on conflict (id) do update set total = visits.total + 1 returning total`,
    'no-store',
  );
}
