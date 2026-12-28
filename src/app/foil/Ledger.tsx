'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useTT } from './typo';

const EASE = [0.22, 1, 0.36, 1] as const;

/** Le compte de la revente, ligne par ligne, à l'échelle du texte : le résultat arrive en dernier, puis son revers. */
export default function Ledger() {
  const t = useTT();
  const still = useReducedMotion();
  const rows: [string, string][] = [
    [t('Prix de vente', 'Sale price'), t('360 €', '€360')],
    [t('Commission Cardmarket, 5 %', 'Cardmarket commission, 5%'), t('− 18 €', '− €18')],
    [t('Envoi assuré', 'Insured shipping'), t('− 14 €', '− €14')],
    [t('Payé : 57 800 ¥ au taux du jour d’achat', 'Paid: ¥57,800 at the purchase-day rate'), t('− 312 €', '− €312')],
    [t('Détaxe japonaise, remboursée au départ', 'Japanese tax refund, paid back on departure'), t('+ 28 €', '+ €28')],
    [t('TVA d’import : dans la franchise de 430 €', 'Import VAT: within the €430 allowance'), t('0 €', '€0')],
  ];
  const reveal = (i: number) => ({
    initial: still ? false : { opacity: 0, y: 12 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-10% 0px' },
    transition: { duration: 0.75, delay: i * 0.09, ease: EASE },
  });
  const K = 'text-[14px] leading-[1.6] text-black/60 md:text-[13px]';
  const V = 'shrink-0 text-[19px] font-medium tabular-nums leading-[1.3] tracking-[-0.02em] md:text-[clamp(19px,1.5vw,26px)]';
  return (
    <div className="max-w-[560px]">
      {rows.map(([k, v], i) => (
        <motion.div key={k} {...reveal(i)} className="flex items-baseline justify-between gap-6 py-[7px] lg:py-[1svh]">
          <span className={K}>{k}</span>
          <span className={V}>{v}</span>
        </motion.div>
      ))}
      <motion.div {...reveal(rows.length + 1)} className="flex items-baseline justify-between gap-6 pt-8 lg:pt-[5svh]">
        <span className={K}>{t('Ce qu’il reste', 'What is left')}</span>
        <span className="shrink-0 text-[24px] font-medium tabular-nums leading-[1.14] tracking-[-0.03em] md:text-[clamp(30px,1.9vw,44px)] md:leading-[1.1]">{t('+ 44 €', '+ €44')}</span>
      </motion.div>
      {/* la même vente, hors franchise : le signe s'inverse */}
      <motion.div {...reveal(rows.length + 4)} className="flex items-baseline justify-between gap-6 pt-3">
        <span className={`${K} max-w-[30ch]`}>{t('Hors franchise : forfait de 2,5 %, TVA de 20 %', 'Beyond the allowance: 2.5% flat duty, 20% VAT')}</span>
        <span className={`${V} text-black/40`}>{t('− 28 €', '− €28')}</span>
      </motion.div>
    </div>
  );
}
