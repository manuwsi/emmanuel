'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useT } from '@/components/i18n';

// Les mêmes données que l'écran Opportunité (démonstration calée sur des prix publics de 2026).
const SALES = [276, 285, 294, 304, 318, 331, 343, 357, 372, 388, 399, 412];   // six des douze dans la fourchette : la moitié centrale
const LO = 300, HI = 380, THR = 314, A0 = 270, A1 = 420;
const EASE = [0.22, 1, 0.36, 1] as const;

/** La fourchette de valeur, sortie de l'écran et dessinée à grande échelle, en noir sur blanc. */
export default function Band() {
  const t = useT();
  const still = useReducedMotion();
  const W = 1000, H = 380, base = 290;
  const x = (v: number) => 20 + ((v - A0) / (A1 - A0)) * (W - 40);
  const show = (i: number, op: number) => ({
    initial: still ? false : { opacity: 0, y: 10 },
    whileInView: { opacity: op, y: 0 },
    viewport: { once: true, margin: '-12% 0px' },
    transition: { duration: 0.7, delay: 0.25 + i * 0.035, ease: EASE },
  });

  return (
    <figure className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full overflow-visible" role="img" aria-label={t('Fourchette de valeur en Europe : la moitié centrale des douze ventes récentes va de 300 à 380 euros ; l’achat devient rentable au-delà de 314 euros.', 'Value range in Europe: the middle half of the twelve recent sales runs from 300 to 380 euros; the purchase pays off above 314 euros.')}>
        {/* axe pointillé */}
        {Array.from({ length: 81 }, (_, i) => (
          <circle key={i} cx={20 + i * 12} cy={base + 14} r={1.6} fill="#0a0a0a" opacity={0.22} />
        ))}
        {/* la fourchette */}
        <motion.rect x={x(LO)} y={40} width={x(HI) - x(LO)} height={base - 40} fill="#0a0a0a" initial={still ? false : { opacity: 0 }} whileInView={{ opacity: 0.03 }} viewport={{ once: true, margin: '-12% 0px' }} transition={{ duration: 1.2, ease: EASE }} />
        {/* chaque vente : une colonne de points */}
        {SALES.map((v, i) => {
          const n = 4 + Math.round(3 * Math.exp(-(((v - 335) / 40) ** 2)));
          const inside = v >= LO && v <= HI;
          return Array.from({ length: n }, (_, k) => (
            <motion.circle key={`${i}-${k}`} cx={x(v)} cy={base - 8 - k * 22} r={inside ? 6 : 4} fill="#0a0a0a" {...show(i + k * 0.6, (inside ? 1 : 0.32) - k * 0.07)} />
          ));
        })}
        {/* le seuil de rentabilité */}
        <motion.line x1={x(THR)} x2={x(THR)} y1={18} y2={base} stroke="#0a0a0a" strokeWidth={1.5} strokeDasharray="4 6" style={{ transformOrigin: `${x(THR)}px ${base}px` }} initial={still ? false : { scaleY: 0, opacity: 0 }} whileInView={{ scaleY: 1, opacity: 1 }} viewport={{ once: true, margin: '-12% 0px' }} transition={{ duration: 1.1, delay: 0.9, ease: EASE }} />
        <text x={x(THR) + 12} y={26} fontSize={17} fill="#0a0a0a">{t('rentable au-delà de 314 €', 'pays off above €314')}</text>
        {/* crochet de la fourchette */}
        <line x1={x(LO)} x2={x(HI)} y1={base + 44} y2={base + 44} stroke="#0a0a0a" strokeWidth={2} />
        <line x1={x(LO)} x2={x(LO)} y1={base + 34} y2={base + 54} stroke="#0a0a0a" strokeWidth={2} />
        <line x1={x(HI)} x2={x(HI)} y1={base + 34} y2={base + 54} stroke="#0a0a0a" strokeWidth={2} />
        <text x={x(LO) - 12} y={base + 51} fontSize={19} textAnchor="end" fill="#0a0a0a">300 €</text>
        <text x={x(HI) + 12} y={base + 51} fontSize={19} fill="#0a0a0a">380 €</text>
      </svg>
    </figure>
  );
}
