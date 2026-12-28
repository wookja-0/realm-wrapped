import type { Metadata } from 'next';
import { connection } from 'next/server';
import { WrappedPage } from '@/components/WrappedPage';
import { CONFIG } from '@/lib/config';
import { getSeasonData, getShares, sampleRecap } from '@/lib/data';

export const metadata: Metadata = {
  title: 'A sample recap · Realm Wrapped',
  description: 'What a season recap on gno.land looks like, from made-up activity.',
};

// What a recap looks like, for a visitor without an address to look up.
export default async function Page() {
  await connection(); // the season's date and rarities, at request time
  const id = CONFIG.CURRENT_SEASON.id;
  const [season, shares] = await Promise.all([getSeasonData(id).catch(() => null), getShares(id)]);
  return <WrappedPage data={sampleRecap(season)} shares={shares} sample />;
}
