import type { NextFetchEvent, NextRequest } from 'next/server';

// Counts page views: each page request is handed to the api, which keeps only per-day totals
// (api/stats.go). The browser gets no cookie and no script; nothing is awaited, so a slow or
// missing api never delays a page.
const API_URL = process.env.WRAPPED_API_URL ?? 'http://localhost:8080';

const ADDRESS = /^g1[02-9ac-hj-np-z]{38}$/;

/** The page's kind, and the address for a recap. */
export function classify(path: string): { kind: string; address?: string } {
  const [a, b] = path.split('/').filter(Boolean);
  if (!a) return { kind: 'home' };
  if (a === 'personas' || a === 'season' || a === 'privacy' || a === 'sample') return { kind: a };
  if (/^s\d+$/.test(a)) {
    if (b === 's') return { kind: 'share' };
    if (b === 'wallets') return { kind: 'wallets' };
    if (b === 'compare') return { kind: 'compare' };
    if (b && ADDRESS.test(b.toLowerCase())) return { kind: 'recap', address: b.toLowerCase() };
  }
  return { kind: 'other' };
}

// A link's own tag for where it was posted (`/?via=discord`), for when the click brings no
// referrer: Discord's apps and X's in-app browser send none, so those visits looked direct.
const VIA: Record<string, string> = { x: 'x.com', discord: 'discord.com', telegram: 't.me', dorahacks: 'dorahacks.io', github: 'github.com' };

/** Where a page view came from, as a hostname for the api: another site's referrer, else the link's tag. */
export function sourceRef(referer: string | null, host: string, via: string | null): string {
  try {
    const r = new URL(referer ?? '');
    if (r.host !== host) return r.hostname; // moving around the site isn't a source
  } catch {}
  return VIA[via?.toLowerCase() ?? ''] ?? '';
}

/**
 * A page someone opened, or went to by a link on the site: the router fetches that one, and Next strips
 * its own headers (rsc) before they get here, so the browser's say it. Prefetches never get here (config).
 */
export const isPageView = (h: Headers) =>
  h.get('sec-fetch-dest') === 'document' || (h.get('sec-fetch-dest') === 'empty' && h.get('sec-fetch-site') === 'same-origin');

export function proxy(req: NextRequest, event: NextFetchEvent) {
  const h = req.headers;
  if (!isPageView(h) || req.method !== 'GET') return;
  if (process.env.WRAPPED_FIXTURES === '1') return; // dev and e2e runs on fixtures count nothing

  const ref = sourceRef(h.get('referer'), req.nextUrl.host, req.nextUrl.searchParams.get('via'));
  // on a client-side navigation the referrer is this site, so a first page's source stays its own
  event.waitUntil(
    fetch(`${API_URL}/internal/hit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...classify(req.nextUrl.pathname),
        ref,
        ua: h.get('user-agent') ?? '',
        // Caddy sets X-Forwarded-For to the client's address; the api hashes it and keeps only counts
        ip: h.get('x-forwarded-for')?.split(',')[0].trim() ?? '',
        lang: h.get('accept-language') ?? '',
      }),
      signal: AbortSignal.timeout(2000),
    }).catch(() => {}),
  );
}

export const config = {
  // pages only: not the app's assets, the api routes, or files with an extension
  matcher: [{
    source: '/((?!_next/|api/|favicon\\.ico|.*\\.[a-z0-9]+$).*)',
    // nor a page fetched ahead for a link someone might follow
    missing: [{ type: 'header', key: 'next-router-prefetch' }, { type: 'header', key: 'purpose', value: 'prefetch' }],
  }],
};
