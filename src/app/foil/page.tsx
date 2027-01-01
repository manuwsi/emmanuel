'use client';

import { Fragment, ReactNode } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion, type TargetAndTransition, type Variants } from 'framer-motion';
import { usePathname } from 'next/navigation';
import Header from '@/components/Header';
import NextProject from '@/components/dot/NextProject';
import { FT } from '@/components/project/ProjectPage';
import { ReadingLine, ReadingProvider, ReadingSwitch, Why, useReading } from '@/components/proxy/Reading';
import { Colophon, G, Head, Part, READ, Rows, SAY, T7, T10, Txt } from '@/components/case/Grid';
import '@/components/proxy/proto.css';
import { useTT } from './typo';
import Specimen from './carte/Specimen';
import Band from './Band';
import States from './States';
import Etat from './Etat';
import Constellation from './Constellation';
import Ledger from './Ledger';

const EASE = [0.22, 1, 0.36, 1] as const;
/** A screen of the app stands on three columns, and is never taller than the window. */
const PHONE = 'lg:max-w-[calc((100svh-26svh)*0.462)]';
/** A photograph, four by five, never taller than the window either. */
const PHOTO = 'lg:max-w-[calc((100svh-16svh)*0.8)]';
/**
 * The counter is the night of the page: everything that happens under the shop's lamp stands on the black of the app.
 * Words and diagrams drawn in ink for the white page are simply turned over; screens and photographs are left as they are.
 */
const NIGHT = 'invert';

/** A screen of the app, flat on the page, without a phone round it. */
function Screen({ src, alt, w = 1170, h = 2532 }: { src: string; alt: string; w?: number; h?: number }) {
  return <Image unoptimized src={src} alt={alt} width={w} height={h} className="block h-auto w-full rounded-[11.5%/5.3%]" />;
}

/**
 * One screen and what it says: the sentence on the left half, the screen on the seventh column, its text on the tenth,
 * at the foot of the screen.
 */
function Trio({ say, screen, children, night }: { say: string; screen: ReactNode; children: ReactNode; night?: boolean }) {
  return (
    <div className={`${G} gap-y-8`}>
      <p className={`${SAY} max-w-[22ch] lg:col-span-6 lg:row-start-1 ${night ? 'text-white' : ''}`}>{say}</p>
      <Txt className={`${T10} lg:row-start-1 lg:self-end ${night ? NIGHT : ''}`}>{children}</Txt>
      <div className={`max-lg:w-[72%] lg:col-span-3 lg:col-start-7 lg:row-start-1 ${PHONE}`}>{screen}</div>
    </div>
  );
}

/** The percentage of the first version, struck out, then the number of cards: the line is drawn, the figure follows. */
function Struck({ old, now, note, className = '' }: { old: string; now: string; note: string; className?: string }) {
  const still = useReducedMotion();
  // the same starting state for everyone; without motion the sequence arrives at once
  const step = (from: TargetAndTransition, delay: number, duration = 0.9): Variants => ({ off: from, on: { opacity: 1, y: 0, scaleX: 1, transition: still ? { duration: 0 } : { duration, delay, ease: [...EASE] } } });
  return (
    <motion.div initial="off" whileInView="on" viewport={{ once: true, margin: '-22% 0px' }} className={className}>
      <p className={`${SAY} flex flex-wrap items-baseline gap-x-[0.5em] tabular-nums`}>
        <motion.del variants={step({ opacity: 0 }, 0)} className="relative inline-block text-black/30 no-underline">
          {old}
          <motion.span aria-hidden variants={step({ scaleX: 0 }, 0.6, 0.8)} className="absolute -left-[2%] -right-[2%] top-[54%] block h-[0.06em] origin-left bg-black/50" />
        </motion.del>
        <motion.span variants={step({ opacity: 0, y: 8 }, 1.15, 1)}>{now}</motion.span>
      </p>
      <motion.p variants={step({ opacity: 0 }, 1.6)} className={`${FT} mt-3 max-w-[34ch] text-black/70`}>
        {note}
      </motion.p>
    </motion.div>
  );
}

function Src({ n }: { n: number }) {
  const { study } = useReading();
  if (!study) return null;
  return (
    <a href={`#src-${n}`} className="ml-0.5 align-super text-[10px] text-black/60">
      {n}
    </a>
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
  const pathname = usePathname();
  // the gallery is the short reading: every screen once, one sentence for each; the study keeps the whole page
  const { study, set } = useReading();
  const gap = study ? undefined : 'pt-20 lg:pt-[14svh]';

  const facts = [
    [t('Année', 'Year'), '2026'],
    [t('Contexte', 'Context'), t('Projet personnel, concept', 'Personal project, concept')],
    [t('Rôle', 'Role'), t('Concept, UX/UI, direction artistique, WebGL', 'Concept, UX/UI, art direction, WebGL')],
    [t('Outils', 'Tools'), 'Figma, Midjourney, Claude'],
  ];

  const decisions = [
    {
      k: t('Une fourchette et son incertitude', 'A range and its uncertainty'),
      no: t('Un badge « bonne affaire »', 'A “good deal” badge'),
      cost: t('Une lecture moins immédiate. Le seuil de rentabilité sert de repère.', 'A less immediate read. The break-even line serves as a landmark.'),
    },
    {
      k: t('Les coûts légaux dans la marge', 'Legal costs inside the margin'),
      no: t('Une marge avant frais', 'A margin before costs'),
      cost: t('Des marges plus faibles, parfois négatives.', 'Thinner margins, sometimes negative.'),
    },
    {
      k: t('La collection en ouverture', 'The collection first'),
      no: t('L’accueil sur la valeur totale', 'A home screen on total value'),
      cost: t('Le gain n’est plus en première vue. Il reste dans Ventes.', 'The gain is no longer in first view. It stays in Sales.'),
    },
  ];

  const sources: [string, string][] = [
    ['https://www.douane.gouv.fr/fiche/franchises-douanieres-et-fiscales-en-valeur-et-en-quantites', t('Douane, franchises en valeur pour les voyageurs', 'French customs, traveller allowances (FR)')],
    ['https://www.douane.gouv.fr/fiche/calcul-des-droits-et-taxes-sur-les-achats-letranger', t('Douane, calcul des droits et taxes sur les achats à l’étranger', 'French customs, duties and taxes on purchases abroad (FR)')],
    ['https://www.mlit.go.jp/kankocho/tax-free/page01_000001_00028.html', t('Japan Tourism Agency, la détaxe par remboursement', 'Japan Tourism Agency, the refund method')],
    ['https://www.cardrush-pokemon.jp/phone/product/68115', t('Card Rush, Reshiram ex BWR, état A−', 'Card Rush, Reshiram ex BWR, grade A− (JP)')],
    ['https://pokedexia.com/en/pokemon-cards/sets/scarlet-violet-black-bolt/zekrom-ex-blk-172', t('Pokedexia, Zekrom ex 172/086, prix Cardmarket', 'Pokedexia, Zekrom ex 172/086, Cardmarket prices')],
    ['https://cardcodex.com/pokemon/scarlet-violet/black-bolt/zekrom-ex-172-86-black-white-rare/', t('Card Codex, Zekrom ex 172/086, taux de tirage', 'Card Codex, Zekrom ex 172/086, pull rate')],
  ];

  const title = (
    <div>
      <h1 className={SAY}>Foil</h1>
      <p className={`${SAY} max-w-[17ch] text-white/50`}>{t('App de collection de cartes, pensée pour l’achat à l’étranger', 'A card-collecting app, designed for buying abroad')}</p>
      <p className={`${FT} mt-6 max-w-[38ch] text-white/80 lg:mt-[4svh]`}>{t('La valeur est une question d’angle.', 'Value is a matter of angle.')}</p>
    </div>
  );

  return (
    <main className="relative block min-h-screen w-full overflow-x-clip bg-white font-sans text-[#0a0a0a]">
      <Header crumb="Foil" />
      <ReadingSwitch />
      <noscript>
        <style>{'.px-fold{grid-template-rows:1fr}.px-fold>[data-fold-in]{visibility:visible;-webkit-mask-image:none;mask-image:none}'}</style>
      </noscript>

      {/* the opening: a real card under a single lamp */}
      <Specimen title={title} fade="#040608" />

      {/* THE NIGHT: the thirty-second read, then everything that happens at the counter, on the black of the app */}
      <div data-top-dark className="bg-[#040608] pb-24 lg:pb-[19svh]">
      {/* the thirty-second read */}
      <Part night chapter={t('L’essentiel', 'The essentials')}>
        {!study && (
          <div className={`${NIGHT} ${G} items-start gap-y-6`}>
            <p className={`${SAY} max-w-[21ch] lg:col-span-5`}>{t('À l’étranger, on achète une carte sans savoir ce qu’elle vaudra chez soi.', 'Abroad, you buy a card without knowing what it will be worth at home.')}</p>
            <div className="lg:col-span-6 lg:col-start-7">
              <p className={`${READ} max-w-[44ch]`}>{t('Foil montre au comptoir une fourchette de valeur et la marge nette, change, frais et douane comptés. Il garde ensuite l’histoire de chaque carte.', 'At the counter, Foil shows a value range and the net margin, with exchange, fees and customs counted. It then keeps the story of each card.')}</p>
              <dl className={`${FT} mt-8 grid max-w-[440px] grid-cols-[92px_minmax(0,1fr)] gap-x-3 text-[#0a0a0a] lg:mt-[5svh]`}>
                {facts.map(([k, v]) => (
                  <Fragment key={k}>
                    <dt className="text-black/60">{k}</dt>
                    <dd>{v}</dd>
                  </Fragment>
                ))}
              </dl>
            </div>
          </div>
        )}
        <div className={`${NIGHT} ${study ? '' : 'hidden'}`}>
        <Head
          size={READ}
          wide
          say={
            <p>
              {t('À l’étranger, on achète une carte sans savoir ce qu’elle vaudra chez soi, une fois le change, les frais et la douane comptés. Foil montre au comptoir une fourchette de valeur et sa marge nette, puis garde l’histoire de chaque carte. La collection y passe avant le gain.', 'Abroad, you buy a card without knowing what it will be worth at home, once exchange, fees and customs are counted. Foil shows a value range and its net margin at the counter, then keeps the story of each card. The collection comes before the gain.')}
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
          b={<ReadingLine className="text-black/60" />}
        />
        </div>
      </Part>

      {/* ACQUIRE: at the counter */}
      <Part night chapter={t('Acquérir', 'Acquire')} top={gap}>
        <div className={NIGHT}>
        <Head
          say={t('Au comptoir, ce que la carte peut valoir, et à quel point c’est sûr.', 'At the counter, what the card may be worth, and how sure that is.')}
          a={
            study && <Why>
              <p>{t('La fourchette est la moitié centrale des ventes récentes en Europe, pour l’état déclaré. Le trait pointillé marque le prix de revente au-delà duquel l’achat devient rentable, frais, envoi et détaxe compris. Peu de ventes, ou un état non vérifié, élargissent l’incertitude.', 'The range is the middle half of recent sales in Europe, for the declared condition. The dotted line marks the resale price above which the purchase pays off, fees, shipping and tax refund included. Few sales, or an unchecked condition, widen the uncertainty.')}</p>
              <p>
                {t('Le prix demandé, 57 800 ¥, est celui de cette carte en état A− dans une grande boutique d’Akihabara, en 2026.', 'The asking price, ¥57,800, is the price of this card in A− condition in a large Akihabara shop, in 2026.')}
                <Src n={4} />
              </p>
            </Why>
          }
        />
        </div>
        <div className={`${G} items-end gap-y-8 pt-14 lg:pt-[10svh]`}>
          <figure className="lg:col-span-5">
            <Image src="/foil/v3/inspection.jpg" alt={t('Une main gantée incline Reshiram ex sous une lampe pour vérifier sa surface, une loupe floue au premier plan', 'A gloved hand tilts Reshiram ex under a lamp to check its surface, a blurred loupe in the foreground')} width={1920} height={2400} sizes="(max-width: 1024px) 100vw, 42vw" quality={90} className={`block h-auto w-full ${PHOTO}`} />
          </figure>
          <div className={`max-lg:w-[72%] lg:col-span-3 lg:col-start-7 ${PHONE}`}>
            <Screen src={t('/foil/v3/opportunite.webp', '/foil/v3/opportunite-en.webp')} alt={t('Écran Opportunité : Reshiram ex à 57 800 ¥, douze ventes, fourchette de 300 à 380 €, marge nette de −13 à +63 €, incertitude moyenne', 'Opportunity screen: Reshiram ex at ¥57,800, twelve sales, range €300 to €380, net margin −€13 to +€63, medium uncertainty')} />
          </div>
        </div>

        {/* the range alone: twelve sales, twelve dots */}
        <div className={`${G} items-end gap-y-6 pt-24 lg:pt-[16svh] ${study ? '' : 'hidden'}`}>
          <div className={`lg:col-span-9 ${NIGHT}`}>
            <Band />
          </div>
          <Txt className={`${T10} ${NIGHT}`}>
            <p>{t('Douze ventes en trente jours, un point chacune.', 'Twelve sales in thirty days, one dot each.')}</p>
          </Txt>
        </div>

        {/* the same component, four states */}
        <div className={`pt-24 lg:pt-[16svh] ${NIGHT}`}>
          <Head size={READ} say={t('Le même composant, quatre niveaux d’incertitude.', 'The same component, four levels of uncertainty.')} a={<p>{t('Seuils de conception, à calibrer sur de vraies ventes.', 'Design thresholds, to be calibrated on real sales.')}</p>} />
          <div className="pt-10 lg:pt-[6svh]">
            <States />
          </div>
        </div>
      </Part>

      {/* IN THE SHOP: the doubt at the scan, then the condition, which can be tried */}
      <Part night chapter={t('En boutique', 'In the shop')} top={gap}>
        <div className={NIGHT}>
        <Head
          say={t('Deux versions d’une même carte peuvent valoir du simple au triple.', 'Two versions of the same card can differ threefold in value.')}
          a={<p>{t('Le scan montre où regarder et laisse la décision.', 'The scan shows where to look and leaves the decision.')}</p>}
          b={<p>{t('Chaque défaut constaté fait descendre la fourchette. Le seuil de rentabilité ne bouge pas.', 'Each flaw observed brings the range down. The break-even line does not move.')}</p>}
        />
        </div>
        <div className={`${G} items-start gap-y-12 pt-14 lg:pt-[10svh]`}>
          {/* nothing slides on a phone: the short reading shows the scan, then the condition to try (the second screen says the same thing); the study stacks both screens */}
          <div className="gap-3 lg:col-span-6 lg:grid lg:grid-cols-6">
            <div className={`max-lg:w-[72%] lg:col-span-3 ${PHONE}`}>
              <Screen src={t('/foil/v3/scan.webp', '/foil/v3/scan-en.webp')} alt={t('Écran Scanner : deux versions de Reshiram ex se ressemblent, une loupe montre le numéro en bas à gauche, qui tranche', 'Scan screen: two versions of Reshiram ex look alike, a loupe shows the number at the bottom left, which settles it')} />
            </div>
            <div className={`${study ? 'max-lg:mt-3 max-lg:w-[72%]' : 'max-lg:hidden'} lg:col-span-3 ${PHONE}`}>
              <Screen src={t('/foil/v3/etat.webp', '/foil/v3/etat-en.webp')} alt={t('Écran État : coins et bords nets, une rayure fine en surface, état constaté B+, fourchette de 262 à 331 €', 'Condition screen: clean corners and edges, one fine surface scratch, grade observed B+, range €262 to €331')} />
            </div>
          </div>
          <div className={`lg:col-span-6 lg:col-start-7 lg:pr-6 ${NIGHT}`}>
            <Etat />
          </div>
        </div>
      </Part>

      {/* AT THE COUNTER: two cards, one allowance */}
      <Part night chapter={t('Au comptoir', 'At the counter')} top={gap}>
        <Trio
          night
          say={t('Deux cartes sur le comptoir, seize euros de trop.', 'Two cards on the counter, sixteen euros over.')}
          screen={<Screen src={t('/foil/v3/panier.webp', '/foil/v3/panier-en.webp')} alt={t('Écran Comptoir : deux cartes pour 82 600 ¥, soit 446 € pour une franchise de 430 € ; déclarer Gol D. Roger coûterait 31 €', 'Counter screen: two cards for ¥82,600, i.e. €446 against a €430 allowance; declaring Gol D. Roger would cost €31')} />}
        >
          <p>{t('Avant de payer, l’app chiffre les deux issues : garder les deux cartes et en déclarer une, ou en laisser une.', 'Before paying, the app prices both outcomes: keep both cards and declare one, or leave one.')}</p>
          {study && <Why>
            <p>
              {t('La franchise se compte carte par carte : la valeur d’une carte ne se partage pas, et celle qui dépasse est taxée en entier.', 'The allowance is counted card by card: a card’s value cannot be split, and the one that exceeds it is taxed in full.')}
              <Src n={1} />
            </p>
          </Why>}
        </Trio>
      </Part>

      </div>

      {/* COLLECT: the app opens on the collection, and the page turns white */}
      <Part chapter={t('Collectionner', 'Collect')} top={gap}>
        <Head
          say={t('L’app s’ouvre sur la collection.', 'The app opens on the collection.')}
          a={<p>{t('La première version ouvrait sur « 4 218 €, +12,4 % ». L’accueil montre maintenant la dernière arrivée et la vitrine. La valeur reste en bas, en fourchette.', 'The first version opened on “€4,218, +12.4%”. The home screen now shows the latest arrival and the showcase. Value stays at the bottom, as a range.')}</p>}
        />
        <div className={`${G} items-end gap-y-10 pt-14 lg:pt-[10svh]`}>
          <div className="flex items-end gap-3 lg:col-span-6 lg:grid lg:grid-cols-6">
            <figure className="w-[34%] lg:col-span-2 lg:w-auto">
              {/* the former home screen, held back */}
              <div className="opacity-60">
                <Screen src="/foil/p/accueil.webp" w={780} h={1688} alt={t('Ancien accueil : 4 218 €, plus 12,4 %', 'Former home screen: €4,218, plus 12.4%')} />
              </div>
              <figcaption className={`${FT} mt-3 text-black/60`}>{t('Avant', 'Before')}</figcaption>
            </figure>
            <figure className={`w-[54%] lg:col-span-3 lg:col-start-4 lg:w-auto ${PHONE}`}>
              <Screen src={t('/foil/v3/accueil.webp', '/foil/v3/accueil-en.webp')} alt={t('Nouvel accueil : 148 cartes, la dernière arrivée Reshiram ex achetée à Akihabara, la vitrine, et la valeur en fourchette en bas', 'New home screen: 148 cards, the latest arrival Reshiram ex bought in Akihabara, the showcase, and value as a range at the bottom')} />
              <figcaption className={`${FT} mt-3 text-black/60`}>{t('Maintenant', 'Now')}</figcaption>
            </figure>
          </div>
          <Struck className="lg:col-span-6 lg:col-start-7 lg:pb-[calc(1.6em+12px)]" old={t('+12,4 %', '+12.4%')} now="148" note={t('Le premier chiffre de l’app est le nombre de cartes.', 'The first figure in the app is the number of cards.')} />
        </div>
      </Part>

      {/* the constellation: the whole collection, from four angles */}
      <div className={study ? 'mt-24 lg:mt-[16svh]' : 'mt-20 lg:mt-[12svh]'}>
        <Constellation />
      </div>

      {/* ONE CARD: its story */}
      <Part chapter={t('Une carte', 'One card')} top={gap}>
        <Head
          say={t('Chaque carte garde son histoire.', 'Each card keeps its story.')}
          a={
            <>
              <p>
                {t('Environ un booster sur 992 contient cette Zekrom ex.', 'About one booster in 992 holds this Zekrom ex.')}
                <Src n={6} /> {t('La fiche retient d’où elle vient et comment elle est protégée, avant ce qu’elle vaut.', 'The card page keeps where it comes from and how it is protected, before what it is worth.')}
              </p>
              {study && <Why>
                <p>
                  {t('La valeur vient avec son incertitude : sur Cardmarket, sa moyenne va de 497 € sur trente jours à 1 504 € sur un seul.', 'Value comes with its uncertainty: on Cardmarket, its average runs from €497 over thirty days to €1,504 over a single one.')}
                  <Src n={5} />
                </p>
              </Why>}
            </>
          }
        />
        <div className={`${G} items-end gap-y-8 pt-14 lg:pt-[10svh]`}>
          <figure className="lg:col-span-5">
            <Image src="/foil/v3/planche.jpg" alt={t('Vue de dessus, sur un fond gris : Reshiram ex et Zekrom ex dans deux étuis en acrylique, une paire de gants de coton et une règle en laiton', 'Top view on grey: Reshiram ex and Zekrom ex in two acrylic cases, a pair of cotton gloves and a brass ruler')} width={1920} height={2400} sizes="(max-width: 1024px) 100vw, 42vw" quality={90} className={`block h-auto w-full ${PHOTO}`} />
          </figure>
          <div className={`max-lg:w-[72%] lg:col-span-3 lg:col-start-7 ${PHONE}`}>
            <Screen src={t('/foil/v3/fiche.webp', '/foil/v3/fiche-en.webp')} alt={t('Fiche de Zekrom ex dans son toploader : provenance, rareté, protection, valeur estimée de 497 à 642 € avec une incertitude élevée', 'Zekrom ex card page in its toploader: provenance, rarity, protection, estimated value €497 to €642 with high uncertainty')} />
          </div>
        </div>
      </Part>

      {/* VALUE and BEFORE LEAVING — in the short reading, one spread: each screen once, its sentence at its head, its text at its foot */}
      {!study && (
        <Part chapter={t('Valoriser', 'Value')} top={gap}>
          {/* on a phone each sentence stands above its screen; on the page it heads the column beside it */}
          <div className={`${G} gap-y-6`}>
            <p className={`${SAY} max-w-[22ch] lg:hidden`}>{t('Ce qu’il reste, une fois la douane et la détaxe comptées.', 'What is left, once customs and the tax refund are counted.')}</p>
            <div className={`max-lg:w-[72%] lg:col-span-3 ${PHONE}`}>
              <Screen src={t('/foil/v3/revente.webp', '/foil/v3/revente-en.webp')} alt={t('Écran Revente : pour une vente à 360 €, il reste 44 € ; hors franchise, il resterait −28 €', 'Sale screen: for a sale at €360, €44 is left; beyond the allowance, −€28 would be left')} />
            </div>
            <div className="flex flex-col justify-between gap-y-6 lg:col-span-3 lg:pr-6">
              <p className={`${SAY} max-w-[22ch] max-lg:hidden`}>{t('Ce qu’il reste, une fois la douane et la détaxe comptées.', 'What is left, once customs and the tax refund are counted.')}</p>
              <p className={`${FT} max-w-[440px] text-black/70 [text-wrap:pretty]`}>{t(<>Règles de douane et de détaxe vérifiées le 1<sup>er</sup> décembre 2026&nbsp;; elles ne remplacent pas l’avis de la douane.</>, <>Customs and tax-refund rules checked on 1 December 2026; they do not replace customs advice.</>)}</p>
            </div>
            <p className={`${SAY} max-w-[22ch] pt-14 lg:hidden`}>{t('Avant de partir, un plafond par carte.', 'Before leaving, a ceiling for each card.')}</p>
            <div className={`max-lg:w-[72%] lg:col-span-3 ${PHONE}`}>
              <Screen src={t('/foil/v3/chasse.webp', '/foil/v3/chasse-en.webp')} alt={t('Écran Liste de chasse : quatre cartes recherchées à Tokyo, chacune avec le prix en boutique à ne pas dépasser', 'Hunt list screen: four cards looked for in Tokyo, each with the shop price not to exceed')} />
            </div>
            <div className="flex flex-col justify-between gap-y-6 lg:col-span-3 lg:pr-6">
              <p className={`${SAY} max-w-[22ch] max-lg:hidden`}>{t('Avant de partir, un plafond par carte.', 'Before leaving, a ceiling for each card.')}</p>
              <p className={`${FT} max-w-[440px] text-black/70 [text-wrap:pretty]`}>{t('Au comptoir, il suffit de comparer l’étiquette au plafond.', 'At the counter, you only compare the label to the ceiling.')}</p>
            </div>
          </div>
        </Part>
      )}

      {study && (
        <>
      {/* VALUE: what is left */}
      <Part chapter={t('Valoriser', 'Value')}>
        <Head
          say={t('Ce qu’il reste, une fois la douane et la détaxe comptées.', 'What is left, once customs and the tax refund are counted.')}
          a={
            <Why>
              <p>
                {t('Une carte rapportée dans ses bagages entre dans la franchise de 430 € par voyageur en avion. Au-delà, on la déclare : un forfait de 2,5 % jusqu’à 700 €, puis le tarif douanier, et la TVA de 20 %. Au Japon, la taxe de 10 % est remboursée au départ dans les boutiques qui pratiquent la détaxe.', 'A card brought back in your luggage falls within the €430 allowance per air traveller. Beyond it, you declare it: a 2.5% flat duty up to €700, then the customs tariff, and 20% VAT. In Japan, the 10% tax is refunded on departure in shops that offer tax-free.')}
                <Src n={1} />
                <Src n={2} />
                <Src n={3} />
              </p>
              <p>{t(<>Règles vérifiées le 1<sup>er</sup> décembre 2026&nbsp;; elles ne remplacent pas l’avis de la douane.</>, <>Rules checked on 1 December 2026; they do not replace customs advice.</>)}</p>
            </Why>
          }
        />
        <div className={`${G} items-end gap-y-10 pt-14 lg:pt-[10svh]`}>
          <div className={`max-lg:w-[72%] lg:col-span-3 ${PHONE}`}>
            <Screen src={t('/foil/v3/revente.webp', '/foil/v3/revente-en.webp')} alt={t('Écran Revente : pour une vente à 360 €, il reste 44 € ; hors franchise, il resterait −28 €', 'Sale screen: for a sale at €360, €44 is left; beyond the allowance, −€28 would be left')} />
          </div>
          <div className="lg:col-span-6 lg:col-start-7 lg:pr-6">
            <Ledger />
          </div>
        </div>
      </Part>

      {/* BEFORE LEAVING: the hunt list, what to look for and up to what price */}
      <Part chapter={t('Avant de partir', 'Before leaving')}>
        <Trio
          say={t('Avant de partir, un plafond par carte.', 'Before leaving, a ceiling for each card.')}
          screen={<Screen src={t('/foil/v3/chasse.webp', '/foil/v3/chasse-en.webp')} alt={t('Écran Liste de chasse : quatre cartes recherchées à Tokyo, chacune avec le prix en boutique à ne pas dépasser', 'Hunt list screen: four cards looked for in Tokyo, each with the shop price not to exceed')} />}
        >
          <p>{t('La liste de chasse retourne le calcul : pour chaque carte recherchée, elle donne le prix en boutique au-dessous duquel la revente en Europe reste rentable. Au comptoir, il suffit de comparer l’étiquette au plafond.', 'The hunt list turns the calculation around: for each card you are after, it gives the shop price below which reselling in Europe still pays off. At the counter, you only compare the label to the ceiling.')}</p>
        </Trio>
      </Part>
        </>
      )}

      {/* THE STUDY — the decisions, the step back, the sources */}
      {study && (
        <>
      {/* three decisions: kept, rejected, what it costs */}
      <Part chapter={t('Décisions', 'Decisions')}>
        <Rows
          sep={t(' : ', ': ')}
          head={[t('Trois décisions', 'Three decisions'), t('Écarté', 'Rejected'), t('Ce que ça coûte', 'What it costs')]}
          mute="a"
          rows={decisions.map((d) => ({ k: d.k, a: d.no, b: d.cost }))}
        />
      </Part>

      {/* what exists already, and what is left to do */}
      <Part chapter={t('Recul', 'Looking back')}>
        {[
          [t('Ce qui existe déjà.', 'What already exists.'), t('Le calcul du Japon vers l’Europe existe déjà : tcg.lv, Cardtelligence, Pokeka Tracker, TCGinvest. L’apport de Foil est une posture : une carte en main, une incertitude visible, les coûts légaux comptés.', 'The Japan-to-Europe calculation already exists: tcg.lv, Cardtelligence, Pokeka Tracker, TCGinvest. What Foil brings is a stance: one card in hand, visible uncertainty, legal costs counted.')],
          [t('Ce qui reste à faire.', 'What is left to do.'), t('Une vraie version passerait par un agrégateur de prix, avec la source et la date à côté de chaque chiffre. Rien n’a été testé avec des collectionneurs : c’est l’étape suivante, au comptoir.', 'A real version would go through a price aggregator, with source and date next to every figure. Nothing has been tested with collectors: that is the next step, at the counter.')],
        ].map(([k, v], i) => (
          <div key={k} className={`${G} gap-y-3 ${i ? 'pt-10 lg:pt-[6svh]' : ''}`}>
            <p className={`${READ} lg:col-span-6`}>{k}</p>
            <p className={`${FT} max-w-[64ch] text-black/70 [text-wrap:pretty] lg:col-span-5 lg:col-start-7`}>{v}</p>
          </div>
        ))}
      </Part>

      <Colophon
        numbered
        sources={sources}
        notes={[
          [
            t('Fabrication', 'How it is made'),
            <dl key="f" className="grid grid-cols-[92px_minmax(0,1fr)] gap-x-3">
              {[
                [t('Carte', 'Card'), t('Shader WebGL ; relief et foil déduits du scan, couleur par diffraction', 'WebGL shader; relief and foil derived from the scan, colour by diffraction')],
                [t('Constellation', 'Constellation'), t('Canvas, 148 points sur ressorts', 'Canvas, 148 dots on springs')],
                [t('Images', 'Images'), t('Midjourney, vraies cartes incrustées', 'Midjourney, real cards composited')],
              ].map(([k, v]) => (
                <Fragment key={k}>
                  <dt className="text-black/60">{k}</dt>
                  <dd>{v}</dd>
                </Fragment>
              ))}
            </dl>,
          ],
          [
            t('Cartes', 'Cards'),
            <Fragment key="c">
              <p>
                Reshiram ex 174/086, illus. 5ban Graphics
                <br />
                Zekrom ex 172/086, illus. takuyoa
                <br />© Pokémon / Nintendo / Creatures / GAME FREAK
              </p>
              <p className="mt-2 text-black/60 [text-wrap:pretty]">{t('Projet personnel de conception, sans affiliation avec The Pokémon Company ni ses partenaires.', 'A personal design project, not affiliated with The Pokémon Company or its partners.')}</p>
            </Fragment>,
          ],
          [
            t('Données', 'Data'),
            <p key="d">{t('Chiffres et fourchettes de démonstration, calés sur des prix publics de 2026. La reconnaissance hors connexion est une intention de conception, non testée.', 'Demonstration figures and ranges, set against public 2026 prices. Offline recognition is a design intent, not tested.')}</p>,
          ],
        ]}
      />
        </>
      )}

      {/* the short reading closes on what comes next, and on what the figures and the cards are */}
      {!study && (
        <Part chapter={t('La suite', 'Next')} top={gap}>
          <div className={`${G} items-start gap-y-6`}>
            <p className={`${SAY} max-w-[21ch] lg:col-span-5`}>{t('Rien n’a été testé avec des collectionneurs. C’est l’étape suivante, au comptoir.', 'Nothing has been tested with collectors. That is the next step, at the counter.')}</p>
            <Txt className={T7}>
              <p>{t('Chiffres et fourchettes de démonstration, calés sur des prix publics de 2026. Images générées avec Midjourney, vraies cartes incrustées.', 'Demonstration figures and ranges, set against public 2026 prices. Images generated with Midjourney, real cards composited.')}</p>
              <p>
                Reshiram ex 174/086, illus. 5ban Graphics
                <br />
                Zekrom ex 172/086, illus. takuyoa
                <br />© Pokémon / Nintendo / Creatures / GAME FREAK
              </p>
              <p>{t('Projet personnel de conception, sans affiliation avec The Pokémon Company ni ses partenaires.', 'A personal design project, not affiliated with The Pokémon Company or its partners.')}</p>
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
      <NextProject path={pathname} whole />
    </main>
  );
}
