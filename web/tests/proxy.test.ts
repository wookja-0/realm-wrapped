import { describe, expect, it } from 'vitest';
import { sourceRef } from '../src/proxy';

const HOST = 'realmwrapped.wookjin.cloud';

describe('sourceRef', () => {
  it('takes another site’s referrer', () => {
    expect(sourceRef('https://t.co/abc', HOST, null)).toBe('t.co');
    expect(sourceRef('https://discord.com/channels/1', HOST, 'x')).toBe('discord.com'); // a real referrer wins over the tag
  });

  it('falls back to the link’s tag when there is no referrer, or only this site', () => {
    expect(sourceRef(null, HOST, 'discord')).toBe('discord.com');
    expect(sourceRef('', HOST, 'X')).toBe('x.com');
    expect(sourceRef(null, HOST, 'dorahacks')).toBe('dorahacks.io');
    expect(sourceRef(`https://${HOST}/s1`, HOST, 'discord')).toBe('discord.com');
  });

  it('ignores tags it doesn’t know', () => {
    expect(sourceRef(null, HOST, 'myspace')).toBe('');
    expect(sourceRef(null, HOST, null)).toBe('');
    expect(sourceRef(`https://${HOST}/`, HOST, null)).toBe('');
  });
});
