'use client';

import { Fragment, ReactNode, useEffect, useRef, useState } from 'react';
import { preload } from 'react-dom';
import { usePathname } from 'next/navigation';
import { FT } from '@/components/project/ProjectPage';
import { useT } from '@/components/i18n';
import { SystemCloseUp } from '@/components/proxy/Macro';
import { SystemSheet } from '@/components/proxy/System';
import { LivePresence } from '@/components/proxy/Live';
import { TrustLine } from '@/components/proxy/Art';
import { Model } from '@/components/proxy/Figures';
import { LaptopPhoto, LockScreen, NotifPhoto, Photo, Region } from '@/components/proxy/Show';
import { Planche, SCREEN_HREF } from '@/components/proxy/Hang';
import { Proto } from '@/components/proxy/Proto';
import { ReadingProvider, ReadingSwitch, useReading } from '@/components/proxy/Reading';
import { Autonomy } from '@/components/proxy/Autonomy';
import { Request } from '@/components/proxy/Request';
import { Timetable } from '@/components/proxy/Timetable';
import { Trail } from '@/components/proxy/Trail';
import { OndePiece, ProductStage, Sentence, WindowSeat } from '@/components/proxy/World';
import { LevelsLoop } from '@/components/proxy/Loops';
import Header from '@/components/Header';
import NextProject from '@/components/dot/NextProject';

type T = <V,>(fr: V, en: V) => V;
type ScreenId = keyof typeof SCREEN_HREF;

/**
 * The page is set like a studio's publication. Twelve columns, and one axis: what is said larger stands on the left half,
 * the running text starts on the seventh column (a second block on the tenth). A whole screen has no edge: it sits on
 * a pale band that runs from one side of the window to the other. Nothing is ruled or boxed; what separates is space.
 * Three sizes of type, no more: the small text, one paragraph at reading size, and a few sentences said larger.
 */
const G = 'grid grid-cols-1 gap-x-3 lg:grid-cols-12';
const SAY = 'text-[24px] font-medium leading-[1.14] tracking-[-0.03em] md:text-[clamp(30px,1.9vw,44px)] md:leading-[1.1]';
const READ = 'text-[19px] font-medium leading-[1.3] tracking-[-0.02em] [text-wrap:pretty] md:text-[clamp(19px,1.5vw,26px)]';
// the axis, and its second column
const T7 = 'lg:col-span-3 lg:col-start-7';
const T10 = 'lg:col-span-3 lg:col-start-10';
// in the one spread that is composed for the height of the window (10:40): against the top, against the bottom
const ALL_TOP = 'lg:row-span-2 lg:row-start-1 lg:self-start';
const ALL_BOT = 'lg:row-span-2 lg:row-start-1 lg:self-end';
// a whole screen on its band never grows taller than the window allows: its width follows the height that is left
const FIT = 'lg:w-full lg:max-w-[calc((100svh-16svh-56px)*1.6)]';
// the same for a phone that is the large thing of its band
const FIT_PHONE = 'lg:w-full lg:max-w-[calc((100svh-16svh-56px)*0.462)]';
const BIG = 1.75;
const PALE = '#f1f2f4';
const LINK = 'px-quiet text-[#0a0a0a] underline decoration-black/25 underline-offset-[3px] hover:decoration-black';

/** Parts of the screens, in the screens' own pixels: the same rectangle frames a part on the whole screen and enlarges it. */
const R = {
  homeDone: [40, 490, 980, 257],
  homeAlone: [1060, 84, 380, 290],
  levels: [40, 228, 980, 572],
  pauseMail: [40, 294, 940, 199],
  // framed on what is written, not on the whole column: the right half of these two blocks is empty
  errFacts: [40, 288, 600, 256],
  errFix: [1020, 84, 420, 320],
  weekGrid: [40, 247, 960, 358],
  weekKept: [1040, 312, 400, 212],
  errNext: [40, 548, 600, 194],
  // the same two, framed on their text alone: on a phone they then fit the screen at reading size
  errFactsPhone: [40, 288, 484, 256],
  errNextPhone: [40, 548, 484, 194],
  // the presence and its sentence, on the three screens that carry a state
  nowWork: [40, 84, 960, 196],
  nowWait: [40, 100, 960, 196],
  nowStop: [40, 88, 960, 196],
} as const;

/**
 * One screen of scroll, composed for itself on the page's twelve columns. Two rows: what stays against the top, what
 * stays against the bottom. `chapter` is what the breadcrumb says while the spread is being read; on a phone, where
 * the breadcrumb is silent, it is written at the head of the spread.
 */
function Spread({
  id,
  chapter,
  children,
  className = '',
  rows = 'lg:grid-rows-[1fr_auto]',
  top = 'pt-8 lg:pt-[11svh]',
  tall = true,
  pale = false,
}: {
  id?: string;
  chapter: string;
  children: ReactNode;
  className?: string;
  rows?: string;
  /** the space above: a spread that opens a part of the story takes more */
  top?: string;
  tall?: boolean;
  pale?: boolean;
}) {
  return (
    <section id={id} data-chapter={chapter} className="relative scroll-mt-16 px-2 md:px-3" style={pale ? { background: PALE } : undefined}>
      <div className={`${G} items-start gap-y-8 pb-20 lg:gap-y-[5svh] lg:pb-[7svh] ${top} ${tall ? 'lg:min-h-[100svh]' : ''} ${rows} ${className}`}>
        <p className={`${FT} text-black/60 lg:hidden`}>{chapter}</p>
        {children}
      </div>
    </section>
  );
}

/** One part of the case: its name for the breadcrumb (written at its head on a phone), and room above it. */
function Part({ id, chapter, children, top = 'pt-16 lg:pt-[19svh]', className = '', quiet = false }: { id?: string; chapter: string; children: ReactNode; top?: string; className?: string; quiet?: boolean }) {
  return (
    <section id={id} data-chapter={chapter} className={`relative scroll-mt-16 ${top} ${className}`}>
      {!quiet && <p className={`${FT} px-2 pb-6 text-black/60 md:px-3 lg:hidden`}>{chapter}</p>}
      {children}
    </section>
  );
}

/** A pale band from one edge of the window to the other: the ground of a screen, which then needs no edge of its own. */
function Band({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className="px-band px-2 md:px-3" style={{ background: PALE }}>
      <div className={`${G} items-end gap-y-8 py-10 lg:py-[8svh] ${className}`}>{children}</div>
    </div>
  );
}

/** The words of a part, under its picture: on the axis of the page. */
function Words({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`${G} gap-y-5 px-2 pt-8 md:px-3 lg:pt-[5svh] ${className}`}>{children}</div>;
}

/** What a part says, larger: on the left half, above its picture. */
function Say({ children }: { children: ReactNode }) {
  return (
    <div className={`${G} px-2 pb-9 md:px-3 lg:pb-[7svh]`}>
      <p className={`${SAY} max-w-[21ch] lg:col-span-6`}>{children}</p>
    </div>
  );
}

/** The small text: what a picture cannot say by itself. The first sentence may be set in full ink (`<p className="text-[#0a0a0a]">`). */
function Txt({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`${FT} max-w-[440px] space-y-3 text-black/70 [text-wrap:pretty] ${className}`}>{children}</div>;
}

/**
 * On a phone, a whole desktop screen is not shrunk to the width of the hand: it keeps a size it can be read at and
 * slides sideways. On a wide screen it is simply the screen.
 */
function Slide({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`max-lg:-mx-2 max-lg:overflow-x-auto max-lg:overscroll-x-contain max-lg:px-2 max-lg:[scrollbar-width:none] max-lg:[&::-webkit-scrollbar]:hidden md:max-lg:-mx-3 md:max-lg:px-3 ${className}`}>
      <div className="max-md:w-[225vw] md:max-lg:w-[130vw]">{children}</div>
    </div>
  );
}

/** A whole phone screen of the prototype, live. Small next to a desktop screen; at its real size on a phone. */
function Phone({ id, label, className = '' }: { id: ScreenId; label: string; className?: string }) {
  const t = useT() as T;
  return (
    <figure className={`max-lg:mx-auto max-lg:max-w-[390px] ${className}`}>
      <a href={SCREEN_HREF[id]} className="group block" aria-label={`${label}. ${t('Ouvrir cet écran dans le prototype', 'Open this screen in the prototype')}`}>
        <div className="px-edge">
          <Proto id={id} label="" className="w-full bg-white" />
        </div>
      </a>
    </figure>
  );
}

/** On a phone, a moment's screen on both devices: the desktop screen whole, then the phone screen at its own size. Nothing slides. */
function Pair({ desk, deskLabel, phone, phoneLabel, className = '' }: { desk: ScreenId; deskLabel: string; phone: ScreenId; phoneLabel: string; className?: string }) {
  return (
    <div className={`space-y-3 lg:hidden ${className}`}>
      <Planche id={desk} label={deskLabel} />
      <Phone id={phone} label={phoneLabel} />
    </div>
  );
}

/**
 * Three weeks in one loop, on the product's own screen: every domain starts on "Propose", then finds its level.
 * Its two moments are named beside it; the one that shows is in ink.
 */
function Levels({ t, chapter }: { t: T; chapter: string }) {
  const [late, setLate] = useState(true);
  return (
    <Part chapter={chapter} top="pt-16 lg:pt-[13svh]">
      <Band className="lg:items-start">
        <p aria-hidden className={`${FT} lg:col-span-3`}>
          <span className="block transition-colors duration-500" style={{ color: late ? 'rgba(0,0,0,.32)' : '#0a0a0a' }}>{t('Premier jour', 'Day one')}</span>
          <span className="block transition-colors duration-500" style={{ color: late ? '#0a0a0a' : 'rgba(0,0,0,.32)' }}>{t('Trois semaines plus tard', 'Three weeks later')}</span>
        </p>
        <LevelsLoop onMoment={setLate} className="lg:col-span-9 lg:col-start-4">
          <Region id="autonomie" rect={R.levels} min={0.66} max={1.5} edge={false} label={t('Proxy, les niveaux d’autonomie par domaine : tous sur « Proposer » le premier jour, puis chacun à son niveau', 'Proxy, autonomy levels per domain: all on “Propose” on day one, then each at its own level')} />
        </LevelsLoop>
      </Band>
      <Words>
        <Txt className={T7}>
          <p>
            <a href="/proxy/prototype/04-autonomie.html" className={LINK}>
              {t('Ouvrir l’écran dans le prototype', 'Open the screen in the prototype')}
            </a>
          </p>
        </Txt>
      </Words>
    </Part>
  );
}

function Grounding({ t }: { t: T }) {
  const rows = [
    {
      src: 'Parasuraman & Riley, 1997',
      href: 'https://journals.sagepub.com/doi/10.1518/001872097778543886',
      finding: t('Face à un système automatisé, deux dérives sont observées : une confiance excessive, ou l’abandon du système après de fausses alertes.', 'With an automated system, people err in two ways: over-reliance, or abandoning the system after false alarms.'),
      rule: t('L’autonomie se règle par domaine. La pause ne bloque que le domaine concerné, et une alerte signalée comme fausse ajuste le seuil.', 'Autonomy is set per domain. The pause only blocks the domain concerned, and an alert reported as false adjusts the threshold.'),
    },
    {
      src: 'Ancker et al., 2017',
      href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5387195',
      finding: t('En milieu médical, les alertes sont plus souvent ignorées quand elles se répètent pour un même patient.', 'In clinical settings, alerts are overridden more often when they repeat for the same patient.'),
      rule: t('Les demandes sont présentées une par une. Quand un domaine en génère trop, le bilan propose de modifier la règle.', 'Requests are shown one at a time. When a domain generates too many, the review suggests changing the rule.'),
    },
    {
      src: 'Amershi et al., CHI 2019',
      href: 'https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/',
      finding: t('Dix-huit recommandations pour l’interaction humain-IA, dont : expliquer pourquoi le système a agi, permettre de corriger rapidement, offrir un contrôle global.', 'Eighteen guidelines for human-AI interaction, including: make clear why the system acted, support efficient correction, provide global controls.'),
      rule: t('Chaque action indique ce qui l’a déclenchée et reste annulable pendant un délai. Le bouton « Tout mettre en pause » est présent sur chaque écran.', 'Every action shows what triggered it and stays undoable for a while. The “Pause everything” button is on every screen.'),
    },
  ];
  return (
    <figure className={FT}>
      <div className={`${G} hidden pb-4 text-black/60 lg:grid`}>
        <span className="lg:col-span-3">{t('Source', 'Source')}</span>
        <span className="lg:col-span-3 lg:col-start-4">{t('Résultat', 'Finding')}</span>
        <span className="lg:col-span-5 lg:col-start-7">{t('Application dans Proxy', 'How Proxy applies it')}</span>
      </div>
      {rows.map((r) => (
        <div key={r.src} className={`${G} gap-y-1 py-3 lg:py-[1.6svh]`}>
          <a href={r.href} target="_blank" rel="noreferrer" className="underline decoration-black/25 underline-offset-[3px] lg:col-span-3">
            {r.src}
          </a>
          <span className="text-black/60 lg:col-span-3 lg:col-start-4 lg:pr-6">{r.finding}</span>
          <span className="lg:col-span-5 lg:col-start-7 lg:pr-[12%]">{r.rule}</span>
        </div>
      ))}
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
  // the opening photograph carries a live screen: Proxy's serif and mono are fetched with the page, so it is set once
  preload('/proxy/prototype/fonts/newsreader-latin-400-normal.woff2', { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  preload('/proxy/prototype/fonts/geist-mono-latin-400-normal.woff2', { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  const t = useT() as T;
  // the gallery is the short case; the study is the same page with everything unfolded
  const { study, set } = useReading();
  const pathname = usePathname();
  const stateLabel = {
    work: t('Au travail', 'Working'),
    wait: t('En attente', 'Waiting'),
    stop: t('En pause', 'Paused'),
  };
  // the three parts of the story, as the breadcrumb says them
  const before = t('Avant', 'Before');
  const during = t('Pendant', 'During');
  const after = t('Après', 'After');

  const facts = [
    [t('Année', 'Year'), '2026'],
    [t('Contexte', 'Context'), t('Projet personnel, concept', 'Personal project, concept')],
    [t('Rôle', 'Role'), t('Recherche, UX/UI, design system, prototype codé', 'Research, UX/UI, design system, coded prototype')],
    [t('Outils', 'Tools'), t('Prototype codé en HTML/CSS, avec Claude', 'Prototype coded in HTML/CSS, with Claude')],
  ];
  const lede = t('Une interface pour superviser un agent IA qui agit à votre place.', 'An interface for supervising an AI agent that acts on your behalf.');
  const laptop = t('Proxy sur un ordinateur portable, l’écran Aujourd’hui', 'Proxy on a laptop, the Today screen');

  const phones: [ScreenId, string][] = [
    ['m-accueil', t('Proxy sur téléphone : l’accueil', 'Proxy on a phone: home')],
    ['m-premier-jour', t('Proxy sur téléphone : le premier jour, compte par compte', 'Proxy on a phone: day one, account by account')],
    ['m-question', t('Proxy sur téléphone : les deux Nadia', 'Proxy on a phone: the two Nadias')],
    ['m-demande', t('Proxy sur téléphone : la demande', 'Proxy on a phone: the request')],
    ['m-journal', t('Proxy sur téléphone : le journal', 'Proxy on a phone: the log')],
    ['m-pause', t('Proxy sur téléphone : la pause', 'Proxy on a phone: the pause')],
    ['m-bilan', t('Proxy sur téléphone : le bilan de la semaine', 'Proxy on a phone: the weekly review')],
  ];
  // one or two words under each phone of the row: which moment it is
  const phoneNames = [t('Aujourd’hui', 'Today'), t('Premier jour', 'Day one'), t('La question', 'The question'), t('La demande', 'The request'), t('Le journal', 'The log'), t('La pause', 'The pause'), t('Le bilan', 'The review')];

  const bets = [
    {
      h: t('Démarrer tous les domaines sur « Proposer » installe la confiance.', 'Starting every domain on “Propose” builds trust.'),
      o: t('Le nombre de demandes à partir duquel on valide sans lire : temps passé sur chaque demande, validations en série.', 'The number of requests after which people approve without reading: time spent on each request, approvals in a row.'),
      w: t('Des validations automatiques dès la première semaine. Il faudrait alors démarrer à un niveau plus élevé dans les domaines où une erreur ne coûte rien.', 'Automatic approvals from the first week. The start would then have to be higher in domains where a mistake costs nothing.'),
    },
    {
      h: t('Le journal et le délai d’annulation suffisent à contrôler les actions faites sans validation.', 'The log and the undo window are enough to keep control over actions taken without approval.'),
      o: t('Si le journal est consulté spontanément, et si une action à annuler est repérée avant la fin du délai.', 'Whether the log is opened unprompted, and whether an action worth undoing is spotted before the window closes.'),
      w: t('Un journal consulté uniquement après un problème. Il faudrait alors que Proxy prévienne de lui-même.', 'A log only opened after something went wrong. Proxy would then have to speak up on its own.'),
    },
    {
      h: t('Les utilisateurs règlent l’autonomie domaine par domaine.', 'Users set autonomy domain by domain.'),
      o: t('La part des utilisateurs qui modifient leurs niveaux après le premier jour, et la suite donnée aux propositions du bilan.', 'The share of users who change their levels after day one, and what happens to the review’s suggestions.'),
      w: t('Des réglages jamais modifiés, ou tous relevés en une fois. Quatre niveaux seraient alors trop détaillés.', 'Settings never changed, or all raised at once. Four levels would then be too detailed.'),
    },
  ];

  // on a phone the bottom bar is there on the opening and at the end; while the case is being read it steps back
  const page = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = page.current;
    if (!el) return;
    const rests = Array.from(el.querySelectorAll('[data-nav-rest]'));
    const [top, end] = [rests[0], rests[rests.length - 1]];
    let atTop = true;
    let atEnd = false;
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (e.target === top) atTop = e.isIntersecting;
        else if (e.target === end) atEnd = e.isIntersecting || e.boundingClientRect.top < 0;
      });
      el.toggleAttribute('data-mid', !atTop && !atEnd);
    });
    io.observe(top);
    if (end !== top) io.observe(end);
    return () => io.disconnect();
  }, []);

  return (
    <main ref={page} className="px-page relative block min-h-screen w-full overflow-x-clip bg-white font-sans text-[#0a0a0a]">
      <Header crumb="Proxy" />
      <ReadingSwitch />

      <div className="px-body relative">
        {/* OPENING. The name and the promise at the top, the facts at the bottom, on the first guide; the object on the
            right, standing on the lower edge of the window. On a wide screen the photograph stays in place while the
            text leaves with the page; then the screen comes out of the picture and becomes the product itself */}
        <div className="px-hero-pin pointer-events-none hidden h-[100svh] px-3 md:block">
          <div className="grid h-full grid-cols-12 gap-x-3">
            <div className="md:relative md:col-span-9 md:col-start-4">
              <div data-hero-photo className="px-hero absolute bottom-0 right-0" style={{ aspectRatio: '4 / 3' }}>
                <LaptopPhoto priority alt={laptop} className="h-full w-full" />
              </div>
            </div>
          </div>
        </div>
        <section className="relative -mt-[100svh] hidden h-[100svh] px-3 md:block">
          <div className="grid h-full grid-cols-12 gap-x-3">
            <div className="flex h-full flex-col pb-[7svh] pt-[11svh] md:col-span-5 md:pr-6 xl:col-span-4">
              <LivePresence state="work" size={9} />
              <h1 data-intro-target className={`${SAY} mt-7`}>
                Proxy
              </h1>
              <p className={`${SAY} max-w-[17ch] text-black/50`}>{lede}</p>
              <dl className={`${FT} mt-auto grid max-w-[440px] grid-cols-[92px_minmax(0,1fr)] gap-x-3`}>
                {facts.map(([k, v]) => (
                  <Fragment key={k}>
                    <dt className="text-black/60">{k}</dt>
                    <dd>{v}</dd>
                  </Fragment>
                ))}
              </dl>
            </div>
          </div>
        </section>
        {/* on a phone: the same opening, in reading order, and nothing moves with the scroll */}
        <section className="px-2 pb-12 pt-[72px] md:hidden">
          <LivePresence state="work" size={7} />
          <h1 data-nav-rest className={`${SAY} mt-6`}>
            Proxy
          </h1>
          <p className={`${SAY} max-w-[15em] text-black/50`}>{lede}</p>
          <div className="-mx-2 mt-8">
            <LaptopPhoto priority alt={laptop} />
          </div>
          <dl className={`${FT} mt-7 grid grid-cols-[92px_minmax(0,1fr)] gap-x-3`}>
            {facts.map(([k, v]) => (
              <Fragment key={k}>
                <dt className="text-black/60">{k}</dt>
                <dd>{v}</dd>
              </Fragment>
            ))}
          </dl>
        </section>

        {/* THE PRODUCT. What it looks like, at once: the real screen, large, and its three states */}
        <div data-chapter={t('Le produit', 'The product')}>
          <ProductStage
            labels={stateLabel}
            screens={{
              work: {
                id: 'aujourdhui',
                phone: 'm-accueil',
                rect: R.nowWork,
                name: t('Aujourd’hui', 'Today'),
                label: t('Proxy, l’écran d’accueil : ce qu’il fait en ce moment', 'Proxy, the home screen: what it is doing right now'),
                says: t('« Proxy compare deux offres de coworking pour janvier. »', '“Proxy is comparing two coworking offers for January.”'),
                to: study ? { id: 'm0942', time: '09:42' } : undefined,
              },
              wait: {
                id: 'validation',
                phone: 'm-demande',
                rect: R.nowWait,
                name: t('La demande', 'The request'),
                label: t('Proxy attend la décision de Léa', 'Proxy is waiting for Léa’s decision'),
                says: t('« Réserver Paris → Lyon, jeudi 4 décembre, 7 h 56. »', '“Book Paris → Lyon, Thursday 4 December, 7:56.”'),
                to: { id: 'm1040', time: '10:40' },
              },
              stop: {
                id: 'arret',
                phone: 'm-pause',
                rect: R.nowStop,
                name: t('La pause', 'The pause'),
                label: t('Proxy s’est mis en pause', 'Proxy has paused'),
                says: t('« Un courriel demande de changer le RIB d’un fournisseur. »', '“An email asks to change a supplier’s bank details.”'),
                to: { id: 'm1117', time: '11:17' },
              },
            }}
            closeUp={study}
            deskOnPhone={!study}
            tops={study}
          >
            {study ? (
            <Txt>
              <p className="text-[#0a0a0a]">{t('L’écran d’accueil montre ce que Proxy fait en ce moment et ce qui attend une validation.', 'The home screen shows what Proxy is doing right now and what is waiting for approval.')}</p>
              <p>{t('L’interface est sobre, proche d’un outil administratif, parce qu’elle sert à gérer de l’argent et des messages.', 'The interface is plain, close to an administrative tool, because it is used to handle money and messages.')}</p>
              <p>{t('J’ai écarté l’idée d’un personnage : un assistant sympathique pousse à faire confiance trop vite. L’état de Proxy est indiqué par une grille de points, accompagnée d’une phrase qui dit ce qu’il fait.', 'I ruled out a character: a friendly assistant makes people trust it too quickly. Proxy’s state is shown by a grid of dots, with a sentence that says what it is doing.')}</p>
            </Txt>
            ) : (
            <Txt>
              <p className="text-[#0a0a0a]">{t('L’état de Proxy est indiqué par une grille de points et par une phrase qui dit ce qu’il fait.', 'Proxy’s state is shown by a grid of dots and a sentence that says what it is doing.')}</p>
            </Txt>
            )}
          </ProductStage>
        </div>
      </div>

      <div className="px-body relative z-10 bg-white">
        {/* THE SHORT OPENING (gallery). The problem on the left and what Proxy is on the axis, set on one line; the line across the window under them */}
        {!study && (
          <Part chapter={t('Résumé', 'Summary')} top="pt-16 lg:pt-[22svh]">
            <div className={`${G} gap-y-8 px-2 md:px-3`}>
              <p className={`${SAY} max-w-[21ch] lg:col-span-5`}>{t('La supervision des agents actuels se concentre sur le moment où ils agissent.', 'Supervision of today’s agents focuses on the moment they act.')}</p>
              <div className="lg:col-span-6 lg:col-start-7">
                <p className={`${READ} max-w-[48ch]`}>
                  {t('Proxy est un agent IA personnel qui gère les courriels, l’agenda, les achats et les fichiers. On règle ce qu’il peut faire seul dans chaque domaine, on valide le reste, et chaque action reste annulable dans un journal.', 'Proxy is a personal AI agent that handles email, calendar, purchases and files. You set what it may do alone in each domain, you approve the rest, and every action stays undoable in a log.')}
                </p>
                <Txt className="mt-6 lg:mt-[4svh]">
                  <p>
                    <a href="/proxy/prototype/index.html" className={LINK}>
                      {t('Ouvrir le prototype', 'Open the prototype')}
                    </a>
                  </p>
                </Txt>
              </div>
            </div>
            <figure className="px-2 pt-[9svh] max-md:hidden md:px-3">
              <TrustLine />
            </figure>
          </Part>
        )}

        {/* THE ESSENTIALS. One paragraph at reading size on the axis; under it, small, what the case is made of */}
{study && (
        <Part chapter={t('Résumé', 'Summary')} top="pt-16 lg:pt-[22svh]">
          <div className={`${G} gap-y-8 px-2 md:px-3 lg:gap-y-[6svh]`}>
            <p className={`${READ} max-w-[48ch] lg:col-span-6 lg:col-start-7`}>
              {study
                ? t('Proxy est un agent IA personnel qui gère les courriels, l’agenda, les achats et les fichiers de son utilisateur. On règle à l’avance ce qu’il peut faire seul dans chaque domaine, on valide ce qui dépasse ces règles, et chaque action reste dans un journal où elle peut être annulée. Un bilan hebdomadaire sert à ajuster les réglages.', 'Proxy is a personal AI agent that handles its user’s email, calendar, purchases and files. You set in advance what it may do alone in each domain, you approve whatever goes beyond those rules, and every action stays in a log where it can be undone. A weekly review is used to adjust the settings.')
                : t('Proxy est un agent IA personnel qui gère les courriels, l’agenda, les achats et les fichiers. On règle ce qu’il peut faire seul dans chaque domaine, on valide le reste, et chaque action reste annulable dans un journal.', 'Proxy is a personal AI agent that handles email, calendar, purchases and files. You set what it may do alone in each domain, you approve the rest, and every action stays undoable in a log.')}
            </p>
            {study ? (
              <>
            <Txt className={T7}>
              <p>
                {t('L’étude de cas suit trois semaines d’utilisation par Léa, designer indépendante. Le projet compte 10 écrans et un prototype codé. Les écrans de cette page sont ce prototype, affiché en HTML. ', 'The case study follows three weeks of use by Léa, a freelance designer. The project has 10 screens and a coded prototype. The screens on this page are that prototype, rendered in HTML. ')}
                <a href="/proxy/prototype/index.html" className={LINK}>
                  {t('Ouvrir le prototype', 'Open the prototype')}
                </a>
              </p>
            </Txt>
            <Txt className={T10}>
              <p>{t('Hypothèse de départ : la confiance accordée à un agent se règle domaine par domaine et se construit à l’usage.', 'Starting assumption: trust in an agent is set domain by domain and built through use.')}</p>
            </Txt>
              </>
            ) : (
              <Txt className={T7}>
                <p>
                  <a href="/proxy/prototype/index.html" className={LINK}>
                    {t('Ouvrir le prototype', 'Open the prototype')}
                  </a>
                </p>
              </Txt>
            )}
          </div>
        </Part>
)}

        {/* THE PROBLEM. The sentence on the left, the line across the window, the context under it on the axis: held together */}
{study && (
        <Part chapter={t('Le problème', 'The problem')}>
          <Say>{t('La supervision des agents actuels se concentre sur le moment où ils agissent.', 'Supervision of today’s agents focuses on the moment they act.')}</Say>
          <figure className={`px-2 md:px-3 ${study ? '' : 'max-md:hidden'}`}>
            <TrustLine />
          </figure>
          {study && (
          <Words>
            <Txt className={T7}>
              <p>{t('ChatGPT agent demande une confirmation avant les actions qui ont des conséquences. Claude dans Chrome fonctionne avec des autorisations site par site. L’OWASP classe l’injection de prompt en tête des risques des applications LLM.', 'ChatGPT agent asks for confirmation before actions with consequences. Claude in Chrome works with site-by-site permissions. OWASP ranks prompt injection as the top risk for LLM applications.')}</p>
            </Txt>
            <Txt className={T10}>
              <p>{t('Or le niveau de contrôle attendu dépend de la tâche. Léa veut que ses factures soient classées sans intervention, et relire chaque courriel envoyé à un nouveau client.', 'Yet the level of control people want depends on the task. Léa wants her invoices filed without her involvement, and wants to read every email sent to a new client.')}</p>
            </Txt>
          </Words>
          )}
        </Part>
)}

        {/* BEFORE, MONDAY. The whole screen on its band, the same moment on a phone beside it */}
{study && (
        <Part id="j1" chapter={`${before}, ${t('configuration', 'setup')}`}>
          <Band>
            <Slide className={`max-lg:order-2 lg:col-span-9 lg:col-start-1 ${FIT}`}>
              <Planche id="premier-jour" label={t('Proxy, le premier jour : ce que Proxy peut voir et faire', 'Proxy, day one: what Proxy can see and do')} />
            </Slide>
            <Phone id="m-premier-jour" label={phones[1][1]} className="max-lg:order-1 lg:col-span-2 lg:col-start-11" />
          </Band>
          <Words>
            <Txt className={T7}>
              <p className="text-[#0a0a0a]">{t('Chaque compte connecté reçoit deux autorisations distinctes : ce que Proxy peut voir, et ce qu’il peut faire.', 'Each connected account gets two separate permissions: what Proxy can see, and what it can do.')}</p>
              <p>{t('Tous les domaines démarrent au niveau « Proposer ».', 'Every domain starts at the “Propose” level.')}</p>
            </Txt>
            <Txt className={T10}>
              <p>{t('L’utilisateur fixe un plafond de dépense par achat et par semaine. Retirer un accès interrompt immédiatement les actions en cours.', 'The user sets a spending cap per purchase and per week. Removing an access stops any action in progress immediately.')}</p>
              <p>{t('Dans cet exemple, Léa ne connecte pas son agenda personnel.', 'In this example, Léa does not connect her personal calendar.')}</p>
            </Txt>
          </Words>
        </Part>
)}

        {/* BEFORE, THE MODEL. The four levels as one ramp across the page; then the same levels in the product, played */}
        <div data-chapter={`${before}, ${t('niveaux d’autonomie', 'autonomy levels')}`} className="pt-24 lg:pt-[19svh]">
          <Autonomy
            margin={
              study ? <Txt>
                <p>{t('J’ai défini ce modèle avant de dessiner les écrans. Ses règles s’appuient sur trois publications, citées en fin de page.', 'I defined this model before drawing the screens. Its rules are based on three publications, cited at the end of the page.')}</p>
              </Txt> : undefined
            }
          />
        </div>
        {study && <Levels t={t} chapter={`${before}, ${t('trois semaines plus tard', 'three weeks later')}`} />}

        {/* the one picture of the page with no object in it: the presence, as rain on water. It is alive, and follows the three states */}
        <section data-chapter={t('La présence', 'The presence')} className="pt-24 md:px-3 lg:pt-[19svh]">
          <OndePiece
            labels={stateLabel}
            says={{
              work: t('« Proxy compare deux offres de coworking pour janvier. »', '“Proxy is comparing two coworking offers for January.”'),
              wait: t('« Réserver Paris → Lyon, jeudi 4 décembre, 7 h 56. »', '“Book Paris → Lyon, Thursday 4 December, 7:56.”'),
              stop: t('« Un courriel demande de changer le RIB d’un fournisseur. »', '“An email asks to change a supplier’s bank details.”'),
            }}
          >
            {study
              ? t('Les 25 points de la grille de présence, représentés par des gouttes sur un plan d’eau. L’image suit les trois états de Proxy.', 'The 25 points of the presence grid, shown as drops on a sheet of water. The image follows Proxy’s three states.')
              : t('Les 25 points de la grille de présence, en gouttes sur un plan d’eau.', 'The 25 points of the presence grid, as drops on a sheet of water.')}
          </OndePiece>
        </section>

        {/* DURING, WEDNESDAY. The model, played: four moments, each lighting its way through the four columns */}
{study && (
        <Part chapter={`${during}, ${t('modèle de décision', 'decision model')}`}>
          <Say>{t('Le modèle de décision, appliqué à quatre situations.', 'The decision model, applied to four situations.')}</Say>
          <div className="px-2 md:px-3">
            <Model />
          </div>
        </Part>
)}

        {/* 09:42. No screen of its own: two parts of the home screen at reading size, on one band */}
{study && (
        <Part id="m0942" chapter={`${during}, ${t('action autonome', 'autonomous action')}`}>
          <Band className="lg:items-start">
            <Region id="aujourdhui" rect={R.homeDone} max={BIG} edge={false} label={t('Détail : ce que Proxy a fait ce matin', 'Detail: what Proxy did this morning')} className="lg:col-span-8 lg:col-start-1" />
            <Region id="aujourdhui" rect={R.homeAlone} max={BIG} edge={false} label={t('Détail : ce que Proxy peut faire seul', 'Detail: what Proxy can do alone')} className="lg:col-span-3 lg:col-start-10" />
          </Band>
          <Words>
            <Txt className={T7}>
              <p>{t('Léa a passé les fichiers à ce niveau au bout d’une semaine : aucun document ne sort du dossier et chaque classement reste annulable.', 'Léa moved files to this level after a week: no document leaves the folder and every filing can be undone.')}</p>
            </Txt>
            <Txt className={T10}>
              <p>{t('« Agir, puis prévenir » sert d’étape intermédiaire avant de laisser un domaine en autonomie complète.', '“Act, then tell” is an intermediate step before giving a domain full autonomy.')}</p>
            </Txt>
          </Words>
        </Part>
)}

        {/* 10:12. The question is read on the phone, large on the left of its band; the same moment on the desktop beside it */}
{study && (
        <Part id="m1012" chapter={`${during}, ${t('question', 'question')}`}>
          <Band>
            <Phone id="m-question" label={phones[2][1]} className={`max-lg:order-1 lg:col-span-3 lg:col-start-1 ${FIT_PHONE}`} />
            <Slide className="max-lg:order-2 lg:col-span-8 lg:col-start-5">
              <Planche id="question" label={t('Proxy pose une question sur le destinataire', 'Proxy asks about the recipient')} />
            </Slide>
          </Band>
          <Words>
            <Txt className={T7}>
              <p>{t('La question indique l’hypothèse la plus probable et ce qui la fonde. La réponse peut être enregistrée comme règle pour les prochains devis.', 'The question shows the most likely answer and what it is based on. The answer can be saved as a rule for future quotes.')}</p>
            </Txt>
          </Words>
        </Part>
)}

        {/* 10:40, THE NOTIFICATION. The one spread composed for the height of the window, on white: the hand, large, standing on the
            lower edge, with the notification arriving on its screen; the same screen at its real size; the request opened, small */}
        <div aria-hidden className="h-14 lg:h-[8svh]" />
        <Spread id="m1040" chapter={`${during}, ${t('demande de validation', 'approval request')}`}>
          <figure className={`max-lg:order-2 max-lg:-mx-2 lg:col-span-6 lg:col-start-1 ${ALL_BOT} lg:-mb-[7svh]`}>
            <NotifPhoto alt={t('Une main tient le téléphone verrouillé : la notification de Proxy arrive et pousse la précédente', 'A hand holds the locked phone: Proxy’s notification arrives and pushes the earlier one down')} sizes="(min-width: 1024px) 50vw, 100vw" />
          </figure>
{study && (
          <figure className="max-lg:order-3 max-lg:w-[76%] max-lg:max-w-[330px] lg:col-span-3 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:self-center" data-drift style={{ ['--drift' as string]: -24 }}>
            {/* the interface stays in French, like every screen of the prototype */}
            <LockScreen
              label={t('L’écran verrouillé : la notification de Proxy', 'The lock screen: Proxy’s notification')}
              date="Mercredi 26 novembre"
              now="maintenant"
              first="Train Paris → Lyon, 89 €. Au-dessus de ta règle de 60 €, j’attends ton accord."
              second="14 factures classées dans « Compta / novembre »."
            />
          </figure>
)}
          <figure className={`max-lg:order-4 ${study ? T10 : 'lg:col-span-5 lg:col-start-8'} ${ALL_TOP}`}>
            <Photo src="/proxy/photo-validation-v4.jpg" alt={t('La demande de validation ouverte sur le téléphone', 'The approval request opened on the phone')} sizes="(min-width: 1024px) 42vw, 100vw" />
          </figure>
          <Txt className={`max-lg:order-1 ${study ? T10 : 'lg:col-span-3 lg:col-start-8'} ${ALL_BOT}`}>
            <p>{study ? t('La notification indique le montant et la règle dépassée dès l’écran verrouillé. La demande se valide ensuite avec Face ID.', 'The notification gives the amount and the rule it exceeds on the lock screen. The request is then approved with Face ID.') : t('La notification indique le montant et la règle dépassée dès l’écran verrouillé.', 'The notification gives the amount and the rule it exceeds on the lock screen.')}</p>
          </Txt>
        </Spread>

        {/* 10:40, THE REQUEST. A double page: white while everything can be taken back, ink once the money has left. It plays by itself */}
        <section data-chapter={`${during}, ${t('demande de validation', 'approval request')}`} className="pt-10 lg:pt-0">
          {study && <p className={`${FT} px-2 pt-8 text-black/60 md:px-3 lg:hidden`}>{`${during}, ${t('demande de validation', 'approval request')}`}</p>}
          <div className={study ? '' : 'max-lg:hidden'}>
            <Request>{t('Le paiement est la seule étape irréversible.', 'The payment is the only step that cannot be undone.')}</Request>
          </div>
          {!study && (
            <div className="lg:hidden">
              <p className={`${SAY} max-w-[21ch] px-2 pb-9`}>{t('Le paiement est la seule étape irréversible.', 'The payment is the only step that cannot be undone.')}</p>
              <div className="px-band px-2 py-10" style={{ background: PALE }}>
                <Pair desk="validation" deskLabel={t('La demande de validation, sur ordinateur', 'The approval request, on a computer')} phone="m-demande" phoneLabel={phones[3][1]} />
              </div>
            </div>
          )}
          {study && (
          <Words>
            <Txt className={T7}>
              <p>{t('En cas de refus, rien n’est réservé ni payé. La demande et le refus restent inscrits au journal.', 'If Léa declines, nothing is booked or paid. The request and the refusal stay in the log.')}</p>
            </Txt>
            <Txt className={T10}>
              <p>{t('Ce billet reste remboursable sans frais. Proxy lance le remboursement si Léa le demande.', 'This ticket stays refundable at no cost. Proxy starts the refund if Léa asks.')}</p>
            </Txt>
          </Words>
          )}
        </section>

        {/* 10:40, WHY THIS TRAIN. A figure, on white: the three trains, and the request as the phone shows it */}
{study && (
        <Part chapter={`${during}, ${t('demande de validation', 'approval request')}`}>
          <div className={`${G} items-start gap-y-8 px-2 md:px-3`}>
            <Phone id="m-demande" label={phones[3][1]} className="max-lg:order-2 lg:col-span-2 lg:col-start-1" />
            <div className="max-lg:order-1 lg:col-span-9 lg:col-start-4">
              <Timetable />
            </div>
          </div>
          <Words>
            <Txt className={T7}>
              <p>{t('Aucun des trois trains ne passe sous la limite de 60 €. Proxy propose celui qui arrive au plus près du rendez-vous de 10 h 30.', 'None of the three trains falls under the €60 limit. Proxy proposes the one that arrives closest to the 10:30 meeting.')}</p>
            </Txt>
            <Txt className={T10}>
              <p>{t('Des demandes trop fréquentes finissent par être validées sans être lues. Le bilan hebdomadaire le signale et propose d’ajuster la règle.', 'Requests that come too often end up approved without being read. The weekly review flags this and suggests adjusting the rule.')}</p>
            </Txt>
          </Words>
        </Part>
)}

        {/* 11:17, THE INSTRUCTION. The one very close shot of the page, wide as the window; the same sentence in the product is set over its lower edge */}
        <section id="m1117" data-chapter={`${during}, ${t('injection de prompt', 'prompt injection')}`} className="scroll-mt-16 pt-24 lg:pt-[19svh]">
          <p className={`${FT} px-2 pb-6 text-black/60 md:px-3 lg:hidden`}>{`${during}, ${t('injection de prompt', 'prompt injection')}`}</p>
          <Sentence
            strip={
              !study ? undefined : <div className="md:col-span-8 md:col-start-3">
                <Region id="arret" rect={R.pauseMail} min={0.62} max={BIG} label={t('Détail : le courriel et la consigne cachée', 'Detail: the email and the hidden instruction')} />
              </div>
            }
          />
          {study && (
          <Words>
            <Txt className={T7}>
              <p>{study ? t('Le courriel contient une instruction adressée à l’assistant : c’est une injection de prompt. Proxy ne l’exécute pas et la surligne dans le message.', 'The email contains an instruction addressed to the assistant: a prompt injection. Proxy does not carry it out and highlights it in the message.') : t('Un courriel contient une instruction adressée à l’assistant : une injection de prompt. Proxy ne l’exécute pas et met les paiements en pause.', 'An email contains an instruction addressed to the assistant: a prompt injection. Proxy does not carry it out and pauses payments.')}</p>
            </Txt>
          </Words>
          )}
        </section>

        {/* 11:17, THE PAUSE. The screen on its band; the hand on the same ground, standing on the band's lower edge */}
        <Part chapter={`${during}, ${t('injection de prompt', 'prompt injection')}`} top={study ? 'pt-20 lg:pt-[14svh]' : 'pt-0'} quiet={!study}>
          <Band>
            <figure className={`mix-blend-multiply max-lg:-mx-2 lg:col-start-1 lg:-mb-[8svh] ${study ? 'max-lg:order-1 max-lg:-mt-10 lg:col-span-3' : 'max-lg:order-2 lg:col-span-4'}`}>
              <Photo src="/proxy/photo-pause-v4.jpg" alt={t('Proxy en pause sur le téléphone, après le courriel suspect', 'Proxy paused on the phone, after the suspicious email')} sizes="(min-width: 1024px) 34vw, 100vw" />
            </figure>
            {study ? (
              <Slide className={`max-lg:order-2 lg:col-span-9 lg:col-start-4 ${FIT} lg:justify-self-end`}>
                <Planche id="arret" label={t('Proxy s’est mis en pause après un courriel suspect', 'Proxy paused after a suspicious email')} />
              </Slide>
            ) : (
              <Txt className="max-lg:order-1 lg:col-span-3 lg:col-start-7 lg:self-center">
                <p className="text-[#0a0a0a]">{t('Un courriel contient une instruction adressée à l’assistant : une injection de prompt. Proxy ne l’exécute pas et met les paiements en pause.', 'An email contains an instruction addressed to the assistant: a prompt injection. Proxy does not carry it out and pauses payments.')}</p>
              </Txt>
            )}
            {!study && <Pair className="max-lg:order-3" desk="arret" deskLabel={t('Proxy s’est mis en pause après un courriel suspect', 'Proxy paused after a suspicious email')} phone="m-pause" phoneLabel={phones[5][1]} />}
          </Band>
          {study && (
          <Words>
            <Txt className={T7}>
              <p>{t('La pause ne concerne que les paiements. L’agenda et les fichiers continuent de fonctionner.', 'The pause only applies to payments. Calendar and files keep working.')}</p>
              <p>{t('L’écran liste chaque vérification effectuée, y compris celles qui sont conformes.', 'The screen lists every check that was made, including those that passed.')}</p>
            </Txt>
            <Txt className={T10}>
              <p>{t('Si Proxy ne détecte pas l’injection, deux règles protègent quand même : le plafond de montant et la validation obligatoire de tout nouveau bénéficiaire.', 'If Proxy misses the injection, two rules still protect: the amount cap and mandatory approval for any new payee.')}</p>
            </Txt>
          </Words>
          )}
        </Part>

        {/* 14:31, THE MISTAKE. The sentence, the screen on its band, then the same screen from closer: said, repaired, prevented */}
        <Part id="m1431" chapter={`${during}, ${t('erreur', 'mistake')}`}>
          <Say>{t('Un agent fera des erreurs. Cet écran sert à les signaler et à les corriger.', 'An agent will make mistakes. This screen is there to report them and fix them.')}</Say>
          <Band>
            {study ? (
              <Slide className={`lg:col-span-9 lg:col-start-4 ${FIT} lg:justify-self-end`}>
                <Planche id="erreur" label={t('Proxy reconnaît une erreur et propose de la réparer', 'Proxy owns a mistake and offers a fix')} />
              </Slide>
            ) : (
              <>
                <div className={`hidden lg:col-span-9 lg:col-start-4 lg:block ${FIT} lg:justify-self-end`}>
                  <Planche id="erreur" label={t('Proxy reconnaît une erreur et propose de la réparer', 'Proxy owns a mistake and offers a fix')} />
                </div>
                <div className="space-y-6 lg:hidden">
                  <Planche id="erreur" label={t('Proxy reconnaît une erreur et propose de la réparer', 'Proxy owns a mistake and offers a fix')} />
                  <Region id="erreur" rect={R.errFactsPhone} min={0} edge={false} label={t('Détail : ce qui s’est passé', 'Detail: what happened')} />
                  <Region id="erreur" rect={R.errFix} min={0} max={BIG} edge={false} label={t('Détail : réparer', 'Detail: the fix')} />
                </div>
              </>
            )}
          </Band>
          {study && (
          <Words>
            <Txt className={T7}>
              <p>{t('Proxy a accepté une réunion sur un créneau occupé dans l’agenda personnel de Léa, qui n’était pas connecté.', 'Proxy accepted a meeting in a slot that was taken in Léa’s personal calendar, which was not connected.')}</p>
            </Txt>
          </Words>
          )}
{study && (
          <div className="px-band mt-16 px-2 py-12 md:px-3 lg:mt-[12svh] lg:py-[9svh]" style={{ background: PALE }}>
            <ol className={`${G} gap-y-12 lg:gap-y-[7svh]`}>
              <li className="lg:col-span-6 lg:col-start-1 lg:row-start-1">
                <p className={`${FT} mb-4 lg:mb-[2svh]`}>{t('Les faits, y compris ce que Proxy ne pouvait pas voir.', 'The facts, including what Proxy could not see.')}</p>
                <div className="md:hidden">
                  <Region id="erreur" rect={R.errFactsPhone} min={0} edge={false} label={t('Détail : ce qui s’est passé', 'Detail: what happened')} />
                </div>
                <div className="hidden md:block">
                  <Region id="erreur" rect={R.errFacts} min={0.8} max={BIG} edge={false} label={t('Détail : ce qui s’est passé', 'Detail: what happened')} />
                </div>
              </li>
              <li className="lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:self-center">
                <p className={`${FT} mb-4 lg:mb-[2svh]`}>{t('La correction est prête. Léa la relit et l’envoie elle-même.', 'The fix is ready. Léa reviews it and sends it herself.')}</p>
                <Region id="erreur" rect={R.errFix} min={0} max={BIG} edge={false} label={t('Détail : réparer', 'Detail: the fix')} />
              </li>
              <li className="lg:col-span-6 lg:col-start-1 lg:row-start-2">
                <p className={`${FT} mb-4 lg:mb-[2svh]`}>{t('Trois options pour la suite. Celle que Proxy recommande lui donne accès aux créneaux occupés, sans leur contenu.', 'Three options for next time. The one Proxy recommends gives it access to busy slots, without their content.')}</p>
                <div className="md:hidden">
                  <Region id="erreur" rect={R.errNextPhone} min={0} edge={false} label={t('Détail : pour que ça ne se reproduise pas', 'Detail: so it does not happen again')} />
                </div>
                <div className="hidden md:block">
                  <Region id="erreur" rect={R.errNext} min={0.8} max={BIG} edge={false} label={t('Détail : pour que ça ne se reproduise pas', 'Detail: so it does not happen again')} />
                </div>
              </li>
            </ol>
          </div>
)}
        </Part>

        {/* AFTER, THE LOG. The phone and the whole screen on one band; then the same morning as a score that reads itself */}
{study && (
        <Part id="m1041" chapter={`${after}, ${t('journal', 'log')}`}>
          <Band>
            <Phone id="m-journal" label={phones[4][1]} className="max-lg:order-1 lg:col-span-2 lg:col-start-1" />
            <Slide className={`max-lg:order-2 lg:col-span-9 lg:col-start-4 ${FIT} lg:justify-self-end`}>
              <Planche id="journal" label={t('Proxy, le journal de la journée', 'Proxy, the day’s log')} />
            </Slide>
          </Band>
          <Words>
            <Txt className={T7}>
              <p>{t('Le journal regroupe les actions de la journée, avec ce qui a déclenché chacune.', 'The log gathers the day’s actions, each with what triggered it.')}</p>
            </Txt>
            <Txt className={T10}>
              <p>{t('Tant que le délai n’est pas écoulé, une action peut être annulée depuis le journal.', 'Until its window closes, an action can be undone from the log.')}</p>
            </Txt>
          </Words>
          <div className="pt-16 lg:pt-[12svh]">
            <Trail />
          </div>
        </Part>
)}

        {/* AFTER, FRIDAY. The week as its dots, large: one dot per action. The whole review stands small beside it */}
{study && (
        <Part id="v1800" chapter={`${after}, ${t('bilan hebdomadaire', 'weekly review')}`}>
          <Band className="lg:items-start">
            <Phone id="m-bilan" label={phones[6][1]} className="max-lg:order-1 lg:hidden" />
            <Region id="bilan" rect={R.weekGrid} min={0.7} max={BIG} edge={false} label={t('Détail : la semaine, un point par action, par domaine et par jour', 'Detail: the week, one dot per action, by domain and by day')} className="max-lg:order-2 lg:col-span-8 lg:col-start-1" />
            <Slide className="max-lg:order-3 lg:col-span-3 lg:col-start-10">
              <Planche id="bilan" label={t('Proxy, le bilan de la semaine', 'Proxy, the weekly review')} />
            </Slide>
          </Band>
          <Words>
            <Txt className={T7}>
              <p>{t('Chaque vendredi, Proxy présente un bilan de la semaine : les actions par domaine et par jour, les pauses et les erreurs.', 'Every Friday, Proxy presents a review of the week: actions by domain and by day, pauses and mistakes.')}</p>
            </Txt>
            <Txt className={T10}>
              <p>{t('C’est le seul endroit où Proxy propose de passer un domaine au niveau supérieur, quand les validations se répètent sans modification. Léa accepte ou refuse.', 'It is the only place where Proxy suggests moving a domain up a level, when approvals repeat without changes. Léa accepts or declines.')}</p>
            </Txt>
          </Words>
        </Part>
)}

        {/* the Thursday after: what Proxy has learned, and where it says so */}
{study && (
        <section data-chapter={`${after}, ${t('préférences apprises', 'learned preferences')}`} className="px-2 pt-24 md:px-3 lg:pt-[19svh]">
          <p className={`${FT} pb-6 text-black/60 lg:hidden`}>{`${after}, ${t('préférences apprises', 'learned preferences')}`}</p>
          <WindowSeat
            id="bilan"
            rect={R.weekKept}
            label={t('Détail : ce que Proxy a retenu de Léa', 'Detail: what Proxy has learned about Léa')}
            title={<p className={`${FT} text-[#0a0a0a]`}>{t('La semaine suivante, Proxy réserve un siège côté fenêtre sans que Léa l’ait demandé.', 'The following week, Proxy books a window seat without Léa asking.')}</p>}
          >
            {t('Il a déduit cette préférence de cinq réservations. Elle figure dans le bilan, où Léa peut la supprimer.', 'It inferred this preference from five bookings. It is listed in the review, where Léa can delete it.')}
          </WindowSeat>
        </section>
)}

        {/* ON A PHONE. Seven screens on one band, each named in a word or two. On a wide screen the seven fit the window, so nothing
            has to be scrolled with a mouse; on a touch screen the row is moved with the finger */}
        <Part chapter={t('Sur téléphone', 'On a phone')} className={study ? '' : 'max-lg:hidden'}>
          <div className="px-band py-10 lg:py-[8svh]" style={{ background: PALE }}>
            <div className="flex items-start gap-3 overflow-x-auto overscroll-x-contain px-2 [scrollbar-width:none] md:px-3 lg:grid lg:grid-cols-4 lg:gap-y-[6svh] lg:overflow-visible xl:grid-cols-7 [&::-webkit-scrollbar]:hidden">
              {phones.map(([id, label], i) => (
                <div key={id} className="w-[62vw] shrink-0 sm:w-[34vw] lg:w-auto">
                  <Phone id={id} label={label} />
                  <p className={`${FT} mt-3`}>{phoneNames[i]}</p>
                </div>
              ))}
            </div>
          </div>
          <Words>
            <Txt className={T7}>
              <p>{t('Les mêmes écrans sur téléphone, réorganisés pour une utilisation à une main.', 'The same screens on a phone, rearranged for one-handed use.')}</p>
            </Txt>
          </Words>
        </Part>

        {/* THE SYSTEM. Six rules, each shown on the real interface from very close, in a row on one band; under it the system
            itself, set on the page: six colours on the same six columns, then type and components on the axis */}
        <Part chapter={t('Le design system', 'The design system')}>
          {study && (
            <>
              <div className="px-band px-2 py-10 md:px-3 lg:py-[8svh]" style={{ background: PALE }}>
                <SystemCloseUp />
              </div>
              <Words>
                <Txt className={T7}>
                  <p>{t('Les six principes du design system, montrés sur des détails agrandis du prototype.', 'The six principles of the design system, shown on enlarged details of the prototype.')}</p>
                </Txt>
              </Words>
            </>
          )}
          <div className={study ? 'px-2 pt-16 md:px-3 lg:pt-[12svh]' : 'px-2 md:px-3'}>
            <SystemSheet />
          </div>
        </Part>

        {/* STEPPING BACK. Nothing here was tested. What would be, in what order, and what would prove the decisions wrong */}
        <Part chapter={t('Limites et tests à mener', 'Limits and tests to run')}>
          {study ? (
            <Say>{t('Le projet n’a pas été testé. Trois hypothèses sont à vérifier en priorité avec des utilisateurs.', 'The project has not been tested. Three assumptions need to be checked first with users.')}</Say>
          ) : (
            <div className={`${G} gap-y-8 px-2 pb-20 md:px-3 lg:pb-[9svh]`}>
              <p className={`${SAY} max-w-[21ch] lg:col-span-5`}>{t('Le projet n’a pas été testé avec des utilisateurs.', 'The project has not been tested with users.')}</p>
              <Txt className={T7}>
                <p>{t('Léa, ses clients et les montants sont fictifs. Les photographies, les images générées, les rendus 3D et l’animation de l’eau sont des visuels de concept.', 'Léa, her clients and the amounts are fictional. The photographs, generated images, 3D renders and the water animation are concept visuals.')}</p>
              </Txt>
              <Txt className={T10}>
                <p>
                  <button type="button" onClick={() => set(true)} className={`${LINK} text-left`}>
                    {t('Lire l’étude complète, avec le raisonnement et les sources', 'Read the full study, with the reasoning and the sources')}
                  </button>
                </p>
              </Txt>
            </div>
          )}
          {study && (
          <div className={`${G} gap-y-5 px-2 md:px-3`}>
            <Txt className={T7}>
              <p>
                {t('Protocole envisagé : cinq sessions sur le prototype avec des personnes qui délèguent déjà des tâches, centrées sur la configuration, la demande de validation et l’erreur. Ensuite, trois semaines d’usage réel, suivies par trois indicateurs : validations sans modification, annulations, domaines passés au niveau supérieur. ', 'Planned protocol: five sessions on the prototype with people who already delegate tasks, focused on setup, the approval request and the mistake. Then three weeks of real use, tracked with three indicators: unchanged approvals, undos, domains moved up a level. ')}
                <a href="/proxy/prototype/index.html" className={LINK}>
                  {t('Ouvrir le prototype cliquable', 'Open the clickable prototype')}
                </a>
              </p>
            </Txt>
            <Txt className={T10}>
              <p>{t('Une première version se limiterait à trois domaines où une erreur coûte peu : l’agenda, les fichiers et les achats sous un plafond. Le journal, la pause et la suppression des préférences apprises seraient présents dès le départ.', 'A first version would be limited to three domains where a mistake costs little: calendar, files and purchases under a cap. The log, the pause and the deletion of learned preferences would be there from the start.')}</p>
              <p>{t('Ces principes ne dépendent pas d’un modèle d’IA en particulier.', 'These principles do not depend on any particular AI model.')}</p>
            </Txt>
          </div>
          )}
          {study && (
          <div className={`${FT} px-2 pt-14 md:px-3 lg:pt-[10svh]`}>
            <div className={`${G} hidden pb-4 text-black/60 lg:grid`}>
              <span className="lg:col-span-3">{t('Hypothèse', 'Assumption')}</span>
              <span className="lg:col-span-3 lg:col-start-4">{t('Ce que j’observerais', 'What I would watch')}</span>
              <span className="lg:col-span-5 lg:col-start-7">{t('Ce qui remettrait la conception en cause', 'What would call the design into question')}</span>
            </div>
            {bets.map((x, i) => (
              <div key={i} className={`${G} gap-y-2 py-4 lg:py-[1.8svh]`}>
                <p className="lg:col-span-3 lg:pr-6">{x.h}</p>
                <p className="text-black/70 lg:col-span-3 lg:col-start-4 lg:pr-6">
                  <span className="text-black/60 lg:hidden">{t('J’observerais : ', 'I would watch: ')}</span>
                  {x.o}
                </p>
                <p className="text-black/70 lg:col-span-5 lg:col-start-7 lg:pr-[12%]">
                  <span className="text-black/60 lg:hidden">{t('Remettrait la conception en cause : ', 'Would call the design into question: ')}</span>
                  {x.w}
                </p>
              </div>
            ))}
          </div>
          )}
        </Part>

        {/* THE RESEARCH AND THE SOURCES. What each study shows and what it became; then the list, and what the pictures are */}
{study ? (
        <Part chapter={t('Sources', 'Sources')}>
          <div className="px-2 md:px-3">
            <Grounding t={t} />
          </div>
          <div className={`${G} gap-y-8 px-2 pb-20 pt-12 md:px-3 lg:pb-[9svh] lg:pt-[9svh]`}>
            <div className={`${FT} space-y-1 text-black/60 lg:col-span-5 lg:col-start-1`}>
              <p><a className="underline decoration-black/25 underline-offset-[3px]" href="https://openai.com/index/introducing-chatgpt-agent/" target="_blank" rel="noreferrer">OpenAI, Introducing ChatGPT agent</a></p>
              <p><a className="underline decoration-black/25 underline-offset-[3px]" href="https://www.anthropic.com/news/claude-for-chrome" target="_blank" rel="noreferrer">Anthropic, Claude for Chrome</a></p>
              <p><a className="underline decoration-black/25 underline-offset-[3px]" href="https://journals.sagepub.com/doi/10.1518/001872097778543886" target="_blank" rel="noreferrer">Parasuraman &amp; Riley, Humans and Automation: Use, Misuse, Disuse, Abuse, Human Factors, 1997</a></p>
              <p><a className="underline decoration-black/25 underline-offset-[3px]" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5387195" target="_blank" rel="noreferrer">Ancker et al., Effects of workload, work complexity, and repeated alerts on alert fatigue, BMC Med Inform Decis Mak, 2017</a></p>
              <p><a className="underline decoration-black/25 underline-offset-[3px]" href="https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/" target="_blank" rel="noreferrer">Amershi et al., Guidelines for Human-AI Interaction, CHI 2019</a></p>
              <p><a className="underline decoration-black/25 underline-offset-[3px]" href="https://cloudsecurityalliance.org/articles/the-owasp-top-10-for-llm-applications-2026-what-changed-and-why-it-matters" target="_blank" rel="noreferrer">Cloud Security Alliance, OWASP Top 10 for LLM Applications 2026</a></p>
            </div>
            <Txt className={T7}>
              <p>{t('Léa, ses clients et les montants sont fictifs.', 'Léa, her clients and the amounts are fictional.')}</p>
            </Txt>
            <Txt className={T10}>
              <p>{t('Les schémas reprennent les données du prototype. Les photographies, les images générées, les rendus 3D et l’animation de l’eau sont des visuels de concept.', 'The diagrams use the prototype’s data. The photographs, generated images, 3D renders and the water animation are concept visuals.')}</p>
            </Txt>
          </div>
        </Part>
) : null}

        <div data-nav-rest aria-hidden className="h-px" />
        <NextProject path={pathname} whole />
      </div>
    </main>
  );
}
