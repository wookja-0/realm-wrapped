'use client';

import { useEffect, useId, useState, type FormEvent } from 'react';
import { CONFIG } from '@/lib/config';
import { adenaOutcome, walletEnv, type AdenaResponse, type WalletEnv } from '@/lib/wrapped';
import { enterMsg, loungeUrl, MESSAGE_MAX, messageLength, signOutcome, type AdenaTxResponse } from '@/lib/yearbook';
import { ending, track, type SignStep } from '@/lib/track';
import { AdenaHelp, type AdenaHelpKind } from './AdenaHelp';
import { AdenaIcon } from './AdenaIcon';
import { useCopy } from './useLocale';
import { ExtLink } from './web';

interface AdenaProvider {
  AddEstablish(name: string): Promise<AdenaResponse>;
  GetAccount(): Promise<AdenaResponse>;
  DoContract(tx: { messages: object[]; memo?: string; networkInfo?: { chainId: string; rpcUrl: string } }): Promise<AdenaTxResponse>;
}

async function tableOf(address: string): Promise<number | null> {
  try {
    const r = await fetch(`/api/lounge/${address}`, { cache: 'no-store' });
    return r.ok ? ((await r.json()) as { table: number }).table : null;
  } catch {
    return null;
  }
}

// Every 4s for up to 3 minutes, the table the address sits at; settles only once it has one, so it
// wins a race against an Adena that never answers.
function seated(address: string, stop: { done: boolean }): Promise<number> {
  return new Promise((resolve) => {
    const until = Date.now() + 180_000;
    const tick = async () => {
      if (stop.done || Date.now() > until) return;
      const n = await tableOf(address);
      if (n && !stop.done) return resolve(n);
      setTimeout(tick, 4000);
    };
    setTimeout(tick, 4000);
  });
}

/**
 * The lounge, from the site: after signing, a line and a button take the address's seat (or, for a
 * demo signer, a place at the bar) through Adena, since gnoweb's own form only prints gnokey commands.
 * `seat` is whether the address signed Season 1, which decides the words.
 */
export function LoungeSeat({ address, seat }: { address: string; seat: boolean }) {
  const c = useCopy();
  const id = useId();
  const [line, setLine] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [table, setTable] = useState<number | null>(null); // 0 at the bar once entered
  const [help, setHelp] = useState<{ kind: AdenaHelpKind; env: WalletEnv } | null>(null);
  const tooLong = messageLength(line) > MESSAGE_MAX;

  useEffect(() => {
    let live = true;
    if (seat) tableOf(address).then((n) => { if (live && n) setTable(n); });
    return () => { live = false; };
  }, [address, seat]);

  const enter = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || tooLong) return;
    setErr('');
    const count = (step: SignStep) => track(`seat-${step}`);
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
      const who = acc.data?.address?.toLowerCase() ?? '';
      if (who !== address) count('wallet');
      if (who !== address) return setErr(c.ybErrAccount(who ? `${who.slice(0, 8)}…${who.slice(-4)}` : '?'));
      const sent = adena.DoContract({
        messages: [enterMsg(address, line)],
        memo: '',
        networkInfo: { chainId: CONFIG.YEARBOOK.CHAIN_ID, rpcUrl: CONFIG.YEARBOOK.RPC_URL },
      });
      const stop = { done: false };
      const races: Promise<{ r: AdenaTxResponse } | { n: number }>[] = [sent.then((r) => ({ r }))];
      if (seat) races.push(seated(address, stop).then((n) => ({ n })));
      const first = await Promise.race(races);
      stop.done = true;
      count('n' in first ? 'ok' : ending(signOutcome(first.r)));
      if ('n' in first) return setTable(first.n);
      const out = signOutcome(first.r);
      if (out === 'signed') setTable(seat ? ((await tableOf(address)) ?? 0) || 1 : 0);
      else setErr({ rejected: c.ybErrCancel, locked: c.ybErrLocked, 'not-on-chain': c.ybErrFailed, 'no-funds': c.ybErrFunds, 'chain-down': c.ybErrChainDown, failed: c.ybErrFailed }[out]);
    } catch (e) {
      count('fail');
      setErr(signOutcome({ message: e instanceof Error ? e.message : String(e) }) === 'chain-down' ? c.ybErrChainDown : c.ybErrFailed);
    } finally {
      setBusy(false);
    }
  };

  if (table !== null) {
    return (
      <div className="gw-lounge">
        <p className="gw-kicker">{table > 0 ? c.loungeSeated(table) : c.loungeAtBar}</p>
        <ExtLink href={loungeUrl()}>{c.loungeView}</ExtLink>
      </div>
    );
  }
  return (
    <form onSubmit={enter} className="gw-compare-form gw-lounge">
      <label htmlFor={id} className="gw-compare-label">{seat ? c.ybLounge : c.ybLoungeBar}</label>
      <div className="gw-field-row">
        <input id={id} className="gw-input" value={line} placeholder={c.loungePlaceholder} autoComplete="off"
          aria-invalid={tooLong} onChange={(e) => { setLine(e.target.value); setErr(''); }} />
        <button type="submit" className="gw-btn gw-btn-primary" disabled={busy || tooLong}>
          <AdenaIcon size={20} /> {busy ? c.ybSigning : c.loungeEnter}
        </button>
      </div>
      <p className="gw-hint">{c.loungeCost} <ExtLink href={loungeUrl()}>{c.loungeView}</ExtLink></p>
      {err && <p role="alert" className="gw-compare-err">{err}</p>}
      {help && (
        <AdenaHelp kind={help.kind} env={help.env} onClose={() => setHelp(null)}
          onRetry={() => { setHelp(null); document.getElementById(id)?.focus(); }} />
      )}
    </form>
  );
}
