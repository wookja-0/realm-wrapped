import { Suspense } from 'react';
import { connection } from 'next/server';
import { YearbookLine } from '@/components/HomeSections';
import { IntroScreen } from '@/components/IntroScreen';
import { SeasonOver } from '@/components/SeasonOver';
import { yearbookSigners } from '@/lib/chain';
import { CONFIG } from '@/lib/config';
import { FIXTURES_ENABLED, getFixturePersonas, getFixtureSeasonOver, getPersonas, getSeasonData } from '@/lib/data';

// The home page is the whole chain's season in review; each section hides while its data is missing
// (right after a deploy, or in tests without batch output).
export default async function Home({ searchParams }: PageProps<'/'>) {
  const id = CONFIG.CURRENT_SEASON.id;
  const [season, personas] = await Promise.all([
    getSeasonData(id).catch(() => null),
    getPersonas(id).catch(() => null),
  ]);
  return (
    <IntroScreen
      season={season}
      personas={personas}
      // tests never reach the chain
      over={season?.final ? <SeasonOver season={season} personas={personas} />
        : FIXTURES_ENABLED && <Suspense fallback={null}><FixtureOver searchParams={searchParams} /></Suspense>}
      yearbook={FIXTURES_ENABLED ? null : <Suspense fallback={null}><Signers season={id} /></Suspense>}
    />
  );
}

// Tests: /?fixture=season-over is the home page after the season.
async function FixtureOver({ searchParams }: Pick<PageProps<'/'>, 'searchParams'>) {
  if ((await searchParams).fixture !== 'season-over') return null;
  const season = await getFixtureSeasonOver();
  return season && <SeasonOver season={season} personas={await getFixturePersonas()} />;
}

// The yearbook's signature count, read off the chain at request time rather than in the prerender:
// a slow or down RPC then costs this one line, not the build.
async function Signers({ season }: { season: string }) {
  await connection();
  const signers = await yearbookSigners(season);
  return signers === null ? null : <YearbookLine signers={signers} />;
}
