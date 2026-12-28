'use client';

import { ReactNode } from 'react';
import Image from 'next/image';
import { FT } from '@/components/project/ProjectPage';

type T = <V,>(fr: V, en: V) => V;

const WRAP = 'relative z-10 bg-white px-2 md:px-3';
const SHEET = 'block h-auto w-full rounded-[14px] shadow-[0_0_0_1px_rgba(11,11,12,.06),0_12px_28px_-12px_rgba(11,11,12,.4)]';

function Cap({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`${FT} mt-2 max-w-[440px] text-black/60 ${className}`}>{children}</p>;
}

/** The map porthole: a round view of the live map, opened where the piece has just been set down. */
export function Hublot({ k, alt }: { k: 'seismo' | 'gas' | 'position' | 'camera'; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="hublot" src={`/mue/s/rond-${k}.jpg`} alt={alt} width={600} height={600} loading="lazy" decoding="async" />;
}

/** The four pieces standing on the ground, and the head of the sheet the map keeps for each: what it was on the body, what it does now. */
export function Organs({ t }: { t: T }) {
  const sheets: [string, string][] = [
    ['gas', t('Fiche Gas : « Was the rump sleeve », prélève depuis 14:19', 'Gas sheet: “Was the rump sleeve”, sampling since 14:19')],
    ['seismo', t('Fiche Seismo : « Was the belly drum », écoute depuis 14:02', 'Seismo sheet: “Was the belly drum”, listening since 14:02')],
    ['position', t('Fiche Position : « Was the red hump », attend son premier point', 'Position sheet: “Was the red hump”, waiting for its first fix')],
    ['camera', t('Fiche Camera : « Is still the hood », encore sur MUÉ, posée en dernier', 'Camera sheet: “Is still the hood”, still on MUÉ, dropped last')],
  ];
  return (
    <div className={WRAP}>
      <section className="grid grid-cols-1 gap-x-3 gap-y-6 pt-24 md:grid-cols-12 md:gap-y-8 md:pt-[22vh]">
        <p className={`${FT} max-w-[34ch] md:col-span-3 md:pt-[9px]`} data-chapter={t('Les organes', 'The organs')}>
          {t('Posée, chaque pièce garde sur sa fiche le nom de l’endroit du corps qu’elle occupait.', 'Once set down, each piece keeps on its sheet the name of the place it held on the body.')}
        </p>
        <figure className="md:col-span-9 md:col-start-4">
          <Image
            src="/mue/s/quatre.jpg"
            alt={t('Les quatre instruments posés au sol : Gas sur ses pieds, Seismo, Position en rouge sur ses échasses, Camera ; les pattes de MUÉ s’éloignent', 'The four instruments set on the ground: Gas on its feet, Seismo, Position in red on its stilts, Camera; MUÉ’s feet walk away')}
            width={1700}
            height={663}
            sizes="(min-width: 768px) 75vw, 100vw"
            quality={90}
            className="block h-auto w-full"
          />
        </figure>
        <ul className="grid grid-cols-2 gap-3 md:col-span-9 md:col-start-4 md:grid-cols-4">
          {sheets.map(([k, alt]) => (
            <li key={k}>
              <Image src={`/mue/s/fiche-${k}.jpg`} alt={alt} width={716} height={412} sizes="(min-width: 768px) 19vw, 50vw" quality={90} className={SHEET} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** The body in line, drawn from the same geometry the page turns in 3D: the clearance before and after the first drop, then everything at one scale. */
export function Line({ t }: { t: T }) {
  return (
    <div className={WRAP}>
      <section className="grid grid-cols-1 gap-x-3 gap-y-6 pt-24 md:grid-cols-12 md:gap-y-8 md:pt-[22vh]">
        <p className={`${FT} max-w-[34ch] md:col-span-3 md:pt-[9px]`} data-chapter={t('Au trait', 'In line')}>
          {t('Les cotes sont lues sur le modèle 3D, puis dessinées au trait depuis la même géométrie.', 'The dimensions are read on the 3D model, then drawn in line from the same geometry.')}
        </p>
        <figure className="md:col-span-4 md:col-start-5">
          <Image src="/mue/s/geste-marche.jpg" alt={t('MUÉ de profil, au trait, le tambour sous le ventre', 'MUÉ in profile, in line, the drum under its belly')} width={1400} height={800} sizes="(min-width: 768px) 33vw, 100vw" className="block h-auto w-full" />
          <Cap>
            <span className="tabular-nums text-[#0a0a0a]">34 cm</span> {t('sous le tambour, en marche', 'under the drum, walking')}
          </Cap>
        </figure>
        <figure className="md:col-span-4 md:col-start-9">
          <Image src="/mue/s/geste-reparti.jpg" alt={t('MUÉ de profil, au trait, le tambour posé derrière lui', 'MUÉ in profile, in line, the drum set down behind it')} width={1400} height={800} sizes="(min-width: 768px) 33vw, 100vw" className="block h-auto w-full" />
          <Cap>
            <span className="tabular-nums text-[#0a0a0a]">65 cm</span> {t('sous le ventre, tambour parti', 'under the belly, drum gone')}
          </Cap>
        </figure>
        <figure className="md:col-span-12 md:mt-[4vh]">
          <Image src="/mue/s/echelle.jpg" alt={t('Au trait et à la même échelle : les quatre instruments, le corps nu, une silhouette humaine', 'In line and at one scale: the four instruments, the bare body, a human figure')} width={2600} height={760} sizes="100vw" className="block h-auto w-full" />
          <Cap>{t('Les quatre instruments, le corps nu et une silhouette de 1,75 m, à la même échelle.', 'The four instruments, the bare body and a 1.75 m figure, at one scale.')}</Cap>
        </figure>
      </section>
    </div>
  );
}

/** The red: one piece on the body, and on the screens only what commits the mission. */
export function Rouge({ t }: { t: T }) {
  return (
    <div className={WRAP}>
      <section className="grid grid-cols-1 gap-x-3 gap-y-6 pt-24 md:grid-cols-12 md:pt-[22vh]">
        <figure className="md:col-span-8">
          <Image src="/mue/s/rouge-seul.jpg" alt={t('L’écran de la décision passé en gris : seuls restent en rouge la zone fermée, l’alerte de pente et le bouton d’envoi', 'The decision screen turned grey: only the closed zone, the slope alert and the send button stay red')} width={1920} height={1080} sizes="(min-width: 768px) 66vw, 100vw" quality={90} className="block h-auto w-full" />
        </figure>
        <div className="flex flex-col justify-between gap-6 md:col-span-3 md:col-start-10" data-chapter={t('Le rouge', 'The red')}>
          <Image src="/mue/s/position-posee.jpg" alt={t('Position, la bosse rouge, debout sur ses quatre échasses', 'Position, the red hump, standing on its four stilts')} width={600} height={920} sizes="(min-width: 768px) 25vw, 50vw" quality={90} className="block h-auto w-1/2 md:w-4/5" />
          <div className={FT}>
            <p>{t('Une seule pièce du corps est rouge. À l’écran, le rouge marque ce qui engage la mission : la zone fermée, la marche, ce qui attend une décision, le bouton d’envoi.', 'Only one piece of the body is red. On screen, red marks what commits the mission: the closed zone, the walk, what awaits a decision, the send button.')}</p>
            <p className="mt-3 text-black/60">{t('Le même écran, gris sauf le rouge. Mesuré sur les quatre écrans : 0,5 % de la surface.', 'The same screen, grey except the red. Measured over the four screens: 0.5% of the surface.')}</p>
          </div>
        </div>
      </section>
    </div>
  );
}

/** What is computed, what is staged, and where the facts come from. */
export function Colophon({ t }: { t: T }) {
  const cols: [string, string][] = [
    [t('Calculé', 'Computed'), t('Les cotes du robot sont lues sur le modèle 3D. Les pentes, les distances et la visibilité sont calculées sur le relevé USGS du 6 septembre 1980, maille de 30 m.', 'The robot’s dimensions are read on the 3D model. Slopes, distances and visibility are computed on the USGS survey of 6 September 1980, on a 30 m grid.')],
    [t('Mis en scène', 'Staged'), t('MUÉ, la mission, les emplacements et les heures sont un scénario. Les rendus et le film mettent le robot en scène ; aucun observatoire n’a vu ce projet.', 'MUÉ, the mission, the spots and the times are a scenario. The renders and the film stage the robot; no observatory has seen this project.')],
    ['Sources', 'USGS, Mount St. Helens 2004–2005. LaHusen et al., 2008. USGS Volcano Watch, 2014.'],
  ];
  return (
    <div className={WRAP}>
      <section className={`grid grid-cols-1 gap-x-3 gap-y-6 pt-24 md:grid-cols-12 md:pt-[18vh] ${FT}`} data-chapter="Colophon">
        {cols.map(([k, v], i) => (
          <div key={k} className={`md:col-span-3 ${['md:col-start-4', 'md:col-start-7', 'md:col-start-10'][i]}`}>
            <p className="text-black/60">{k}</p>
            <p className="mt-2">{v}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
