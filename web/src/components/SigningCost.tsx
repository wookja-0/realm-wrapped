'use client';

import { useCopy } from './useLocale';

/** What a signature costs, and whether its deposit comes back: not while the chain restricts GNOT transfers (`held`). */
export function SigningCost({ held }: { held?: boolean }) {
  const c = useCopy();
  return <p className="gw-hint" style={{ marginTop: 12 }}>{held ? c.ybCostHeld : c.ybCost}</p>;
}
