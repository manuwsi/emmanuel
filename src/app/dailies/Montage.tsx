'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useT } from '@/components/i18n';

/**
 * Le film en huit plans, tel que le studio le voit : la largeur d'un plan est sa durée, la colonne dessous est ce qu'il a coûté.
 * Données du prototype (film et studio fictifs) : 30 s, 214 crédits.
 */
export const SHOTS = [
  { n: '01', fr: 'La planète', en: 'The planet', v: 2, s: 'ok', d: 4, cr: 18, img: 'planet' },
  { n: '02', fr: 'La côte', en: 'The shore', v: 3, s: 'rev', d: 3.5, cr: 41, img: 'shore-1' },
  { n: '03', fr: 'Le fleuve rouge', en: 'The red river', v: 1, s: 'ok', d: 3, cr: 9, img: 'shore-river' },
  { n: '04', fr: 'La brume', en: 'The mist', v: 2, s: 'fb', d: 4.5, cr: 26, img: 'shore-light' },
  { n: '05', fr: 'La fleur', en: 'The flower', v: 4, s: 'rev', d: 4, cr: 38, img: 'flower-red' },
  { n: '06', fr: 'La métamorphose', en: 'The metamorphosis', v: 5, s: 'gen', d: 4.5, cr: 52, img: 'metamorphosis' },
  { n: '07', fr: 'La créature', en: 'The creature', v: 2, s: 'rev', d: 3.5, cr: 22, img: 'creature' },
  { n: '08', fr: 'Le flacon', en: 'The bottle', v: 1, s: 'ok', d: 3, cr: 8, img: 'packshot' },
] as const;

const fmt = (n: number, fr: boolean) => (fr ? String(n).replace('.', ',') : String(n));

export default function Montage() {
  const t = useT();
  const fr = t('fr', 'en') === 'fr';
  const [sel, setSel] = useState(5);
  const state = { ok: t('Validé', 'Approved'), rev: t('Dans la v3 envoyée', 'In v3, sent'), fb: t('Retour à traiter', 'Feedback to handle'), gen: t('En génération', 'Generating') };
  const cur = SHOTS[sel];
  const max = 52;
  return (
    <div>
      <div className="flex gap-[3px]" role="tablist" aria-label={t('Les huit plans du film', 'The film’s eight shots')}>
        {SHOTS.map((s, i) => (
          <button
            key={s.n}
            type="button"
            role="tab"
            aria-selected={i === sel}
            aria-label={`${s.n} ${t(s.fr, s.en)}`}
            onClick={() => setSel(i)}
            onMouseEnter={() => setSel(i)}
            onFocus={() => setSel(i)}
            className={`dl-${s.s} group relative min-w-0 text-left`}
            style={{ flex: `${s.d} 1 0` }}
          >
            <span className="block h-[2px]" style={{ background: 'var(--st)' }} />
            <span className={`relative mt-[3px] block h-[84px] overflow-hidden transition-opacity duration-300 md:h-[clamp(120px,13vw,210px)] ${i === sel ? 'opacity-100' : 'opacity-40'}`}>
              <Image src={`/dailies/prototype/img/${s.img}.jpg`} alt="" fill sizes="(max-width: 768px) 14vw, 13vw" className="object-cover" />
            </span>
            <span className={`mt-2 block text-[11px] tabular-nums transition-colors duration-300 md:text-[13px] ${i === sel ? '' : 'dl-dim'}`}>{s.n}</span>
            {/* ce que le plan a coûté */}
            <span className="mt-3 flex h-[64px] items-end md:h-[96px]" aria-hidden>
              <span className={`block w-full transition-opacity duration-300 ${i === sel ? 'opacity-100' : 'opacity-30'}`} style={{ height: `${(s.cr / max) * 100}%`, background: 'var(--ink)' }} />
            </span>
          </button>
        ))}
      </div>

      <div className="dl-rule mt-4 grid grid-cols-2 gap-x-3 gap-y-1 border-t pt-3 text-[13px] md:grid-cols-12" aria-live="polite">
        <p className="col-span-2 font-medium md:col-span-4">
          <span className="dl-mut mr-3 tabular-nums">{cur.n}</span>
          {t(cur.fr, cur.en)}
        </p>
        <p className={`dl-${cur.s} md:col-span-3`}>
          <span className="dl-dot mr-2" />
          {state[cur.s]}
        </p>
        <p className="dl-mut tabular-nums md:col-span-2">
          v{cur.v} · {fmt(cur.d, fr)} s
        </p>
        <p className="tabular-nums md:col-span-3 md:text-right">
          {cur.cr} {t('crédits', 'credits')} <span className="dl-mut">/ 214</span>
        </p>
        <p className="dl-mono dl-mut col-span-2 mt-1 md:col-span-12" aria-hidden>
          PL{cur.n} · V{cur.v} · {sel % 3 === 2 ? 'RUNWAY' : 'KLING'} · {cur.cr} CR
        </p>
      </div>
    </div>
  );
}
