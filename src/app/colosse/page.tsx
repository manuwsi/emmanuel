'use client';

import { Fragment, ReactNode } from 'react';
import Image from 'next/image';
import Header from '@/components/Header';
import NextProject from '@/components/dot/NextProject';
import { FT } from '@/components/project/ProjectPage';
import { ReadingLine, ReadingProvider, ReadingSwitch, Why, useReading } from '@/components/proxy/Reading';
import { Colophon, G, Head, Part, READ, Rows, SAY, T10, Txt } from '@/components/case/Grid';
import Depth from '@/components/colosse/Depth';
import Wheel from '@/components/colosse/Wheel';
import Scale from '@/components/colosse/Scale';
import Compare from '@/components/colosse/Compare';
import Advance from '@/components/colosse/Advance';
import Troncon from '@/components/colosse/Troncon';
import CoupeM from '@/components/colosse/CoupeM';
import { ColosseSystem } from '@/components/project/DesignSystem';
import { useTT } from '../foil/typo';
import '@/components/proxy/proto.css';
import '@/styles/globals.css';

/** A whole screen, on its plate, is never taller than the window. */
const FIT = 'lg:max-w-[calc((100svh-16svh-56px)*1.6)]';

/**
 * A screen of the cockpit, flat on a light plate: the interface is white, the page too, and the plate is what
 * separates them. Served as it is, without recompression, so the fine lines of the drawing stay sharp.
 */
function Plate({ src, alt, w = 2880, h = 1800, className = '' }: { src: string; alt: string; w?: number; h?: number; className?: string }) {
  return (
    <div className={`bg-[#f1f1ef] p-[4%] lg:p-[4.5%] ${className}`}>
      <Image unoptimized src={src} alt={alt} width={w} height={h} className="block h-auto w-full" />
    </div>
  );
}

/** On a phone: one part of a screen at reading size, under the whole screen. The frame is given in fractions of the screen. */
function Crop({ src, alt, x, y, w, h, className = '' }: { src: string; alt: string; x: number; y: number; w: number; h: number; className?: string }) {
  return (
    <div className={`bg-[#f1f1ef] p-[4%] ${className}`}>
      <div className="relative overflow-hidden bg-white" style={{ aspectRatio: `${w * 2880} / ${h * 1800}` }}>
        <Image unoptimized src={src} alt={alt} width={2880} height={1800} className="absolute block h-auto max-w-none" style={{ width: `${100 / w}%`, left: `${(-x / w) * 100}%`, top: `${(-y / h) * 100}%` }} />
      </div>
    </div>
  );
}

/** A screen with its name and who it is for. */
function Named({ name, who, children, className = '' }: { name: string; who: string; children: ReactNode; className?: string }) {
  return (
    <figure className={className}>
      {children}
      <figcaption className={`${FT} mt-3`}>
        <span className="block font-medium">{name}</span>
        <span className="block max-w-[44ch] text-black/60">{who}</span>
      </figcaption>
    </figure>
  );
}

function Src({ n }: { n: number }) {
  return (
    <a href={`#src-${n}`} className="ml-0.5 align-super text-[10px] text-black/60">
      {n}
    </a>
  );
}

/** The soil hatches used on the screens, the same convention as on engineering drawings. */
function Legend({ t }: { t: <V,>(fr: V, en: V) => V }) {
  const items = [
    { id: 'remb', fr: 'Remblais', en: 'Fill' },
    { id: 'marn', fr: 'Marnes et caillasses', en: 'Marl and rubble' },
    { id: 'calc', fr: 'Calcaire grossier', en: 'Coarse limestone' },
    { id: 'argi', fr: 'Argile plastique', en: 'Plastic clay' },
    { id: 'void', fr: 'Vide', en: 'Void' },
  ];
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-5">
      <svg width="0" height="0" className="absolute">
        <defs>
          <pattern id="l-remb" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#0a0a0a" /><circle cx="6" cy="6" r=".7" fill="#0a0a0a" opacity=".6" /></pattern>
          <pattern id="l-marn" width="16" height="10" patternUnits="userSpaceOnUse"><line x1="1" y1="3" x2="7" y2="3" stroke="#0a0a0a" /><line x1="9" y1="8" x2="15" y2="8" stroke="#0a0a0a" /></pattern>
          <pattern id="l-calc" width="18" height="9" patternUnits="userSpaceOnUse"><line x1="0" y1="8.5" x2="18" y2="8.5" stroke="#0a0a0a" strokeWidth=".8" /><line x1="4" y1="0" x2="4" y2="4.2" stroke="#0a0a0a" strokeWidth=".8" /><line x1="13" y1="4.5" x2="13" y2="8.5" stroke="#0a0a0a" strokeWidth=".8" /><line x1="0" y1="4.3" x2="18" y2="4.3" stroke="#0a0a0a" strokeWidth=".5" /></pattern>
          <pattern id="l-argi" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#0a0a0a" strokeWidth=".9" /></pattern>
          <pattern id="l-void" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="5" stroke="#e3382a" strokeWidth="1.1" /></pattern>
        </defs>
      </svg>
      {items.map((it) => (
        <div key={it.id}>
          <svg viewBox="0 0 160 90" className="block h-auto w-full">
            <rect width="160" height="90" fill={`url(#l-${it.id})`} opacity={it.id === 'void' ? 1 : 0.55} />
          </svg>
          <div className={`${FT} mt-2`}>{t(it.fr, it.en)}</div>
        </div>
      ))}
    </div>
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
  const t = useTT();
  // the gallery is the short case; the study is the same page with everything unfolded
  const { study, set } = useReading();

  const facts = [
    [t('Année', 'Year'), '2026'],
    [t('Contexte', 'Context'), t('Projet personnel, concept', 'Personal project, concept')],
    [t('Rôle', 'Role'), t('Recherche, UX/UI, prototype codé', 'Research, UX/UI, coded prototype')],
    [t('Outils', 'Tools'), t('HTML, SVG et JS avec Claude', 'HTML, SVG and JS with Claude')],
  ];

  const principles = [
    [t('Tout sur une coupe.', 'Everything on one section.'), t('L’immeuble est au-dessus, le métro à côté, le vide devant : le lien se voit d’un coup d’œil.', 'The building is above, the metro next to it, the void ahead: the link shows at a glance.')],
    [t('Des cotes qui bougent.', 'Dimensions that move.'), t('La distance au métro ou au vide est mesurée en continu, avec les flèches et les traits d’un vrai plan.', 'The distance to the metro or to the void is measured continuously, with the arrows and ticks of a real drawing.')],
    [t('Le rouge, seulement pour décider.', 'Red, only to decide.'), t('Au quotidien, l’écran reste en noir et gris. Le rouge n’apparaît que quand quelqu’un doit prendre une décision.', 'Day to day, the screen stays black and grey. Red only appears when someone has to make a decision.')],
  ];

  const decisions = [
    {
      k: t('La coupe du terrain', 'The ground section'),
      no: t('Le tableau de bord à cases, le standard des cabines actuelles.', 'The dashboard of boxes, today’s standard in cabs.'),
      why: t('La coupe fait voir les liens : percevoir, puis comprendre (Endsley, 1995).', 'The section shows the links: perceive, then understand (Endsley, 1995).'),
      cost: t('Chercher une valeur dans le dessin. Les chiffres clés restent donc dans un bandeau, lisibles sans le dessin.', 'Hunting for a value in the drawing. So the key figures stay in a strip, readable without the drawing.'),
    },
    {
      k: t('Trois options à comparer', 'Three options to compare'),
      no: t('Un bouton « appliquer la recommandation ».', 'An “apply the recommendation” button.'),
      why: t('La décision engage une école en surface : l’écran montre l’effet de chaque option, une personne signe.', 'The decision affects a school above: the screen shows the effect of each option, a person signs.'),
      cost: t('Une décision plus lente, en pleine nuit. Les options sont donc triées par effet, et l’action tient en deux gestes.', 'A slower decision, in the middle of the night. So the options are ranked by effect, and acting takes two touches.'),
    },
    {
      k: t('Gris par défaut', 'Grey by default'),
      no: t('Un code couleur permanent par état.', 'A permanent colour code per state.'),
      why: t('Les normes d’interface industrielle réservent la couleur à l’anormal (ISA-101) et limitent le flot d’alarmes (EEMUA 191).', 'Industrial interface standards keep colour for the abnormal (ISA-101) and limit alarm floods (EEMUA 191).'),
      cost: t('Un état « à surveiller » qu’on ne voit pas. L’ambre lui est réservé.', 'A “watch” state nobody sees. Amber is kept for it.'),
    },
  ];
  const DHEAD = [t('Trois décisions', 'Three decisions'), t('Écarté', 'Rejected'), t('Raison', 'Reason'), t('Ce que ça coûte', 'What it costs')];

  const bets = [
    {
      h: t('La coupe se lit plus vite que des cases.', 'The section reads faster than boxes.'),
      o: t('Le temps qu’un pilote met à dire où est le vide, à quelle distance, et ce qu’il y a au-dessus, face à l’écran actuel de sa machine.', 'How long a driver takes to say where the void is, how far, and what is above it, against the current screen of his machine.'),
      w: t('Un pilote qui cherche la valeur dans le dessin au lieu de la lire. Les cases resteraient alors pour les chiffres, et seuls les liens seraient dessinés.', 'A driver who hunts for the value in the drawing instead of reading it. The boxes would then stay for the figures and only the links would be drawn.'),
    },
    {
      h: t('L’ingénieur de quart veut comparer trois options, puis décider.', 'The shift engineer wants to compare three options, then decide.'),
      o: t('Si, en pleine nuit, il choisit vraiment entre les trois, ou s’il demande laquelle prendre.', 'Whether, in the middle of the night, he really chooses between the three, or asks which one to take.'),
      w: t('Une demande de recommandation. Les options seraient alors classées sans en choisir une, avec la raison. Le principe resterait le même : un humain signe.', 'A request for a recommendation. The options would then be ranked without one being chosen, with the reason. The principle would stay the same: a person signs.'),
    },
    {
      h: t('La relève dessinée remplace la relève orale.', 'The drawn handover replaces the spoken one.'),
      o: t('Ce que le poste du matin demande encore à voix haute après avoir lu l’écran, sur cinq relèves.', 'What the morning shift still asks out loud after reading the screen, over five handovers.'),
      w: t('Des questions qui reviennent et que l’écran ne porte pas. Elles deviendraient des lignes du cartouche, ou la relève resterait orale, l’écran en appui.', 'Recurring questions the screen does not carry. They would become lines of the title block, or the handover would stay spoken, with the screen in support.'),
    },
  ];

  const sources: [string, string][] = [
    ['https://www.defense-92.fr/?p=87222', t('Défense-92, « Le second tunnelier de la ligne 15 Ouest s’appelle Tiphaine »', 'Défense-92, “The second TBM of line 15 West is called Tiphaine” (FR)')],
    ['https://www.fontenay.fr/fileadmin/medias/Pdf/Actu/INFOS_TRAVAUX_LIGNE15-DEPLIANT.pdf', t('Ville de Fontenay-sous-Bois, infos travaux ligne 15 (tunnelier Marine)', 'City of Fontenay-sous-Bois, line 15 works leaflet (FR)')],
    ['https://www.paris.fr/pages/tout-savoir-sur-les-sous-sols-2317', t('Ville de Paris, Inspection générale des carrières', 'City of Paris, Inspection générale des carrières (FR)')],
    ['https://cdn.paris.fr/paris/2022/02/16/d84c53ed589571dd0da7d6c0da1c235a.pdf', t('Inspection générale des carrières, rapport annuel 2020', 'Inspection générale des carrières, 2020 annual report (FR)')],
    ['https://media-mediatheque.societedugrandparis.fr/pm_1_186_186873-yrrkxku2sd.pdf', t('Société du Grand Paris, charte et référentiels sécurité des chantiers', 'Société du Grand Paris, site safety charter (FR)')],
  ];

  const title = (
    <div>
      <h1 className={SAY}>
        <span className="bg-white box-decoration-clone">Colosse</span>
      </h1>
      <p className={`${SAY} max-w-[15ch] text-black/50`}>
        <span className="bg-white box-decoration-clone">{t('Poste de pilotage d’un tunnelier', 'Cockpit of a tunnel boring machine')}</span>
      </p>
      <p className={`${FT} mt-6 max-w-[38ch] lg:mt-[4svh]`}>
        <span className="bg-white box-decoration-clone">{t('Le sous-sol, dessiné en direct.', 'The ground, drawn live.')}</span>
      </p>
    </div>
  );

  return (
    <main className="relative block min-h-screen w-full overflow-x-clip bg-white font-sans text-[#0a0a0a]">
      <Header crumb="Colosse" />
      <ReadingSwitch />
      <noscript>
        <style>{'.px-fold{grid-template-rows:1fr}.px-fold>[data-fold-in]{visibility:visible;-webkit-mask-image:none;mask-image:none}'}</style>
      </noscript>
      <Depth />

      {/* the opening: the cutterhead, turning as the page goes down */}
      <Wheel title={title} short={!study} />

      {/* the thirty-second read, then the product in the hands that hold it */}
      {study ? (
      <Part chapter={t('L’essentiel', 'The essentials')}>
        <Head
          size={READ}
          wide
          say={
            <p>
              {t('Le pilote d’un tunnelier surveille la pression, le terrain et les bâtiments dans des cases séparées, souvent la nuit. Colosse dessine le sous-sol comme un plan, avec chaque information à sa place réelle, pour le pilote et pour l’ingénieur de quart qui décide quand le sol ne répond plus. L’écran montre l’effet de chaque option en surface, et un humain choisit.', 'A tunnel boring machine driver watches pressure, ground and buildings in separate boxes, often at night. Colosse draws the ground like an engineering drawing, with every piece of information in its real place, for the driver and for the shift engineer who decides when the ground stops answering. The screen shows the effect of each option at the surface, and a human chooses.')}
            </p>
          }
          a={
            <dl className="grid grid-cols-[92px_minmax(0,1fr)] gap-x-3 text-[#0a0a0a]">
              {facts.map(([k, v]) => (
                <Fragment key={k}>
                  <dt className="text-black/60">{k}</dt>
                  <dd>{v}</dd>
                </Fragment>
              ))}
            </dl>
          }
          b={
            <>
              <ReadingLine className="text-black/60" />
              <p>
                <a href="/colosse/prototype/index.html" className="px-quiet text-[#0a0a0a] underline decoration-black/25 underline-offset-[3px] hover:decoration-black">
                  {t('Ouvrir le prototype', 'Open the prototype')}
                </a>
              </p>
            </>
          }
        />
        <figure className="pt-14 lg:pt-[10svh]">
          <Image priority unoptimized src="/colosse/v2/tablette-anomalie.jpg" alt={t('Mise en situation : l’écran Anomalie de Colosse sur une tablette de chantier, tenue par des mains gantées', 'In context: the Colosse Anomaly screen on a rugged site tablet, held in gloved hands')} width={2560} height={1920} className="block h-auto w-full lg:max-w-[calc((100svh-16svh-56px)*1.333)]" />
        </figure>
      </Part>
      ) : (
      <Part chapter={t('L’essentiel', 'The essentials')}>
        <div className={`${G} items-start gap-y-8`}>
          <p className={`${SAY} max-w-[22ch] lg:col-span-5`}>{t('Le pilote d’un tunnelier surveille la pression, le terrain et les bâtiments dans des cases séparées, souvent la nuit.', 'A tunnel boring machine driver watches pressure, ground and buildings in separate boxes, often at night.')}</p>
          <div className="lg:col-span-6 lg:col-start-7">
            <p className={`${READ} max-w-[44ch]`}>{t('Colosse dessine le sous-sol comme un plan, avec chaque information à sa place réelle. L’écran montre l’effet de chaque option en surface, et un humain choisit.', 'Colosse draws the ground like an engineering drawing, with every piece of information in its real place. The screen shows the effect of each option at the surface, and a human chooses.')}</p>
            <div className={`${FT} grid grid-cols-1 gap-x-3 gap-y-5 pt-8 lg:grid-cols-2 lg:pt-[5svh]`}>
              <dl className="grid max-w-[440px] grid-cols-[92px_minmax(0,1fr)] gap-x-3">
                {facts.map(([k, v]) => (
                  <Fragment key={k}>
                    <dt className="text-black/60">{k}</dt>
                    <dd>{v}</dd>
                  </Fragment>
                ))}
              </dl>
              <p>
                <a href="/colosse/prototype/index.html" className="px-quiet text-[#0a0a0a] underline decoration-black/25 underline-offset-[3px] hover:decoration-black">
                  {t('Ouvrir le prototype', 'Open the prototype')}
                </a>
              </p>
            </div>
          </div>
        </div>
        <figure className="pt-14 lg:pt-[10svh]">
          <Image priority unoptimized src="/colosse/v2/tablette-anomalie.jpg" alt={t('Mise en situation : l’écran Anomalie de Colosse sur une tablette de chantier, tenue par des mains gantées', 'In context: the Colosse Anomaly screen on a rugged site tablet, held in gloved hands')} width={2560} height={1920} className="block h-auto w-full lg:max-w-[calc((100svh-16svh-56px)*1.333)]" />
        </figure>
      </Part>
      )}

      {/* the scale: a person, a bus, the wheel, the machine */}
      <div className="mt-24 lg:mt-[16svh]">
        <Scale short={!study} />
      </div>

      {/* EVERYTHING IS CONNECTED: the stretch at true scale */}
      <Part chapter={t('Tout est lié', 'Everything is connected')}>
        <Head
          say={t('Sous terre, tout est lié. Le pilote fait les liens de tête.', 'Underground, everything is connected. The driver makes the links in his head.')}
          a={
            study && <>
              <p>{t('Le tronçon à l’échelle réelle : l’école sur ses pieux, le métro, la nappe, la machine en coupe, et le vide 31,6 m devant la roue.', 'The stretch at true scale: the school on its piles, the metro, the water table, the machine in section, and the void 31.6 m ahead of the wheel.')}</p>
              <Why>
              <p>{t('La pression devant la roue, le sol qui bouge sous un immeuble, l’anneau qu’on pose derrière : le pilote surveille tout en même temps, pendant de longs postes de nuit.', 'The pressure in front of the wheel, the ground moving under a building, the ring being built behind: the driver watches everything at once, through long night shifts.')}</p>
              <p>
                {t('Colosse est le poste de pilotage d’un tunnelier fictif, Ysée, construit à partir de documents publics sur les tunneliers du Grand Paris Express.', 'Colosse is the cockpit of a fictional machine, Ysée, built from public documents on the Grand Paris Express machines.')}
                <Src n={1} />
                <Src n={2} />
              </p>
              </Why>
            </>
          }
        />
        <figure className="pt-14 lg:pt-[10svh]">
          <Troncon className="max-md:hidden" />
          <CoupeM className="md:hidden" />
        </figure>
      </Part>

      {/* A LIVING DRAWING: the idea, its three rules, then the screen itself, in code */}
      <Part chapter={t('Un plan vivant', 'A living drawing')}>
        <Head
          say={t('Les ingénieurs lisent déjà des coupes. L’écran parle leur langue.', 'Engineers already read sections. The screen speaks their language.')}
          a={<p>{t('Une décision prise de nuit peut faire tasser une école : rien sur l’écran n’est décoratif.', 'A decision taken at night can make a school settle: nothing on the screen is decorative.')}</p>}
        />
        <div className="pt-12 lg:pt-[8svh]">
          {principles.map(([k, v], i) => (
            <div key={k} className={`${G} gap-y-2 ${i ? 'pt-6 lg:pt-[3.4svh]' : ''}`}>
              <p className={`${READ} lg:col-span-6`}>{k}</p>
              {study && <p className={`${FT} max-w-[440px] text-black/70 [text-wrap:pretty] lg:col-span-3 lg:col-start-7 lg:pr-6`}>{v}</p>}
            </div>
          ))}
        </div>
        <div className={`px-study ${G} pt-14 lg:pt-[10svh]`}>
          <div className="lg:col-span-6 lg:col-start-7">
            <p className={`${FT} pb-4 text-black/60`}>{t('Les hachures des écrans, celles des plans d’ingénieur.', 'The hatches of the screens, those of engineering drawings.')}</p>
            <Legend t={t} />
          </div>
        </div>
      </Part>
      <div className="mt-14 lg:mt-[10svh]">
        <Advance light short={!study} />
      </div>

      {/* THE PRODUCT: the tablet, and three rules that are not said elsewhere */}
      <Part chapter={t('Le produit', 'The product')}>
        <div className={`${G} items-end gap-y-6`}>
          <figure className="lg:col-span-8">
            <Image src="/colosse/v2/tablette-produit.jpg" alt={t('L’écran Anomalie de Colosse sur une tablette de chantier durcie, posée sur fond blanc', 'The Colosse Anomaly screen on a rugged site tablet, on a white background')} width={2688} height={1792} sizes="(max-width: 1024px) 100vw, 66vw" quality={90} className="block h-auto w-full" />
          </figure>
          <Txt className={T10}>
            <p className="text-[#0a0a0a]">{t('Cinq écrans : Pilotage, Anomalie, Voussoirs, Sous pression, Relève.', 'Five screens: Driving, Anomaly, Segments, Under pressure, Handover.')}</p>
            <p>{t('La plus petite cible fait 52 px : on pilote avec des gants. Une décision s’applique en deux gestes, et rien d’important ne se fait en glissant.', 'The smallest target is 52 px: the machine is driven in gloves. A decision takes two touches, and nothing important is done by dragging.')}</p>
            {study && <p className="text-black/60">{t('Ce sont des règles de conception : rien n’a été mesuré.', 'These are design rules: nothing has been measured.')}</p>}
          </Txt>
        </div>
      </Part>

      {/* THE ANOMALY: the critical moment */}
      <Part chapter={t('L’anomalie', 'The anomaly')} className={study ? '' : 'lg:hidden'}>
        <div className={`${G} gap-y-10`}>
          <div className="flex flex-col justify-between gap-y-8 lg:col-span-6">
            <p className={`${SAY} max-w-[22ch]`}>{t('La sonde répond comme un vide. Juste au-dessus, une école.', 'The probe reads like a void. Right above it, a school.')}</p>
            {study && (
            <Txt>
              <p>{t('L’écran propose trois options avec leur effet en surface, le tassement estimé sous l’école. L’ingénieur de quart, qui supervise le pilote, choisit. Son choix est enregistré avec ce qu’il savait à ce moment-là.', 'The screen offers three options with their effect at the surface, the estimated settlement under the school. The shift engineer, who supervises the driver, chooses. The choice is recorded with what he knew at that moment.')}</p>
              <Why>
                <p>
                  {t('Paris a réellement d’anciennes carrières sous plusieurs arrondissements, surveillées par un service dédié de la Ville.', 'Paris really has old quarries under several districts, monitored by a dedicated city department.')}
                  <Src n={3} />
                  <Src n={4} />
                </p>
              </Why>
            </Txt>
            )}
          </div>
          <figure className={`${study ? 'max-lg:w-[78%]' : ''} lg:col-span-4 lg:col-start-7 lg:max-w-[calc((100svh-18svh)*0.6)]`}>
            <div className="bg-[#f1f1ef] p-[7%]">
              <Image src="/colosse/v2/2-anomalie-day-decision.webp" alt={t('La décision : trois options et leur effet sous l’école, deux boutons', 'The decision: three options and their effect under the school, two buttons')} width={740} height={1330} unoptimized className="block h-auto w-full" />
            </div>
          </figure>
        </div>

      </Part>

      {/* ALL NIGHT: the handover, the ring, the chamber */}
      <Part chapter={t('Toute la nuit', 'All night')}>
        <Head
          say={t('La machine construit aussi le tunnel. Au matin, la nuit se transmet.', 'The machine also builds the tunnel. In the morning, the night is handed over.')}
          a={
            study && <>
              <p>{t('Chaque événement de la nuit est épinglé là où il s’est passé, sur les anneaux posés. Ce qui change pour le poste du matin est barré puis remplacé, et la relève se signe dans un cartouche, comme un plan.', 'Each event of the night is pinned where it happened, on the rings laid. What changes for the morning shift is crossed out and replaced, and the handover is signed in a title block, like a drawing.')}</p>
              <Why>
              <p>
                {t('Pour changer une molette usée, une équipe entre devant la roue, sous pression, et ressort par paliers. L’écran suit le temps passé et l’heure de sortie à ne pas dépasser ; il ne remplace aucune procédure.', 'To change a worn cutter, a crew goes in front of the wheel, under pressure, and comes out in stages. The screen follows the time spent and the latest exit time; it replaces no procedure.')}
                <Src n={5} />
              </p>
              </Why>
            </>
          }
        />
        <Named className={`pt-14 lg:pt-[10svh] ${FIT}`} name={t('Relève', 'Handover')} who={t('Pour le poste de nuit et le poste du matin.', 'For the night shift and the morning shift.')}>
          <Plate src="/colosse/v2/3-releve-day.webp" alt={t('Relève : la nuit dessinée le long du tunnel, et le cartouche de relève', 'Handover: the night drawn along the tunnel, and the handover title block')} />
          {!study && <Crop className="mt-3 lg:hidden" src="/colosse/v2/3-releve-day.webp" alt={t('Détail : le cartouche de relève et sa signature', 'Detail: the handover title block and its signature')} x={0.725} y={0.625} w={0.265} h={0.345} />}
        </Named>
        <div className={`${G} gap-y-10 pt-10 lg:pt-[6svh]`}>
          <Named className="lg:col-span-6" name={t('Voussoirs', 'Segments')} who={t('L’anneau en construction, le voussoir en cours et ses contrôles.', 'The ring being built, the current segment and its checks.')}>
            <Plate src="/colosse/v2/4-voussoirs-day.webp" alt={t('Voussoirs : l’anneau en construction, le voussoir en cours et ses contrôles', 'Segments: the ring being built, the current segment and its checks')} />
          {!study && <Crop className="mt-3 lg:hidden" src="/colosse/v2/4-voussoirs-day.webp" alt={t('Détail : le voussoir en cours et ses contrôles', 'Detail: the current segment and its checks')} x={0.705} y={0.09} w={0.27} h={0.84} />}
          </Named>
          <Named className="lg:col-span-6" name={t('Sous pression', 'Under pressure')} who={t('Pour le pilote et le chef d’opération hyperbare.', 'For the driver and the hyperbaric operations leader.')}>
            <Plate src="/colosse/v2/5-hyperbare-day.webp" alt={t('Sous pression : la roue bloquée, le profil de pression, l’heure de sortie au plus tard, l’équipe de trois', 'Under pressure: the locked wheel, the pressure profile, the latest exit time, the crew of three')} />
          {!study && <Crop className="mt-3 lg:hidden" src="/colosse/v2/5-hyperbare-day.webp" alt={t('Détail : l’heure de sortie au plus tard et l’équipe', 'Detail: the latest exit time and the crew')} x={0.705} y={0.09} w={0.27} h={0.84} />}
          </Named>
        </div>
      </Part>

      {/* CAB MODE and the system */}
      <Part chapter={t('Le mode cabine', 'Cab mode')}>
        <Head
          say={t('La nuit, un écran blanc éblouit. Chaque écran existe aussi en sombre.', 'At night, a white screen dazzles. Every screen also exists in dark.')}
          a={<p>{t('Mêmes repères, mêmes hachures. Seule la ligne du présent passe en jaune-vert, pour rester visible du coin de l’œil.', 'Same landmarks, same hatches. Only the line of the present turns yellow-green, to stay visible out of the corner of the eye.')}</p>}
          b={study && <p>{t('Chaque couleur a un seul sens, et tout le produit change de thème sans redessiner un composant.', 'Each colour has one meaning, and the whole product changes theme without redrawing a component.')}</p>}
        />
        <figure className="pt-14 lg:pt-[10svh]">
          <Image src="/colosse/v2/tablette-jour-cabine.jpg" alt={t('La même tablette, coupée en deux : l’écran Anomalie de jour à gauche, en mode cabine à droite', 'The same tablet, split in two: the Anomaly screen by day on the left, in cab mode on the right')} width={2688} height={1792} sizes="100vw" quality={90} className="block h-auto w-full lg:max-w-[calc((100svh-16svh-56px)*1.5)]" />
        </figure>
{study && (
        <>
        <div className={`pt-14 lg:pt-[10svh] ${FIT}`}>
          <Compare
            pairs={[
              { name: t('Anomalie', 'Anomaly'), day: '/colosse/v2/2-anomalie-day.webp', night: '/colosse/v2/2-anomalie-cab.webp', alt: t('Anomalie', 'Anomaly') },
              { name: t('Pilotage', 'Driving'), day: '/colosse/v2/1-pilotage-day.webp', night: '/colosse/v2/1-pilotage-cab.webp', alt: t('Pilotage', 'Driving') },
            ]}
          />
        </div>
        <div className="pt-10 lg:pt-[6svh]">
          <Why label={t('Le système : tokens, couleurs, commandes', 'The system: tokens, colours, controls')} className={FT} inner="pt-4">
            <ColosseSystem />
          </Why>
        </div>
        </>
)}
      </Part>

      {/* THE PROTOTYPE */}
      <Part chapter={t('Le prototype', 'The prototype')}>
        <Head
          say={t('Le prototype se pilote : avancer, décider face au vide, passer la main au matin.', 'The prototype can be driven: move forward, decide about the void, hand over in the morning.')}
          a={
            <p>
              <a href="/colosse/prototype/index.html" className="px-quiet text-[#0a0a0a] underline decoration-black/25 underline-offset-[3px] hover:decoration-black">
                {t('Ouvrir le prototype en plein écran', 'Open the prototype full screen')}
              </a>
              <span className="lg:hidden"> {t('(à essayer sur ordinateur)', '(try it on a computer)')}</span>
            </p>
          }
        />
        <div className="pt-14 lg:pt-[10svh]">
          <div className="lg:hidden">
            <video src="/colosse/colosse-prototype-v2.mp4" width={1622} height={1208} muted loop playsInline autoPlay preload="metadata" className="block h-auto w-full" aria-label={t('Vidéo du prototype : la machine détecte le vide, le pilote choisit l’option A, puis la relève du matin', 'Prototype video: the machine detects the void, the driver picks option A, then the morning handover')} />
          </div>
          <div className="hidden bg-[#f1f1ef] p-[2.2%] lg:block lg:max-w-[calc((100svh-16svh-56px)*1.7778)]">
            <div className="aspect-[16/9] w-full">
              <iframe src="/colosse/prototype/index.html" title={t('Prototype Colosse', 'Colosse prototype')} className="h-full w-full border-0" loading="lazy" />
            </div>
          </div>
        </div>
      </Part>

      {study ? (
        <>
      {/* DECISIONS: what was kept, what was rejected, why, and what it costs */}
      <Part chapter={t('Décisions', 'Decisions')}>
        <div className={FT}>
          <div className={`${G} hidden pb-3 text-black/60 lg:grid`}>
            {DHEAD.map((h) => (
              <span key={h} className="lg:col-span-3">
                {h}
              </span>
            ))}
          </div>
          {decisions.map((d) => (
            <div key={d.k} className={`${G} gap-y-2 py-5 lg:py-[2.4svh]`}>
              <p className={`${READ} max-w-[18ch] text-[#0a0a0a] lg:col-span-3 lg:pr-4`}>{d.k}</p>
              {[d.no, d.why, d.cost].map((x, i) => (
                <p key={i} className={`max-w-[440px] lg:col-span-3 lg:pr-6 ${i ? 'text-black/70' : 'text-black/60'}`}>
                  <span className="text-black/60 lg:hidden">
                    {DHEAD[i + 1]}
                    {t(' : ', ': ')}
                  </span>
                  {x}
                </p>
              ))}
            </div>
          ))}
        </div>
      </Part>

      {/* WHAT COMES NEXT: the first test, and three bets */}
      <Part chapter={t('La suite', 'What’s next')}>
        <Head
          say={t('Premier test : la relève seule, sur une tablette, sans toucher à la conduite.', 'First test: the handover alone, on a tablet, without touching the driving.')}
          a={<p>{t('Le pilotage d’un tunnelier est un système certifié que personne ne remplace par un prototype. La première version lit les données que la machine enregistre déjà et les dessine le long du tunnel : elle se livre sans rien modifier, et elle teste le langage de la coupe en grandeur réelle.', 'A TBM’s control system is certified and nobody replaces it with a prototype. The first version reads the data the machine already records and draws it along the tunnel: it ships without changing anything, and tests the section language at full scale.')}</p>}
          b={<p>{t('Prochaine étape : confronter le prototype à des équipes de chantier. Si c’est votre métier, écrivez-moi.', 'Next step: put the prototype in front of site crews. If this is your job, write to me.')}</p>}
        />
        <Rows
          sep={t(' : ', ': ')}
          head={[t('Trois paris', 'Three bets'), t('Ce que j’observerais', 'What I would watch'), t('Ce qui changerait la conception', 'What would change the design')]}
          rows={bets.map((x) => ({ k: x.h, a: x.o, b: x.w }))}
        />
      </Part>

      <Colophon
        numbered
        sources={sources}
        notes={[
          [t('Normes citées', 'Standards cited'), <p key="n">{t('ANSI/ISA-101.01 (interfaces de supervision industrielle), EEMUA 191 (gestion des alarmes), Endsley 1995 (conscience de la situation).', 'ANSI/ISA-101.01 (industrial supervision interfaces), EEMUA 191 (alarm management), Endsley 1995 (situation awareness).')}</p>],
          [t('Scénario', 'Scenario'), <p key="s">{t('Le tunnelier Ysée, le tronçon, l’école et le vide sont fictifs. Les ordres de grandeur viennent de documents publics ; les écrans, les seuils et le scénario sont des choix de conception.', 'The Ysée machine, the stretch, the school and the void are fictional. The orders of magnitude come from public documents; the screens, thresholds and scenario are design choices.')}</p>],
          [t('Images', 'Images'), <p key="i">{t('Les mises en situation sur tablette sont des photos générées, où l’écran réel de Colosse est incrusté. Le sol de la planche est une image de concept.', 'The tablet scenes are generated photos with the real Colosse screen composited in. The ground of the plate is a concept image.')}</p>],
        ]}
      />
        </>
      ) : (
        <Part chapter={t('La suite', 'What’s next')}>
          <div className={`${G} items-start gap-y-8`}>
            <p className={`${SAY} max-w-[22ch] lg:col-span-5`}>{t('Premier test : la relève seule, sur une tablette, sans toucher à la conduite.', 'First test: the handover alone, on a tablet, without touching the driving.')}</p>
            <Txt className="lg:col-span-3 lg:col-start-7">
              <p>{t('Rien n’a été mesuré ni testé avec des équipes de chantier.', 'Nothing has been measured or tested with site crews.')}</p>
              <p>{t('Le tunnelier Ysée, le tronçon, l’école et le vide sont fictifs. Les ordres de grandeur viennent de documents publics ; les écrans, les seuils et le scénario sont des choix de conception.', 'The Ysée machine, the stretch, the school and the void are fictional. The orders of magnitude come from public documents; the screens, thresholds and scenario are design choices.')}</p>
              <p>{t('Les mises en situation sur tablette sont des photos générées, où l’écran réel de Colosse est incrusté. Le sol de la planche est une image de concept.', 'The tablet scenes are generated photos with the real Colosse screen composited in. The ground of the plate is a concept image.')}</p>
            </Txt>
            <Txt className={T10}>
              <p>
                <button type="button" onClick={() => set(true)} className="px-quiet text-left text-[#0a0a0a] underline decoration-black/25 underline-offset-[3px] hover:decoration-black">
                  {t('Lire l’étude complète, avec les décisions et les sources', 'Read the full study, with the decisions and the sources')}
                </button>
              </p>
            </Txt>
          </div>
        </Part>
      )}

      <div className="h-24 md:h-[16vh]" />
      <NextProject path="/colosse" whole />
    </main>
  );
}
