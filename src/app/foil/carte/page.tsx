'use client';

import Header from '@/components/Header';
import { useT } from '@/components/i18n';
import Specimen from './Specimen';
import '@/styles/globals.css';

/** Prototype (preview) : la carte originale Foil, éclairée en WebGL. Page non liée. */
export default function Page() {
  const t = useT();
  const spec = [
    [t('Format', 'Size'), t('63 × 88 mm, coins arrondis 3 mm. Le format des cartes à collectionner : elle entre dans les pochettes et les étuis de gradation.', '63 × 88 mm, 3 mm rounded corners. The trading card size: it fits sleeves and grading cases.')],
    [t('Support', 'Stock'), t('Carton à âme noire, pour l’opacité. Recto mat.', 'Black-core board, for opacity. Matte front.')],
    [t('Impression', 'Print'), t('Un seul noir, en trame de points de 0,5 mm.', 'A single black, as a 0.5 mm dot screen.')],
    [t('Foil', 'Foil'), t('Film à réseau de diffraction sur le corps du tamamushi, le filet et deux lignes latentes. Les stries changent d’orientation selon la zone : élytres, pronotum et lignes s’allument à des angles différents.', 'Diffraction-grating film on the beetle’s body, the frame line and two latent lines. The grooves change direction by area: wing cases, thorax and lines light up at different angles.')],
    [t('Numérotation', 'Numbering'), t('148 exemplaires, autant que de cartes dans la collection de démonstration. Ici, le N° 017.', '148 copies, as many as the cards in the demo collection. This is No. 017.')],
    [t('Le nom', 'The name'), t('Au Japon, tamamushi-iro, « couleur de tamamushi », se dit d’une réponse qui change selon l’angle sous lequel on la lit.', 'In Japan, tamamushi-iro, “jewel-beetle colour”, describes an answer that changes with the angle you read it from.')],
  ];
  return (
    <main className="relative flex min-h-screen w-full flex-col overflow-x-clip bg-white font-sans text-[#0a0a0a]">
      <Header crumb="Foil" />
      <Specimen />
      <section className="grid grid-cols-1 gap-x-3 px-2 py-16 md:grid-cols-12 md:px-3 md:py-[14vh]">
        <p className="text-[13px] text-black/50 md:col-span-3">{t('Concept d’objet, non produit', 'Object concept, not produced')}</p>
        <dl className="mt-6 md:col-span-6 md:mt-0">
          {spec.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[110px_1fr] gap-4 border-t border-black/10 py-4 text-[15px] leading-[1.55] md:grid-cols-[140px_1fr] md:text-[14px]">
              <dt className="text-black/50">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
