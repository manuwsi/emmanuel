'use client';

import { ReactNode, useEffect, useRef } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { FT } from '@/components/project/ProjectPage';
import { useT } from '@/components/i18n';
import { ReadingLine, ReadingProvider, ReadingSwitch, Why, useReading } from '@/components/proxy/Reading';
import Header from '@/components/Header';
import NextProject from '@/components/dot/NextProject';
import DotText from '@/components/dot/DotText';
import Depth from '@/components/colosse/Depth';
import Wheel from '@/components/colosse/Wheel';
import Scale from '@/components/colosse/Scale';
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

/** A chapter's note: its label decodes in dots, its depth on the right, one sentence stays, the rest folds into the study. */
function Note({ label, depth, lede, more, children, className = '' }: { label: string; depth?: string; lede?: string; more?: string; children?: ReactNode; className?: string }) {
  return (
    <div className={`${FT} ${className}`} data-chapter={label}>
      <h3 className={`grid grid-cols-[1fr_auto] gap-3 ${styles.mute}`}>
        <DotText text={label} play="view" />
        {depth && <span className="tabular-nums text-[var(--ink)]">{depth}</span>}
      </h3>
      {lede && <p className="mt-3 max-w-[38ch] font-medium">{lede}</p>}
      {children && (
        <Why label={more} className="mt-3 max-w-[440px] opacity-75">
          {children}
        </Why>
      )}
    </div>
  );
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

/**
 * The descent: between the element marked data-dusk and the one marked data-dawn, the page's paper goes from white to the cab's black
 * and its ink from black to the cab's off-white, as the reader goes down; from data-dawn to data-dawn-end it comes back up with the morning crew.
 * The colours are the product's own day and cab tokens. Written as CSS variables on the page, so every drawing follows.
 */
function useDescent(page: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = page.current;
    if (!el) return;
    const dusk = el.querySelector<HTMLElement>('[data-dusk]');
    const dawn = el.querySelector<HTMLElement>('[data-dawn]');
    const dawnEnd = el.querySelector<HTMLElement>('[data-dawn-end]');
    if (!dusk || !dawn || !dawnEnd) return;
    const DAY = { p: [255, 255, 255], i: [10, 10, 10] };
    const CAB = { p: [11, 11, 10], i: [236, 235, 228] };
    const ease = (u: number) => u * u * (3 - 2 * u);
    let raf = 0;
    const abs = (e: HTMLElement) => e.getBoundingClientRect().top + window.scrollY;
    const paint = () => {
      raf = 0;
      const eye = window.scrollY + window.innerHeight * 0.55;
      const d0 = abs(dusk), d1 = d0 + dusk.offsetHeight, a0 = abs(dawn), a1 = abs(dawnEnd);
      let k = 0;
      if (eye < d0) k = 0;
      else if (eye < d1) k = ease((eye - d0) / Math.max(1, d1 - d0));
      else if (eye < a0) k = 1;
      else if (eye < a1) k = 1 - ease((eye - a0) / Math.max(1, a1 - a0));
      else k = 0;
      // the paper takes the whole stretch; the ink flips in the middle of it, in a short window, so the text never sinks into a mid grey
      const ki = ease(Math.min(1, Math.max(0, (k - 0.4) / 0.2)));
      const mix = (a: number[], b: number[], q: number) => a.map((v, j) => Math.round(v + (b[j] - v) * q));
      const p = mix(DAY.p, CAB.p, k), i = mix(DAY.i, CAB.i, ki);
      el.style.setProperty('--paper', `rgb(${p.join(',')})`);
      el.style.setProperty('--ink', `rgb(${i.join(',')})`);
      el.style.setProperty('--ink-rgb', i.join(','));
      el.dataset.dark = k > 0.5 ? '1' : '0';
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(paint); };
    paint();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); if (raf) cancelAnimationFrame(raf); };
  }, [page]);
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
  const page = useRef<HTMLElement>(null);
  useDescent(page);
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
    [t('Chambre d’abattage', 'Excavation chamber'), t('L’espace entre la roue et la cloison, tenu sous pression pour soutenir le terrain.', 'The space between the wheel and the bulkhead, kept under pressure to hold the ground.')],
    [t('Voussoir', 'Segment'), t('Une pièce de béton de l’anneau. Six et une clé font un anneau de deux mètres.', 'One concrete piece of the ring. Six and a key make a two-metre ring.')],
    [t('PK', 'Chainage'), t('Le point kilométrique : la position le long du tracé. PK 3+320 = 3 320 m.', 'The chainage: the position along the alignment. 3+320 = 3,320 m.')],
    [t('Tassement', 'Settlement'), t('De combien le sol descend en surface au passage de la machine, en millimètres. Les seuils fixent où l’on surveille, où l’on alerte, où l’on arrête.', 'How much the ground sinks at the surface as the machine passes, in millimetres. Thresholds set where one watches, alerts, stops.')],
    [t('Hyperbare', 'Hyperbaric'), t('Sous une pression supérieure à l’air libre. On en ressort par paliers, lentement, comme un plongeur.', 'Under a pressure above open air. One comes out in stages, slowly, like a diver.')],
  ];

  return (
    <main ref={page} className={`relative block min-h-screen w-full overflow-x-clip font-sans ${styles.page}`}>
      <Header crumb="Colosse" />
      <ReadingSwitch />
      <Depth />
      <noscript>
        <style>{'.px-fold{grid-template-rows:1fr}.px-fold>[data-fold-in]{visibility:visible;-webkit-mask-image:none;mask-image:none}'}</style>
      </noscript>

      {/* THE OPENING — the cutterhead drawn in dots, turning as one scrolls, and the three numbers of the machine */}
      <Wheel />

      {/* THE HEAD — the name and the promise, and at once the product: the driving screen, by day, the street above the machine */}
      <section className="grid grid-cols-1 gap-x-3 gap-y-10 px-2 pb-6 pt-16 md:min-h-[100svh] md:grid-cols-12 md:content-end md:px-3 md:pb-[8vh] md:pt-[12vh]">
        <div className="md:col-span-4 md:self-end md:pr-6 xl:col-span-3">
          <h1 className="text-[76px] font-medium leading-[0.86] tracking-[-0.05em] md:text-[clamp(80px,8.2vw,132px)]">Colosse</h1>
          <p className={`${H} mt-7 max-w-[15em]`}>{t('Une machine de 1 600 tonnes creuse sous Paris jour et nuit. J’ai dessiné l’écran de la personne qui la pilote.', 'A 1,600-tonne machine digs under Paris day and night. I designed the screen of the person who drives it.')}</p>
        </div>
        <div className="md:col-span-7 md:col-start-6">
          <Screen priority src="/colosse/1-pilotage.webp" m={{ src: '/colosse/z/coupe-jour-m.webp', w: 1440, h: 1120 }} sizes="(max-width: 768px) 100vw, 58vw" alt={t('L’écran de pilotage, de jour : la rue, les couches de sol, la machine à 22 mètres et la ligne du présent ; en bas, la roue, la rue vue du dessus et l’avancée de la nuit', 'The driving screen, by day: the street, the ground layers, the machine at 22 metres and the line of the present; below, the wheel, the street from above and the night’s progress')} name={t('Pilotage', 'Driving')} who={t('le pilote, toute la nuit', 'the driver, all night')} note={t('En haut, la coupe : les immeubles, les couches, la nappe, le métro existant, la machine et la ligne du présent. Sous chaque immeuble, le tassement estimé. En bas, la roue de face, la rue vue du dessus, l’avancée du poste. Rien en couleur tant que tout va bien.', 'At the top, the section: the buildings, the layers, the water table, the existing metro, the machine and the line of the present. Under each building, the estimated settlement. Below, the wheel face-on, the street from above, the shift’s progress. Nothing in colour as long as all is well.')} />
          <dl className={`${FT} mt-8 grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-4`}>
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className={styles.mute}>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <Why label={t('Le contexte', 'The context')} className={`${FT} mt-5 max-w-[520px] opacity-80`}>
            <p>{t('Les tunneliers du Grand Paris Express font une dizaine de mètres de diamètre, avancent d’une douzaine de mètres par jour et creusent entre 15 et 55 mètres sous terre. Chacun porte le prénom de sa marraine. Colosse est le poste de pilotage d’un tunnelier fictif, Ysée, construit à partir de documents publics, de normes d’interface industrielle et d’un prototype codé.', 'The Grand Paris Express tunnel boring machines are about ten metres wide, advance a dozen metres a day and dig between 15 and 55 metres underground. Each one bears its godmother’s first name. Colosse is the driving station of a fictional machine, Ysée, built from public documents, industrial interface standards and a coded prototype.')}</p>
          </Why>
        </div>
      </section>

      <div className="px-2 md:px-3">
        {/* THE ESSENTIALS — the thirty-second read */}
        <section className={`grid grid-cols-1 gap-x-3 gap-y-8 pt-16 md:grid-cols-12 md:pt-[10vh] ${FT}`}>
          {[
            { k: t('Le problème', 'The problem'), v: t('Sous terre, tout est lié et tout vit dans des cases séparées. Le pilote fait les liens de tête, souvent la nuit.', 'Underground, everything is connected and everything lives in separate boxes. The driver makes the links in his head, often at night.') },
            { k: t('Ce que j’ai conçu', 'What I designed'), v: t('Un poste qui dessine le sous-sol comme un plan d’ingénieur, chaque information à sa place réelle, de jour comme de nuit.', 'A station that draws the underground like an engineering drawing, every piece of information in its real place, by day and by night.') },
            { k: t('Le pilier', 'The pillar'), v: t('L’écran ne décide jamais. Il montre l’effet de chaque option, et une personne choisit.', 'The screen never decides. It shows the effect of each option, and a person chooses.') },
          ].map((x) => (
            <div key={x.k} className={`border-t ${styles.line} pt-3 md:col-span-3`}>
              <div className="font-medium">{x.k}</div>
              <p className="mt-1 opacity-75">{x.v}</p>
            </div>
          ))}
          <ReadingLine className={`${styles.mute} md:col-span-3 md:col-start-10 md:self-end md:text-right`} />
        </section>

        {/* 01 — THE SURFACE: the machine, large and dark; the drawing, small and white, under the sentence. The street above, the machine below. */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-28 md:grid-cols-12 md:pt-[24vh]" data-chapter={t('01 → La surface', '01 → The surface')}>
          <div className="flex flex-col md:col-span-4 md:row-start-1">
            <p className={`${HX} max-w-[13ch]`}>{t('Au-dessus, une école. À 22 mètres sous elle, la machine.', 'Above, a school. Twenty-two metres under it, the machine.')}</p>
            <figure className="mt-10 md:mt-auto md:w-[86%] md:pt-[10vh]">
              <Coupe className="max-md:hidden" />
              <CoupeM className="md:hidden" />
              <figcaption className={`${FT} mt-2`}>{t('Planche 01', 'Plate 01')}<span className={styles.mute}> · {t('la coupe, à l’échelle', 'the section, to scale')}</span></figcaption>
            </figure>
          </div>
          <figure className="md:col-span-8 md:col-start-5 md:row-start-1 md:self-end">
            <div className="bg-[#050506]">
              <Image src="/colosse/roue.jpg" alt={t('Image de concept : la roue de coupe d’un tunnelier, dix mètres de diamètre, dans son puits de départ, une seule lampe de chantier ; une personne se tient devant', 'Concept image: the cutterhead of a tunnel boring machine, ten metres across, in its launch shaft under one site lamp; a person stands in front of it')} width={2400} height={1500} sizes="(max-width: 768px) 100vw, 66vw" quality={88} className="block h-auto w-full" />
            </div>
            <Cap className="mt-2">{t('Image de concept · rendu 3D, dix mètres de diamètre', 'Concept image · 3D render, ten metres across')}</Cap>
          </figure>
          <Grounds t={t} />
        </section>
      </div>

      {/* 02 — THE SCALE: the camera pulls back from a person to the whole machine */}
      <div className="mt-24 px-2 md:mt-[16vh] md:px-3">
        <Scale label={t('02 → L’échelle', '02 → The scale')} />
      </div>

      <div className="px-2 md:px-3">
        {/* the threshold: half a screen of ground where the page goes from the street's white to the cab's black */}
        <div data-dusk aria-hidden className="h-[40vh] md:h-[55vh]" />

        {/* 03 — THE DESCENT: the ground's names as a core, beside the screen that draws them */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-10 md:grid-cols-12" data-chapter={t('03 → La descente', '03 → The descent')}>
          <div className="md:col-span-3 md:row-start-1">
            <p className={`${HX} max-w-[11ch]`}>{t('Un plan vivant, pas un tableau de bord.', 'A living drawing, not a dashboard.')}</p>
            <div className="mt-10 md:mt-[9vh]"><Core t={t} /></div>
          </div>
          <Screen className="md:col-span-8 md:col-start-5 md:row-start-1 md:mt-[14vh]" bare src="/colosse/z/coupe-nuit.webp" w={1680} h={1080} sizes="(max-width: 768px) 100vw, 66vw" alt={t('La coupe de l’écran de pilotage, de près, en mode cabine : immeubles, couches hachurées, nappe, métro existant, la machine et la ligne du présent', 'The section of the driving screen, close, in cab mode: buildings, hatched layers, water table, existing metro, the machine and the line of the present')} name={t('La coupe, de près', 'The section, close')} who={t('les hachures du plan, les cotes en direct', 'the drawing’s hatches, live dimensions')} note={t('Les ingénieurs lisent déjà des coupes, des hachures et des cotes. L’écran parle leur langue au lieu d’en inventer une : pas de jauge en arc, pas de néons. L’échelle verticale est exagérée ×3,4, comme sur les coupes de chantier, et l’écran le dit.', 'Engineers already read sections, hatches and dimensions. The screen speaks their language instead of inventing one: no arc gauges, no neon. The vertical scale is exaggerated ×3.4, as on site sections, and the screen says so.')} />
          <Why label={t('Qui voit quoi', 'Who sees what')} className={`${FT} md:col-span-8 md:col-start-5`} inner="pt-2">
            <Roles t={t} />
          </Why>
        </section>

        {/* 04 — 02:09: the void. The page is the cab at night now. The hour, the sentence, the screen; then the decision, to try. */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-10 pt-[18vh] md:grid-cols-12 md:pt-[26vh]" data-chapter={t('04 → Le vide', '04 → The void')}>
          <div className="md:col-span-7 md:row-start-1">
            <p className={`${styles.mute} ${FT}`}>{t('04 → Le vide · −22 m', '04 → The void · −22 m')}</p>
            <p className={`${styles.clock} ${styles.red} mt-4 text-[28vw] font-medium md:text-[15vw]`}>02:09</p>
          </div>
          <div className="md:col-span-4 md:col-start-9 md:row-start-1 md:self-end md:pb-[1.4vw]">
            <p className={`${H} max-w-[17em]`}>{t('La sonde répond comme un vide, 31,6 m devant la roue, sous l’école. L’écran ne décide jamais : il montre, et quelqu’un signe.', 'The probe reads like a void, 31.6 m ahead of the wheel, under the school. The screen never decides: it shows, and someone signs.')}</p>
          </div>
          <Screen className="md:col-span-10 md:col-start-2 md:mt-[8vh]" bare src="/colosse/2-anomalie-nuit.webp" m={{ src: '/colosse/z/anomalie-nuit-m.webp', w: 1960, h: 1120 }} sizes="(max-width: 768px) 100vw, 82vw" alt={t('Écran Anomalie en mode cabine : le vide hachuré en rouge devant la roue, le tassement sous l’école, et trois options', 'Anomaly screen in cab mode: the void hatched red ahead of the wheel, the settlement under the school, and three options')} name={t('Anomalie', 'Anomaly')} who={t('l’ingénieur de quart', 'the shift engineer')} note={t('Le rouge apparaît pour la première fois de la nuit, et seulement sur ce qui demande une décision : le vide, l’école, la valeur qui dépasserait le seuil. Le reste de l’écran ne change pas.', 'Red appears for the first time that night, and only on what calls for a decision: the void, the school, the value that would cross the threshold. The rest of the screen does not change.')} />
          <div className="md:col-span-9 md:col-start-4 md:mt-[18vh]">
            <p className={`${FT} ${styles.mute} mb-5`}>{t('La décision, à essayer', 'The decision, to try')}</p>
            <Options />
          </div>
          <Why label={t('Quand ça ne marche pas', 'When it does not work')} className={`${FT} md:col-span-8 md:col-start-5 md:mt-[4vh]`} inner="pt-2">
            <div className="grid grid-cols-1 gap-x-3 gap-y-4 md:grid-cols-2">
              {[
                [t('La sonde tombe en panne', 'The probe fails'), t('Le terrain devant la roue repasse en gris « non sondé », avec le modèle géotechnique de l’étude à la place, et l’écran le dit en toutes lettres. La vitesse revient à la consigne contractuelle.', 'The ground ahead of the wheel goes back to grey “not probed”, with the study’s geotechnical model instead, and the screen says so in words. The speed returns to the contractual setting.')],
                [t('Deux anomalies à la fois', 'Two anomalies at once'), t('Une seule est ouverte à la fois, la plus proche de la roue. L’autre attend, dessinée, sans couleur : « 1 en attente ». Pas d’avalanche.', 'Only one is open at a time, the closest to the wheel. The other waits, drawn, without colour: “1 pending”. No flood.')],
                [t('Personne ne répond en surface', 'Nobody answers at the surface'), t('Après un délai, la machine ralentit d’elle-même à la vitesse de sûreté : la seule chose qu’elle fait seule, et c’est un ralentissement, jamais un choix.', 'After a delay, the machine slows itself to the safe speed: the one thing it does on its own, and it is a slowdown, never a choice.')],
                [t('Des gants, des vibrations', 'Gloves, vibration'), t('Les cibles font au moins 56 px, la décision se confirme en deux gestes, et rien d’important ne se fait en glissant.', 'Targets are at least 56 px, a decision is confirmed in two touches, and nothing important is done by dragging.')],
              ].map(([k, v]) => (
                <div key={k} className={`border-t ${styles.line} pt-3`}>
                  <div className="font-medium">{k}</div>
                  <p className={`${styles.mute} mt-1 max-w-[46ch]`}>{v}</p>
                </div>
              ))}
            </div>
            <p className={styles.mute}>{t('Ces modes dégradés sont des règles du système, écrites ici ; ils ne sont pas encore dessinés dans les écrans ni dans le prototype.', 'These degraded modes are rules of the system, written here; they are not yet drawn in the screens or in the prototype.')}</p>
          </Why>
        </section>

        {/* 05 — THE CAB: at night, a white screen dazzles; every screen exists in dark. The plate of the system. */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-24 md:grid-cols-12 md:pt-[22vh]">
          <p className={`${HX} max-w-[22ch] md:col-span-8 md:col-start-5 md:row-start-1`}>{t('La nuit, dans une cabine, un écran blanc éblouit.', 'At night, in a cab, a white screen dazzles.')}</p>
          <Note label={t('05 → La cabine', '05 → The cab')} depth="−22 m" lede={t('Chaque écran existe en sombre. Mêmes repères, mêmes hachures ; seule la ligne du présent passe en jaune-vert.', 'Every screen exists in dark. Same landmarks, same hatches; only the line of the present turns yellow-green.')} className="max-md:order-first md:col-span-3 md:row-start-1 md:pt-[9px]">
            <p>{t('Six tokens, deux jeux de valeurs. Les écrans n’utilisent que ces noms, et tout le produit passe en mode cabine sans redessiner un composant. C’est aussi ce que fait cette page depuis la descente.', 'Six tokens, two sets of values. The screens only use these names, and the whole product switches to cab mode without redrawing a component. It is also what this page has been doing since the descent.')}</p>
          </Note>
          <div className="md:col-span-12 md:mt-[4vh]">
            <Compare
              pairs={[
                { name: t('Pilotage', 'Driving'), day: '/colosse/1-pilotage.webp', night: '/colosse/1-pilotage-nuit.webp', alt: t('Pilotage', 'Driving') },
                { name: t('Anomalie', 'Anomaly'), day: '/colosse/2-anomalie.webp', night: '/colosse/2-anomalie-nuit.webp', alt: t('Anomalie', 'Anomaly') },
              ]}
            />
          </div>
          <div className="md:col-span-12 md:mt-[4vh]">
            <ColosseSystem night />
          </div>
        </section>

        {/* 06 — BEHIND: the machine builds the tunnel itself, ring by ring */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-24 md:grid-cols-12 md:pt-[22vh]">
          <Note label={t('06 → Derrière', '06 → Behind')} depth="−22 m" lede={t('Derrière la roue, la machine construit le tunnel elle-même, anneau par anneau.', 'Behind the wheel, the machine builds the tunnel itself, ring by ring.')} className="md:col-span-3 md:pt-[9px]">
            <p>{t('Chaque anneau fait deux mètres : six voussoirs de béton et une clé, posés par un bras. Posés en hachures, en cours en gras, suivants en pointillés. À droite, les tolérances à tenir, et la queue du bouclier, là où le coulis remplit le vide entre l’anneau et le terrain.', 'Each ring is two metres: six concrete segments and a key, placed by an arm. Placed ones hatched, the current one bold, the next ones dotted. On the right, the tolerances to hold, and the shield tail, where grout fills the gap between the ring and the ground.')}</p>
          </Note>
          <p className={`${HX} max-w-[20ch] md:col-span-8 md:col-start-5`}>{t('Six voussoirs et une clé, toutes les deux heures.', 'Six segments and a key, every two hours.')}</p>
          <figure className="-mx-2 md:col-span-12 md:-mx-3 md:mt-[4vh]">
            <Image src="/colosse/anneaux.jpg" alt={t('Image de concept : le tunnel vu de la queue du bouclier, les anneaux de voussoirs qui s’éloignent sous les lampes, une personne sur la passerelle', 'Concept image: the tunnel seen from the shield tail, the segment rings receding under the lamps, a person on the walkway')} width={2400} height={1500} sizes="100vw" quality={88} className="block h-auto w-full" />
            <Cap className="mt-2 px-2 md:px-0 md:pl-3">{t('Image de concept · rendu 3D. Des anneaux de deux mètres, 8,70 m de diamètre intérieur.', 'Concept image · 3D render. Two-metre rings, 8.70 m internal diameter.')}</Cap>
          </figure>
          <div className="md:col-span-12 md:mt-[4vh]">
            <Screen src="/colosse/4-voussoirs-nuit.webp" m={{ src: '/colosse/z/voussoirs-nuit-m.webp', w: 1120, h: 1170 }} alt={t('Écran Voussoirs en mode cabine : l’anneau 1 284 en construction, le voussoir V4 en cours, ses tolérances', 'Segments screen in cab mode: ring 1,284 being built, segment V4 in progress, its tolerances')} name={t('Voussoirs, 02:16', 'Segments, 02:16')} who={t('Écran Voussoirs · le pilote', 'Segments screen · the driver')} note={t('Le bras de l’érecteur à 125°, le voussoir V4 en gras, ses quatre contrôles sur une ligne chacun : angle, décalage, joint, boulons. Un seul en ambre : les boulons à serrer.', 'The erector arm at 125°, segment V4 in bold, its four checks on one line each: angle, offset, gasket, bolts. Only one in amber: the bolts to tighten.')} />
          </div>
        </section>

        {/* 07 — THE CHAMBER: people go in front of the wheel, under pressure */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-24 md:grid-cols-12 md:pt-[22vh]">
          <p className={`${HX} max-w-[22ch] md:col-span-8 md:col-start-5 md:row-start-1`}>{t('Pour changer une molette, trois personnes entrent devant la roue, sous 2,5 bars.', 'To change a cutter, three people go in front of the wheel, under 2.5 bar.')}</p>
          <Note label={t('07 → La chambre', '07 → The chamber')} depth="−22 m" lede={t('Après une intervention sous pression, on ressort par paliers. L’écran suit l’équipe, le temps passé et l’heure de sortie à ne pas dépasser.', 'After working under pressure, the crew comes out in stages. The screen tracks the team, the time spent and the exit time not to exceed.')} className="max-md:order-first md:col-span-3 md:row-start-1 md:pt-[9px]">
            <p>{t('Le travail en milieu hyperbare est encadré par le Code du travail : un chef d’opération hyperbare, un manuel de sécurité, des procédures de compression et de décompression, des durées à ne pas dépasser. L’écran ne remplace rien de cela ; il met le temps et la sortie sous les yeux de la cabine, qui est le seul lien avec l’équipe.', 'Hyperbaric work is governed by the Labour Code: a hyperbaric operations leader, a safety manual, compression and decompression procedures, durations not to exceed. The screen replaces none of it; it puts the time and the exit under the eyes of the cab, which is the crew’s only link.')}</p>
          </Note>
          <div className="md:col-span-12 md:mt-[4vh]">
            <Screen src="/colosse/5-hyperbare-nuit.webp" m={{ src: '/colosse/z/hyperbare-nuit-m.webp', w: 1360, h: 1550 }} alt={t('Écran Sous pression en mode cabine : la roue bloquée et les molettes à remplacer, le profil de pression et l’heure de sortie, l’équipe de trois', 'Under pressure screen in cab mode: the locked wheel and the cutters to replace, the pressure profile and the exit time, the crew of three')} name={t('Sous pression, 03:07', 'Under pressure, 03:07')} who={t('Écran Sous pression · le pilote et le chef d’opération', 'Under pressure screen · the driver and the operations leader')} note={t('À gauche, la roue bloquée en position de maintenance et les trois molettes à changer. À droite, le profil de pression : le temps passé, les paliers de décompression, et en ambre l’heure de sortie au plus tard. Deux boutons, et le rouge seulement pour rappeler l’équipe.', 'Left, the wheel locked in its maintenance position and the three cutters to change. Right, the pressure profile: the time spent, the decompression stages, and in amber the latest exit time. Two buttons, and red only to call the crew back.')} />
          </div>
        </section>

        {/* 08 — THE HANDOVER: at 6 am the morning crew arrives, and the page comes back up to the day */}
        <section data-dawn className="grid grid-cols-1 gap-x-3 gap-y-8 pt-24 md:grid-cols-12 md:pt-[22vh]">
          <Note label={t('08 → La relève', '08 → The handover')} depth={t('6 h · remontée', '6 am · going up')} lede={t('À 6 h, l’équipe du matin arrive. La nuit est dessinée le long du tunnel, et ce qui change se signe.', 'At 6 am, the morning crew arrives. The night is drawn along the tunnel, and what changes is signed.')} className="md:col-span-3 md:pt-[9px]">
            <p>{t('Chaque événement de la nuit est épinglé là où il s’est passé, sur les anneaux posés : la détection, la décision, l’intervention. Pour le poste du matin, les valeurs qui changent sont barrées puis remplacées, et la relève se signe dans un cartouche, comme un plan.', 'Each event of the night is pinned where it happened, on the rings laid: the detection, the decision, the intervention. For the morning shift, the values that change are crossed out and replaced, and the handover is signed in a title block, like a drawing.')}</p>
          </Note>
          <p className={`${HX} max-w-[20ch] md:col-span-8 md:col-start-5`}>{t('La relève n’est pas une réunion : c’est un plan signé.', 'The handover is not a meeting: it is a signed drawing.')}</p>
          <div className="md:col-span-12 md:mt-[4vh]">
            <Screen src="/colosse/3-releve.webp" m={{ src: '/colosse/z/releve-m.webp', w: 1220, h: 900 }} alt={t('Écran Relève : la nuit dessinée le long du tunnel, les événements épinglés sur les anneaux, et le cartouche de relève', 'Handover screen: the night drawn along the tunnel, the events pinned on the rings, and the handover title block')} name={t('Relève, 06:00', 'Handover, 06:00')} who={t('Écran Relève · le poste de nuit et le poste du matin', 'Handover screen · the night shift and the morning shift')} note={t('Le jour revient avec le poste du matin, et l’écran aussi : c’est le seul qui soit lu par deux équipes à la fois.', 'Day comes back with the morning shift, and so does the screen: it is the only one read by two crews at once.')} />
          </div>
          <div data-dawn-end className="md:col-span-12 md:mt-[2vh]">
            <Screen src="/colosse/zoom-releve.webp" w={3864} h={944} alt={t('Gros plan : ce qui change pour le poste du matin, barré puis remplacé, et le cartouche signé', 'Close-up: what changes for the morning shift, crossed out and replaced, and the signed title block')} name={t('C · Ce qui change, et qui signe', 'C · What changes, and who signs')} note={t('12 m/jour devient 4 m/jour, 2,40 bar devient 2,55 bar. Établi par l’équipe de nuit, décidé par l’ingénieur de quart, repris par le poste du matin : trois noms sur un cartouche.', '12 m/day becomes 4 m/day, 2.40 bar becomes 2.55 bar. Drawn up by the night crew, decided by the shift engineer, taken over by the morning shift: three names on a title block.')} />
          </div>
        </section>

        {/* 09 — THE PROTOTYPE */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-24 md:grid-cols-12 md:pt-[22vh]">
          <Note label={t('09 → Le prototype', '09 → The prototype')} lede={t('Fais avancer la machine, choisis quoi faire face au vide, puis passe la main à l’équipe du matin.', 'Move the machine forward, choose what to do about the void, then hand over to the morning crew.')} className="md:col-span-3 md:pt-[9px]">
            <p>{t('Codé en HTML et SVG, en français et en anglais, en jour et en mode cabine. La nuit entière se joue en deux minutes.', 'Coded in HTML and SVG, in French and in English, in day and in cab mode. The whole night plays in two minutes.')}</p>
          </Note>
          <div className="md:col-span-9 md:col-start-4">
            <div className={`md:hidden ${styles.plate}`}>
              <video src="/colosse/colosse-prototype-v2.mp4" muted playsInline autoPlay loop className="block h-auto w-full" aria-label={t('Vidéo du prototype : la machine détecte le vide, le pilote choisit l’option A, puis la relève de 6 h est signée', 'Prototype video: the machine detects the void, the driver picks option A, then the 6 am handover is signed')} />
            </div>
            <div className={`hidden aspect-[16/10] w-full md:block ${styles.plate}`}>
              <iframe src="/colosse/prototype/index.html" title={t('Prototype Colosse', 'Colosse prototype')} className="h-full w-full" loading="lazy" />
            </div>
            <p className={`${FT} mt-3`}>
              <a href="/colosse/prototype/index.html" target="_blank" rel="noreferrer" className="px-quiet underline decoration-[var(--line)] underline-offset-[3px] hover:decoration-current">
                {t('Ouvrir le prototype en plein écran', 'Open the prototype full screen')} ↗
              </a>
              <span className={`${styles.mute} md:hidden`}> {t('· à essayer sur ordinateur', '· try it on a computer')}</span>
            </p>
          </div>
        </section>

        {/* 10 — WHAT I TEST FIRST: the realistic version 1, three bets, how I would know, where I would start */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pb-14 pt-24 md:grid-cols-12 md:gap-y-10 md:pt-[22vh]">
          <div className="md:col-span-8 md:col-start-5 md:row-start-1">
            <p className={`${HX} max-w-[22ch]`}>{t('Trois paris à vérifier avec des équipes de chantier, avant d’aller plus loin.', 'Three bets to check with site crews, before going further.')}</p>
          </div>
          <Note label={t('10 → Ce que je teste d’abord', '10 → What I test first')} lede={t('Une relève imprimée, deux pilotes, un chef de poste. Avant tout écran dans une cabine.', 'A printed handover, two drivers, one shift leader. Before any screen in a cab.')} className="max-md:order-first md:col-span-3 md:row-start-1 md:pt-[9px]" />

          <div className="md:col-span-8 md:col-start-5 md:mt-[2vh]">
            <div className={`${FT} grid grid-cols-1 gap-x-3 gap-y-3 md:grid-cols-8`}>
              <p className={`${HM} md:col-span-3`}>{t('La version 1 : la relève, sur une tablette, sans toucher à la conduite.', 'Version 1: the handover, on a tablet, without touching the driving.')}</p>
              <p className={`opacity-75 md:col-span-5 md:col-start-4 md:max-w-[52ch]`}>{t('Le pilotage d’un tunnelier est un système certifié que personne ne remplace par un prototype. La première version ne le touche pas : c’est l’écran Relève seul, qui lit les données déjà enregistrées par la machine et les dessine le long du tunnel, sur une tablette de chantier. Il se livre sans rien modifier, et il sert de test grandeur nature pour le langage de la coupe. Le poste de pilotage vient ensuite, si la lecture tient : c’est le pari.', 'A TBM’s control system is certified and nobody replaces it with a prototype. The first version does not touch it: it is the Handover screen alone, reading the data the machine already records and drawing it along the tunnel, on a site tablet. It ships without changing anything, and serves as a full-scale test of the section language. The driving station comes next, if the read holds: that is the bet.')}</p>
            </div>
          </div>

          <div className="text-[14px] leading-[1.6] md:col-span-8 md:col-start-5 md:mt-[4vh] md:text-[clamp(13px,0.78vw,17px)]">
            <div className={`hidden grid-cols-8 gap-x-3 border-t ${styles.line} pb-2 pt-3 ${styles.mute} lg:grid`}>
              <span className="col-span-3">{t('Les trois hypothèses les plus risquées', 'The three riskiest assumptions')}</span>
              <span className="col-span-2 col-start-4">{t('Ce que j’observerais', 'What I would watch')}</span>
              <span className="col-span-3 col-start-6">{t('Ce qui changerait la conception', 'What would change the design')}</span>
            </div>
            {[
              {
                h: t('La coupe se lit plus vite que des cases.', 'The section reads faster than boxes.'),
                o: t('Le temps qu’un pilote met à dire où est le vide, à quelle distance, et ce qu’il y a au-dessus, face à l’écran actuel de sa machine.', 'How long a driver takes to say where the void is, how far, and what is above it, against the current screen of his machine.'),
                w: t('Un pilote qui cherche la valeur dans le dessin au lieu de la lire. Il faudrait alors garder les cases pour les chiffres et ne dessiner que les liens.', 'A driver who hunts for the value in the drawing instead of reading it. The boxes would then stay for the figures and only the links would be drawn.'),
              },
              {
                h: t('L’ingénieur de quart veut trois options, pas une recommandation.', 'The shift engineer wants three options, not a recommendation.'),
                o: t('Si, à 2 h du matin, il choisit vraiment entre les trois, ou s’il demande laquelle prendre.', 'Whether, at 2 am, he really chooses between the three, or asks which one to take.'),
                w: t('Une demande de recommandation. Il faudrait alors classer les options sans en choisir une, et dire pourquoi, le pilier restant : un humain signe.', 'A request for a recommendation. The options would then be ranked without one being chosen, with the reason, the pillar unchanged: a person signs.'),
              },
              {
                h: t('La relève dessinée remplace la relève orale.', 'The drawn handover replaces the spoken one.'),
                o: t('Ce que le poste du matin demande encore à voix haute après avoir lu l’écran, sur cinq relèves.', 'What the morning shift still asks out loud after reading the screen, over five handovers.'),
                w: t('Des questions qui reviennent et que l’écran ne porte pas. Elles deviendraient des lignes du cartouche, ou la relève resterait orale, l’écran en appui.', 'Recurring questions the screen does not carry. They would become lines of the title block, or the handover would stay spoken, with the screen in support.'),
              },
            ].map((x, i) => (
              <div key={i} className={`grid grid-cols-1 gap-x-3 gap-y-2 border-t ${styles.line} py-4 lg:grid-cols-8 md:py-[2.2vh]`}>
                <p className={`${HM} lg:col-span-3 lg:pr-[8%]`}>
                  <span className={`tabular-nums ${styles.mute}`}>{i + 1}</span> {x.h}
                </p>
                <p className="max-lg:mt-1 lg:col-span-2 lg:col-start-4 lg:pr-4">
                  <span className={`${styles.mute} lg:hidden`}>{t('J’observerais : ', 'I would watch: ')}</span>
                  {x.o}
                </p>
                <p className="lg:col-span-3 lg:col-start-6 md:max-w-[44ch]">
                  <span className={`${styles.mute} lg:hidden`}>{t('Changerait la conception : ', 'Would change the design: ')}</span>
                  {x.w}
                </p>
              </div>
            ))}
            <div className={`border-t ${styles.line} py-4 opacity-75 lg:grid lg:grid-cols-8 lg:gap-x-3 md:py-[2.2vh]`}>
              <span className={`${HM} block text-[var(--ink)] max-lg:mb-2 lg:col-span-3`}>{t('Comment je saurais que ça marche.', 'How I would know it works.')}</span>
              <ul className="space-y-2 lg:col-span-5 lg:col-start-4 md:max-w-[64ch]">
                <li>{t('Le temps de lecture : le vide situé, à sa distance et sous son immeuble, en moins de dix secondes, chronométré.', 'Read time: the void placed, at its distance and under its building, in under ten seconds, timed.')}</li>
                <li>{t('Les questions de relève : moins de questions à voix haute avec l’écran qu’avec la feuille actuelle, sur les mêmes nuits.', 'Handover questions: fewer questions out loud with the screen than with the current sheet, over the same nights.')}</li>
                <li>{t('Les décisions tracées : chaque anomalie de la nuit retrouvée avec son option, son nom et son heure, sans rien demander à personne.', 'Logged decisions: each anomaly of the night found with its option, its name and its time, without asking anyone.')}</li>
              </ul>
            </div>
            <p className={`border-t ${styles.line} pt-3 opacity-75 lg:grid lg:grid-cols-8 lg:gap-x-3 md:pt-[2.2vh]`}>
              <span className={`${HM} block text-[var(--ink)] max-lg:mb-2 lg:col-span-3`}>{t('Par quoi je commencerais.', 'Where I would start.')}</span>
              <span className="lg:col-span-5 lg:col-start-4 md:max-w-[64ch]">
                {t('Par la relève, imprimée : l’écran Relève sur une feuille A3, posé à côté de la feuille de relève réelle d’un chantier, lu par deux pilotes et un chef de poste à la fin d’une nuit. Trente minutes chacun, trois questions : où est passée la nuit, qu’est-ce qui change pour moi, à qui je parle si je ne comprends pas. Puis la coupe, sur l’écran actuel de leur machine, en image fixe, avant tout prototype en cabine.', 'With the handover, printed: the Handover screen on an A3 sheet, laid beside a site’s real handover sheet, read by two drivers and one shift leader at the end of a night. Thirty minutes each, three questions: where did the night go, what changes for me, who do I talk to if I do not understand. Then the section, on their machine’s current screen, as a still, before any prototype in a cab.')}
              </span>
            </p>
          </div>

          {/* the glossary, for the study */}
          <div className={`${FT} md:col-span-8 md:col-start-5 md:mt-[6vh]`}>
            <Why label={t('Les mots du chantier', 'The words of the site')} className="max-w-none" inner="grid grid-cols-1 gap-x-3 gap-y-3 md:grid-cols-2">
              {glossary.map(([k, v]) => (
                <p key={k} className="max-w-[46ch]"><span className="font-medium">{k}</span> <span className={styles.mute}>{v}</span></p>
              ))}
            </Why>
          </div>

          <div className={`${FT} space-y-1 border-t ${styles.line} pt-3 ${styles.mute} md:col-span-8 md:col-start-5 md:mt-[8vh]`}>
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
