import { describe, expect, it } from 'vitest';
import { classify, isPageView, sourceRef } from '../src/proxy';

const HOST = 'realmwrapped.wookjin.cloud';

describe('classify', () => {
  it('counts the sample recap as its own page, not as a recap', () => {
    expect(classify('/sample')).toEqual({ kind: 'sample' });
    expect(classify('/s1/nothing')).toEqual({ kind: 'other' });
  });
});

describe('isPageView', () => {
  const view = (dest: string, site: string) => isPageView(new Headers({ 'sec-fetch-dest': dest, 'sec-fetch-site': site }));
  it('counts a page opened and a link followed on the site, nothing else', () => {
    expect(view('document', 'none')).toBe(true);
    expect(view('document', 'cross-site')).toBe(true);
    expect(view('empty', 'same-origin')).toBe(true);
    expect(view('empty', 'cross-site')).toBe(false);
    expect(view('image', 'same-origin')).toBe(false);
    expect(isPageView(new Headers())).toBe(false);
  });
});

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
