'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';

/** True while the element is in the window (and stays false without motion: a loop then shows its frame at rest). */
export function useInView<E extends Element>(threshold = 0.35) {
  const ref = useRef<E>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // on a phone a figure is often taller than the window: there it counts as seen once its top is a quarter of the way up
    const narrow = window.matchMedia('(max-width: 767px)').matches;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), narrow ? { rootMargin: '0px 0px -24% 0px', threshold: 0 } : { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen] as const;
}

/** Léa's settings three weeks in, domain by domain, as the Autonomy screen shows them. On day one every domain is on 2, "Propose". */
const NOW = [2, 3, 2, 2, 4];
const INK = '#121212';
const OFF = '#e5e7e9';
const PENDING = 'repeating-linear-gradient(90deg,#121212 0 3px,transparent 3px 6px)';

/**
 * The Autonomy screen, played: every domain starts on "Propose", then finds its level, and the suggestion for trains
 * comes last. The screen inside is the product's own markup; only its bars, its "actuel" marks and the pending
 * suggestion are moved. `children` is the frame that holds the screen; `label` receives which of the two moments shows.
 */
export function LevelsLoop({ children, onMoment, className = '' }: { children: ReactNode; onMoment?: (late: boolean) => void; className?: string }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.4);
  const told = useRef(onMoment);
  told.current = onMoment;
  useEffect(() => {
    const el = ref.current;
    if (!el || !seen) return;
    let timers: ReturnType<typeof setTimeout>[] = [];
    let gone = false;
    type Row = { bars: HTMLElement[]; marks: HTMLElement[]; note: HTMLElement | null };
    let rows: Row[] | null = null;

    const prepare = () => {
      const table = el.querySelector<HTMLElement>('.px .ht');
      if (!table || table.children.length < 5) return false;
      rows = Array.from(table.children)
        .slice(0, 5)
        .map((row) => {
          const cells = Array.from(row.children[1]?.children ?? []) as HTMLElement[];
          const bars = cells.map((c) => c.children[0] as HTMLElement);
          const marks = cells.map((c) => {
            let m = c.querySelector<HTMLElement>('span.mono');
            if (!m) {
              m = document.createElement('span');
              m.className = 'mono';
              m.textContent = 'actuel';
              m.style.cssText = 'display:block;margin-top:6px;opacity:0';
              c.appendChild(m);
            }
            m.style.transition = 'opacity 420ms ease';
            return m;
          });
          bars.forEach((b) => (b.style.transition = 'background-color 620ms cubic-bezier(.65,0,.2,1), opacity 420ms ease'));
          const note = row.children[0]?.children[1] as HTMLElement | undefined;
          return { bars, marks, note: note ?? null };
        });
      const trains = rows[3];
      if (trains.note) trains.note.style.transition = 'opacity 520ms ease';
      return rows.every((r) => r.bars.length === 4);
    };

    /** One domain at one level; `pending` draws the suggestion one step further, as the screen does for trains. */
    const set = (r: number, level: number, pending = false) => {
      const row = rows![r];
      row.bars.forEach((b, c) => {
        const ahead = pending && c === level;
        b.style.background = ahead ? PENDING : c < level ? INK : OFF;
        b.style.opacity = ahead ? '.55' : '1';
      });
      row.marks.forEach((m, c) => (m.style.opacity = c === level - 1 ? '1' : '0'));
    };
    const dayOne = () => {
      NOW.forEach((_, r) => set(r, 2));
      const n = rows![3].note;
      if (n) n.style.opacity = '0';
      told.current?.(false);
    };
    const later = () => {
      told.current?.(true);
      timers.push(setTimeout(() => set(1, NOW[1]), 0));
      timers.push(setTimeout(() => set(4, NOW[4]), 380));
      timers.push(
        setTimeout(() => {
          set(3, NOW[3], true);
          const n = rows![3].note;
          if (n) n.style.opacity = '1';
        }, 1150)
      );
    };
    const run = () => {
      if (gone) return;
      timers.forEach(clearTimeout);
      timers = [];
      dayOne();
      timers.push(setTimeout(later, 2100));
      timers.push(setTimeout(run, 2100 + 6200));
    };

    // the screen's markup is written late (when the frame comes near the window): wait for it
    let mo: MutationObserver | undefined;
    if (prepare()) run();
    else {
      mo = new MutationObserver(() => {
        if (prepare()) {
          mo?.disconnect();
          run();
        }
      });
      mo.observe(el, { childList: true, subtree: true });
    }
    return () => {
      gone = true;
      mo?.disconnect();
      timers.forEach(clearTimeout);
      // left alone, the screen is the product's own: three weeks in
      if (rows) {
        NOW.forEach((lv, r) => set(r, lv, r === 3));
        const n = rows[3].note;
        if (n) n.style.opacity = '1';
      }
      told.current?.(true);
    };
  }, [ref, seen]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
