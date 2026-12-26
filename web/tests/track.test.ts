import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ending, TRACK_EVENTS } from '../src/lib/track';

describe('counted events', () => {
  it('are the ones the api accepts (api/stats.go)', () => {
    const go = readFileSync(new URL('../../api/stats.go', import.meta.url), 'utf8');
    const list = (line: RegExp) => [...go.match(line)![1].matchAll(/"([a-z]+)"/g)].map((m) => m[1]);
    const buttons = list(/signEvents\(\[\]string\{(.+?)\}\)/);
    const flows = list(/flow := range \[\]string\{(.+?)\}/), steps = list(/step := range \[\]string\{(.+?)\}/);
    expect(TRACK_EVENTS).toEqual([...buttons, ...flows.flatMap((f) => steps.map((s) => `${f}-${s}`))]);
  });

  it('name how a signing ended', () => {
    expect([ending('signed'), ending('rejected'), ending('locked'), ending('no-funds'), ending('chain-down')]).toEqual(['ok', 'cancel', 'wallet', 'funds', 'fail']);
  });
});
