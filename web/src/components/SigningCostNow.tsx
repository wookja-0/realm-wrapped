import { Suspense } from 'react';
import { connection } from 'next/server';
import { depositsHeld } from '@/lib/chain';
import { FIXTURES_ENABLED } from '@/lib/data';
import { SigningCost } from './SigningCost';

/** The demo's cost line, as the chain is now: read at request time, so a slow RPC holds only this line. */
export function SigningCostNow() {
  if (FIXTURES_ENABLED) return <SigningCost />; // tests never reach the chain
  return <Suspense fallback={<SigningCost />}><Now /></Suspense>;
}

async function Now() {
  await connection();
  return <SigningCost held={await depositsHeld()} />;
}
