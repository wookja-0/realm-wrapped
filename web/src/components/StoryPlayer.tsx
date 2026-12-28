'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { TIMING } from '@/lib/wrapped';
import { useCopy } from './useLocale';

/**
 * A story: full-screen vertical cards, Spotify Wrapped style (the recap's, the season's). Tap the right side for
 * the next card and the left for the previous, hold to pause, swipe, or use ←/→/Space and Esc. Each
 * card advances by itself after TIMING.slideMs; the last one stays. Progress runs on a timer (not a
 * CSS animation), so it keeps working under prefers-reduced-motion, where animations are cut short.
 */
export function StoryPlayer({ label, ids, slide, onClose }: { label: string; ids: readonly string[]; slide: (id: string) => ReactNode; onClose: () => void }) {
  const c = useCopy();
  const [i, setI] = useState(0);
  const [progress, setProgress] = useState(0); // 0–1 of the current card
  const [paused, setPaused] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const elapsed = useRef(0); // ms into the current card, kept across a pause
  const press = useRef<{ x: number; y: number; at: number; held: boolean; timer?: ReturnType<typeof setTimeout> } | null>(null);
  const last = ids.length - 1;

  const go = useCallback((n: number) => { elapsed.current = 0; setI(Math.min(last, Math.max(0, n))); setProgress(0); }, [last]);

  // the timer: advance unless paused or on the last card
  useEffect(() => {
    if (paused || i === last) return;
    let raf = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      elapsed.current += now - prev;
      prev = now;
      const p = elapsed.current / TIMING.slideMs;
      if (p >= 1) return go(i + 1);
      setProgress(p);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [i, paused, last, go]);

  // modal: focus in, no page scroll behind, focus back on close
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current?.focus();
    return () => { document.body.style.overflow = overflow; before?.focus?.(); };
  }, []);

  const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    else if (e.key === 'ArrowRight' || (e.key === ' ' && !(e.target as HTMLElement).closest('a,button'))) { e.preventDefault(); go(i + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
  };
  const down = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest('a,button')) return;
    const p = { x: e.clientX, y: e.clientY, at: Date.now(), held: false } as NonNullable<typeof press.current>;
    p.timer = setTimeout(() => { p.held = true; setPaused(true); }, TIMING.holdToPauseMs);
    press.current = p;
  };
  const up = (e: PointerEvent) => {
    const p = press.current;
    press.current = null;
    if (!p) return;
    clearTimeout(p.timer);
    if (p.held) { setPaused(false); return; } // a hold pauses; letting go resumes, without moving
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (Math.abs(dx) >= TIMING.swipeMinPx && Math.abs(dx) > Math.abs(dy)) return go(dx < 0 ? i + 1 : i - 1);
    if (-dy >= TIMING.swipeUpMinPx) return go(i + 1);
    if (Math.hypot(dx, dy) > TIMING.tapMaxMovePx) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    go(e.clientX - rect.left < rect.width / 3 ? i - 1 : i + 1);
  };

  return (
    <div
      ref={dialog}
      className="gw-story"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      onKeyDown={key}
    >
      <div className="gw-story-card" onPointerDown={down} onPointerUp={up} onPointerCancel={() => { press.current = null; setPaused(false); }}>
        <div className="gw-story-bars" aria-hidden="true">
          {ids.map((id, n) => (
            <span key={id}><i style={{ width: `${(n < i ? 1 : n === i ? (i === last ? 1 : progress) : 0) * 100}%` }} /></span>
          ))}
        </div>
        <div className="gw-story-top">
          <span className="gw-pixel-label" aria-live="polite">{i + 1} / {ids.length}{paused ? c.story.paused : ''}</span>
          <button type="button" className="gw-story-close" onClick={onClose} aria-label={c.story.close}>×</button>
        </div>
        <div className="gw-story-body" key={ids[i]}>
          {slide(ids[i])}
        </div>
        <p className="gw-story-hint" aria-hidden="true">{c.story.hint}</p>
      </div>
    </div>
  );
}

/** A card's one big number. */
export function Big({ value, label }: { value: string; label: string }) {
  return (
    <>
      <div className={`gw-story-num${value.length > 6 ? ' gw-story-num-long' : ''}`}>{value}</div>
      <p className="gw-story-label">{label}</p>
    </>
  );
}
