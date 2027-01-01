'use client';

import { ReactNode } from 'react';
import Image from 'next/image';
import { FT } from '@/components/project/ProjectPage';

type T = <V,>(fr: V, en: V) => V;

/* The grammar of the page (see page.tsx): twelve columns, the running text on the seventh and the tenth, nothing boxed. */
const G = 'grid grid-cols-1 gap-x-3 lg:grid-cols-12';
const T7 = 'lg:col-span-3 lg:col-start-7';
const T10 = 'lg:col-span-3 lg:col-start-10';
const TXT = `${FT} max-w-[440px] space-y-3 text-black/70 [text-wrap:pretty] lg:pr-6`;

function Part({ chapter, children, short }: { chapter: string; children: ReactNode; short?: boolean }) {
  return (
    <section data-chapter={chapter} className={`relative z-10 scroll-mt-16 bg-white px-2 md:px-3 ${short ? 'pt-20 lg:pt-[14svh]' : 'pt-24 lg:pt-[19svh]'}`}>
      <p className={`${FT} pb-6 text-black/60 lg:hidden`}>{chapter}</p>
      {children}
    </section>
  );
}

/** The map porthole: a round view of the live map, opened where the piece has just been set down. */
export function Hublot({ k, alt }: { k: 'seismo' | 'gas' | 'position' | 'camera'; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="hublot" src={`/mue/s/rond-${k}.jpg`} alt={alt} width={600} height={600} loading="lazy" decoding="async" />;
}

/**
 * The four stations in the order they are set down, each rendered alone from the 3D model at one scale and on one ground line,
 * a quarter of the page each; under each, the head of the sheet the map keeps for it.
 */
export function Organs({ t, short }: { t: T; short?: boolean }) {
  const pieces: [string, string, string][] = [
    [
      'seismo',
      t('Seismo, posé : un tambour ivoire cerclé de deux sangles noires, dessus sombre, sur trois pointes', 'Seismo, set down: an ivory drum ringed by two black straps, dark top, on three spikes'),
      t('Fiche Seismo : « Was the belly drum », écoute depuis 14:02', 'Seismo sheet: “Was the belly drum”, listening since 14:02'),
    ],
    [
      'gas',
      t('Gas, posé : un manchon ivoire couché, deux sangles noires, sur quatre pieds fins, son tuyau pendant dessous', 'Gas, set down: an ivory sleeve lying on its side, two black straps, on four thin feet, its hose hanging underneath'),
      t('Fiche Gas : « Was the rump sleeve », prélève depuis 14:19', 'Gas sheet: “Was the rump sleeve”, sampling since 14:19'),
    ],
    [
      'position',
      t('Position, posée : la bosse rouge en trois bourrelets, debout sur quatre échasses noires, une antenne plate au sommet', 'Position, set down: the red hump in three rolls, standing on four black stilts, a flat antenna on top'),
      t('Fiche Position : « Was the red hump », attend son premier point', 'Position sheet: “Was the red hump”, waiting for its first fix'),
    ],
    [
      'camera',
      t('Camera, posée : la capuche ivoire en quatre tubes matelassés, sur des pieds courts, une antenne fine dressée', 'Camera, set down: the ivory hood of four quilted tubes, on short feet, a thin antenna standing up'),
      t('Fiche Camera : « Is still the hood », encore sur MUÉ, posée en dernier', 'Camera sheet: “Is still the hood”, still on MUÉ, dropped last'),
    ],
  ];
  return (
    <Part chapter={t('Les quatre stations', 'The four stations')} short={short}>
      {/* in the short reading a phone lines the four pieces up on one ground, as the page does: each one is seen again, larger, on its sheet */}
      <ul className={`grid gap-x-3 lg:grid-cols-4 ${short ? 'grid-cols-4 max-lg:gap-x-1' : 'grid-cols-2'}`}>
        {pieces.map(([k, alt]) => (
          <li key={k}>
            <Image src={`/mue/s/station-${k}.jpg`} alt={alt} width={1400} height={1400} sizes="(min-width: 1024px) 25vw, 50vw" quality={90} className="block h-auto w-full" />
          </li>
        ))}
      </ul>
      <ul className="grid grid-cols-1 gap-3 pt-6 sm:grid-cols-2 lg:grid-cols-4 lg:pt-[3svh]">
        {pieces.map(([k, , sheet]) => (
          <li key={k}>
            <Image src={`/mue/s/fiche-${k}.jpg`} alt={sheet} width={716} height={412} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" quality={90} className="block h-auto w-full" />
          </li>
        ))}
      </ul>
      <div className={`${G} gap-y-5 pt-8 lg:pt-[5svh]`}>
        <div className={`${TXT} ${T7}`}>
          <p>{t('Sur la carte, la fiche de chaque station rappelle la place qu’elle occupait sur le corps.', 'On the map, each station’s sheet recalls the place it held on the body.')}</p>
        </div>
      </div>
    </Part>
  );
}

/** The body in line, drawn from the same geometry the page turns in 3D: the clearance before and after the first drop, as a double page; then everything at one scale. */
export function Line({ t, short }: { t: T; short?: boolean }) {
  return (
    <Part chapter={t('Dessins au trait', 'Line drawings')} short={short}>
      {/* the two drawings of the first drop carry its heights: they belong to the study, the short reading keeps the line-up */}
      {!short && (
      <div className={`${G} gap-y-8`}>
        <figure className="lg:col-span-6">
          <Image src="/mue/s/geste-marche.jpg" alt={t('MUÉ de profil, au trait, le tambour sous le ventre', 'MUÉ in profile, in line, the drum under its belly')} width={1400} height={800} sizes="(min-width: 1024px) 50vw, 100vw" className="block h-auto w-full" />
          <figcaption className={`${FT} mt-3 text-black/60`}>
            <span className="tabular-nums text-[#0a0a0a]">34 cm</span> {t('sous le tambour, en marche', 'under the drum, walking')}
          </figcaption>
        </figure>
        <figure className="lg:col-span-6">
          <Image src="/mue/s/geste-reparti.jpg" alt={t('MUÉ de profil, au trait, le tambour posé derrière lui', 'MUÉ in profile, in line, the drum set down behind it')} width={1400} height={800} sizes="(min-width: 1024px) 50vw, 100vw" className="block h-auto w-full" />
          <figcaption className={`${FT} mt-3 text-black/60`}>
            <span className="tabular-nums text-[#0a0a0a]">65 cm</span> {t('sous le ventre, tambour posé', 'under the belly, drum set down')}
          </figcaption>
        </figure>
      </div>
      )}
      <figure className={short ? '' : 'pt-16 lg:pt-[12svh]'}>
        <Image src="/mue/s/echelle.jpg" alt={t('Au trait et à la même échelle : les quatre instruments, le corps nu, une silhouette humaine', 'In line and at one scale: the four instruments, the bare body, a human figure')} width={2600} height={760} sizes="100vw" className="block h-auto w-full" />
      </figure>
      <div className={`${G} gap-y-5 pt-8 lg:pt-[5svh]`}>
        {short ? (
          <div className={`${TXT} ${T7}`}>
            <p>{t('Les cotes sont mesurées sur le modèle 3D. La silhouette mesure 1,75 m.', 'Dimensions are measured on the 3D model. The figure is 1.75 m tall.')}</p>
          </div>
        ) : (
          <>
            <div className={`${TXT} ${T7}`}>
              <p>{t('Les cotes sont mesurées sur le modèle 3D. Les dessins au trait sont tirés de la même géométrie.', 'Dimensions are measured on the 3D model. The line drawings come from the same geometry.')}</p>
            </div>
            <div className={`${TXT} ${T10}`}>
              <p>{t('Les quatre instruments, le corps sans ses pièces et une silhouette de 1,75 m, à la même échelle.', 'The four instruments, the body without its pieces and a 1.75 m figure, at the same scale.')}</p>
            </div>
          </>
        )}
      </div>
    </Part>
  );
}

/** The red: one piece on the body, and on the screens only what commits the mission. */
export function Rouge({ t, short }: { t: T; short?: boolean }) {
  return (
    <Part chapter={t('Le rouge', 'The red')} short={short}>
      <div className={`${G} items-end gap-y-8`}>
        <figure className="lg:col-span-8">
          <Image src="/mue/s/rouge-seul.jpg" alt={t('L’écran de la décision passé en gris : seuls restent en rouge la zone fermée, l’alerte de pente et le bouton d’envoi', 'The decision screen turned grey: only the closed zone, the slope alert and the send button stay red')} width={1920} height={1080} sizes="(min-width: 768px) 66vw, 100vw" quality={90} className="block h-auto w-full" />
        </figure>
        {/* in the short reading a phone has just seen the piece on its sheet: the screen stands alone */}
        <figure className={`lg:col-span-2 lg:col-start-10 ${short ? 'max-lg:hidden' : 'max-lg:w-1/2'}`}>
          <Image src="/mue/s/position-posee.jpg" alt={t('Position, la bosse rouge, debout sur ses quatre échasses', 'Position, the red hump, standing on its four stilts')} width={600} height={920} sizes="(min-width: 768px) 25vw, 50vw" quality={90} className="block h-auto w-full" />
        </figure>
      </div>
      <div className={`${G} gap-y-5 pt-8 lg:pt-[5svh]`}>
        <div className={`${TXT} ${T7}`}>
          <p>{t('Une seule pièce du corps est rouge. À l’écran, le rouge est réservé à ce qui engage la mission : la zone fermée, la marche, les décisions en attente et le bouton d’envoi.', 'Only one piece of the body is red. On screen, red is reserved for what commits the mission: the closed zone, the walk, pending decisions and the send button.')}</p>
        </div>
        <div className={`${TXT} ${T10} px-study`}>
          <p>{t('Ici, l’écran de décision est passé en gris, à l’exception du rouge. Sur les quatre écrans de mission, le rouge couvre en moyenne 0,5 % de la surface.', 'Here, the decision screen is turned grey, except for the red. Across the four mission screens, red covers 0.5% of the surface on average.')}</p>
        </div>
      </div>
    </Part>
  );
}

/** What is computed, what is staged, and where the facts come from. */
export function Colophon({ t }: { t: T }) {
  const cols: [string, string][] = [
    [t('Données calculées', 'Computed data'), t('Les cotes du robot sont mesurées sur le modèle 3D. Les pentes, les distances et la visibilité sont calculées sur le relevé USGS du 6 septembre 1980 (MSH-M80), maille de 30 m.', 'The robot’s dimensions are measured on the 3D model. Slopes, distances and visibility are computed on the USGS survey of 6 September 1980 (MSH-M80), on a 30 m grid.')],
    [t('Scénario', 'Scenario'), t('MUÉ, la mission, les emplacements et les heures relèvent d’un scénario. Les rendus et le film sont des images de synthèse. Le projet n’a été présenté à aucun observatoire.', 'MUÉ, the mission, the spots and the times are a scenario. The renders and the film are computer-generated images. The project has not been shown to any observatory.')],
  ];
  const sources: [string, string][] = [
    ['https://www.usgs.gov/volcanoes/mount-st.-helens/science/rapid-deployment-and-experimental-monitoring-methods-mount-st', 'USGS, Rapid Deployment and Experimental Monitoring Methods at Mount St. Helens'],
    [
      'https://www.usgs.gov/publications/instrumentation-remote-and-dangerous-settings-examples-using-data-gps-spider',
      'LaHusen, Swinford, Logan & Lisowski, Instrumentation in remote and dangerous settings: examples using data from GPS “spider” deployments during the 2004–2005 eruption of Mount St. Helens, USGS Professional Paper 1750-16, 2008',
    ],
    ['https://www.usgs.gov/observatories/hvo/news/volcano-watch-portable-instrument-platforms-enable-rapid-deployment', 'USGS Hawaiian Volcano Observatory, Volcano Watch: Portable instrument platforms enable rapid deployment, 2014'],
  ];
  return (
    <section className={`relative z-10 bg-white px-2 pt-24 md:px-3 lg:pt-[19svh] ${G} gap-y-6 ${FT}`} data-chapter="Colophon">
      <figure className="lg:col-span-6">
        <Image
          src="/mue/s/crepuscule.jpg"
          alt={t('Dernière image du film : le cratère au crépuscule, quatre points rouges allumés sur son plancher, les quatre stations', 'Last image of the film: the crater at dusk, four red points lit on its floor, the four stations')}
          width={1920}
          height={1080}
          sizes="(min-width: 1024px) 50vw, 100vw"
          quality={90}
          className="block h-auto w-full"
        />
      </figure>
      {cols.map(([k, v], i) => (
        <div key={k} className={i ? T10 : T7}>
          <p className="text-black/60">{k}</p>
          <p className="mt-2 max-w-[440px] lg:pr-6">{v}</p>
        </div>
      ))}
      <div className="lg:col-span-6 lg:pt-[2svh]">
        <p className="text-black/60">Sources</p>
        <ul className="mt-2 max-w-[560px] space-y-1">
          {sources.map(([href, name]) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noreferrer" className="underline decoration-black/25 underline-offset-[3px] hover:decoration-black">
                {name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
