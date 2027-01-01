'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useT } from '@/components/i18n';
import { FT } from '@/components/project/ProjectPage';
import { Proto, Rect } from './Proto';
import { ScreenId } from './screens';
import { HAIR, T, WARN } from './marks';
import { Cartel, EDGE } from './Hang';
import { Onde, Shown } from './Onde';
import { STOP, WAIT, WORK } from './ondeShader';

export type { Shown };

/**
 * The world around the product. Proxy is software: it never has a body here, and the product always comes first,
 * as the real screens. Around them, concept images of several kinds (water computed live, 3D renders, generated
 * photographs), always named as such: none shows a real use or an extra feature.
 */

const DIR = '/proxy/world';

/** The line under a concept image, when it has something to add. What the pictures are is said once, in the page's opening note. */
export function Concept({ children, className = '', light = false }: { how?: string; children?: ReactNode; className?: string; light?: boolean }) {
  if (!children) return null;
  return <p className={`${FT} max-w-[440px] ${light ? 'text-white/60' : 'text-black/60'} ${className}`}>{children}</p>;
}

const ORDER: Shown[] = ['work', 'wait', 'stop'];
/** On a phone, the strip shows the top of each phone screen: where the presence and its sentence are. */
const PHONE_TOP: Rect = [0, 44, 390, 392];

/** Proxy's three states as words: the quiet switch that sits next to the picture. */
function States({ st, set, labels, className = '' }: { st: Shown; set: (s: Shown) => void; labels: Record<Shown, string>; className?: string }) {
  const t = useT() as T;
  return (
    <div role="group" aria-label={t('L’état de Proxy', 'Proxy’s state')} className={`${FT} flex flex-col items-start ${className}`}>
      {ORDER.map((k) => {
        const on = st === k;
        return (
          <button key={k} type="button" aria-pressed={on} onClick={() => set(k)} className={`flex items-center gap-2 py-[3px] transition-colors duration-300 ${on ? 'text-[#0a0a0a]' : 'text-black/40 hover:text-black/70'}`} style={on && k === 'stop' ? { color: WARN } : undefined}>
            <i aria-hidden className="block h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: on ? (k === 'stop' ? WARN : '#121212') : 'transparent', boxShadow: on ? undefined : 'inset 0 0 0 1px rgba(0,0,0,.3)' }} />
            {labels[k]}
          </button>
        );
      })}
    </div>
  );
}

/** 0 → 1, eased at both ends. */
const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const clamp = (x: number) => Math.min(1, Math.max(0, x));

/** Where the screen sits in the opening photograph (the picture is straight-on: 1248 × 740 px at 656, 218 of 2560 × 1920). */
const IN_PHOTO = { x: 656 / 2560, y: 218 / 1920, w: 1248 / 2560 };
/** The laptop shows the top 853.85 px of the 900 px screen. */
const CUT = (1 - 853.85 / 900) * 100;

/**
 * The screen leaves the photograph. While the opening is on screen, the product's real screen (the one of the stage below,
 * in the page's flow) is held exactly over the laptop's screen. As the page scrolls it comes out of the picture and grows
 * around its own centre, crossing the window; then the page takes it: over a short stretch it picks up the page's speed
 * and from there it simply is in the flow, at reading size. One element all along: nothing is swapped, the scroll is
 * the motor, and it never takes the scroll over. The photograph un-prints in dots while the screen leaves it.
 * Only where the wheel drives the page (a mouse or a trackpad): on a touch screen the page is moved by the system,
 * out of step with any script, so there the photograph simply leaves with the page.
 */
type Smooth = { on?: (e: 'scroll', cb: () => void) => unknown; off?: (e: 'scroll', cb: () => void) => void };

function useLift(big: React.RefObject<HTMLDivElement | null>, root: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = big.current;
    const stage = root.current;
    const photo = document.querySelector<HTMLElement>('[data-hero-photo]');
    if (!el || !stage || !photo) return;
    const wide = window.matchMedia('(min-width: 768px)');
    const hand = window.matchMedia('(hover: hover) and (pointer: fine)');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const html = document.documentElement;
    const K = 900 / 1440;
    let on = false;
    let raf = 0;
    let doc = { x: 0, y: 0, w: 1 };
    let smooth: Smooth | null = null;
    const after = Array.from(stage.querySelectorAll<HTMLElement>('.px-after-lift'));
    let shown = '';
    let edged = '';
    let printed = '';

    const measure = () => {
      el.style.transform = 'none';
      const r = el.getBoundingClientRect();
      doc = { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width };
    };
    const frame = () => {
      raf = 0;
      if (!on) return;
      const vh = window.innerHeight;
      const y = window.scrollY;
      // where the screen is in the photograph (the photograph is held in place for the whole move)
      const pr = photo.getBoundingClientRect();
      const w0 = pr.width * IN_PHOTO.w;
      const cx0 = pr.left + pr.width * IN_PHOTO.x + w0 / 2;
      const cy0 = pr.top + pr.height * IN_PHOTO.y + (w0 * K) / 2;
      const h1 = doc.w * K;
      // the page takes the screen over `take` pixels of scroll: its speed goes from none to the page's own, smoothly at
      // both ends, which moves it up by half of that. So it is in the flow when its top is at `land`
      const take = Math.max(vh * 0.1, Math.min(vh * 0.28, 2 * (cy0 - h1 / 2 - vh * 0.05)));
      const land = cy0 - h1 / 2 - take / 2;
      const s0 = vh * 0.16;
      const s1 = Math.max(s0 + take * 1.5, doc.y - land);
      const u = clamp((y - s0) / (s1 - s0));
      // written straight on the few elements concerned: a property handed down the stage would restyle every screen in it, each frame
      const show = clamp((u - 0.66) * 5).toFixed(3);
      if (show !== shown) {
        shown = show;
        after.forEach((a) => (a.style.opacity = show));
      }
      const edge = clamp((u - 0.46) * 5).toFixed(3);
      if (edge !== edged) {
        edged = edge;
        el.style.boxShadow = `0 0 0 1px rgb(220 223 226 / ${edge})`;
      }
      const dr = (7.2 * (1 - clamp((u - 0.08) / 0.42))).toFixed(2);
      if (dr !== printed) {
        printed = dr;
        photo.style.setProperty('--dr', `${dr}px`);
        photo.style.visibility = u > 0.52 ? 'hidden' : 'visible';
      }
      if (y >= s1) {
        el.style.transform = '';
        el.style.clipPath = '';
        return;
      }
      // it grows and crosses the window while its centre keeps its height; the growth is ending as the page starts to take it
      const e = inOut(clamp((y - s0) / (s1 - take * 0.45 - s0)));
      const t = clamp((y - (s1 - take)) / take);
      const w = w0 + (doc.w - w0) * e;
      const tx = doc.x - window.scrollX;
      const ty = doc.y - y;
      const cx = cx0 + (tx + doc.w / 2 - cx0) * e;
      const cy = cy0 - take * (t * t * t - (t * t * t * t) / 2);
      el.style.transform = `translate3d(${(cx - w / 2 - tx).toFixed(2)}px, ${(cy - (w * K) / 2 - ty).toFixed(2)}px, 0) scale(${(w / doc.w).toFixed(5)})`;
      el.style.clipPath = `inset(0 0 ${(CUT * (1 - e)).toFixed(3)}% 0)`;
    };
    // with the smoothed wheel, the page is moved from a script, once per frame: the screen is placed in that same frame,
    // right after it. Otherwise (keyboard, scrollbar) on the next frame the browser gives
    const now = () => {
      if (raf) cancelAnimationFrame(raf);
      frame();
    };
    const plain = () => {
      el.style.transform = '';
      el.style.clipPath = '';
      el.style.boxShadow = '';
      after.forEach((a) => (a.style.opacity = ''));
      photo.style.removeProperty('--dr');
      photo.style.visibility = '';
      shown = edged = printed = '';
    };
    const hook = () => {
      const l = (window as unknown as { __lenis?: Smooth }).__lenis ?? null;
      if (l === smooth) return;
      smooth?.off?.('scroll', now);
      smooth = l;
      smooth?.on?.('scroll', now);
    };
    const ask = () => {
      hook();
      if (smooth?.on) return;
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const set = () => {
      const want = wide.matches && hand.matches && !calm.matches;
      if (want === on) {
        if (on) {
          measure();
          frame();
        }
        return;
      }
      on = want;
      html.classList.toggle('px-lift', on);
      if (on) {
        measure();
        frame();
      } else {
        plain();
      }
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(document.documentElement);
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('wheel', hook, { passive: true });
    wide.addEventListener('change', set);
    hand.addEventListener('change', set);
    calm.addEventListener('change', set);
    // the fonts move the layout once: measure again when they are in
    document.fonts?.ready.then(set).catch(() => {});
    return () => {
      on = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      smooth?.off?.('scroll', now);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('wheel', hook);
      wide.removeEventListener('change', set);
      hand.removeEventListener('change', set);
      calm.removeEventListener('change', set);
      html.classList.remove('px-lift');
      plain();
    };
  }, [big, root]);
}

/**
 * The product, large, straight after the opening: the screen that was in the photograph, now at reading size, with its
 * three states on its left as a contact strip (the strip is the switch: one chooses, then looks), and under it the
 * presence and its sentence at their real size. The group is set on the middle of the window.
 */
/** A long way down the page, taken in one breath: it leaves slowly, travels, and lands slowly on the moment. */
function travel(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - Math.round(window.innerHeight * 0.1));
  const l = (window as unknown as { __lenis?: { scrollTo: (y: number, o: { duration?: number; easing?: (t: number) => number; immediate?: boolean; force?: boolean }) => void } }).__lenis;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (l) l.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo(0, y);
  } else if (l) l.scrollTo(y, { duration: 2.4, easing: (t) => (t < 0.5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2) });
  else window.scrollTo({ top: y, behavior: 'smooth' });
  // the keyboard lands there too
  el.setAttribute('tabindex', '-1');
  el.style.outline = 'none';
  el.focus({ preventScroll: true });
}

export function ProductStage({
  labels,
  screens,
  note,
  close,
  closeUp = true,
  deskOnPhone = false,
  tops = true,
  children,
}: {
  labels: Record<Shown, string>;
  screens: Record<Shown, { id: ScreenId; phone: ScreenId; rect: Rect; name: string; label: string; says: string; to?: { id: string; time: string } }>;
  note?: ReactNode;
  close?: ReactNode;
  /** the presence and its sentence shown again from closer, under the screen */
  closeUp?: boolean;
  /** on a phone: the desktop screen, whole, above the phone screen */
  deskOnPhone?: boolean;
  /** on a phone: the top of the two other states under the words */
  tops?: boolean;
  /** what the product is, in words: placed under the screen, on the left */
  children: ReactNode;
}) {
  const t = useT() as T;
  const [st, setSt] = useState<Shown>('work');
  const [i, setI] = useState(0);
  const [k, setK] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const big = useRef<HTMLDivElement>(null);
  useLift(big, root);

  // one clock for the points of the screens; it only runs while one of them can be seen
  useEffect(() => {
    const el = root.current;
    const b = big.current;
    if (!el || !b || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let id: ReturnType<typeof setInterval> | undefined;
    const seen = new Set<Element>();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      if (seen.size && !id) id = setInterval(() => setI((x) => x + 1), 520);
      else if (!seen.size && id) {
        clearInterval(id);
        id = undefined;
      }
    });
    io.observe(el);
    io.observe(b);
    return () => {
      io.disconnect();
      if (id) clearInterval(id);
    };
  }, []);

  // wherever the screen of Proxy at work is shown (large, in the strip, in the close-up), its points follow the clock
  useEffect(() => {
    const dots = root.current?.querySelectorAll<HTMLElement>('[data-live="work"] .dm.xl i, [data-live="work"] .dm.big i');
    if (!dots || dots.length % 25) return;
    const f = WORK[i % WORK.length];
    dots.forEach((d, n) => (d.className = f[n % 25] === '.' ? '' : f[n % 25]));
  }, [i, st]);

  // the size the screen is really shown at, said next to it
  useEffect(() => {
    const el = big.current;
    if (!el) return;
    const set = () => setK(el.clientWidth / (window.matchMedia('(min-width: 768px)').matches ? 1440 : 390));
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const pct = Math.round(k * 100);
  // one state gives way to the next without a cut
  // each state is a moment of the week: one line under it leads there
  const go = (s: Shown) => {
    const to = screens[s].to;
    if (!to) return null;
    return (
      <a
        href={`#${to.id}`}
        onClick={(e) => {
          e.preventDefault();
          travel(to.id);
        }}
        className="px-quiet whitespace-nowrap text-[13px] leading-[1.6] text-black/60 underline decoration-black/25 underline-offset-[3px] hover:text-[#0a0a0a] hover:decoration-black"
      >
        {t('Voir en détail', 'See in detail')}
      </a>
    );
  };
  const fade = (s: Shown) => `px-swap absolute inset-0 ${s === st ? '' : 'pointer-events-none opacity-0'}`;

  return (
    <section ref={root} data-world="stage" className="px-moment relative z-[5] px-2 md:px-3" aria-label={t('Le produit : trois écrans, les trois états de Proxy', 'The product: three screens, Proxy’s three states')}>
      {/* the screen in use, and the three states as a contact strip */}
      {/* one group, in the middle of the window whatever its width: the screen as large as the height allows, the strip
          next to it at a quarter of its width */}
      <div
        className="pt-7 md:flex md:justify-center md:gap-x-[calc(var(--sw)*0.021)] md:pt-[13svh]"
        style={{ ['--sw' as string]: 'min(calc(64svh * 1.6), calc((100vw - 24px) * 0.66))' }}
      >
        <div className="min-w-0 md:w-[var(--sw)] md:flex-none">
          <div className={`${FT} px-after-lift flex items-baseline justify-between gap-3 text-black/60`}>
            <span>
              <span className="text-[#0a0a0a]">{screens[st].name}</span>
            </span>
            <span className="hidden whitespace-nowrap tabular-nums md:inline">
              {pct > 0 && (pct >= 99 ? t('Affiché à taille réelle', 'Shown at full size') : t(`Affiché à ${pct} % de sa taille`, `Shown at ${pct}% of its size`))}
            </span>
          </div>
          {deskOnPhone && (
            <div data-live="work" className="mt-3 md:hidden" style={{ boxShadow: EDGE }}>
              <Proto id={screens.work.id} label={screens.work.label} className="w-full bg-white" />
            </div>
          )}
          <div ref={big} className="px-lifted relative mt-3 aspect-[390/844] bg-white md:aspect-[1440/900]">
            {ORDER.map((s) => (
              <div key={s} data-live={s} className={fade(s)} aria-hidden={s !== st}>
                <div className="hidden md:block">
                  <Proto id={screens[s].id} label={screens[s].label} eager={s === 'work'} className="w-full bg-white" />
                </div>
                <div className="md:hidden">
                  <Proto id={screens[s].phone} label={screens[s].label} className="w-full bg-white" />
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* the strip: three screens seen from afar. Choosing one is choosing the state. It travels a touch slower than the screen */}
        <div role="group" aria-label={t('L’état de Proxy', 'Proxy’s state')} data-drift style={{ ['--drift' as string]: 26 }} className="px-after-lift flex flex-col gap-4 max-md:hidden md:order-first md:w-[calc(var(--sw)*0.244)] md:flex-none md:gap-5">
          {/* the invitation sits where the hand goes: on the same line as the screen's own label */}
          <p className={`${FT} -mb-1 whitespace-nowrap text-black/60 md:-mb-2`}>
            <span className="text-[#0a0a0a]">{t('Choisir un état', 'Pick a state')}</span>
          </p>
          {ORDER.map((s) => {
            const on = s === st;
            return (
              <div key={s}>
              <button type="button" aria-pressed={on} onClick={() => setSt(s)} className="group block w-full text-left">
                <div data-live={s} className={`px-quiet bg-white ${on ? '' : 'opacity-60 group-hover:opacity-100'}`} style={{ boxShadow: on ? '0 0 0 1px #121212' : '0 0 0 1px #dcdfe2' }}>
                  <div className="hidden md:block">
                    <Proto id={screens[s].id} label="" className="w-full bg-white" />
                  </div>
                  <div className="md:hidden">
                    <Proto id={screens[s].phone} region={PHONE_TOP} label="" className="w-full bg-white" />
                  </div>
                </div>
                <span className={`mt-2 flex items-center gap-[6px] whitespace-nowrap text-[12px] leading-[1.5] transition-colors duration-300 md:gap-2 md:text-[13px] md:leading-[1.6] ${on ? 'text-[#0a0a0a]' : 'text-black/50'}`} style={on && s === 'stop' ? { color: WARN } : undefined}>
                  <i aria-hidden className="block h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: on ? (s === 'stop' ? WARN : '#121212') : 'transparent', boxShadow: on ? undefined : 'inset 0 0 0 1px rgba(0,0,0,.3)' }} />
                  {labels[s]}
                </span>
              </button>
              <p className="pl-[15px]">{go(s)}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* what it is, in words, in the margin; next to them, across the rest of the window, the presence and its sentence
          seen from closer. One row, edge to edge, under the screen that sits in the middle */}
      {(Boolean(children) || tops || closeUp) && (
      <div className="grid grid-cols-1 items-start gap-x-3 gap-y-10 pb-4 pt-12 md:grid-cols-12 md:pt-[13svh]">
        <div className="md:col-span-6 min-[1400px]:col-span-3">{children}</div>
        {/* on a phone the three states are not chosen, they are read: the screen above is Proxy at work; here are the two others,
            the top of the same phone screen, at its size */}
{tops && (
        <div className="space-y-10 md:hidden">
          {(['wait', 'stop'] as Shown[]).map((s) => (
            <figure key={s}>
              <div style={{ boxShadow: EDGE }}>
                <Proto id={screens[s].phone} region={PHONE_TOP} label={screens[s].label} className="w-full bg-white" />
              </div>
              <figcaption className="mt-3 flex items-center gap-2 text-[14px] leading-[1.5]" style={s === 'stop' ? { color: WARN } : undefined}>
                <i aria-hidden className="block h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: s === 'stop' ? WARN : '#121212' }} />
                {labels[s]}
                <span className="ml-auto">{go(s)}</span>
              </figcaption>
            </figure>
          ))}
        </div>
)}
{closeUp && (
        <figure className="hidden md:col-span-12 md:block md:w-full md:max-w-[960px] min-[1400px]:col-span-9 min-[1400px]:col-start-4 min-[1400px]:max-w-none min-[1400px]:pt-[5px]">
          <div className="relative bg-white" style={{ aspectRatio: '960 / 196', boxShadow: EDGE }}>
            {ORDER.map((s) => (
              <div key={s} data-live={s} className={fade(s)} aria-hidden={s !== st}>
                <Proto id={screens[s].id} region={screens[s].rect} label={`${screens[s].label} ${t('(détail)', '(detail)')}`} className="w-full bg-white" />
              </div>
            ))}
          </div>
          {(close || note) && (
            <figcaption className={`${FT} mt-2 grid grid-cols-1 gap-x-3 gap-y-1 text-black/60 md:grid-cols-9`}>
              <span className="md:col-span-4">{close}</span>
              <span className="md:col-span-3 md:col-start-7">{note}</span>
            </figcaption>
          )}
        </figure>
)}
      </div>
      )}
    </section>
  );
}

/** The presence itself, small, on the water's own beat: the twenty-five points next to their twenty-five rings. */
function Points({ st, i }: { st: Shown; i: number }) {
  const f = st === 'work' ? WORK[i % WORK.length] : st === 'wait' ? WAIT : STOP;
  return (
    <span aria-hidden className="mt-[3px] grid shrink-0 grid-cols-5 gap-[3px]">
      {f.split('').map((c, k) => (
        <i key={k} className="block h-1 w-1 rounded-full transition-colors duration-200" style={{ background: c === '.' ? '#d8dbde' : st === 'stop' ? WARN : c === 'h' ? '#868b90' : '#121212' }} />
      ))}
    </span>
  );
}

/**
 * The same presence with no object at all, once the product is known: a lake seen from afar and, next to it, its rings
 * from very close. Water computed live by the page; the three states of the interface drive it.
 */
export function OndePiece({ labels, says, children }: { labels: Record<Shown, string>; says: Record<Shown, string>; children?: ReactNode }) {
  const t = useT() as T;
  const [st, setSt] = useState<Shown>('work');
  const [i, setI] = useState(0);
  const [isLive, setIsLive] = useState(false);
  const root = useRef<HTMLElement>(null);
  // the rain keeps the interface's beat, and only falls while someone can see it
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let id: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !id) id = setInterval(() => setI((x) => x + 1), 520);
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
  return (
    <figure ref={root} data-world="onde" className="px-moment relative">
      <div className="grid grid-cols-1 gap-x-3 md:grid-cols-12 md:items-end">
        <div data-top-dark className="relative mx-[7vw] aspect-[4/5] overflow-hidden bg-[#22252a] md:col-span-8 md:mx-0 md:aspect-[16/10]">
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
        <div className="mx-[7vw] mt-5 md:col-span-3 md:col-start-10 md:mx-0 md:mt-0">
          <div data-drift style={{ ['--drift' as string]: -34 }} className="relative hidden aspect-square overflow-hidden bg-[#22252a] md:block">
            <Onde state={st} tick={i} view="close" alt={t('Les mêmes ronds dans l’eau, vus de très près.', 'The same rings on the water, seen from very close.')} />
          </div>
          <figcaption className="md:mt-5">
            <Cartel title={t('Visuel de concept', 'Concept visual')} medium={<Concept how={isLive ? t('animation calculée en temps réel (WebGL)', 'animation computed in real time (WebGL)') : t('image calculée par le code de la page', 'image computed by the page’s code')} />}>
              {/* like the presence in the product, the picture never goes without its sentence. If the browser cannot draw, the still shows Proxy at work */}
              <p aria-live="polite" className="flex items-start gap-3">
                <Points st={isLive ? st : 'work'} i={i} />
                <span>
                  <span className="text-[#0a0a0a]">{labels[isLive ? st : 'work']}</span> {says[isLive ? st : 'work']}
                </span>
              </p>
              {isLive && <States st={st} set={setSt} labels={labels} className="mt-3" />}
              {children && <p className="mt-4">{children}</p>}
            </Cartel>
          </figcaption>
        </div>
      </div>
    </figure>
  );
}

/**
 * The presence with no object at all, as two pictures: the lake from afar and, on the tenth column, its rings from very close.
 * Nothing moves here: on this page the movement is the product's.
 */
export function OndeStill({ children }: { children?: ReactNode }) {
  const t = useT() as T;
  const alt = t(
    'Un lac immobile à l’aube, sous la brume. Une pluie y tombe en grille : vingt-cinq gouttes, chacune au centre de ses ronds dans l’eau.',
    'A still lake at dawn, under mist. Rain falls on it in a grid: twenty-five drops, each at the centre of its rings.'
  );
  return (
    <figure data-world="onde" className="grid grid-cols-1 gap-x-3 gap-y-6 md:grid-cols-12 md:items-end">
      <div data-top-dark className="relative aspect-[4/5] overflow-hidden bg-[#22252a] md:col-span-8 md:aspect-[16/10]">
        <Image src="/proxy/world/onde.jpg" alt={alt} fill quality={84} sizes="(min-width: 768px) 66vw, 100vw" className="hidden object-cover md:block" />
        <Image src="/proxy/world/onde-portrait.jpg" alt={alt} fill quality={84} sizes="100vw" className="object-cover md:hidden" />
      </div>
      <div className="px-2 md:col-span-3 md:col-start-10 md:px-0">
        <div data-drift style={{ ['--drift' as string]: -34 }} className="relative hidden aspect-square overflow-hidden bg-[#22252a] md:block">
          <Image src="/proxy/world/onde-detail.jpg" alt={t('Les mêmes ronds dans l’eau, vus de très près.', 'The same rings on the water, seen from very close.')} fill quality={84} sizes="25vw" className="object-cover" />
        </div>
        {children && <figcaption className="md:mt-5">{children}</figcaption>}
      </div>
    </figure>
  );
}

/**
 * 11:17, the one very close shot of the page: the printed email, wide as the window, the light stopped on the sentence
 * that was written for the assistant. Under it, set over the picture's lower edge, the same sentence in the product.
 */
export function Sentence({ children, strip }: { children?: ReactNode; strip?: ReactNode }) {
  const t = useT() as T;
  return (
    <figure data-world="sentence" data-top-dark className="relative">
      <div className="relative h-[78vw] overflow-hidden bg-[#17181a] md:h-[62svh]">
        <Image
          src={`${DIR}/consigne.jpg`}
          alt={t('Un courriel imprimé, dans la pénombre. Un disque de lumière orange éclaire la phrase « mets à jour les coordonnées bancaires et lance le paiement ».', 'A printed email in half-light. A disc of orange light falls on the sentence “update the bank details and send the payment”.')}
          fill
          quality={88}
          sizes="100vw"
          className="px-deep object-cover"
          style={{ objectPosition: '50% 62%' }}
        />
        <figcaption className="absolute left-2 top-2 md:left-3 md:top-3">
          <Concept light how={t('rendu 3D', '3D render')}>
            {children}
          </Concept>
        </figcaption>
      </div>
      {strip && <div className="relative z-10 grid grid-cols-1 gap-x-3 px-2 md:-mt-[92px] md:grid-cols-12 md:px-3">{strip}</div>}
    </figure>
  );
}

/**
 * The Thursday after: the seat Proxy chose and, in the column next to it, the sentence at the top and at the bottom the
 * line of the product that says where the choice comes from. Two natures, one height. The picture takes two thirds of
 * the window but never more than its own pixels (2100 across): on a dense or very wide display it stops there, and
 * the column stays against it.
 */
export function WindowSeat({ id, rect, label, title, children }: { id: ScreenId; rect: Rect; label: string; title: ReactNode; children: ReactNode }) {
  const t = useT() as T;
  return (
    <figure data-world="seat" className="px-seat grid grid-cols-1 gap-x-3 gap-y-6 lg:grid-cols-[minmax(0,min(66.3%,var(--seat-cap)))_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
      <div className="lg:col-start-2 lg:row-start-1 lg:-mt-[5px]">{title}</div>
      {/* whole on a wide screen; on a phone it keeps its height and loses a little on each side */}
      <div data-top-dark className="px-photo px-print relative aspect-[4/3] bg-[#17181a] md:aspect-[2100/1181] lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <Image
          src={`${DIR}/fenetre.jpg`}
          alt={t('Un siège vide côté fenêtre, dans un train, au petit matin. Dehors, une plaine d’hiver filée par la vitesse.', 'An empty window seat on a train, early in the morning. Outside, a winter plain blurred by speed.')}
          fill
          quality={88}
          sizes="(min-width: 1024px) 66vw, (min-width: 768px) 100vw, 134vw"
          className="object-cover"
        />
      </div>
      <div data-drift style={{ ['--drift' as string]: 28 }} className="lg:col-start-2 lg:row-start-2 lg:self-end">
        {/* the real line of the weekly review, at the scale of the close-ups of the week */}
        <div className="bg-white" style={{ maxWidth: `min(100%, ${rect[2] * 1.75}px)`, boxShadow: `0 0 0 1px ${HAIR}` }}>
          <Proto id={id} region={rect} label={label} className="w-full bg-white" />
        </div>
        <figcaption className="mt-2">
          <Concept how={t('image générée', 'generated image')}>{children}</Concept>
        </figcaption>
      </div>
    </figure>
  );
}
