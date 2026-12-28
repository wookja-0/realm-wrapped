'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { CONFIG } from '@/lib/config';
import { adenaOutcome, PERSONA_TITLES, walletEnv, type AdenaResponse, type WalletEnv } from '@/lib/wrapped';
import { DEMO_SEASON, keepDraft, MESSAGE_MAX, messageLength, signDemoMsg, signOutcome, yearbookUrl, type AdenaTxResponse, type YearbookStatus } from '@/lib/yearbook';
import { ending, track, type SignStep } from '@/lib/track';
import { AdenaHelp, type AdenaHelpKind } from './AdenaHelp';
import { AdenaIcon } from './AdenaIcon';
import { LoungeSeat } from './LoungeSeat';
import { MetricIcon, PersonaMedal } from './PersonaIcon';
import { useCopy } from './useLocale';
import { ExtLink } from './web';

interface AdenaProvider {
  AddEstablish(name: string): Promise<AdenaResponse>;
  GetAccount(): Promise<AdenaResponse>;
  DoContract(tx: { messages: object[]; memo?: string; networkInfo?: { chainId: string; rpcUrl: string } }): Promise<AdenaTxResponse>;
}

// Every 4s for up to 3 minutes, whether the address's demo signature is on chain (through our
// route); settles only when it is, so it wins a race against an Adena that never answers.
function signedDemo(address: string, stop: { done: boolean }): Promise<true> {
  return new Promise((resolve) => {
    const until = Date.now() + 180_000;
    const tick = async () => {
      if (stop.done || Date.now() > until) return;
      try {
        const r = await fetch(`/api/yearbook/demo/${address}`, { cache: 'no-store' });
        const s = r.ok ? ((await r.json()) as { signed: string | null }) : null;
        if (s?.signed && !stop.done) return resolve(true);
      } catch {
        // try again
      }
      setTimeout(tick, 4000);
    };
    setTimeout(tick, 4000);
  });
}

// The persona of the Season 1 card the address could sign and hasn't, or null. The demo never waits
// long for it: a slow or failed answer counts as none.
async function unsignedCard(address: string): Promise<string | null> {
  try {
    const r = await fetch(`/api/claim/${CONFIG.CURRENT_SEASON.id}/${address}`, { cache: 'no-store', signal: AbortSignal.timeout(4000) });
    const s = r.ok ? ((await r.json()) as YearbookStatus) : null;
    return s?.claim && !s.signed ? s.claim.persona : null;
  } catch {
    return null;
  }
}

/**
 * The yearbook for anyone: the realm's open demo season, signed with any Adena address and a line,
 * by the same realm and the same Adena flow as a Season 1 signature, so a visitor without Season 1
 * activity can see a line land on chain. On the home page and the no-activity screen. An address that
 * has a Season 1 card of its own is told so before it pays for a demo signature. `cost` is the line saying
 * what it costs, from the server (SigningCostNow).
 */
export function DemoSign({ cost }: { cost: ReactNode }) {
  const c = useCopy();
  const id = useId();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [signedAs, setSignedAs] = useState<string | null>(null); // the address, once signed
  const [own, setOwn] = useState<{ address: string; persona: string } | null>(null); // its unsigned Season 1 card
  const ownRef = useRef<HTMLDivElement>(null);
  const [help, setHelp] = useState<{ kind: AdenaHelpKind; env: WalletEnv } | null>(null);
  const tooLong = messageLength(message) > MESSAGE_MAX;
  // A link to #demo: the home page's season sections arrive above it after it is scrolled to, and push it
  // away. Stay with it while the page settles, unless the visitor scrolls.
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    if (window.location.hash !== '#demo') return;
    const moved = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    const page = new ResizeObserver(() => section.current?.scrollIntoView({ block: 'center' }));
    const stop = () => {
      page.disconnect();
      clearTimeout(settled);
      for (const e of moved) window.removeEventListener(e, stop);
    };
    const settled = setTimeout(stop, 5000);
    page.observe(document.body);
    for (const e of moved) window.addEventListener(e, stop, { passive: true });
    return stop;
  }, []);
  // the form is gone when this takes its place, and the focus with it
  useEffect(() => { if (own) ownRef.current?.focus(); }, [own]);

  const sign = async (e?: FormEvent) => {
    e?.preventDefault();
    if (busy || tooLong) return;
    setErr('');
    const count = (step: SignStep) => track(`demo-${step}`);
    count('try');
    const adena = (window as unknown as { adena?: AdenaProvider }).adena;
    const env = walletEnv(navigator.userAgent, (navigator as { userAgentData?: { mobile?: boolean } }).userAgentData?.mobile);
    if (!adena) { count('wallet'); return setHelp({ kind: env === 'unsupported' ? 'unsupported' : 'install', env }); }
    const fail = { locked: c.ybErrLocked, rejected: c.ybErrCancel, failed: c.ybErrFailed } as const;
    setBusy(true);
    try {
      const est = adenaOutcome(await adena.AddEstablish('Realm Wrapped'));
      if (est !== 'connected') count(ending(est));
      if (est === 'no-account') return setHelp({ kind: 'no-account', env });
      if (est !== 'connected') return setErr(fail[est]);
      const acc = await adena.GetAccount();
      const got = adenaOutcome(acc);
      if (got !== 'connected') count(ending(got));
      if (got === 'no-account') return setHelp({ kind: 'no-account', env });
      if (got !== 'connected') return setErr(fail[got]);
      const address = acc.data?.address?.toLowerCase() ?? '';
      if (own?.address !== address) {
        const persona = await unsignedCard(address);
        setOwn(persona ? { address, persona } : null);
        if (persona) return;
      }
      const sent = adena.DoContract({
        messages: [signDemoMsg(address, message)],
        memo: '',
        networkInfo: { chainId: CONFIG.YEARBOOK.CHAIN_ID, rpcUrl: CONFIG.YEARBOOK.RPC_URL },
      });
      const stop = { done: false };
      const first = await Promise.race([sent.then((r) => ({ r })), signedDemo(address, stop).then(() => ({ onChain: true }))]);
      stop.done = true;
      count('onChain' in first ? 'ok' : ending(signOutcome(first.r)));
      if ('onChain' in first) return setSignedAs(address);
      const out = signOutcome(first.r);
      if (out === 'signed') setSignedAs(address);
      else setErr({ rejected: c.ybErrCancel, locked: c.ybErrLocked, 'not-on-chain': c.ybErrFailed, 'no-funds': c.ybErrFunds, 'chain-down': c.ybErrChainDown, failed: c.ybErrFailed }[out]);
    } catch (e) {
      count('fail');
      setErr(signOutcome({ message: e instanceof Error ? e.message : String(e) }) === 'chain-down' ? c.ybErrChainDown : c.ybErrFailed);
    } finally {
      setBusy(false);
    }
  };

  const ownHref = own ? `/${CONFIG.CURRENT_SEASON.id}/${own.address}#yearbook` : '';

  return (
    <section ref={section} id="demo" className="gw-card gw-demo" aria-labelledby={`${id}-t`}>
      <MetricIcon id="log" size={48} />
      <h2 id={`${id}-t`} className="gw-h3" style={{ marginTop: 14 }}>{c.demoTitle}</h2>
      {signedAs ? (
        <>
          <p className="gw-kicker">{c.demoSigned}</p>
          <div className="gw-yb-links">
            <ExtLink href={yearbookUrl(DEMO_SEASON, signedAs)}>{c.ybView}</ExtLink>
            {own && <Link className="gw-ext" href={ownHref}>{c.demoOwnOpen}</Link>}
          </div>
          <LoungeSeat address={signedAs} seat={false} />
        </>
      ) : own ? (
        <div ref={ownRef} tabIndex={-1} role="group" aria-labelledby={`${id}-own`} className="gw-own">
          <PersonaMedal id={own.persona} size={72} />
          <div>
            <p id={`${id}-own`} className="gw-own-title">{c.demoOwn(c.personaTitle(own.persona, PERSONA_TITLES[own.persona] ?? own.persona))}</p>
            <p className="gw-hint" style={{ fontSize: 15 }}>{c.demoOwnLede}</p>
          </div>
          <div className="gw-own-btns">
            <Link className="gw-btn gw-btn-primary" href={ownHref} onClick={() => keepDraft(message)}>{c.demoOwnOpen}</Link>
            <button type="button" className="gw-btn" disabled={busy} onClick={() => sign()}>{busy ? c.ybSigning : c.demoOwnSkip}</button>
          </div>
          {err && <p role="alert" className="gw-compare-err">{err}</p>}
        </div>
      ) : (
        <>
          <p className="gw-hint" style={{ fontSize: 15, marginTop: 10 }}>{c.demoLede}</p>
          <form onSubmit={sign} className="gw-compare-form">
            <label htmlFor={id} className="gw-compare-label">{c.ybMessage}</label>
            <div className="gw-field-row">
              <input id={id} className="gw-input" value={message} placeholder={c.ybPlaceholder} autoComplete="off"
                aria-invalid={tooLong} onChange={(e) => { setMessage(e.target.value); setErr(''); }} />
              <button type="submit" className="gw-btn gw-btn-primary" disabled={busy || tooLong}>
                <AdenaIcon size={20} /> {busy ? c.ybSigning : c.demoSign}
              </button>
            </div>
            <p className="gw-hint" style={{ color: tooLong ? 'var(--warn)' : undefined }}>{messageLength(message)}/{MESSAGE_MAX} · {c.ybPublic}</p>
            {err && <p role="alert" className="gw-compare-err">{err}</p>}
          </form>
          {cost}
          <p className="gw-hint">{c.ybNetwork}</p>
        </>
      )}
      {help && (
        <AdenaHelp kind={help.kind} env={help.env} onClose={() => setHelp(null)}
          onRetry={() => { setHelp(null); document.getElementById(id)?.focus(); }} />
      )}
    </section>
  );
}
