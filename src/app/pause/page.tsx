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
import { FadeCurve, FadeLab, LibraryList, LibraryMap, LivePrototype, Film } from '@/components/pause/Figures';
// the folds and quiet links share the folio's reading system, written for Proxy
import '@/components/proxy/proto.css';

type T = <V,>(fr: V, en: V) => V;

const GRID = 'grid grid-cols-1 gap-x-3 md:grid-cols-12';
/** The folio's display voice. */
const H = 'text-[24px] font-medium leading-[1.14] tracking-[-0.03em] md:text-[clamp(30px,1.56vw,40px)] md:leading-[1.12]';
const HX = 'text-[26px] font-medium leading-[1.12] tracking-[-0.03em] md:text-[clamp(38px,2.6vw,64px)] md:leading-[1.06] md:tracking-[-0.035em]';
const INK = '#0a0a0b';
const SCREEN = { width: 2400, height: 1350 };
const PHOTO = { width: 1456, height: 816 };

/** A chapter's note: the label decodes in dots, one sentence stays, the reasoning folds. */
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

/** The dark room: where the product lives. It runs edge to edge and brings its own ink under the breadcrumb. */
function Room({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section data-top-dark className={`relative -mx-2 px-2 text-[#F2F2EE] md:-mx-3 md:px-3 ${className}`} style={{ background: INK }}>
      {children}
    </section>
  );
}

type Src = { src: string; w: number; h: number };
/**
 * A picture at its own quality. `m`: the version composed for a phone (a part of the screen at reading size).
 * `cap`: it never shows wider than its own pixels on any display. `melt`: its edges dissolve into the dark room.
 */
function Pic({ src, alt, w, h, sizes, m, cap = false, melt = false, className = '', priority = false }: { src: string; alt: string; w: number; h: number; sizes: string; m?: Src; cap?: boolean; melt?: boolean; className?: string; priority?: boolean }) {
  const style = cap ? ({ ['--w' as string]: w } as React.CSSProperties) : undefined;
  const cls = `block h-auto w-full ${cap ? 'pause-cap' : ''} ${melt ? 'pause-melt' : ''} ${className}`;
  return (
    <>
      {m && <Image src={m.src} alt={alt} width={m.w} height={m.h} sizes="100vw" quality={90} priority={priority} className={`${cls} md:hidden`} />}
      <Image src={src} alt={alt} width={w} height={h} sizes={sizes} quality={90} priority={priority} style={style} className={`${cls} ${m ? 'max-md:hidden' : ''}`} />
    </>
  );
}

function Cap({ children, dark = false, className = '' }: { children: ReactNode; dark?: boolean; className?: string }) {
  return <p className={`${FT} mt-3 max-w-[460px] ${dark ? 'text-white/55' : 'text-black/60'} ${className}`}>{children}</p>;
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
  const concept = t('Image de concept', 'Concept image');

  const facts = [
    [t('Année', 'Year'), '2026'],
    [t('Contexte', 'Context'), t('Projet personnel, concept', 'Personal project, concept')],
    [t('Rôle', 'Role'), t('Concept, UX/UI, direction artistique, prototype codé', 'Concept, UX/UI, art direction, coded prototype')],
    [t('Outils', 'Tools'), t('HTML/Canvas, Web Audio, avec Claude ; Midjourney', 'HTML/Canvas, Web Audio, with Claude; Midjourney')],
  ];

  const guards = [
    [t('Le vocabulaire du sommeil', 'The vocabulary of sleep'), t('Éveillé, au repos, endormi. Jamais « abandonné » ni « oublié ».', 'Awake, resting, asleep. Never “abandoned” or “forgotten”.')],
    [t('Tout se coupe', 'Everything can be switched off'), t('L’estompage, les animations et le son se règlent dans le menu rapide. Le réglage « réduire les animations » de l’ordinateur est respecté.', 'Fading, motion and sound are set in the quick menu. The computer’s “reduce motion” setting is respected.')],
    [t('Rien n’est caché', 'Nothing is hidden'), t('Dernière session, temps de jeu, place sur le disque : les données restent lisibles quel que soit l’état du jeu.', 'Last session, time played, disk space: the data stays readable whatever state the game is in.')],
    [t('Jouer suffit', 'Playing is enough'), t('Après une partie, le jeu revient en tête de liste, entier.', 'After a session, the game comes back to the front of the row, whole.')],
  ];

  const tests = [
    {
      q: t('L’estompage donne-t-il envie de relancer un jeu, ou agace-t-il ?', 'Does fading make people relaunch a game, or does it annoy them?'),
      o: t('Cinq joueurs PC pendant deux semaines, sur leur propre bibliothèque : jeux endormis relancés, option coupée ou non.', 'Five PC players for two weeks, on their own libraries: sleeping games relaunched, option switched off or not.'),
      w: t('Si la plupart coupent l’option dans la première semaine.', 'If most switch the option off within the first week.'),
    },
    {
      q: t('Le réveil est-il un plaisir ou une attente ?', 'Is the wake-up a pleasure or a wait?'),
      o: t('Comparer le réveil actuel, qui grandit avec l’oubli, à un réveil court et fixe, en faisant défiler la bibliothèque à la manette.', 'Compare the current wake-up, which grows with neglect, with a short fixed one, browsing the library with a controller.'),
      w: t('Si le réveil long est vécu comme de la lenteur plutôt que comme un retour.', 'If the long wake-up feels like slowness rather than a return.'),
    },
    {
      q: t('La trame reste-t-elle lisible sur les images claires ?', 'Does the dot field stay readable on bright pictures?'),
      o: t('Lire le titre et les données à trois mètres sur les jaquettes les plus claires, Ghost of Tsushima en tête.', 'Read the title and data from three metres on the brightest covers, Ghost of Tsushima first.'),
      w: t('Si le voile sombre doit monter au point d’éteindre l’image.', 'If the dark veil has to rise until it puts the picture out.'),
    },
  ];

  return (
    <main className="px-page relative block min-h-screen w-full overflow-x-clip bg-white font-sans text-[#0a0a0a]">
      <Header crumb="PAUSE" />
      <ReadingSwitch />
      <noscript>
        <style>{'.px-fold{grid-template-rows:1fr}.px-fold>[data-fold-in]{visibility:visible;-webkit-mask-image:none;mask-image:none}'}</style>
      </noscript>

      <div className="px-2 md:px-3">
        {/* OPENING — the dark room. The name and the promise on the left, the object in its night on the right */}
        <Room className="pb-16 pt-[72px] md:min-h-[100svh] md:pb-[8vh] md:pt-[78px]">
          <div className={`${GRID} gap-y-10 md:min-h-[calc(100svh-78px-8vh)] md:content-end`}>
            <div className="md:col-span-4 md:pr-6 xl:col-span-3 md:self-end">
              <h1 className="text-[76px] font-medium leading-[0.86] tracking-[-0.05em] md:text-[clamp(80px,8.2vw,132px)]">
                <DotText text="PAUSE" play="intro" />
              </h1>
              <p className={`${FT} mt-5 text-white/55`}>{t('Accueil de console pour une bibliothèque Steam', 'A console home for a Steam library')}</p>
              <p className={`${H} mt-7 max-w-[15em]`}>{t('Les jeux sont tramés en points, et un jeu délaissé perd ses points.', 'Games are drawn in dots, and a neglected game loses its dots.')}</p>
              <dl className={`${FT} mt-9 grid max-w-[340px] grid-cols-2 gap-x-3 gap-y-4`}>
                {facts.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-white/55">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <figure className="md:col-span-8 md:col-start-5 xl:col-span-9 xl:col-start-4 md:self-end">
              <Pic priority cap className="md:mr-0" src="/pause/pause-plinth.jpg" alt={t('Écran posé sur un socle de pierre dans un studio sombre, PAUSE affiche Metal Gear Solid Δ', 'Screen on a stone plinth in a dark studio, PAUSE showing Metal Gear Solid Δ')} w={PHOTO.width} h={PHOTO.height} sizes="(max-width: 768px) 100vw, 75vw" />
              <Cap dark className="md:text-right md:ml-auto">{concept} · {t('l’écran montre la vraie interface.', 'the screen shows the real interface.')}</Cap>
            </figure>
          </div>
        </Room>

        {/* the room turns on: the prototype from start-up to a sleeping game waking up */}
        <Room className="pb-16 md:pb-[12vh]">
          <div className={`${GRID} gap-y-6`}>
            <figure className="md:col-span-10 md:col-start-2">
              <Film src="/pause/opening.mp4" poster="/pause/opening-poster.jpg" label={t('Film du prototype : le démarrage, l’accueil qui se forme en points, puis Metal Gear Solid Δ qui se réveille', 'Film of the prototype: start-up, the home screen forming in dots, then Metal Gear Solid Δ waking up')} />
              <Cap dark>{t('Le prototype, filmé à vitesse réelle : le démarrage, puis un jeu endormi qui se réveille.', 'The prototype, filmed at real speed: start-up, then a sleeping game waking up.')}</Cap>
            </figure>
          </div>
        </Room>

        {/* IN SHORT — the thirty-second read */}
        <section className={`${GRID} gap-y-8 pt-24 md:pt-[18vh] ${FT}`}>
          <p className="text-black/60 md:col-span-12">{t('L’essentiel', 'In short')}</p>
          <div className="text-black/70 md:col-span-5 md:pr-6">
            <p className="max-w-[600px]">
              {t('Je n’ai pas de PlayStation, je joue sur PC. PAUSE donne à ma bibliothèque Steam le confort d’une console : démarrage, accueil, fiche jeu, bibliothèque, recherche et menu rapide, à la manette comme au clavier. Le prototype est jouable plus bas. ', 'I don’t own a PlayStation, I play on PC. PAUSE gives my Steam library the comfort of a console: start-up, home, game page, library, search and quick menu, with a controller or a keyboard. The prototype is playable below. ')}
            </p>
            <Why label={t('D’où viennent les données et les images', 'Where the data and pictures come from')} className="mt-3">
              <p>{t('Toutes les données sont réelles : elles viennent de ma propre installation Steam, lue le 30 novembre 2026 (manifestes des jeux installés et configuration locale). Les jaquettes sont celles que Steam garde en cache sur le disque.', 'All the data is real: it comes from my own Steam install, read on 30 November 2026 (manifests of installed games and local configuration). The cover art is what Steam keeps cached on disk.')}</p>
              <p>{t('Les photographies sont des images de concept générées, nommées comme telles ; seul ce qu’affichent leurs écrans est l’interface réelle. Pas encore de test utilisateur.', 'The photographs are generated concept images, named as such; only what their screens show is the real interface. No user testing yet.')}</p>
            </Why>
          </div>
          <ReadingLine className="text-black/60 md:col-span-3 md:col-start-10 md:text-right" />
          <div className="grid grid-cols-1 gap-x-3 gap-y-9 border-t border-[#dcdfe2] pt-3 md:col-span-12 md:mt-[5vh] xl:grid-cols-12">
            {[
              [t('Le problème', 'The problem'), t('Sur PC, rien n’a le confort d’une console. Et plus de la moitié de mes jeux installés dorment sans qu’aucune interface ne le montre.', 'On PC, nothing has the comfort of a console. And more than half of my installed games sit asleep without any interface showing it.')],
              [t('Ce que j’ai conçu', 'What I designed'), t('Un accueil de console complet pour Steam, construit sur une vraie bibliothèque, jouable à la manette.', 'A complete console home for Steam, built on a real library, playable with a controller.')],
              [t('Le parti pris', 'The stance'), t('Un jeu délaissé perd ses points. Quand on s’arrête dessus, il se réveille.', 'A neglected game loses its dots. When you stop on it, it wakes up.')],
            ].map(([k, v]) => (
              <div key={k} className="xl:col-span-4">
                <span className={`${FT} block text-black/60`}>{k}</span>
                <p className={`${H} mt-3 max-w-[22em] xl:mt-[3vh] xl:pr-[9%]`}>{v}</p>
              </div>
            ))}
          </div>
        </section>

        {/* THE PROTOTYPE — in the dark room, first */}
        <Room className="mt-24 py-16 md:mt-[18vh] md:py-[12vh]">
          <div className={`${GRID} gap-y-8`}>
            <Note dark label={t('Le prototype', 'The prototype')} lede={t('Tout le case est là, en état de marche.', 'The whole case is here, working.')} className="md:col-span-3">
              <p>{t('Vingt jeux réels, leurs vraies dates et leurs vrais temps de jeu. Flèches et Entrée, Échap pour revenir, M pour le menu rapide. Une manette branchée prend le relais, et les aides à l’écran changent avec elle.', 'Twenty real games, their real dates and play times. Arrows and Enter, Escape to go back, M for the quick menu. A connected controller takes over, and the on-screen hints change with it.')}</p>
            </Note>
            <div className="md:col-span-9">
              <LivePrototype t={t} dark />
            </div>
          </div>
        </Room>

        {/* 01 — THE PROBLEM */}
        <section className={`${GRID} gap-y-8 pt-24 md:pt-[20vh]`}>
          <p className={`${HX} max-w-[21ch] md:col-span-8 md:col-start-5 md:row-start-1`}>{t('Le PC a les jeux. La console a le salon.', 'The PC has the games. The console has the living room.')}</p>
          <Note label={t('01 → Le problème', '01 → The problem')} more={t('Le contexte', 'The context')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]">
            <p>{t('Steam fait le travail, mais son mode Big Picture reste un catalogue : des rangées de jaquettes, beaucoup d’informations, peu de plaisir. Ce que la PS5 réussit tient en peu de choses : un jeu à la fois en plein écran, une navigation sans réflexion, des sons doux.', 'Steam does the job, but its Big Picture mode is still a catalogue: rows of covers, a lot of information, little pleasure. What the PS5 gets right comes down to a few things: one game at a time, full screen, navigation that needs no thought, soft sounds.')}</p>
            <p>{t('En lisant mes propres fichiers Steam, j’ai vu autre chose : la moitié de ma bibliothèque dort, et Steam la présente exactement comme le reste.', 'Reading my own Steam files, I saw something else: half my library is asleep, and Steam shows it exactly like the rest.')}</p>
          </Note>
          <figure className="md:col-span-9 md:col-start-4 md:pt-[6vh]">
            <div className="md:hidden"><LibraryList t={t} /></div>
            <div className="hidden md:block"><LibraryMap t={t} /></div>
            <Cap>{t('Ma bibliothèque le 30 novembre 2026 : 20 jeux installés, 1 227 Go. Quatre joués dans la semaine. Onze pas lancés depuis plus de trois mois, dont un jamais : 617 Go à eux seuls. La taille du point suit le temps de jeu enregistré par Steam.', 'My library on 30 November 2026: 20 installed games, 1,227 GB. Four played this week. Eleven not launched for over three months, one of them never: 617 GB on their own. Dot size follows the play time recorded by Steam.')}</Cap>
          </figure>
        </section>

        {/* 02 — THE STANCE */}
        <section className={`${GRID} gap-y-8 pt-24 md:pt-[20vh]`}>
          <p className={`${HX} max-w-[20ch] md:col-span-8 md:col-start-5 md:row-start-1`}>{t('Le système m’appartient. Les jeux sont le contenu.', 'The system is mine. The games are the content.')}</p>
          <Note label={t('02 → Le parti pris', '02 → The stance')} more={t('Les pistes écartées', 'The routes dropped')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]">
            <p>{t('Première piste écartée : une interface qui prend les couleurs de chaque jeu. Agréable, mais ce n’est plus un produit, c’est un reflet ; sur une capture, on verrait Elden Ring, pas un design.', 'First route dropped: an interface that takes on each game’s colours. Pleasant, but no longer a product, just a reflection; on a screenshot you would see Elden Ring, not a design.')}</p>
            <p>{t('Puis trois directions comparées : un blanc clinique, trop « site web » pour un écran vu à trois mètres ; un verre dépoli sur la jaquette, trop proche de la PS5 ; une trame de points. J’ai gardé la trame : c’est ma signature graphique, et elle peut porter une information.', 'Then three directions compared: a clinical white, too “website” for a screen seen from three metres; frosted glass over the cover, too close to the PS5; a dot field. I kept the dots: they are my graphic signature, and they can carry information.')}</p>
          </Note>
        </section>
        <Room className="mt-12 md:mt-[10vh]">
          <figure>
            <Pic cap melt src="/pause/pause-monitor.jpg" alt={t('Moniteur sur un socle dans une grande pièce noire, PAUSE affiche Ghost of Tsushima', 'Monitor on a plinth in a large dark room, PAUSE showing Ghost of Tsushima')} w={PHOTO.width} h={PHOTO.height} sizes="100vw" />
            <Cap dark className="pb-6 md:pb-8">{concept}</Cap>
          </figure>
        </Room>
        <section className={`${GRID} gap-y-6 pt-16 md:pt-[12vh]`}>
          <p className={`${FT} max-w-[300px] text-black/60 md:col-span-3 md:self-end`}>{t('L’accueil. Le jeu sélectionné prend tout l’écran, tramé ; l’interface flotte par-dessus, avec ses données.', 'The home screen. The selected game fills the screen in dots; the interface floats on top, with its data.')}</p>
          <figure className="md:col-span-9">
            <Pic src="/pause/home-godzilla.jpg" m={{ src: '/pause/m-home-godzilla.jpg', w: 1400, h: 938 }} alt={t('Accueil de PAUSE, Godzilla sélectionné', 'PAUSE home, Godzilla selected')} w={SCREEN.width} h={SCREEN.height} sizes="(max-width: 768px) 100vw, 75vw" />
          </figure>
        </section>

        {/* 03 — THE DOT FIELD */}
        <section className={`${GRID} gap-y-8 pt-24 md:pt-[20vh]`}>
          <p className={`${HX} max-w-[18ch] md:col-span-7 md:col-start-5 md:row-start-1`}>{t('La taille d’un point, c’est la lumière de l’image.', 'The size of a dot is the light of the picture.')}</p>
          <Note label={t('03 → La trame', '03 → The dot field')} more={t('Comment elle est calculée', 'How it is computed')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]">
            <p>{t('Chaque image est lue sur une grille de 138 × 78 cases, une tous les 14 pixels en 1080p. Plus la zone est claire, plus le point est gros : sur fond noir, un visage sort de l’ombre ; sur fond clair, l’écran se remplit.', 'Each picture is read on a 138 × 78 grid, one cell every 14 pixels at 1080p. The brighter the area, the bigger the dot: on black, a face comes out of the dark; on a light background, the screen fills up.')}</p>
            <p>{t('Les images du cache de Steam sont en basse définition. La trame en tire parti : à 14 pixels par point, la résolution d’origine ne se voit plus. Le cadrage est réglé jeu par jeu pour que le sujet tombe à droite, loin du texte.', 'The pictures in Steam’s cache are low definition. The dot field makes use of it: at 14 pixels per dot, the source resolution no longer shows. Framing is set game by game so the subject lands on the right, away from the text.')}</p>
          </Note>
          <figure className="md:col-span-4 md:col-start-1 md:row-start-2 md:mt-[8vh]">
            <Pic cap src="/pause/pause-macro.jpg" alt={t('Macro de points lumineux sur un écran', 'Macro of dots of light on a screen')} w={960} h={1200} sizes="(max-width: 768px) 100vw, 33vw" />
            <Cap>{concept}</Cap>
          </figure>
          <div className="grid grid-cols-1 gap-x-3 gap-y-6 md:col-span-7 md:col-start-6 md:row-start-2 md:mt-[22vh] md:grid-cols-2 md:self-start">
            <figure>
              <Pic cap src="/pause/rdr-source.jpg" alt={t('Image d’origine de Red Dead Redemption 2', 'Original Red Dead Redemption 2 picture')} w={1102} h={620} sizes="(max-width: 768px) 100vw, 30vw" />
              <Cap>{t('L’image d’origine, telle que Steam la garde sur le disque.', 'The source picture, as Steam keeps it on disk.')}</Cap>
            </figure>
            <figure>
              <Pic src="/pause/rdr-v1.jpg" alt={t('La même image tramée', 'The same picture in dots')} w={1600} h={900} sizes="(max-width: 768px) 100vw, 30vw" />
              <Cap>{t('La même, tramée, au même cadrage.', 'The same, in dots, same framing.')}</Cap>
            </figure>
          </div>
        </section>

        {/* 04 — THE FADING LIBRARY */}
        <section className={`${GRID} gap-y-8 pt-24 md:pt-[20vh]`}>
          <p className={`${HX} max-w-[17ch] md:col-span-8 md:col-start-5 md:row-start-1`}>{t('Un jeu délaissé perd ses points.', 'A neglected game loses its dots.')}</p>
          <Note label={t('04 → L’estompage', '04 → The fading')} more={t('La règle', 'The rule')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]">
            <p>{t('La densité de la trame dépend de la dernière session. Pendant une semaine, le jeu est entier. Ensuite il s’estompe : moins de points, plus petits, plus gris. Au bout d’un an, il n’en reste qu’une trace. Un jeu jamais lancé n’est qu’une poignée de points.', 'The density of the dot field depends on the last session. For a week, the game is whole. Then it fades: fewer dots, smaller, greyer. After a year, only a trace is left. A game never launched is just a handful of dots.')}</p>
            <p>{t('La courbe est logarithmique : les premiers mois comptent plus que les suivants. Entre sept et huit mois d’absence, la différence ne dit plus rien.', 'The curve is logarithmic: the first months count more than the next ones. Between seven and eight months away, the difference no longer means anything.')}</p>
          </Note>
        </section>
        <Room className="mt-12 py-12 md:mt-[10vh] md:py-[10vh]">
          <div className={`${GRID} gap-y-6`}>
            <p className={`${FT} text-white/55 md:col-span-3`}>{t('À vous : reculez la dernière session, puis réveillez le jeu. Même image, mêmes formules que dans le prototype.', 'Your turn: move the last session back, then wake the game. Same picture, same formulas as in the prototype.')}</p>
            <div className="md:col-span-9">
              <FadeLab t={t} />
            </div>
          </div>
        </Room>
        <section className={`${GRID} gap-y-6 pt-16 md:pt-[12vh]`}>
          <figure className="md:col-span-6 md:col-start-4">
            <FadeCurve t={t} />
            <Cap>{t('La règle, avec mes vingt jeux placés dessus. Éveillé jusqu’à deux semaines environ, au repos jusqu’à deux mois, endormi au-delà.', 'The rule, with my twenty games placed on it. Awake for about two weeks, resting up to two months, asleep beyond.')}</Cap>
          </figure>
        </section>
        <Room className="mt-16 md:mt-[14vh]">
          <figure>
            <Pic cap melt src="/pause/pause-float.jpg" alt={t('Écran incliné flottant dans le noir, la bibliothèque de PAUSE avec ses jaquettes estompées', 'Tilted screen floating in the dark, the PAUSE library with its faded covers')} w={PHOTO.width} h={PHOTO.height} sizes="100vw" />
            <Cap dark className="pb-6 md:pb-8">{concept} · {t('en bas, les jeux endormis.', 'at the bottom, the sleeping games.')}</Cap>
          </figure>
        </Room>

        {/* 05 — THE WAKE-UP */}
        <section className={`${GRID} gap-y-8 pt-24 md:pt-[20vh]`}>
          <p className={`${HX} max-w-[19ch] md:col-span-8 md:col-start-5 md:row-start-1`}>{t('Plus un jeu a été oublié, plus il met de temps à revenir.', 'The longer a game was forgotten, the longer it takes to come back.')}</p>
          <Note label={t('05 → Le réveil', '05 → The wake-up')} more={t('Les deux vitesses', 'The two speeds')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]">
            <p>{t('Quand on fait défiler les jeux, chacun apparaît tel qu’il est, dense ou clairsemé. Si on s’arrête, les points manquants repoussent depuis la vignette choisie, comme une onde. Un jeu de la semaine est déjà entier ; un jeu laissé de côté depuis sept mois met une seconde et demie à revenir.', 'When you scroll through the games, each one appears as it is, dense or sparse. If you stop, the missing dots grow back from the chosen tile, like a wave. A game from this week is already whole; a game left aside for seven months takes a second and a half to come back.')}</p>
            <p>{t('Quand on fait défiler vite, un fondu de 0,3 seconde remplace la vague, pour que la manette ne soit jamais ralentie.', 'When you scroll fast, a 0.3-second fade replaces the wave, so the controller is never slowed down.')}</p>
          </Note>
        </section>
        <Room className="mt-12 py-12 md:mt-[10vh] md:py-[10vh]">
          <div className={`${GRID} gap-y-6`}>
            <p className={`${FT} text-white/55 md:col-span-3 md:self-end`}>{t('Filmé sur le prototype, en temps réel : on fait défiler vite, on s’arrête sur Metal Gear Solid Δ, puis on revient sur Final Fantasy VII Remake.', 'Filmed on the prototype, in real time: a fast scroll, a stop on Metal Gear Solid Δ, then back to Final Fantasy VII Remake.')}</p>
            <figure className="md:col-span-9">
              <Film src="/pause/wake.mp4" poster="/pause/wake-poster.jpg" label={t('Film du prototype : défilement rapide de la bibliothèque, arrêt sur Metal Gear Solid Δ qui se réveille, puis Final Fantasy VII Remake', 'Film of the prototype: fast scroll through the library, a stop on Metal Gear Solid Δ which wakes up, then Final Fantasy VII Remake')} />
            </figure>
          </div>
        </Room>
        <section className={`${GRID} gap-y-6 pt-12 md:pt-[10vh]`}>
          <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:col-span-12">
            <figure>
              <Pic src="/pause/mgs-asleep.jpg" m={{ src: '/pause/m-mgs-asleep.jpg', w: 1120, h: 1400 }} alt={t('Metal Gear Solid Δ sélectionné, la trame clairsemée', 'Metal Gear Solid Δ selected, sparse dot field')} w={SCREEN.width} h={SCREEN.height} sizes="50vw" />
              <Cap>{t('Metal Gear Solid Δ, pas lancé depuis 226 jours : il arrive clairsemé.', 'Metal Gear Solid Δ, not launched for 226 days: it arrives sparse.')}</Cap>
            </figure>
            <figure>
              <Pic src="/pause/mgs-awake.jpg" m={{ src: '/pause/m-mgs-awake.jpg', w: 1120, h: 1400 }} alt={t('Le même, réveillé : le visage apparaît en entier', 'The same, awake: the whole face appears')} w={SCREEN.width} h={SCREEN.height} sizes="50vw" />
              <Cap>{t('Une seconde et demie plus tard, réveillé.', 'A second and a half later, awake.')}</Cap>
            </figure>
          </div>
        </section>

        {/* 06 — GUARDRAILS */}
        <section className={`${GRID} gap-y-8 pt-24 md:pt-[20vh]`}>
          <p className={`${HX} max-w-[18ch] md:col-span-8 md:col-start-5 md:row-start-1`}>{t('Montrer l’oubli, sans culpabiliser.', 'Show neglect, without guilt.')}</p>
          <Note label={t('06 → Les garde-fous', '06 → Guardrails')} lede={t('Une bibliothèque qui s’efface peut vite ressembler à un reproche. Quatre règles l’en empêchent.', 'A library that fades can quickly feel like a reproach. Four rules keep it from becoming one.')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]" />
          <ol className={`${FT} grid grid-cols-1 gap-x-3 gap-y-8 md:col-span-8 md:col-start-5 md:grid-cols-2 md:pt-[4vh]`}>
            {guards.map(([k, v], i) => (
              <li key={k} className="border-t border-[#dcdfe2] pt-3">
                <span className="text-black/45">0{i + 1}</span>
                <p className="mt-2 font-medium">{k}</p>
                <p className="mt-1 max-w-[38ch] text-black/65">{v}</p>
              </li>
            ))}
          </ol>
          <figure className="md:col-span-10 md:col-start-3 md:pt-[8vh]">
            <Pic src="/pause/menu.jpg" m={{ src: '/pause/m-menu.jpg', w: 1400, h: 393 }} alt={t('Menu rapide ouvert : heure, reprendre, estompage, animations, son', 'Quick menu open: time, resume, fading, motion, sound')} w={SCREEN.width} h={SCREEN.height} sizes="(max-width: 768px) 100vw, 80vw" />
            <Cap>{t('Le menu rapide (touche M ou bouton Menu) : estompage, animations et son, réglables à tout moment.', 'The quick menu (M key or Menu button): fading, motion and sound, adjustable at any time.')}</Cap>
          </figure>
        </section>

        {/* 07 — CONSOLE COMFORT */}
        <section className={`${GRID} gap-y-8 pt-24 md:pt-[20vh]`}>
          <p className={`${HX} max-w-[19ch] md:col-span-8 md:col-start-5 md:row-start-1`}>{t('Tout se fait sans réfléchir, à trois mètres de l’écran.', 'Everything works without thinking, from three metres away.')}</p>
          <Note label={t('07 → Le confort console', '07 → Console comfort')} more={t('Les règles d’interface', 'The interface rules')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]">
            <p>{t('Un titre de 104 pixels en 1080p, un seul élément en focus à la fois, toujours entouré, une action par bouton. Les aides en bas à droite changent selon ce qu’on tient : touches du clavier, ou boutons A et B dès qu’une manette est branchée.', 'A 104-pixel title at 1080p, one focused element at a time, always outlined, one action per button. The hints at the bottom right change with what you hold: keyboard keys, or A and B buttons as soon as a controller is connected.')}</p>
            <p>{t('Chaque déplacement a un son court et doux. Le démarrage, la fiche jeu, la bibliothèque et la recherche suivent les mêmes règles.', 'Each move has a short, soft sound. Start-up, game page, library and search follow the same rules.')}</p>
          </Note>
          <figure className="md:col-span-12 md:pt-[6vh]">
            <Pic src="/pause/library.jpg" m={{ src: '/pause/m-library.jpg', w: 1400, h: 1415 }} alt={t('Bibliothèque : vingt jaquettes, les plus anciennes estompées', 'Library: twenty covers, the older ones faded')} w={3200} h={1800} sizes="100vw" />
            <Cap>{t('La bibliothèque : quatre tris (récents, plus joués, taille, A–Z). La légende rappelle les trois états.', 'The library: four sorts (recent, most played, size, A–Z). The legend recalls the three states.')}</Cap>
          </figure>
          <figure className="md:col-span-6 md:pt-[8vh]">
            <Pic src="/pause/detail.jpg" m={{ src: '/pause/m-detail.jpg', w: 1400, h: 925 }} alt={t('Fiche de Yakuza: Like a Dragon, endormi', 'Yakuza: Like a Dragon game page, asleep')} w={SCREEN.width} h={SCREEN.height} sizes="(max-width: 768px) 100vw, 50vw" />
            <Cap>{t('La fiche jeu : les données Steam, et l’état expliqué en une phrase.', 'The game page: the Steam data, and the state explained in one sentence.')}</Cap>
          </figure>
          <figure className="md:col-span-6 md:pt-[20vh]">
            <Pic src="/pause/search.jpg" m={{ src: '/pause/m-search.jpg', w: 1400, h: 943 }} alt={t('Recherche avec clavier à l’écran', 'Search with on-screen keyboard')} w={SCREEN.width} h={SCREEN.height} sizes="(max-width: 768px) 100vw, 50vw" />
            <Cap>{t('La recherche : clavier à l’écran pour la manette, ou frappe directe.', 'Search: on-screen keyboard for the controller, or direct typing.')}</Cap>
          </figure>
          <figure className="md:col-span-5 md:col-start-4 md:pt-[8vh]">
            <Pic src="/pause/boot.jpg" alt={t('Démarrage : PAUSE écrit en points, profil Emmanuel', 'Start-up: PAUSE written in dots, Emmanuel’s profile')} w={SCREEN.width} h={SCREEN.height} sizes="(max-width: 768px) 100vw, 40vw" />
            <Cap>{t('Le démarrage : le nom se forme en points depuis le centre, puis le profil.', 'Start-up: the name forms in dots from the centre, then the profile.')}</Cap>
          </figure>
        </section>

        {/* 08 — WHAT I DROPPED */}
        <section className={`${GRID} gap-y-8 pt-24 md:pt-[20vh]`}>
          <p className={`${HX} max-w-[18ch] md:col-span-8 md:col-start-5 md:row-start-1`}>{t('Une idée que mes propres données ont enterrée.', 'An idea my own data buried.')}</p>
          <Note label={t('08 → Ce que j’ai écarté', '08 → What I dropped')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]" />
          <div className={`${FT} grid grid-cols-1 gap-x-3 gap-y-6 text-black/70 md:col-span-8 md:col-start-5 md:grid-cols-2`}>
            <p className="max-w-[44ch]">{t('J’avais imaginé remplacer la jaquette par la dernière capture d’écran du joueur : le hub aurait montré où on en était. En lisant mes fichiers, j’ai trouvé une seule capture, datée de janvier 2024. Pour un joueur comme moi, la fonction ne se déclencherait presque jamais. Je l’ai retirée.', 'I had imagined replacing the cover art with the player’s last screenshot: the hub would have shown where you left off. Reading my files, I found a single screenshot, dated January 2024. For a player like me, the feature would almost never trigger. I removed it.')}</p>
            <p className="max-w-[44ch]">{t('J’ai aussi écarté une étagère en 3D, spectaculaire mais lourde à parcourir à la manette.', 'I also dropped a 3D shelf, spectacular but heavy to browse with a controller.')}</p>
          </div>
        </section>

        {/* 09 — IN HINDSIGHT */}
        <section className={`${GRID} gap-y-8 pt-24 md:pt-[20vh]`}>
          <p className={`${HX} max-w-[18ch] md:col-span-8 md:col-start-5 md:row-start-1`}>{t('Tout repose sur une seule bibliothèque : la mienne.', 'Everything rests on a single library: mine.')}</p>
          <Note label={t('09 → Avec du recul', '09 → In hindsight')} lede={t('Ce que je testerais avant toute nouvelle fonction.', 'What I would test before any new feature.')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]" />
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
              {t('Ensuite, la vraie application : la même interface dans Tauri, qui lit les mêmes fichiers Steam et lance les jeux par Steam. ', 'Then the real app: the same interface in Tauri, reading the same Steam files and launching games through Steam. ')}
              <a href="/pause/proto/index.html" target="_blank" rel="noreferrer" className="px-quiet text-[#0a0a0a] underline decoration-black/25 underline-offset-[3px] hover:decoration-black">
                {t('Ouvrir le prototype en plein écran', 'Open the prototype full screen')} →
              </a>
            </p>
          </div>
          <div className={`${FT} space-y-1 border-t border-[#dcdfe2] pt-3 text-black/60 md:col-span-8 md:col-start-5 md:mt-[8vh]`}>
            <p className="text-[#0a0a0a]">{t('Données et images', 'Data and pictures')}</p>
            <p>{t('Bibliothèque lue le 30 novembre 2026 sur mon PC : fichiers appmanifest de Steam (jeux installés, taille, dernière session) et configuration locale (temps de jeu).', 'Library read on 30 November 2026 on my PC: Steam appmanifest files (installed games, size, last session) and local configuration (play time).')}</p>
            <p>{t('Jaquettes des jeux : propriété de leurs éditeurs, lues dans le cache local de Steam, montrées ici comme contenu de l’interface.', 'Game art: property of their publishers, read from Steam’s local cache, shown here as interface content.')}</p>
            <p>{t('Photographies : images de concept générées avec Midjourney ; les écrans montrent l’interface réelle.', 'Photographs: concept images generated with Midjourney; the screens show the real interface.')}</p>
          </div>
        </section>
      </div>

      <NextProject path={pathname} whole />
    </main>
  );
}
