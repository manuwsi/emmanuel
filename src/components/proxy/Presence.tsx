'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';
import { useT } from '@/components/i18n';
import { FT } from '@/components/project/ProjectPage';
import { INK, NR, T, WARN } from './marks';
import { Onde, Shown } from './Onde';
import { STOP, WAIT, WORK } from './ondeShader';

const ORDER: Shown[] = ['work', 'wait', 'stop'];
/** How many beats each state is held while the piece plays by itself. */
const HOLD: Record<Shown, number> = { work: 12, wait: 6, stop: 7 };
/** The beat of the piece: slower than the small presence of the screens, because what is large has further to travel. */
const BEAT = 760;

/**
 * The twenty-five points, printed: a lit point is a full dot, a half-lit one a smaller dot, a point at rest a speck.
 * The same screen of dots as the autonomy ramp, at the scale of a poster. It keeps the interface's beat.
 */
function Lattice({ st, i }: { st: Shown; i: number }) {
  const f = st === 'work' ? WORK[i % WORK.length] : st === 'wait' ? WAIT : STOP;
  return (
    <div aria-hidden className="grid h-full w-full grid-cols-5 grid-rows-5">
      {f.split('').map((c, k) => (
        <span key={k} className="relative block">
          <i className="absolute left-1/2 top-1/2 block h-[3px] w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#121212] lg:h-[clamp(4px,0.3vw,7px)] lg:w-[clamp(4px,0.3vw,7px)]" />
          <i
            className="px-point absolute left-[20.5%] top-[20.5%] block h-[59%] w-[59%] rounded-full"
            style={{ background: st === 'stop' ? WARN : INK, transform: `scale(${c === '.' ? 0 : c === 'h' ? 0.52 : 1})` }}
          />
        </span>
      ))}
    </div>
  );
}

/**
 * The presence, twice, at one height: the grid as it is ruled, and the same twenty-five points as rain on still water.
 * A point that lights on the left is a drop that falls on the right. The piece goes through the three states by itself;
 * a state that is picked stays.
 */
export function PresencePiece({ labels, says, children }: { labels: Record<Shown, string>; says: Record<Shown, string>; children?: ReactNode }) {
  const t = useT() as T;
  const [st, setSt] = useState<Shown>('work');
  const [i, setI] = useState(0);
  const [isLive, setIsLive] = useState(false);
  const [held, setHeld] = useState(false);
  const root = useRef<HTMLElement>(null);
  const now = useRef({ st, held, isLive, since: 0 });
  now.current.st = st;
  now.current.held = held;
  now.current.isLive = isLive;

  // the beat, only while someone can see the piece
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let id: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !id) id = setInterval(() => setI((x) => x + 1), BEAT);
      else if (!e.isIntersecting && id) {
        clearInterval(id);
        id = undefined;
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      if (id) clearInterval(id);
    };
  }, []);

  // one state after the other, until the reader picks one
  useEffect(() => {
    const n = now.current;
    if (!i || n.held || !n.isLive) return;
    n.since += 1;
    if (n.since < HOLD[n.st]) return;
    n.since = 0;
    setSt(ORDER[(ORDER.indexOf(n.st) + 1) % ORDER.length]);
  }, [i]);

  const pick = (s: Shown) => {
    setHeld(true);
    setSt(s);
  };
  // if the browser cannot draw the water, its still shows Proxy at work: the grid then stays there too
  const shown = isLive ? st : 'work';

  return (
    <figure ref={root} data-world="onde" className="px-moment relative" style={{ ['--ph' as string]: 'min(36vw, 62svh)' }}>
      <div className="grid grid-cols-1 gap-x-3 gap-y-10 lg:grid-cols-12 lg:items-start">
        <div className="relative mx-2 aspect-square w-[62vw] max-w-[340px] md:mx-0 lg:col-span-5 lg:h-[var(--ph)] lg:w-[var(--ph)] lg:max-w-none">
          <div className="absolute -inset-[4.5%]">
            <Lattice st={shown} i={i} />
          </div>
        </div>
        <div data-top-dark className="relative aspect-[4/5] overflow-hidden bg-[#22252a] md:aspect-[16/10] lg:col-span-7 lg:col-start-6 lg:aspect-auto lg:h-[var(--ph)]">
          <Onde
            state={st}
            tick={i}
            onLive={setIsLive}
            alt={t(
              'Un lac immobile à l’aube, sous la brume. Une pluie y tombe en grille : vingt-cinq gouttes, chacune au centre de ses ronds dans l’eau.',
              'A still lake at dawn, under mist. Rain falls on it in a grid: twenty-five drops, each at the centre of its rings.'
            )}
          />
        </div>
      </div>

      <figcaption className="grid grid-cols-1 gap-x-3 gap-y-6 px-2 pt-7 md:px-0 lg:grid-cols-12 lg:pt-[3.4svh]">
        {/* like the presence in the product, the picture never goes without its sentence */}
        <p key={shown} aria-live={held ? 'polite' : 'off'} className="px-read text-[24px] leading-[1.1] max-lg:order-1 lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:max-w-[22em] lg:text-[clamp(26px,2.2vw,46px)]" style={{ ...NR, color: INK, textWrap: 'balance' }}>
          {says[shown]}
        </p>
        <div className={`${FT} max-lg:order-2 lg:col-span-5 lg:col-start-1 lg:row-start-1`}>
          {isLive ? (
            <div role="group" aria-label={t('L’état de Proxy', 'Proxy’s state')} className="flex flex-col items-start">
              {ORDER.map((k) => {
                const on = st === k;
                return (
                  <button key={k} type="button" aria-pressed={on} onClick={() => pick(k)} className={`flex items-center gap-2 py-[3px] transition-colors duration-300 ${on ? 'text-[#0a0a0a]' : 'text-black/40 hover:text-black/70'}`} style={on && k === 'stop' ? { color: WARN } : undefined}>
                    <i aria-hidden className="block h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: on ? (k === 'stop' ? WARN : '#121212') : 'transparent', boxShadow: on ? undefined : 'inset 0 0 0 1px rgba(0,0,0,.3)' }} />
                    {labels[k]}
                  </button>
                );
              })}
            </div>
          ) : (
            <p>{labels.work}</p>
          )}
        </div>
        {children && <p className={`${FT} max-w-[440px] text-black/70 max-lg:order-3 lg:col-span-3 lg:col-start-6 lg:row-start-2 lg:pt-[1svh]`}>{children}</p>}
      </figcaption>
    </figure>
  );
}
