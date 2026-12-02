'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useT } from '@/components/i18n';
import { SHOTS } from './Montage';

/**
 * Un retour du client, de bout en bout : écrit à un moment du film, il arrive au studio sur le bon plan, avec son coût.
 * Les trois retours sont ceux du prototype.
 */
export default function Retours() {
  const t = useT();
  const items = [
    { at: 12, tc: '0:12', shot: 3, img: 'shore-light', q: t('Plus de rouge dans la brume, on perd la couleur de la marque.', 'More red in the mist, we are losing the brand colour.'), who: 'Théo', st: t('En cours · v3 en génération', 'In progress · v3 generating'), cls: 'gen', cost: '≈ 11 cr' },
    { at: 17, tc: '0:17', shot: 4, img: 'flower-red', q: t('La fleur est parfaite. On garde.', 'The flower is perfect. Keep it.'), who: '—', st: t('Rien à faire', 'Nothing to do'), cls: 'ok', cost: '—' },
    { at: 22, tc: '0:22', shot: 5, img: 'metamorphosis', q: t('La transition est trop rapide, on ne comprend pas que la fleur devient la créature.', 'The transition is too fast, you can’t tell the flower becomes the creature.'), who: 'Théo', st: t('À faire', 'To do'), cls: 'fb', cost: '≈ 14 cr' },
  ];
  const [sel, setSel] = useState(2);
  const c = items[sel];
  const s = SHOTS[c.shot];
  return (
    <div>
      {/* le film, 0:00 → 0:30 : huit plans, trois retours posés à leur seconde */}
      <div className="relative">
        <div className="flex gap-[2px]">
          {SHOTS.map((sh, i) => (
            <span key={sh.n} className="block h-[6px] transition-colors duration-300" style={{ flex: `${sh.d} 1 0`, background: i === c.shot ? 'var(--ink)' : 'var(--line)' }} />
          ))}
        </div>
        {items.map((it, i) => (
          <button key={it.tc} type="button" aria-pressed={i === sel} aria-label={`${t('Retour à', 'Comment at')} ${it.tc}`} onClick={() => setSel(i)} className="absolute -top-[19px] -translate-x-1/2 p-2" style={{ left: `${(it.at / 30) * 100}%` }}>
            <span className={`block h-[11px] w-[11px] rounded-full border border-[var(--ink)] transition-colors duration-200 ${i === sel ? 'bg-[var(--ink)]' : 'bg-[var(--bg)]'}`} />
          </button>
        ))}
        <div className="dl-mut mt-2 flex justify-between text-[13px] tabular-nums">
          <span>0:00</span>
          <span>0:30</span>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-x-3 gap-y-8 md:grid-cols-12" aria-live="polite">
        {/* ce que le client écrit */}
        <div className="md:col-span-6">
          <p className="dl-mut text-[13px] tabular-nums">
            {c.tc} · {t('Plan', 'Shot')} {s.n} · {t(s.fr, s.en)}
          </p>
          <p className="dl-serif mt-3 max-w-[24ch] text-[28px] leading-[1.12] md:text-[clamp(30px,2.7vw,48px)]">« {c.q} »</p>
          <p className="dl-mut mt-4 text-[13px]">Mia, Higan · {t('version 3', 'version 3')}</p>
        </div>
        {/* ce que le studio reçoit */}
        <div className="dl-dark p-4 md:col-span-5 md:col-start-8 md:p-5">
          <div className="relative aspect-video w-full overflow-hidden">
            <Image src={`/dailies/prototype/img/${c.img}.jpg`} alt="" fill sizes="(max-width: 768px) 100vw, 36vw" className="object-cover" />
          </div>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-[13px]">
            <dt className="dl-mut">{t('Assigné à', 'Assigned to')}</dt>
            <dd>{c.who}</dd>
            <dt className="dl-mut">{t('État', 'Status')}</dt>
            <dd className={`dl-${c.cls}`}>
              <span className="dl-dot mr-2" />
              {c.st}
            </dd>
            <dt className="dl-mut">{t('Coût estimé', 'Estimated cost')}</dt>
            <dd className="tabular-nums">{c.cost}</dd>
          </dl>
        </div>
      </div>
    </div>
  );
}
