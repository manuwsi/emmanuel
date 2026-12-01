'use client';

import Header from '@/components/Header';
import { useT } from '@/components/i18n';
import Specimen, { CARDS } from './Specimen';
import '@/styles/globals.css';

/** Prototype (preview) : les vraies cartes éclairées en WebGL. Page non liée. */
export default function Page() {
  const t = useT();
  return (
    <main className="relative flex min-h-screen w-full flex-col overflow-x-clip bg-white font-sans text-[#0a0a0a]">
      <Header crumb="Foil" />
      <Specimen />
      <section className="grid grid-cols-1 gap-x-3 px-2 py-14 text-[13px] leading-[1.6] text-black/50 md:grid-cols-12 md:px-3 md:py-[10vh]">
        <p className="md:col-span-3">{t('Prototype · preview', 'Prototype · preview')}</p>
        <p className="mt-4 md:col-span-6 md:mt-0">
          {CARDS.map((c) => `${c.name} ${c.ref.split(' · ')[0]}, illus. ${c.illus}`).join(' — ')}.{' '}
          {t('© Pokémon / Nintendo / Creatures / GAME FREAK. Foil est un projet personnel de conception, sans affiliation avec The Pokémon Company ni ses partenaires.', '© Pokémon / Nintendo / Creatures / GAME FREAK. Foil is a personal design project, not affiliated with The Pokémon Company or its partners.')}
        </p>
      </section>
    </main>
  );
}
