'use client';

import { useEffect, useRef, useState } from 'react';
import { useT } from '@/components/i18n';

/**
 * A screen of Colosse as live markup, not a picture: it stays sharp at any size. The page holds it at 1440 × 900 and
 * scales it to its place. The first time it comes into view it draws itself, once, like a plan: the street, the
 * buildings, the ground going down layer by layer, the machine coming in, the line of the present, then the rest.
 * On a phone it keeps a readable size and moves sideways with the finger (plain native scrolling).
 */
export default function Live({ src, label, className = '' }: { src: string; label: string; className?: string }) {
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [k, setK] = useState(0);
  const [over, setOver] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => {
      setK(el.clientWidth / 1440);
      setOver(el.clientWidth - el.parentElement!.clientWidth > 2);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = box.current;
    const f = frame.current;
    if (!el || !f) return;
    let seen = false;
    let ready = false;
    const go = () => {
      const w = f.contentWindow as (Window & { play?: () => void }) | null;
      if (seen && ready) w?.play?.();
    };
    const onLoad = () => {
      ready = true;
      go();
    };
    f.addEventListener('load', onLoad);
    if (f.contentDocument?.readyState === 'complete') onLoad();
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          seen = true;
          go();
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      f.removeEventListener('load', onLoad);
    };
  }, []);

  return (
    <figure className={className}>
      <div className="overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] max-md:-mx-2 max-md:px-2 [&::-webkit-scrollbar]:hidden">
        <div ref={box} role="img" aria-label={label} className="relative w-full min-w-[1000px] overflow-hidden bg-white md:min-w-0" style={{ aspectRatio: '1440 / 900', boxShadow: '0 0 0 1px rgb(10 10 10 / 0.1)' }}>
          <iframe
            ref={frame}
            src={src}
            title={label}
            tabIndex={-1}
            aria-hidden
            loading="lazy"
            className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
            style={{ width: 1440, height: 900, transform: `scale(${k})`, visibility: k ? 'visible' : 'hidden' }}
          />
        </div>
      </div>
      {over && <p className="mt-2 text-[13px] text-black/40 md:hidden">{t('Glisser →', 'Swipe →')}</p>}
    </figure>
  );
}
