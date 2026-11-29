'use client';

import { useEffect, useRef, useState } from 'react';
import { useT } from '@/components/i18n';

const INK = '#0a0a0a';

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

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
    const pts = Array.from(tr.querySelectorAll<HTMLElement>('[data-x]'));
    // On a touch screen the system moves the page on its own thread, and a script that follows the scroll is always a
    // little behind it. Nothing follows the finger there: the line plays once, when it is reached.
    if (!calm.matches && window.matchMedia('(hover: none) and (pointer: coarse)').matches) {
      const w = tr.clientWidth;
      pts.forEach((pt) => {
        pt.style.transform = `translate3d(${-((Number(pt.dataset.x) - 1.5) / 100) * w}px,0,0)`;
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
            pt.style.transition = `transform 1400ms cubic-bezier(0.165, 0.84, 0.44, 1) ${i * 110}ms`;
            pt.style.transform = 'translate3d(0,0,0)';
            name.style.transition = `opacity 600ms ease ${900 + i * 110}ms`;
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
    let was = -1;
    const draw = () => {
      raf = 0;
      const vh = window.innerHeight;
      // 0 when the line comes into the window, 1 once it has travelled to a little above the middle
      const p = calm.matches ? 1 : clamp((vh * 0.94 - el.getBoundingClientRect().top) / (vh * 0.52));
      if (p === was) return;
      was = p;
      const w = tr.clientWidth;
      pts.forEach((pt, i) => {
        // each domain leaves a little after the one before, and slows down as it reaches its place
        const e = inOut(clamp((p - i * 0.06) / 0.74));
        pt.style.transform = `translate3d(${-(1 - e) * ((Number(pt.dataset.x) - 1.5) / 100) * w}px,0,0)`;
        (pt.lastElementChild as HTMLElement).style.opacity = String(clamp((e - 0.8) / 0.2));
      });
      setLate(p > 0.5);
    };
    const ask = () => {
      if (near && !raf) raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        ask();
      },
      { rootMargin: '25% 0px 25% 0px' }
    );
    io.observe(el);
    draw();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    calm.addEventListener('change', ask);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      calm.removeEventListener('change', ask);
    };
  }, []);
  return (
    <figure ref={ref}>
      <div className="flex justify-between text-[14px] leading-[1.6] md:text-[13px]">
        <span>{t('Proxy demande tout', 'Proxy asks for everything')}</span>
        <span className="hidden tabular-nums text-black/60 md:inline">{late ? t('Trois semaines plus tard', 'Three weeks later') : t('Premier jour', 'Day one')}</span>
        <span>{t('Proxy agit en silence', 'Proxy acts silently')}</span>
      </div>
      <div ref={track} className="relative mt-6 h-[150px] md:h-[110px]">
        <div className="absolute left-0 right-0 top-[9px] h-px bg-black/20" />
        <div className="absolute left-0 top-[4px] h-[11px] w-px bg-black/40" />
        <div className="absolute right-0 top-[4px] h-[11px] w-px bg-black/40" />
        {doms.map((d, i) => (
          <div key={d.name} data-x={d.x} className="absolute top-0 w-0" style={{ left: `${d.x}%` }}>
            <span className="block h-[19px] w-[19px] -translate-x-1/2 rounded-full border-[5px] border-white" style={{ background: INK }} />
            <span
              className="absolute w-[96px] text-[12px] leading-snug text-black/60 md:w-[130px] md:text-[13px]"
              style={{
                top: i % 2 ? 70 : 30,
                left: i === 0 ? -13.5 : i === doms.length - 1 ? 'auto' : 0,
                right: i === doms.length - 1 ? -13.5 : 'auto',
                transform: i === 0 || i === doms.length - 1 ? 'none' : 'translateX(-50%)',
                textAlign: i === 0 ? 'left' : i === doms.length - 1 ? 'right' : 'center',
              }}
            >
              {d.name}
            </span>
          </div>
        ))}
      </div>
    </figure>
  );
}
