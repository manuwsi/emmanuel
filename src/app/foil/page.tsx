'use client';

import { ReactNode } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { useT } from '@/components/i18n';
import Header from '@/components/Header';
import NextProject from '@/components/dot/NextProject';
import More from '@/components/dot/More';
import { Strip } from './Kit';
import Specimen from './carte/Specimen';
import Band from './Band';
import Ledger from './Ledger';

const EASE = [0.22, 1, 0.36, 1] as const;

/** Une scène : un nom discret, une phrase, le raisonnement replié dessous (même grammaire que Colosse). */
function Scene({ name, title, children, className = '' }: { name: string; title: string; children?: ReactNode; className?: string }) {
  return (
    <motion.header initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE }} viewport={{ once: true, margin: '-80px' }} className={`grid grid-cols-1 gap-x-3 md:grid-cols-12 ${className}`}>
      <p className="text-[13px] text-black/50 md:col-span-12">{name}</p>
      <h2 className="mt-3 text-[32px] font-medium leading-[1.04] tracking-[-0.04em] md:col-span-9 md:text-[clamp(40px,3.7vw,72px)] md:leading-[1.02]">{title}</h2>
      {children && (
        <div className="mt-5 max-w-[60ch] text-[15px] leading-[1.6] text-black/65 md:col-span-6 md:text-[14px]">
          <More>{children}</More>
        </div>
      )}
    </motion.header>
  );
}

/** Un écran de l'app, net, sans téléphone autour : l'interface ne se confond pas avec son support. */
function Screen({ src, alt, w = 1170, h = 2532, className = '', delay = 0 }: { src: string; alt: string; w?: number; h?: number; className?: string; delay?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-10%' }} transition={{ duration: 1, delay, ease: EASE }} className={className}>
      <Image unoptimized src={src} alt={alt} width={w} height={h} className="block h-auto w-full rounded-[11.5%/5.3%] shadow-[0_50px_90px_-50px_rgba(0,0,0,0.6)] ring-1 ring-black/10" />
    </motion.div>
  );
}

/** Une image éditoriale : apparition lente, sans zoom. */
function Photo({ src, alt }: { src: string; alt: string }) {
  return (
    <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, margin: '-10%' }} transition={{ duration: 1.4, ease: EASE }}>
      <Image src={src} alt={alt} width={1920} height={2400} sizes="(max-width: 768px) 100vw, 50vw" quality={90} className="block h-auto w-full" />
    </motion.div>
  );
}

function Src({ n }: { n: number }) {
  return (
    <a href={`#src-${n}`} className="ml-0.5 align-super text-[10px] text-black/55">
      {n}
    </a>
  );
}

export default function Page() {
  const t = useT();
  const pathname = usePathname();

  const flow: [string, string][] = [
    ['accueil', t('Accueil', 'Home')], ['constellation', t('Constellation', 'Constellation')], ['scan', t('Scan', 'Scan')], ['ajout', t('Prix d’achat', 'Purchase price')],
    ['fiche', t('Fiche carte', 'Card page')], ['marches', t('Marchés', 'Markets')], ['collection', t('Collection', 'Collection')], ['evolution', t('Évolution', 'Evolution')],
    ['repartition', t('Répartition', 'Breakdown')], ['alertes', t('Alertes', 'Alerts')], ['serie', t('Série', 'Set')], ['radar', t('Radar', 'Radar')],
    ['vitrine', t('Vitrine', 'Showcase')], ['voyage', t('Voyage', 'Trip')], ['vendre', t('Revente', 'Sale')],
  ];
  const screens = flow.map(([f, name]) => ({ src: `/foil/p/${f}.webp`, name, group: t('Première version', 'First version') }));

  const decisions = [
    {
      k: t('Une fourchette, pas un verdict', 'A range, not a verdict'),
      no: t('Écarté : un badge « bonne affaire ».', 'Rejected: a “good deal” badge.'),
      why: t('Le prix d’une carte dépend de son état et de ventes rares. Un verdict cache cette incertitude au moment où elle compte.', 'A card’s price depends on its condition and on rare sales. A verdict hides that uncertainty right when it matters.'),
      cost: t('Le coût : une lecture plus lente au comptoir. Le seuil de rentabilité donne donc un seul repère, lisible d’un coup d’œil.', 'The cost: a slower read at the counter. So the break-even line gives one landmark, readable at a glance.'),
    },
    {
      k: t('Les coûts légaux, même quand personne ne les déclare', 'Legal costs, even when nobody declares them'),
      no: t('Écarté : une marge « avant frais », comme la plupart des outils d’arbitrage.', 'Rejected: a margin “before costs”, like most arbitrage tools.'),
      why: t('Franchise, détaxe et TVA changent le signe de la marge sur la même carte.', 'Allowance, tax refund and VAT flip the sign of the margin on the same card.'),
      cost: t('Le coût : des marges plus faibles, parfois négatives. Une app moins flatteuse, mais à qui l’on peut se fier.', 'The cost: thinner margins, sometimes negative. A less flattering app, but one you can trust.'),
    },
    {
      k: t('La collection avant le gain', 'The collection before the gain'),
      no: t('Écarté : l’accueil sur la valeur totale et son pourcentage.', 'Rejected: a home screen on total value and its percentage.'),
      why: t('Foil sert d’abord à collectionner. L’argent est une dimension, pas le but.', 'Foil is for collecting first. Money is one dimension, not the goal.'),
      cost: t('Le coût : le gain n’est plus visible d’un coup d’œil. Il reste à un geste, dans Ventes.', 'The cost: the gain is no longer visible at a glance. It stays one tap away, in Sales.'),
    },
  ];

  const sources = [
    { n: 1, label: t('Douane · Franchises en valeur pour les voyageurs', 'French customs · Traveller allowances (FR)'), href: 'https://www.douane.gouv.fr/fiche/franchises-douanieres-et-fiscales-en-valeur-et-en-quantites' },
    { n: 2, label: t('Douane · Calcul des droits et taxes sur les achats à l’étranger', 'French customs · Duties and taxes on purchases abroad (FR)'), href: 'https://www.douane.gouv.fr/fiche/calcul-des-droits-et-taxes-sur-les-achats-letranger' },
    { n: 3, label: t('Japan Tourism Agency · La détaxe par remboursement', 'Japan Tourism Agency · The refund method'), href: 'https://www.mlit.go.jp/kankocho/tax-free/page01_000001_00028.html' },
    { n: 4, label: t('Card Rush · Reshiram ex BWR, état A−', 'Card Rush · Reshiram ex BWR, grade A− (JP)'), href: 'https://www.cardrush-pokemon.jp/phone/product/68115' },
    { n: 5, label: t('Pokedexia · Zekrom ex 172/086, prix Cardmarket', 'Pokedexia · Zekrom ex 172/086, Cardmarket prices'), href: 'https://pokedexia.com/en/pokemon-cards/sets/scarlet-violet-black-bolt/zekrom-ex-blk-172' },
    { n: 6, label: t('Card Codex · Zekrom ex 172/086, taux de tirage', 'Card Codex · Zekrom ex 172/086, pull rate'), href: 'https://cardcodex.com/pokemon/scarlet-violet/black-bolt/zekrom-ex-172-86-black-white-rare/' },
  ];

  const title = (
    <div className="max-w-[1480px]">
      <p className="text-[13px] text-white/50">{t('Concept · 2026 · Application de collection', 'Concept · 2026 · Collecting app')}</p>
      <h1 className="mt-3 text-[64px] font-medium leading-[0.84] tracking-[-0.055em] md:text-[clamp(96px,9vw,168px)]">Foil</h1>
      <p className="mt-4 max-w-[16ch] text-[20px] font-medium leading-[1.08] tracking-[-0.03em] text-white/85 md:text-[clamp(22px,1.9vw,34px)]">{t('La valeur est une question d’angle.', 'Value is a matter of angle.')}</p>
    </div>
  );

  return (
    <main className="relative flex min-h-screen w-full flex-col overflow-x-clip bg-white font-sans text-[#0a0a0a]">
      <Header crumb="Foil" />

      {/* l'ouverture : une vraie carte sous une seule lampe */}
      <Specimen title={title} />

      {/* la lecture en trente secondes */}
      <section className="mx-auto mt-16 grid w-full max-w-[1480px] grid-cols-1 gap-x-3 gap-y-8 px-2 md:mt-[14vh] md:grid-cols-12 md:px-3">
        {[
          { k: t('Le problème', 'The problem'), v: t('À l’étranger, on achète une carte sans savoir ce qu’elle vaudra chez soi, une fois le change, les frais et la douane comptés.', 'Abroad, you buy a card without knowing what it will be worth at home, once exchange, fees and customs are counted.') },
          { k: t('Ce que j’ai conçu', 'What I designed'), v: t('Une app de collection qui montre au comptoir une fourchette de valeur et sa marge nette, puis garde l’histoire de chaque carte.', 'A collecting app that shows a value range and its net margin at the counter, then keeps the story of each card.') },
          { k: t('Le parti pris', 'The stance'), v: t('Pas de verdict : Foil montre ce que la carte peut valoir et à quel point c’est sûr. La collection passe avant le gain.', 'No verdict: Foil shows what the card may be worth and how sure that is. The collection comes before the gain.') },
        ].map((x) => (
          <div key={x.k} className="border-t border-black/15 pt-3 md:col-span-4">
            <div className="text-[13px] text-black/50">{x.k}</div>
            <p className="mt-2 text-[19px] font-medium leading-[1.25] tracking-[-0.02em] md:text-[clamp(18px,1.35vw,24px)]">{x.v}</p>
          </div>
        ))}
        <dl className="grid grid-cols-2 gap-x-3 gap-y-3 text-[13px] md:col-span-12 md:grid-cols-6">
          {[
            [t('Année', 'Year'), '2026'],
            [t('Contexte', 'Context'), t('Projet personnel, concept', 'Personal project, concept')],
            [t('Rôle', 'Role'), t('Concept, UX/UI, direction artistique, WebGL', 'Concept, UX/UI, art direction, WebGL')],
            [t('Outils', 'Tools'), 'Figma, WebGL, Claude'],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-black/50">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mx-auto w-full max-w-[1480px] px-2 md:px-3">
        {/* acquérir : au comptoir */}
        <Scene className="pt-24 md:pt-[22vh]" name={t('Acquérir', 'Acquire')} title={t('Au comptoir, Foil ne dit pas « achète ». Il montre ce que la carte peut valoir, et à quel point c’est sûr.', 'At the counter, Foil doesn’t say “buy”. It shows what the card may be worth, and how sure that is.')}>
          <p>{t('La fourchette est la moitié centrale des ventes récentes en Europe, pour l’état déclaré. La ligne pointillée est le prix de revente au-delà duquel l’achat devient rentable, frais, envoi et détaxe compris. Peu de ventes, ou un état non vérifié, élargissent l’incertitude.', 'The range is the middle half of recent sales in Europe, for the declared condition. The dotted line is the resale price above which the purchase pays off, fees, shipping and tax refund included. Few sales, or an unchecked condition, widen the uncertainty.')}</p>
          <p>{t('Chiffres de démonstration, calés sur des prix publics de 2026 : 57 800 ¥ pour cette carte en état A− dans une grande boutique d’Akihabara.', 'Demonstration figures, set against public 2026 prices: ¥57,800 for this card in A− condition in a large Akihabara shop.')}<Src n={4} /></p>
        </Scene>
        <div className="mt-12 grid grid-cols-12 items-end gap-x-3 md:mt-[8vh]">
          <figure className="col-span-12 md:col-span-6">
            <Photo src="/foil/v3/inspection.jpg" alt={t('Une main gantée incline Reshiram ex sous une lampe pour vérifier sa surface, une loupe floue au premier plan', 'A gloved hand tilts Reshiram ex under a lamp to check its surface, a blurred loupe in the foreground')} />
            <figcaption className="mt-2 text-[13px] text-black/50">{t('Vérifier l’état, sous la lampe · image de concept, la vraie carte incrustée', 'Checking the condition, under the lamp · concept image, the real card composited')}</figcaption>
          </figure>
          <Screen className="col-span-8 col-start-5 mt-8 md:col-span-3 md:col-start-9 md:mt-0 md:mb-[6vh]" src="/foil/v3/opportunite.webp" alt={t('Écran Opportunité : Reshiram ex à 57 800 ¥, fourchette de 300 à 380 €, marge nette de −13 à +63 €, incertitude moyenne', 'Opportunity screen: Reshiram ex at ¥57,800, range €300 to €380, net margin −€13 to +€63, medium uncertainty')} delay={0.15} />
        </div>
        <div className="mt-16 grid grid-cols-12 items-end gap-x-3 md:mt-[14vh]">
          <div className="col-span-12 md:col-span-8">
            <Band />
          </div>
          <div className="col-span-12 mt-8 grid grid-cols-1 gap-5 text-[14px] leading-[1.5] md:col-span-3 md:col-start-10 md:mt-0 md:text-[13px]">
            {[
              [t('La fourchette', 'The range'), t('la moitié centrale des 12 ventes', 'the middle half of the 12 sales')],
              [t('Le seuil', 'The threshold'), t('314 €, là où l’achat devient rentable', '€314, where the purchase pays off')],
              [t('L’incertitude', 'The uncertainty'), t('moyenne : peu de ventes, état non vérifié', 'medium: few sales, unchecked condition')],
            ].map(([k, v]) => (
              <p key={k} className="border-t border-black/15 pt-2"><span className="font-medium">{k}</span> <span className="text-black/60">{v}</span></p>
            ))}
          </div>
        </div>

        {/* valoriser : ce qu'il reste vraiment */}
        <Scene className="pt-24 md:pt-[24vh]" name={t('Valoriser', 'Value')} title={t('Ce qu’il reste vraiment, une fois la douane et la détaxe comptées.', 'What is really left, once customs and the tax refund are counted.')}>
          <p>{t('Une carte rapportée dans ses bagages entre dans la franchise de 430 € par voyageur en avion. Au-delà, on la déclare : un forfait de 2,5 % jusqu’à 700 €, puis le tarif douanier, et la TVA de 20 %. Au Japon, la taxe de 10 % est remboursée au départ dans les boutiques qui pratiquent la détaxe.', 'A card brought back in your luggage falls within the €430 allowance per air traveller. Beyond it, you declare it: a 2.5% flat duty up to €700, then the customs tariff, and 20% VAT. In Japan, the 10% tax is refunded on departure in shops that offer tax-free.')}<Src n={1} /><Src n={2} /><Src n={3} /></p>
          <p>{t('Foil compte ces lignes, même quand personne ne les déclare. Règles vérifiées le 1er décembre 2026 ; elles ne remplacent pas l’avis de la douane.', 'Foil counts these lines, even when nobody declares them. Rules checked on 1 December 2026; they do not replace customs advice.')}</p>
        </Scene>
        <div className="mt-12 grid grid-cols-12 gap-x-3 md:mt-[8vh]">
          <Screen className="col-span-7 md:col-span-3 md:col-start-1 md:mt-[10vh]" src="/foil/v3/revente.webp" alt={t('Écran Revente : vendue 360 €, il reste 44 € ; hors franchise, il resterait −28 €', 'Sale screen: sold for €360, €44 is left; beyond the allowance, −€28 would be left')} />
          <div className="col-span-12 mt-10 md:col-span-7 md:col-start-6 md:mt-0">
            <Ledger />
          </div>
        </div>

        {/* une pause : la collection conservée */}
        <figure className="mx-auto mt-24 w-full md:mt-[24vh] md:w-[50%]">
          <Photo src="/foil/v3/planche.jpg" alt={t('Vue de dessus, sur un fond gris : Reshiram ex et Zekrom ex dans deux étuis en acrylique, une paire de gants de coton et une règle en laiton', 'Top view on grey: Reshiram ex and Zekrom ex in two acrylic cases, a pair of cotton gloves and a brass ruler')} />
          <figcaption className="mt-2 text-[13px] text-black/50">{t('Noir, blanc · image de concept, les vraies cartes incrustées', 'Black, white · concept image, the real cards composited')}</figcaption>
        </figure>

        {/* collectionner : l'histoire de chaque carte */}
        <Scene className="pt-24 md:pt-[24vh]" name={t('Collectionner', 'Collect')} title={t('Chaque carte garde son histoire, pas seulement son prix.', 'Each card keeps its story, not just its price.')}>
          <p>{t('D’où elle vient, quand, ce qu’elle a coûté dans sa devise, comment elle est protégée. La valeur passe en second, avec son incertitude : sur Cardmarket, Zekrom ex s’est vendue de 230 € à 1 504 € selon les jours.', 'Where it comes from, when, what it cost in its currency, how it is protected. Value comes second, with its uncertainty: on Cardmarket, Zekrom ex sold from €230 to €1,504 depending on the day.')}<Src n={5} /></p>
        </Scene>
        <div className="mt-12 grid grid-cols-12 items-center gap-x-3 md:mt-[8vh]">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, margin: '-10%' }} transition={{ duration: 1.2, ease: EASE }} className="col-span-12 md:col-span-6">
            <p className="text-[96px] font-medium leading-[0.82] tracking-[-0.06em] tabular-nums md:text-[clamp(120px,13vw,250px)]">
              1<span className="text-black/25">/</span>992
            </p>
            <p className="mt-8 max-w-[34ch] text-[15px] leading-[1.5] text-black/60 md:mt-12 md:text-[14px]">
              {t('Environ un booster sur 992 contient cette carte. Elle est sortie du mien le jour de sa sortie : Foil le retient, à côté du prix.', 'About one booster in 992 holds this card. It came out of mine on release day: Foil keeps that, next to the price.')}<Src n={6} />
            </p>
          </motion.div>
          <Screen className="col-span-8 col-start-3 mt-12 md:col-span-3 md:col-start-9 md:mt-0" src="/foil/v3/fiche.webp" alt={t('Fiche de Zekrom ex dans son toploader : provenance, rareté, protection, valeur estimée de 497 à 642 € avec une incertitude élevée', 'Zekrom ex card page in its toploader: provenance, rarity, protection, estimated value €497 to €642 with high uncertainty')} />
        </div>

        {/* l'accueil : la collection, plus le pourcentage */}
        <Scene className="pt-24 md:pt-[24vh]" name={t('L’accueil', 'Home')} title={t('L’app s’ouvre sur la collection, plus sur un pourcentage.', 'The app opens on the collection, no longer on a percentage.')}>
          <p>{t('La première version ouvrait sur « 4 218 €, +12,4 % ». Une app qui ne montre que de l’argent pousse à spéculer, et on finit par ne plus l’ouvrir. L’accueil montre maintenant la dernière arrivée et la vitrine ; la valeur reste en bas, en fourchette.', 'The first version opened on “€4,218, +12.4%”. An app that only shows money pushes you to speculate, and you end up not opening it. The home screen now shows the latest arrival and the showcase; value stays at the bottom, as a range.')}</p>
        </Scene>
        <div className="mt-12 grid grid-cols-12 items-end gap-x-3 md:mt-[8vh]">
          <figure className="col-span-5 md:col-span-2 md:col-start-3">
            <Screen src="/foil/p/accueil.webp" w={780} h={1688} alt={t('Ancien accueil : 4 218 €, plus 12,4 %', 'Former home screen: €4,218, plus 12.4%')} className="opacity-60 grayscale" />
            <figcaption className="mt-3 text-[13px] text-black/50">{t('Avant', 'Before')}</figcaption>
          </figure>
          <figure className="col-span-7 md:col-span-3 md:col-start-6">
            <Screen src="/foil/v3/accueil.webp" alt={t('Nouvel accueil : 148 cartes, la dernière arrivée Reshiram ex achetée à Akihabara, la vitrine, et la valeur en fourchette en bas', 'New home screen: 148 cards, the latest arrival Reshiram ex bought in Akihabara, the showcase, and value as a range at the bottom')} delay={0.12} />
            <figcaption className="mt-3 text-[13px] text-black/50">{t('Maintenant', 'Now')}</figcaption>
          </figure>
        </div>

        {/* trois décisions */}
        <section className="pt-24 md:pt-[22vh]">
          <p className="text-[13px] text-black/50">{t('Trois décisions, et ce qu’elles coûtent', 'Three decisions, and what they cost')}</p>
          {decisions.map((d, i) => (
            <div key={d.k} className="mt-4 grid grid-cols-1 gap-x-3 border-t border-black/15 pt-4 md:grid-cols-12">
              <p className="text-[22px] font-medium leading-[1.15] tracking-[-0.025em] md:col-span-5 md:text-[clamp(20px,1.6vw,28px)]"><span className="tabular-nums text-black/35">{String.fromCharCode(65 + i)} </span>{d.k}</p>
              <div className="mt-3 grid grid-cols-1 gap-3 text-[14px] leading-[1.55] md:col-span-7 md:mt-1 md:grid-cols-3 md:text-[13px]">
                <p className="text-black/55">{d.no}</p>
                <p className="text-black/80">{d.why}</p>
                <p className="text-black/80">{d.cost}</p>
              </div>
            </div>
          ))}
        </section>

        {/* ce qui existe déjà, et ce que Foil change */}
        <section className="grid grid-cols-1 gap-x-3 pt-20 md:grid-cols-12 md:pt-[16vh]">
          <p className="text-[13px] text-black/50 md:col-span-3">{t('Ce qui existe déjà', 'What already exists')}</p>
          <div className="mt-3 max-w-[62ch] text-[15px] leading-[1.6] text-black/70 md:col-span-6 md:mt-0 md:text-[14px]">
            <p>{t('Le calcul Japon → Europe existe déjà : tcg.lv, Cardtelligence, Pokeka Tracker ou TCGinvest comparent les prix entre marchés. Foil ne revendique pas l’idée. Il change la posture : une seule carte en main au lieu d’un tableau, une incertitude visible, les coûts légaux, et la collection avant la valeur.', 'The Japan → Europe calculation already exists: tcg.lv, Cardtelligence, Pokeka Tracker or TCGinvest compare prices across markets. Foil does not claim the idea. It changes the stance: one card in hand instead of a table, visible uncertainty, legal costs, and the collection before the value.')}</p>
          </div>
        </section>

        {/* tous les écrans de la première version */}
        <section className="pt-20 md:pt-[14vh]">
          <details className="group">
            <summary className="cursor-pointer list-none text-[13px] text-black/55">
              <span className="group-open:hidden">+ {t('Les quinze écrans de la première version', 'The fifteen screens of the first version')}</span>
              <span className="hidden group-open:inline">− {t('Réduire', 'Less')}</span>
            </summary>
            <div className="mt-6">
              <Strip items={screens} label={t('Première version', 'First version')} />
            </div>
          </details>
        </section>

        {/* avec du recul */}
        <section className="grid grid-cols-1 gap-x-3 pb-10 pt-20 md:grid-cols-12 md:pt-[16vh]">
          <p className="text-[13px] text-black/50 md:col-span-3">{t('Avec du recul', 'Looking back')}</p>
          <div className="mt-3 max-w-[62ch] space-y-3 text-[15px] leading-[1.6] text-black/70 md:col-span-6 md:mt-0 md:text-[14px]">
            <p>{t('Les prix sont des chiffres de démonstration calés sur des sources publiques de 2026. Une vraie version passerait par un agrégateur de prix, avec la source et la date à côté de chaque chiffre.', 'Prices are demonstration figures set against public 2026 sources. A real version would go through a price aggregator, with the source and date next to every figure.')}</p>
            <p>{t('La suite : montrer l’écran Opportunité à des collectionneurs, au comptoir, et regarder s’ils lisent la fourchette plus vite qu’un prix unique.', 'Next: show the Opportunity screen to collectors, at the counter, and see whether they read the range faster than a single price.')}</p>
            <p className="text-black/50">{t('Reshiram ex 174/086, illus. 5ban Graphics ; Zekrom ex 172/086, illus. takuyoa. © Pokémon / Nintendo / Creatures / GAME FREAK. Foil est un projet personnel de conception, sans affiliation avec The Pokémon Company ni ses partenaires.', 'Reshiram ex 174/086, illus. 5ban Graphics; Zekrom ex 172/086, illus. takuyoa. © Pokémon / Nintendo / Creatures / GAME FREAK. Foil is a personal design project, not affiliated with The Pokémon Company or its partners.')}</p>
          </div>
          <ol className="mt-10 space-y-1 text-[13px] text-black/55 md:col-span-6 md:col-start-4">
            {sources.map((s) => (
              <li key={s.n} id={`src-${s.n}`}>
                <span className="tabular-nums">{s.n}.</span>{' '}
                <a href={s.href} target="_blank" rel="noreferrer" className="underline decoration-black/20 underline-offset-2 hover:decoration-black/60">{s.label}</a>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <NextProject path={pathname} />
    </main>
  );
}
