'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTT } from './typo';

/**
 * Le contrôle d'état, jouable : quatre points à regarder, chacun net ou marqué.
 * Chaque défaut fait descendre la fourchette ; le seuil de rentabilité, lui, ne bouge pas.
 * Fourchettes de démonstration (A− : celle du reste de la page).
 */
const GRADES = [
  { g: 'A−', lo: 300, hi: 380 },
  { g: 'B+', lo: 262, hi: 331 },
  { g: 'B', lo: 231, hi: 296 },
  { g: 'C', lo: 196, hi: 254 },
  { g: 'C', lo: 196, hi: 254 },
];
const THR = 314, A0 = 180, A1 = 400;
const x = (v: number) => ((v - A0) / (A1 - A0)) * 1000;
const net = (v: number) => Math.round(0.95 * (v - 313.7));
const sign = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
const EASE = [0.4, 0, 0.2, 1] as const;

export default function Etat() {
  const t = useTT();
  const still = useReducedMotion();
  const [bad, setBad] = useState([false, false, true, false]);
  const n = bad.filter(Boolean).length;
  const { g, lo, hi } = GRADES[n];
  const tr = still ? { duration: 0 } : { duration: 0.6, ease: [...EASE] };
  const points = [t('Coins', 'Corners'), t('Bords', 'Edges'), t('Surface', 'Surface'), t('Centrage', 'Centring')];
  return (
    <div>
      <div className="flex items-baseline justify-between gap-6 text-[14px] leading-[1.6] text-black/60 md:text-[13px]">
        <span>{t('État constaté', 'Grade observed')}</span>
        <span>{t('Touchez un point pour le marquer', 'Tap a point to mark it')}</span>
      </div>
      <div className="mt-2 flex items-start justify-between">
        <span className="text-[24px] font-medium leading-[1.14] tracking-[-0.03em] md:text-[clamp(30px,1.9vw,44px)] md:leading-[1.1]" aria-live="polite">{g}</span>
        <span className="text-right text-[14px] leading-[1.6] md:text-[13px]">
          <span className="block text-black/60">{t('Marge nette', 'Net margin')}</span>
          <span className="block text-[19px] font-medium tabular-nums leading-[1.3] tracking-[-0.02em] md:text-[clamp(19px,1.5vw,26px)]">{t(`${sign(net(lo))} à ${sign(net(hi))} €`, `${sign(net(lo))} to ${sign(net(hi))} €`)}</span>
        </span>
      </div>

      <div className="mt-8 grid grid-cols-4 gap-x-3 lg:mt-[5svh]">
        {points.map((p, i) => (
          <button key={p} type="button" aria-pressed={bad[i]} onClick={() => setBad((b) => b.map((v, k) => (k === i ? !v : v)))} className="group flex flex-col items-start gap-3 text-left text-[14px] leading-[1.6] md:text-[13px]">
            <span className={`block h-[14px] w-[14px] rounded-full border border-[#0a0a0a] transition-colors duration-300 ${bad[i] ? 'bg-transparent' : 'bg-[#0a0a0a]'}`} />
            <span>
              <span className="block font-medium">{p}</span>
              <span className="block text-black/60">{bad[i] ? t('marqué', 'marked') : t('net', 'clean')}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="relative mt-14 lg:mt-[9svh]">
        <svg viewBox="0 0 1000 86" className="block h-auto w-full overflow-visible" aria-hidden>
          {Array.from({ length: 126 }, (_, i) => <circle key={i} cx={i * 8} cy={52} r={1.3} fill="#0a0a0a" opacity={0.28} />)}
          {/* la fourchette de l'état déclaré, en retrait */}
          <line x1={x(300)} x2={x(380)} y1={52} y2={52} stroke="#0a0a0a" strokeWidth={1.4} strokeDasharray="3 5" opacity={0.4} />
          <motion.rect initial={false} animate={{ x: x(lo), width: x(hi) - x(lo) }} transition={tr} y={30} height={44} fill="#0a0a0a" opacity={0.06} />
          <motion.rect initial={false} animate={{ x: x(lo), width: x(hi) - x(lo) }} transition={tr} y={50.6} height={2.8} fill="#0a0a0a" />
          <motion.rect initial={false} animate={{ x: x(lo) - 1.4 }} transition={tr} y={43} width={2.8} height={18} fill="#0a0a0a" />
          <motion.rect initial={false} animate={{ x: x(hi) - 1.4 }} transition={tr} y={43} width={2.8} height={18} fill="#0a0a0a" />
          <line x1={x(THR)} x2={x(THR)} y1={14} y2={78} stroke="#0a0a0a" strokeWidth={1.2} strokeDasharray="2 4" />
        </svg>
        <motion.span initial={false} animate={{ left: `${x(lo) / 10}%` }} transition={tr} className="absolute top-full mt-1 -translate-x-full pr-1 text-[13px] tabular-nums">{lo} €</motion.span>
        <motion.span initial={false} animate={{ left: `${x(hi) / 10}%` }} transition={tr} className="absolute top-full mt-1 pl-1 text-[13px] tabular-nums">{hi} €</motion.span>
        <span className="absolute bottom-full mb-0 -translate-x-1/2 whitespace-nowrap text-[13px] text-black/60" style={{ left: `${x(THR) / 10}%` }}>{t('rentable au-delà de 314 €', 'pays off above €314')}</span>
      </div>
      <p className="mt-10 max-w-[440px] text-[14px] leading-[1.6] text-black/60 md:text-[13px]">{t('En pointillé, la fourchette de l’état déclaré par la boutique (A−).', 'Dotted, the range for the grade declared by the shop (A−).')}</p>
    </div>
  );
}
