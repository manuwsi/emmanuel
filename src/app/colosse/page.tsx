'use client';

import { ReactNode } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { FT } from '@/components/project/ProjectPage';
import { useT } from '@/components/i18n';
import { ReadingLine, ReadingProvider, ReadingSwitch, Why, useReading } from '@/components/proxy/Reading';
import Header from '@/components/Header';
import NextProject from '@/components/dot/NextProject';
import Depth from '@/components/colosse/Depth';
import Wheel from '@/components/colosse/Wheel';
import Compare from '@/components/colosse/Compare';
import Coupe from '@/components/colosse/Coupe';
import CoupeM from '@/components/colosse/CoupeM';
import Options from '@/components/colosse/Options';
import { ColosseSystem } from '@/components/project/DesignSystem';
import '@/components/proxy/proto.css';
import '@/styles/globals.css';
import styles from './colosse.module.css';

type T = <V,>(fr: V, en: V) => V;

/** The folio's display voice, the same sizes as the other leading cases. */
const H = 'text-[22px] font-medium leading-[1.14] tracking-[-0.03em] md:text-[clamp(26px,1.7vw,42px)] md:leading-[1.1]';
const HX = 'text-[26px] font-medium leading-[1.12] tracking-[-0.03em] md:text-[clamp(38px,2.6vw,64px)] md:leading-[1.06] md:tracking-[-0.035em]';
const HM = 'text-[21px] font-medium leading-[1.2] tracking-[-0.025em] md:text-[clamp(22px,1.3vw,32px)] md:leading-[1.16]';
const SCREEN = { width: 2880, height: 1800 };
const V = '/colosse/v2/';

/** One sentence that goes with a composition: the case speaks in captions, not in chapters. */
function Line({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`${HM} max-w-[22ch] ${className}`}>{children}</p>;
}

/** A concept image is always named as such, under it. */
function Cap({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`${FT} ${styles.mute} ${className}`}>{children}</p>;
}

/** A screen of the product, large and sharp, with its name and the person it is for. */
function Screen({ src, alt, name, who, note, className = '', w = SCREEN.width, h = SCREEN.height, sizes = '(max-width: 768px) 100vw, 70vw', priority = false, m, bare = false }: { src: string; alt: string; name?: string; who?: string; note?: ReactNode; className?: string; w?: number; h?: number; sizes?: string; priority?: boolean; m?: { src: string; w: number; h: number }; bare?: boolean }) {
  const { study } = useReading();
  return (
    <figure className={className}>
      <div className={bare ? '' : styles.plate}>
        <Image src={src} alt={alt} width={w} height={h} sizes={sizes} quality={90} priority={priority} className={`block h-auto w-full ${m ? 'max-md:hidden' : ''}`} />
        {m && <Image src={m.src} alt={alt} width={m.w} height={m.h} sizes="100vw" quality={90} className="block h-auto w-full md:hidden" />}
      </div>
      {name && (
        <figcaption className={`${FT} mt-2`}>
          <span>{name}</span>
          {who && <span className={styles.mute}> · {who}</span>}
          {study && note && <span className={`mt-1 block max-w-[62ch] ${styles.mute}`}>{note}</span>}
        </figcaption>
      )}
    </figure>
  );
}

/** What the design rests on: public standards and research, each with the rule it gave. Verified sources; the values on the screens stay concept values. */
function Grounding({ t }: { t: T }) {
  const rows = [
    {
      src: 'ANSI/ISA-101.01, 2015',
      href: 'https://www.isa.org/standards-and-publications/isa-standards/isa-standards-committees/isa101',
      finding: t('La norme des interfaces de supervision industrielle : fond gris neutre, graphiques plats, et la couleur réservée aux situations anormales et aux alarmes.', 'The standard for industrial supervision interfaces: a neutral grey background, flat graphics, and colour reserved for abnormal situations and alarms.'),
      rule: t('Au quotidien, l’écran est en noir et gris. Le rouge n’existe que pour une décision, l’ambre que pour une surveillance.', 'Day to day, the screen is black and grey. Red exists only for a decision, amber only for something to watch.'),
    },
    {
      src: 'Endsley, 1995',
      href: 'https://journals.sagepub.com/doi/10.1518/001872095779049543',
      finding: t('La conscience de la situation se construit en trois niveaux : percevoir les éléments, comprendre ce qu’ils veulent dire ensemble, projeter ce qui va se passer.', 'Situation awareness builds in three levels: perceiving the elements, understanding what they mean together, projecting what comes next.'),
      rule: t('La coupe fait les deux premiers niveaux à la place du pilote : chaque chose à sa place réelle, les liens visibles. Les options montrent le troisième : l’effet en surface.', 'The section does the first two levels for the driver: everything in its real place, the links visible. The options show the third: the effect at the surface.'),
    },
    {
      src: 'EEMUA 191 · ISA-18.2',
      href: 'https://www.eemua.org/Products/Publications/Print/EEMUA-Publication-191.aspx',
      finding: t('Les guides de gestion des alarmes fixent l’ordre de grandeur supportable : moins d’une alarme toutes les dix minutes en régime normal ; au-delà de dix en dix minutes, c’est une avalanche que personne ne traite.', 'Alarm management guides set the bearable order of magnitude: under one alarm every ten minutes in normal operation; past ten in ten minutes, it is a flood nobody handles.'),
      rule: t('Une seule alarme à la fois, dessinée là où elle est, avec ce qu’on peut faire. Le reste de l’écran se tait.', 'One alarm at a time, drawn where it is, with what can be done. The rest of the screen stays quiet.'),
    },
    {
      src: t('Eiffage Génie Civil · Société du Grand Paris', 'Eiffage Génie Civil · Société du Grand Paris'),
      href: 'https://www.batiweb.com/actualites/vie-des-societes/des-tunneliers-sur-mesure-pour-les-sous-sols-du-grand-paris-express-34739',
      finding: t('Le pilote est rattaché au chef de poste et garant de la trajectoire ; la cabine est dans le train suiveur, une dizaine de mètres derrière la machine ; les postes tournent en 3×8.', 'The driver reports to the shift leader and is responsible for the alignment; the cab sits in the back-up train, some ten metres behind the machine; shifts rotate in 3×8.'),
      rule: t('Trois personnes, trois écrans : le pilote conduit, l’ingénieur de quart décide, l’équipe du matin reprend. La relève est un objet du produit.', 'Three people, three screens: the driver drives, the shift engineer decides, the morning crew takes over. The handover is an object of the product.'),
    },
  ];
  return (
    <figure className={FT}>
      <div className={`hidden grid-cols-[190px_1fr_1fr] gap-3 border-b ${styles.line} pb-2 md:grid ${styles.mute}`}>
        <span>{t('Source', 'Source')}</span>
        <span>{t('Ce qu’elle établit', 'What it establishes')}</span>
        <span>{t('Ce que j’en ai fait', 'What I did with it')}</span>
      </div>
      {rows.map((r) => (
        <div key={r.src} className={`grid grid-cols-1 gap-1 border-b ${styles.line} py-3 md:grid-cols-[190px_1fr_1fr] md:gap-3`}>
          <a href={r.href} target="_blank" rel="noreferrer" className="underline underline-offset-2">{r.src}</a>
          <span className={styles.mute}>{r.finding}</span>
          <span>{r.rule}</span>
        </div>
      ))}
    </figure>
  );
}

/** The grounding, folded: in the gallery a single line under the surface; in the study, the sources and what each one gave. */
function Grounds({ t }: { t: T }) {
  return (
    <Why label={t('Ce sur quoi je m’appuie', 'What I rest on')} className={`${FT} md:col-span-12`} inner="space-y-4 pt-2">
      <p className={`${styles.mute} max-w-[62ch]`}>{t('Les écrans, les seuils et le scénario de la nuit sont mes choix de conception. Ils reposent sur des normes et des travaux publiés, pas sur une étude de terrain : elle vient après, et je dis à la fin comment je la mènerais. Un tunnel urbain fait descendre le sol de quelques millimètres ; les chantiers se pilotent par seuils de vigilance, d’alerte et d’arrêt. Le tronçon, l’école et le vide sont fictifs ; les ordres de grandeur ne le sont pas.', 'The screens, the thresholds and the night scenario are my design choices. They rest on published standards and research, not on field study: that comes next, and I say at the end how I would run it. An urban tunnel makes the ground sink by a few millimetres; sites are run by vigilance, alert and stop thresholds. The stretch, the school and the void are fictional; the orders of magnitude are not.')}</p>
      <Grounding t={t} />
    </Why>
  );
}

/** Who sees what: the people of one night, and the screen each one holds. */
function Roles({ t }: { t: T }) {
  const rows = [
    { who: t('Le pilote', 'The driver'), where: t('Cabine, train suiveur', 'Cab, back-up train'), sees: t('Pilotage · Voussoirs', 'Driving · Segments'), does: t('Conduit : pression, trajectoire, pose des anneaux. Ne décide jamais seul face à une anomalie.', 'Drives: pressure, alignment, ring building. Never decides alone when something is wrong.') },
    { who: t('L’ingénieur de quart', 'The shift engineer'), where: t('Surface, poste de contrôle', 'Surface, control room'), sees: t('Anomalie', 'Anomaly'), does: t('Choisit une option ou appelle la géotechnique. Son choix est tracé avec ce qu’il savait.', 'Picks an option or calls the geotechnical team. The choice is logged with what he knew.') },
    { who: t('L’équipe hyperbare', 'The hyperbaric crew'), where: t('Chambre d’abattage', 'Excavation chamber'), sees: t('Sous pression', 'Under pressure'), does: t('Change les molettes. Le chef d’opération hyperbare suit le temps et la sortie par paliers.', 'Changes the cutters. The hyperbaric operations leader tracks the time and the staged exit.') },
    { who: t('Le poste du matin', 'The morning shift'), where: t('Cabine, 6 h', 'Cab, 6 am'), sees: t('Relève', 'Handover'), does: t('Reprend la machine avec la nuit dessinée, et signe ce qui change.', 'Takes the machine with the night drawn, and signs what changes.') },
  ];
  return (
    <div className={FT}>
      <div className={`hidden grid-cols-12 gap-3 border-b ${styles.line} pb-2 md:grid ${styles.mute}`}>
        <span className="col-span-2">{t('Qui', 'Who')}</span><span className="col-span-2">{t('Où', 'Where')}</span><span className="col-span-2">{t('Son écran', 'Their screen')}</span><span className="col-span-6">{t('Ce qu’il fait', 'What they do')}</span>
      </div>
      {rows.map((r) => (
        <div key={r.who} className={`grid grid-cols-1 gap-y-1 border-b ${styles.line} py-3 md:grid-cols-12 md:gap-3`}>
          <span className="font-medium md:col-span-2">{r.who}</span>
          <span className={`${styles.mute} md:col-span-2`}>{r.where}</span>
          <span className="md:col-span-2">{r.sees}</span>
          <span className={`${styles.mute} md:col-span-6 md:max-w-[60ch]`}>{r.does}</span>
        </div>
      ))}
    </div>
  );
}

/** The ground's names as a core sample: the hatches stacked at their real thicknesses, with their depths. Drawn in the page's ink. */
function Core({ t }: { t: T }) {
  const L = [
    { id: 'remb', a: 0, b: 3.5, fr: 'Remblais', en: 'Fill' },
    { id: 'marn', a: 3.5, b: 12.5, fr: 'Marnes et caillasses', en: 'Marl and rubble' },
    { id: 'calc', a: 12.5, b: 27.8, fr: 'Calcaire grossier', en: 'Coarse limestone' },
    { id: 'argi', a: 27.8, b: 31, fr: 'Argile plastique', en: 'Plastic clay' },
  ];
  const K = 12; // px per metre
  return (
    <figure className={FT}>
      <svg width="0" height="0" className="absolute">
        <defs>
          <pattern id="k-remb" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /><circle cx="6" cy="6" r=".7" fill="currentColor" opacity=".6" /></pattern>
          <pattern id="k-marn" width="16" height="10" patternUnits="userSpaceOnUse"><line x1="1" y1="3" x2="7" y2="3" stroke="currentColor" /><line x1="9" y1="8" x2="15" y2="8" stroke="currentColor" /></pattern>
          <pattern id="k-calc" width="18" height="9" patternUnits="userSpaceOnUse"><line x1="0" y1="8.5" x2="18" y2="8.5" stroke="currentColor" strokeWidth=".8" /><line x1="4" y1="0" x2="4" y2="4.2" stroke="currentColor" strokeWidth=".8" /><line x1="13" y1="4.5" x2="13" y2="8.5" stroke="currentColor" strokeWidth=".8" /><line x1="0" y1="4.3" x2="18" y2="4.3" stroke="currentColor" strokeWidth=".5" /></pattern>
          <pattern id="k-argi" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" strokeWidth=".9" /></pattern>
        </defs>
      </svg>
      <div className="flex gap-3">
        <svg width="44" height={31 * K} className="shrink-0" aria-hidden>
          {L.map((l) => (
            <g key={l.id}>
              <rect x="0.5" y={l.a * K + 0.5} width="43" height={(l.b - l.a) * K - 1} fill={`url(#k-${l.id})`} opacity=".55" />
              <rect x="0.5" y={l.a * K + 0.5} width="43" height={(l.b - l.a) * K - 1} fill="none" stroke="currentColor" strokeOpacity=".6" />
            </g>
          ))}
          <line x1="0" x2="44" y1={22 * K} y2={22 * K} stroke="#e3382a" strokeWidth="1.2" />
        </svg>
        <div className="relative" style={{ height: 31 * K }}>
          {L.map((l) => (
            <div key={l.id} className="absolute left-0 whitespace-nowrap leading-[1.3]" style={{ top: l.a * K }}>
              <div>{t(l.fr, l.en)}</div>
              <div className={`${styles.mute} tabular-nums`}>{l.a === 0 ? '0' : `−${String(l.a).replace('.', ',')}`} m</div>
            </div>
          ))}
          <div className={`absolute left-0 whitespace-nowrap ${styles.red} tabular-nums`} style={{ top: 22 * K - 10 }}>−22 m · {t('l’axe', 'the axis')}</div>
        </div>
      </div>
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
  const facts = [
    [t('Année', 'Year'), '2026'],
    [t('Contexte', 'Context'), t('Projet personnel, concept', 'Personal project, concept')],
    [t('Rôle', 'Role'), t('Recherche, UX/UI, prototype codé, 3D', 'Research, UX/UI, coded prototype, 3D')],
    [t('Outils', 'Tools'), 'HTML, SVG, Blender, Claude'],
  ];
  const sources = [
    ['ANSI/ISA-101.01-2015, Human Machine Interfaces for Process Automation Systems', 'https://www.isa.org/standards-and-publications/isa-standards/isa-standards-committees/isa101'],
    ['Endsley, Toward a Theory of Situation Awareness in Dynamic Systems, Human Factors, 1995', 'https://journals.sagepub.com/doi/10.1518/001872095779049543'],
    ['EEMUA Publication 191, Alarm Systems · ANSI/ISA-18.2, Management of Alarm Systems', 'https://www.eemua.org/Products/Publications/Print/EEMUA-Publication-191.aspx'],
    [t('Batiweb · Société du Grand Paris, « Des tunneliers sur-mesure pour les sous-sols du Grand Paris Express », 2019', 'Batiweb · Société du Grand Paris, custom TBMs for the Grand Paris Express underground, 2019 (FR)'), 'https://www.batiweb.com/actualites/vie-des-societes/des-tunneliers-sur-mesure-pour-les-sous-sols-du-grand-paris-express-34739'],
    [t('Eiffage Génie Civil, offre « Pilote de tunnelier », travaux souterrains du Grand Paris', 'Eiffage Génie Civil, “TBM driver” job offer, Grand Paris underground works (FR)'), 'https://www.wizbii.com/company/eiffage/job/pilotes-tunnelier-f-h-2'],
    [t('École des Ponts, cours Tassements : pilotage d’un chantier de tunnel par seuils (vigilance, alerte, arrêt), 2023', 'École des Ponts, Settlements course: running a tunnel site by thresholds (vigilance, alert, stop), 2023 (FR)'), 'https://educnet-rec.enpc.fr/pluginfile.php/51133/mod_resource/content/7/ENPC%202023_01_13%20Tassements.pdf'],
    [t('Code du travail, art. R. 4461-1 et suivants (décret 2011-45) : travail en milieu hyperbare, caissons des tunneliers, décompression', 'French Labour Code, art. R. 4461-1 ff. (decree 2011-45): hyperbaric work, TBM chambers, decompression (FR)'), 'https://code.travail.gouv.fr/code-du-travail/r4461-6'],
    [t('Ville de Paris · Inspection générale des carrières', 'City of Paris · Inspection générale des carrières (FR)'), 'https://www.paris.fr/pages/tout-savoir-sur-les-sous-sols-2317'],
    [t('Ville de Fontenay-sous-Bois · Infos travaux ligne 15 : tunnels de 15 à 55 m sous terre', 'City of Fontenay-sous-Bois · Line 15 works leaflet: tunnels 15 to 55 m underground (FR)'), 'https://www.fontenay.fr/fileadmin/medias/Pdf/Actu/INFOS_TRAVAUX_LIGNE15-DEPLIANT.pdf'],
  ] as const;
  const glossary = [
    [t('Tunnelier', 'TBM'), t('La machine qui creuse et construit le tunnel en même temps. Celui-ci est fictif et s’appelle Ysée.', 'The machine that digs and builds the tunnel at once. This one is fictional and named Ysée.')],
    [t('Roue de coupe', 'Cutterhead'), t('Le disque qui tourne à l’avant, portant les molettes qui cassent la roche.', 'The turning disc at the front, carrying the disc cutters that break the rock.')],
    [t('Molette', 'Disc cutter'), t('Un galet d’acier qui roule sur le front et le fend. Usé, il se change de l’intérieur, sous pression.', 'A steel roller that rolls over the face and splits it. Worn out, it is changed from inside, under pressure.')],
    [t('Voussoir', 'Segment'), t('Une pièce de béton de l’anneau. Six et une clé font un anneau de deux mètres.', 'One concrete piece of the ring. Six and a key make a two-metre ring.')],
    [t('PK', 'Chainage'), t('Le point kilométrique : la position le long du tracé. PK 3+320 = 3 320 m.', 'The chainage: the position along the alignment. 3+320 = 3,320 m.')],
    [t('Tassement', 'Settlement'), t('De combien le sol descend en surface au passage de la machine, en millimètres. Les seuils fixent où l’on surveille, où l’on alerte, où l’on arrête.', 'How much the ground sinks at the surface as the machine passes, in millimetres. Thresholds set where one watches, alerts, stops.')],
    [t('Hyperbare', 'Hyperbaric'), t('Sous une pression supérieure à l’air libre. On en ressort par paliers, lentement, comme un plongeur.', 'Under a pressure above open air. One comes out in stages, slowly, like a diver.')],
  ];
  const degraded = [
    [t('La sonde tombe en panne', 'The probe fails'), t('Le terrain devant la roue repasse en gris « non sondé », avec le modèle géotechnique de l’étude à la place, et l’écran le dit en toutes lettres. La vitesse revient à la consigne contractuelle.', 'The ground ahead of the wheel goes back to grey “not probed”, with the study’s geotechnical model instead, and the screen says so in words. The speed returns to the contractual setting.')],
    [t('Deux anomalies à la fois', 'Two anomalies at once'), t('Une seule est ouverte à la fois, la plus proche de la roue. L’autre attend, dessinée, sans couleur : « 1 en attente ». Pas d’avalanche.', 'Only one is open at a time, the closest to the wheel. The other waits, drawn, without colour: “1 pending”. No flood.')],
    [t('Personne ne répond en surface', 'Nobody answers at the surface'), t('Après un délai, la machine ralentit d’elle-même à la vitesse de sûreté : la seule chose qu’elle fait seule, et c’est un ralentissement, jamais un choix.', 'After a delay, the machine slows itself to the safe speed: the one thing it does on its own, and it is a slowdown, never a choice.')],
    [t('Des gants, des vibrations', 'Gloves, vibration'), t('Les cibles font au moins 52 px, la décision se confirme en deux gestes, et rien d’important ne se fait en glissant.', 'Targets are at least 52 px, a decision is confirmed in two touches, and nothing important is done by dragging.')],
  ];
  const bets = [
    {
      h: t('La coupe se lit plus vite que des cases.', 'The section reads faster than boxes.'),
      o: t('Le temps qu’un pilote met à dire où est le vide, à quelle distance, et ce qu’il y a au-dessus, face à l’écran actuel de sa machine.', 'How long a driver takes to say where the void is, how far, and what is above it, against the current screen of his machine.'),
      w: t('Un pilote qui cherche la valeur dans le dessin au lieu de la lire. Les cases resteraient alors pour les chiffres, et seuls les liens seraient dessinés.', 'A driver who hunts for the value in the drawing instead of reading it. The boxes would then stay for the figures and only the links would be drawn.'),
    },
    {
      h: t('L’ingénieur de quart veut trois options, pas une recommandation.', 'The shift engineer wants three options, not a recommendation.'),
      o: t('Si, à 2 h du matin, il choisit vraiment entre les trois, ou s’il demande laquelle prendre.', 'Whether, at 2 am, he really chooses between the three, or asks which one to take.'),
      w: t('Une demande de recommandation. Les options seraient alors classées sans en choisir une, avec la raison, le pilier restant : un humain signe.', 'A request for a recommendation. The options would then be ranked without one being chosen, with the reason, the pillar unchanged: a person signs.'),
    },
    {
      h: t('La relève dessinée remplace la relève orale.', 'The drawn handover replaces the spoken one.'),
      o: t('Ce que le poste du matin demande encore à voix haute après avoir lu l’écran, sur cinq relèves.', 'What the morning shift still asks out loud after reading the screen, over five handovers.'),
      w: t('Des questions qui reviennent et que l’écran ne porte pas. Elles deviendraient des lignes du cartouche, ou la relève resterait orale, l’écran en appui.', 'Recurring questions the screen does not carry. They would become lines of the title block, or the handover would stay spoken, with the screen in support.'),
    },
  ];

  return (
    <main className={`relative block min-h-screen w-full overflow-x-clip font-sans ${styles.page}`}>
      <Header crumb="Colosse" />
      <ReadingSwitch />
      <Depth end={0.86} rise={0.9} />
      <noscript>
        <style>{'.px-fold{grid-template-rows:1fr}.px-fold>[data-fold-in]{visibility:visible;-webkit-mask-image:none;mask-image:none}'}</style>
      </noscript>

      {/* the cutterhead in dots, turning as one scrolls */}
      <Wheel />

      {/* the name, the promise, and the product in a hand: the Anomaly screen on a site tablet */}
      <section className="grid grid-cols-1 gap-x-3 gap-y-10 px-2 pt-16 md:grid-cols-12 md:items-end md:px-3 md:pt-[10vh]">
        <div className="md:col-span-4 md:pb-[6vh] md:pr-6 xl:col-span-4">
          <h1 className="text-[76px] font-medium leading-[0.86] tracking-[-0.05em] md:text-[clamp(80px,8.2vw,132px)]">Colosse</h1>
          <p className={`${H} mt-7 max-w-[15em]`}>{t('Le poste de pilotage d’un tunnelier, dessiné comme un plan.', 'The driving station of a tunnel boring machine, drawn like a plan.')}</p>
          <p className={`${FT} mt-5 max-w-[34ch] ${styles.mute}`}>{t('Une machine de 1 600 tonnes creuse sous Paris jour et nuit. J’ai conçu l’écran de la personne qui la pilote, et de celle qui décide quand le sol ne répond plus.', 'A 1,600-tonne machine digs under Paris day and night. I designed the screen of the person who drives it, and of the one who decides when the ground stops answering.')}</p>
        </div>
        <figure className="-mx-2 md:col-span-8 md:col-start-5 md:mx-0">
          <Image src={`${V}tablette-anomalie.jpg`} alt={t('Image de concept : l’écran Anomalie de Colosse sur une tablette de chantier, tenue par des mains gantées', 'Concept image: the Colosse Anomaly screen on a rugged site tablet, held in gloved hands')} width={2560} height={1920} priority sizes="(max-width: 768px) 100vw, 64vw" quality={90} className="block h-auto w-full md:max-h-[86svh] md:w-auto md:ml-auto" />
          <Cap className="mt-2 px-2 md:px-0 md:text-right">{t('Image de concept · l’écran Anomalie, de jour, sur une tablette de chantier', 'Concept image · the Anomaly screen, by day, on a site tablet')}</Cap>
        </figure>
      </section>

      <div className="px-2 md:px-3">
        {/* the facts and the thirty-second read, in one quiet band */}
        <section className={`grid grid-cols-1 gap-x-3 gap-y-8 pt-16 md:grid-cols-12 md:pt-[12vh] ${FT}`}>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-4 md:col-span-4 md:grid-cols-2">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className={styles.mute}>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          {[
            { k: t('Le problème', 'The problem'), v: t('Sous terre, tout est lié et tout vit dans des cases séparées. Le pilote fait les liens de tête, souvent la nuit.', 'Underground, everything is connected and everything lives in separate boxes. The driver makes the links in his head, often at night.') },
            { k: t('Ce que j’ai conçu', 'What I designed'), v: t('Cinq écrans qui dessinent le sous-sol comme un plan d’ingénieur, de jour comme de nuit, et un prototype qui se joue.', 'Five screens that draw the underground like an engineering drawing, by day and by night, and a playable prototype.') },
            { k: t('Le pilier', 'The pillar'), v: t('L’écran ne décide jamais. Il montre l’effet de chaque option, et une personne choisit.', 'The screen never decides. It shows the effect of each option, and a person chooses.') },
          ].map((x) => (
            <div key={x.k} className={`border-t ${styles.line} pt-3 md:col-span-2 xl:col-span-2 [&:nth-of-type(1)]:md:col-start-6`}>
              <div className="font-medium">{x.k}</div>
              <p className="mt-1 opacity-75">{x.v}</p>
            </div>
          ))}
          <div className="md:col-span-12">
            <Why label={t('Le contexte', 'The context')} className="max-w-[560px] opacity-80">
              <p>{t('Les tunneliers du Grand Paris Express font une dizaine de mètres de diamètre, avancent d’une douzaine de mètres par jour et creusent entre 15 et 55 mètres sous terre. Chacun porte le prénom de sa marraine. Colosse est le poste de pilotage d’un tunnelier fictif, Ysée, construit à partir de documents publics, de normes d’interface industrielle et d’un prototype codé.', 'The Grand Paris Express tunnel boring machines are about ten metres wide, advance a dozen metres a day and dig between 15 and 55 metres underground. Each one bears its godmother’s first name. Colosse is the driving station of a fictional machine, Ysée, built from public documents, industrial interface standards and a coded prototype.')}</p>
            </Why>
            <ReadingLine className={`${styles.mute} mt-4`} />
          </div>
        </section>

        {/* the product, at once: the driving screen in cab mode */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-6 pt-28 md:grid-cols-12 md:items-end md:pt-[24vh]">
          <div className="md:col-span-3 md:pb-2">
            <Line>{t('Une coupe du sous-sol, en direct, à la place des cases.', 'A live section of the ground, instead of boxes.')}</Line>
          </div>
          <Screen className="md:col-span-9 md:col-start-4" bare src={`${V}1-pilotage-cab.webp`} m={{ src: `${V}1-pilotage-cab-m.webp`, w: 1940, h: 1260 }} sizes="(max-width: 768px) 100vw, 74vw" alt={t('Écran Pilotage en mode cabine : la rue, les couches de sol, la nappe, le métro existant, la machine et la ligne du présent ; à droite, la pression de la roue par secteur', 'Driving screen in cab mode: the street, the ground layers, the water table, the existing metro, the machine and the line of the present; on the right, the wheel’s pressure by sector')} name={t('Pilotage', 'Driving')} who={t('le pilote, toute la nuit', 'the driver, all night')} note={t('Tout ce qui compte est à sa place réelle : l’immeuble au-dessus, le métro à côté, la nappe, la machine et la ligne du présent. Sous chaque immeuble, le tassement estimé. À droite, une seule chose : la roue, sa pression par secteur. Rien en couleur tant que tout va bien.', 'Everything that matters is in its real place: the building above, the metro beside, the water table, the machine and the line of the present. Under each building, the estimated settlement. On the right, one thing only: the wheel and its pressure by sector. Nothing in colour as long as all is well.')} />
        </section>

        {/* the machine itself, monumental, and one line */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-6 pt-28 md:grid-cols-12 md:items-center md:pt-[24vh]">
          <figure className="md:col-span-7">
            <div className="bg-[#050506]">
              <Image src={`${V}puits.jpg`} alt={t('Image de concept : vue plongeante dans un puits de lancement circulaire, de nuit ; au fond, la machine posée sur le béton mouillé, et un homme seul dans le cercle de sa lampe', 'Concept image: looking straight down a round launch shaft at night; at the bottom, the machine on the wet concrete, and one man alone in the circle of his lamp')} width={1344} height={896} sizes="(max-width: 768px) 100vw, 58vw" quality={90} className="block h-auto w-full" />
            </div>
            <Cap className="mt-2">{t('Image de concept · générée par IA, retouchée', 'Concept image · AI-generated, retouched')}</Cap>
          </figure>
          <div className="md:col-span-4 md:col-start-9">
            <p className={`${HX} max-w-[12ch]`}>{t('Dix mètres, 1 600 tonnes, sous Paris.', 'Ten metres, 1,600 tonnes, under Paris.')}</p>
          </div>
        </section>

        {/* what is at stake: the plate, the street above the machine */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-6 pt-28 md:grid-cols-12 md:pt-[24vh]">
          <div className="md:col-span-3">
            <Line>{t('Au-dessus, une école. Dessous, la machine. Tout est lié.', 'Above, a school. Below, the machine. Everything is connected.')}</Line>
            <div className="mt-6"><Grounds t={t} /></div>
          </div>
          <figure className="md:col-span-5 md:col-start-6">
            <Coupe className="max-md:hidden" />
            <CoupeM className="md:hidden" />
            <figcaption className={`${FT} mt-2`}>{t('Planche 01', 'Plate 01')}<span className={styles.mute}> · {t('la coupe, à l’échelle ; le sol en image de concept', 'the section, to scale; the ground as a concept image')}</span></figcaption>
          </figure>
        </section>

        {/* the language: the hatches of the drawings, the ground's names */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-28 md:grid-cols-12 md:pt-[24vh]">
          <div className="md:col-span-3">
            <Line>{t('Les ingénieurs lisent déjà des coupes. L’écran parle leur langue.', 'Engineers already read sections. The screen speaks their language.')}</Line>
            <div className="mt-10 md:mt-[8vh]"><Core t={t} /></div>
          </div>
          <Screen className="md:col-span-8 md:col-start-5 md:mt-[10vh]" src={`${V}1-pilotage-day-m.webp`} w={1940} h={1260} sizes="(max-width: 768px) 100vw, 66vw" alt={t('La coupe de l’écran Pilotage, de jour : immeubles, couches hachurées, nappe, métro existant, la machine et la ligne du présent', 'The section of the Driving screen, by day: buildings, hatched layers, water table, existing metro, the machine and the line of the present')} name={t('La coupe, de jour', 'The section, by day')} who={t('les hachures du plan, les cotes en direct', 'the drawing’s hatches, live dimensions')} note={t('Pas de jauge en arc, pas de néons : du noir et blanc, des traits, les hachures de chaque couche comme sur les plans. L’échelle verticale est exagérée ×3,4, comme sur les coupes de chantier, et l’écran le dit.', 'No arc gauges, no neon: black and white, lines, each layer’s hatch as on the drawings. The vertical scale is exaggerated ×3.4, as on site sections, and the screen says so.')} />
          <div className="md:col-span-8 md:col-start-5">
            <Why label={t('Qui voit quoi', 'Who sees what')} className={FT} inner="pt-2">
              <Roles t={t} />
            </Why>
          </div>
        </section>

        {/* 02:09: the void, red for the first time of the night */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-28 md:grid-cols-12 md:pt-[26vh]">
          <div className="md:col-span-10 md:col-start-2">
            <p className={`${HX} max-w-[20ch]`}>{t('Le rouge n’apparaît que pour décider.', 'Red only appears to decide.')}</p>
          </div>
          <Screen className="md:col-span-10 md:col-start-2" bare src={`${V}2-anomalie-cab.webp`} m={{ src: `${V}2-anomalie-cab-m.webp`, w: 1940, h: 1260 }} sizes="(max-width: 768px) 100vw, 82vw" alt={t('Écran Anomalie en mode cabine : le vide hachuré en rouge devant la roue, le tassement sous l’école, trois options, et deux boutons : appliquer, ou appeler la géotechnique', 'Anomaly screen in cab mode: the void hatched red ahead of the wheel, the settlement under the school, three options, and two buttons: apply, or call the geotechnical team')} name={t('Anomalie', 'Anomaly')} who={t('l’ingénieur de quart', 'the shift engineer')} note={t('À 02:09, la sonde répond comme un vide, 31,6 m devant la roue, sous l’école. Le rouge apparaît pour la première fois de la nuit, et seulement sur ce qui demande une décision : le vide, l’école, la valeur qui dépasserait le seuil. L’écran dit ce qu’il ne sait pas : « vide probable », forme et taille estimées, jusqu’à un forage.', 'At 02:09, the probe reads like a void, 31.6 m ahead of the wheel, under the school. Red appears for the first time that night, and only on what calls for a decision: the void, the school, the value that would cross the threshold. The screen says what it does not know: “probable void”, shape and size estimated, until a borehole.')} />
          <figure className="md:hidden">
            <Image src={`${V}2-anomalie-cab-decision.webp`} alt={t('La décision : trois options et leur effet sous l’école', 'The decision: three options and their effect under the school')} width={740} height={1330} sizes="100vw" quality={90} className="block h-auto w-full" />
          </figure>
        </section>

        {/* the pillar, to try */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-28 md:grid-cols-12 md:pt-[22vh]">
          <div className="md:col-span-3">
            <Line>{t('L’écran ne décide jamais. Il montre l’effet de chaque option, et quelqu’un signe.', 'The screen never decides. It shows the effect of each option, and someone signs.')}</Line>
          </div>
          <div className="md:col-span-8 md:col-start-5">
            <Options />
            <Why label={t('Quand ça ne marche pas', 'When it does not work')} className={`${FT} mt-8`} inner="pt-2">
              <div className="grid grid-cols-1 gap-x-3 gap-y-4 md:grid-cols-2">
                {degraded.map(([k, v]) => (
                  <div key={k} className={`border-t ${styles.line} pt-3`}>
                    <div className="font-medium">{k}</div>
                    <p className={`${styles.mute} mt-1 max-w-[46ch]`}>{v}</p>
                  </div>
                ))}
              </div>
              <p className={styles.mute}>{t('Ces modes dégradés sont des règles du système, écrites ici ; ils ne sont pas encore dessinés dans les écrans ni dans le prototype.', 'These degraded modes are rules of the system, written here; they are not yet drawn in the screens or in the prototype.')}</p>
            </Why>
          </div>
        </section>

        {/* the other screens, composed together: the ring, the chamber, the handover */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-10 pt-28 md:grid-cols-12 md:pt-[24vh]">
          <Screen className="md:col-span-6" bare src={`${V}4-voussoirs-cab.webp`} m={{ src: `${V}4-voussoirs-cab-m.webp`, w: 1900, h: 1320 }} sizes="(max-width: 768px) 100vw, 48vw" alt={t('Écran Voussoirs en mode cabine : l’anneau en construction vu de face, le voussoir V4 en cours, ses quatre contrôles', 'Segments screen in cab mode: the ring being built seen face-on, segment V4 in progress, its four checks')} name={t('Voussoirs', 'Segments')} who={t('le pilote · la machine construit le tunnel, anneau par anneau', 'the driver · the machine builds the tunnel, ring by ring')} note={t('Six voussoirs et une clé font un anneau de deux mètres. Posés en hachures, en cours en jaune-vert, suivants en pointillés. Les quatre contrôles du voussoir en cours sur une ligne chacun ; un seul en ambre, les boulons à serrer.', 'Six segments and a key make a two-metre ring. Placed ones hatched, the current one in yellow-green, the next ones dotted. The current segment’s four checks on one line each; only one in amber, the bolts to tighten.')} />
          <Screen className="md:col-span-6 md:mt-[16vh]" bare src={`${V}5-hyperbare-cab.webp`} m={{ src: `${V}5-hyperbare-cab-m.webp`, w: 1920, h: 1300 }} sizes="(max-width: 768px) 100vw, 48vw" alt={t('Écran Sous pression en mode cabine : la roue bloquée et les molettes à changer, le profil de pression, l’heure de sortie au plus tard, l’équipe de trois', 'Under pressure screen in cab mode: the locked wheel and the cutters to change, the pressure profile, the latest exit time, the crew of three')} name={t('Sous pression', 'Under pressure')} who={t('le pilote et le chef d’opération hyperbare', 'the driver and the hyperbaric operations leader')} note={t('Pour changer une molette, trois personnes entrent devant la roue, sous 2,5 bars, et en ressortent par paliers. L’écran met sous les yeux de la cabine le temps passé et l’heure de sortie au plus tard. Il ne remplace rien des procédures du Code du travail.', 'To change a cutter, three people go in front of the wheel, under 2.5 bar, and come out in stages. The screen puts the time spent and the latest exit time under the cab’s eyes. It replaces none of the Labour Code procedures.')} />
          <Screen className="md:col-span-8 md:col-start-3 md:mt-[8vh]" src={`${V}3-releve-day.webp`} m={{ src: `${V}3-releve-day-m.webp`, w: 2740, h: 910 }} sizes="(max-width: 768px) 100vw, 66vw" alt={t('Écran Relève, de jour : la nuit dessinée le long du tunnel, ce qui change pour le poste du matin, et le cartouche de relève', 'Handover screen, by day: the night drawn along the tunnel, what changes for the morning shift, and the handover title block')} name={t('Relève', 'Handover')} who={t('le poste de nuit et le poste du matin · la relève est un plan signé', 'the night shift and the morning shift · the handover is a signed drawing')} note={t('Chaque événement de la nuit est épinglé là où il s’est passé, sur les anneaux posés. Ce qui change pour le poste du matin est barré puis remplacé, et la relève se signe dans un cartouche, comme un plan : établi par, décidé par, repris par.', 'Each event of the night is pinned where it happened, on the rings laid. What changes for the morning shift is crossed out and replaced, and the handover is signed in a title block, like a drawing: drawn up by, decided by, taken over by.')} />
        </section>

        {/* day and cab: every screen exists in both, from the same tokens */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-28 md:grid-cols-12 md:pt-[24vh]">
          <div className="md:col-span-3">
            <Line>{t('La nuit, un écran blanc éblouit. Chaque écran existe aussi en sombre.', 'At night, a white screen dazzles. Every screen also exists in dark.')}</Line>
          </div>
          <figure className="md:col-span-9 md:col-start-4">
            <Image src={`${V}cabine.jpg`} alt={t('Image de concept : la cabine de pilotage la nuit ; le pilote, casque sur la tête, dans la seule lumière de l’écran Pilotage en mode cabine', 'Concept image: the driving cab at night; the driver, helmet on, in the only light of the Driving screen in cab mode')} width={1344} height={896} sizes="(max-width: 768px) 100vw, 74vw" quality={90} className="block h-auto w-full" />
            <Cap className="mt-2">{t('Image de concept · photo générée par IA, l’écran Pilotage incrusté', 'Concept image · AI-generated photo, the Driving screen composited')}</Cap>
          </figure>
          <div className="md:col-span-9 md:col-start-4 md:mt-[8vh]">
            <Compare
              pairs={[
                { name: t('Anomalie', 'Anomaly'), day: `${V}2-anomalie-day.webp`, night: `${V}2-anomalie-cab.webp`, alt: t('Anomalie', 'Anomaly') },
                { name: t('Pilotage', 'Driving'), day: `${V}1-pilotage-day.webp`, night: `${V}1-pilotage-cab.webp`, alt: t('Pilotage', 'Driving') },
              ]}
            />
          </div>
          <div className="md:col-span-12 md:mt-[8vh]">
            <ColosseSystem />
          </div>
        </section>

        {/* what comes next: the realistic version 1, three bets */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-28 md:grid-cols-12 md:pt-[24vh]">
          <div className="md:col-span-3">
            <Line>{t('Ce que je teste d’abord, avant tout écran dans une cabine.', 'What I test first, before any screen in a cab.')}</Line>
          </div>
          <div className={`${FT} md:col-span-8 md:col-start-5`}>
            <p className={`${HM} max-w-[30ch]`}>{t('La version 1 : la relève seule, sur une tablette, sans toucher à la conduite.', 'Version 1: the handover alone, on a tablet, without touching the driving.')}</p>
            <p className="mt-4 max-w-[60ch] opacity-75">{t('Le pilotage d’un tunnelier est un système certifié que personne ne remplace par un prototype. La première version lit les données que la machine enregistre déjà et les dessine le long du tunnel. Elle se livre sans rien modifier, et elle teste le langage de la coupe en grandeur réelle.', 'A TBM’s control system is certified and nobody replaces it with a prototype. The first version reads the data the machine already records and draws it along the tunnel. It ships without changing anything, and it tests the section language at full scale.')}</p>
            <div className="mt-8">
              {bets.map((x, i) => (
                <div key={i} className={`grid grid-cols-1 gap-x-3 border-t ${styles.line} py-4 lg:grid-cols-8`}>
                  <p className={`${HM} lg:col-span-5`}>
                    <span className={`tabular-nums ${styles.mute}`}>{i + 1}</span> {x.h}
                  </p>
                  <Why label={t('Comment je le saurais', 'How I would know')} className="lg:col-span-8 mt-2" inner="grid grid-cols-1 gap-3 pt-2 lg:grid-cols-2">
                    <p><span className={styles.mute}>{t('J’observerais : ', 'I would watch: ')}</span>{x.o}</p>
                    <p><span className={styles.mute}>{t('Changerait la conception : ', 'Would change the design: ')}</span>{x.w}</p>
                  </Why>
                </div>
              ))}
            </div>
            <Why label={t('Par quoi je commencerais', 'Where I would start')} className="mt-4" inner="pt-2 space-y-3">
              <p>{t('Par la relève, imprimée : l’écran Relève sur une feuille A3, posé à côté de la feuille de relève réelle d’un chantier, lu par deux pilotes et un chef de poste à la fin d’une nuit. Trente minutes chacun, trois questions : où est passée la nuit, qu’est-ce qui change pour moi, à qui je parle si je ne comprends pas. Puis la coupe, sur l’écran actuel de leur machine, en image fixe, avant tout prototype en cabine.', 'With the handover, printed: the Handover screen on an A3 sheet, laid beside a site’s real handover sheet, read by two drivers and one shift leader at the end of a night. Thirty minutes each, three questions: where did the night go, what changes for me, who do I talk to if I do not understand. Then the section, on their machine’s current screen, as a still, before any prototype in a cab.')}</p>
              <p className={styles.mute}>{t('Comment je saurais que ça marche : le vide situé, à sa distance et sous son immeuble, en moins de dix secondes ; moins de questions à voix haute à la relève qu’avec la feuille actuelle ; chaque décision de la nuit retrouvée avec son option, son nom et son heure.', 'How I would know it works: the void placed, at its distance and under its building, in under ten seconds; fewer questions out loud at handover than with the current sheet; each decision of the night found with its option, its name and its time.')}</p>
            </Why>
          </div>
        </section>
      </div>

      {/* the prototype: the one staged moment. What the probe perceives, then the night to play */}
      <section className="mt-28 bg-[#0b0b0a] px-2 pb-16 pt-16 text-[#ecebe4] md:mt-[24vh] md:px-3 md:pb-[14vh] md:pt-[16vh]" data-top-dark>
        <div className="grid grid-cols-1 gap-x-3 gap-y-8 md:grid-cols-12">
          <figure className="md:col-span-12">
            <Image src={`${V}cliche.jpg`} alt={t('Image de concept : la machine en radiographie à 22 mètres sous terre, le sol lu comme un champ de densités, et à 31,6 mètres devant la roue une poche froide, le vide', 'Concept image: the machine as a radiograph 22 metres underground, the ground read as a field of densities, and 31.6 metres ahead of the wheel a cold pocket, the void')} width={3200} height={1200} sizes="100vw" quality={88} className="block h-auto w-full" />
            <p className={`${FT} mt-2 text-white/50`}>{t('Image de concept · ce que perçoit la sonde à 02:09', 'Concept image · what the probe perceives at 02:09')}</p>
          </figure>
          <div className="md:col-span-3 md:mt-[10vh]">
            <p className={`${HM} max-w-[18ch]`}>{t('Fais avancer la machine. Décide quoi faire face au vide. Passe la main au matin.', 'Move the machine forward. Decide what to do about the void. Hand over to the morning.')}</p>
            <p className={`${FT} mt-4 text-white/55`}>{t('Codé en HTML et SVG, en français et en anglais, de jour et en mode cabine. La nuit entière se joue en deux minutes.', 'Coded in HTML and SVG, in French and in English, by day and in cab mode. The whole night plays in two minutes.')}</p>
            <p className={`${FT} mt-4`}>
              <a href="/colosse/prototype/index.html" target="_blank" rel="noreferrer" className="px-quiet underline decoration-white/30 underline-offset-[3px] hover:decoration-white">
                {t('Ouvrir en plein écran', 'Open full screen')} ↗
              </a>
            </p>
          </div>
          <div className="md:col-span-9 md:col-start-4 md:mt-[10vh]">
            <div className="md:hidden">
              <video src="/colosse/colosse-prototype-v2.mp4" muted playsInline autoPlay loop className="block h-auto w-full" aria-label={t('Vidéo du prototype : la machine détecte le vide, l’option A est choisie, puis la relève de 6 h est signée', 'Prototype video: the machine detects the void, option A is chosen, then the 6 am handover is signed')} />
              <p className={`${FT} mt-2 text-white/50`}>{t('Le prototype se joue sur ordinateur.', 'The prototype is played on a computer.')}</p>
            </div>
            <div className="hidden aspect-[16/10] w-full md:block">
              <iframe src="/colosse/prototype/index.html" title={t('Prototype Colosse', 'Colosse prototype')} className="h-full w-full" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      <div className="px-2 md:px-3">
        <section className={`grid grid-cols-1 gap-x-3 gap-y-6 pt-16 md:grid-cols-12 md:pt-[12vh] ${FT}`}>
          <div className="md:col-span-8 md:col-start-5">
            <Why label={t('Les mots du chantier', 'The words of the site')} className="max-w-none" inner="grid grid-cols-1 gap-x-3 gap-y-3 md:grid-cols-2 pt-2">
              {glossary.map(([k, v]) => (
                <p key={k} className="max-w-[46ch]"><span className="font-medium">{k}</span> <span className={styles.mute}>{v}</span></p>
              ))}
            </Why>
          </div>
          <div className={`space-y-1 border-t ${styles.line} pt-3 ${styles.mute} md:col-span-8 md:col-start-5`}>
            <p className="text-[var(--ink)]">{t('Sources', 'Sources')}</p>
            <p>{t('Le tronçon, l’école, le vide, les valeurs affichées et les noms sont fictifs. Les ordres de grandeur, les normes et les règles de sécurité viennent des documents ci-dessous.', 'The stretch, the school, the void, the values shown and the names are fictional. The orders of magnitude, the standards and the safety rules come from the documents below.')}</p>
            {sources.map(([label, href]) => (
              <p key={href}><a className="underline underline-offset-2" href={href} target="_blank" rel="noreferrer">{label}</a></p>
            ))}
          </div>
        </section>
      </div>

      <div className="h-24 md:h-[16vh]" />
      <NextProject path={pathname} whole />
    </main>
  );
}
