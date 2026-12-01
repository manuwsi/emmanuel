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
  return (
    <div>
      {rows.map(([k, v], i) => (
        <motion.div key={k} {...reveal(i)} className="flex items-baseline justify-between gap-6 border-t border-black/[0.12] py-3 md:py-[0.9vw]">
          <span className="text-[15px] leading-[1.3] text-black/60 md:text-[clamp(15px,1.15vw,20px)]">{k}</span>
          <span className="shrink-0 text-[22px] font-medium tabular-nums tracking-[-0.02em] md:text-[clamp(22px,1.9vw,34px)]">{v}</span>
        </motion.div>
      ))}
      <motion.div {...reveal(rows.length + 1)} className="flex items-end justify-between gap-6 border-t border-black pb-4 pt-4 md:pb-[1.2vw]">
        <span className="pb-2 text-[15px] text-black/60 md:text-[clamp(15px,1.15vw,20px)]">{t('Ce qu’il reste', 'What is left')}</span>
        <span className="text-[64px] font-medium leading-[0.9] tracking-[-0.05em] tabular-nums md:text-[clamp(72px,7vw,132px)]">{t('+ 44 €', '+ €44')}</span>
      </motion.div>
      {/* la même vente, hors franchise : le signe s'inverse */}
      <motion.div {...reveal(rows.length + 4)} className="flex items-end justify-between gap-6 border-t border-black/[0.12] pt-4">
        <span className="max-w-[26ch] pb-1 text-[15px] leading-[1.3] text-black/60 md:max-w-none md:text-[clamp(15px,1.15vw,20px)]">{t('Hors franchise : forfait de 2,5 %, TVA de 20 %', 'Beyond the allowance: 2.5% flat duty, 20% VAT')}</span>
        <span className="shrink-0 text-[34px] font-medium leading-[0.9] tracking-[-0.04em] tabular-nums text-black/30 md:text-[clamp(40px,3.5vw,66px)]">{t('− 28 €', '− €28')}</span>
      </motion.div>
    </div>
  );
}
