import { loungeTable } from '@/lib/chain';
import { FIXTURES_ENABLED } from '@/lib/data';
import { limited, limits } from '@/lib/rateLimit';
import { ADDRESS_RE } from '@/lib/wrapped';

/** The lounge table an address sits at, read off the realm (TableOf): from 1, or 0 when it has no seat. */
export async function GET(req: Request, { params }: RouteContext<'/api/lounge/[address]'>) {
  const tooMany = limited(req, limits.claim);
  if (tooMany) return tooMany;
  const address = (await params).address.toLowerCase();
  if (!ADDRESS_RE.test(address)) return Response.json({ error: 'invalid address' }, { status: 400 });
  // Fixture mode (dev, e2e) never reaches the chain: tests stub this route.
  if (FIXTURES_ENABLED) return Response.json({ table: 0 });
  try {
    return Response.json({ table: await loungeTable(address) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ error: 'unavailable' }, { status: 503 });
  }
}
