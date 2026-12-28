'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { ADDRESS_FIELD, daysIn, fmt, lookBackPersonas, peakDay, PERSONA_TITLES, weekSums, type PersonasData, type SeasonData } from '@/lib/wrapped';
import { MetricIcon, PersonaMedal } from './PersonaIcon';
import { Big, StoryPlayer } from './StoryPlayer';
import { useCopy } from './useLocale';
import { Logo, PathText } from './web';

const SEEN = 'rw-season-over'; // localStorage: the last season whose ending this visitor was told about
const CARDS = ['start', 'arrivals', 'transactions', 'realm', 'personas', 'outro'];

/**
 * The home page once the season is over: a button that plays the season as a story and, on a visitor's
 * first visit since, a dialog that offers it. The home page and /season hold the numbers in full; the
 * story tells a few of them in order and ends at the visitor's own recap.
 */
export function SeasonOver({ season: d, personas }: { season: SeasonData; personas: PersonasData | null }) {
  const c = useCopy(), t = c.lookBack;
  const [story, setStory] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();

  useEffect(() => {
    if (window.location.hash === `#${ADDRESS_FIELD}`) return; // came to look up an address: not now, on a later visit
    try {
      if (localStorage.getItem(SEEN) === d.season.id) return;
      localStorage.setItem(SEEN, d.season.id);
    } catch {
      return; // can't remember it was shown: don't show it on every visit
    }
    dialog.current?.showModal();
  }, [d.season.id]);

  const close = () => dialog.current?.close();
  const toRecap = () => {
    close();
    setStory(false);
    // after the dialog or the story has put the focus back
    setTimeout(() => {
      const el = document.getElementById(ADDRESS_FIELD);
      el?.scrollIntoView({ block: 'center' });
      el?.focus({ preventScroll: true });
    });
  };

  return (
    <>
      <button type="button" className="gw-btn gw-lookback" onClick={() => setStory(true)}>{t.open(d.season)}</button>
      <dialog ref={dialog} className="gw-dialog gw-over" aria-labelledby={title}>
        <div className="gw-over-badges" aria-hidden="true">
          {['collector', 'realm-hopper', 'builder', 'defi-pilot', 'validator'].map((id) => <PersonaMedal key={id} id={id} size={48} />)}
        </div>
        <h2 id={title}>{t.title(d.season)}</h2>
        <p>{t.text(daysIn(d.season))}</p>
        <div className="gw-dialog-actions">
          <button type="button" className="gw-btn gw-btn-primary" onClick={() => { close(); setStory(true); }}>{t.open(d.season)}</button>
          <button type="button" className="gw-btn" onClick={toRecap}>{t.recap}</button>
        </div>
        <button type="button" className="gw-visit-close gw-dialog-close" onClick={close} aria-label={c.dismiss}>×</button>
      </dialog>
      {/* on the body: the hero card this sits in is a containing block, and would clip a full-screen story */}
      {story && createPortal(
        <StoryPlayer label={t.open(d.season)} onClose={() => setStory(false)}
          ids={CARDS.filter((id) => (id === 'realm' ? d.topRealms.length > 0 : id === 'personas' ? !!lookBackPersonas(personas) : true))}
          slide={(id) => <Card id={id} d={d} personas={personas} onRecap={toRecap} />} />,
        document.body,
      )}
    </>
  );
}

function Card({ id, d, personas, onRecap }: { id: string; d: SeasonData; personas: PersonasData | null; onRecap: () => void }): ReactNode {
  const c = useCopy(), t = c.lookBack;
  const name = (p: string) => c.personaTitle(p, PERSONA_TITLES[p] ?? p);
  switch (id) {
    case 'start':
      return (
        <>
          <div className="gw-story-mark"><Logo p={2} onDark /></div>
          <p className="gw-story-kicker">{c.date(d.season.start)}</p>
          <h2 className="gw-story-title">{t.start}</h2>
          <p className="gw-story-line">{t.startLine(daysIn(d.season), d.season)}</p>
        </>
      );
    case 'arrivals': {
      const peak = peakDay(d.dailyArrivals, d.season);
      return (
        <>
          <MetricIcon id="arrival" size={48} />
          <p className="gw-story-kicker">{t.arrivals(daysIn(d.season))}</p>
          <Big value={fmt(d.addresses)} label={t.arrivalsLabel(d.addresses)} />
          <Weeks daily={d.dailyArrivals} />
          {peak && <p className="gw-story-line">{t.arrivalsPeak(c.date(peak.date), fmt(peak.value))}</p>}
        </>
      );
    }
    case 'transactions': {
      const peak = peakDay(d.dailyTxs, d.season);
      return (
        <>
          <MetricIcon id="transactions" size={48} />
          <p className="gw-story-kicker">{t.txs}</p>
          <Big value={fmt(d.transactions)} label={t.txsLabel(d.transactions)} />
          <Weeks daily={d.dailyTxs} />
          {peak && <p className="gw-story-line">{t.txsPeak(c.date(peak.date), fmt(peak.value))}</p>}
        </>
      );
    }
    case 'realm':
      return (
        <>
          <MetricIcon id="realms" size={48} />
          <p className="gw-story-kicker">{t.realm}</p>
          <PathText path={d.topRealms[0].path} max={30} narrowMax={24} className="gw-story-path" />
          <Big value={fmt(d.topRealms[0].addresses)} label={t.realmLabel(d.topRealms[0].addresses)} />
        </>
      );
    case 'personas': {
      const { common, rare } = lookBackPersonas(personas)!;
      return (
        <>
          <p className="gw-story-kicker">{t.personas}</p>
          <div className="gw-story-pair">
            {([[t.common, common], [t.rare, rare]] as const).map(([label, p]) => (
              <div key={p.id}>
                <span className="gw-story-sub">{label}</span>
                <PersonaMedal id={p.id} size={96} />
                <strong>{name(p.id)}</strong>
                <span>{c.addresses(p.count)}</span>
              </div>
            ))}
          </div>
        </>
      );
    }
    default:
      return (
        <>
          <h2 className="gw-story-title">{t.outro}</h2>
          <p className="gw-story-line">{t.outroLine}</p>
          <div className="gw-story-actions">
            <button type="button" className="gw-btn gw-btn-primary gw-btn-lg" onClick={onRecap}>{t.recap}</button>
            <Link className="gw-btn gw-btn-lg" href="/season">{t.numbers}</Link>
          </div>
        </>
      );
  }
}

/** A daily series as one bar a week. Decorative: the peak is said below it. */
function Weeks({ daily }: { daily: number[] }) {
  const weeks = weekSums(daily), max = Math.max(1, ...weeks);
  return <div className="gw-story-bars-w" aria-hidden="true">{weeks.map((w, i) => <i key={i} style={{ height: `${Math.max(4, (w / max) * 100)}%` }} />)}</div>;
}
