'use client';

import { useState } from 'react';
import { useT } from '@/components/i18n';

/**
 * Le parti pris du produit, à essayer : le coût s'affiche avant de générer.
 * Tarifs de démonstration, déduits des écrans (Kling : 12 crédits pour 5 s ; Runway : 9).
 */
const RATE = { kling: 2.4, runway: 1.8 };
const TOTAL = 400, USED = 214, FINISH = 150, MARGIN = TOTAL - USED - FINISH; // 36

export default function Devis() {
  const t = useT();
  const fr = t('fr', 'en') === 'fr';
  const [model, setModel] = useState<'kling' | 'runway'>('kling');
  const [dur, setDur] = useState(4.5);
  const [n, setN] = useState(1);
  const cost = Math.round(RATE[model] * dur * n);
  const over = cost - MARGIN;
  const draft = Math.max(1, Math.round(cost * 0.35));
  const pct = (v: number) => `${(v / TOTAL) * 100}%`;
  const num = (v: number) => (fr ? String(v).replace('.', ',') : String(v));
  return (
    <div className="grid grid-cols-1 gap-x-3 gap-y-10 md:grid-cols-12">
      <div className="space-y-7 text-[13px] md:col-span-4">
        <fieldset>
          <legend className="dl-mut">{t('Modèle', 'Model')}</legend>
          <div className="mt-2 flex gap-2">
            {(['kling', 'runway'] as const).map((m) => (
              <button key={m} type="button" aria-pressed={model === m} onClick={() => setModel(m)} className={`dl-rule rounded-full border px-3 py-1.5 transition-colors duration-200 ${model === m ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : ''}`}>
                <span className="capitalize">{m}</span> <span className={model === m ? 'opacity-60' : 'dl-mut'}>{num(RATE[m])} cr/s</span>
              </button>
            ))}
          </div>
        </fieldset>
        <label className="block">
          <span className="flex justify-between">
            <span className="dl-mut">{t('Durée du plan', 'Shot length')}</span>
            <span className="tabular-nums">{num(dur)} s</span>
          </span>
          <input className="dl-range mt-1" type="range" min={2} max={10} step={0.5} value={dur} onChange={(e) => setDur(Number(e.target.value))} />
        </label>
        <div>
          <span className="dl-mut">{t('Variantes à générer', 'Variants to generate')}</span>
          <div className="mt-2 flex gap-2">
            {[1, 2, 3, 4].map((k) => (
              <button key={k} type="button" aria-pressed={n === k} onClick={() => setN(k)} className={`dl-rule h-8 w-8 rounded-full border tabular-nums transition-colors duration-200 ${n === k ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : ''}`}>
                {k}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="md:col-span-7 md:col-start-6" aria-live="polite">
        <div className="flex items-end justify-between">
          <p className="text-[72px] font-medium leading-[0.85] tracking-[-0.05em] tabular-nums md:text-[clamp(88px,8.4vw,150px)]">
            <span className="dl-mut">≈ </span>
            {cost}
            <span className="ml-2 text-[0.28em] tracking-[-0.02em]">{t('crédits', 'credits')}</span>
          </p>
        </div>

        {/* le budget du film : utilisé, réservé pour finir, cette génération, ce qu'il reste */}
        <div className="relative mt-8 flex h-[10px] w-full">
          <span className="block h-full bg-[var(--ink)]" style={{ width: pct(USED) }} />
          <span className="dl-hatch block h-full" style={{ width: pct(FINISH) }} />
          <span className="block h-full transition-[width] duration-300" style={{ width: pct(Math.min(cost, MARGIN)), background: over > 0 ? '#ff7a66' : '#7aa7ff' }} />
          <span className="dl-rule block h-full flex-1 border-y border-r" />
        </div>
        <div className="mt-2 flex flex-wrap justify-between gap-x-6 gap-y-1 text-[13px] tabular-nums">
          <span>{USED} {t('utilisés', 'used')}</span>
          <span className="dl-mut">≈ {FINISH} {t('pour finir le film', 'to finish the film')}</span>
          <span style={{ color: over > 0 ? '#ff7a66' : undefined }}>{over > 0 ? t(`${over} de trop`, `${over} over`) : t(`marge ${MARGIN - cost}`, `margin ${MARGIN - cost}`)}</span>
        </div>

        <div className="dl-rule mt-8 border-t pt-4 text-[13px]">
          {over > 0 ? (
            <div className="grid grid-cols-1 gap-x-3 gap-y-3 md:grid-cols-7">
              <p className="font-medium md:col-span-3">{t('Cette génération dépasse le budget du film. Rien n’est débité avant le choix.', 'This generation exceeds the film’s budget. Nothing is charged before the choice.')}</p>
              <p className="md:col-span-2">
                {t('Demander des crédits à la productrice', 'Ask the producer for credits')}
                <span className="dl-mut block tabular-nums">≈ {cost} cr</span>
              </p>
              <p className="md:col-span-2">
                {t('Un brouillon en basse définition', 'A low-definition draft')}
                <span className="dl-mut block tabular-nums">≈ {draft} cr</span>
              </p>
            </div>
          ) : (
            <p className="dl-mut max-w-[52ch]">{t('Le bouton annonce son prix. Le budget montre ce qui est dépensé, ce qu’il faut garder pour finir, et ce que cette génération enlève à la marge.', 'The button states its price. The budget shows what is spent, what must be kept to finish, and what this generation takes from the margin.')}</p>
          )}
        </div>
      </div>
    </div>
  );
}
