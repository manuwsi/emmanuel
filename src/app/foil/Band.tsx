'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useTT } from './typo';

// Les douze ventes de l'écran Opportunité (démonstration calée sur des prix publics de 2026).
// Un point = une vente. Quartiles : Q1 = 300, Q3 = 380 ; la fourchette est la moitié centrale.
export const SALES = [281, 289, 296, 304, 316, 322, 338, 347, 374, 386, 395, 409];
const LO = 300, HI = 380, THR = 314, A0 = 266, A1 = 424;
const EASE = [0.22, 1, 0.36, 1] as const;
const NOW = { duration: 0 };

type Geo = { W: number; H: number; r: number; top: number; base: number; bracket: number };
const WIDE: Geo = { W: 1000, H: 204, r: 11, top: 34, base: 150, bracket: 182 };
const TALL: Geo = { W: 500, H: 172, r: 7, top: 32, base: 124, bracket: 152 };

function Plot({ g, className, label }: { g: Geo; className: string; label: string }) {
  const t = useTT();
  const still = useReducedMotion();
  const { W, H, r, top, base, bracket } = g;
  const x = (v: number) => 14 + ((v - A0) / (A1 - A0)) * (W - 28);
  const pct = (v: number) => `${(x(v) / W) * 100}%`;
  const view = { once: true, margin: '-14% 0px' };
  // même état de départ pour tout le monde (le rendu serveur ne connaît pas la préférence) ; sans mouvement, tout arrive d'un coup
  const fade = (delay: number) => ({ initial: { opacity: 0 }, whileInView: { opacity: 1 }, viewport: view, transition: still ? NOW : { duration: 0.9, delay, ease: EASE } });

  return (
    <div className={`relative ${className}`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full overflow-visible" role="img" aria-label={label}>
        {/* l'axe */}
        {Array.from({ length: Math.floor((W - 28) / 12) + 1 }, (_, i) => (
          <circle key={i} cx={14 + i * 12} cy={base} r={W > 600 ? 1.5 : 1.2} fill="#0a0a0a" opacity={0.22} />
        ))}
        {/* la fourchette */}
        <motion.rect x={x(LO)} y={top} width={x(HI) - x(LO)} height={base - top} fill="#0a0a0a" initial={{ opacity: 0 }} whileInView={{ opacity: 0.045 }} viewport={view} transition={still ? NOW : { duration: 1.2, ease: EASE }} />
        {/* chaque vente : un point */}
        {SALES.map((v, i) => {
          const inside = v >= LO && v <= HI;
          return <motion.circle key={v} cx={x(v)} cy={base - r - 9} r={r} fill="#0a0a0a" initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: inside ? 1 : 0.2, y: 0 }} viewport={view} transition={still ? NOW : { duration: 0.7, delay: 0.2 + i * 0.055, ease: EASE }} />;
        })}
        {/* le seuil de rentabilité */}
        <motion.line x1={x(THR)} x2={x(THR)} y1={6} y2={base} stroke="#0a0a0a" strokeWidth={W > 600 ? 1.4 : 1.1} strokeDasharray="3 5" style={{ transformOrigin: `${x(THR)}px ${base}px` }} initial={{ scaleY: 0, opacity: 0 }} whileInView={{ scaleY: 1, opacity: 1 }} viewport={view} transition={still ? NOW : { duration: 1.1, delay: 1, ease: EASE }} />
        {/* le crochet de la fourchette */}
        <line x1={x(LO)} x2={x(HI)} y1={bracket} y2={bracket} stroke="#0a0a0a" strokeWidth={W > 600 ? 1.6 : 1.3} />
        <line x1={x(LO)} x2={x(LO)} y1={bracket - 8} y2={bracket + 8} stroke="#0a0a0a" strokeWidth={W > 600 ? 1.6 : 1.3} />
        <line x1={x(HI)} x2={x(HI)} y1={bracket - 8} y2={bracket + 8} stroke="#0a0a0a" strokeWidth={W > 600 ? 1.6 : 1.3} />
      </svg>
      {/* les libellés restent à la taille du texte, quelle que soit la largeur du dessin */}
      <motion.p {...fade(1.25)} className="absolute top-0 whitespace-nowrap text-[13px] leading-none text-black/60" style={{ left: `calc(${pct(THR)} + 10px)` }} aria-hidden>
        {t('rentable au-delà de 314 €', 'pays off above €314')}
      </motion.p>
      <p className="absolute -translate-y-1/2 whitespace-nowrap text-[17px] font-medium leading-none tracking-[-0.02em] tabular-nums md:text-[clamp(18px,1.7vw,28px)]" style={{ top: `${(bracket / H) * 100}%`, right: `calc(${100 - (x(LO) / W) * 100}% + 12px)` }} aria-hidden>
        {t('300 €', '€300')}
      </p>
      <p className="absolute -translate-y-1/2 whitespace-nowrap text-[17px] font-medium leading-none tracking-[-0.02em] tabular-nums md:text-[clamp(18px,1.7vw,28px)]" style={{ top: `${(bracket / H) * 100}%`, left: `calc(${pct(HI)} + 12px)` }} aria-hidden>
        {t('380 €', '€380')}
      </p>
    </div>
  );
}

/** La fourchette de valeur, sortie de l'écran : douze ventes, douze points, noir sur blanc. */
export default function Band() {
  const t = useTT();
  const label = t(
    'Douze ventes récentes en Europe, un point chacune. La moitié centrale va de 300 à 380 euros ; l’achat devient rentable au-delà de 314 euros.',
    'Twelve recent sales in Europe, one dot each. The middle half runs from 300 to 380 euros; the purchase pays off above 314 euros.',
  );
  return (
    <figure className="w-full">
      <Plot g={WIDE} className="hidden md:block" label={label} />
      <Plot g={TALL} className="md:hidden" label={label} />
    </figure>
  );
}
