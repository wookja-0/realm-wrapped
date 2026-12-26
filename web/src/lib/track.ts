import type { AdenaOutcome } from './wrapped';
import type { SignOutcome } from './yearbook';

const BUTTONS = ['card', 'image', 'x', 'discord', 'copy', 'adena', 'story'] as const;
/** What can be signed: the Season 1 yearbook, the demo season, a lounge seat. */
const FLOWS = ['sign', 'demo', 'seat'] as const;
/** A try, then how it ended; `wallet` is no Adena, no account in it, a locked one or another address. */
const STEPS = ['try', 'ok', 'cancel', 'wallet', 'funds', 'fail'] as const;
export type SignFlow = (typeof FLOWS)[number];
export type SignStep = (typeof STEPS)[number];
export type TrackEvent = (typeof BUTTONS)[number] | `${SignFlow}-${SignStep}`;

/** Everything that is counted (api/stats.go keeps the same list). */
export const TRACK_EVENTS: readonly string[] = [...BUTTONS, ...FLOWS.flatMap((f) => STEPS.map((s) => `${f}-${s}`))];

const ENDING: Record<SignOutcome | AdenaOutcome, SignStep> = {
  signed: 'ok', connected: 'ok', rejected: 'cancel', locked: 'wallet', 'no-account': 'wallet',
  'no-funds': 'funds', 'not-on-chain': 'fail', 'chain-down': 'fail', failed: 'fail',
};
/** The step a signing ended on, from what Adena or the chain answered. */
export const ending = (o: SignOutcome | AdenaOutcome): SignStep => ENDING[o];

/**
 * Counts one button press or signing step: the name alone goes to this site's /api/e, which adds it to the day's
 * total. No cookie, no identifier, nothing about who pressed it.
 */
export function track(name: TrackEvent) {
  try {
    navigator.sendBeacon?.('/api/e', name);
  } catch {}
}
