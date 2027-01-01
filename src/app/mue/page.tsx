'use client';

import { Fragment, ReactNode } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { FT } from '@/components/project/ProjectPage';
import { useT } from '@/components/i18n';
import { ReadingLine, ReadingProvider, ReadingSwitch, Why, useReading } from '@/components/proxy/Reading';
import Header from '@/components/Header';
import NextProject from '@/components/dot/NextProject';
import DotText from '@/components/dot/DotText';
import '@/components/proxy/proto.css';
import { Crater, Film, MapFrame, Moult, Porthole } from './Live';
import { Decisions, Phases, Rows, System } from './Figures';
import { Colophon, Hublot, Line, Organs, Rouge } from './Sequence';

type T = <V,>(fr: V, en: V) => V;

/**
 * The page is set like the folio's other leading case. Twelve columns and one axis: what is said larger stands on the left
 * half, the running text starts on the seventh column (a second block on the tenth). Three sizes of type, no more:
 * the small text, one sentence at reading size, and a few sentences said larger. Nothing is ruled or boxed.
 */
const SAY = 'text-[24px] font-medium leading-[1.14] tracking-[-0.03em] md:text-[clamp(30px,1.9vw,44px)] md:leading-[1.1]';
const READ = 'text-[19px] font-medium leading-[1.3] tracking-[-0.02em] [text-wrap:pretty] md:text-[clamp(19px,1.5vw,26px)]';
const G = 'grid grid-cols-1 gap-x-3 lg:grid-cols-12';
const T7 = 'lg:col-span-3 lg:col-start-7';
const T10 = 'lg:col-span-3 lg:col-start-10';
// a whole mission screen (16:9) never grows taller than the window allows: its width follows the height that is left
const FIT = 'w-full lg:max-w-[calc((100svh-16svh-56px)*1.7778)]';
const RED = '#C22B1F';
const LINK = 'px-quiet text-[#0a0a0a] underline decoration-black/25 underline-offset-[3px] hover:decoration-black';

/** A chapter's note: its label decodes in dots, one sentence stays, the rest folds into the study. */
function Note({ label, lede, more, children, red, className = '' }: { label: string; lede?: string; more?: string; children?: ReactNode; red?: boolean; className?: string }) {
  return (
    <div className={`${FT} ${className}`} data-chapter={label}>
      <h3 className="flex items-center gap-2 text-black/60 md:hidden">
        {red && <i aria-hidden className="block h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: RED }} />}
        <DotText text={label} play="view" />
      </h3>
      {lede && <p className="max-w-[38ch] text-[#0a0a0a] max-md:mt-3">{lede}</p>}
      {children && (
        <Why label={more} className="mt-3 max-w-[440px] text-black/70">
          {children}
        </Why>
      )}
    </div>
  );
}

/** One part of the case: its name for the breadcrumb (written at its head on a phone), and room above it. */
function Part({ chapter, children, top = 'pt-24 lg:pt-[19svh]' }: { chapter: string; children: ReactNode; top?: string }) {
  return (
    <section data-chapter={chapter} className={`relative scroll-mt-16 px-2 md:px-3 ${top}`}>
      <p className={`${FT} pb-6 text-black/60 lg:hidden`}>{chapter}</p>
      {children}
    </section>
  );
}

/** What a part says, larger: on the left half, above its picture. */
function Say({ children }: { children: ReactNode }) {
  return (
    <div className={`${G} pb-9 lg:pb-[7svh]`}>
      <p className={`${SAY} max-w-[21ch] lg:col-span-6`}>{children}</p>
    </div>
  );
}

/** The words of a part, under its picture: on the axis of the page. */
function Words({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`${G} gap-y-5 pt-8 lg:pt-[5svh] ${className}`}>{children}</div>;
}

/**
 * A chapter of the study opens on one line of the grid: what it says larger on the left half, its reasoning on the axis.
 * In the study everything is unfolded, so the reasoning is plain text.
 */
function Head({ say, a, b, size = SAY, wide }: { say: ReactNode; a?: ReactNode; b?: ReactNode; size?: string; wide?: boolean }) {
  return (
    <div className={`${G} items-start gap-y-6`}>
      <div className={`${size} ${wide ? 'max-w-[40ch]' : 'max-w-[22ch]'} lg:col-span-6`}>{say}</div>
      {a && <Txt className={`${T7} lg:pt-[0.5vw]`}>{a}</Txt>}
      {b && <Txt className={`${T10} lg:pt-[0.5vw]`}>{b}</Txt>}
    </div>
  );
}

/** The small text: what a picture cannot say by itself. */
function Txt({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`${FT} max-w-[440px] space-y-3 text-black/70 [text-wrap:pretty] lg:pr-6 ${className}`}>{children}</div>;
}

/** Figures read on the 3D model, set the way the chapters over the stage need them. */
function Nums({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4">
      {rows.map(([v, d]) => (
        <div key={v} className="contents">
          <dt className="py-[5px] text-[20px] font-medium leading-[1.1] tracking-[-0.02em] tabular-nums">{v}</dt>
          <dd className={`${FT} self-center py-[5px] text-black/60`}>{d}</dd>
        </div>
      ))}
    </dl>
  );
}

/** On a phone a whole mission screen cannot be read: the part its sentence is about follows it, at reading size. */
function Near({ src, alt, w, h, round = 'rounded-[14px]' }: { src: string; alt: string; w: number; h: number; round?: string }) {
  return (
    <figure className="pt-2 lg:hidden">
      <Image src={src} alt={alt} width={w} height={h} sizes="100vw" quality={92} className={`block h-auto w-full ${round}`} />
    </figure>
  );
}

/** The mark of the opening: the body, then its four pieces. Position is the red one. */
function Mark() {
  return (
    <span className="flex items-center gap-[5px]" aria-hidden>
      <i className="mr-[5px] block h-[9px] w-[9px] rounded-full bg-[#0a0a0a]" />
      {[0, 1, 2, 3].map((i) => (
        <i key={i} className="block h-[7px] w-[7px] rounded-full" style={{ background: i === 2 ? RED : '#0a0a0a' }} />
      ))}
    </span>
  );
}

export default function Page() {
  return (
    <ReadingProvider>
      <Case />
    </ReadingProvider>
  );
}

function Case() {
  const t = useT() as T;
  const pathname = usePathname();
  // the gallery is the short reading: every picture once, one sentence for each; the study keeps the whole page
  const { study, set } = useReading();
  const gap = study ? undefined : 'pt-20 lg:pt-[14svh]';
  const facts = [
    [t('Année', 'Year'), '2026'],
    [t('Contexte', 'Context'), t('Projet personnel, concept spéculatif', 'Personal project, speculative concept')],
    [t('Rôle', 'Role'), t('Recherche, design industriel, UX/UI, 3D, motion', 'Research, industrial design, UX/UI, 3D, motion')],
    [t('Outils', 'Tools'), 'Blender, WebGL, Claude'],
  ];

  // the chapters that pass over the body while it sheds its pieces: the opening, the principle, the four drops, the way back
  const chapters: ReactNode[] = [
    <div key="open">
      <p className={`${READ} max-md:mt-5`}>
        {t('MUÉ entre dans une zone volcanique fermée, y dépose quatre instruments, puis ressort.', 'MUÉ walks into a closed volcanic zone, sets down four instruments, then walks back out.')}
      </p>
    </div>,
    <div key="product">
      <Note label={t('Le principe', 'The principle')} />
      <p className={`${SAY} max-md:mt-5`}>{t('Les instruments font partie du corps.', 'The instruments are part of the body.')}</p>
      <p className={`${FT} mt-4 text-black/70`}>
        {t(
          'MUÉ n’a ni soute ni bras. Chaque instrument est conçu pour être porté, puis pour tenir seul au sol. Pour en déposer un, le robot s’accroupit, le libère et s’écarte.',
          'MUÉ has no cargo bay and no arm. Each instrument is designed to be worn, then to stand alone on the ground. To set one down, the robot crouches, releases it and steps away.'
        )}
      </p>
      <p className={`${FT} mt-4 text-black/50`}>{t('La loupe affiche les hauteurs mesurées en direct sur le modèle 3D.', 'The lens shows heights measured live on the 3D model.')}</p>
    </div>,
    <div key="seismo">
      <Note label={t('Dépose 1 sur 4, Seismo', 'Drop 1 of 4, Seismo')} />
      <p className={`${SAY} max-md:mt-5`}>{t('Le tambour du ventre', 'The belly drum')}</p>
      <p className={`${FT} mt-4 text-black/70`}>
        {t(
          'Seismo est suspendu sous le ventre. Pour le poser, MUÉ s’accroupit jusqu’à ce qu’il touche le sol, le libère et l’enjambe. Le tambour mesure ensuite les vibrations du sol.',
          'Seismo hangs under the belly. To set it down, MUÉ crouches until it touches the ground, releases it and steps over it. The drum then measures ground vibrations.'
        )}
      </p>
      <Nums
        rows={[
          ['34 cm', t('sous le tambour quand MUÉ marche', 'under the drum when MUÉ walks')],
          ['14 cm', t('quand il s’accroupit pour le poser', 'when it crouches to set it down')],
          ['65 cm', t('sous le ventre, une fois le tambour posé', 'under the belly once the drum is set down')],
        ]}
      />
      <Hublot k="seismo" alt={t('Sur la carte : la station Seismo, à l’écoute', 'On the map: the Seismo station, listening')} />
    </div>,
    <div key="gas">
      <Note label={t('Dépose 2 sur 4, Gas', 'Drop 2 of 4, Gas')} />
      <p className={`${SAY} max-md:mt-5`}>{t('Le manchon de la croupe', 'The rump sleeve')}</p>
      <p className={`${FT} mt-4 text-black/70`}>
        {t(
          'Gas est fixé à la base de la queue, avec son tuyau. Il glisse vers l’arrière, se pose sur ses quatre pieds et reste près de l’évent pour prélever les gaz.',
          'Gas is attached at the base of the tail, with its hose. It slides off backwards, lands on its four feet and stays near the vent to sample the gases.'
        )}
      </p>
      <Hublot k="gas" alt={t('Sur la carte : la station Gas, près de l’évent', 'On the map: the Gas station, beside the vent')} />
    </div>,
    <div key="position">
      <Note red label={t('Dépose 3 sur 4, Position', 'Drop 3 of 4, Position')} />
      <p className={`${SAY} max-md:mt-5`}>{t('La bosse rouge', 'The red hump')}</p>
      <p className={`${FT} mt-4 text-black/70`}>
        {t(
          'Position est la seule pièce rouge, portée sur le dos. Elle déplie quatre échasses et se soulève, puis MUÉ se dégage par-dessous. Elle mesure le gonflement et l’affaissement du sol.',
          'Position is the only red piece, worn on the back. It unfolds four stilts and lifts itself, then MUÉ moves out from under it. It measures how the ground swells and sinks.'
        )}
      </p>
      <Nums
        rows={[
          ['1,22 m'.replace(',', t(',', '.')), t('jusqu’au bout de son antenne, sur le dos', 'to the tip of its antenna, on the back')],
          ['83 cm', t('le dos nu, une fois la bosse posée', 'the bare back once the hump is set down')],
        ]}
      />
      <Hublot k="position" alt={t('Sur la carte : la station Position, MUÉ à côté', 'On the map: the Position station, MUÉ beside it')} />
    </div>,
    <div key="camera">
      <Note label={t('Dépose 4 sur 4, Camera', 'Drop 4 of 4, Camera')} />
      <p className={`${SAY} max-md:mt-5`}>{t('La capuche', 'The hood')}</p>
      <p className={`${FT} mt-4 text-black/70`}>
        {t('Camera est portée sur la tête et déposée en dernier. Elle reste sur la paroi du cratère pour observer le dôme.', 'Camera is worn over the head and set down last. It stays on the crater wall to watch the dome.')}
      </p>
      <Hublot k="camera" alt={t('Sur la carte : l’emplacement de Camera', 'On the map: the Camera spot')} />
    </div>,
    <div key="back">
      <Note label={t('Le retour', 'The way back')} />
      <p className={`${SAY} max-md:mt-5`}>{t('Le corps repart sans ses pièces.', 'The body leaves without its pieces.')}</p>
      <p className={`${FT} mt-4 text-black/70`}>
        {t('Il reste un châssis, quatre pattes et une queue. MUÉ revient plus tard reprendre ses pièces une à une.', 'What remains is a frame, four legs and a tail. MUÉ comes back later to pick its pieces up one by one.')}
      </p>
    </div>,
  ];

  // the same chapters in the short reading: a name, one sentence, and the round view of the map where the piece now stands
  const brief: ReactNode[] = [
    chapters[0],
    <div key="product">
      <Note label={t('Le principe', 'The principle')} />
      <p className={`${SAY} max-md:mt-5`}>{t('Les instruments font partie du corps.', 'The instruments are part of the body.')}</p>
      <p className={`${FT} mt-4 text-black/70`}>{t('Pour en déposer un, le robot s’accroupit, le libère et s’écarte.', 'To set one down, the robot crouches, releases it and steps away.')}</p>
    </div>,
    <div key="seismo">
      <Note label={t('Dépose 1 sur 4, Seismo', 'Drop 1 of 4, Seismo')} />
      <p className={`${SAY} max-md:mt-5`}>{t('Le tambour du ventre', 'The belly drum')}</p>
      <p className={`${FT} mt-4 text-black/70`}>{t('Seismo est suspendu sous le ventre. Une fois posé, il mesure les vibrations du sol.', 'Seismo hangs under the belly. Once set down, it measures ground vibrations.')}</p>
      <Hublot k="seismo" alt={t('Sur la carte : la station Seismo, à l’écoute', 'On the map: the Seismo station, listening')} />
    </div>,
    <div key="gas">
      <Note label={t('Dépose 2 sur 4, Gas', 'Drop 2 of 4, Gas')} />
      <p className={`${SAY} max-md:mt-5`}>{t('Le manchon de la croupe', 'The rump sleeve')}</p>
      <p className={`${FT} mt-4 text-black/70`}>{t('Gas glisse vers l’arrière, se pose sur ses quatre pieds et prélève les gaz près de l’évent.', 'Gas slides off backwards, lands on its four feet and samples the gases near the vent.')}</p>
      <Hublot k="gas" alt={t('Sur la carte : la station Gas, près de l’évent', 'On the map: the Gas station, beside the vent')} />
    </div>,
    <div key="position">
      <Note red label={t('Dépose 3 sur 4, Position', 'Drop 3 of 4, Position')} />
      <p className={`${SAY} max-md:mt-5`}>{t('La bosse rouge', 'The red hump')}</p>
      <p className={`${FT} mt-4 text-black/70`}>{t('Position déplie quatre échasses et se soulève, puis MUÉ se dégage par-dessous. Elle mesure le gonflement et l’affaissement du sol.', 'Position unfolds four stilts and lifts itself, then MUÉ moves out from under it. It measures how the ground swells and sinks.')}</p>
      <Hublot k="position" alt={t('Sur la carte : la station Position, MUÉ à côté', 'On the map: the Position station, MUÉ beside it')} />
    </div>,
    <div key="camera">
      <Note label={t('Dépose 4 sur 4, Camera', 'Drop 4 of 4, Camera')} />
      <p className={`${SAY} max-md:mt-5`}>{t('La capuche', 'The hood')}</p>
      <p className={`${FT} mt-4 text-black/70`}>{t('Camera est portée sur la tête et déposée en dernier, sur la paroi du cratère, pour observer le dôme.', 'Camera is worn over the head and set down last, on the crater wall, to watch the dome.')}</p>
      <Hublot k="camera" alt={t('Sur la carte : l’emplacement de Camera', 'On the map: the Camera spot')} />
    </div>,
    <div key="back">
      <Note label={t('Le retour', 'The way back')} />
      <p className={`${SAY} max-md:mt-5`}>{t('Le corps repart sans ses pièces.', 'The body leaves without its pieces.')}</p>
      <p className={`${FT} mt-4 text-black/70`}>{t('MUÉ revient plus tard les reprendre une à une.', 'MUÉ comes back later to pick them up one by one.')}</p>
    </div>,
  ];

  return (
    <main className="relative block min-h-screen w-full overflow-x-clip bg-white font-sans text-[#0a0a0a]">
      <Header crumb="MUÉ" />
      <ReadingSwitch />
      <noscript>
        <style>{'.px-fold{grid-template-rows:1fr}.px-fold>[data-fold-in]{visibility:visible;-webkit-mask-image:none;mask-image:none}'}</style>
      </noscript>

      {/* OPENING and 01 — THE PRODUCT: the body in black beside its name, then in its ivory shell, shedding one piece per chapter */}
      {/* THE OPENING — the name and the film: the whole mission in 52 seconds, from the first screen. The body comes right under it */}
      <section className="relative z-10 bg-white px-2 pt-[76px] md:px-3 lg:grid lg:min-h-[100svh] lg:grid-cols-12 lg:grid-rows-[1fr_auto] lg:gap-x-3 lg:pb-[44px] lg:pt-[11svh]">
        <div className="lg:col-span-3 lg:pr-6">
          <Mark />
          <h1 className={`${SAY} mt-7`}>MUÉ</h1>
          <p className={`${SAY} max-w-[17ch] text-black/50`}>{t('Robot de terrain et logiciel de mission, pour un volcan actif', 'A field robot and its mission software, for an active volcano')}</p>
        </div>
        {/* the film is never taller than the window allows; it keeps to the right margin, its words under its left edge */}
        <figure className="pt-9 lg:col-span-9 lg:col-start-4 lg:row-span-2 lg:row-start-1 lg:ml-auto lg:w-full lg:max-w-[calc((100svh-11svh-190px)*1.7778)] lg:pt-0">
          <Film label={t('Film de la mission : le cratère à l’aube, le relevé en points, MUÉ qui s’éveille, la marche, les quatre déposes, la décision et les quatre stations au crépuscule. Sans son.', 'Film of the mission: the crater at dawn, the survey in dots, MUÉ waking, the walk, the four drops, the call and the four stations at dusk. No sound.')} />
          <figcaption className={`${FT} mt-3 max-w-[440px] text-black/70 [text-wrap:pretty]`}>
            {t('Film de la mission, 52 s, sans son.', 'Film of the mission, 52 s, no sound.')}
            <span className="px-study">{t(' Le cratère est modélisé d’après le relevé de 1980 ; les ravines et le grain 16 mm sont simulés.', ' The crater is modelled from the 1980 survey; the gullies and the 16 mm grain are simulated.')}</span>
          </figcaption>
        </figure>
        <dl className={`${FT} mt-9 grid max-w-[440px] grid-cols-[92px_minmax(0,1fr)] gap-x-3 pb-10 lg:col-span-3 lg:row-start-2 lg:mt-0 lg:self-end lg:pb-0 lg:pr-6`}>
          {facts.map(([k, v]) => (
            <Fragment key={k}>
              <dt className="text-black/60">{k}</dt>
              <dd>{v}</dd>
            </Fragment>
          ))}
        </dl>
      </section>

      <Moult chapters={study ? chapters : brief} pace={study ? undefined : 0.7} />

      {/* THE PIECES — right after the body has shed them: the four stations at one scale with their sheets, then the body in line */}
      <Organs t={t} short={!study} />
      <Line t={t} short={!study} />

      {/* THE PROBLEM — why the body exists, between the body and its mission: what the 2004 eruption asked of the people who monitor it, from their own reports. The table of sources unfolds with the study */}
      <div className="relative z-10 bg-white">
        <Part chapter={t('Le problème', 'The problem')} top={gap}>
          {!study && (
            <div className={`${G} items-start gap-y-6`}>
              <p className={`${SAY} max-w-[21ch] lg:col-span-5`}>{t('Les instruments qui comptent le plus se posent là où personne ne peut rester.', 'The instruments that matter most go where nobody can stay.')}</p>
              <p className={`${READ} max-w-[44ch] lg:col-span-6 lg:col-start-7`}>
                {t(
                  'En septembre 2004, le mont St. Helens reprend son activité et son cratère devient trop dangereux pour une équipe. Jusqu’en décembre 2005, l’USGS y dépose ses stations par hélicoptère, 29 fois. MUÉ étudie une autre option : un robot qui les amène à pied.',
                  'In September 2004, Mount St. Helens became active again and its crater too dangerous for a crew. Until December 2005, the USGS set its stations down by helicopter, 29 times. MUÉ studies another option: a robot that brings them in on foot.'
                )}
              </p>
            </div>
          )}
          <div className="px-study">
          <Head
            say={t('Les instruments qui comptent le plus se posent là où personne ne peut rester.', 'The instruments that matter most go where nobody can stay.')}
            a={
            <p>
              {t(
                'En septembre 2004, le mont St. Helens reprend son activité. Le cratère est trop dangereux pour y envoyer une équipe : l’USGS y dépose ses stations par hélicoptère, à l’élingue, 29 fois entre septembre 2004 et décembre 2005.',
                'In September 2004, Mount St. Helens became active again. The crater was too dangerous to send a crew in: the USGS set its stations down by helicopter sling, 29 times between September 2004 and December 2005.'
              )}
            </p>
            }
            b={
            <p>
              {t(
                'Une station classique demande plusieurs rotations d’hélicoptère et des heures de montage au sol. L’hélicoptère reste la méthode de référence. Le projet étudie une autre option : un robot qui amène les stations à pied.',
                'A conventional station takes several helicopter sling loads and hours of assembly on the ground. The helicopter remains the reference method. The project studies another option: a robot that brings the stations in on foot.'
              )}
            </p>
            }
          />
          </div>
          <div className="px-study">
          <Rows
            sep={t(' : ', ': ')}
            head={[t('Source', 'Source'), t('Constat', 'Finding'), t('Application dans MUÉ', 'How MUÉ applies it')]}
            mute="a"
            rows={[
                {
                  src: t('USGS, Mount St. Helens 2004–2005', 'USGS, Mount St. Helens 2004–2005'),
                  href: 'https://www.usgs.gov/volcanoes/mount-st.-helens/science/rapid-deployment-and-experimental-monitoring-methods-mount-st',
                  f: t('Des stations portables sont déposées par hélicoptère là où une équipe au sol ne peut pas travailler sans danger. Elles pèsent environ 70 kg et se récupèrent pour être redéployées.', 'Portable stations are set by helicopter sling where ground crews cannot work safely. They weigh about 70 kg and can be retrieved for redeployment.'),
                  r: t('Chaque pièce de MUÉ est une station autonome et récupérable. Le robot la porte jusqu’à son emplacement.', 'Each piece of MUÉ is a self-standing, retrievable station. The robot carries it to its spot.'),
                },
                {
                  src: 'LaHusen et al., 2008',
                  href: 'https://www.usgs.gov/publications/instrumentation-remote-and-dangerous-settings-examples-using-data-gps-spider',
                  f: t('29 déposes à l’élingue, les conditions étant trop dangereuses pour installer du matériel classique.', '29 sling drops, as conditions were too dangerous to install conventional equipment.'),
                  r: t('Personne n’entre dans la zone. La marche se prépare et se suit depuis l’observatoire.', 'Nobody enters the zone. The walk is prepared and followed from the observatory.'),
                },
                {
                  src: t('USGS, Volcano Watch, 2014', 'USGS, Volcano Watch, 2014'),
                  href: 'https://www.usgs.gov/observatories/hvo/news/volcano-watch-portable-instrument-platforms-enable-rapid-deployment',
                  f: t('Une station classique comprend des panneaux solaires, des batteries, un mât d’antenne, un abri et un socle, à monter sur place.', 'A conventional station includes solar panels, batteries, an antenna mast, a housing and a base, all assembled on site.'),
                  r: t('Une pièce se déploie seule une fois posée, sans montage sur place.', 'A piece deploys by itself once set down, with no assembly on site.'),
                },
            ].map((x) => ({
              k: (
                <a href={x.href} target="_blank" rel="noreferrer" className="underline decoration-black/25 underline-offset-[4px] hover:decoration-black">
                  {x.src}
                </a>
              ),
              a: x.f,
              b: x.r,
            }))}
          />
          </div>
        </Part>
      </div>

      {/* THE MISSION — one walk, screen by screen. Each screen is shown whole, no taller than the window; what it cannot say by itself is set under it, on the axis of the page */}
      <div className="relative z-10 bg-white">
        <Part chapter={t('La mission', 'The mission')} top={study ? 'pt-24 lg:pt-[22svh]' : 'pt-20 lg:pt-[16svh]'}>
          <Say>{t('La mission compte une marche, quatre déposes et deux décisions. Elle se suit sur quatre écrans.', 'The mission consists of one walk, four drops and two decisions. It is followed on four screens.')}</Say>
        </Part>

        {/* PREPARE */}
        <Part chapter={t('Préparer', 'Prepare')} top="pt-0">
          <div className="mue-pair">
            <figure className={FIT}>
              <Image src="/mue/v/screen-prepare-hd.jpg" alt={t('L’écran Préparer : le cratère en points avec la zone fermée en rouge, la marche prévue et ses quatre stations, la carte du corps et le bouton Send MUÉ', 'The Prepare screen: the crater in dots with the closed zone in red, the planned walk and its four stations, the body card and the Send MUÉ button')} width={3840} height={2160} sizes="100vw" quality={90} className="block h-auto w-full" />
            </figure>
            {!study && <Near src="/mue/v/prepare-send.jpg" alt={t('Détail de l’écran Préparer : le départ au bord de la zone fermée, quatre déposes pour une marche de 3 610 m, les boutons Check the route et Send MUÉ', 'Detail of the Prepare screen: the start at the edge of the closed zone, four drops for one walk of 3,610 m, the Check the route and Send MUÉ buttons')} w={912} h={456} />}
            <Words className="mue-words">
              <Txt className={T7}>
                <p className="text-[#0a0a0a]">{t('L’ingénieur valide la marche avant le départ.', 'The engineer approves the walk before departure.')}</p>
                {study && <p>{t('L’écran affiche la marche calculée : 3 610 m et quatre déposes, depuis le bord de la zone fermée. Il indique aussi ce que la caméra verra de son emplacement : les trois autres stations et 9 des 17 points testés au sommet du dôme.', 'The screen shows the computed walk: 3,610 m and four drops, from the edge of the closed zone. It also shows what the camera will see from its spot: the three other stations and 9 of the 17 points tested on top of the dome.')}</p>}
              </Txt>
              {!study && (
                <Txt className={T10}>
                  <p>{t('La marche calculée fait 3 610 m et compte quatre déposes, depuis le bord de la zone fermée.', 'The computed walk is 3,610 m long with four drops, from the edge of the closed zone.')}</p>
                </Txt>
              )}
            </Words>
          </div>
          <div className={`${G} items-end ${study ? 'gap-y-6 pt-16 lg:pt-[12svh]' : 'gap-y-3 pt-14 lg:pt-[10svh]'}`}>
            <figure className="lg:col-span-7">
              <Image src="/mue/v/observatory-hd.jpg" alt={t('L’écran de mission sur un bureau dans une pièce sombre, avec le cratère au crépuscule et les lumières rouges des stations derrière la vitre', 'The mission screen on a desk in a dark room, with the crater at dusk and the red lights of the stations through the window behind it')} width={3000} height={2000} sizes="(max-width: 768px) 100vw, 58vw" quality={88} className="block h-auto w-full" />
            </figure>
            <figure className="lg:col-span-4 lg:col-start-9">
              <Image src="/mue/v/case-hd.jpg" alt={t('Une valise de terrain ivoire ouverte, vue de dessus : la tablette dans sa mousse, un stylet et un relais radio rouge', 'An ivory field case opened flat, seen from above: the tablet in its foam, a stylus and a red radio relay')} width={3000} height={2000} sizes="(max-width: 768px) 100vw, 42vw" quality={88} className="block h-auto w-full" />
            </figure>
          </div>
          <Words>
            <Txt className={T10}>
              <p>{t('Sur le terrain, l’interface tient dans une valise : une tablette, un stylet et un relais radio.', 'In the field, the interface fits in a case: a tablet, a stylus and a radio relay.')}</p>
            </Txt>
          </Words>
        </Part>
      </div>

      {/* THE MAP — live, across the page, where the ground comes in */}
      <div className={`relative bg-white ${study ? 'pt-24 lg:pt-[19svh]' : 'pt-20 lg:pt-[14svh]'}`} data-chapter={t('La carte', 'The map')}>
        <p className={`${FT} px-2 pb-6 text-black/60 md:px-3 lg:hidden`}>{t('La carte', 'The map')}</p>
        <MapFrame />
        <div className="px-2 md:px-3">
          <Words>
            <Txt className={T7}>
              {study ? (
                <p>{t('Carte 3D interactive du relevé de 1980, à l’échelle verticale réelle. Pour zoomer : ⌘ ou Ctrl + molette, ou les boutons de la carte. L’interface de mission est en anglais.', 'Interactive 3D map of the 1980 survey, at true vertical scale. To zoom: ⌘ or Ctrl + scroll, or the map’s buttons. The mission interface is in English.')}</p>
              ) : (
                <p>
                  {t('Carte 3D interactive du relevé de 1980, à l’échelle verticale réelle.', 'Interactive 3D map of the 1980 survey, at true vertical scale.')}
                  <span className="max-lg:hidden">{t(' Pour zoomer : ⌘ ou Ctrl + molette, ou les boutons de la carte.', ' To zoom: ⌘ or Ctrl + scroll, or the map’s buttons.')}</span>
                </p>
              )}
            </Txt>
            <Txt className={`${T10} px-study`}>
              <p>
                {t('Cliquer-glisser pour se déplacer. Près du sol, le relief passe en terrain texturé. Un clic sur une station ouvre sa fiche ; un clic sur MUÉ montre les pièces qu’il ne porte plus. ', 'Click and drag to move. Close to the ground, the relief switches to textured terrain. Click a station to open its sheet; click MUÉ to see the pieces it no longer wears. ')}
                <a href="/mue/carte/index.html" target="_blank" rel="noreferrer" className={LINK}>
                  {t('Ouvrir en plein écran', 'Open full screen')}
                </a>
              </p>
            </Txt>
          </Words>
        </div>
      </div>

      <div className="relative z-10 bg-white">
        {/* THE CALL — the one decision of the walk, its two options, and the porthole to check it */}
        <Part chapter={t('Déposer', 'Drop')} top={gap}>
          <Say>{t('L’emplacement de la caméra est trop raide.', 'The camera spot is too steep.')}</Say>
          <div className="mue-pair">
            <figure className={FIT}>
              <Image src="/mue/v/screen-call.jpg" alt={t('L’écran de mission au moment de la décision : la marche sur le relief, l’alerte de pente sur l’emplacement de la caméra, et à droite les deux options avec ce que chacune voit', 'The mission screen at the moment of the call: the walk on the relief, the slope alert on the camera spot, and on the right the two options with what each one sees')} width={3840} height={2160} sizes="100vw" quality={90} className="block h-auto w-full" />
            </figure>
            {!study && <Near src="/mue/v/call-options.jpg" alt={t('Détail de l’écran de décision : le profil de visée jusqu’au dôme, puis les deux options, 36° avec 9 points sur 17 en vue ou 13° avec 2 points sur 17, et leurs boutons', 'Detail of the decision screen: the sightline profile to the dome, then the two options, 36° with 9 of 17 points in sight or 13° with 2 of 17, and their buttons')} w={905} h={800} />}
            {!study && (
              <Words className="mue-words">
                <Txt className={T7}>
                  <p className="text-[#0a0a0a]">{t('Chaque option est affichée avec ses conséquences.', 'Each option is shown with its consequences.')}</p>
                </Txt>
                <Txt className={T10}>
                  <p>{t('MUÉ s’arrête avant la dernière dépose : l’emplacement prévu est sur une pente de 36°. Il en propose un autre à 13°, d’où la caméra ne verrait plus que 2 des 17 points testés sur le dôme. Dans ce scénario, l’ingénieur garde l’emplacement prévu.', 'MUÉ stops before the last drop: the planned spot sits on a 36° slope. It proposes another at 13°, from which the camera would see only 2 of the 17 points tested on the dome. In this scenario, the engineer keeps the planned spot.')}</p>
                </Txt>
              </Words>
            )}
            {study && (
            <Words className="mue-words">
              <Txt className={`${T7} lg:col-span-6`}>
                <p>{t('Avant la dernière dépose, MUÉ s’arrête : l’emplacement prévu pour la caméra se trouve sur une pente de 36°. Il propose un autre emplacement, à 150 m au sud-ouest, sur une pente de 13°. De là, la caméra ne verrait plus que 2 des 17 points du sommet du dôme et perdrait Position de vue. Dans ce scénario, l’ingénieur garde l’emplacement prévu.', 'Before the last drop, MUÉ stops: the planned camera spot sits on a 36° slope. It proposes another spot, 150 m to the south-west, on a 13° slope. From there, the camera would see only 2 of the 17 points on top of the dome and would lose sight of Position. In this scenario, the engineer keeps the planned spot.')}</p>
              </Txt>
            </Words>
            )}
          </div>
          <div className={`px-study ${G} items-start gap-y-8 pt-16 lg:pt-[14svh]`}>
            <figure className="max-lg:max-w-[420px] lg:col-span-3">
              <Image src="/mue/v/call-panel.jpg" alt={t('Détail : ce que la capuche verrait depuis l’emplacement proposé, le profil de la ligne de visée jusqu’au dôme, puis les deux options et leurs boutons', 'Detail: what the hood would see from the proposed spot, the profile of the sightline to the dome, then the two options and their buttons')} width={905} height={2040} sizes="(max-width: 768px) 100vw, 33vw" quality={92} className="block h-auto w-full rounded-[14px]" />
            </figure>
            <div className="lg:col-span-6 lg:col-start-7">
              <p className={`${READ} max-w-[26ch]`}>{t('Chaque option est affichée avec ses conséquences.', 'Each option is shown with its consequences.')}</p>
              <Txt className="mt-6 lg:mt-[4svh]">
                <p>{t('L’écran donne la pente, la distance au dôme et ce qui reste visible. La visibilité du dôme est testée sur 17 points de son sommet : un seul point ne suffirait pas pour un volume de cette taille.', 'The screen gives the slope, the distance to the dome and what stays visible. The dome’s visibility is tested on 17 points of its top: a single point would not be enough for a volume of that size.')}</p>
                <p>{t('Le profil montre la ligne de visée, tracée sur le relief entre la caméra et le dôme.', 'The profile shows the sightline, drawn on the relief between the camera and the dome.')}</p>
              </Txt>
              <Why label={t('Pourquoi garder la pente', 'Why keep the slope')} className={`${FT} mt-3 max-w-[440px] text-black/70`}>
                <p>{t('À 13°, la caméra est stable mais ne voit presque plus le dôme. À 36°, elle risque de glisser mais garde en vue les trois stations et 9 des 17 points du sommet. Le scénario privilégie la vue, et le journal enregistre la décision. La pente que la caméra supporte réellement reste à vérifier.', 'At 13°, the camera is stable but barely sees the dome. At 36°, it may slip but keeps the three stations and 9 of the 17 points of the top in sight. The scenario favours the view, and the log records the decision. The slope the camera can actually stand on is still to be checked.')}</p>
              </Why>
            </div>
          </div>
          <div className={study ? 'pt-16 lg:pt-[14svh]' : 'pt-14 lg:pt-[10svh]'}>
            <Porthole
              aside={
                <div className={FT}>
                  <p className="text-[#0a0a0a]">{t('La vue depuis les deux emplacements', 'The view from both spots')}</p>
                  <p className="mt-3 max-w-[440px] text-black/70">
                    {study
                      ? t('Ce hublot affiche le terrain vu depuis la caméra, calculé sur le relevé de 1980. Glisser pour regarder autour. Les boutons « Prévu » et « Proposé » changent d’emplacement.', 'This porthole shows the ground as seen from the camera, computed from the 1980 survey. Drag to look around. The “Planned spot” and “Proposed spot” buttons switch between the two.')
                      : t('Le terrain vu depuis la caméra, calculé sur le relevé de 1980. Glisser pour regarder autour.', 'The ground as seen from the camera, computed from the 1980 survey. Drag to look around.')}
                  </p>
                </div>
              }
            />
          </div>
        </Part>

        {/* WATCH */}
        <Part chapter={t('Veiller', 'Watch')} top={gap}>
          <div className="mue-pair">
            <figure className={FIT}>
              <Image src="/mue/v/screen-watch-v2.jpg" alt={t('L’écran Veiller : les quatre stations autour du dôme, l’anneau de la caméra en rouge avec ses lignes de visée vers les trois autres stations et vers le dôme', 'The Watch screen: the four stations around the dome, the camera ring in red with its sightlines to the three other stations and to the dome')} width={3840} height={2160} sizes="100vw" quality={90} className="block h-auto w-full" />
            </figure>
            {!study && <Near src="/mue/v/watch-sight.jpg" alt={t('Détail de l’écran Veiller : le profil de visée de la caméra jusqu’au dôme, les trois stations en vue, 9 points du dôme sur 17', 'Detail of the Watch screen: the camera’s sightline profile to the dome, all three stations in sight, 9 of 17 points of the dome')} w={912} h={786} />}
            <Words className="mue-words">
              <Txt className={T7}>
                <p className="text-[#0a0a0a]">{t('Les quatre stations sont en place.', 'The four stations are in place.')}</p>
              </Txt>
              <Txt className={T10}>
                <p>
                  {study && t('Après la dernière dépose, l’écran affiche ce que voient les stations. ', 'After the last drop, the screen shows what the stations see. ')}
                  {t('Depuis la paroi du cratère, la caméra a les trois autres stations et le dôme en vue.', 'From the crater wall, the camera has the three other stations and the dome in sight.')}
                </p>
              </Txt>
            </Words>
          </div>
        </Part>

        {/* RETRIEVE — the way out, planned on the same survey: both orders walk the same distance, so the screen weighs them by what the body wears on the steepest spot */}
        <Part chapter={t('Récupérer', 'Retrieve')} top={gap}>
          <div className="mue-pair">
            <figure className={FIT}>
              <Image src="/mue/v/screen-retrieve.jpg" alt={t('L’écran Récupérer : le cratère en relief, la boucle de reprise en pointillé depuis le bord de la zone, les quatre stations dans l’ordre de reprise avec la caméra en premier, et à droite les deux ordres possibles avec ce que le corps porte à 36°', 'The Retrieve screen: the crater in relief, the pick-up loop dotted from the edge of the zone, the four stations in pick-up order with the camera first, and on the right the two possible orders with what the body wears at 36°')} width={3840} height={2160} sizes="100vw" quality={90} className="block h-auto w-full" />
            </figure>
            {!study && <Near src="/mue/v/retrieve-plan-hd.jpg" round="rounded-[17px]" alt={t('Détail de l’écran Récupérer : les deux ordres de reprise, la caméra d’abord avec 0 pièce sur 4 portée à 36°, ou l’ordre de l’aller avec 3 sur 4, puis les boutons', 'Detail of the Retrieve screen: the two pick-up orders, camera first with 0 of 4 pieces worn at 36°, or the order of the way in with 3 of 4, then the buttons')} w={1356} h={684} />}
            <Words className="mue-words">
              <Txt className={T7}>
                <p className="text-[#0a0a0a]">{t('MUÉ propose de reprendre la caméra en premier.', 'MUÉ proposes to pick up the camera first.')}</p>
              </Txt>
              <Txt className={T10}>
                {study ? (
                  <p>{t('La boucle de récupération fait 5 848 m, quel que soit le sens. Après la caméra, MUÉ reprend Position, Gas et Seismo sur le retour.', 'The retrieval loop is 5,848 m long, whichever way round. After the camera, MUÉ picks up Position, Gas and Seismo on the way out.')}</p>
                ) : (
                  <p>{t('Les deux ordres de reprise font 5 848 m. L’écran les compare par la charge portée sur la pente de 36° : aucune pièce dans un cas, trois dans l’autre.', 'Both pick-up orders are 5,848 m long. The screen compares them by the load carried on the 36° slope: no piece in one case, three in the other.')}</p>
                )}
              </Txt>
            </Words>
          </div>
          <div className={`px-study ${G} items-end gap-y-8 pt-16 lg:pt-[14svh]`}>
            <figure className="lg:col-span-5">
              <Image src="/mue/v/retrieve-plan-hd.jpg" alt={t('Détail : les deux ordres de reprise, la caméra d’abord avec 0 pièce sur 4 portée à 36°, ou l’ordre de l’aller avec 3 sur 4, puis les boutons Check the route et Send MUÉ', 'Detail: the two pick-up orders, camera first with 0 of 4 pieces worn at 36°, or the order of the way in with 3 of 4, then the Check the route and Send MUÉ buttons')} width={1356} height={684} sizes="(max-width: 768px) 100vw, 33vw" quality={92} className="block h-auto w-full rounded-[17px] md:rounded-[21px]" />
            </figure>
            <div className="lg:col-span-6 lg:col-start-7">
              <p className={`${READ} max-w-[26ch]`}>{t('Le choix fait à la dépose conditionne le retour.', 'The choice made at the drop shapes the way back.')}</p>
              <Txt className="mt-6 lg:mt-[4svh]">
                <p>{t('La caméra est restée sur la pente de 36°, et MUÉ doit y remonter. Les deux ordres de reprise couvrent la même distance. L’écran les compare donc par la charge portée sur cette pente : aucune pièce dans un cas, trois dans l’autre. L’ingénieur choisit, puis envoie MUÉ.', 'The camera stayed on the 36° slope, and MUÉ has to climb back to it. Both pick-up orders cover the same distance. The screen therefore compares them by the load carried on that slope: no piece in one case, three in the other. The engineer chooses, then sends MUÉ.')}</p>
              </Txt>
              <Why label={t('Pourquoi la caméra d’abord', 'Why the camera first')} className={`${FT} mt-3 max-w-[440px] text-black/70`}>
                <p>{t('Avec la caméra en premier, MUÉ aborde la pente la plus raide au plus léger. L’effet de cet allègement sur l’accroche des griffes reste à mesurer, de même que le geste qui rattache une pièce au corps.', 'With the camera first, MUÉ takes the steepest slope at its lightest. How much that lighter load helps the claws grip is still to be measured, as is the move that attaches a piece back onto the body.')}</p>
              </Why>
            </div>
          </div>
        </Part>
      </div>

      {/* THE RED — after the mission: the one colour that commits it, alone on the decision screen */}
      {/* the red is the decision screen seen again, in grey: it belongs to the study, with the design system */}
      {study && <Rouge t={t} />}

      {/* THE STUDY — what the gallery leaves out, set on the same grid: the essentials, the problem, the model, the ground, the body, the system, the name, the step back */}
      <div className="px-study relative z-10 bg-white">
        {/* THE ESSENTIALS — the thirty-second read */}
        <Part chapter={t('L’essentiel', 'The essentials')}>
          <Head
            size={READ}
            wide
            say={
              <p>
              {t(
                'MUÉ est un robot quadrupède qui porte quatre stations de mesure intégrées à son corps. Il les dépose une à une dans une zone volcanique fermée, puis repart. Depuis l’observatoire, un ingénieur prépare la marche sur le relief, décide quand un emplacement pose problème et suit les stations une fois en place.',
                'MUÉ is a four-legged robot that wears four measuring stations built into its body. It sets them down one by one in a closed volcanic zone, then leaves. From the observatory, an engineer prepares the walk on the relief, decides when a spot is a problem and follows the stations once they are in place.'
              )}
              </p>
            }
            a={
              <p>
              {t(
                'Le projet suit une mission dans le cratère du mont St. Helens, sur le relevé topographique du 6 septembre 1980. Il comprend un robot modélisé en 3D, quatre écrans de mission, une carte navigable et un film de 52 secondes. ',
                'The project follows one mission in the crater of Mount St. Helens, on the topographic survey of 6 September 1980. It includes a robot modelled in 3D, four mission screens, a navigable map and a 52-second film. '
              )}
              <a href="/mue/carte/index.html" target="_blank" rel="noreferrer" className={LINK}>
                {t('Ouvrir la carte', 'Open the map')}
              </a>
              </p>
            }
            b={
              <>
              <p>
                {t(
                  'Le projet part d’un robot modulaire, dont la forme change selon la mission. Il fallait un cas d’usage où se séparer de ses pièces soit nécessaire. La surveillance volcanique en est un : les instruments doivent rester sur place.',
                  'The project starts from a modular robot whose form changes with the mission. It needed a use case where parting with its pieces is necessary. Volcano monitoring is one: the instruments have to stay on site.'
                )}
              </p>
              <p>
                {t(
                  'Les écrans, la carte, le hublot et le cratère en points sont calculés sur le relevé de 1980. Les rendus 3D, les planches et le film sont des images de concept : ils illustrent le robot sans démontrer de capacité réelle.',
                  'The screens, the map, the porthole and the crater in dots are computed from the 1980 survey. The 3D renders, the plates and the film are concept images: they illustrate the robot without demonstrating any real capability.'
                )}
              </p>
                <ReadingLine className="text-black/60" />
              </>
            }
          />
        </Part>

        {/* THE MODEL: the mission written as a product, and the decisions everything else follows */}
        <Part chapter={t('Le modèle', 'The model')}>
          <Head
            say={t('La mission se déroule en quatre étapes.', 'The mission runs in four stages.')}
            a={
              <>
                <p className="text-[#0a0a0a]">{t('Avant de dessiner les écrans, j’ai décrit le déroulé de la mission : qui décide, à quel moment et avec quelles informations.', 'Before drawing the screens, I wrote out how the mission unfolds: who decides, when, and with what information.')}</p>
                <p>{t('Chaque écran correspond à l’une des quatre étapes.', 'Each screen corresponds to one of the four stages.')}</p>
              </>
            }
            b={
                <p>{t('Le nombre de pièces portées, sur quatre, sert de repère commun à la page du robot, à la carte et à l’écran de mission.', 'The number of pieces worn, out of four, is the shared reference across the robot’s page, the map and the mission screen.')}</p>
            }
          />
          <div className="pt-14 lg:pt-[10svh]">
            <Phases t={t} />
          </div>
          <div className="pt-24 lg:pt-[16svh]">
            <Head say={t('Trois décisions de conception et les options écartées.', 'Three design decisions and the options ruled out.')} />
            <Decisions t={t} />
          </div>
        </Part>

        {/* THE GROUND: the real relief, in the hand, and the numbers it gives */}
        <Part chapter={t('Le terrain', 'The ground')}>
          <Head
            say={t('Quatre stations réparties autour d’un dôme de lave.', 'Four stations spread around a lava dome.')}
            a={
              <>
                <p className="text-[#0a0a0a]">{t('Le terrain est celui du mont St. Helens, d’après le relevé du 6 septembre 1980.', 'The ground is Mount St. Helens, from the survey of 6 September 1980.')}</p>
                <p>{t('Ce relevé topographique de l’USGS, fait après l’éruption de 1980, donne une altitude tous les 30 m. La carte, le hublot, le cratère en points et le film en sont tirés.', 'This USGS topographic survey, made after the 1980 eruption, gives one height every 30 m. The map, the porthole, the crater in dots and the film are all built from it.')}</p>
              </>
            }
            b={
                <p>{t('Le relief a changé depuis. Une mission réelle s’appuierait sur un relevé récent.', 'The relief has changed since. A real mission would rely on a recent survey.')}</p>
            }
          />
          <div className={`${G} items-end gap-y-10 pt-14 lg:pt-[10svh]`}>
            <div className="lg:col-span-6">
              <Crater />
            </div>
            <div className="lg:col-span-6 lg:col-start-7">
              <dl>
                {[
              [t('3 610 m', '3,610 m'), t('de marche, du bord de la zone fermée à la dernière dépose', 'of walking, from the edge of the closed zone to the last drop')],
              [t('150 à 607 m', '150 to 607 m'), t('entre le dôme et chacune des quatre stations', 'between the dome and each of the four stations')],
              ['29°', t('pente la plus raide sur le trajet prévu', 'steepest slope on the planned route')],
                ].map(([v, d]) => (
                  <div key={v} className="grid grid-cols-2 items-baseline gap-x-3 py-3 lg:py-[1.6svh]">
                    <dt className={`${SAY} tabular-nums`}>{v}</dt>
                    <dd className={`${FT} max-w-[34ch] text-black/70`}>{d}</dd>
                  </div>
                ))}
              </dl>
              <div className={`${FT} grid grid-cols-1 gap-x-3 gap-y-3 pt-8 text-black/70 lg:grid-cols-2 lg:pt-[5svh]`}>
                <p className="max-w-[440px]">{t('Un point tous les 30 m. Le pointillé indique la marche et l’ordre des quatre déposes. Glisser pour faire tourner le cratère.', 'One dot every 30 m. The dotted line shows the walk and the order of the four drops. Drag to turn the crater.')}</p>
                <p className="max-w-[440px]">{t('Valeurs calculées sur le relevé de 1980. La zone fermée, à 2,3 km autour du dôme, et les emplacements sont ceux du scénario.', 'Values computed from the 1980 survey. The closed zone, 2.3 km around the dome, and the spots are the scenario’s.')}</p>
              </div>
            </div>
          </div>
        </Part>

        {/* THE BODY: the foot, the hood, the skin, and what the model does not say */}
        <Part chapter={t('Le corps', 'The body')}>
          <Head
            say={t('Le pied s’adapte au sol.', 'The foot adapts to the ground.')}
            a={
              <>
                <p className="text-[#0a0a0a]">{t('Un quadrupède à griffes, une capuche et une peau en trois couches.', 'A clawed quadruped, a hood and a three-layer skin.')}</p>
                <p>{t('Le robot a quatre pattes parce que le fond d’un cratère mêle roche, cendre et pentes, sans chemin tracé. Sa silhouette animale découle du principe du projet : un corps qui porte ses pièces, puis les dépose.', 'The robot has four legs because a crater floor mixes rock, ash and slopes, with no path. Its animal silhouette follows from the principle of the project: a body that wears its pieces, then sets them down.')}</p>
              </>
            }
            b={
                <p>{t('Les griffes ont été redessinées après un premier essai : trop courtes, elles ne touchaient pas la roche. Elles dépassent maintenant la semelle et se relèvent sur la cendre.', 'The claws were redrawn after a first attempt: too short, they did not touch the rock. They now reach past the sole and lift on ash.')}</p>
            }
          />
          <div className={`mx ${G} gap-y-10 pt-14 lg:pt-[10svh]`}>
            {[
              ['/mue/foot-rock.jpg', t('Sur la roche', 'On rock'), t('Le robot s’appuie sur ses griffes. Leurs pointes en acier dépassent de 2,5 cm sous la semelle, comme des crampons.', 'The robot stands on its claws. Their steel tips reach 2.5 cm below the sole, like crampons.'), t('Le pied de MUÉ sur la roche : les quatre griffes courbes passent sous la semelle et portent le poids', 'MUÉ’s foot on rock: the four curved claws reach below the sole and carry the weight')],
              ['/mue/foot-ash.jpg', t('Sur la cendre', 'On ash'), t('Les griffes se relèvent et le pied s’appuie sur toute la semelle, 22 × 18 cm.', 'The claws lift and the foot rests on the whole sole, 22 × 18 cm.'), t('Le pied de MUÉ sur la cendre : les griffes relevées, la semelle à plat', 'MUÉ’s foot on ash: the claws lifted, the sole flat')],
            ].map(([src, k, x, alt], i) => (
              <figure key={src} className={i ? 'lg:col-span-4 lg:col-start-7' : 'lg:col-span-4'}>
                <div className="eye w-[min(100%,420px)]">
                  <Image src={src} alt={alt} width={1120} height={896} sizes="(max-width: 768px) 90vw, 30vw" quality={90} />
                </div>
                <figcaption className={`${FT} mt-6 max-w-[420px]`}>
                  <b className="font-medium">{k}</b>
                  <span className="mt-1 block text-black/70">{x}</span>
                </figcaption>
              </figure>
            ))}
          </div>

          {/* the body in profile, as plates: black to read the silhouette */}
          <div className={`${G} gap-y-3 pt-24 lg:pt-[16svh]`}>
            <figure className="lg:col-span-12">
          <Image src="/mue/v/profile-position-hd.jpg" alt={t('MUÉ en noir, de profil, accroupi à côté de la bosse rouge Position, debout sur ses quatre échasses', 'MUÉ in black, in profile, crouched beside the red Position hump, which stands on its own four stilts')} width={2400} height={1600} sizes="100vw" quality={90} className="block h-auto w-full" />
            </figure>
            <figure className="lg:col-span-6">
          <Image src="/mue/v/profile-head-hd.jpg" alt={t('La capuche de profil : quatre tubes matelassés noirs sur la tête, deux antennes, la bride du cou', 'The hood in profile: four quilted black tubes over the head, two antennas, the neck flange')} width={2400} height={1600} sizes="(max-width: 768px) 100vw, 50vw" quality={90} className="block h-auto w-full" />
            </figure>
            <figure className="lg:col-span-6">
          <Image src="/mue/v/profile-claws-hd.jpg" alt={t('Une patte avant de profil, levée, ses griffes d’acier courbes sorties au-delà de la semelle', 'A front foot in profile, lifted, with its curved steel claws out past the sole')} width={2400} height={1600} sizes="(max-width: 768px) 100vw, 50vw" quality={90} className="block h-auto w-full" />
            </figure>
          </div>
          <Words>
            <Txt className={T7}>
              <p>{t('Sur ces rendus 3D, le corps est en noir pour faire ressortir sa silhouette. Dans le projet, sa coque tissée est ivoire.', 'In these 3D renders, the body is black to bring out its silhouette. In the project, its woven shell is ivory.')}</p>
            </Txt>
          </Words>

          {/* the honest part of the body: what the 3D model says, and what is still open */}
          <div className="pt-24 lg:pt-[16svh]">
            <Head say={t('Ce que le modèle 3D définit et ce qui reste à étudier.', 'What the 3D model defines and what remains to be studied.')} />
            <Rows
              sep={t(' : ', ': ')}
              head={[t('Sujet', 'Subject'), t('Choix de conception', 'Design choice'), t('À étudier', 'To be studied')]}
              mute="b"
              rows={[
                [t('La peau', 'The skin'), t('Trois couches, comme une tenue de pompier. La couche extérieure est une coque tissée ivoire.', 'Three layers, like a firefighter’s suit. The outer layer is a woven ivory shell.'), t('Les deux couches intérieures et leur résistance à la chaleur et à la cendre.', 'The two inner layers and how they withstand heat and ash.')],
                [t('Le poids', 'The weight'), t('Les pièces sont réparties sur le corps : sous le ventre, à la croupe, sur le dos et sur la tête.', 'The pieces are spread over the body: under the belly, at the rump, on the back and on the head.'), t('Le poids du robot, avec et sans ses pièces, et la distance qu’il peut parcourir. Aucun chiffre n’est donné : ces valeurs demandent un ingénieur en robotique.', 'The robot’s weight, with and without its pieces, and how far it can walk. No figure is given: these values need a robotics engineer.')],
                [t('La reprise', 'Retrieval'), t('Chaque pièce se pose debout, prête à être reprise.', 'Every piece is set down standing, ready to be picked up.'), t('La façon dont le corps se rattache à une pièce. Ce geste n’est pas encore dessiné.', 'How the body attaches to a piece again. This move is not designed yet.')],
              ].map(([k, d, v]) => ({ k, a: d, b: v }))}
            />
          </div>
        </Part>

        {/* THE SYSTEM */}
        <Part chapter={t('Le design system', 'The design system')}>
          <Head
            say={t('Le relief en points est le motif commun à toutes les surfaces.', 'The relief in dots is the motif shared by every surface.')}
            a={
              <>
                <p className="text-[#0a0a0a]">{t('Une famille de caractères, deux fonds, un rouge et le relief en points.', 'One typeface family, two grounds, one red and the relief in dots.')}</p>
                <p>{t('La carte, le hublot, le cratère et l’ouverture du film l’utilisent. Chaque point correspond à une mesure du relevé, tous les 30 m.', 'The map, the porthole, the crater and the opening of the film all use it. Each dot is one measurement of the survey, every 30 m.')}</p>
              </>
            }
            b={
              <p>{t('Le fond sombre est réservé à l’écran de mission. Le fond clair sert à cette page, à la carte et aux planches. Sur fond sombre, le rouge est plus vif pour garder le même poids visuel.', 'The dark ground is reserved for the mission screen. The light ground is used for this page, the map and the plates. On dark, the red is brighter to keep the same visual weight.')}</p>
            }
          />
          <div className="pt-14 lg:pt-[10svh]">
            <System
              t={t}
              panel={<Image src="/mue/v/call-options.jpg" alt={t('Une carte de l’écran de mission : la décision, le profil de visée jusqu’au dôme, les deux options et leurs boutons', 'A card from the mission screen: the call, the sightline profile to the dome, the two options and their buttons')} width={905} height={800} sizes="(max-width: 1024px) 90vw, 36vw" quality={92} className="block h-auto w-full rounded-[14px]" />}
            />
          </div>
          <Words>
            <Txt className={T7}>
              <p>{t('Les deux nuanciers sont mesurés : chaque pixel est rattaché à la teinte la plus proche. Les bandes les plus fines sont élargies pour rester lisibles.', 'Both palettes are measured: every pixel is assigned to the nearest tone. The thinnest bands are widened to stay readable.')}</p>
            </Txt>
          </Words>
        </Part>

        {/* THE NAME: the moult, and the plates drawn like radiographs */}
        <Part chapter={t('Le nom', 'The name')}>
          <Head
            say={t('MUÉ vient de la mue, le moment où un animal quitte son enveloppe.', 'MUÉ comes from the French word for moult, the moment an animal leaves its skin.')}
            a={
              <p>
            {t(
              'La cigale adulte laisse la sienne accrochée à la tige, intacte, là où elle en est sortie. MUÉ fait de même avec ses instruments, qui continuent de fonctionner après son départ.',
              'The adult cicada leaves its own clinging to the stem, intact, where it stepped out. MUÉ does the same with its instruments, which keep working after it has left.'
            )}
              </p>
            }
          />
          <figure className="-mx-2 pt-14 md:-mx-3 lg:pt-[10svh]">
        <Image src="/mue/v/plate-exuvia-hd.jpg" alt={t('Planche : une exuvie de cigale accrochée à une tige, couleur ambre, et l’adulte qui s’envole en six poses, dessinés comme une radiographie', 'Plate: a cicada’s shell holding on to a stem in amber, and the adult flying off in six exposures, drawn as a radiograph')} width={3000} height={2000} sizes="100vw" quality={90} className="block h-auto w-full" />
          </figure>
          <div className="grid grid-cols-1 gap-3 pt-3 md:grid-cols-2">
            <figure>
          <Image src="/mue/v/plate-moult-hd.jpg" alt={t('Planche : neuf moments d’une même marche vers le dôme, en chronophotographie, le corps laissant une pièce à chaque arrêt, avec le profil de la marche en dessous', 'Plate: nine moments of one walk to the dome as a chronophotograph, the body leaving a piece at each stop, with the walk’s profile below')} width={3000} height={2000} sizes="(max-width: 768px) 100vw, 50vw" quality={90} className="block h-auto w-full" />
            </figure>
            <figure>
          <Image src="/mue/v/plate-parts-hd.jpg" alt={t('Planche : le corps et ses quatre instruments côte à côte en radiographie, la pièce Position en rouge', 'Plate: the body and its four instruments side by side as X-rays, the Position piece in red')} width={3000} height={2000} sizes="(max-width: 768px) 100vw, 50vw" quality={90} className="block h-auto w-full" />
            </figure>
          </div>
          <Words>
            <Txt className={T7}>
              <p>
                {t(
                  'Trois planches en rendu 3D, dessinées comme des radiographies : l’exuvie, la mue en neuf moments d’une même marche, le corps et ses quatre instruments.',
                  'Three plates rendered in 3D, drawn like radiographs: the exuvia, the moult as nine moments of one walk, the body and its four instruments.'
                )}
              </p>
            </Txt>
          </Words>
        </Part>

        {/* STEPPING BACK: nothing here has met an observatory. What would be checked first, and what would prove it wrong */}
        <Part chapter={t('Tests à mener', 'Tests to run')}>
          <Head say={t('Le projet n’a pas été testé. Trois hypothèses sont à vérifier en priorité avec un observatoire.', 'The project has not been tested. Three assumptions need to be checked first with an observatory.')} a={<p className="text-[#0a0a0a]">{t('Elles portent sur la dépose, la décision à distance et la marche.', 'They concern the drop, the remote decision and the walk.')}</p>} />
          <Rows
            sep={t(' : ', ': ')}
            head={[t('Hypothèse', 'Assumption'), t('Ce que j’observerais', 'What I would watch'), t('Ce qui remettrait la conception en cause', 'What would call the design into question')]}
            rows={[
              {
                h: t('Une station déposée par le robot mesure aussi bien qu’une station installée par une équipe.', 'A station set down by the robot measures as well as one installed by a crew.'),
                o: t('La même station, déposée par MUÉ puis installée à la main sur le même sol : son aplomb, son contact avec le sol et la qualité de ses mesures.', 'The same station, set down by MUÉ then installed by hand on the same ground: whether it stands level, how it sits on the ground and the quality of its measurements.'),
                w: t('Un mauvais couplage avec le sol. Il faudrait alors un geste de dépose plus long ou une pièce capable de s’ancrer seule.', 'Poor coupling with the ground. The drop would then need a longer move, or a piece able to anchor itself.'),
              },
              {
                h: t('L’ingénieur peut décider à l’écran, sans image réelle du terrain.', 'The engineer can decide on screen, without a real image of the ground.'),
                o: t('Si la pente, la distance et le hublot lui suffisent pour décider, ou s’il demande d’abord une image réelle.', 'Whether the slope, the distance and the porthole are enough to decide, or whether they ask for a real image first.'),
                w: t('Des ingénieurs qui refusent de décider sans photo. MUÉ devrait alors montrer le sol avec sa propre caméra, en complément du relevé.', 'Engineers who will not decide without a photo. MUÉ would then have to show the ground through its own camera, alongside the survey.'),
              },
              {
                h: t('Un quadrupède passe de la roche à la cendre sans s’arrêter.', 'A quadruped goes from rock to ash without stopping.'),
                o: t('Sur un terrain d’essai à l’échelle, fait de blocs et de cendre : le nombre de changements de mode du pied et le nombre de glissades.', 'On a scaled test ground of blocks and ash: how often the foot switches mode and how often the body slips.'),
                w: t('Un pied qui hésite à chaque changement de sol. Il faudrait alors une semelle unique, au prix d’une moins bonne accroche sur la roche.', 'A foot that hesitates at every change of ground. It would then need a single sole, at the cost of less grip on rock.'),
              },
            ].map((x) => ({ k: x.h, a: x.o, b: x.w }))}
          />
          <div className={`${G} gap-y-3 pt-10 lg:pt-[6svh]`}>
            <p className={`${READ} lg:col-span-6`}>{t('Première étape envisagée', 'Planned first step')}</p>
            <p className={`${FT} max-w-[64ch] text-black/70 lg:col-span-5 lg:col-start-7`}>
                {t(
                  'Présenter les quatre écrans à des personnes dont le métier est d’installer des stations sur un volcan, et rejouer avec elles la décision sur l’emplacement de la caméra. En parallèle, construire une maquette à l’échelle 1:5 pour tester le geste de dépose.',
                  'Show the four screens to people whose job is to install stations on a volcano, and replay the camera-spot decision with them. In parallel, build a 1:5 model to test the drop move.'
                )}
            </p>
          </div>
        </Part>
      </div>

      {study ? (
        <Colophon t={t} />
      ) : (
        <section className="relative z-10 bg-white px-2 pt-20 md:px-3 lg:pt-[14svh]" data-chapter={t('La suite', 'Next')}>
          <p className={`${FT} pb-6 text-black/60 lg:hidden`}>{t('La suite', 'Next')}</p>
          <div className={`${G} items-end gap-y-8`}>
            <figure className="lg:col-span-6">
              <Image src="/mue/s/crepuscule.jpg" alt={t('Dernière image du film : le cratère au crépuscule, quatre points rouges allumés sur son plancher, les quatre stations', 'Last image of the film: the crater at dusk, four red points lit on its floor, the four stations')} width={1920} height={1080} sizes="(min-width: 1024px) 50vw, 100vw" quality={90} className="block h-auto w-full" />
            </figure>
            <p className={`${SAY} max-w-[22ch] lg:col-span-5 lg:col-start-7`}>{t('Première étape : montrer les quatre écrans à des personnes qui installent des stations sur un volcan.', 'First step: show the four screens to people who install stations on a volcano.')}</p>
          </div>
          <Words>
            <Txt className={T7}>
              <p className="text-[#0a0a0a]">{t('Le projet n’a pas été testé ni présenté à un observatoire.', 'The project has not been tested or shown to an observatory.')}</p>
              <p>{t('MUÉ, la mission, les emplacements et les heures relèvent d’un scénario. Les pentes, les distances et la visibilité sont calculées sur le relevé USGS du 6 septembre 1980. Les rendus et le film sont des images de synthèse.', 'MUÉ, the mission, the spots and the times are a scenario. Slopes, distances and visibility are computed on the USGS survey of 6 September 1980. The renders and the film are computer-generated images.')}</p>
            </Txt>
            <Txt className={T10}>
              <p>
                <button type="button" onClick={() => set(true)} className="px-quiet text-left text-[#0a0a0a] underline decoration-black/25 underline-offset-[3px] hover:decoration-black">
                  {t('Lire l’étude complète, avec le terrain, le corps et les sources', 'Read the full study, with the ground, the body and the sources')}
                </button>
              </p>
            </Txt>
          </Words>
        </section>
      )}

      <div className="h-24 md:h-[16vh]" />
      <NextProject path={pathname} whole />
    </main>
  );
}
