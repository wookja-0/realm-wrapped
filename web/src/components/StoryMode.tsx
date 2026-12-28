'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { personaIn } from '@/lib/i18n';
import { FIND_HREF, ACHIEVEMENT_ORDER, CAL_COLORS, earnedIds, fmt, storyIds, weekLevel, xIntentUrl, type StoryId, type WrappedData } from '@/lib/wrapped';
import { XIcon } from './BrandIcons';
import { Tilt } from './Tilt';
import { useClock } from './HourlyChart';
import { AchievementIcon, PersonaMedal, MetricIcon } from './PersonaIcon';
import { Big, StoryPlayer } from './StoryPlayer';
import { useCopy } from './useLocale';
import { Logo, PathText } from './web';

/** Story mode: an address's recap as a story. */
export function StoryMode({ data, onClose, onDownload }: { data: WrappedData; onClose: () => void; onDownload?: () => void }) {
  const c = useCopy();
  return <StoryPlayer label={c.story.label} ids={storyIds(data)} slide={(id) => <Slide id={id as StoryId} data={data} onDownload={onDownload} />} onClose={onClose} />;
}

function Slide({ id, data: d, onDownload }: { id: StoryId; data: WrappedData; onDownload?: () => void }) {
  const c = useCopy();
  const s = c.story, sh = !!d.shared;
  const persona = personaIn(c, d.persona)!;
  const clock = useClock(d);
  const slides: Record<StoryId, () => ReactNode> = {
    intro: () => (
      <>
        <div className="gw-story-mark"><Logo p={2} onDark /></div>
        <h2 className="gw-story-title">{s.introTitle(sh, d.season)}</h2>
        <p className="gw-story-line">{d.final ? s.introLineFinal : s.introLine}</p>
      </>
    ),
    arrival: () => (
      <>
        <MetricIcon id="arrival" size={48} />
        <p className="gw-story-kicker">{s.arrived(sh, d.firstTx!.date)}</p>
        <Big value={c.statDay(d.firstTx!.mainnetDay)} label={d.firstTx!.mainnetDay === 1 ? s.dayOne : s.ofMainnet} />
        {c.arrivalText(d) && <p className="gw-story-line">{c.arrivalText(d)}</p>}
      </>
    ),
    activity: () => (
      <>
        <MetricIcon id="transactions" size={48} />
        <p className="gw-story-kicker">{s.sent(sh)}</p>
        <Big value={fmt(d.txCount)} label={c.txPlural(d.txCount)} />
        <Parts className="gw-story-line" parts={s.moreActive(d.percentile)} />
      </>
    ),
    calendar: () => (
      <>
        <MetricIcon id="days" size={48} />
        <p className="gw-story-kicker">{s.showedUp(sh)}</p>
        <Big value={fmt(d.calendar!.activeDays)} label={s.dayPlural(d.calendar!.activeDays)} />
        <Parts className="gw-story-line" parts={s.streak(d.calendar!.longestStreak)} />
        <WeekBars d={d} />
      </>
    ),
    clock: () => (
      <>
        <MetricIcon id="time" size={48} />
        <p className="gw-story-kicker">{s.byTheClock}</p>
        <h2 className="gw-story-persona">{clock.type && c.chronotype(clock.type.id)}</h2>
        {clock.type && <p className="gw-story-line">{c.chronotypeLine(clock.type)}</p>}
        <p className="gw-story-sub">{s.clockSub(clock.peak, clock.tz)}</p>
      </>
    ),
    realm: () => {
      const top = d.topRealms[0];
      return (
        <>
          <MetricIcon id="realms" size={48} />
          <p className="gw-story-kicker">{s.topRealm(sh)}</p>
          <PathText path={top.path} max={30} narrowMax={24} className="gw-story-path" />
          <Big value={fmt(top.calls)} label={s.callsMostly(top.calls, top.topFunc)} />
          {c.realmOrderLine(top) && <p className="gw-story-line">{c.realmOrderLine(top)}</p>}
        </>
      );
    },
    defi: () => (
      <>
        <MetricIcon id="swaps" size={48} />
        <p className="gw-story-kicker">{s.onGnoSwap(sh)}</p>
        <Big value={fmt(d.swaps?.count ?? 0)} label={s.swapPlural(d.swaps?.count ?? 0)} />
        {c.topPairText(d) && <p className="gw-story-line">{c.favoritePair}<strong>{c.topPairText(d)}</strong></p>}
      </>
    ),
    builder: () => (
      <>
        <MetricIcon id="code" size={48} />
        <p className="gw-story-kicker">{s.deployed(sh)}</p>
        <Big value={fmt(d.deployedRealms.length)} label={c.realmPlural(d.deployedRealms.length)} />
        {s.builderLine(d) && <p className="gw-story-line">{s.builderLine(d)}</p>}
      </>
    ),
    governance: () => (
      <>
        <MetricIcon id="log" size={48} />
        <p className="gw-story-kicker">{s.hadSay(sh)}</p>
        <ul className="gw-story-list">
          {c.governanceLines(d).map((l) => <li key={l.label}><strong>{l.value}</strong> {l.label}</li>)}
        </ul>
      </>
    ),
    achievements: () => (
      <>
        <MetricIcon id="rank" size={48} />
        <p className="gw-story-kicker">{s.unlocked(sh)}</p>
        <ul className="gw-story-ach">
          {ACHIEVEMENT_ORDER.filter((a) => d.achievements!.some((x) => x.id === a)).map((a) => (
            <li key={a}><AchievementIcon id={a} />{c.achievement(a).title}</li>
          ))}
        </ul>
      </>
    ),
    persona: () => (
      <>
        <p className="gw-story-kicker">{s.persona(sh)}</p>
        <Tilt shape="badge" max={14}>
          <PersonaMedal id={d.persona!.id} size={144} label={c.badge(persona.title)} />
        </Tilt>
        <h2 className="gw-story-persona">{persona.title}</h2>
        <p className="gw-story-line">{persona.line}</p>
        {!d.shared && <p className="gw-story-sub">{c.personaWhy(d)}</p>}
        {c.personaRankText(d) && <p className="gw-story-sub">{c.personaRankText(d)}</p>}
      </>
    ),
    outro: () => (
      <>
        <h2 className="gw-story-title">{s.outro(sh, d.season, !!d.final)}</h2>
        {d.final && d.persona && (
          // the season is over: a certificate of it, to share or save
          <div className="gw-story-cert">
            <span className="gw-pixel-label gw-story-cert-tag">{s.complete(d.season)}</span>
            <PersonaMedal id={d.persona.id} size={96} label={c.badge(persona.title)} />
            <strong>{persona.title}</strong>
            <span>{c.transactions(d.txCount)} · {c.achievementsOf(earnedIds(d).length)}</span>
          </div>
        )}
        {d.shared ? (
          <Link className="gw-btn gw-btn-primary gw-btn-lg" href={FIND_HREF}>{c.unwrapOwn}</Link>
        ) : (
          <div className="gw-story-actions">
            <a className="gw-btn gw-btn-x gw-btn-lg" href={xIntentUrl(d, c.sharePost)} target="_blank" rel="noopener"><XIcon size={18} /> {c.shareToX}</a>
            {d.final && onDownload && <button type="button" className="gw-btn gw-btn-lg" onClick={onDownload}>{c.downloadImage}</button>}
          </div>
        )}
      </>
    ),
  };
  return <>{slides[id]()}</>;
}

function Parts({ parts: [pre, strong, post], className }: { parts: readonly [string, string, string]; className: string }) {
  return <p className={className}>{pre}<strong>{strong}</strong>{post}</p>;
}

function WeekBars({ d }: { d: WrappedData }) {
  const daily = d.calendar?.daily;
  const weeks = d.calendar?.weeks ?? (daily ? Array.from({ length: Math.ceil(daily.length / 7) }, (_, w) => daily.slice(w * 7, w * 7 + 7).filter((x) => x > 0).length) : []);
  return (
    <div className="gw-story-weeks" aria-hidden="true">
      {weeks.map((w, k) => <i key={k} style={{ background: CAL_COLORS[weekLevel(w)] }} />)}
    </div>
  );
}
