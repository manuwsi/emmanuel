'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useT } from '@/components/i18n';

/**
 * Le parcours, sur un seul téléphone : la page défile, l'écran change, l'étape s'allume.
 * Les neuf écrans sont ceux livrés ; ils restent à leur taille d'origine (390 px de large au plus).
 */
export default function Parcours() {
  const t = useT();
  const stages = [
    { name: t('Choisir son mentor', 'Choose a mentor'), from: 0 },
    { name: t('Échanger', 'Talk'), from: 2 },
    { name: t('Lire le visage', 'Read the face'), from: 4 },
    { name: t('Apprendre le geste', 'Learn the technique'), from: 6 },
    { name: t('Prolonger en boutique', 'Continue in store'), from: 8 },
  ];
  const screens = [
    { f: '01-cover', d: t('L’accueil AI:tutor.', 'The AI:tutor welcome.') },
    { f: '02-select-haruto', d: t('Trois mentors : Yoko, Ren ou Haruto.', 'Three mentors: Yoko, Ren or Haruto.') },
    { f: '03-chat', d: t('Quelques questions pour comprendre ce qu’elle veut.', 'A few questions to understand what she wants.') },
    { f: '04-camera-cta', d: t('Le mentor propose d’allumer la caméra.', 'The mentor offers to turn on the camera.') },
    { f: '05-face-scan', d: t('Les proportions du visage, relevées par la caméra.', 'The face’s proportions, read by the camera.') },
    { f: '06-brow-shape', d: t('Une forme de sourcil recommandée, les autres à côté.', 'One recommended brow shape, the others beside it.') },
    { f: '07-pencil', d: t('Le crayon, avec ses repères sur le visage.', 'The pencil, with its guides on the face.') },
    { f: '08-flex-styler', d: t('Le flex styler, pour fixer.', 'The flex styler, to set.') },
    { f: '09-recommendations', d: t('Les produits utilisés, et un rendez-vous en boutique.', 'The products used, and an in-store booking.') },
  ];
  const N = screens.length;
  const ref = useRef<HTMLElement>(null);
  const [k, setK] = useState(0);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(0.9999, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      setK(Math.floor(p * N));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); if (raf) cancelAnimationFrame(raf); };
  }, [N]);

  const stage = stages.reduce((a, s, i) => (k >= s.from ? i : a), 0);

  return (
    <section ref={ref} data-top-dark className="relative bg-[#16070a] text-white" style={{ height: `${N * 46 + 100}vh` }} aria-label={t('Le parcours, en neuf écrans', 'The journey, in nine screens')}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden px-2 md:px-3">
        <div className="grid grid-cols-1 items-center gap-x-3 gap-y-5 md:grid-cols-12">
          {/* les cinq temps du parcours */}
          <ol className="order-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] md:order-1 md:col-span-4 md:block md:space-y-2 md:text-[clamp(22px,2.1vw,38px)] md:font-medium md:leading-[1.08] md:tracking-[-0.035em]">
            {stages.map((s, i) => (
              <li key={s.name} className={`transition-opacity duration-500 ${i === stage ? 'opacity-100' : 'opacity-30'}`} aria-current={i === stage ? 'step' : undefined}>
                {s.name}
              </li>
            ))}
          </ol>

          {/* le téléphone */}
          <div className="order-1 mx-auto w-[min(56vw,calc(58svh*390/844))] md:order-2 md:col-span-4 md:w-[min(300px,calc(72svh*390/844))]">
            <div className="relative w-full overflow-hidden rounded-[7%/3.3%] shadow-[0_40px_90px_-30px_rgba(0,0,0,.8)]" style={{ aspectRatio: '390/844' }}>
              {screens.map((s, i) => (
                <Image key={s.f} src={`/shu-flow-${s.f}.png`} alt={s.d} fill unoptimized priority={i < 2} sizes="300px" className={`object-cover transition-opacity duration-500 ease-out ${i === k ? 'opacity-100' : 'opacity-0'}`} />
              ))}
            </div>
          </div>

          {/* ce que montre l'écran */}
          <div className="order-3 md:col-span-3 md:col-start-10" aria-live="polite">
            <p className="text-[13px] tabular-nums text-white/55">
              {String(k + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}
            </p>
            <p className="mt-2 min-h-[2.8em] max-w-[26ch] text-[15px] leading-[1.4] md:text-[14px]">{screens[k].d}</p>
            <div className="mt-4 flex gap-[3px]" aria-hidden>
              {screens.map((s, i) => (
                <span key={s.f} className={`block h-px flex-1 transition-colors duration-500 ${i <= k ? 'bg-white' : 'bg-white/25'}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
