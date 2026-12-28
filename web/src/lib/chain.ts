import 'server-only';
import { cacheLife } from 'next/cache';
import { CONFIG } from './config';
import { qevalString } from './yearbook';

/** The lounge table an address sits at (the lounge's TableOf), from 1; 0 at the bar or not there. */
export async function loungeTable(address: string): Promise<number> {
  const expr = `${CONFIG.YEARBOOK.LOUNGE_PATH}.TableOf(${JSON.stringify(address)})`;
  const res = await fetch(CONFIG.YEARBOOK.RPC_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'abci_query', params: { path: 'vm/qeval', data: Buffer.from(expr).toString('base64') } }),
    signal: AbortSignal.timeout(5000),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`rpc ${res.status}`);
  const r = (await res.json())?.result?.response?.ResponseBase;
  if (!r || r.Error) throw new Error('rpc query failed');
  const m = /^\((\d+) int\)/.exec(Buffer.from(r.Data ?? '', 'base64').toString().trim());
  return m ? Number(m[1]) : 0;
}

/** The persona an address signed the season's yearbook with (the realm's PersonaOf), or null. */
export async function signedPersona(season: string, address: string): Promise<string | null> {
  const expr = `${CONFIG.YEARBOOK.REALM_PATH}.PersonaOf(${JSON.stringify(season)}, ${JSON.stringify(address)})`;
  const res = await fetch(CONFIG.YEARBOOK.RPC_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'abci_query', params: { path: 'vm/qeval', data: Buffer.from(expr).toString('base64') } }),
    signal: AbortSignal.timeout(5000),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`rpc ${res.status}`);
  const r = (await res.json())?.result?.response?.ResponseBase;
  if (!r || r.Error) throw new Error('rpc query failed');
  return qevalString(Buffer.from(r.Data ?? '', 'base64').toString()) || null;
}

/**
 * Whether the chain restricts GNOT transfers now (its bank's restricted_denoms, set by GovDAO). Fees and
 * storage deposits still work then, but a deposit that would come back, as when a signature is taken
 * back, goes to the chain's fee collector instead of the signer (gno.land/pkg/sdk/vm/keeper.go).
 */
async function restrictedDenoms(): Promise<string[]> {
  'use cache';
  cacheLife('minutes');
  const res = await fetch(CONFIG.YEARBOOK.RPC_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'abci_query', params: { path: 'params/bank:p:restricted_denoms', data: '' } }),
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`rpc ${res.status}`);
  const r = (await res.json())?.result?.response?.ResponseBase;
  if (!r || r.Error) throw new Error('rpc query failed');
  const list: unknown = JSON.parse(Buffer.from(r.Data ?? '', 'base64').toString() || '[]');
  return Array.isArray(list) ? list.map(String) : [];
}
/** Whether a deposit isn't returned now; false when the chain can't be asked. */
export const depositsHeld = () => restrictedDenoms().then((d) => d.includes('ugnot'), () => false);

/** How many addresses have signed the season's yearbook, read off the realm's season page; null when it can't be read. */
export async function yearbookSigners(season: string): Promise<number | null> {
  'use cache';
  cacheLife('minutes');
  try {
    const res = await fetch(CONFIG.YEARBOOK.RPC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'abci_query', params: { path: 'vm/qrender', data: Buffer.from(`${CONFIG.YEARBOOK.REALM_PATH}:${season}`).toString('base64') } }),
      signal: AbortSignal.timeout(5000),
    });
    const r = (await res.json())?.result?.response?.ResponseBase;
    if (!r || r.Error) return null;
    const m = /signers: (\d+)/.exec(Buffer.from(r.Data ?? '', 'base64').toString());
    return m ? Number(m[1]) : null;
  } catch {
    return null;
  }
}
