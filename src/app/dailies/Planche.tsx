'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { useT } from '@/components/i18n';

/**
 * L'image du projet : la planche des treize prises d'un plan. Neuf sont barrées, quatre gardées, une seule est cerclée
 * au crayon gras, comme sur un rapport de tournage. Chaque prise garde sa ligne d'identité : plan, prise, modèle, coût.
 */
const TAKES = ['01', '02', '04', '05', '06', '08', '09', '11', '12', '13', '15', '16', '17'];
const KEPT = [3, 7, 9, 11];
const CIRCLED = 7;

export default function Planche() {
  const t = useT();
  return (
    <div>
      <div className="grid grid-cols-3 gap-x-2 gap-y-5 md:grid-cols-5 md:gap-x-3 md:gap-y-8">
        {TAKES.map((f, i) => {
          const kept = KEPT.includes(i);
          return (
            <motion.figure key={f} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.03 * i }} className="relative">
              <div className="relative aspect-video w-full">
                <Image src={`/dailies/film/tk${f}.jpg`} alt={t(`Plan 06, prise ${i + 1} sur 13${kept ? ', gardée' : ', écartée'}`, `Shot 06, take ${i + 1} of 13${kept ? ', kept' : ', rejected'}`)} fill sizes="(max-width: 768px) 33vw, 20vw" priority={i < 5} className={`object-cover ${kept ? '' : 'opacity-[0.34]'}`} />
                {!kept && (
                  <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 56" preserveAspectRatio="none" aria-hidden>
                    <path d="M3 53 L97 3" stroke="var(--gras)" strokeWidth="1.2" opacity="0.5" fill="none" vectorEffect="non-scaling-stroke" />
                  </svg>
                )}
                {i === CIRCLED && (
                  <svg className="pointer-events-none absolute -left-[13%] -top-[24%] w-[126%] overflow-visible" viewBox="0 0 400 240" aria-hidden>
                    <motion.path d="M52 128 C40 60 150 18 232 22 C330 28 378 84 356 142 C334 204 214 226 132 210 C70 198 44 164 60 110 C70 76 104 52 150 40" fill="none" stroke="var(--gras)" strokeWidth="5" strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, margin: '-12% 0px' }} transition={{ duration: 1.1, delay: 0.7, ease: [0.5, 0, 0.2, 1] }} />
                  </svg>
                )}
              </div>
              <figcaption className={`dl-mono mt-1.5 flex justify-between gap-2 ${kept ? '' : 'opacity-45'}`} aria-hidden>
                <span>PL06 · TK {String(i + 1).padStart(2, '0')}/13</span>
                <span className="hidden sm:inline">{i % 3 === 2 ? 'RUNWAY' : 'KLING'} · 4 CR</span>
              </figcaption>
            </motion.figure>
          );
        })}
        <div className="col-span-2 flex flex-col justify-end pb-6 md:pl-6">
          <p className="text-[15px] leading-[1.35] md:text-[clamp(18px,1.6vw,26px)] md:tracking-[-0.02em]">
            {t('Treize prises pour quatre secondes et demie.', 'Thirteen takes for four and a half seconds.')}
            <span className="dl-mut block">{t('Quatre gardées. Une seule part chez le client.', 'Four kept. Only one goes to the client.')}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
