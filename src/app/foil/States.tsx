'use client';

import { useTT } from './typo';
import { SALES } from './Band';

/**
 * Les quatre états de la fourchette. Même règle que le grand dessin : un point = une vente,
 * la fourchette va du premier au troisième quartile. Seuils de conception, à calibrer.
 */
const quartiles = (s: number[]) => {
  const a = [...s].sort((p, q) => p - q), h = Math.floor(a.length / 2);
  const med = (v: number[]) => (v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2);
  return [med(a.slice(0, h)), med(a.slice(a.length - h))];
};
// trente-quatre ventes resserrées : les quantiles d'une loi normale, légèrement décalés
const probit = (p: number) => 4.91 * (p ** 0.14 - (1 - p) ** 0.14);
const DENSE = Array.from({ length: 34 }, (_, i) => 0.5 + 0.082 * probit((i + 0.5) / 34) + (((i * 7) % 5) - 2) * 0.004);
const MID = SALES.map((v) => (v - 235) / 220);

const R = 2.3, BASE = 50, TOP = 8;

function Mini({ sales, range }: { sales: number[]; range: boolean }) {
  const [lo, hi] = quartiles(sales);
  const xs = [...sales].sort((p, q) => p - q).map((v) => v * 200);
  const rows: number[][] = [];
  const dots = xs.map((x) => {
    let k = 0;
    while (rows[k]?.some((o) => Math.abs(o - x) < 2 * R + 0.7)) k++;
    (rows[k] ??= []).push(x);
    return { x, k };
  });
  return (
    <svg viewBox="0 0 200 68" className="block h-auto w-full overflow-visible" aria-hidden>
      {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={2 + i * 7.84} cy={BASE} r={0.8} fill="#0a0a0a" opacity={0.25} />)}
      {range && (
        <>
          <rect x={lo * 200} y={TOP} width={(hi - lo) * 200} height={BASE - TOP} fill="#0a0a0a" opacity={0.045} />
          <line x1={lo * 200} x2={hi * 200} y1={60} y2={60} stroke="#0a0a0a" strokeWidth={1.1} />
          <line x1={lo * 200} x2={lo * 200} y1={56.5} y2={63.5} stroke="#0a0a0a" strokeWidth={1.1} />
          <line x1={hi * 200} x2={hi * 200} y1={56.5} y2={63.5} stroke="#0a0a0a" strokeWidth={1.1} />
        </>
      )}
      {dots.map(({ x, k }, i) => {
        const inside = range && x >= lo * 200 && x <= hi * 200;
        return <circle key={i} cx={x} cy={BASE - R - 2.4 - k * (2 * R + 0.9)} r={R} fill="#0a0a0a" opacity={inside ? 1 : range ? 0.2 : 0.45} />;
      })}
    </svg>
  );
}

export default function States() {
  const t = useTT();
  const states = [
    { k: t('Faible', 'Low'), rule: t('30 ventes ou plus, état vérifié', '30 sales or more, condition checked'), sales: DENSE, range: true },
    { k: t('Moyenne', 'Medium'), rule: t('5 à 29 ventes, ou état déclaré', '5 to 29 sales, or condition declared'), sales: MID, range: true },
    { k: t('Élevée', 'High'), rule: t('3 ou 4 ventes, ou prix très dispersés', '3 or 4 sales, or widely spread prices'), sales: [0.15, 0.37, 0.62, 0.88], range: true },
    { k: t('Pas de fourchette', 'No range'), rule: t('moins de 3 ventes : les ventes connues, sans marge', 'fewer than 3 sales: the known sales, no margin'), sales: [0.34, 0.7], range: false },
  ];
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4">
      {states.map((s) => (
        <div key={s.k}>
          <Mini sales={s.sales} range={s.range} />
          <p className="mt-3 border-t border-black/[0.14] pt-2 text-[14px] leading-[1.45] md:text-[13px]">
            <span className="font-medium">{s.k}</span>
            <span className="block text-black/60 [text-wrap:balance]">{s.rule}</span>
          </p>
        </div>
      ))}
    </div>
  );
}
