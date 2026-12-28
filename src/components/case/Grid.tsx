import type { ReactNode } from 'react';
import { FT } from '@/components/project/ProjectPage';

/**
 * The grammar of a case, as validated on Proxy and MUÉ: twelve columns, three sizes of type. What is said larger stands on
 * the left half; the running text starts on the seventh and the tenth column; nothing is ruled, boxed or numbered.
 */
export const SAY = 'text-[24px] font-medium leading-[1.14] tracking-[-0.03em] md:text-[clamp(30px,1.9vw,44px)] md:leading-[1.1]';
export const READ = 'text-[19px] font-medium leading-[1.3] tracking-[-0.02em] [text-wrap:pretty] md:text-[clamp(19px,1.5vw,26px)]';
export const G = 'grid grid-cols-1 gap-x-3 lg:grid-cols-12';
export const T7 = 'lg:col-span-3 lg:col-start-7';
export const T10 = 'lg:col-span-3 lg:col-start-10';
/** A whole screen is never taller than the window. */
export const FIT = 'w-full lg:max-w-[calc((100svh-16svh-56px)*1.7778)]';

/** One part of the case. Its name goes to the breadcrumb; in the page it only shows on a phone. */
export function Part({ chapter, children, top = 'pt-24 lg:pt-[19svh]', className = '', night }: { chapter: string; children: ReactNode; top?: string; className?: string; night?: boolean }) {
  return (
    <section data-chapter={chapter} className={`relative scroll-mt-16 px-2 md:px-3 ${top} ${className}`}>
      <p className={`${FT} pb-6 lg:hidden ${night ? 'text-white/60' : 'text-black/60'}`}>{chapter}</p>
      {children}
    </section>
  );
}

/** The small text: what a picture cannot say by itself. */
export function Txt({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`${FT} max-w-[440px] space-y-3 text-black/70 [text-wrap:pretty] lg:pr-6 ${className}`}>{children}</div>;
}

/** The words that follow a picture, on the axis of the page. */
export function Words({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`${G} gap-y-5 pt-8 lg:pt-[5svh] ${className}`}>{children}</div>;
}

/** A part opens on one line of the grid: what it says on the left half, its reasoning on the seventh and tenth columns. */
export function Head({ say, a, b, size = SAY, wide }: { say: ReactNode; a?: ReactNode; b?: ReactNode; size?: string; wide?: boolean }) {
  return (
    <div className={`${G} items-start gap-y-6`}>
      <div className={`${size} ${wide ? 'max-w-[40ch]' : 'max-w-[22ch]'} lg:col-span-6`}>{say}</div>
      {a && <Txt className={`${T7} lg:pt-[0.5vw]`}>{a}</Txt>}
      {b && <Txt className={`${T10} lg:pt-[0.5vw]`}>{b}</Txt>}
    </div>
  );
}

/**
 * A table without rules: what is named stands on the left half at reading size, its two columns of text on the axis of the
 * page. On a phone each cell carries the name of its column.
 */
export function Rows({ head, rows, sep, mute }: { head: [string, string, string]; rows: { k: ReactNode; a: ReactNode; b: ReactNode }[]; sep: string; mute?: 'a' | 'b' }) {
  const tone = (c: 'a' | 'b') => (mute === c ? 'text-black/60' : mute ? 'text-[#0a0a0a]' : 'text-black/70');
  return (
    <div className={`${FT} pt-12 lg:pt-[8svh]`}>
      <div className={`${G} hidden pb-3 text-black/60 lg:grid`}>
        <span className="lg:col-span-6">{head[0]}</span>
        <span className={T7}>{head[1]}</span>
        <span className={T10}>{head[2]}</span>
      </div>
      {rows.map((r, i) => (
        <div key={i} className={`${G} gap-y-2 py-5 lg:py-[2.4svh]`}>
          <p className={`${READ} max-w-[26ch] text-[#0a0a0a] lg:col-span-6`}>{r.k}</p>
          <p className={`max-w-[440px] lg:pr-6 ${tone('a')} ${T7}`}>
            <span className="text-black/60 lg:hidden">
              {head[1]}
              {sep}
            </span>
            {r.a}
          </p>
          <p className={`max-w-[440px] lg:pr-6 ${tone('b')} ${T10}`}>
            <span className="text-black/60 lg:hidden">
              {head[2]}
              {sep}
            </span>
            {r.b}
          </p>
        </div>
      ))}
    </div>
  );
}

/** The last lines of a case: its sources, and what in it is scenario or generated. */
export function Colophon({ sources, notes, numbered }: { sources: [string, ReactNode][]; notes: [string, ReactNode][]; numbered?: boolean }) {
  return (
    <section className={`px-2 pt-24 md:px-3 lg:pt-[19svh] ${G} gap-y-6 ${FT}`} data-chapter="Colophon">
      <div className="lg:col-span-6 lg:pr-[8%]">
        <p className="text-black/60">Sources</p>
        <ul className="mt-2 max-w-[560px] space-y-1">
          {sources.map(([href, name], i) => (
            <li key={href} id={numbered ? `src-${i + 1}` : undefined} className={numbered ? 'grid scroll-mt-24 grid-cols-[22px_minmax(0,1fr)]' : undefined}>
              {numbered && <span className="tabular-nums text-black/60">{i + 1}</span>}
              <a href={href} target="_blank" rel="noreferrer" className="underline decoration-black/25 underline-offset-[3px] hover:decoration-black">
                {name}
              </a>
            </li>
          ))}
        </ul>
      </div>
      {notes.map(([k, v], i) => (
        <div key={k} className={i % 2 ? T10 : T7}>
          <p className="text-black/60">{k}</p>
          <div className="mt-2 max-w-[440px] lg:pr-6">{v}</div>
        </div>
      ))}
    </section>
  );
}
