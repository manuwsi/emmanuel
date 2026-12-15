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

const H = 'text-[24px] font-medium leading-[1.14] tracking-[-0.03em] md:text-[clamp(30px,1.56vw,40px)] md:leading-[1.12]';
const HX = 'text-[26px] font-medium leading-[1.12] tracking-[-0.03em] md:text-[clamp(38px,2.6vw,64px)] md:leading-[1.06] md:tracking-[-0.035em]';
/** Fanal's night: the brand's own black, a touch warmer than the folio's ink. */
const NIGHT = '#0B0C10';
const SCREEN = { w: 1170, h: 2532 };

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
  return <p className={`${FT} mt-3 max-w-[520px] ${dark ? 'text-white/55' : 'text-black/60'} ${className}`}>{children}</p>;
}

/** A phone screen at reading size, corners of the device, nothing else. */
function Phone({ n, alt, cap, sizes = '(max-width: 768px) 50vw, 25vw' }: { n: number; alt: string; cap: string; sizes?: string }) {
  return (
    <figure>
      <div className="overflow-hidden rounded-[22px] md:rounded-[30px]">
        <Image src={`/fanal/s${n}.jpg`} alt={alt} width={SCREEN.w} height={SCREEN.h} sizes={sizes} quality={88} className="block h-auto w-full" />
      </div>
      <Cap className="max-w-[300px]">{cap}</Cap>
    </figure>
  );
}


/** A chapter: one label, one title, one sentence, set in the middle of the grid and read from the left; the reasoning folds under it. */
function Chapter({ label, title, lede, more, children, dark = false, start = 'md:col-start-4' }: { label: string; title: string; lede?: string; more?: string; children?: ReactNode; dark?: boolean; start?: string }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12">
      <div className={`md:col-span-6 ${start}`}>
        <h3 className={`${FT} ${dark ? 'text-white/55' : 'text-black/55'}`}>
          <DotText text={label} play="view" />
        </h3>
        <p className={`${HX} mt-5 max-w-[19ch] [text-wrap:balance]`}>{title}</p>
        {lede && <p className={`mt-6 max-w-[52ch] text-[15px] leading-[1.55] [text-wrap:pretty] md:text-[16px] ${dark ? 'text-white/70' : 'text-black/70'}`}>{lede}</p>}
        {children && (
          <Why label={more} className={`${FT} mt-4 max-w-[52ch] ${dark ? 'text-white/65 [&_.px-fold-btn]:text-white/55 [&_.px-fold-btn:hover]:text-white' : 'text-black/65'}`}>
            {children}
          </Why>
        )}
      </div>
    </div>
  );
}

/** A column of the grid, for text that has to line up with the pictures. */
function Col({ children, span = 'md:col-span-7 md:col-start-2', className = '' }: { children: ReactNode; span?: string; className?: string }) {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-12 ${className}`}>
      <div className={span}>{children}</div>
    </div>
  );
}

/** A picture held inside the grid, seen whole with room around it. */
function Framed({ children, span = 'md:col-span-10 md:col-start-2' }: { children: ReactNode; span?: string }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12">
      <figure className={span}>{children}</figure>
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
        {/* OPENING — the race at 02:14, the whole map seen at once */}
        <Night className="pb-16 pt-[72px] md:pb-[12vh] md:pt-[96px]">
          <Framed>
            <Pic priority src="/fanal/hero.jpg" m={{ src: '/fanal/m-hero.jpg', w: 1080, h: 1350 }} alt={t('Carte de nuit du parcours à 02:14 : une lueur suit les coureurs le long du tracé', 'Night map of the course at 02:14: a glow follows the runners along the trail')} w={3200} h={2000} sizes="(max-width: 768px) 100vw, 84vw" />
            <Cap dark>{t('02:14 · chaque lueur est la zone probable d’un coureur. Relief réel, course simulée.', '02:14 · each glow is a runner’s probable zone. Real terrain, simulated race.')}</Cap>
          </Framed>
          <div className="mt-14 grid grid-cols-1 gap-y-8 md:mt-[10vh] md:grid-cols-12">
            <div className="md:col-span-4 md:col-start-2">
              <h1 className="text-[76px] font-medium leading-[0.86] tracking-[-0.05em] md:text-[clamp(88px,8.6vw,148px)]">
                <DotText text="FANAL" play="intro" />
              </h1>
              <p className={`${FT} mt-5 text-white/55`}>{t('Suivre un ultra-trail de nuit, quand le réseau coupe', 'Following a mountain ultra at night, when the network drops')}</p>
            </div>
            <div className="md:col-span-5 md:col-start-7 md:self-end">
              <p className={`${H} max-w-[20ch] [text-wrap:balance]`}>{t('Un coureur, c’est un dernier point sûr, et tout ce qu’il a pu faire depuis.', 'A runner is a last sure point, and everything he may have done since.')}</p>
              <dl className={`${FT} mt-9 grid grid-cols-2 gap-x-6 gap-y-5`}>
                {facts.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-white/55">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Night>

        {/* IN SHORT — the thirty-second read, centred */}
        <section className="pt-24 md:pt-[18vh]">
          <div className="grid grid-cols-1 md:grid-cols-12"><div className="md:col-span-7 md:col-start-4">
            <p className="max-w-[44ch] text-[20px] font-medium leading-[1.3] tracking-[-0.02em] [text-wrap:balance] md:text-[clamp(22px,1.7vw,30px)]">
              {t('Sur un ultra en montagne, on suit les coureurs par les postes où ils pointent et, parfois, par le GPS de leur téléphone. Entre deux postes, ou quand le réseau tombe, un coureur se fige à l’écran. Fanal montre où il peut être, et dit d’où vient chaque information.', 'On a mountain ultra, runners are followed through the stations where they check in and, sometimes, through their phone’s GPS. Between two stations, or when the network drops, a runner freezes on screen. Fanal shows where he may be, and says where each piece of information comes from.')}
            </p>
            <p className={`${FT} mt-8 max-w-[56ch] text-black/65`}>
              {t('Trois pièces : l’écran du poste de course, une app pour le coureur, une app pour ses proches. La course, l’Ultra des Vaurzes, est inventée : 80 km, 6 490 m de dénivelé, départ à 21 h.', 'Three pieces: the race control screen, an app for the runner, an app for the people following him. The race, the Ultra des Vaurzes, is invented: 80 km, 6,490 m of climbing, start at 9 p.m.')}
            </p>
            <Why label={t('D’où viennent les données', 'Where the data comes from')} className={`${FT} mt-3 max-w-[56ch] text-black/65`}>
              <p>{t('Tous les chiffres viennent d’une simulation : 612 coureurs au départ, leurs allures, leurs pointages, un poste qui perd son réseau à 01:58. Les lieux, les noms et les horaires sont fictifs. Le relief, lui, est réel : un modèle de terrain du Svalbard, exagéré en hauteur. Pas encore de test avec des coureurs ni avec une organisation.', 'Every figure comes from a simulation: 612 starters, their paces, their check-ins, a station that loses its network at 01:58. Places, names and times are fictional. The terrain is real: an elevation model of Svalbard, exaggerated in height. No testing yet with runners or with an organiser.')}</p>
            </Why>
            <ReadingLine className={`${FT} mt-6 max-w-[56ch] text-black/55`} />
          </div></div>
        </section>

        {/* 01 — THE PROBLEM */}
        <section className="pt-24 md:pt-[20vh]">
          <Chapter label={t('Le problème', 'The problem')} title={t('Un coureur peut disparaître des écrans pendant une heure, et aller très bien.', 'A runner can vanish from the screens for an hour and be perfectly fine.')} lede={t('Le suivi en direct repose sur plusieurs couches qui doivent toutes marcher en même temps. Quand l’une lâche, un coureur se fige à l’écran.', 'Live tracking rests on several layers that all have to work at once. When one fails, a runner freezes on screen.')} more={t('Ce que j’ai lu', 'What I read')}>
            <p>{t('Sur l’UTMB, LiveTrail estime les heures de passage à partir des points de pointage, et montre aux organisateurs le flux des coureurs. u-Trail décrit ce suivi comme des couches : pointages, positions GPS, transmission depuis le terrain, réseau mobile, synchronisation. Pendant l’OCC 2026, le suivi a affiché quelques minutes un classement incohérent et des coureurs en « point inconnu ».', 'At UTMB, LiveTrail estimates passing times from the timing points, and shows organisers the flow of runners. u-Trail describes this tracking as layers: check-ins, GPS positions, transmission from the field, mobile network, synchronisation. During the 2026 OCC, the tracker showed an inconsistent ranking for a few minutes, with runners marked “unknown point”.')}</p>
            <p>{t('Mon hypothèse, à vérifier : un coureur qui n’a pas pointé depuis une heure ressemble à un coureur arrêté, et c’est ce silence qui inquiète, côté famille comme côté poste.', 'My hypothesis, still to check: a runner who has not checked in for an hour looks like a runner who has stopped, and that silence is what worries people, for families and race control alike.')}</p>
          </Chapter>
        </section>
        <Night className="mt-14 py-12 md:mt-[10vh] md:py-[10vh]">
          <Framed span="md:col-span-8 md:col-start-3">
            <Pic src="/fanal/granges.jpg" alt={t('Détail de la carte : la lueur s’allonge entre le Refuge du Lac et Les Granges', 'Map detail: the glow stretches between Refuge du Lac and Les Granges')} w={1600} h={1000} sizes="(max-width: 768px) 100vw, 67vw" />
            <Cap dark>{t('Entre le Refuge du Lac et Les Granges, à 02:14. Plus la lueur est large, plus le silence est long.', 'Between Refuge du Lac and Les Granges, at 02:14. The wider the glow, the longer the silence.')}</Cap>
          </Framed>
        </Night>

        {/* 02 — THE IDEA */}
        <section className="pt-24 md:pt-[20vh]">
          <Chapter label={t('L’idée', 'The idea')} title={t('Un point sûr, et une zone qui s’élargit avec le silence.', 'A sure point, and a zone that widens with the silence.')} lede={t('Trois sources, trois signes : le pointage à un poste en carré, la position du téléphone en point, l’estimation entre les deux en faisceau.', 'Three sources, three signs: a station check-in as a square, the phone’s position as a dot, the estimate in between as a beam.')} more={t('Pourquoi ce nom', 'Why this name')}>
            <p>{t('Un fanal est la lanterne qu’on accroche pour être vu de loin. La marque reprend le faisceau : un point source d’où partent des colonnes de points qui s’écartent comme la racine carrée du temps écoulé.', 'A fanal is the lantern hung up to be seen from afar. The brand takes up the beam: a source point from which columns of dots spread like the square root of elapsed time.')}</p>
          </Chapter>
        </section>
        <Night className="mt-14 py-10 md:mt-[10vh] md:py-[8vh]">
          <Framed>
            <Pic src="/fanal/construction.jpg" m={{ src: '/fanal/m-construction.jpg', w: 1400, h: 1032 }} alt={t('Planche de construction du signe Fanal : un point source et des colonnes de points', 'Construction sheet of the Fanal mark: a source point and columns of dots')} w={2400} h={1500} sizes="(max-width: 768px) 100vw, 84vw" />
          </Framed>
        </Night>

        {/* 03 — THE IDENTITY — drawn from the terrain, made to live on paper and cloth too */}
        <section className="pt-24 md:pt-[20vh]">
          <Chapter label={t('L’identité', 'The identity')} title={t('Tout le système graphique vient du terrain.', 'The whole graphic system comes from the terrain.')} lede={t('Les vraies courbes de niveau du parcours, le tracé en braise, le faisceau et les chiffres du dossard. Les mêmes éléments passent de l’écran au papier, et au textile.', 'The course’s real contour lines, the trace in ember, the beam and the bib numerals. The same elements move from the screen to paper, and to cloth.')} more={t('Comment c’est construit', 'How it is built')}>
            <p>{t('Les courbes sont tracées tous les 200 m depuis le modèle de terrain, et la courbe des 1 000 m est plus épaisse. La nuit est un noir légèrement bleuté, la lanterne un blanc chaud, la braise un orange réservé au tracé et aux alertes.', 'Contours are drawn every 200 m from the elevation model, with the 1,000 m line heavier. Night is a slightly blue black, lantern a warm white, ember an orange kept for the trace and alerts.')}</p>
          </Chapter>
          <div className="mt-14 grid grid-cols-1 gap-3 md:mt-[10vh] md:grid-cols-12">
            <figure className="md:col-span-7 md:col-start-2">
              <Pic src="/fanal/id-night.jpg" alt={t('Les courbes de niveau réelles du parcours, le tracé en orange, le signe et le nom Fanal', 'The course’s real contour lines, the trace in orange, the Fanal mark and name')} w={3200} h={2000} sizes="(max-width: 768px) 100vw, 66vw" />
            </figure>
            <figure className="md:col-span-3">
              <Pic src="/fanal/id-paper.jpg" alt={t('Impression finisher : 21 h 56, le tracé sur les courbes, les heures de passage', 'Finisher print: 21 h 56, the trace on the contours, the passing times')} w={2400} h={3000} sizes="(max-width: 768px) 100vw, 33vw" />
            </figure>
          </div>
          <Col><Cap>{t('À gauche, le parcours sur ses courbes. À droite, l’impression finisher de Malo, pensée pour le papier comme pour un dos de t-shirt.', 'Left, the course on its contours. Right, Malo’s finisher print, made for paper as much as for the back of a tee.')}</Cap></Col>
        </section>

        {/* 04 — RACE CONTROL */}
        <section className="pt-24 md:pt-[20vh]">
          <Chapter label={t('Le poste de course', 'Race control')} title={t('À 02:14, 161 coureurs n’ont rien envoyé depuis 90 minutes. Trois demandent un appel.', 'At 02:14, 161 runners have sent nothing for 90 minutes. Three need a call.')} lede={t('L’écran trie les silences au lieu de les additionner, et fait remonter ceux que rien n’explique.', 'The screen sorts the silences instead of adding them up, and brings up the ones nothing explains.')} more={t('Le tri des silences', 'Sorting the silences')}>
            <p>{t('102 coureurs sont autour des Granges, dont le poste a perdu son réseau à 01:58. 38 sont dans la montée, où l’on avance lentement. 18 ne sont pas encore au Refuge du Lac. Il en reste 3 : ils remontent en tête, avec l’heure à laquelle on les attendait. Sur la carte, chaque zone probable est une lueur, d’autant plus large que le silence est long.', '102 runners are around Les Granges, whose station lost its network at 01:58. 38 are on the climb, where progress is slow. 18 have not reached Refuge du Lac yet. That leaves 3: they rise to the top, with the time they were expected. On the map, each probable zone is a glow, wider as the silence grows longer.')}</p>
          </Chapter>
          <figure className="mt-14 md:mt-[10vh]">
            <Pic src="/fanal/control.jpg" m={{ src: '/fanal/m-control.jpg', w: 1400, h: 1521 }} alt={t('Écran du poste de course à 02:14 : carte de nuit, lueurs des zones probables, trois dossards à vérifier', 'Race control screen at 02:14: night map, glows of probable zones, three bibs to check')} w={3200} h={2000} sizes="100vw" />
            <Cap>{t('L’écran du poste de course à 02:14.', 'The race control screen at 02:14.')} {sim}.</Cap>
          </figure>
        </section>

        {/* 05 — THE NIGHT, MINUTE BY MINUTE */}
        <Night className="mt-24 py-16 md:mt-[18vh] md:py-[12vh]">
          <Chapter dark label={t('Le silence, minute par minute', 'Silence, minute by minute')} title={t('Faites défiler la nuit de Malo.', 'Scrub through Malo’s night.')} lede={t('De 01:50 à 03:50 : la zone s’allonge avec le silence, dépasse Les Granges quand le poste tombe, puis se resserre quand l’information revient.', 'From 01:50 to 03:50: the zone stretches with the silence, runs past Les Granges when the station goes down, then tightens when the information comes back.')} more={t('La règle de la zone', 'The rule of the zone')}>
            <p>{t('La zone part du dernier point sûr. Son début suit l’allure la plus lente qu’on puisse lui prêter, pauses comprises ; sa fin, la plus rapide. Un poste en ligne la borne : s’il ne l’a pas vu, il ne l’a pas dépassé. Un poste hors ligne ne borne plus rien.', 'The zone starts at the last sure point. Its start follows the slowest pace he could plausibly have, stops included; its end, the fastest. An online station bounds it: if it has not seen him, he has not passed it. An offline station bounds nothing.')}</p>
          </Chapter>
          <div className="mx-auto mt-12 max-w-[1600px] md:mt-[8vh]">
            <TimeScrub t={t} />
          </div>
        </Night>

        {/* 06 — TWO PHONES */}
        <section className="pt-24 md:pt-[20vh]">
          <Chapter label={t('Deux téléphones', 'Two phones')} title={t('Le coureur a besoin de sa marge. Inès a besoin de comprendre le silence.', 'The runner needs his margin. Inès needs to understand the silence.')} lede={t('Le coureur connaît sa position, il lui manque l’heure d’arrivée et sa marge sur la barrière horaire. Inès ne voit Malo qu’à travers les postes : son app explique chaque silence et lui dit quand partir.', 'The runner knows where he is; he lacks his arrival time and his margin on the cut-off. Inès only sees Malo through the stations: her app explains each silence and tells her when to leave.')} />
        </section>
        <Night className="mt-14 py-10 md:mt-[10vh] md:py-[8vh]">
          <Framed>
            <Pic src="/fanal/logic.jpg" m={{ src: '/fanal/m-logic.jpg', w: 1400, h: 1320 }} alt={t('Frise de la nuit : le téléphone de Malo, les postes, le téléphone d’Inès, et les informations qui passent de l’un à l’autre', 'Timeline of the night: Malo’s phone, the stations, Inès’s phone, and the information passing between them')} w={3200} h={2000} sizes="(max-width: 768px) 100vw, 84vw" />
            <Cap dark>{t('Le passage de 02:44 aux Granges n’arrive chez Inès qu’à 03:20, quand le poste retrouve son réseau.', 'The 02:44 passage at Les Granges only reaches Inès at 03:20, when the station gets its network back.')} {sim}.</Cap>
          </Framed>
        </Night>

        {/* the runner */}
        <section className="pt-20 md:pt-[14vh]">
          <div className={`${FT} mx-auto max-w-[1180px]`}>
            <h3 className="text-black/55"><DotText text={t('Le coureur', 'The runner')} play="view" /></h3>
            <p className="mt-3 font-medium">{t('Tout ce qui compte se lit d’un coup d’œil, gants aux mains.', 'Everything that matters reads at a glance, gloves on.')}</p>
          </div>
          <div className="mx-auto mt-10 grid max-w-[1180px] grid-cols-2 gap-x-3 gap-y-12 md:mt-[6vh] md:grid-cols-3 md:gap-x-6">
            <Phone n={7} alt={t('Écran Avant la nuit : le matériel obligatoire et la partie du parcours de nuit', 'Before the night screen: mandatory kit and the night section of the course')} cap={t('Avant le départ : le matériel obligatoire, et la part du parcours qui se fera à la frontale.', 'Before the start: the mandatory kit, and the part of the course run by headlamp.')} />
            <Phone n={1} alt={t('Écran Course : Les Granges dans 2,9 km, arrivée entre 02:38 et 02:52, barrière horaire à 05:15', 'Race screen: Les Granges in 2.9 km, arrival between 02:38 and 02:52, cut-off at 05:15')} cap={t('La course : la fenêtre d’arrivée au prochain poste, et la marge sur la barrière horaire.', 'The race: the arrival window at the next station, and the margin on the cut-off.')} />
            <Phone n={4} alt={t('Écran verrouillé avec l’activité en direct de Fanal', 'Lock screen with Fanal’s live activity')} cap={t('Sur l’écran verrouillé, sans déverrouiller sur une crête.', 'On the lock screen, without unlocking on a ridge.')} />
            <Phone n={2} alt={t('Écran Frontale : environ 35 minutes de batterie, changement aux Granges', 'Lamp screen: about 35 minutes of battery, swap at Les Granges')} cap={t('La frontale : une estimation tirée de sa notice, puisque le téléphone ne peut pas lire la batterie.', 'The lamp: an estimate from its rated runtime, since the phone cannot read the battery.')} />
            <Phone n={3} alt={t('Écran Abandon : marcher jusqu’aux Granges, prévenir le poste et Inès', 'Stopping screen: walk to Les Granges, tell race control and Inès')} cap={t('Abandonner : la marche jusqu’au poste le plus proche, et un message qui part dès le retour du réseau.', 'Stopping: the walk to the nearest station, and a message that goes out as soon as the network is back.')} />
          </div>
        </section>

        {/* the crew */}
        <section className="pt-20 md:pt-[14vh]">
          <div className={`${FT} mx-auto max-w-[1180px]`}>
            <h3 className="text-black/55"><DotText text="Inès" play="view" /></h3>
            <p className="mt-3 font-medium">{t('Elle suit Malo depuis la vallée, et doit le retrouver au matin.', 'She follows Malo from the valley, and has to meet him in the morning.')}</p>
          </div>
          <div className="mx-auto mt-10 max-w-[1180px]"><div className="grid max-w-[780px] grid-cols-2 gap-x-3 gap-y-12 md:mt-[6vh] md:gap-x-6">
            <Phone n={5} alt={t('Écran Malo : probablement entre le km 20,4 et le km 21,7, silence expliqué par la panne des Granges', 'Malo screen: probably between km 20.4 and 21.7, silence explained by the Les Granges outage')} cap={t('Le silence expliqué : la zone probable, et la raison pour laquelle rien n’arrive.', 'The silence explained: the probable zone, and why nothing is coming in.')} />
            <Phone n={6} alt={t('Écran Rendez-vous : partir à 06:20 pour La Combe', 'Meet screen: leave at 06:20 for La Combe')} cap={t('Quand partir : l’heure de départ, calculée à rebours depuis sa fenêtre d’arrivée.', 'When to leave: the departure time, worked back from his arrival window.')} />
          </div></div>
        </section>

        {/* 07 — THE BIB */}
        <section className="pt-24 md:pt-[20vh]">
          <Chapter label={t('Le dossard', 'The bib')} title={t('Les barrières horaires voyagent avec lui.', 'The cut-offs travel with him.')} lede={t('Le profil de la course et la barrière de chaque poste sont imprimés : sans téléphone, le coureur sait encore où il doit être, et quand.', 'The course profile and each station’s cut-off are printed: without a phone, the runner still knows where he has to be, and when.')} />
          <div className="mt-14 grid grid-cols-1 gap-3 md:mt-[10vh] md:grid-cols-12 md:items-end">
            <figure className="md:col-span-7 md:col-start-2">
              <Pic className="outline outline-1 -outline-offset-1 outline-black/10" src="/fanal/bib.jpg" alt={t('Dossard 0427 de l’Ultra des Vaurzes, avec le profil et les barrières horaires', 'Bib 0427 for the Ultra des Vaurzes, with the profile and cut-offs')} w={2100} h={1480} sizes="(max-width: 768px) 100vw, 66vw" />
            </figure>
            <figure className="md:col-span-3">
              <Pic src="/fanal/bib-detail.jpg" alt={t('Détail du dossard imprimé, le faisceau de points', 'Detail of the printed bib, the beam of dots')} w={940} h={1119} sizes="(max-width: 768px) 100vw, 25vw" />
            </figure>
          </div>
          <Col><Cap>{t('Le dossard à plat, et un détail de l’impression en rendu 3D.', 'The bib flat, and a 3D render detail of the print.')}</Cap></Col>
        </section>

        {/* 08 — AFTER THE NIGHT */}
        <section className="pt-24 md:pt-[20vh]">
          <Chapter label={t('Le poster', 'The poster')} title={t('Au matin, toute la nuit tient sur une page.', 'In the morning, the whole night fits on one page.')} lede={t('Chaque gros point est un poste qui l’a vu. Entre deux postes, le faisceau de tout ce qu’il a pu faire. On peut l’imprimer.', 'Each big dot is a station that saw him. Between two stations, the beam of everything he may have done. It can be printed.')} />
        </section>
        <Night className="mt-14 py-12 md:mt-[10vh] md:py-[12vh]">
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-12 md:items-end">
            <figure className="md:col-span-3 md:col-start-3">
              <div className="overflow-hidden rounded-[22px] md:rounded-[30px]">
                <Image src="/fanal/s8.jpg" alt={t('Écran Votre nuit : 21 h 56 et le tracé sur le relief', 'Your night screen: 21 h 56 and the track on the relief')} width={SCREEN.w} height={SCREEN.h} sizes="(max-width: 768px) 50vw, 25vw" quality={88} className="block h-auto w-full" />
              </div>
              <Cap dark>{t('Dans l’app, après l’arrivée.', 'In the app, after the finish.')}</Cap>
            </figure>
            <figure className="md:col-span-4 md:col-start-7">
              <Pic src="/fanal/poster.jpg" alt={t('Poster de la nuit de Malo : 21 h 56 et son tracé sur le relief', 'Poster of Malo’s night: 21 h 56 and his track on the relief')} w={1600} h={2240} sizes="(max-width: 768px) 50vw, 33vw" />
              <Cap dark>{t('Imprimé.', 'Printed.')} {sim}.</Cap>
            </figure>
          </div>
        </Night>

        {/* 09 — IN HINDSIGHT */}
        <section className="pt-24 md:pt-[20vh]">
          <Chapter label={t('Avec du recul', 'In hindsight')} title={t('Rien de tout ça n’a encore vécu une vraie nuit de course.', 'None of this has lived through a real race night yet.')} lede={t('Ce que je testerais en premier.', 'What I would test first.')} />
          <Col span="md:col-span-8 md:col-start-4" className="mt-12"><div className={FT}>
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
          </div></Col>
          <Col span="md:col-span-6 md:col-start-4" className="mt-16 md:mt-[8vh]"><div className={`${FT} space-y-1 border-t border-[#dcdfe2] pt-3 text-black/60`}>
            <p className="text-[#0a0a0a]">{t('Données, images et sources', 'Data, pictures and sources')}</p>
            <p>{t('Course, lieux, coureurs et horaires : fictifs. Chiffres issus d’une simulation (612 coureurs).', 'Race, places, runners and times: fictional. Figures from a simulation (612 runners).')}</p>
            <p>{t('Relief : Terrengmodell Svalbard (S0), © Norsk Polarinstitutt, CC BY 4.0, via le dépôt xdem-data de GlacioHack ; recadré et exagéré en hauteur.', 'Terrain: Terrengmodell Svalbard (S0), © Norwegian Polar Institute, CC BY 4.0, via GlacioHack’s xdem-data repository; cropped and exaggerated in height.')}</p>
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
          </div></Col>
        </section>
      </div>

      <NextProject path={pathname} whole />
    </main>
  );
}
