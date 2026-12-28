'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { COPY, LOCALE_TAGS, type Copy, type Locale } from '@/lib/i18n';

// The visitor's language: what they picked (localStorage), else their browser's, else English. The boot
// script (app/layout.tsx) works it out before first paint and leaves it on <html data-lang>. The server
// renders English; the visitor's language applies after hydration.
const KEY = 'gw-lang';
const listeners = new Set<() => void>();

const read = () => (document.documentElement.dataset.lang ?? 'en') as Locale;
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };

export function useLocale(): Locale {
  return useSyncExternalStore(subscribe, read, () => 'en');
}

export function setLocale(l: Locale) {
  document.documentElement.dataset.lang = l;
  try { localStorage.setItem(KEY, l); } catch { /* the choice lasts for this page only */ }
  listeners.forEach((cb) => cb());
}

/** The copy for the visitor's language. */
export const useCopy = (): Copy => COPY[useLocale()];

/** Keeps <html lang> in step with the language (rendered once, in the root layout). */
export function HtmlLang() {
  const locale = useLocale();
  useEffect(() => { document.documentElement.lang = LOCALE_TAGS[locale]; }, [locale]);
  return null;
}
