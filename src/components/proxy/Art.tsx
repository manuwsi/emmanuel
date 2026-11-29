'use client';

import { useEffect, useRef, useState } from 'react';
import { useT } from '@/components/i18n';

const INK = '#0a0a0a';

const clamp = (x: number) => Math.min(1, Math.max(0, x));
// leaves and arrives gently, without the surge in the middle that a long distance makes brutal
const soft = (x: number) => 0.5 - Math.cos(Math.PI * x) / 2;

/* ---------------------------------------------------------------------------------------------- */

/**
 * Trust, domain by domain. On day one every domain sits at "Proxy asks for everything"; three weeks later each one is
 * where Léa has set it. The scroll is the three weeks: as the line travels up the window, the domains leave the start
 * one after the other and reach their place; scroll back and they return. Without script, or for anyone who asked for
 * less motion, the line is simply shown as it stands three weeks later.
 */
export function TrustLine() {
  const t = useT();
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [late, setLate] = useState(true);
  const doms = [
    { name: t('Virements', 'Transfers'), x: 4 },
    { name: t('Courriels à un nouveau contact', 'Emails to a new contact'), x: 22 },
    { name: t('Achats au-dessus de 60 €', 'Purchases over €60'), x: 40 },
    { name: t('Agenda', 'Calendar'), x: 68 },
    { name: t('Classer des fichiers', 'Filing documents'), x: 94 },
  ];
  useEffect(() => {
    const el = ref.current;
    const tr = track.current;
    if (!el || !tr) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    // a phone reads the line from top to bottom: the domains come down it instead of crossing the window
    const tall = window.matchMedia('(max-width: 767px)');
    const pts = Array.from(tr.querySelectorAll<HTMLElement>('[data-x]'));
    const from = (pt: HTMLElement, e: number) => {
      const d = -(1 - e) * ((Number(pt.dataset.x) - 1.5) / 100);
      return tall.matches ? `translate3d(0,${d * tr.clientHeight}px,0)` : `translate3d(${d * tr.clientWidth}px,0,0)`;
    };
    // On a touch screen the system moves the page on its own thread, and a script that follows the scroll is always a
    // little behind it. Nothing follows the finger there: the line plays once, when it is reached.
    if (!calm.matches && window.matchMedia('(hover: none) and (pointer: coarse)').matches) {
      pts.forEach((pt) => {
        pt.style.transform = from(pt, 0);
        (pt.lastElementChild as HTMLElement).style.opacity = '0';
      });
      setLate(false);
      let timer = 0;
      const once = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          once.disconnect();
          pts.forEach((pt, i) => {
            const name = pt.lastElementChild as HTMLElement;
            pt.style.transition = `transform 1300ms cubic-bezier(0.165, 0.84, 0.44, 1) ${i * 110}ms`;
            pt.style.transform = 'translate3d(0,0,0)';
            name.style.transition = `opacity 600ms ease ${800 + i * 110}ms`;
            name.style.opacity = '1';
          });
          timer = window.setTimeout(() => setLate(true), 900);
        },
        { rootMargin: '0px 0px -30% 0px' }
      );
      once.observe(el);
      return () => {
        once.disconnect();
        window.clearTimeout(timer);
      };
    }
    let raf = 0;
    let near = false;
    // where the scroll says the line should be, and where it is shown: the second follows the first without haste, so
    // that a quick turn of the wheel never throws the domains across the window. They always take their time to arrive.
    let shown = -1;
    let last = 0;
    const goal = () => {
      const vh = window.innerHeight;
      // 0 once the line is inside the window, 1 when it reaches the middle: the place where it is read
      return calm.matches ? 1 : clamp((vh * 0.86 - el.getBoundingClientRect().top) / (vh * 0.36));
    };
    const draw = (now: number) => {
      raf = 0;
      const to = goal();
      if (shown < 0 || calm.matches) shown = to;
      else {
        // never faster than the whole journey in 3 s, in either direction; a slow scroll is followed exactly
        const step = Math.min(64, Math.max(0, now - last)) / 3000;
        shown = to > shown ? Math.min(to, shown + step) : Math.max(to, shown - step);
      }
      last = now;
      pts.forEach((pt, i) => {
        // each domain leaves a little after the one before, and slows down as it reaches its place
        const e = soft(clamp((shown - i * 0.06) / 0.74));
        pt.style.transform = from(pt, e);
        (pt.lastElementChild as HTMLElement).style.opacity = String(clamp((e - 0.8) / 0.2));
      });
      setLate(shown > 0.5);
      if (shown !== to && near) raf = requestAnimationFrame(draw);
    };
    const ask = () => {
      if (near && !raf) raf = requestAnimationFrame(draw);
    };
    const again = () => {
      shown = -1;
      ask();
    };
    const io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        ask();
      },
      { rootMargin: '25% 0px 25% 0px' }
    );
    io.observe(el);
    draw(performance.now());
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', again);
    calm.addEventListener('change', again);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', again);
      calm.removeEventListener('change', again);
    };
  }, []);
  return (
    <figure ref={ref} className="px-trust text-[15px] md:text-[clamp(13px,0.92vw,22px)]">
      <div className="flex items-baseline justify-between leading-[1.3]">
        <span className="font-medium md:text-[1.45em] md:tracking-[-0.02em]">{t('Proxy demande tout', 'Proxy asks for everything')}</span>
        <span className="hidden tabular-nums text-black/60 md:inline">{late ? t('Trois semaines plus tard', 'Three weeks later') : t('Premier jour', 'Day one')}</span>
        <span className="font-medium max-md:hidden md:text-[1.45em] md:tracking-[-0.02em]">{t('Proxy agit en silence', 'Proxy acts silently')}</span>
      </div>
      <div ref={track} className="relative mt-5 h-[330px] md:mt-[1.7em] md:h-[8.2em]">
        <div className="absolute bg-black/25 max-md:bottom-0 max-md:left-[9px] max-md:top-0 max-md:w-px md:left-0 md:right-0 md:top-[0.73em] md:h-px" />
        <div className="absolute bg-black/40 max-md:left-[4px] max-md:top-0 max-md:h-px max-md:w-[11px] md:left-0 md:top-[0.3em] md:h-[0.86em] md:w-px" />
        <div className="absolute bg-black/40 max-md:bottom-0 max-md:left-[4px] max-md:h-px max-md:w-[11px] md:right-0 md:top-[0.3em] md:h-[0.86em] md:w-px" />
        {doms.map((d, i) => (
          <div key={d.name} data-x={d.x} className="absolute max-md:left-0 max-md:top-[calc(var(--x)*1%)] max-md:h-0 md:left-[calc(var(--x)*1%)] md:top-0 md:w-0" style={{ ['--x' as string]: d.x }}>
            <span className="block h-[19px] w-[19px] rounded-full border-[5px] border-white max-md:-translate-y-1/2 md:h-[1.46em] md:w-[1.46em] md:-translate-x-1/2 md:border-[0.38em]" style={{ background: INK }} />
            <span className="px-trust-name" data-row={i % 2} data-end={i === 0 ? 'first' : i === doms.length - 1 ? 'last' : undefined}>
              {d.name}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-5 font-medium leading-[1.3] md:hidden">{t('Proxy agit en silence', 'Proxy acts silently')}</p>
    </figure>
  );
}
