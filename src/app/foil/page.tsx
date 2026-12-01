'use client';

import { ReactNode } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion, type TargetAndTransition, type Variants } from 'framer-motion';
import { usePathname } from 'next/navigation';
import Header from '@/components/Header';
import NextProject from '@/components/dot/NextProject';
import More from '@/components/dot/More';
import { useTT } from './typo';
import Specimen from './carte/Specimen';
import Band from './Band';
import States from './States';
import Etat from './Etat';
import Constellation from './Constellation';
import Ledger from './Ledger';

const EASE = [0.22, 1, 0.36, 1] as const;

/** Une scène : un nom discret, une phrase, le raisonnement replié dessous (même grammaire que Colosse). */
function Scene({ name, title, children, className = '' }: { name: string; title: string; children?: ReactNode; className?: string }) {
  return (
    <motion.header initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE }} viewport={{ once: true, margin: '-80px' }} className={`grid grid-cols-1 gap-x-3 md:grid-cols-12 ${className}`}>
      <p className="text-[13px] text-black/50 md:col-span-12">{name}</p>
      <h2 className="mt-3 text-[32px] font-medium leading-[1.04] tracking-[-0.04em] [text-wrap:balance] md:col-span-9 md:text-[clamp(40px,3.7vw,72px)] md:leading-[1.02]">{title}</h2>
      {children && (
        <div className="mt-5 max-w-[60ch] text-[15px] leading-[1.6] text-black/70 [text-wrap:pretty] md:col-span-6 md:text-[14px]">
          <More>{children}</More>
        </div>
      )}
    </motion.header>
  );
}

/** Un temps plus court à l'intérieur d'une scène : une phrase moyenne, le détail replié. */
function Beat({ title, children, className = '' }: { title: string; children?: ReactNode; className?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE }} viewport={{ once: true, margin: '-80px' }} className={className}>
      <h3 className="max-w-[22ch] text-[24px] font-medium leading-[1.08] tracking-[-0.035em] [text-wrap:balance] md:text-[clamp(26px,2.4vw,44px)]">{title}</h3>
      {children && (
        <div className="mt-4 max-w-[52ch] text-[15px] leading-[1.6] text-black/70 [text-wrap:pretty] md:text-[14px]">
          <More>{children}</More>
        </div>
      )}
    </motion.div>
  );
}

/** Un écran de l'app, net, sans téléphone autour : l'interface ne se confond pas avec son support. */
function Screen({ src, alt, w = 1170, h = 2532, className = '', delay = 0 }: { src: string; alt: string; w?: number; h?: number; className?: string; delay?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-10% 0px' }} transition={{ duration: 1, delay, ease: EASE }} className={className}>
      <Image unoptimized src={src} alt={alt} width={w} height={h} className="block h-auto w-full rounded-[11.5%/5.3%] shadow-[0_50px_90px_-50px_rgba(0,0,0,0.6)] ring-1 ring-black/10" />
    </motion.div>
  );
}

/** Une image éditoriale : apparition lente, sans zoom. */
function Photo({ src, alt, sizes = '(max-width: 768px) 100vw, 50vw' }: { src: string; alt: string; sizes?: string }) {
  return (
    <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, margin: '-10% 0px' }} transition={{ duration: 1.4, ease: EASE }}>
      <Image src={src} alt={alt} width={1920} height={2400} sizes={sizes} quality={90} className="block h-auto w-full" />
    </motion.div>
  );
}

/** Le pourcentage de la première version, barré ; puis le nombre de cartes. Le trait se tire, le chiffre arrive ensuite. */
function Struck({ old, now, note, className = '' }: { old: string; now: string; note: string; className?: string }) {
  const still = useReducedMotion();
  // même état de départ pour tout le monde ; sans mouvement, la séquence arrive d'un coup
  const step = (from: TargetAndTransition, delay: number, duration = 0.9): Variants => ({ off: from, on: { opacity: 1, y: 0, scaleX: 1, transition: still ? { duration: 0 } : { duration, delay, ease: [...EASE] } } });
  return (
    <motion.div initial="off" whileInView="on" viewport={{ once: true, margin: '-22% 0px' }} className={className}>
      <p className="text-[64px] font-medium leading-[0.95] tracking-[-0.055em] tabular-nums md:text-[clamp(84px,9vw,170px)] md:leading-[0.88]">
        <motion.del variants={step({ opacity: 0 }, 0)} className="relative inline-block text-black/20 no-underline">
          {old}
          <motion.span aria-hidden variants={step({ scaleX: 0 }, 0.6, 0.8)} className="absolute -left-[1.5%] -right-[1.5%] top-[53%] block h-[0.05em] origin-left bg-black/40" />
        </motion.del>
        <motion.span variants={step({ opacity: 0, y: 16 }, 1.15, 1)} className="block">
          {now}
        </motion.span>
      </p>
      <motion.p variants={step({ opacity: 0 }, 1.6)} className="mt-4 text-[15px] leading-[1.5] text-black/60 md:text-[14px]">
        {note}
      </motion.p>
    </motion.div>
  );
}

function Src({ n }: { n: number }) {
  return (
    <a href={`#src-${n}`} className="ml-0.5 align-super text-[10px] text-black/60">
      {n}
    </a>
  );
}

export default function Page() {
  const t = useTT();
  const pathname = usePathname();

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
      <p className="mt-4 max-w-[16ch] text-[20px] font-medium leading-[1.08] tracking-[-0.03em] text-white/[0.85] md:text-[clamp(22px,1.9vw,34px)]">{t('La valeur est une question d’angle.', 'Value is a matter of angle.')}</p>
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
          { k: t('La proposition', 'The proposal'), v: t('Une app de collection qui montre au comptoir une fourchette de valeur et sa marge nette, puis garde l’histoire de chaque carte.', 'A collecting app that shows a value range and its net margin at the counter, then keeps the story of each card.') },
          { k: t('Le parti pris', 'The stance'), v: t('Une fourchette et son incertitude plutôt qu’un verdict. La collection avant le gain.', 'A range and its uncertainty rather than a verdict. The collection before the gain.') },
        ].map((x) => (
          <div key={x.k} className="border-t border-black/[0.14] pt-3 md:col-span-4">
            <div className="text-[13px] text-black/50">{x.k}</div>
            <p className="mt-2 text-[19px] font-medium leading-[1.25] tracking-[-0.02em] [text-wrap:pretty] md:max-w-[34ch] md:text-[clamp(18px,1.35vw,24px)]">{x.v}</p>
          </div>
        ))}
        <dl className="grid grid-cols-2 gap-x-3 gap-y-3 text-[13px] md:col-span-12 md:grid-cols-6">
          {[
            [t('Année', 'Year'), '2026'],
            [t('Contexte', 'Context'), t('Projet personnel, concept', 'Personal project, concept')],
            [t('Rôle', 'Role'), t('Concept, UX/UI, direction artistique, WebGL', 'Concept, UX/UI, art direction, WebGL')],
            [t('Outils', 'Tools'), 'Figma, Midjourney, Claude'],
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
        <Scene className="pt-24 md:pt-[22vh]" name={t('Acquérir', 'Acquire')} title={t('Au comptoir, ce que la carte peut valoir, et à quel point c’est sûr.', 'At the counter, what the card may be worth, and how sure that is.')}>
          <p>{t('La fourchette est la moitié centrale des ventes récentes en Europe, pour l’état déclaré. Le trait pointillé marque le prix de revente au-delà duquel l’achat devient rentable, frais, envoi et détaxe compris. Peu de ventes, ou un état non vérifié, élargissent l’incertitude.', 'The range is the middle half of recent sales in Europe, for the declared condition. The dotted line marks the resale price above which the purchase pays off, fees, shipping and tax refund included. Few sales, or an unchecked condition, widen the uncertainty.')}</p>
          <p>{t('Chiffres de démonstration, calés sur des prix publics de 2026 : 57 800 ¥ pour cette carte en état A− dans une grande boutique d’Akihabara.', 'Demonstration figures, set against public 2026 prices: ¥57,800 for this card in A− condition in a large Akihabara shop.')}<Src n={4} /></p>
        </Scene>
        <div className="mt-12 grid grid-cols-12 items-end gap-x-3 md:mt-[8vh]">
          <figure className="col-span-12 md:col-span-6">
            <Photo src="/foil/v3/inspection.jpg" alt={t('Une main gantée incline Reshiram ex sous une lampe pour vérifier sa surface, une loupe floue au premier plan', 'A gloved hand tilts Reshiram ex under a lamp to check its surface, a blurred loupe in the foreground')} />
            <figcaption className="mt-2 text-[13px] text-black/50">{t('Vérifier l’état, sous la lampe · image de concept, la vraie carte incrustée', 'Checking the condition, under the lamp · concept image, the real card composited')}</figcaption>
          </figure>
          <Screen className="col-span-8 col-start-5 mt-8 md:col-span-3 md:col-start-9 md:mt-0 md:mb-[6vh]" src={t('/foil/v3/opportunite.webp', '/foil/v3/opportunite-en.webp')} alt={t('Écran Opportunité : Reshiram ex à 57 800 ¥, douze ventes, fourchette de 300 à 380 €, marge nette de −13 à +63 €, incertitude moyenne', 'Opportunity screen: Reshiram ex at ¥57,800, twelve sales, range €300 to €380, net margin −€13 to +€63, medium uncertainty')} delay={0.15} />
        </div>

        {/* la fourchette, seule : douze ventes, douze points */}
        <div className="mt-24 md:mt-[20vh]">
          <Band />
          <p className="mt-6 text-[13px] text-black/50 md:mt-8">{t('Douze ventes en trente jours, un point chacune.', 'Twelve sales in thirty days, one dot each.')}</p>
        </div>

        {/* le même composant, quatre états */}
        <div className="mt-20 md:mt-[16vh]">
          <p className="text-[13px] text-black/50">{t('Incertitude · le même composant, quatre états', 'Uncertainty · the same component, four states')}</p>
          <div className="mt-8"><States /></div>
          <p className="mt-6 text-[13px] text-black/50">{t('Seuils de conception, à calibrer sur de vraies ventes.', 'Design thresholds, to be calibrated on real sales.')}</p>
        </div>

        {/* en boutique : le doute au scan, puis l'état, qu'on peut essayer */}
        <div className="mt-24 md:mt-[22vh]">
          <p className="text-[13px] text-black/50">{t('En boutique · reconnaître, vérifier, décider', 'In the shop · recognise, check, decide')}</p>
          <div className="mt-8 grid grid-cols-12 items-start gap-x-3 md:mt-12">
            <figure className="col-span-8 md:col-span-3 md:col-start-1">
              <Screen src={t('/foil/v3/scan.webp', '/foil/v3/scan-en.webp')} alt={t('Écran Scanner : deux versions de Reshiram ex se ressemblent, une loupe montre le numéro en bas à gauche, qui tranche', 'Scan screen: two versions of Reshiram ex look alike, a loupe shows the number at the bottom left, which settles it')} />
              <figcaption className="mt-4 max-w-[34ch] text-[13px] leading-[1.4] text-black/50 [text-wrap:pretty]">{t('Deux versions d’une même carte peuvent valoir du simple au triple. Le scan montre où regarder plutôt que de trancher seul.', 'Two versions of the same card can differ threefold in value. The scan shows where to look rather than deciding alone.')}</figcaption>
            </figure>
            <figure className="col-span-8 col-start-5 mt-14 md:col-span-3 md:col-start-5 md:mt-[16vh]">
              <Screen src={t('/foil/v3/etat.webp', '/foil/v3/etat-en.webp')} alt={t('Écran État : coins et bords nets, une rayure fine en surface, état constaté B+, fourchette de 262 à 331 €', 'Condition screen: clean corners and edges, one fine surface scratch, grade observed B+, range €262 to €331')} delay={0.12} />
            </figure>
            <div className="col-span-12 mt-16 md:col-span-4 md:col-start-9 md:mt-[30vh]">
              <Etat />
            </div>
          </div>
          <p className="mt-12 text-[13px] text-black/50 md:mt-16">{t('Fourchettes de démonstration ; la reconnaissance hors connexion est une intention de conception, non testée.', 'Demonstration ranges; offline recognition is a design intent, not tested.')}</p>
        </div>

        {/* le comptoir : deux cartes, une franchise */}
        <div className="mt-24 grid grid-cols-12 items-center gap-x-3 md:mt-[20vh]">
          <div className="col-span-12 md:col-span-7">
            <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, margin: '-10% 0px' }} transition={{ duration: 1.2, ease: EASE }} className="text-[96px] font-medium leading-[0.82] tracking-[-0.06em] tabular-nums md:text-[clamp(120px,13vw,250px)]">
              446<span className="text-black/25">/</span>430
            </motion.p>
            <Beat className="mt-8 md:mt-12" title={t('Deux cartes sur le comptoir, seize euros de trop.', 'Two cards on the counter, sixteen euros over.')}>
              <p>{t('La franchise se compte carte par carte : la valeur d’une carte ne se partage pas, et celle qui dépasse est taxée en entier. Avant de payer, l’app chiffre les deux issues : garder les deux et en déclarer une, ou en laisser une.', 'The allowance is counted card by card: a card’s value cannot be split, and the one that exceeds it is taxed in full. Before paying, the app prices both outcomes: keep both and declare one, or leave one.')}<Src n={1} /></p>
            </Beat>
          </div>
          <Screen className="col-span-8 col-start-3 mt-12 md:col-span-3 md:col-start-9 md:mt-0" src={t('/foil/v3/panier.webp', '/foil/v3/panier-en.webp')} alt={t('Écran Comptoir : deux cartes pour 82 600 ¥, soit 446 € pour une franchise de 430 € ; déclarer Gol D. Roger coûterait 31 €', 'Counter screen: two cards for ¥82,600, i.e. €446 against a €430 allowance; declaring Gol D. Roger would cost €31')} />
        </div>

        {/* collectionner : l'app s'ouvre sur la collection */}
        <Scene className="pt-24 md:pt-[24vh]" name={t('Collectionner', 'Collect')} title={t('L’app s’ouvre sur la collection.', 'The app opens on the collection.')}>
          <p>{t('La première version ouvrait sur « 4 218 €, +12,4 % ». L’accueil montre maintenant la dernière arrivée et la vitrine ; la valeur reste en bas, en fourchette.', 'The first version opened on “€4,218, +12.4%”. The home screen now shows the latest arrival and the showcase; value stays at the bottom, as a range.')}</p>
        </Scene>
        <div className="mt-12 grid grid-cols-12 items-end gap-x-3 md:mt-[8vh]">
          <figure className="col-span-5 md:col-span-2 md:col-start-1">
            {/* l'ancien accueil, en retrait : l'atténuation est sur un calque à part, l'apparition ne la remet pas à 1 */}
            <div className="opacity-60">
              <Screen src="/foil/p/accueil.webp" w={780} h={1688} alt={t('Ancien accueil : 4 218 €, plus 12,4 %', 'Former home screen: €4,218, plus 12.4%')} />
            </div>
            <figcaption className="mt-3 text-[13px] text-black/50">{t('Avant', 'Before')}</figcaption>
          </figure>
          <figure className="col-span-7 md:col-span-3 md:col-start-4">
            <Screen src={t('/foil/v3/accueil.webp', '/foil/v3/accueil-en.webp')} alt={t('Nouvel accueil : 148 cartes, la dernière arrivée Reshiram ex achetée à Akihabara, la vitrine, et la valeur en fourchette en bas', 'New home screen: 148 cards, the latest arrival Reshiram ex bought in Akihabara, the showcase, and value as a range at the bottom')} delay={0.12} />
            <figcaption className="mt-3 text-[13px] text-black/50">{t('Maintenant', 'Now')}</figcaption>
          </figure>
          <Struck className="col-span-12 mt-12 md:col-span-5 md:col-start-8 md:mb-10 md:mt-0 md:text-right" old={t('+12,4 %', '+12.4%')} now="148" note={t('Le premier chiffre de l’app : le nombre de cartes.', 'The first figure in the app: the number of cards.')} />
        </div>
      </div>

      {/* la constellation : toute la collection, sous quatre angles */}
      <div className="mt-24 md:mt-[18vh]">
        <Constellation />
      </div>

      <div className="mx-auto w-full max-w-[1480px] px-2 md:px-3">
        {/* une carte, son histoire */}
        <div className="mt-24 grid grid-cols-12 items-center gap-x-3 md:mt-[16vh]">
          <div className="col-span-12 md:col-span-7">
            <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, margin: '-10% 0px' }} transition={{ duration: 1.2, ease: EASE }} className="text-[96px] font-medium leading-[0.82] tracking-[-0.06em] tabular-nums md:text-[clamp(120px,13vw,250px)]">
              1<span className="text-black/25">/</span>992
            </motion.p>
            <Beat className="mt-8 md:mt-12" title={t('Chaque carte garde son histoire.', 'Each card keeps its story.')}>
              <p>{t('Environ un booster sur 992 contient cette Zekrom ex. La fiche retient d’où elle vient et comment elle est protégée, avant ce qu’elle vaut.', 'About one booster in 992 holds this Zekrom ex. The card page keeps where it comes from and how it is protected, before what it is worth.')}<Src n={6} /></p>
              <p>{t('La valeur vient avec son incertitude : sur Cardmarket, sa moyenne va de 497 € sur trente jours à 1 504 € sur un seul.', 'Value comes with its uncertainty: on Cardmarket, its average runs from €497 over thirty days to €1,504 over a single one.')}<Src n={5} /></p>
            </Beat>
          </div>
          <Screen className="col-span-8 col-start-3 mt-12 md:col-span-3 md:col-start-9 md:mt-0" src={t('/foil/v3/fiche.webp', '/foil/v3/fiche-en.webp')} alt={t('Fiche de Zekrom ex dans son toploader : provenance, rareté, protection, valeur estimée de 497 à 642 € avec une incertitude élevée', 'Zekrom ex card page in its toploader: provenance, rarity, protection, estimated value €497 to €642 with high uncertainty')} />
        </div>

        {/* la collection conservée : une planche, seule */}
        <figure className="mt-24 grid grid-cols-12 gap-x-3 md:mt-[22vh]">
          <div className="col-span-12 md:col-span-6 md:col-start-4">
            <Photo src="/foil/v3/planche.jpg" alt={t('Vue de dessus, sur un fond gris : Reshiram ex et Zekrom ex dans deux étuis en acrylique, une paire de gants de coton et une règle en laiton', 'Top view on grey: Reshiram ex and Zekrom ex in two acrylic cases, a pair of cotton gloves and a brass ruler')} />
          </div>
          <figcaption className="col-span-12 mt-2 text-[13px] text-black/50 md:col-span-6 md:col-start-4">{t('Reshiram ex, Zekrom ex · image de concept, les vraies cartes incrustées', 'Reshiram ex, Zekrom ex · concept image, the real cards composited')}</figcaption>
        </figure>

        {/* valoriser : ce qu'il reste */}
        <Scene className="pt-24 md:pt-[24vh]" name={t('Valoriser', 'Value')} title={t('Ce qu’il reste, une fois la douane et la détaxe comptées.', 'What is left, once customs and the tax refund are counted.')}>
          <p>{t('Une carte rapportée dans ses bagages entre dans la franchise de 430 € par voyageur en avion. Au-delà, on la déclare : un forfait de 2,5 % jusqu’à 700 €, puis le tarif douanier, et la TVA de 20 %. Au Japon, la taxe de 10 % est remboursée au départ dans les boutiques qui pratiquent la détaxe.', 'A card brought back in your luggage falls within the €430 allowance per air traveller. Beyond it, you declare it: a 2.5% flat duty up to €700, then the customs tariff, and 20% VAT. In Japan, the 10% tax is refunded on departure in shops that offer tax-free.')}<Src n={1} /><Src n={2} /><Src n={3} /></p>
          <p>{t(<>Règles vérifiées le 1<sup>er</sup> décembre 2026&nbsp;; elles ne remplacent pas l’avis de la douane.</>, <>Rules checked on 1 December 2026; they do not replace customs advice.</>)}</p>
        </Scene>
        <div className="mt-12 grid grid-cols-12 gap-x-3 md:mt-[8vh]">
          <Screen className="col-span-7 md:col-span-3 md:col-start-1 md:mt-[10vh]" src={t('/foil/v3/revente.webp', '/foil/v3/revente-en.webp')} alt={t('Écran Revente : pour une vente à 360 €, il reste 44 € ; hors franchise, il resterait −28 €', 'Sale screen: for a sale at €360, €44 is left; beyond the allowance, −€28 would be left')} />
          <div className="col-span-12 mt-10 md:col-span-7 md:col-start-6 md:mt-0">
            <Ledger />
          </div>
        </div>

        {/* la liste de chasse : avant le voyage, ce qu'on cherche et jusqu'à quel prix */}
        <div className="mt-24 grid grid-cols-12 items-center gap-x-3 md:mt-[20vh]">
          <Screen className="col-span-8 col-start-3 md:col-span-3 md:col-start-2" src={t('/foil/v3/chasse.webp', '/foil/v3/chasse-en.webp')} alt={t('Écran Liste de chasse : quatre cartes recherchées à Tokyo, chacune avec le prix en boutique à ne pas dépasser', 'Hunt list screen: four cards looked for in Tokyo, each with the shop price not to exceed')} />
          <Beat className="col-span-12 mt-10 md:col-span-5 md:col-start-7 md:mt-0" title={t('Avant de partir, un plafond par carte.', 'Before leaving, a ceiling for each card.')}>
            <p>{t('La liste de chasse retourne le calcul : pour chaque carte recherchée, le prix en boutique au-dessous duquel la revente en Europe reste rentable. Au comptoir, il suffit de comparer l’étiquette au plafond.', 'The hunt list turns the calculation around: for each card you are after, the shop price below which reselling in Europe still pays off. At the counter, you only compare the label to the ceiling.')}</p>
          </Beat>
        </div>

        {/* trois décisions : retenu, écarté, ce que ça coûte */}
        <section className="pt-24 md:pt-[22vh]">
          <div className="grid grid-cols-12 gap-x-3 text-[13px] text-black/50">
            <p className="col-span-12 md:col-span-5">{t('Trois décisions', 'Three decisions')}</p>
            <p className="hidden md:col-span-3 md:block">{t('Écarté', 'Rejected')}</p>
            <p className="hidden md:col-span-4 md:block">{t('Ce que ça coûte', 'What it costs')}</p>
          </div>
          {decisions.map((d) => (
            <div key={d.k} className="mt-3 grid grid-cols-12 items-baseline gap-x-3 gap-y-1 border-t border-black/[0.14] pt-3 md:mt-4 md:pt-4">
              <p className="col-span-12 text-[22px] font-medium leading-[1.15] tracking-[-0.025em] md:col-span-5 md:text-[clamp(20px,1.6vw,28px)]">{d.k}</p>
              <p className="col-span-12 text-[15px] leading-[1.5] text-black/60 md:col-span-3 md:text-[14px]"><span className="md:hidden">{t('Écarté · ', 'Rejected · ')}</span>{d.no}</p>
              <p className="col-span-12 text-[15px] leading-[1.5] text-black/80 md:col-span-4 md:text-[14px]">{d.cost}</p>
            </div>
          ))}
        </section>

        {/* ce qui existe, et ce qui reste à faire */}
        <section className="grid grid-cols-12 gap-x-3 gap-y-10 pt-20 md:pt-[14vh]">
          {[
            { k: t('Ce qui existe déjà', 'What already exists'), v: t('Le calcul Japon → Europe existe : tcg.lv, Cardtelligence, Pokeka Tracker, TCGinvest. Foil n’en revendique pas l’idée, seulement une posture : une carte en main, une incertitude visible, les coûts légaux comptés.', 'The Japan → Europe calculation exists: tcg.lv, Cardtelligence, Pokeka Tracker, TCGinvest. Foil does not claim the idea, only a stance: one card in hand, visible uncertainty, legal costs counted.'), c: 'md:col-span-4' },
            { k: t('Avec du recul', 'Looking back'), v: t('Les chiffres sont de démonstration, calés sur des prix publics de 2026 ; une vraie version passerait par un agrégateur, la source et la date à côté de chaque chiffre. Rien n’a été testé avec des collectionneurs : c’est l’étape suivante, au comptoir.', 'Figures are for demonstration, set against public 2026 prices; a real version would go through an aggregator, with source and date next to every figure. Nothing has been tested with collectors: that is the next step, at the counter.'), c: 'md:col-span-4 md:col-start-6' },
          ].map((x) => (
            <div key={x.k} className={`col-span-12 ${x.c}`}>
              <p className="text-[13px] text-black/50">{x.k}</p>
              <p className="mt-3 max-w-[46ch] text-[15px] leading-[1.6] text-black/75 [text-wrap:pretty] md:text-[14px]">{x.v}</p>
            </div>
          ))}
        </section>

        {/* le colophon : fabrication, crédits, sources */}
        <section className="mt-20 grid grid-cols-12 gap-x-3 gap-y-8 border-t border-black/[0.14] pb-10 pt-4 text-[13px] leading-[1.55] text-black/70 md:mt-[12vh]">
          <div className="col-span-12 md:col-span-4">
            <p className="text-black/50">{t('Fabrication', 'How it is made')}</p>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4">
              {[
                [t('Carte', 'Card'), t('Shader WebGL ; relief et foil déduits du scan, couleur par diffraction', 'WebGL shader; relief and foil derived from the scan, colour by diffraction')],
                [t('Constellation', 'Constellation'), t('Canvas, 148 points sur ressorts', 'Canvas, 148 dots on springs')],
                [t('Images', 'Images'), t('Midjourney, vraies cartes incrustées', 'Midjourney, real cards composited')],
              ].map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-black/50">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="col-span-12 md:col-span-3 md:col-start-6">
            <p className="text-black/50">{t('Cartes', 'Cards')}</p>
            <p className="mt-2">
              Reshiram ex 174/086, illus. 5ban Graphics
              <br />
              Zekrom ex 172/086, illus. takuyoa
              <br />
              <span className="whitespace-nowrap">© Pokémon / Nintendo / Creatures / GAME FREAK</span>
            </p>
            <p className="mt-2 max-w-[38ch] text-black/50 [text-wrap:pretty]">{t('Projet personnel de conception, sans affiliation avec The Pokémon Company ni ses partenaires.', 'A personal design project, not affiliated with The Pokémon Company or its partners.')}</p>
          </div>
          <div className="col-span-12 md:col-span-4 md:col-start-9">
            <p className="text-black/50">{t('Sources', 'Sources')}</p>
            <ol className="mt-2">
              {sources.map((s) => (
                <li key={s.n} id={`src-${s.n}`} className="flex gap-3">
                  <span className="w-[1ch] shrink-0 text-right tabular-nums text-black/40">{s.n}</span>
                  <a href={s.href} target="_blank" rel="noreferrer" className="underline decoration-black/20 underline-offset-2 transition-colors hover:decoration-black/60">{s.label}</a>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>

      <NextProject path={pathname} />
    </main>
  );
}
