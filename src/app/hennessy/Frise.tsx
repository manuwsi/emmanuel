'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useT } from '@/components/i18n';

type Item = { src: string; title: string; text: string };

/**
 * Le parcours de la tablette, comme on longe un mur d'exposition : la page défile, la frise avance.
 * Les six écrans sont montrés à la moitié de leur fichier (1366 px), jamais au-delà.
 */
export default function Frise({ items }: { items: Item[] }) {
  const t = useT();
  const N = items.length;
  const ref = useRef<HTMLElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = ref.current, vw = view.current, tr = track.current;
      if (!el || !vw || !tr) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      const max = Math.max(0, tr.scrollWidth - vw.clientWidth);
      tr.style.transform = `translate3d(${-p * max}px,0,0)`;
      setK(Math.min(N - 1, Math.round(p * (N - 1))));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); if (raf) cancelAnimationFrame(raf); };
  }, [N]);

  return (
    <section ref={ref} data-top-dark className="relative bg-[#0c0c0b] text-white" style={{ height: `${N * 55 + 100}vh` }} aria-label={t('Le parcours de la tablette, en six écrans', 'The tablet journey, in six screens')}>
      <div ref={view} className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <div className="flex items-baseline justify-between px-2 md:px-3">
          <p className="text-[13px] text-white/55">II · {t('Le parcours', 'The journey')}</p>
          <p className="text-[13px] tabular-nums text-white/55" aria-live="polite">
            {String(k + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}
          </p>
        </div>
        <h2 className="mt-3 max-w-[20ch] px-2 text-[28px] font-medium leading-[1.05] tracking-[-0.04em] md:px-3 md:text-[clamp(32px,3vw,56px)]">{t('Six écrans, un seul vrai choix : deux couleurs.', 'Six screens, one real choice: two colours.')}</h2>

        <div ref={track} className="mt-8 flex w-max gap-[5vw] px-2 will-change-transform md:mt-[5vh] md:gap-[4vw] md:px-3">
          {items.map((s, i) => (
            <figure key={s.src} className={`w-[80vw] shrink-0 transition-opacity duration-500 md:w-[min(683px,calc(52svh*1366/1024))] ${Math.abs(i - k) <= 1 ? 'opacity-100' : 'opacity-40'}`}>
              <Image src={s.src} alt={`${s.title} ${s.text}`} width={1366} height={1024} sizes="(max-width: 768px) 80vw, 683px" quality={90} priority={i === 0} className="block h-auto w-full" />
              <figcaption className="mt-3 grid grid-cols-[2.2em_1fr] text-[13px]">
                <span className="tabular-nums text-white/45">0{i + 1}</span>
                <span>
                  {s.title} <span className="text-white/55">{s.text}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
