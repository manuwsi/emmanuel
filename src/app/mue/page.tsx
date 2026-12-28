'use client';

import { ReactNode } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { FT } from '@/components/project/ProjectPage';
import { useT } from '@/components/i18n';
import { ReadingLine, ReadingProvider, ReadingSwitch, Why } from '@/components/proxy/Reading';
import Header from '@/components/Header';
import NextProject from '@/components/dot/NextProject';
import DotText from '@/components/dot/DotText';
import '@/components/proxy/proto.css';
import { Crater, Film, MapFrame, Moult, Porthole } from './Live';
import { Decisions, Phases, System } from './Figures';
import { Colophon, Hublot, Line, Organs, Rouge } from './Sequence';

type T = <V,>(fr: V, en: V) => V;

/** The folio's display voice, the same sizes as the other leading cases. */
const H = 'text-[22px] font-medium leading-[1.14] tracking-[-0.03em] md:text-[clamp(26px,1.7vw,42px)] md:leading-[1.1]';
const HX = 'text-[26px] font-medium leading-[1.12] tracking-[-0.03em] md:text-[clamp(38px,2.6vw,64px)] md:leading-[1.06] md:tracking-[-0.035em]';
const HM = 'text-[21px] font-medium leading-[1.2] tracking-[-0.025em] md:text-[clamp(22px,1.3vw,32px)] md:leading-[1.16]';
const LINE = 'border-[#dcdfe2]';
const RED = '#C22B1F';
const LINK = 'px-quiet text-[#0a0a0a] underline decoration-black/25 underline-offset-[3px] hover:decoration-black';

/** A chapter's note: its label decodes in dots, one sentence stays, the rest folds into the study. */
function Note({ label, lede, more, children, red, className = '' }: { label: string; lede?: string; more?: string; children?: ReactNode; red?: boolean; className?: string }) {
  return (
    <div className={`${FT} ${className}`} data-chapter={label}>
      <h3 className="flex items-center gap-2 text-black/60">
        {red && <i aria-hidden className="block h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: RED }} />}
        <DotText text={label} play="view" />
      </h3>
      {lede && <p className="mt-3 max-w-[38ch] font-medium">{lede}</p>}
      {children && (
        <Why label={more} className="mt-3 max-w-[440px] text-black/70">
          {children}
        </Why>
      )}
    </div>
  );
}

function Cap({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`${FT} mt-2 max-w-[440px] text-black/60 ${className}`}>{children}</p>;
}

/** Figures read on the 3D model, set the way the chapters over the stage need them. */
function Nums({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 border-t border-black/10">
      {rows.map(([v, d]) => (
        <div key={v} className="contents">
          <dt className="border-b border-black/10 py-[9px] text-[20px] font-medium leading-[1.1] tracking-[-0.02em] tabular-nums">{v}</dt>
          <dd className={`${FT} self-center border-b border-black/10 py-[9px] text-black/60`}>{d}</dd>
        </div>
      ))}
    </dl>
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
  const facts = [
    [t('Année', 'Year'), '2026'],
    [t('Contexte', 'Context'), t('Projet personnel, concept spéculatif', 'Personal project, speculative concept')],
    [t('Rôle', 'Role'), t('Recherche, design industriel, UX/UI, 3D, motion', 'Research, industrial design, UX/UI, 3D, motion')],
    [t('Outils', 'Tools'), 'Blender, WebGL, Claude'],
  ];

  // the chapters that pass over the body while it sheds its pieces: the opening, the principle, the four drops, the way back
  const chapters: ReactNode[] = [
    <div key="open" className="grid grid-cols-1 gap-x-3 md:grid-cols-12">
      <div className="md:col-span-4 md:pr-6 xl:col-span-3">
        <Mark />
        <h1 className="mt-6 text-[64px] font-medium leading-[0.86] tracking-[-0.05em] md:mt-7 md:text-[clamp(80px,8.2vw,132px)]">MUÉ</h1>
        <p className={`${FT} mt-4 text-black/60 md:mt-5`}>{t('Robot de terrain et logiciel de mission, pour un volcan actif', 'A field robot and its mission software, for an active volcano')}</p>
        <p className="mt-5 max-w-[16em] text-[20px] font-medium leading-[1.14] tracking-[-0.03em] md:mt-7 md:text-[clamp(26px,1.7vw,42px)] md:leading-[1.1]">
          {t('Entrer dans une zone volcanique fermée, y laisser quatre instruments qui sont des parties de son corps, et ressortir plus léger.', 'Walk into a closed volcanic zone, leave four instruments that are parts of its own body, and walk back out lighter.')}
        </p>
        <dl className={`${FT} mt-6 grid max-w-[340px] grid-cols-2 gap-x-3 gap-y-3 md:mt-9 md:gap-y-4`}>
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt className="text-black/60">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>,
    <div key="product">
      <Note label={t('Le produit', 'The product')} />
      <p className={`${H} mt-5`}>{t('Il ne transporte rien.', 'It carries nothing.')}</p>
      <p className={`${FT} mt-4 text-black/70`}>
        {t(
          'Pas de soute, pas de bras. Chaque instrument est une pièce du corps, dessinée pour être portée puis pour tenir seule. En laisser une est un geste de tout l’animal : il s’accroupit, lâche, s’écarte.',
          'No cargo bay, no arm. Each instrument is a piece of the body, designed to be worn and then to stand alone. Leaving one is a move the whole animal makes: it crouches, lets go, steps away.'
        )}
      </p>
      <p className={`${FT} mt-4 text-black/50`}>{t('La loupe lit les hauteurs sur le modèle 3D, en direct.', 'The lens reads heights on the 3D model, live.')}</p>
    </div>,
    <div key="seismo">
      <Note label={t('Dépose 1 sur 4 · Seismo', 'Drop 1 of 4 · Seismo')} />
      <p className={`${H} mt-5`}>{t('Le tambour du ventre', 'The belly drum')}</p>
      <p className={`${FT} mt-4 text-black/70`}>
        {t(
          'Suspendu sous la taille. Pour le poser, MUÉ s’accroupit jusqu’à ce que le tambour touche le sol, le lâche et l’enjambe. Dès lors, le tambour écoute le sol trembler.',
          'It hangs under the waist. To set it down, MUÉ crouches until the drum touches the ground, lets go and steps over it. From then on, the drum listens to the ground shake.'
        )}
      </p>
      <Nums
        rows={[
          ['34 cm', t('sous le tambour quand MUÉ marche', 'under the drum when MUÉ walks')],
          ['14 cm', t('quand il s’accroupit pour le poser', 'when it crouches to set it down')],
          ['65 cm', t('sous le ventre, une fois le tambour parti', 'under the belly once the drum is gone')],
        ]}
      />
      <Hublot k="seismo" alt={t('Sur la carte : la station Seismo, à l’écoute', 'On the map: the Seismo station, listening')} />
    </div>,
    <div key="gas">
      <Note label={t('Dépose 2 sur 4 · Gas', 'Drop 2 of 4 · Gas')} />
      <p className={`${H} mt-5`}>{t('Le manchon de la croupe', 'The rump sleeve')}</p>
      <p className={`${FT} mt-4 text-black/70`}>
        {t(
          'Il tient à la base de la queue, avec son tuyau. Il glisse vers l’arrière, se dresse sur ses propres pieds et reste près de l’évent pour respirer les fumées.',
          'It rides at the base of the tail with its hose. It slides off backwards, stands on its own legs and stays near the vent to breathe the fumes.'
        )}
      </p>
      <Hublot k="gas" alt={t('Sur la carte : la station Gas, près de l’évent', 'On the map: the Gas station, beside the vent')} />
    </div>,
    <div key="position">
      <Note red label={t('Dépose 3 sur 4 · Position', 'Drop 3 of 4 · Position')} />
      <p className={`${H} mt-5`}>{t('La bosse rouge', 'The red hump')}</p>
      <p className={`${FT} mt-4 text-black/70`}>
        {t(
          'La seule pièce rouge, sur le dos. Elle déplie quatre échasses, se lève, et MUÉ sort à quatre pattes de dessous. Elle suit le sol qui gonfle ou s’affaisse.',
          'The only red piece, on the back. It unfolds four stilts, stands up, and MUÉ crawls out from under it. It tracks the ground as it swells or sinks.'
        )}
      </p>
      <Nums
        rows={[
          ['1,22 m'.replace(',', t(',', '.')), t('jusqu’au bout de son antenne, sur le dos', 'to the tip of its antenna, on the back')],
          ['83 cm', t('le dos nu, une fois partie', 'the bare back once it has left')],
        ]}
      />
      <Hublot k="position" alt={t('Sur la carte : la station Position, MUÉ à côté', 'On the map: the Position station, MUÉ beside it')} />
    </div>,
    <div key="camera">
      <Note label={t('Dépose 4 sur 4 · Camera', 'Drop 4 of 4 · Camera')} />
      <p className={`${H} mt-5`}>{t('La capuche', 'The hood')}</p>
      <p className={`${FT} mt-4 text-black/70`}>
        {t('Portée sur la tête jusqu’au bout. Elle part en dernier et reste sur la paroi du cratère pour surveiller le dôme.', 'Worn over the head until the end. It comes off last and stays on the crater wall to watch the dome.')}
      </p>
      <Hublot k="camera" alt={t('Sur la carte : l’emplacement de Camera', 'On the map: the Camera spot')} />
    </div>,
    <div key="back">
      <Note label={t('Le retour', 'The way back')} />
      <p className={`${H} mt-5`}>{t('Ce qui reste rentre à pied.', 'What is left walks home.')}</p>
      <p className={`${FT} mt-4 text-black/70`}>
        {t('Un châssis, quatre pattes et une queue. Plus tard, il revient et se rhabille, pièce par pièce.', 'A frame, four legs and a tail. Later it walks back in and puts itself together again, piece by piece.')}
      </p>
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
      <Moult chapters={chapters} />

      {/* THE WHOLE SCREEN, ONCE — the mission as the engineer prepares it, right after the body has shed its pieces */}
      <div className="relative z-10 bg-white px-2 md:px-3">
        {/* 05 — THE MISSION: told as one walk, screen by screen: prepared, decided, watched, retrieved */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-6 pt-24 md:grid-cols-12 md:pt-[22vh]">
          <Note label={t('La mission', 'The mission')} className="md:col-span-3 md:pt-[9px]" />
          <div className="md:col-span-7 md:col-start-5">
            <p className={`${H} max-w-[24ch]`}>{t('Une marche, quatre déposes, deux décisions. Écran par écran, de l’observatoire au retour.', 'One walk, four drops, two calls. Screen by screen, from the observatory to the way back.')}</p>
          </div>
        </section>

        {/* PREPARE */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-6 pt-24 md:grid-cols-12 md:pt-[18vh]">
          <div className={`${FT} md:col-span-3 md:pt-[9px]`} data-chapter={t('Préparer', 'Prepare')}>
            <p className="text-black/60">
              <span className="tabular-nums text-[#0a0a0a]">13:24</span> · {t('Préparer', 'Prepare')}
            </p>
          </div>
          <div className="md:col-span-7 md:col-start-5">
            <p className={`${HM} max-w-[24ch]`}>{t('La marche est prête.', 'The walk is ready.')}</p>
            <p className={`${FT} mt-4 max-w-[460px] text-black/70`}>
              {t(
                'Quatre déposes sur une marche de 3 610 m, depuis le bord de la zone fermée. Depuis son emplacement prévu, la capuche verra les trois autres stations et 9 des 17 points testés au sommet du dôme. Le bouton rouge envoie MUÉ.',
                'Four drops on one walk of 3,610 m, from the edge of the closed zone. From its planned spot, the hood will see the three other stations and 9 of the 17 points tested on top of the dome. The red button sends MUÉ.'
              )}
            </p>
          </div>
          <figure className="md:col-span-12 md:mt-[5vh]">
            <Image src="/mue/v/screen-prepare-hd.jpg" alt={t('L’écran Préparer : le cratère en points avec la zone fermée en rouge, la marche prévue et ses quatre stations, la carte du corps et le bouton Send MUÉ', 'The Prepare screen: the crater in dots with the closed zone in red, the planned walk and its four stations, the body card and the Send MUÉ button')} width={3840} height={2160} sizes="100vw" quality={90} className="block h-auto w-full" />
            <Cap>{t('Écran Préparer, à l’observatoire.', 'Prepare screen, at the observatory.')}</Cap>
          </figure>
          <figure className="md:col-span-7 md:mt-[8vh]">
            <Image src="/mue/v/observatory-hd.jpg" alt={t('L’écran de mission sur un bureau dans une pièce sombre, avec le cratère au crépuscule et les lumières rouges des stations derrière la vitre', 'The mission screen on a desk in a dark room, with the crater at dusk and the red lights of the stations through the window behind it')} width={3000} height={2000} sizes="(max-width: 768px) 100vw, 58vw" quality={88} className="block h-auto w-full" />
            <Cap>{t('Image de concept · à l’observatoire, le cratère derrière la vitre.', 'Concept image · at the observatory, the crater through the window.')}</Cap>
          </figure>
          <figure className="md:col-span-5 md:mt-[8vh] md:self-end">
            <Image src="/mue/v/case-hd.jpg" alt={t('Une valise de terrain ivoire ouverte, vue de dessus : la tablette dans sa mousse, un stylet et un relais radio rouge', 'An ivory field case opened flat, seen from above: the tablet in its foam, a stylus and a red radio relay')} width={3000} height={2000} sizes="(max-width: 768px) 100vw, 42vw" quality={88} className="block h-auto w-full" />
            <Cap>{t('Image de concept · sur le terrain, la tablette voyage avec un stylet et un relais radio.', 'Concept image · in the field, the tablet travels with a stylus and a radio relay.')}</Cap>
          </figure>
        </section>
      </div>

      {/* the pieces set down and their sheets, the body in line, the red */}
      <Organs t={t} />
      <Line t={t} />
      <Rouge t={t} />

      {/* THE MAP — live, across the page, where the ground comes in */}
      <div className="relative mt-8 bg-white md:mt-[5vh]">
        <MapFrame />
        <Cap className="px-2 md:px-3">{t('Carte 3D en direct · le relief de 1980 à l’échelle verticale réelle. La molette fait défiler la page ; pour zoomer, ⌘ ou Ctrl + molette, ou les boutons de la carte. L’interface de la mission est en anglais, comme tous ses écrans.', 'Live 3D map · the 1980 relief at true vertical scale. The wheel scrolls the page; to zoom, ⌘ or Ctrl + scroll, or the map’s own buttons. The mission interface is in English, like all its screens.')}</Cap>
      </div>

      <div className="relative z-10 bg-white px-2 md:px-3">
        {/* THE CALL — the one decision of the walk, its two options, and the porthole to check it */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-6 pt-24 md:grid-cols-12 md:pt-[22vh]">
          <div className={`${FT} md:col-span-3 md:pt-[9px]`} data-chapter={t('La décision', 'The call')}>
            <p className="text-black/60">
              <span className="tabular-nums text-[#0a0a0a]">14:31</span> · {t('Déposer', 'Drop')}
            </p>
          </div>
          <div className="md:col-span-7 md:col-start-5">
            <p className={`${HX} max-w-[18ch]`}>{t('L’emplacement de la caméra est trop raide.', 'The camera spot is too steep.')}</p>
            <p className={`${FT} mt-5 max-w-[460px] text-black/70`}>
              {t(
                'Avant la dernière dépose, MUÉ s’arrête : l’emplacement prévu pour la caméra est sur une pente de 36°. Il propose un sol plus doux, à 150 m au sud-ouest, à 13°. De là, la capuche ne verrait plus que 2 des 17 points du sommet du dôme, et plus du tout Position. Les deux options sont posées côte à côte, avec ce que chacune voit ; l’ingénieur garde l’emplacement prévu.',
                'Before the last drop, MUÉ stops: the planned camera spot sits on a 36° slope. It proposes gentler ground, 150 m south-west, at 13°. From there, the hood would only see 2 of the 17 points on top of the dome, and no longer Position. The two options sit side by side, with what each one sees; the engineer keeps the planned spot.'
              )}
            </p>
          </div>
          <figure className="md:col-span-12 md:mt-[5vh]">
            <Image src="/mue/v/screen-call.jpg" alt={t('L’écran de mission au moment de la décision : la marche sur le relief, l’alerte de pente sur l’emplacement de la caméra, et à droite les deux options avec ce que chacune voit', 'The mission screen at the moment of the call: the walk on the relief, the slope alert on the camera spot, and on the right the two options with what each one sees')} width={3840} height={2160} sizes="100vw" quality={90} className="block h-auto w-full" />
            <Cap>{t('Écran de mission · 14 h 31, la décision.', 'Mission screen · 14:31, the call.')}</Cap>
          </figure>
          <div className="grid grid-cols-1 gap-x-3 gap-y-6 md:col-span-12 md:mt-[10vh] md:grid-cols-12">
            <figure className="md:col-span-4">
              <Image src="/mue/v/call-panel.jpg" alt={t('Détail : ce que la capuche verrait depuis l’emplacement proposé, le profil de la ligne de visée jusqu’au dôme, puis les deux options et leurs boutons', 'Detail: what the hood would see from the proposed spot, the profile of the sightline to the dome, then the two options and their buttons')} width={905} height={2040} sizes="(max-width: 768px) 100vw, 33vw" quality={92} className="block h-auto w-full rounded-[14px]" />
              <Cap>{t('Détail · « Your call ». La ligne de visée est tracée sur le relief, du sommet de la capuche au dôme.', 'Detail · “Your call”. The sightline is drawn on the relief, from the top of the hood to the dome.')}</Cap>
            </figure>
            <div className={`${FT} md:col-span-5 md:col-start-6 md:self-center`}>
              <p className={`${HM} max-w-[22ch]`}>{t('Le robot apporte les conséquences. L’humain tranche.', 'The robot brings the consequences. The human makes the call.')}</p>
              <p className="mt-4 max-w-[46ch] text-black/70">
                {t(
                  'Chaque option porte sa pente, sa distance au dôme et ce qui reste en vue depuis elle. Pour le dôme, la vue est testée sur 17 points de son sommet, parce qu’il a une épaisseur : un seul point dirait « vu » ou « caché » trop vite.',
                  'Each option carries its slope, its distance to the dome and what stays in sight from it. For the dome, sight is tested on 17 points of its top, because it has a thickness: a single point would say “seen” or “hidden” too quickly.'
                )}
              </p>
              <Why label={t('Pourquoi garder la pente', 'Why keep the slope')} className="mt-3 max-w-[46ch] text-black/70">
                <p>
                  {t(
                    'À 13°, la capuche tient sans risque mais ne voit presque plus le dôme. À 36°, elle risque de glisser, et elle garde en vue les trois stations et 9 des 17 points du sommet. Le scénario fait garder la vue, et le journal le note : MUÉ repart, griffes sorties sur la pente. L’écran rend ce risque visible au moment de décider ; ce que la capuche supporte comme pente reste à vérifier.',
                    'At 13° the hood stands safely but barely sees the dome. At 36° it may slip, and it keeps the three stations and 9 of the 17 points of the top in sight. The scenario keeps the view, and the log says so: MUÉ walks on, claws out on the slope. The screen makes the risk visible at the moment of deciding; how steep a slope the hood can stand on is still to be checked.'
                  )}
                </p>
              </Why>
            </div>
          </div>
          <div className="md:col-span-12 md:mt-[12vh]">
            <Porthole
              aside={
                <div className={FT}>
                  <p className={`${HM} max-w-[22ch]`}>{t('Vérifiez vous-même, depuis les deux emplacements.', 'Check it yourself, from both spots.')}</p>
                  <p className="mt-4 max-w-[46ch] text-black/70">
                    {t('Le hublot montre le terrain devant la capuche, calculé sur le relevé de 1980 : personne n’a pris cette image. Glissez pour regarder autour, changez d’emplacement à droite.', 'The porthole shows the ground in front of the hood, computed from the 1980 survey: nobody took this picture. Drag to look around, switch spots on the right.')}
                  </p>
                </div>
              }
            />
          </div>
        </section>

        {/* WATCH */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-6 pt-24 md:grid-cols-12 md:pt-[22vh]">
          <div className={`${FT} md:col-span-3 md:pt-[9px]`} data-chapter={t('Veiller', 'Watch')}>
            <p className="text-black/60">
              <span className="tabular-nums text-[#0a0a0a]">14:48</span> · {t('Veiller', 'Watch')}
            </p>
          </div>
          <div className="md:col-span-7 md:col-start-5">
            <p className={`${HM} max-w-[24ch]`}>{t('Le corps est reparti. Les stations restent.', 'The body has left. The stations stay.')}</p>
            <p className={`${FT} mt-4 max-w-[460px] text-black/70`}>
              {t(
                'Une fois la dernière pièce posée, l’écran passe à ce que voient les stations. Depuis la paroi du cratère, la caméra a les trois autres stations en vue, et 9 des 17 points du sommet du dôme.',
                'Once the last piece is down, the screen turns to what the stations see. From the crater wall, the camera has the three other stations in sight, and 9 of the 17 points on top of the dome.'
              )}
            </p>
          </div>
          <figure className="md:col-span-12 md:mt-[5vh]">
            <Image src="/mue/v/screen-watch-v2.jpg" alt={t('L’écran Veiller : les quatre stations autour du dôme, l’anneau de la caméra en rouge avec ses lignes de visée vers les trois autres stations et vers le dôme', 'The Watch screen: the four stations around the dome, the camera ring in red with its sightlines to the three other stations and to the dome')} width={3840} height={2160} sizes="100vw" quality={90} className="block h-auto w-full" />
            <Cap>{t('Écran Veiller.', 'Watch screen.')}</Cap>
          </figure>
        </section>

        {/* RETRIEVE — the way out, planned on the same survey: both orders walk the same distance, so the screen weighs them by what the body wears on the steepest spot */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-6 pt-24 md:grid-cols-12 md:pt-[22vh]">
          <div className={`${FT} md:col-span-3 md:pt-[9px]`} data-chapter={t('Récupérer', 'Retrieve')}>
            <p className="text-black/60">
              <span className="tabular-nums text-[#0a0a0a]">08:40</span> · {t('Récupérer', 'Retrieve')}
            </p>
          </div>
          <div className="md:col-span-7 md:col-start-5">
            <p className={`${HM} max-w-[24ch]`}>{t('La caméra d’abord, tant que le corps est léger.', 'The camera first, while the body is light.')}</p>
            <p className={`${FT} mt-4 max-w-[460px] text-black/70`}>
              {t(
                'Pour reprendre ses pièces, MUÉ refait une boucle de 5 848 m calculée sur le relevé, de même longueur dans un sens comme dans l’autre. Il propose de commencer par la caméra, laissée sur la pente de 36°, puis de reprendre Position, Gas et Seismo sur le chemin du retour.',
                'To take its pieces back, MUÉ walks a loop of 5,848 m computed on the survey, the same length either way round. It proposes to start with the camera, left on the 36° slope, then to pick up Position, Gas and Seismo on the way out.'
              )}
            </p>
          </div>
          <figure className="md:col-span-12 md:mt-[5vh]">
            <Image src="/mue/v/screen-retrieve.jpg" alt={t('L’écran Récupérer : le cratère en relief, la boucle de reprise en pointillé depuis le bord de la zone, les quatre stations dans l’ordre de reprise avec la caméra en premier, et à droite les deux ordres possibles avec ce que le corps porte à 36°', 'The Retrieve screen: the crater in relief, the pick-up loop dotted from the edge of the zone, the four stations in pick-up order with the camera first, and on the right the two possible orders with what the body wears at 36°')} width={3840} height={2160} sizes="100vw" quality={90} className="block h-auto w-full" />
            <Cap>{t('Écran Récupérer · 8 h 40, l’ordre de reprise.', 'Retrieve screen · 08:40, the pick-up order.')}</Cap>
          </figure>
          <div className="grid grid-cols-1 gap-x-3 gap-y-6 md:col-span-12 md:mt-[10vh] md:grid-cols-12">
            <figure className="md:col-span-4">
              <Image src="/mue/v/retrieve-plan-hd.jpg" alt={t('Détail : les deux ordres de reprise, la caméra d’abord avec 0 pièce sur 4 portée à 36°, ou l’ordre de l’aller avec 3 sur 4, puis les boutons Check the route et Send MUÉ', 'Detail: the two pick-up orders, camera first with 0 of 4 pieces worn at 36°, or the order of the way in with 3 of 4, then the Check the route and Send MUÉ buttons')} width={1356} height={684} sizes="(max-width: 768px) 100vw, 33vw" quality={92} className="block h-auto w-full rounded-[17px] md:rounded-[21px]" />
              <Cap>{t('Détail · « Plan the retrieve ». Même distance, deux charges sur la pente.', 'Detail · “Plan the retrieve”. Same distance, two loads on the slope.')}</Cap>
            </figure>
            <div className={`${FT} md:col-span-5 md:col-start-6 md:self-center`}>
              <p className={`${HM} max-w-[22ch]`}>{t('La décision de 14 h 31 revient au retour.', 'The 14:31 call comes back on the way out.')}</p>
              <p className="mt-4 max-w-[46ch] text-black/70">
                {t(
                  'La capuche est restée sur la pente pour garder la vue : c’est là que le corps doit remonter la chercher. Les deux ordres font la même distance, alors l’écran les départage par ce que MUÉ portera à 36° : rien s’il commence par la caméra, trois pièces s’il suit l’ordre de l’aller. L’ingénieur choisit, puis envoie MUÉ.',
                  'The hood stayed on the slope to keep the view: that is where the body has to climb back for it. Both orders cover the same distance, so the screen tells them apart by what MUÉ will wear at 36°: nothing if it starts with the camera, three pieces if it follows the order of the way in. The engineer chooses, then sends MUÉ.'
                )}
              </p>
              <Why label={t('Pourquoi la caméra d’abord', 'Why the camera first')} className="mt-3 max-w-[46ch] text-black/70">
                <p>
                  {t(
                    'Sur la pente la plus raide de la boucle, le corps arrive nu, au plus léger de toute la marche. Ce que ce poids en moins change pour l’accroche des griffes reste à mesurer, comme le geste qui réarrime une pièce au corps.',
                    'On the steepest slope of the loop, the body arrives bare, at its lightest of the whole walk. What the lighter load changes for the claws’ grip is still to be measured, like the move that docks a piece back onto the body.'
                  )}
                </p>
              </Why>
            </div>
          </div>
        </section>
      </div>

      {/* THE FILM — the whole mission in 52 seconds, right after the opening, at the width that keeps the 1080p sharp */}
      <div className="relative z-10 bg-white pt-16 md:pt-[12vh]">
        <figure className="mx-auto w-full px-2 md:w-[83.333%] md:max-w-[1280px] md:px-0">
          <Film label={t('Film de la mission : le cratère à l’aube, le relevé en points, MUÉ qui s’éveille, la marche, les quatre déposes, la décision et les quatre stations au crépuscule. Sans son.', 'Film of the mission: the crater at dawn, the survey in dots, MUÉ waking, the walk, the four drops, the call and the four stations at dusk. No sound.')} />
          <Cap>
            {t(
              'Film · la mission en 52 s, sans texte ni son. Le cratère est rendu d’après le relevé de 1980, avec des ravines simulées et le grain d’un film 16 mm : ce sont des images de synthèse. Les heures à l’écran appartiennent au scénario.',
              'Film · the mission in 52 s, no text, no sound. The crater is rendered from the 1980 survey, with simulated gullies and the grain of 16 mm film: these are computer-generated images. Times on screen belong to the scenario.'
            )}
          </Cap>
        </figure>
      </div>

      <Colophon t={t} />

      {/* THE STUDY — what the gallery leaves out: the essentials, the problem, the model, the ground, the body, the system, the name, the step back */}
      <div className="px-study">
      <div className="relative z-10 bg-white px-2 md:px-3">
        {/* THE ESSENTIALS — the thirty-second read */}
        <section className={`grid grid-cols-1 gap-x-3 gap-y-8 pt-24 md:grid-cols-12 md:pt-[20vh] ${FT}`}>
          <div className="text-black/70 md:col-span-5 md:pr-6">
            <p className="max-w-[600px]">
              {t(
                'Le case suit une mission dans le cratère du mont St. Helens, sur le relief relevé le 6 septembre 1980. Un robot dessiné en 3D, quatre écrans de mission, une carte navigable et un film de 52 secondes. Les cotes du robot sont lues sur le modèle 3D, les pentes et les distances calculées sur le relevé ; la mission, elle, est un scénario. ',
                'The case follows one mission in the crater of Mount St. Helens, on the relief surveyed on 6 September 1980. A robot designed in 3D, four mission screens, a navigable map and a 52-second film. The robot’s dimensions are read on the 3D model, slopes and distances computed from the survey; the mission itself is a scenario. '
              )}
              <a href="/mue/carte/index.html" target="_blank" rel="noreferrer" className={LINK}>
                {t('Ouvrir la carte', 'Open the map')}
              </a>
            </p>
            <Why label={t('Le point de départ, et la nature des images', 'The starting point, and what the pictures are')} className="mt-3">
              <p>
                {t(
                  'MUÉ est parti d’une idée de système : un robot dont la forme n’est jamais définitive. Restait à trouver un cas où se défaire serait une nécessité. Sur un volcan, ce qu’on laisse derrière soi, ce sont des instruments.',
                  'MUÉ started from an idea of a system: a robot whose form is never final. What was missing was a case where coming apart would be a necessity. On a volcano, what you leave behind are instruments.'
                )}
              </p>
              <p>
                {t(
                  'Les écrans, la carte, le hublot et le cratère en points sont calculés sur le relevé de 1980. Les rendus 3D, les planches et le film sont des images de concept, toujours nommées comme telles : elles mettent le robot en scène sans montrer une capacité démontrée. Aucun observatoire n’a vu ce projet.',
                  'The screens, the map, the porthole and the crater in dots are computed from the 1980 survey. The 3D renders, the plates and the film are concept images, always named as such: they stage the robot without showing a proven capability. No observatory has seen this project.'
                )}
              </p>
            </Why>
          </div>
          <ReadingLine className="text-black/60 md:col-span-3 md:col-start-10 md:text-right" />
          <div className="order-first md:col-span-12 md:pb-[4vh]">
            <p className="max-w-[48ch] text-[19px] font-medium leading-[1.3] tracking-[-0.02em] [text-wrap:pretty] md:ml-[calc(33.333%+2px)] md:text-[clamp(19px,1.5vw,26px)]">
              {t(
                'Sur un volcan actif, les instruments les plus utiles se posent là où personne ne peut rester. MUÉ y entre en portant quatre stations qui font partie de son corps, les pose une à une et repart. Depuis l’observatoire, un ingénieur prépare la marche sur le relief réel, tranche quand un emplacement ne tient pas, puis suit ce que voient les stations.',
                'On an active volcano, the most useful instruments go where nobody can stay. MUÉ walks in wearing four stations that are part of its body, sets them down one by one and leaves. From the observatory, an engineer lays out the walk on the real relief, makes the call when a spot does not hold, then follows what the stations see.'
              )}
            </p>
          </div>
        </section>
      </div>

      <div className="relative z-10 bg-white px-2 md:px-3">
        {/* 02 — THE PROBLEM: what the 2004 eruption asked of the people who monitor it, from their own reports */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-24 md:grid-cols-12 md:pt-[20vh]">
          <p className={`${HX} max-w-[21ch] md:col-span-8 md:col-start-5 md:row-start-1`}>
            {t('Les instruments qui comptent le plus se posent là où personne ne peut rester.', 'The instruments that matter most go where nobody can stay.')}
          </p>
          <Note label={t('Le problème', 'The problem')} more={t('Le contexte', 'The context')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]">
            <p>
              {t(
                'Quand le mont St. Helens se réveille en septembre 2004, le cratère est jugé trop dangereux pour y rester plus de quelques minutes. L’USGS y descend ses stations au bout d’une élingue d’hélicoptère, 29 fois entre septembre 2004 et décembre 2005.',
                'When Mount St. Helens woke up in September 2004, the crater was judged too dangerous to stay in for more than a few minutes. The USGS lowered its stations into it on a helicopter sling, 29 times between September 2004 and December 2005.'
              )}
            </p>
            <p>
              {t(
                'Une station classique demande plusieurs rotations d’hélicoptère et des heures de montage au sol. L’hélicoptère reste la méthode de référence ; MUÉ imagine la même station arrivée à pied.',
                'A conventional station takes several helicopter sling loads and hours of assembly on the ground. The helicopter remains the reference method; MUÉ imagines the same station arriving on foot.'
              )}
            </p>
          </Note>
          <div className="md:col-span-8 md:col-start-5 md:mt-[4vh]">
            <div className={`${FT}`}>
              <div className={`hidden grid-cols-8 gap-x-3 border-t ${LINE} pb-2 pt-3 text-black/60 lg:grid`}>
                <span className="col-span-2">{t('Source', 'Source')}</span>
                <span className="col-span-3 col-start-3">{t('Ce qu’elle montre', 'What it shows')}</span>
                <span className="col-span-3 col-start-6">{t('Ce que j’en ai fait', 'What I did with it')}</span>
              </div>
              {[
                {
                  src: t('USGS, Mount St. Helens 2004–2005', 'USGS, Mount St. Helens 2004–2005'),
                  href: 'https://www.usgs.gov/volcanoes/mount-st.-helens/science/rapid-deployment-and-experimental-monitoring-methods-mount-st',
                  f: t('Des stations portables posées par hélicoptère là où une équipe au sol ne pouvait pas travailler sans danger. Environ 70 kg chacune, faciles à reprendre pour les redéployer.', 'Portable stations set by helicopter sling where ground crews could not work safely. About 70 kg each, easy to retrieve for redeployment.'),
                  r: t('Chaque pièce de MUÉ est une station qui tient seule et se reprend. Le corps la porte jusqu’à sa place.', 'Each piece of MUÉ is a station that stands alone and can be picked up again. The body carries it to its spot.'),
                },
                {
                  src: 'LaHusen et al., 2008',
                  href: 'https://www.usgs.gov/publications/instrumentation-remote-and-dangerous-settings-examples-using-data-gps-spider',
                  f: t('29 descentes dans le cratère entre septembre 2004 et décembre 2005, quand il était trop dangereux d’y envoyer une équipe.', 'Slung into the crater 29 times from September 2004 to December 2005, when it was too dangerous for crews.'),
                  r: t('Personne n’entre dans la zone : la marche se prépare et se suit depuis l’observatoire.', 'Nobody enters the zone: the walk is prepared and followed from the observatory.'),
                },
                {
                  src: t('USGS, Volcano Watch, 2014', 'USGS, Volcano Watch, 2014'),
                  href: 'https://www.usgs.gov/observatories/hvo/news/volcano-watch-portable-instrument-platforms-enable-rapid-deployment',
                  f: t('Une station classique : panneaux solaires, batteries, mât d’antenne, abri, socle. Plusieurs rotations d’hélicoptère et des heures de montage par une équipe au sol.', 'A conventional station: solar panels, batteries, antenna mast, housing, base. Several sling loads and hours of assembly by a crew on the ground.'),
                  r: t('Une pièce se déploie seule une fois posée : rien à monter sur place.', 'A piece deploys by itself once set down: nothing to assemble on site.'),
                },
              ].map((x) => (
                <div key={x.href} className={`grid grid-cols-1 gap-x-3 gap-y-1 border-t ${LINE} py-3 lg:grid-cols-8`}>
                  <a href={x.href} target="_blank" rel="noreferrer" className="underline underline-offset-2 lg:col-span-2">
                    {x.src}
                  </a>
                  <span className="text-black/60 lg:col-span-3 lg:col-start-3 lg:pr-4">{x.f}</span>
                  <span className="lg:col-span-3 lg:col-start-6">{x.r}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <div className="relative z-10 bg-white px-2 md:px-3">
        {/* 03 — THE MODEL: the mission written as a product, and the decisions everything else follows */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-24 md:grid-cols-12 md:pt-[22vh]">
          <Note label={t('Le modèle', 'The model')} lede={t('Une mission en quatre temps, et un corps qui se vide puis se remplit.', 'A mission in four stages, and a body that empties, then fills up again.')} more={t('La méthode', 'The method')} className="md:col-span-3 md:pt-[9px]">
            <p>{t('Avant les écrans, j’ai écrit la mission comme un produit : qui décide, à quel moment, avec quelle information. Chaque écran du case en est un état.', 'Before the screens, I wrote the mission as a product: who decides, when, with what information. Every screen in the case is one of its states.')}</p>
            <p>{t('Le même compte des pièces portées, sur quatre, revient partout : sur la page du robot, sur la carte et dans l’écran de mission.', 'The same count of pieces worn, out of four, comes back everywhere: on the robot’s page, on the map and in the mission screen.')}</p>
          </Note>
          <div className="md:col-span-8 md:col-start-5">
            <p className={`${HX} max-w-[18ch]`}>{t('Préparer, déposer, veiller, récupérer.', 'Prepare, drop, watch, retrieve.')}</p>
          </div>
          <div className="md:col-span-12 md:mt-[7vh]">
            <Phases t={t} />
          </div>
          <div className="md:col-span-8 md:col-start-5 md:mt-[12vh]">
            <p className={`${H} mb-6 max-w-[24ch]`}>{t('Trois décisions, et ce qu’elles ont écarté.', 'Three decisions, and what they ruled out.')}</p>
            <Decisions t={t} />
          </div>
        </section>

        {/* 04 — THE GROUND: the real relief, in the hand, and the numbers it gives */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-24 md:grid-cols-12 md:pt-[22vh]">
          <p className={`${HX} max-w-[20ch] md:col-span-8 md:col-start-5 md:row-start-1`}>
            {t('Un corps réparti en quatre pièces autour d’un dôme de lave.', 'One body spread in four pieces around a lava dome.')}
          </p>
          <Note label={t('Le terrain', 'The ground')} lede={t('Le mont St. Helens, sur le relevé du 6 septembre 1980.', 'Mount St. Helens, on the survey of 6 September 1980.')} more={t('Le relevé', 'The survey')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]">
            <p>{t('Un relevé topographique de l’USGS fait après l’éruption de 1980 : une altitude tous les 30 m. Il porte la carte, le hublot, le cratère en points et le film.', 'A USGS topographic survey made after the 1980 eruption: one height every 30 m. It carries the map, the porthole, the crater in dots and the film.')}</p>
            <p>{t('Le relief a changé depuis. Une vraie mission partirait d’un relevé récent.', 'The relief has changed since. A real mission would start from a recent survey.')}</p>
          </Note>
          <div className="md:col-span-6 md:col-start-1 md:mt-[6vh]">
            <Crater />
            <Cap className="mx-auto text-center">{t('Le relief en points, un point tous les 30 m. Le pointillé est la marche, dans l’ordre des quatre déposes. Glissez pour tourner le cratère.', 'The relief in dots, one dot every 30 m. The dotted line is the walk, in the order of the four drops. Drag to turn the crater.')}</Cap>
          </div>
          <div className={`${FT} md:col-span-5 md:col-start-8 md:mt-[6vh] md:self-center`}>
            {[
              ['3 610 m', t('de marche, du bord de la zone fermée à la dernière dépose', 'of walking, from the edge of the closed zone to the last drop')],
              [t('150 à 607 m', '150 to 607 m'), t('entre le dôme et chacune des quatre stations', 'between the dome and each of the four stations')],
              ['29°', t('la pente la plus raide sur le chemin prévu', 'the steepest slope on the planned way')],
            ].map(([v, d]) => (
              <div key={v} className={`border-t ${LINE} py-4`}>
                <span className="block text-[clamp(40px,4vw,80px)] font-medium leading-[0.9] tracking-[-0.05em] tabular-nums">{v}</span>
                <span className="mt-3 block max-w-[34ch] text-black/70">{d}</span>
              </div>
            ))}
            <p className={`border-t ${LINE} pt-3 text-black/55`}>{t('Calculé sur le relevé de 1980. La zone fermée, à 2,3 km autour du dôme, et les emplacements sont ceux du scénario.', 'Computed from the 1980 survey. The closed zone, 2.3 km around the dome, and the spots are the scenario’s.')}</p>
          </div>

          {/* the whole map, in the page */}
          <div className="md:col-span-12 md:mt-[12vh]">
            <div className="grid grid-cols-1 gap-x-3 gap-y-4 md:grid-cols-12">
              <p className={`${H} max-w-[22ch] md:col-span-6`}>{t('La même mission, sur une carte où l’on se déplace.', 'The same mission, on a map you can move around.')}</p>
              <p className={`${FT} max-w-[440px] text-black/70 md:col-span-4 md:col-start-9 md:self-end`}>
                {t('Maintenir le clic pour se déplacer, ⌘ ou Ctrl + molette pour zoomer. Près du sol, le relevé pâle devient un terrain texturé. Un clic sur une station la montre ; un clic sur MUÉ montre les pièces qui lui manquent. ', 'Hold and drag to move, ⌘ or Ctrl + scroll to zoom. Close to the ground, the pale survey turns into textured terrain. Click a station to see it; click MUÉ to see the pieces it is missing. ')}
                <a href="/mue/carte/index.html" target="_blank" rel="noreferrer" className={LINK}>
                  {t('Ouvrir en plein écran', 'Open full screen')} ↗
                </a>
              </p>
            </div>
          </div>
        </section>
      </div>

      <div className="relative z-10 bg-white px-2 md:px-3">
        {/* 06 — THE BODY: the foot, the hood, the skin, and what the model does not say */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-24 md:grid-cols-12 md:pt-[22vh]">
          <p className={`${HX} max-w-[20ch] md:col-span-8 md:col-start-5 md:row-start-1`}>{t('Le pied change avec le sol.', 'The foot changes with the ground.')}</p>
          <Note label={t('Le corps', 'The body')} lede={t('Un quadrupède à griffes, une capuche et une peau en trois couches.', 'A clawed quadruped, a hood and a three-layer skin.')} more={t('Le dessin', 'The design')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]">
            <p>{t('Quatre pattes, parce que le fond d’un cratère mêle roche, cendre et pentes, sans chemin tracé. La silhouette garde quelque chose d’animal : c’est un corps qu’on habille et qu’on déshabille.', 'Four legs, because a crater floor mixes rock, ash and slopes, with no path. The silhouette keeps something animal: it is a body you dress and undress.')}</p>
            <p>{t('Les griffes viennent d’un essai raté : dessinées trop courtes, elles ne touchaient pas la roche. Elles dépassent désormais la semelle et se relèvent dans la cendre.', 'The claws come from a failed attempt: drawn too short, they never touched the rock. They now reach past the sole and lift in the ash.')}</p>
          </Note>
          <div className="mx grid grid-cols-1 gap-x-3 gap-y-10 md:col-span-8 md:col-start-5 md:mt-[4vh] md:grid-cols-8">
            {[
              ['/mue/foot-rock.jpg', t('Sur la roche', 'On rock'), t('Il se tient sur ses griffes. Les pointes d’acier descendent 2,5 cm sous la semelle et mordent comme des crampons.', 'It stands on its claws. The steel tips reach 2.5 cm below the sole and bite like crampons.'), t('Le pied de MUÉ sur la roche : les quatre griffes courbes passent sous la semelle et portent le poids', 'MUÉ’s foot on rock: the four curved claws reach below the sole and carry the weight')],
              ['/mue/foot-ash.jpg', t('Sur la cendre', 'On ash'), t('Les griffes se relèvent et le pied repose sur toute sa semelle, 22 × 18 cm.', 'The claws lift clear and the foot rests on its whole sole, 22 × 18 cm.'), t('Le pied de MUÉ sur la cendre : les griffes relevées, la semelle à plat', 'MUÉ’s foot on ash: the claws lifted, the sole flat')],
            ].map(([src, k, x, alt], i) => (
              <figure key={src} className={`md:col-span-4 ${i === 1 ? 'md:mt-[10vh]' : ''}`}>
                <div className="eye mx-auto w-[min(100%,420px)]">
                  <Image src={src} alt={alt} width={1120} height={896} sizes="(max-width: 768px) 90vw, 30vw" quality={90} />
                </div>
                <figcaption className={`${FT} mx-auto mt-6 w-[min(100%,420px)]`}>
                  <b className="font-medium">{k}</b>
                  <span className="mt-1 block text-black/70">{x}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <Cap className="md:col-span-8 md:col-start-5">{t('Rendus 3D du pied, cotes lues sur le modèle.', '3D renders of the foot, dimensions read on the model.')}</Cap>
        </section>
      </div>

      {/* the body in profile, as editorial plates: black to read the silhouette */}
      <div className="relative z-10 mt-24 grid grid-cols-1 gap-3 bg-white px-2 md:mt-[16vh] md:grid-cols-12 md:px-3">
        <figure className="md:col-span-12">
          <Image src="/mue/v/profile-position-hd.jpg" alt={t('MUÉ en noir, de profil, accroupi à côté de la bosse rouge Position, debout sur ses quatre échasses', 'MUÉ in black, in profile, crouched beside the red Position hump, which stands on its own four stilts')} width={2400} height={1600} sizes="100vw" quality={90} className="block h-auto w-full" />
          <Cap>{t('Position, posée. La bosse rouge tient sur ses quatre échasses, à côté du corps qui l’a déposée.', 'Position, set down. The red hump stands on its four stilts, beside the body that set it down.')}</Cap>
        </figure>
        <figure className="md:col-span-6 md:mt-[6vh]">
          <Image src="/mue/v/profile-head-hd.jpg" alt={t('La capuche de profil : quatre tubes matelassés noirs sur la tête, deux antennes, la bride du cou', 'The hood in profile: four quilted black tubes over the head, two antennas, the neck flange')} width={2400} height={1600} sizes="(max-width: 768px) 100vw, 50vw" quality={90} className="block h-auto w-full" />
          <Cap>{t('La capuche, portée sur la tête jusqu’à la dernière dépose.', 'The hood, worn over the head until the last drop.')}</Cap>
        </figure>
        <figure className="md:col-span-6 md:mt-[6vh]">
          <Image src="/mue/v/profile-claws-hd.jpg" alt={t('Une patte avant de profil, levée, ses griffes d’acier courbes sorties au-delà de la semelle', 'A front foot in profile, lifted, with its curved steel claws out past the sole')} width={2400} height={1600} sizes="(max-width: 768px) 100vw, 50vw" quality={90} className="block h-auto w-full" />
          <Cap>{t('Une patte avant, griffes sorties, comme sur la roche.', 'A front foot, claws out, as on rock.')}</Cap>
        </figure>
        <Cap className="md:col-span-12">{t('Planches éditoriales en rendu 3D. Le corps y est passé au noir pour lire sa silhouette ; sur le terrain, sa coque tissée est ivoire.', 'Editorial plates, rendered in 3D. The body is turned black to read its silhouette; in the field, its woven shell is ivory.')}</Cap>
      </div>

      <div className="relative z-10 bg-white px-2 md:px-3">
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-16 md:grid-cols-12 md:pt-[14vh]">
          {/* the honest part of the body: what the 3D model says, and what is still open */}
          <div className="md:col-span-8 md:col-start-5">
            <p className={`${H} max-w-[26ch]`}>{t('Ce que le modèle 3D dit, et ce qu’il laisse ouvert.', 'What the 3D model says, and what it leaves open.')}</p>
            <div className={`${FT} mt-6`}>
              <div className={`hidden grid-cols-8 gap-x-3 border-t ${LINE} pb-2 pt-3 text-black/60 lg:grid`}>
                <span className="col-span-2">{t('Sujet', 'Subject')}</span>
                <span className="col-span-3 col-start-3">{t('Ce que j’ai décidé', 'What I decided')}</span>
                <span className="col-span-3 col-start-6">{t('Ce qui reste ouvert', 'What is still open')}</span>
              </div>
              {[
                [t('La peau', 'The skin'), t('Trois couches, comme une tenue de pompier, avec une coque tissée ivoire dessus.', 'Three layers, like a firefighter’s suit, with a woven ivory shell on top.'), t('Les deux couches intérieures, et ce qu’elles supportent de chaleur et de cendre.', 'The two inner layers, and how much heat and ash they take.')],
                [t('Le poids', 'The weight'), t('Les pièces sont réparties sous, sur et autour du corps : le ventre, la croupe, le dos, la tête.', 'The pieces are spread below, on and around the body: belly, rump, back, head.'), t('Ce qu’il pèse, entier puis nu, et jusqu’où il marche. Aucun chiffre n’est avancé ici : il faut un ingénieur en robotique.', 'What it weighs, whole and then bare, and how far it walks. No figure is given here: it needs a robotics engineer.')],
                [t('La reprise', 'Retrieval'), t('Chaque pièce se pose debout, prête à être reprise.', 'Every piece is set down standing, ready to be picked up.'), t('Comment le corps s’arrime de nouveau à une pièce : le geste n’est pas dessiné.', 'How the body docks with a piece again: the move is not designed.')],
              ].map(([k, d, v]) => (
                <div key={k} className={`grid grid-cols-1 gap-x-3 gap-y-1 border-t ${LINE} py-3 lg:grid-cols-8`}>
                  <span className="font-medium lg:col-span-2">{k}</span>
                  <span className="lg:col-span-3 lg:col-start-3 lg:pr-4">{d}</span>
                  <span className="text-black/60 lg:col-span-3 lg:col-start-6">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 07 — THE SYSTEM */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-24 md:grid-cols-12 md:pt-[22vh]">
          <Note label={t('Le design system', 'The design system')} lede={t('Une famille de caractères, deux fonds, un rouge, et le relief en points.', 'One typeface family, two grounds, one red, and the relief in dots.')} more={t('Les règles', 'The rules')} className="md:col-span-3 md:pt-[9px]">
            <p>{t('Le fond sombre sert l’écran de mission, le fond clair la page de lancement, la carte et les planches. Le rouge se ravive sur le sombre pour garder le même poids.', 'The dark ground serves the mission screen, the light ground the launch page, the map and the plates. The red brightens on dark to keep the same weight.')}</p>
            <p>{t('Le rouge marque ce qui engage la mission : la zone fermée, la marche, ce qui attend une décision, le bouton qui envoie MUÉ. Sur le corps, il ne marque qu’une pièce.', 'Red marks what commits the mission: the closed zone, the walk, what is waiting for a call, the button that sends MUÉ. On the body, it marks a single piece.')}</p>
            <p>{t('Sur les quatre écrans de mission, il couvre en moyenne 0,5 % de la surface.', 'On the four mission screens, it covers 0.5% of the surface on average.')}</p>
          </Note>
          <div className="md:col-span-8 md:col-start-5">
            <p className={`${HX} max-w-[20ch]`}>{t('Le relevé en points revient sur chaque surface.', 'The survey in dots comes back on every surface.')}</p>
            <p className={`${FT} mt-5 max-w-[460px] text-black/70`}>{t('La carte, le hublot, le cratère et l’ouverture du film en partent. Le relief se montre toujours comme une mesure : un point tous les 30 m.', 'The map, the porthole, the crater and the opening of the film all start from it. The relief always shows as a measurement: one dot every 30 m.')}</p>
          </div>
          <div className="md:col-span-12 md:mt-[6vh]">
            <System
              t={t}
              panel={<Image src="/mue/v/call-options.jpg" alt={t('Une carte de l’écran de mission : la décision, le profil de visée jusqu’au dôme, les deux options et leurs boutons', 'A card from the mission screen: the call, the sightline profile to the dome, the two options and their buttons')} width={905} height={800} sizes="(max-width: 1024px) 90vw, 36vw" quality={92} className="block h-auto w-full rounded-[14px]" />}
            />
            <Cap>{t('Nuancier mesuré : chaque pixel compte pour la teinte la plus proche. Les bandes les plus fines sont élargies pour rester visibles.', 'Measured palette: every pixel counts for the nearest tone. The thinnest bands are widened to stay visible.')}</Cap>
          </div>
        </section>
      </div>

      {/* 08 — THE NAME: the moult, and the plates drawn like radiographs */}
      <div className="relative z-10 bg-white px-2 md:px-3">
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-24 md:grid-cols-12 md:pt-[20vh]">
          <Note label={t('Le nom', 'The name')} lede={t('MUÉ : la mue, quand un animal sort de son enveloppe et la laisse derrière lui.', 'MUÉ: the moult, when an animal steps out of its skin and leaves it behind.')} className="md:col-span-3 md:pt-[9px]" />
          <p className={`${FT} max-w-[520px] text-black/70 md:col-span-5 md:col-start-5 md:pt-[9px]`}>
            {t(
              'Une cigale sort de sa nymphe et laisse sa coque accrochée à la tige, intacte, à l’endroit exact où elle l’a quittée. MUÉ fait de même avec ses instruments, à une différence près : ce qu’il laisse derrière lui continue de travailler.',
              'A cicada climbs out of its nymph skin and leaves the shell clinging to the stem, intact, exactly where it stepped out. MUÉ does the same with its instruments, with one difference: what it leaves behind keeps working.'
            )}
          </p>
        </section>
      </div>
      <figure className="relative z-10 mt-12 bg-white md:mt-[8vh]">
        <Image src="/mue/v/plate-exuvia-hd.jpg" alt={t('Planche : une exuvie de cigale accrochée à une tige, couleur ambre, et l’adulte qui s’envole en six poses, dessinés comme une radiographie', 'Plate: a cicada’s shell holding on to a stem in amber, and the adult flying off in six exposures, drawn as a radiograph')} width={3000} height={2000} sizes="100vw" quality={90} className="block h-auto w-full" />
        <Cap className="px-2 md:px-3">{t('Planche · l’exuvie. Illustration en rendu 3D, dessinée comme une radiographie.', 'Plate · the exuvia. A 3D-rendered illustration, drawn like a radiograph.')}</Cap>
      </figure>
      <div className="relative z-10 mt-3 grid grid-cols-1 gap-3 bg-white px-2 md:grid-cols-2 md:px-3">
        <figure>
          <Image src="/mue/v/plate-moult-hd.jpg" alt={t('Planche : neuf moments d’une même marche vers le dôme, en chronophotographie, le corps laissant une pièce à chaque arrêt, avec le profil de la marche en dessous', 'Plate: nine moments of one walk to the dome as a chronophotograph, the body leaving a piece at each stop, with the walk’s profile below')} width={3000} height={2000} sizes="(max-width: 768px) 100vw, 50vw" quality={90} className="block h-auto w-full" />
          <Cap>{t('Planche · la mue, neuf moments d’une même marche.', 'Plate · the moult, nine moments of one walk.')}</Cap>
        </figure>
        <figure>
          <Image src="/mue/v/plate-parts-hd.jpg" alt={t('Planche : le corps et ses quatre instruments côte à côte en radiographie, la pièce Position en rouge', 'Plate: the body and its four instruments side by side as X-rays, the Position piece in red')} width={3000} height={2000} sizes="(max-width: 768px) 100vw, 50vw" quality={90} className="block h-auto w-full" />
          <Cap>{t('Planche · cinq pièces, le corps et ses quatre instruments.', 'Plate · five parts, the body and its four instruments.')}</Cap>
        </figure>
      </div>

      <div className="relative z-10 bg-white px-2 md:px-3">
        {/* 09 — STEPPING BACK: nothing here has met an observatory. What would be checked first, and what would prove it wrong */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-24 md:grid-cols-12 md:gap-y-10 md:pt-[22vh]">
          <div className="md:col-span-8 md:col-start-5 md:row-start-1">
            <p className={`${HX} max-w-[22ch]`}>{t('Trois paris à vérifier avec un observatoire, avant de construire quoi que ce soit.', 'Three bets to check with an observatory, before building anything.')}</p>
          </div>
          <Note label={t('Ce que je teste d’abord', 'What I test first')} lede={t('La station posée par un corps, la décision à distance, et la marche.', 'A station set down by a body, the call from afar, and the walk.')} className="max-md:order-first md:col-span-3 md:row-start-1 md:pt-[9px]" />
          <div className="text-[14px] leading-[1.6] md:col-span-8 md:col-start-5 md:mt-[2vh] md:text-[clamp(13px,0.78vw,17px)]">
            <div className={`hidden grid-cols-8 gap-x-3 border-t ${LINE} pb-2 pt-3 text-black/60 lg:grid`}>
              <span className="col-span-3">{t('Les trois hypothèses les plus risquées', 'The three riskiest assumptions')}</span>
              <span className="col-span-2 col-start-4">{t('Ce que j’observerais', 'What I would watch')}</span>
              <span className="col-span-3 col-start-6">{t('Ce qui changerait la conception', 'What would change the design')}</span>
            </div>
            {[
              {
                h: t('Une station posée par le corps vaut une station posée par une équipe.', 'A station set down by the body is as good as one set by a crew.'),
                o: t('La même station, posée par MUÉ puis à la main sur le même sol : son aplomb, son contact avec le sol, ce qu’elle mesure.', 'The same station, set down by MUÉ then by hand on the same ground: whether it stands level, how it sits on the ground, what it measures.'),
                w: t('Une station mal couplée au sol. Il faudrait un geste de pose plus long, ou une pièce qui s’ancre seule.', 'A station poorly coupled to the ground. The drop would need a longer move, or a piece that anchors itself.'),
              },
              {
                h: t('La décision se prend sur l’écran, sans voir le terrain.', 'The call can be made on screen, without seeing the ground.'),
                o: t('Si l’ingénieur tranche avec la pente, la distance et le hublot, ou s’il demande d’abord une image réelle.', 'Whether the engineer decides with the slope, the distance and the porthole, or asks for a real picture first.'),
                w: t('Une décision qu’on ne prend jamais sans photo. MUÉ devrait montrer le sol avec sa propre caméra, en plus du relevé.', 'A call nobody makes without a photo. MUÉ would have to show the ground through its own camera, alongside the survey.'),
              },
              {
                h: t('Un quadrupède passe de la roche à la cendre sans s’arrêter.', 'A quadruped goes from rock to ash without stopping.'),
                o: t('Sur un terrain d’essai fait de blocs et de cendre, à l’échelle : combien de fois le pied change de mode, et combien de fois le corps glisse.', 'On a test ground of blocks and ash, at scale: how often the foot switches mode, and how often the body slips.'),
                w: t('Un pied qui hésite à chaque changement de sol. Il faudrait une semelle unique, quitte à perdre l’accroche sur la roche.', 'A foot that hesitates at every change of ground. It would need a single sole, even at the cost of grip on rock.'),
              },
            ].map((x, i) => (
              <div key={i} className={`grid grid-cols-1 gap-x-3 gap-y-2 border-t ${LINE} py-4 lg:grid-cols-8 md:py-[2.2vh]`}>
                <p className={`${HM} lg:col-span-3 lg:pr-[8%]`}>
                  <span className="tabular-nums text-black/60">{i + 1}</span> {x.h}
                </p>
                <p className="max-lg:mt-1 lg:col-span-2 lg:col-start-4 lg:pr-4">
                  <span className="text-black/60 lg:hidden">{t('J’observerais : ', 'I would watch: ')}</span>
                  {x.o}
                </p>
                <p className="lg:col-span-3 lg:col-start-6 md:max-w-[44ch]">
                  <span className="text-black/60 lg:hidden">{t('Changerait la conception : ', 'Would change the design: ')}</span>
                  {x.w}
                </p>
              </div>
            ))}
            <p className={`border-t ${LINE} pt-3 text-black/70 lg:grid lg:grid-cols-8 lg:gap-x-3 md:pt-[2.2vh]`}>
              <span className={`${HM} block text-[#0a0a0a] max-lg:mb-2 lg:col-span-3`}>{t('Par quoi je commencerais.', 'Where I would start.')}</span>
              <span className="lg:col-span-5 lg:col-start-4 md:max-w-[64ch]">
                {t(
                  'Montrer les quatre écrans à des gens dont le métier est de poser des stations sur un volcan, et rejouer avec eux la décision de 14 h 31. En parallèle, une maquette à l’échelle 1:5 pour le seul geste de dépose : s’accroupir, lâcher, s’écarter.',
                  'Show the four screens to people whose job is setting stations on a volcano, and replay the 14:31 call with them. In parallel, a 1:5 model for the drop move alone: crouch, let go, step away.'
                )}
              </span>
            </p>
          </div>
          <div className={`${FT} space-y-1 border-t ${LINE} pt-3 text-black/60 md:col-span-8 md:col-start-5 md:mt-[8vh]`}>
            <p className="text-[#0a0a0a]">{t('Sources', 'Sources')}</p>
            <p>{t('MUÉ, la mission, les emplacements des stations et les heures sont fictifs. Le relief est le relevé USGS du 6 septembre 1980 (MSH-M80), maille de 30 m.', 'MUÉ, the mission, the station spots and the times are fictional. The relief is the USGS survey of 6 September 1980 (MSH-M80), 30 m grid.')}</p>
            <p>
              <a className="underline underline-offset-2" href="https://www.usgs.gov/volcanoes/mount-st.-helens/science/rapid-deployment-and-experimental-monitoring-methods-mount-st" target="_blank" rel="noreferrer">
                USGS, Rapid Deployment and Experimental Monitoring Methods at Mount St. Helens
              </a>
            </p>
            <p>
              <a className="underline underline-offset-2" href="https://www.usgs.gov/publications/instrumentation-remote-and-dangerous-settings-examples-using-data-gps-spider" target="_blank" rel="noreferrer">
                LaHusen, Swinford, Logan &amp; Lisowski, Instrumentation in remote and dangerous settings: examples using data from GPS “spider” deployments during the 2004–2005 eruption of Mount St. Helens, USGS Professional Paper 1750-16, 2008
              </a>
            </p>
            <p>
              <a className="underline underline-offset-2" href="https://www.usgs.gov/observatories/hvo/news/volcano-watch-portable-instrument-platforms-enable-rapid-deployment" target="_blank" rel="noreferrer">
                USGS Hawaiian Volcano Observatory, Volcano Watch: Portable instrument platforms enable rapid deployment, 2014
              </a>
            </p>
          </div>
        </section>
      </div>
      </div>

      <div className="h-24 md:h-[16vh]" />
      <NextProject path={pathname} whole />
    </main>
  );
}
