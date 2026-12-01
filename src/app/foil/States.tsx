'use client';

import { useT } from '@/components/i18n';

/** Les quatre états de la fourchette : le même composant, de « sûre » à « pas de fourchette ». Règles de conception, à calibrer. */
export default function States() {
  const t = useT();
  const states = [
    { k: t('Faible', 'Low'), rule: t('30 ventes ou plus, état vérifié', '30 sales or more, condition checked'), sales: [0.33, 0.37, 0.41, 0.45, 0.49, 0.53, 0.57, 0.61, 0.65], lo: 0.43, hi: 0.59, rows: 4 },
    { k: t('Moyenne', 'Medium'), rule: t('5 à 29 ventes, ou état seulement déclaré', '5 to 29 sales, or condition only declared'), sales: [0.2, 0.3, 0.38, 0.45, 0.52, 0.6, 0.7, 0.84], lo: 0.3, hi: 0.7, rows: 3 },
    { k: t('Élevée', 'High'), rule: t('moins de 5 ventes, ventes très dispersées ou données de plus de 60 jours', 'fewer than 5 sales, widely spread sales, or data older than 60 days'), sales: [0.1, 0.34, 0.62, 0.92], lo: 0.1, hi: 0.92, rows: 2 },
    { k: t('Pas de fourchette', 'No range'), rule: t('trop peu de ventes : Foil montre les ventes connues, sans fourchette ni marge', 'too few sales: Foil shows the known sales, with no range and no margin'), sales: [0.3, 0.74], lo: null, hi: null, rows: 1 },
  ];
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4">
      {states.map((s) => (
        <div key={s.k}>
          <svg viewBox="0 0 200 64" className="block h-auto w-full overflow-visible" aria-hidden>
            {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={2 + i * 7.84} cy={46} r={0.8} fill="#0a0a0a" opacity={0.25} />)}
            {s.lo !== null && s.hi !== null && (
              <>
                <rect x={s.lo * 200} y={6} width={(s.hi - s.lo) * 200} height={40} fill="#0a0a0a" opacity={0.04} />
                <line x1={s.lo * 200} x2={s.hi * 200} y1={58} y2={58} stroke="#0a0a0a" strokeWidth={1.4} />
                <line x1={s.lo * 200} x2={s.lo * 200} y1={54} y2={62} stroke="#0a0a0a" strokeWidth={1.4} />
                <line x1={s.hi * 200} x2={s.hi * 200} y1={54} y2={62} stroke="#0a0a0a" strokeWidth={1.4} />
              </>
            )}
            {s.sales.map((v, i) => {
              const inside = s.lo !== null && s.hi !== null && v >= s.lo && v <= s.hi;
              return Array.from({ length: s.rows }, (_, k) => <circle key={`${i}-${k}`} cx={v * 200} cy={40 - k * 9} r={inside ? 2.6 : 1.9} fill="#0a0a0a" opacity={(inside ? 1 : 0.35) - k * 0.1} />);
            })}
          </svg>
          <p className="mt-3 border-t border-black/15 pt-2 text-[14px] leading-[1.45] md:text-[13px]">
            <span className="font-medium">{s.k}</span> <span className="text-black/60">{s.rule}</span>
          </p>
        </div>
      ))}
    </div>
  );
}
