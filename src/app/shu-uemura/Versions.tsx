'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useT } from '@/components/i18n';

/**
 * Trois itérations, sur les mêmes trois écrans : on change de version, les écrans se transforment sur place.
 * Tous les écrans sont ceux du projet, à leur taille d'origine.
 */
export default function Versions() {
  const t = useT();
  const V = [
    { k: t('Premier jet', 'First draft'), d: t('Les bases : un compte, une galerie de demandes, un chat neutre.', 'The groundwork: an account, a request gallery, a neutral chat.'), s: ['/shu-draft-login.png', '/shu-draft-chat.png', '/shu-draft-requests.png'] },
    { k: 'V1', d: t('La marque arrive : le rouge, le choix d’un mentor, l’analyse du visage. L’ensemble reste générique.', 'The brand arrives: the red, choosing a mentor, face analysis. The whole stays generic.'), s: ['/shu-v1-cover.png', '/shu-v1-mentor.png', '/shu-v1-facemesh.png'] },
    { k: t('Version finale', 'Final version'), d: t('Le savoir-faire de la maison : ses propres mesures du visage, des décors en béton dans l’esprit de Tokyo, des tutoriels liés aux produits.', 'The house’s craft: its own face measurements, concrete settings in a Tokyo spirit, product-linked tutorials.'), s: ['/shu-flow-01-cover.png', '/shu-flow-02-select-haruto.png', '/shu-flow-05-face-scan.png'] },
  ];
  const moments = [t('Entrer', 'Enter'), t('Rencontrer', 'Meet'), t('Analyser', 'Analyse')];
  const [v, setV] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const played = useRef(false);

  // à l'arrivée dans l'écran, les trois versions se succèdent une fois, puis la main est au visiteur
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(2); return; }
    const timers: number[] = [];
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || played.current) return;
      played.current = true;
      timers.push(window.setTimeout(() => setV(1), 1100), window.setTimeout(() => setV(2), 2300));
    }, { threshold: 0.45 });
    io.observe(el);
    return () => { io.disconnect(); timers.forEach(clearTimeout); };
  }, []);

  return (
    <div ref={ref} className="grid grid-cols-1 gap-x-3 gap-y-10 md:grid-cols-12 md:items-end">
      <div className="md:col-span-4">
        <div role="tablist" aria-label={t('Les trois versions', 'The three versions')} className="space-y-1">
          {V.map((x, i) => (
            <button key={x.k} type="button" role="tab" aria-selected={i === v} onClick={() => { played.current = true; setV(i); }} className={`block text-left text-[24px] font-medium leading-[1.1] tracking-[-0.035em] transition-colors duration-500 md:text-[clamp(26px,2.4vw,44px)] ${i === v ? 'text-[#0a0a0a]' : 'text-black/[0.28] hover:text-black/55'}`}>
              {x.k}
            </button>
          ))}
        </div>
        <p className="mt-5 min-h-[5em] max-w-[36ch] text-[15px] leading-[1.55] text-black/70 md:text-[14px]" aria-live="polite">{V[v].d}</p>
      </div>
      <div className="grid grid-cols-3 gap-x-3 md:col-span-7 md:col-start-6">
        {moments.map((m, c) => (
          <figure key={m}>
            <div className="relative w-full max-w-[300px] overflow-hidden rounded-[7%/3.3%] shadow-[0_30px_60px_-34px_rgba(0,0,0,.45)]" style={{ aspectRatio: '390/844' }}>
              {V.map((x, i) => (
                <Image key={x.s[c]} src={x.s[c]} alt={`${x.k} — ${m}`} fill unoptimized sizes="300px" className={`object-cover transition-opacity duration-700 ease-out ${i === v ? 'opacity-100' : 'opacity-0'}`} aria-hidden={i !== v} />
              ))}
            </div>
            <figcaption className="mt-3 text-[13px] text-black/55">{m}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
