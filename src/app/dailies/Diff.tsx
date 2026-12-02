'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useT } from '@/components/i18n';

/** Deux versions d'un même plan, superposées ; dessous, ce qui a changé dans le prompt. */
export default function Diff() {
  const t = useT();
  const [x, setX] = useState(52);
  return (
    <div>
      <div className="relative aspect-video w-full select-none overflow-hidden bg-[var(--surf)]">
        <Image src="/dailies/prototype/img/shore-river.jpg" alt={t('Version 4 : un fleuve de lys rouges s’enfonce dans les terres', 'Version 4: a river of red lilies runs inland')} fill sizes="(max-width: 768px) 100vw, 66vw" className="object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}>
          <Image src="/dailies/prototype/img/shore-1.jpg" alt={t('Version 3 : une bande de lys rouges le long du rivage', 'Version 3: a band of red lilies along the shore')} fill sizes="(max-width: 768px) 100vw, 66vw" className="object-cover" />
        </div>
        <span className="pointer-events-none absolute inset-y-0 w-px bg-white" style={{ left: `${x}%` }} aria-hidden />
        <span className="pointer-events-none absolute left-3 top-3 text-[13px] text-white">v3</span>
        <span className="pointer-events-none absolute right-3 top-3 text-[13px] text-white">v4</span>
        <input
          type="range"
          min={0}
          max={100}
          value={x}
          onChange={(e) => setX(Number(e.target.value))}
          aria-label={t('Comparer la version 3 et la version 4', 'Compare version 3 and version 4')}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <div className="mt-5 grid grid-cols-1 gap-x-3 gap-y-5 text-[14px] leading-[1.5] md:grid-cols-12">
        <p className="dl-mut text-[13px] md:col-span-3">
          v3 · Kling · 12 {t('crédits', 'credits')}
          <br />
          v4 · Runway · 9 {t('crédits', 'credits')}
        </p>
        <p className="max-w-[58ch] md:col-span-8">
          {t('Vue aérienne d’une côte noire, vagues blanches, ', 'Aerial view of a black coast, white waves, ')}
          <del className="dl-dim">{t('une bande de lys rouges le long du rivage', 'a band of red lilies along the shore')}</del>{' '}
          <ins className="no-underline" style={{ boxShadow: 'inset 0 -0.55em 0 rgba(122,167,255,.32)' }}>
            {t('un fleuve de lys rouges qui s’enfonce dans les terres', 'a river of red lilies running inland')}
          </ins>
          {t(', lumière froide et rasante', ', cold raking light')}
          <del className="dl-dim">{t(', brume légère', ', light mist')}</del>.
        </p>
      </div>
    </div>
  );
}
