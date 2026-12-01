'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useT } from '@/components/i18n';

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * The opening: the cab at night, the whole width, the name on it. The picture comes down from the top, as one goes down
 * a shaft, once, on arrival; then, while the page leaves it, it falls behind a little slower than the page, and the name
 * goes with the page. On a phone the picture is framed upright, on the screen's light and the driver's face.
 */
export default function Opening() {
  const t = useT();
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', still ? '0%' : '18%']);
  const dim = useTransform(scrollYProgress, [0, 1], [0, still ? 0 : 0.55]);
  return (
    <section ref={ref} data-top-dark className="relative overflow-hidden bg-[#050505] text-white" aria-label="Colosse">
      <motion.div
        className="relative aspect-[4/5] w-full md:aspect-auto md:h-[min(100svh,66.67vw)]"
        initial={still ? false : { clipPath: 'inset(0 0 100% 0)' }}
        animate={{ clipPath: 'inset(0 0 0% 0)' }}
        transition={{ duration: 1.9, ease: EASE }}
      >
        <motion.div className="absolute inset-0" style={{ y }}>
          <Image
            src="/colosse/v2/cabine.jpg"
            alt={t('Image de concept : la cabine de pilotage la nuit ; le pilote, casque sur la tête, dans la seule lumière de l’écran Pilotage de Colosse', 'Concept image: the driving cab at night; the driver, helmet on, in the only light of the Colosse Driving screen')}
            fill
            priority
            sizes="100vw"
            quality={92}
            className="object-cover object-[60%_50%] md:object-[50%_30%]"
          />
        </motion.div>
        <motion.div aria-hidden className="absolute inset-0 bg-black" style={{ opacity: dim }} />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-black/75 to-transparent" />
      </motion.div>

      <div className="absolute inset-x-0 bottom-0 grid grid-cols-1 gap-x-3 px-2 pb-12 md:grid-cols-12 md:px-3 md:pb-[11vh]">
        <motion.div
          className="md:col-span-6"
          initial={still ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, delay: 0.9, ease: EASE }}
        >
          <h1 className="text-[64px] font-medium leading-[0.86] tracking-[-0.05em] md:text-[clamp(80px,8.2vw,132px)]">Colosse</h1>
          <p className="mt-5 max-w-[22em] text-[17px] leading-[1.35] tracking-[-0.01em] text-white/80 md:text-[20px]">
            {t('Le poste de pilotage d’un tunnelier, dessiné comme un plan.', 'The driving station of a tunnel boring machine, drawn like a plan.')}
          </p>
        </motion.div>
        <motion.p
          className="mt-4 text-[12px] leading-[1.5] text-white/45 md:col-span-4 md:col-start-9 md:mt-0 md:self-end md:text-right"
          initial={still ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 1.6 }}
        >
          {t('Image de concept · photo générée par IA, l’écran Pilotage incrusté', 'Concept image · AI-generated photo, the Driving screen composited')}
        </motion.p>
      </div>
    </section>
  );
}
