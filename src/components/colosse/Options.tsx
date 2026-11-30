'use client';

import { useState } from 'react';
import { useT } from '@/components/i18n';

/**
 * 02:09, in the page: the three options of the Anomaly screen, to try. Choosing one redraws the settlement trough under the school
 * and its figure against the 10 mm threshold. Nothing is applied: the point is that the screen shows the effect and a person chooses.
 * The figures are those of the screens (concept values).
 */
const MONO = { fontFamily: 'DSGM, ui-monospace, monospace' } as const;
const OPTS = [
  { k: 'A', mm: 3, days: 3, fr: ['Ralentir et combler', '4 m/jour, coulis injecté devant la roue'], en: ['Slow down and fill', '4 m/day, grout injected ahead of the wheel'] },
  { k: 'B', mm: 1, days: 2, fr: ['Arrêter et sonder', 'Forage depuis la surface, rue fermée'], en: ['Stop and probe', 'Drilling from the surface, street closed'] },
  { k: 'C', mm: 16, days: 0, fr: ['Continuer', 'Rythme normal'], en: ['Carry on', 'Normal pace'] },
] as const;
const LIMIT = 10;

export default function Options({ className = '' }: { className?: string }) {
  const t = useT();
  const [on, setOn] = useState(0);
  const o = OPTS[on];
  const over = o.mm > LIMIT;
  // the trough: a gaussian under the school, its depth in px from the mm (exaggerated: 1 mm = 4 px)
  const W = 560, H = 230, sx = 300, k = 4;
  const pts = Array.from({ length: 81 }, (_, i) => {
    const x = (i / 80) * W;
    const d = Math.exp(-((x - sx) ** 2) / (2 * 70 ** 2)) * o.mm * k;
    return `${x.toFixed(1)},${(78 + d).toFixed(1)}`;
  }).join(' ');
  const red = over ? '#e3382a' : 'currentColor';
  return (
    <div className={`grid grid-cols-1 gap-x-3 gap-y-6 md:grid-cols-12 ${className}`}>
      <div role="group" aria-label={t('Les trois options', 'The three options')} className="md:col-span-5">
        {OPTS.map((x, i) => (
          <button
            key={x.k}
            type="button"
            onMouseEnter={() => setOn(i)}
            onFocus={() => setOn(i)}
            onClick={() => setOn(i)}
            aria-pressed={i === on}
            className={`grid w-full grid-cols-[28px_1fr_auto] items-baseline gap-x-3 border-t py-3 text-left transition-opacity duration-300 ${i === on ? 'opacity-100' : 'opacity-50 hover:opacity-80'}`}
            style={{ borderColor: 'var(--line)' }}
          >
            <span className="tabular-nums" style={MONO}>{x.k}</span>
            <span>
              <span className="block font-medium">{t(x.fr[0], x.en[0])}</span>
              <span className="block text-[13px] opacity-70">{t(x.fr[1], x.en[1])}</span>
            </span>
            <span className="text-right text-[12px] tabular-nums" style={MONO}>
              <span className="block" style={{ color: x.mm > LIMIT ? '#e3382a' : undefined }}>{x.mm > LIMIT ? '> 15' : `≈ ${x.mm}`} mm</span>
              <span className="block opacity-60">{x.days ? `+${x.days} ${t('jours', 'days')}` : t('aucun délai', 'no delay')}</span>
            </span>
          </button>
        ))}
        <div className="border-t pt-3 text-[13px] opacity-70" style={{ borderColor: 'var(--line)' }}>
          {t('Rien ne part d’ici. Sur l’écran, l’ingénieur de quart applique une option ou appelle la géotechnique ; son choix est enregistré avec ce qu’il savait.', 'Nothing is sent from here. On the screen, the shift engineer applies an option or calls the geotechnical team; the choice is logged with what he knew.')}
        </div>
      </div>
      <figure className="md:col-span-7" aria-live="polite">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" style={MONO}>
          {/* the school and the street */}
          <line x1="0" x2={W} y1="78" y2="78" stroke="currentColor" strokeWidth="1.2" />
          <rect x={sx - 60} y="40" width="120" height="38" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <text x={sx - 60} y="28" fontSize="10" letterSpacing="1" fill="currentColor" dy="0.35em">{t('ÉCOLE', 'SCHOOL')}</text>
          {/* the threshold, as a line under the street */}
          <line x1="0" x2={W} y1={78 + LIMIT * k} y2={78 + LIMIT * k} stroke="currentColor" strokeOpacity=".45" strokeWidth=".8" strokeDasharray="3 4" />
          <text x={W - 4} y={78 + LIMIT * k - 8} fontSize="10" letterSpacing="1" fill="currentColor" fillOpacity=".6" textAnchor="end" dy="0.35em">{t('SEUIL 10 MM', 'THRESHOLD 10 MM')}</text>
          {/* the trough */}
          <polyline points={pts} fill="none" stroke={red} strokeWidth="1.6" style={{ transition: 'stroke 300ms' }} />
          {/* the figure */}
          <text x={sx + 90} y={78 + Math.min(o.mm, 18) * k + 8} fontSize="26" fontWeight="500" fill={red} dy="0.35em" letterSpacing="-0.5">
            {over ? '> 15' : o.mm.toFixed(0)} <tspan fontSize="11" letterSpacing="1" fillOpacity=".7">MM</tspan>
          </text>
          {/* the tunnel below, the wheel and the void ahead */}
          <line x1="0" x2={W} y1="188" y2="188" stroke="currentColor" strokeOpacity=".5" strokeWidth=".8" strokeDasharray="3 6" />
          <line x1="0" x2={W} y1="224" y2="224" stroke="currentColor" strokeOpacity=".5" strokeWidth=".8" strokeDasharray="3 6" />
          <rect x="40" y="190" width="96" height="32" fill="var(--paper, #fff)" stroke="currentColor" strokeWidth="1.2" />
          <rect x="130" y="190" width="6" height="32" fill="currentColor" />
          <path d={`M ${sx - 22} 176 q 10 -14 28 -8 q 14 8 4 20 q -14 10 -30 2 z`} fill="none" stroke="#e3382a" strokeWidth="1.1" />
          <text x={sx + 18} y="166" fontSize="10" letterSpacing="1" fill="#e3382a" dy="0.35em">{t('VIDE', 'VOID')}</text>
        </svg>
        <figcaption className="mt-2 text-[13px] opacity-60">{t('Le tassement estimé sous l’école pour l’option choisie, face au seuil. Valeurs de concept.', 'The estimated settlement under the school for the chosen option, against the threshold. Concept values.')}</figcaption>
      </figure>
    </div>
  );
}
