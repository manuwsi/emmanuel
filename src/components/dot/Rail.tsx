'use client';

import { useEffect, useRef, useState } from 'react';
import { lenisScrollTo } from './SmoothScroll';

export type RailStop = { id: string; label: string; sub?: { id: string; label: string; key?: boolean }[] };

/** Where an element starts in the page, in scroll pixels. */
const topOf = (el: HTMLElement) => el.getBoundingClientRect().top + window.scrollY;

/**
 * The map of a case, in the right-hand margin: one point per chapter, in the twelve pixels the page leaves free.
 * The points already read are full, the chapter being read is larger, what is still ahead is faint.
 * The chapter that holds moments opens into them while it is read. Hovering the column writes every name;
 * a point is a jump.
 */
export default function Rail({ stops, label }: { stops: RailStop[]; label: string }) {
  const [at, setAt] = useState(-1);
  const [sub, setSub] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [wide, setWide] = useState(false);
  const last = useRef('');
  // the chapters as one string: the measuring below only restarts when they really change
  const key = stops.map((s) => `${s.id}:${(s.sub ?? []).map((m) => m.id).join(',')}`).join('|');
  const list = useRef(stops);
  list.current = stops;

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  useEffect(() => {
    if (!wide) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const line = window.innerHeight * 0.35;
      let i = -1;
      let s: string | null = null;
      const stops = list.current;
      stops.forEach((st, k) => {
        const el = document.getElementById(st.id);
        if (el && el.getBoundingClientRect().top < line) i = k;
      });
      const cur = stops[i];
      cur?.sub?.forEach((m) => {
        const el = document.getElementById(m.id);
        if (el && el.getBoundingClientRect().top < line) s = m.id;
      });
      const zone = document.getElementById('next-zone');
      const end = !!zone && zone.getBoundingClientRect().top < line;
      const sig = `${i}|${s}|${end}`;
      if (sig !== last.current) {
        last.current = sig;
        setAt(i);
        setSub(s);
        setDone(end);
      }
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      cancelAnimationFrame(raf);
    };
  }, [key, wide]);

  if (!wide) return null;

  const go = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const mt = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    lenisScrollTo(Math.max(0, topOf(el) - Math.max(mt, window.innerHeight * 0.12)));
  };

  return (
    <nav aria-label={label} className="px-rail fixed right-0 top-1/2 z-50 -translate-y-1/2 text-[13px] leading-[1.35] text-white mix-blend-difference">
      <ol>
        {stops.map((st, k) => {
          const here = k === at && !done;
          const read = done || k < at;
          const open = here && !!st.sub?.length;
          return (
            <li key={st.id}>
              <a href={`#${st.id}`} onClick={(e) => (e.preventDefault(), go(st.id))} aria-current={here ? 'location' : undefined} className="px-rail-stop" data-state={here ? 'here' : read ? 'read' : 'ahead'}>
                <span className="px-rail-name">{st.label}</span>
                <i aria-hidden className="px-rail-dot" />
              </a>
              {st.sub && (
                <ol className="px-rail-sub" data-open={open ? '' : undefined} aria-hidden={!open}>
                  {st.sub.map((m) => {
                    const on = open && m.id === sub;
                    const past = done || k < at || (open && sub !== null && st.sub!.findIndex((x) => x.id === m.id) < st.sub!.findIndex((x) => x.id === sub));
                    return (
                      <li key={m.id}>
                        <a href={`#${m.id}`} tabIndex={open ? undefined : -1} onClick={(e) => (e.preventDefault(), go(m.id))} aria-current={on ? 'location' : undefined} className="px-rail-stop px-rail-moment" data-key={m.key ? '' : undefined} data-state={on ? 'here' : past ? 'read' : 'ahead'}>
                          <span className="px-rail-name tabular-nums">{m.label}</span>
                          <i aria-hidden className="px-rail-dot" />
                        </a>
                      </li>
                    );
                  })}
                </ol>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
