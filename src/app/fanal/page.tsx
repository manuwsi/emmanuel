'use client';

import { ReactNode } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import Header from '@/components/Header';
import NextProject from '@/components/dot/NextProject';
import DotText from '@/components/dot/DotText';
import { FT } from '@/components/project/ProjectPage';
import { useT } from '@/components/i18n';
import { ReadingLine, ReadingProvider, ReadingSwitch, Why } from '@/components/proxy/Reading';
import TimeScrub from '@/components/fanal/TimeScrub';
import '@/components/proxy/proto.css';

type T = <V,>(fr: V, en: V) => V;

const GRID = 'grid grid-cols-1 gap-x-3 md:grid-cols-12';
const H = 'text-[24px] font-medium leading-[1.14] tracking-[-0.03em] md:text-[clamp(30px,1.56vw,40px)] md:leading-[1.12]';
const HX = 'text-[26px] font-medium leading-[1.12] tracking-[-0.03em] md:text-[clamp(38px,2.6vw,64px)] md:leading-[1.06] md:tracking-[-0.035em]';
/** Fanal's night: the brand's own black, a touch warmer than the folio's ink. */
const NIGHT = '#0B0C10';
const SCREEN = { w: 1170, h: 2532 };

function Note({ label, lede, more, children, dark = false, className = '' }: { label: string; lede?: string; more?: string; children?: ReactNode; dark?: boolean; className?: string }) {
  return (
    <div className={`${FT} ${className}`}>
      <h3 className={dark ? 'text-white/55' : 'text-black/60'}>
        <DotText text={label} play="view" />
      </h3>
      {lede && <p className="mt-3 max-w-[38ch] font-medium">{lede}</p>}
      {children && (
        <Why label={more} className={`mt-3 max-w-[440px] ${dark ? 'text-white/70 [&_.px-fold-btn]:text-white/55 [&_.px-fold-btn:hover]:text-white' : 'text-black/70'}`}>
          {children}
        </Why>
      )}
    </div>
  );
}

/** The night: edge to edge, with its own ink under the breadcrumb. */
function Night({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section data-top-dark className={`relative -mx-2 px-2 text-[#F4EBDD] md:-mx-3 md:px-3 ${className}`} style={{ background: NIGHT }}>
      {children}
    </section>
  );
}

type Src = { src: string; w: number; h: number };
function Pic({ src, alt, w, h, sizes, m, cap = false, className = '', priority = false }: { src: string; alt: string; w: number; h: number; sizes: string; m?: Src; cap?: boolean; className?: string; priority?: boolean }) {
  const style = cap ? ({ ['--w' as string]: w } as React.CSSProperties) : undefined;
  const cls = `block h-auto w-full ${cap ? 'pause-cap' : ''} ${className}`;
  return (
    <>
      {m && <Image src={m.src} alt={alt} width={m.w} height={m.h} sizes="100vw" quality={88} priority={priority} className={`${cls} md:hidden`} />}
      <Image src={src} alt={alt} width={w} height={h} sizes={sizes} quality={88} priority={priority} style={style} className={`${cls} ${m ? 'max-md:hidden' : ''}`} />
    </>
  );
}

function Cap({ children, dark = false, className = '' }: { children: ReactNode; dark?: boolean; className?: string }) {
  return <p className={`${FT} mt-3 max-w-[460px] ${dark ? 'text-white/55' : 'text-black/60'} ${className}`}>{children}</p>;
}

/** A phone screen at reading size, corners of the device, nothing else. */
function Phone({ n, alt, cap, sizes = '(max-width: 768px) 50vw, 22vw' }: { n: number; alt: string; cap: string; sizes?: string }) {
  return (
    <figure>
      <div className="overflow-hidden rounded-[22px] md:rounded-[30px]">
        <Image src={`/fanal/s${n}.jpg`} alt={alt} width={SCREEN.w} height={SCREEN.h} sizes={sizes} quality={88} className="block h-auto w-full" />
      </div>
      <Cap className="max-w-[300px]">{cap}</Cap>
    </figure>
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
  const sim = t('Données simulées', 'Simulated data');

  const facts = [
    [t('Année', 'Year'), '2026'],
    [t('Contexte', 'Context'), t('Projet personnel, concept', 'Personal project, concept')],
    [t('Rôle', 'Role'), t('Concept, UX/UI, identité, direction artistique', 'Concept, UX/UI, identity, art direction')],
    [t('Outils', 'Tools'), t('Python (simulation), Blender, HTML/Canvas, avec Claude', 'Python (simulation), Blender, HTML/Canvas, with Claude')],
  ];

  const tests = [
    {
      q: t('Un proche reste-t-il calme quand l’app annonce une panne de poste ?', 'Does a relative stay calm when the app announces a station outage?'),
      o: t('Des accompagnants pendant une vraie nuit de course, avec et sans le message « silence attendu » : les appels et messages envoyés à l’organisation.', 'Crews during a real race night, with and without the “expected silence” message: calls and messages sent to the organisers.'),
      w: t('Si les appels ne baissent pas quand le message est là.', 'If calls do not drop when the message is there.'),
    },
    {
      q: t('Une fenêtre d’arrivée se lit-elle à 2 h du matin ?', 'Can an arrival window be read at 2 a.m.?'),
      o: t('Des coureurs en sortie de nuit, l’écran verrouillé en un coup d’œil, gants aux mains : ce qu’ils en retiennent une minute après.', 'Runners on a night outing, a glance at the lock screen, gloves on: what they remember a minute later.'),
      w: t('S’ils prennent la marge pour le temps qu’il leur reste jusqu’à l’arrivée.', 'If they read the margin as the time left to the finish.'),
    },
    {
      q: t('Le poste de course fait-il confiance au tri des silences ?', 'Does race control trust the sorting of silences?'),
      o: t('Rejouer avec un directeur de course les pointages d’une nuit passée, écran Fanal à côté de son outil habituel.', 'Replay a past night’s timing data with a race director, the Fanal screen beside his usual tool.'),
      w: t('S’il rappelle quand même chaque dossard silencieux.', 'If he still calls every silent bib.'),
    },
  ];

  return (
    <main className="px-page relative block min-h-screen w-full overflow-x-clip bg-white font-sans text-[#0a0a0a]">
      <Header crumb="FANAL" />
      <ReadingSwitch />
      <noscript>
        <style>{'.px-fold{grid-template-rows:1fr}.px-fold>[data-fold-in]{visibility:visible;-webkit-mask-image:none;mask-image:none}'}</style>
      </noscript>

      <div className="px-2 md:px-3">
        {/* OPENING — the ridge at night, a string of headlamps */}
        <Night className="pb-16 pt-[72px] md:min-h-[100svh] md:pb-[8vh] md:pt-[78px]">
          <div className={`${GRID} gap-y-10 md:min-h-[calc(100svh-78px-8vh)] md:content-end`}>
            <div className="md:col-span-4 md:self-end md:pr-6 xl:col-span-3">
              <h1 className="text-[76px] font-medium leading-[0.86] tracking-[-0.05em] md:text-[clamp(80px,8.2vw,132px)]">
                <DotText text="FANAL" play="intro" />
              </h1>
              <p className={`${FT} mt-5 text-white/55`}>{t('Suivre un ultra-trail de nuit, quand le réseau coupe', 'Following a mountain ultra at night, when the network drops')}</p>
              <p className={`${H} mt-7 max-w-[15em]`}>{t('Un coureur, c’est un dernier point sûr, et tout ce qu’il a pu faire depuis.', 'A runner is a last sure point, and everything he may have done since.')}</p>
              <dl className={`${FT} mt-9 grid max-w-[340px] grid-cols-2 gap-x-3 gap-y-4`}>
                {facts.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-white/55">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <figure className="md:col-span-8 md:col-start-5 md:self-end xl:col-span-9 xl:col-start-4">
              <Pic priority src="/fanal/opening.jpg" m={{ src: '/fanal/m-opening.jpg', w: 1080, h: 1350 }} alt={t('Une file de frontales serpente sur une crête, de nuit', 'A string of headlamps winding up a ridge at night')} w={2400} h={1013} sizes="(max-width: 768px) 100vw, 75vw" />
              <Cap dark className="md:ml-auto md:text-right">{t('Rendu 3D sur un relief réel · course et coureurs fictifs.', '3D render on real terrain · fictional race and runners.')}</Cap>
            </figure>
          </div>
        </Night>

        {/* IN SHORT — the thirty-second read */}
        <section className={`${GRID} gap-y-8 pt-24 md:pt-[18vh] ${FT}`}>
          <div className="text-black/70 md:col-span-5 md:pr-6">
            <p className="max-w-[600px]">
              {t('Fanal tient en trois pièces : l’écran du poste de course, une app pour le coureur, une app pour ses proches. La course, l’Ultra des Vaurzes, est inventée : 80 km, 6 490 m de dénivelé, départ à 21 h. Plus bas, on peut faire défiler la nuit d’un coureur.', 'Fanal comes in three pieces: the race control screen, an app for the runner, an app for the people following him. The race, the Ultra des Vaurzes, is invented: 80 km, 6,490 m of climbing, start at 9 p.m. Further down, you can scrub through one runner’s night.')}
            </p>
            <Why label={t('D’où viennent les données', 'Where the data comes from')} className="mt-3">
              <p>{t('Tous les chiffres viennent d’une simulation : 612 coureurs au départ, leurs allures, leurs pointages, un poste qui perd son réseau à 01:58. Les lieux, les noms et les horaires sont fictifs.', 'Every figure comes from a simulation: 612 starters, their paces, their check-ins, a station that loses its network at 01:58. Places, names and times are fictional.')}</p>
              <p>{t('Le relief, lui, est réel : un modèle de terrain du Svalbard, exagéré en hauteur. Pas encore de test avec des coureurs ni avec une organisation.', 'The terrain is real: an elevation model of Svalbard, exaggerated in height. No testing yet with runners or with an organiser.')}</p>
            </Why>
          </div>
          <ReadingLine className="text-black/60 md:col-span-3 md:col-start-10 md:text-right" />
          <div className="order-first grid grid-cols-1 gap-x-3 gap-y-9 md:col-span-12 md:mb-[4vh] xl:grid-cols-12">
            <p className="max-w-[46ch] text-[19px] font-medium leading-[1.3] tracking-[-0.02em] [text-wrap:pretty] md:text-[clamp(19px,1.5vw,26px)] xl:col-span-6 xl:col-start-7">
              {t('Sur un ultra en montagne, on suit les coureurs par les postes où ils pointent et, parfois, par le GPS de leur téléphone. Entre deux postes, ou quand le réseau tombe, un coureur se fige à l’écran. Fanal montre plutôt où il peut être, et dit d’où vient chaque information.', 'On a mountain ultra, runners are followed through the stations where they check in and, sometimes, through their phone’s GPS. Between two stations, or when the network drops, a runner freezes on screen. Fanal shows where he may be instead, and says where each piece of information comes from.')}
            </p>
          </div>
        </section>

        {/* 01 — THE PROBLEM */}
        <section className={`${GRID} gap-y-8 pt-24 md:pt-[20vh]`}>
          <p className={`${HX} max-w-[19ch] md:col-span-8 md:col-start-5 md:row-start-1`}>{t('Un coureur peut disparaître des écrans pendant une heure, et aller très bien.', 'A runner can vanish from the screens for an hour and be perfectly fine.')}</p>
          <Note label={t('Le problème', 'The problem')} more={t('Ce que j’ai lu', 'What I read')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]">
            <p>{t('Sur l’UTMB, LiveTrail estime les heures de passage à partir des points de pointage, et montre aux organisateurs le flux des coureurs sur le parcours. u-Trail décrit ce suivi comme des couches qui doivent toutes marcher ensemble : pointages, positions GPS, transmission depuis le terrain, réseau mobile, synchronisation.', 'At UTMB, LiveTrail estimates passing times from the timing points, and shows organisers the flow of runners along the course. u-Trail describes this tracking as layers that all have to work together: check-ins, GPS positions, transmission from the field, mobile network, synchronisation.')}</p>
            <p>{t('Quand une couche lâche, ça se voit : pendant l’OCC 2026, le suivi a affiché quelques minutes un classement incohérent et des coureurs en « point inconnu ».', 'When one layer fails, it shows: during the 2026 OCC, the tracker showed an inconsistent ranking for a few minutes, with runners marked “unknown point”.')}</p>
            <p>{t('Mon hypothèse, à vérifier : à l’écran, un coureur qui n’a pas pointé depuis une heure ressemble à un coureur arrêté, et c’est ce silence qui inquiète, côté famille comme côté poste.', 'My hypothesis, still to check: on screen, a runner who has not checked in for an hour looks like a runner who has stopped, and that silence is what worries people, for families and race control alike.')}</p>
          </Note>
        </section>
        <Night className="mt-12 md:mt-[10vh]">
          <figure>
            <Pic cap src="/fanal/blue.jpg" alt={t('La même crête à l’heure bleue : les frontales s’espacent', 'The same ridge at blue hour: the headlamps thin out')} w={1800} h={760} sizes="100vw" />
            <Cap dark className="pb-6 md:pb-8">{t('04:30 · chaque point lumineux est une frontale. Rendu 3D, coureurs simulés.', '04:30 · each point of light is a headlamp. 3D render, simulated runners.')}</Cap>
          </figure>
        </Night>

        {/* 02 — THE IDEA */}
        <section className={`${GRID} gap-y-8 pt-24 md:pt-[20vh]`}>
          <p className={`${HX} max-w-[18ch] md:col-span-8 md:col-start-5 md:row-start-1`}>{t('Un point sûr, et une zone qui s’élargit avec le silence.', 'A sure point, and a zone that widens with the silence.')}</p>
          <Note label={t('L’idée', 'The idea')} more={t('Trois sources, trois signes', 'Three sources, three signs')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]">
            <p>{t('Fanal croise trois sources. Le pointage à un poste : officiel, dessiné en carré. La position du téléphone quand il capte : exacte mais intermittente, dessinée en point. Entre les deux, une estimation, dessinée en faisceau de points qui s’écarte avec le temps.', 'Fanal combines three sources. A check-in at a station: official, drawn as a square. The phone’s position when it has a signal: exact but intermittent, drawn as a dot. Between them, an estimate, drawn as a beam of dots that spreads with time.')}</p>
            <p>{t('La marque reprend ce faisceau. Un fanal est la lanterne qu’on accroche pour être vu de loin : ici, c’est une source de lumière dont les rayons se dispersent.', 'The brand takes up that beam. A fanal is the lantern hung up to be seen from afar: here, a light source whose rays scatter.')}</p>
          </Note>
        </section>
        <Night className="mt-12 py-10 md:mt-[10vh] md:py-[8vh]">
          <figure className="mx-auto max-w-[1600px]">
            <Pic src="/fanal/construction.jpg" m={{ src: '/fanal/m-construction.jpg', w: 1400, h: 1032 }} alt={t('Planche de construction du signe Fanal : un point source et des colonnes de points', 'Construction sheet of the Fanal mark: a source point and columns of dots')} w={2400} h={1500} sizes="100vw" />
            <Cap dark>{t('Le signe : chaque colonne s’écarte de la précédente comme la racine carrée du temps écoulé.', 'The mark: each column spreads from the previous one like the square root of elapsed time.')}</Cap>
          </figure>
        </Night>

        {/* 03 — RACE CONTROL */}
        <section className={`${GRID} gap-y-8 pt-24 md:pt-[20vh]`}>
          <p className={`${HX} max-w-[20ch] md:col-span-8 md:col-start-5 md:row-start-1`}>{t('À 02:14, 161 coureurs n’ont rien envoyé depuis 90 minutes. Trois demandent un appel.', 'At 02:14, 161 runners have sent nothing for 90 minutes. Three need a call.')}</p>
          <Note label={t('Le poste de course', 'Race control')} more={t('Le tri des silences', 'Sorting the silences')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]">
            <p>{t('L’écran trie les silences au lieu de les additionner. 102 coureurs sont autour des Granges, dont le poste a perdu son réseau à 01:58. 38 sont dans la montée, où l’on avance lentement. 18 ne sont pas encore au Refuge du Lac. Il en reste 3 que rien n’explique : ils remontent en tête, avec l’heure à laquelle on les attendait.', 'The screen sorts the silences instead of adding them up. 102 runners are around Les Granges, whose station lost its network at 01:58. 38 are on the climb, where progress is slow. 18 have not reached Refuge du Lac yet. That leaves 3 that nothing explains: they rise to the top, with the time they were expected.')}</p>
            <p>{t('Sur la carte, chaque zone probable est une lueur. Plus elle est large, plus le silence est long.', 'On the map, each probable zone is a glow. The wider it is, the longer the silence.')}</p>
          </Note>
          <figure className="md:col-span-12 md:pt-[6vh]">
            <Pic src="/fanal/control.jpg" m={{ src: '/fanal/m-control.jpg', w: 1400, h: 1521 }} alt={t('Écran du poste de course à 02:14 : carte de nuit, lueurs des zones probables, trois dossards à vérifier', 'Race control screen at 02:14: night map, glows of probable zones, three bibs to check')} w={3200} h={2000} sizes="100vw" />
            <Cap>{t('L’écran du poste de course à 02:14.', 'The race control screen at 02:14.')} {sim}.</Cap>
          </figure>
        </section>

        {/* 04 — THE NIGHT, MINUTE BY MINUTE */}
        <Night className="mt-24 py-16 md:mt-[18vh] md:py-[12vh]">
          <div className={`${GRID} gap-y-8`}>
            <Note dark label={t('Le silence, minute par minute', 'Silence, minute by minute')} lede={t('Faites défiler la nuit de Malo, de 01:50 à 03:50.', 'Scrub through Malo’s night, from 01:50 to 03:50.')} more={t('La règle de la zone', 'The rule of the zone')} className="md:col-span-3">
              <p>{t('La zone part du dernier point sûr. Son début suit l’allure la plus lente qu’on puisse lui prêter, pauses comprises ; sa fin, la plus rapide.', 'The zone starts at the last sure point. Its start follows the slowest pace he could plausibly have, stops included; its end, the fastest.')}</p>
              <p>{t('Un poste en ligne la borne : s’il ne l’a pas vu, il ne l’a pas dépassé. Un poste hors ligne ne borne plus rien, et la zone peut passer au-delà.', 'An online station bounds it: if it has not seen him, he has not passed it. An offline station bounds nothing, and the zone can run past it.')}</p>
            </Note>
            <div className="md:col-span-9">
              <TimeScrub t={t} />
            </div>
          </div>
        </Night>

        {/* 05 — TWO PHONES */}
        <section className={`${GRID} gap-y-8 pt-24 md:pt-[20vh]`}>
          <p className={`${HX} max-w-[19ch] md:col-span-8 md:col-start-5 md:row-start-1`}>{t('Le coureur a besoin de sa marge. Inès a besoin de comprendre le silence.', 'The runner needs his margin. Inès needs to understand the silence.')}</p>
          <Note label={t('Deux téléphones', 'Two phones')} more={t('Qui sait quoi, et quand', 'Who knows what, and when')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]">
            <p>{t('Le coureur connaît sa position : son GPS la lui donne. Ce qu’il ignore, c’est l’heure à laquelle il atteindra le prochain poste et la marge qu’il garde sur la barrière horaire. L’app la calcule sur le téléphone, sans réseau.', 'The runner knows where he is: his GPS tells him. What he does not know is when he will reach the next station and how much margin he keeps on the cut-off. The app works it out on the phone, without a network.')}</p>
            <p>{t('Inès ne voit Malo qu’à travers les postes et les rares signaux de son téléphone. Son app explique chaque silence, et lui dit quand partir pour le retrouver.', 'Inès only sees Malo through the stations and the rare signals from his phone. Her app explains each silence, and tells her when to leave to meet him.')}</p>
          </Note>
        </section>
        <Night className="mt-12 py-10 md:mt-[10vh] md:py-[8vh]">
          <figure className="mx-auto max-w-[1600px]">
            <Pic src="/fanal/logic.jpg" m={{ src: '/fanal/m-logic.jpg', w: 1400, h: 1320 }} alt={t('Frise de la nuit : le téléphone de Malo, les postes, le téléphone d’Inès, et les informations qui passent de l’un à l’autre', 'Timeline of the night: Malo’s phone, the stations, Inès’s phone, and the information passing between them')} w={3200} h={2000} sizes="100vw" />
            <Cap dark>{t('Le passage de 02:44 aux Granges n’arrive chez Inès qu’à 03:20, quand le poste retrouve son réseau.', 'The 02:44 passage at Les Granges only reaches Inès at 03:20, when the station gets its network back.')} {sim}.</Cap>
          </figure>
        </Night>

        {/* the runner */}
        <section className={`${GRID} gap-y-8 pt-20 md:pt-[14vh]`}>
          <Note label={t('Le coureur', 'The runner')} lede={t('Tout ce qui compte se lit d’un coup d’œil, gants aux mains.', 'Everything that matters reads at a glance, gloves on.')} className="md:col-span-3" />
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:col-span-9 md:grid-cols-3">
            <Phone n={7} sizes="(max-width: 768px) 50vw, 25vw" alt={t('Écran Avant la nuit : le matériel obligatoire et la partie du parcours de nuit', 'Before the night screen: mandatory kit and the night section of the course')} cap={t('Avant le départ : le matériel obligatoire, et la part du parcours qui se fera à la frontale.', 'Before the start: the mandatory kit, and the part of the course run by headlamp.')} />
            <Phone n={1} sizes="(max-width: 768px) 50vw, 25vw" alt={t('Écran Course : Les Granges dans 2,9 km, arrivée entre 02:38 et 02:52, barrière horaire à 05:15', 'Race screen: Les Granges in 2.9 km, arrival between 02:38 and 02:52, cut-off at 05:15')} cap={t('La course : la fenêtre d’arrivée au prochain poste, et la marge sur la barrière horaire.', 'The race: the arrival window at the next station, and the margin on the cut-off.')} />
            <Phone n={4} sizes="(max-width: 768px) 50vw, 25vw" alt={t('Écran verrouillé avec l’activité en direct de Fanal', 'Lock screen with Fanal’s live activity')} cap={t('Sur l’écran verrouillé, sans déverrouiller sur une crête.', 'On the lock screen, without unlocking on a ridge.')} />
            <Phone n={2} sizes="(max-width: 768px) 50vw, 25vw" alt={t('Écran Frontale : environ 35 minutes de batterie, changement aux Granges', 'Lamp screen: about 35 minutes of battery, swap at Les Granges')} cap={t('La frontale : une estimation tirée de sa notice, puisque le téléphone ne peut pas lire la batterie.', 'The lamp: an estimate from its rated runtime, since the phone cannot read the battery.')} />
            <Phone n={3} sizes="(max-width: 768px) 50vw, 25vw" alt={t('Écran Abandon : marcher jusqu’aux Granges, prévenir le poste et Inès', 'Stopping screen: walk to Les Granges, tell race control and Inès')} cap={t('Abandonner : la marche jusqu’au poste le plus proche, et un message qui part dès le retour du réseau.', 'Stopping: the walk to the nearest station, and a message that goes out as soon as the network is back.')} />
            <Phone n={8} sizes="(max-width: 768px) 50vw, 25vw" alt={t('Écran Votre nuit : 21 h 56 et le tracé sur le relief', 'Your night screen: 21 h 56 and the track on the relief')} cap={t('Après l’arrivée : la nuit entière sur une page.', 'After the finish: the whole night on one page.')} />
          </div>
        </section>

        {/* the crew */}
        <section className={`${GRID} gap-y-8 pt-20 md:pt-[14vh]`}>
          <Note label="Inès" lede={t('Elle suit Malo depuis la vallée, et doit le retrouver au matin.', 'She follows Malo from the valley, and has to meet him in the morning.')} className="md:col-span-3" />
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:col-span-9 md:grid-cols-3">
            <Phone n={5} sizes="(max-width: 768px) 50vw, 25vw" alt={t('Écran Malo : probablement entre le km 20,4 et le km 21,7, silence expliqué par la panne des Granges', 'Malo screen: probably between km 20.4 and 21.7, silence explained by the Les Granges outage')} cap={t('Le silence expliqué : la zone probable, et la raison pour laquelle rien n’arrive.', 'The silence explained: the probable zone, and why nothing is coming in.')} />
            <Phone n={6} sizes="(max-width: 768px) 50vw, 25vw" alt={t('Écran Rendez-vous : partir à 06:20 pour La Combe', 'Meet screen: leave at 06:20 for La Combe')} cap={t('Quand partir : l’heure de départ, calculée à rebours depuis sa fenêtre d’arrivée.', 'When to leave: the departure time, worked back from his arrival window.')} />
          </div>
        </section>

        {/* 06 — THE BIB */}
        <section className={`${GRID} gap-y-8 pt-24 md:pt-[20vh]`}>
          <p className={`${HX} max-w-[17ch] md:col-span-8 md:col-start-5 md:row-start-1`}>{t('Les barrières horaires voyagent avec lui.', 'The cut-offs travel with him.')}</p>
          <Note label={t('Le dossard', 'The bib')} more={t('Ce qu’il porte', 'What it carries')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]">
            <p>{t('Le dossard porte le profil de la course et la barrière horaire de chaque poste : sans téléphone, le coureur sait encore où il doit être, et quand. Le faisceau à côté du numéro est le même signe qu’à l’écran.', 'The bib carries the course profile and the cut-off at each station: without a phone, the runner still knows where he has to be, and when. The beam next to the number is the same sign as on screen.')}</p>
          </Note>
          <figure className="md:col-span-8 md:col-start-1 md:pt-[6vh]">
            <Pic className="outline outline-1 -outline-offset-1 outline-black/10" src="/fanal/bib.jpg" alt={t('Dossard 0427 de l’Ultra des Vaurzes, avec le profil et les barrières horaires', 'Bib 0427 for the Ultra des Vaurzes, with the profile and cut-offs')} w={2100} h={1480} sizes="(max-width: 768px) 100vw, 66vw" />
          </figure>
          <figure className="md:col-span-3 md:col-start-10 md:self-end">
            <Pic cap src="/fanal/bib-detail.jpg" alt={t('Détail du dossard imprimé, le faisceau de points', 'Detail of the printed bib, the beam of dots')} w={940} h={1119} sizes="(max-width: 768px) 100vw, 25vw" />
            <Cap>{t('Rendu 3D du dossard imprimé.', '3D render of the printed bib.')}</Cap>
          </figure>
        </section>

        {/* 07 — AFTER THE NIGHT */}
        <section className={`${GRID} gap-y-8 pt-24 md:pt-[20vh]`}>
          <p className={`${HX} max-w-[17ch] md:col-span-8 md:col-start-5 md:row-start-1`}>{t('Au matin, toute la nuit tient sur une page.', 'In the morning, the whole night fits on one page.')}</p>
          <Note label={t('Le poster', 'The poster')} more={t('Comment il se compose', 'How it is drawn')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]">
            <p>{t('Après l’arrivée, l’app compose la nuit du coureur sur le relief : chaque gros point est un poste qui l’a vu, et entre deux postes, le faisceau de tout ce qu’il a pu faire. On peut l’imprimer.', 'After the finish, the app draws the runner’s night on the relief: each big dot is a station that saw him, and between two stations, the beam of everything he may have done. It can be printed.')}</p>
          </Note>
        </section>
        <Night className="mt-12 py-12 md:mt-[10vh] md:py-[10vh]">
          <div className={`${GRID} gap-y-8`}>
            <figure className="md:col-span-7">
              <Pic cap src="/fanal/dawn.jpg" alt={t('La crête au lever du jour, les frontales éteintes', 'The ridge at daybreak, headlamps off')} w={1800} h={760} sizes="(max-width: 768px) 100vw, 58vw" />
              <Cap dark>{t('06:50 · le jour se lève, les frontales s’éteignent. Rendu 3D.', '06:50 · day breaks, the headlamps go out. 3D render.')}</Cap>
            </figure>
            <figure className="md:col-span-4 md:col-start-9">
              <Pic cap src="/fanal/poster.jpg" alt={t('Poster de la nuit de Malo : 21 h 56 et son tracé sur le relief', 'Poster of Malo’s night: 21 h 56 and his track on the relief')} w={1600} h={2240} sizes="(max-width: 768px) 100vw, 33vw" />
              <Cap dark>{t('Le poster de Malo.', 'Malo’s poster.')} {sim}.</Cap>
            </figure>
          </div>
        </Night>

        {/* 08 — IN HINDSIGHT */}
        <section className={`${GRID} gap-y-8 pt-24 md:pt-[20vh]`}>
          <p className={`${HX} max-w-[18ch] md:col-span-8 md:col-start-5 md:row-start-1`}>{t('Rien de tout ça n’a encore vécu une vraie nuit de course.', 'None of this has lived through a real race night yet.')}</p>
          <Note label={t('Avec du recul', 'In hindsight')} lede={t('Ce que je testerais en premier.', 'What I would test first.')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]" />
          <div className={`${FT} md:col-span-8 md:col-start-5`}>
            <div className="hidden grid-cols-8 gap-x-3 pb-2 text-black/60 lg:grid">
              <span className="col-span-3">{t('La question', 'The question')}</span>
              <span className="col-span-3">{t('J’observerais', 'I would watch')}</span>
              <span className="col-span-2">{t('Me donnerait tort', 'Would prove me wrong')}</span>
            </div>
            {tests.map((x) => (
              <div key={x.q} className="border-t border-[#dcdfe2] py-4 lg:grid lg:grid-cols-8 lg:gap-x-3">
                <p className="font-medium lg:col-span-3 lg:pr-4">{x.q}</p>
                <p className="text-black/70 max-lg:mt-1 lg:col-span-3 lg:pr-4"><span className="text-black/50 lg:hidden">{t('J’observerais : ', 'I would watch: ')}</span>{x.o}</p>
                <p className="text-black/70 max-lg:mt-1 lg:col-span-2"><span className="text-black/50 lg:hidden">{t('Me donnerait tort : ', 'Would prove me wrong: ')}</span>{x.w}</p>
              </div>
            ))}
            <p className="border-t border-[#dcdfe2] pt-4 text-black/70">
              {t('Limites connues. Le message d’abandon part par SMS quand les données ne passent plus, mais un SMS demande quand même un peu de réseau. Je n’ai pas vérifié qu’une app puisse passer par la messagerie satellite des téléphones récents. L’autonomie de la frontale est une estimation tirée de sa notice.', 'Known limits. The stopping message goes out by text when data is down, but a text still needs some network. I have not checked whether an app can use the satellite messaging of recent phones. The lamp’s runtime is an estimate from its rated figures.')}
            </p>
          </div>
          <div className={`${FT} space-y-1 border-t border-[#dcdfe2] pt-3 text-black/60 md:col-span-8 md:col-start-5 md:mt-[8vh]`}>
            <p className="text-[#0a0a0a]">{t('Données, images et sources', 'Data, pictures and sources')}</p>
            <p>{t('Course, lieux, coureurs et horaires : fictifs. Chiffres issus d’une simulation (612 coureurs).', 'Race, places, runners and times: fictional. Figures from a simulation (612 runners).')}</p>
            <p>
              {t('Relief : Terrengmodell Svalbard (S0), © Norsk Polarinstitutt, CC BY 4.0, via le dépôt xdem-data de GlacioHack ; recadré et exagéré en hauteur.', 'Terrain: Terrengmodell Svalbard (S0), © Norwegian Polar Institute, CC BY 4.0, via GlacioHack’s xdem-data repository; cropped and exaggerated in height.')}
            </p>
            <p>{t('Images : rendus 3D faits dans Blender sur ce relief, et interfaces réelles du projet.', 'Pictures: 3D renders made in Blender on this terrain, and the project’s real interfaces.')}</p>
            <p>
              {t('Sources : ', 'Sources: ')}
              <a className="px-quiet underline decoration-black/25 underline-offset-[3px] hover:decoration-black" href="https://utmb.world/fr/news/sebastien-robert-live-trail" target="_blank" rel="noreferrer">UTMB, « LiveTrail », 2025</a>
              {' · '}
              <a className="px-quiet underline decoration-black/25 underline-offset-[3px] hover:decoration-black" href="https://www2.u-trail.com/?p=547722" target="_blank" rel="noreferrer">u-Trail, UTMB Live et LiveTrail</a>
              {' · '}
              <a className="px-quiet underline decoration-black/25 underline-offset-[3px] hover:decoration-black" href="https://www2.u-trail.com/occ-2026-le-suivi-livetrail-bugue-en-pleine-finale-des-utmb-world-series/" target="_blank" rel="noreferrer">u-Trail, OCC 2026</a>
            </p>
            <p>{t('Fanal n’est affilié ni à l’UTMB ni à LiveTrail. Le nom n’a pas été vérifié comme marque.', 'Fanal is not affiliated with UTMB or LiveTrail. The name has not been checked as a trademark.')}</p>
          </div>
        </section>
      </div>

      <NextProject path={pathname} whole />
    </main>
  );
}
