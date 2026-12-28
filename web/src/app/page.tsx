import { Suspense } from 'react';
import { connection } from 'next/server';
import { CardSet, Crowd, SeasonNumbers, TopRealms, YearbookLine } from '@/components/HomeSections';
import { IntroScreen } from '@/components/IntroScreen';
import { SigningCostNow } from '@/components/SigningCostNow';
import { SeasonOver } from '@/components/SeasonOver';
import { yearbookSigners } from '@/lib/chain';
import { CONFIG } from '@/lib/config';
import { FIXTURES_ENABLED, getFixturePersonas, getFixtureSeasonOver, getPersonas, getSeasonData } from '@/lib/data';

const SEASON = CONFIG.CURRENT_SEASON.id;

// The home page is the whole chain's season in review. The page around the season's data is prerendered;
// the data is read at request time, as the build has none, and each section hides while its data is
// missing (right after a data reset, or in tests without batch output).
export default function Home({ searchParams }: PageProps<'/'>) {
  return (
    <IntroScreen
      sections={<Suspense fallback={null}><Sections /></Suspense>}
      over={<Suspense fallback={null}><Over searchParams={searchParams} /></Suspense>}
      // tests never reach the chain
      yearbook={FIXTURES_ENABLED ? null : <Suspense fallback={null}><Signers season={SEASON} /></Suspense>}
      cost={<SigningCostNow />}
    />
  );
}

async function load() {
  await connection();
  const [season, personas] = await Promise.all([
    getSeasonData(SEASON).catch(() => null),
    getPersonas(SEASON).catch(() => null),
  ]);
  return { season, personas };
}

async function Sections() {
  const { season, personas } = await load();
  return (
    <>
      {season && <SeasonNumbers season={season} />}
      {personas && <CardSet personas={personas} />}
      {season && <TopRealms season={season} />}
      {personas && <Crowd season={season} personas={personas} />}
    </>
  );
}

/** The look back, once the season is over. */
async function Over({ searchParams }: Pick<PageProps<'/'>, 'searchParams'>) {
  const { season, personas } = await load();
  if (season?.final) return <SeasonOver season={season} personas={personas} />;
  return FIXTURES_ENABLED ? <FixtureOver searchParams={searchParams} /> : null;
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
