'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import Header from '@/components/Header';
import NextProject from '@/components/dot/NextProject';
import More from '@/components/dot/More';
import Image from 'next/image';
import { Media } from '@/components/project/ProjectPage';
import { useT } from '@/components/i18n';
import Depth from '@/components/colosse/Depth';
import Wheel from '@/components/colosse/Wheel';
import Scale from '@/components/colosse/Scale';
import Compare from '@/components/colosse/Compare';
import Advance from '@/components/colosse/Advance';
import Troncon from '@/components/colosse/Troncon';
import CoupeM from '@/components/colosse/CoupeM';
import { ColosseSystem } from '@/components/project/DesignSystem';
import '@/styles/globals.css';

const W = { width: 2880, height: 1800, crisp: true };


/** A scene: a quiet name and depth, one large statement, the reasoning folded under it. No numbers. */
function Scene({ name, depth, title, children, className = '' }: { name: string; depth?: string; title: string; children?: ReactNode; className?: string }) {
  return (
    <motion.header initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} viewport={{ once: true, margin: '-80px' }} className={`grid grid-cols-1 gap-x-3 md:grid-cols-12 ${className}`} data-chapter={name}>
      <p className="flex justify-between text-[13px] text-black/50 md:col-span-12">
        <span>{name}</span>
        {depth && <span className="tabular-nums text-[#0a0a0a]">{depth}</span>}
      </p>
      <h2 className="mt-3 text-[32px] font-medium leading-[1.04] tracking-[-0.04em] md:col-span-9 md:text-[clamp(40px,3.7vw,72px)] md:leading-[1.02]">{title}</h2>
      {children && (
        <div className="mt-5 max-w-[60ch] text-[15px] leading-[1.6] text-black/65 md:col-span-6 md:text-[14px]">
          <More>{children}</More>
        </div>
      )}
    </motion.header>
  );
}

function Src({ n }: { n: number }) {
  return (
    <a href={`#src-${n}`} className="align-super text-[10px] text-black/55 ml-0.5">
      {n}
    </a>
  );
}

/** The soil hatches used on the screens, same convention as on engineering drawings. */
function Legend() {
  const t = useT();
  const items = [
    { id: 'remb', fr: 'Remblais', en: 'Fill' },
    { id: 'marn', fr: 'Marnes et caillasses', en: 'Marl and rubble' },
    { id: 'calc', fr: 'Calcaire grossier', en: 'Coarse limestone' },
    { id: 'argi', fr: 'Argile plastique', en: 'Plastic clay' },
    { id: 'void', fr: 'Vide', en: 'Void' },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 md:gap-6">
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
          <svg viewBox="0 0 160 90" className="w-full h-auto block border border-black/80">
            <rect width="160" height="90" fill={`url(#l-${it.id})`} opacity={it.id === 'void' ? 1 : 0.55} />
          </svg>
          <div className="mt-2 text-[13px]">{t(it.fr, it.en)}</div>
        </div>
      ))}
    </div>
  );
}

export default function Colosse() {
  const t = useT();

  const principles = [
    {
      k: t('Une coupe, pas des cases', 'A section, not boxes'),
      v: t(
        'Chaque information est à sa place réelle : l’immeuble au-dessus, le métro à côté, le vide devant. Le lien se voit au lieu de se déduire.',
        'Each piece of information sits where it really is: the building above, the metro next to it, the void ahead. You see the link instead of working it out.'
      ),
    },
    {
      k: t('Des cotes qui bougent', 'Dimensions that move'),
      v: t(
        'La distance au métro ou au vide est mesurée en continu, avec les flèches et les traits d’un vrai plan.',
        'The distance to the metro or to the void is measured continuously, with the arrows and ticks of a real drawing.'
      ),
    },
    {
      k: t('Le rouge, seulement pour décider', 'Red, only to decide'),
      v: t(
        'Au quotidien, l’écran reste en noir et gris. Le rouge n’apparaît que quand quelqu’un doit prendre une décision.',
        'Day to day, the screen stays black and grey. Red only appears when someone has to make a decision.'
      ),
    },
  ];

  const sources = [
    { n: 1, label: t('Défense-92 · « Le second tunnelier de la ligne 15 Ouest s’appelle Tiphaine »', 'Défense-92 · “The second TBM of line 15 West is called Tiphaine” (FR)'), href: 'https://www.defense-92.fr/?p=87222' },
    { n: 2, label: t('Ville de Fontenay-sous-Bois · Infos travaux ligne 15 (tunnelier Marine)', 'City of Fontenay-sous-Bois · Line 15 works leaflet (FR)'), href: 'https://www.fontenay.fr/fileadmin/medias/Pdf/Actu/INFOS_TRAVAUX_LIGNE15-DEPLIANT.pdf' },
    { n: 3, label: t('Ville de Paris · Inspection générale des carrières', 'City of Paris · Inspection générale des carrières (FR)'), href: 'https://www.paris.fr/pages/tout-savoir-sur-les-sous-sols-2317' },
    { n: 4, label: t('Inspection générale des carrières · Rapport annuel 2020', 'Inspection générale des carrières · 2020 annual report (FR)'), href: 'https://cdn.paris.fr/paris/2022/02/16/d84c53ed589571dd0da7d6c0da1c235a.pdf' },
    { n: 5, label: t('Société du Grand Paris · Charte et référentiels sécurité des chantiers', 'Société du Grand Paris · Site safety charter (FR)'), href: 'https://media-mediatheque.societedugrandparis.fr/pm_1_186_186873-yrrkxku2sd.pdf' },
  ];

  const decisions = [
    {
      k: t('Une coupe, pas un tableau de jauges', 'A section, not a dashboard of gauges'),
      no: t('Écarté : le tableau de bord à cases, le standard des cabines actuelles.', 'Rejected: the dashboard of boxes, today’s standard in cabs.'),
      why: t('La coupe fait voir les liens au lieu de les faire déduire : percevoir, puis comprendre (Endsley, 1995).', 'The section shows the links instead of making the driver infer them: perceive, then understand (Endsley, 1995).'),
      cost: t('Le risque : chercher une valeur dans le dessin. Les chiffres clés restent donc dans un bandeau, lisibles sans le dessin.', 'The risk: hunting for a value in the drawing. So the key figures stay in a strip, readable without the drawing.'),
    },
    {
      k: t('Trois options, pas de recommandation', 'Three options, no recommendation'),
      no: t('Écarté : un bouton « appliquer la recommandation ».', 'Rejected: an “apply the recommendation” button.'),
      why: t('La décision engage une école en surface : l’écran montre l’effet de chaque option, une personne signe.', 'The decision affects a school above: the screen shows the effect of each option, a person signs.'),
      cost: t('Le coût : une décision plus lente à 2 h du matin. Les options sont donc triées par effet, et l’action tient en deux gestes.', 'The cost: a slower decision at 2 am. So the options are ranked by effect, and acting takes two touches.'),
    },
    {
      k: t('Gris par défaut, rouge pour décider', 'Grey by default, red to decide'),
      no: t('Écarté : un code couleur permanent par état.', 'Rejected: a permanent colour code per state.'),
      why: t('Les normes d’interface industrielle réservent la couleur à l’anormal (ISA-101) et limitent le flot d’alarmes (EEMUA 191).', 'Industrial interface standards keep colour for the abnormal (ISA-101) and limit alarm floods (EEMUA 191).'),
      cost: t('Le risque : un état « à surveiller » qu’on ne voit pas. L’ambre lui est réservé, et ne sert jamais à décorer.', 'The risk: a “watch” state nobody sees. Amber is kept for it, and never used as decoration.'),
    },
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
    <main className="relative flex min-h-screen w-full flex-col overflow-x-clip bg-white font-sans text-[#0a0a0a]">
      <Header crumb="Colosse" />
      <Depth />

      <Wheel />

      {/* the product, at once: the name, one sentence, the screen in a gloved hand */}
      <section className="px-2 pt-20 text-center md:px-3 md:pt-[14vh]">
        <p className="text-[13px] text-black/50">{t('Concept · 2026 · Poste de pilotage d’un tunnelier', 'Concept · 2026 · Cockpit of a tunnel boring machine')}</p>
        <h1 className="mt-4 text-[72px] font-medium leading-[0.84] tracking-[-0.055em] md:text-[clamp(110px,11vw,200px)]">Colosse</h1>
        <p className="mx-auto mt-6 max-w-[18ch] text-[26px] font-medium leading-[1.06] tracking-[-0.035em] md:text-[clamp(30px,2.6vw,48px)]">{t('Le sous-sol, dessiné en direct.', 'The ground, drawn live.')}</p>
        <p className="mx-auto mt-5 max-w-[46ch] text-[15px] leading-[1.55] text-black/60 md:text-[16px]">
          {t('Un tunnelier de 1 600 tonnes creuse sous Paris jour et nuit. J’ai conçu l’écran de la personne qui le pilote, et de celle qui décide quand le sol ne répond plus.', 'A 1,600-tonne machine digs under Paris day and night. I designed the screen of the person who drives it, and of the one who decides when the ground stops answering.')}
        </p>
      </section>
      <figure className="mx-auto mt-10 w-full max-w-[1480px] px-2 md:mt-[6vh] md:px-3">
        <Media crisp priority src="/colosse/v2/tablette-anomalie.jpg" alt={t('Mise en situation : l’écran Anomalie de Colosse sur une tablette de chantier, tenue par des mains gantées', 'In context: the Colosse Anomaly screen on a rugged site tablet, held in gloved hands')} width={2560} height={1920} />
        <figcaption className="mt-2 text-center text-[13px] text-black/50">{t('Mise en situation · l’écran Anomalie sur une tablette de chantier', 'In context · the Anomaly screen on a site tablet')}</figcaption>
      </figure>

      {/* the thirty-second read */}
      <section className="mx-auto mt-16 grid w-full max-w-[1480px] grid-cols-1 gap-x-3 gap-y-8 px-2 md:mt-[10vh] md:grid-cols-12 md:px-3">
        {[
          { k: t('Le problème', 'The problem'), v: t('Le pilote surveille la pression, le terrain et les bâtiments dans des cases séparées, et fait les liens de tête, souvent la nuit.', 'The driver watches pressure, ground and buildings in separate boxes, and makes the links in his head, often at night.') },
          { k: t('Ce que j’ai conçu', 'What I designed'), v: t('Un poste de pilotage qui dessine le sous-sol comme un plan : chaque information à sa place réelle, de jour comme en cabine, et un prototype codé.', 'A cockpit that draws the ground like an engineering drawing: every piece of information in its real place, by day and in the cab, and a coded prototype.') },
          { k: t('Le parti pris', 'The stance'), v: t('L’écran ne décide jamais : il montre l’effet de chaque option en surface, et un humain choisit.', 'The screen never decides: it shows the effect of each option at the surface, and a human chooses.') },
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
            [t('Rôle', 'Role'), t('Recherche, UX/UI, prototype codé', 'Research, UX/UI, coded prototype')],
            [t('Outils', 'Tools'), t('HTML, SVG et JS avec Claude', 'HTML, SVG and JS with Claude')],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-black/50">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
          <div className="md:col-span-2 md:text-right">
            <dt className="text-black/50">{t('Prototype', 'Prototype')}</dt>
            <dd><a href="/colosse/prototype/index.html" className="underline underline-offset-2">{t('Ouvrir le prototype', 'Open the prototype')} →</a></dd>
          </div>
        </dl>
      </section>

      {/* the scale */}
      <div className="mt-24 px-2 md:mt-[16vh] md:px-3">
        <Scale />
      </div>

      <div className="mx-auto w-full max-w-[1480px] px-2 md:px-3">
        {/* everything is connected: the stretch at true scale */}
        <Scene className="pt-24 md:pt-[18vh]" name={t('Tout est lié', 'Everything is connected')} depth="−3,5 m" title={t('Sous terre, tout est lié. Le pilote fait les liens de tête.', 'Underground, everything is connected. The driver makes the links in his head.')}>
          <p>{t('La pression devant la roue, le sol qui bouge sous un immeuble, l’anneau qu’on pose derrière : le pilote surveille tout en même temps, pendant de longs postes de nuit. Si chaque valeur vit dans sa case, c’est à lui de faire tous les liens.', 'The pressure in front of the wheel, the ground moving under a building, the ring being built behind: the driver watches everything at once, through long night shifts. If every value lives in its own box, he has to make every link himself.')}</p>
          <p>{t('Les tunneliers du Grand Paris Express font une dizaine de mètres de diamètre et avancent d’une douzaine de mètres par jour. Colosse est le poste de pilotage d’un tunnelier fictif, Ysée, construit à partir de documents publics.', 'The Grand Paris Express machines are about ten metres across and advance about a dozen metres a day. Colosse is the cockpit of a fictional machine, Ysée, built from public documents.')}<Src n={1} /><Src n={2} /></p>
        </Scene>
        <figure className="mt-10 md:mt-[7vh]">
          <Troncon className="max-md:hidden" />
          <CoupeM className="md:hidden" />
          <figcaption className="mt-2 text-[13px] text-black/50">{t('Planche 00 · le tronçon à l’échelle réelle : l’école sur ses pieux, le métro, la nappe, la machine en coupe, et le vide 31,6 m devant la roue. Le sol est une image de concept.', 'Plate 00 · the stretch at true scale: the school on its piles, the metro, the water table, the machine in section, and the void 31.6 m ahead of the wheel. The ground is a concept image.')}</figcaption>
        </figure>

        {/* the idea: a living drawing */}
        <Scene className="pt-24 md:pt-[22vh]" name={t('Un plan vivant', 'A living drawing')} depth="−8 m" title={t('Les ingénieurs lisent déjà des coupes. L’écran parle leur langue.', 'Engineers already read sections. The screen speaks their language.')}>
          <p>{t('Pas d’écran de science-fiction : à 2 h du matin, une décision peut faire tasser une école. Donc ni effets ni néons, du noir et blanc, et le rouge réservé à ce qui demande une décision.', 'No sci-fi screen: at 2 am, a decision can make a school settle. So no effects, no neon: black and white, with red kept for what calls for a decision.')}</p>
          <div className="pt-2"><Legend /></div>
        </Scene>
        <div className="mt-8 grid grid-cols-1 gap-x-3 gap-y-6 md:mt-[5vh] md:grid-cols-3">
          {principles.map((p) => (
            <div key={p.k} className="border-t border-black/15 pt-3">
              <div className="font-medium">{p.k}</div>
              <p className="mt-1 text-[14px] leading-[1.55] text-black/65 md:text-[13px]">{p.v}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-10 px-2 md:mt-[6vh] md:px-3">
        <Advance light />
      </div>

      <div className="mx-auto w-full max-w-[1480px] px-2 md:px-3">
        {/* the product at a glance */}
        <section className="pt-24 md:pt-[20vh]">
          <figure className="mb-14 md:mb-[10vh]">
            <Image src="/colosse/v2/tablette-produit.jpg" alt={t('L’écran Anomalie de Colosse sur une tablette de chantier durcie, posée sur fond blanc', 'The Colosse Anomaly screen on a rugged site tablet, on a white background')} width={2688} height={1792} sizes="(max-width: 768px) 100vw, 90vw" quality={90} className="block h-auto w-full" />
            <figcaption className="mt-2 text-[13px] text-black/50">{t('Image de concept · photo générée, l’écran Colosse réel incrusté', 'Concept image · generated photo, the real Colosse screen composited')}</figcaption>
          </figure>
          <p className="text-[13px] text-black/50">{t('L’essentiel', 'At a glance')}</p>
          <div className="mt-4 grid grid-cols-2 gap-px bg-black/10 md:grid-cols-4">
            {[
              { v: t('1 couleur', '1 colour'), k: t('pour décider. Le reste de l’écran est en noir et gris.', 'to decide. The rest of the screen is black and grey.'), red: true },
              { v: '31,6 m', k: t('Le vide dessiné à sa place réelle, devant la roue, sous l’école.', 'The void drawn where it really is, ahead of the wheel, under the school.') },
              { v: t('0', '0'), k: t('décision automatique. Trois options, et une personne qui signe.', 'automatic decisions. Three options, and a person who signs.') },
              { v: t('2 thèmes', '2 themes'), k: t('Jour et cabine, des mêmes tokens. Rien n’est redessiné.', 'Day and cab, from the same tokens. Nothing is redrawn.') },
              { v: '52 px', k: t('La plus petite cible : on pilote avec des gants.', 'The smallest target: the machine is driven in gloves.') },
              { v: t('2 gestes', '2 touches'), k: t('pour appliquer une décision. Rien d’important ne se fait en glissant.', 'to apply a decision. Nothing important is done by dragging.') },
              { v: t('1 relève', '1 handover'), k: t('signée dans un cartouche, comme un plan.', 'signed in a title block, like a drawing.') },
              { v: t('5 écrans', '5 screens'), k: t('Pilotage, Anomalie, Voussoirs, Sous pression, Relève.', 'Driving, Anomaly, Segments, Under pressure, Handover.') },
            ].map((x) => (
              <div key={x.v} className="bg-white p-5 md:p-7">
                <div className={`text-[34px] font-medium leading-none tracking-[-0.045em] tabular-nums md:text-[clamp(38px,3.2vw,60px)] ${x.red ? 'text-[#e3382a]' : ''}`}>{x.v}</div>
                <p className="mt-3 max-w-[26ch] text-[14px] leading-[1.45] text-black/60 md:text-[13px]">{x.k}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[13px] text-black/45">{t('Des règles de conception, pas des résultats mesurés.', 'Design rules, not measured results.')}</p>
        </section>

        {/* the critical moment, and the decisions it took */}
        <Scene className="pt-24 md:pt-[22vh]" name={t('Le moment critique', 'The critical moment')} depth="−14 m" title={t('À 02:09, la sonde répond comme un vide. Juste au-dessus, une école.', 'At 02:09, the probe reads like a void. Right above it, a school.')}>
          <p>{t('Paris a réellement d’anciennes carrières sous plusieurs arrondissements, surveillées par un service dédié de la Ville.', 'Paris really has old quarries under several districts, monitored by a dedicated city department.')}<Src n={3} /><Src n={4} /></p>
          <p>{t('L’écran ne décide pas : il propose trois options avec leur effet en surface, le tassement estimé sous l’école. L’ingénieur de quart, qui supervise le pilote, choisit, et son choix est enregistré avec ce qu’il savait à ce moment-là.', 'The screen does not decide: it offers three options with their effect at the surface, the estimated settlement under the school. The shift engineer, who supervises the driver, chooses, and the choice is recorded with what he knew at that moment.')}</p>
        </Scene>
        <div className="mt-10 grid grid-cols-1 gap-x-3 gap-y-10 md:mt-[6vh] md:grid-cols-12">
          <figure className="md:col-span-4">
            <Image src="/colosse/v2/2-anomalie-day-decision.webp" alt={t('La décision : trois options et leur effet sous l’école, deux boutons', 'The decision: three options and their effect under the school, two buttons')} width={740} height={1330} unoptimized className="block h-auto w-full bg-white shadow-[0_22px_44px_-26px_rgba(0,0,0,0.38)] ring-1 ring-black/[0.06]" />
            <figcaption className="mt-2 text-[13px] text-black/50">{t('Le panneau de décision, de jour', 'The decision panel, by day')}</figcaption>
          </figure>
          <div className="md:col-span-7 md:col-start-6 lg:col-span-6 lg:col-start-7">
            <p className="text-[13px] text-black/50">{t('Trois décisions, et ce qu’elles coûtent', 'Three decisions, and what they cost')}</p>
            {decisions.map((d, i) => (
              <div key={d.k} className="mt-4 border-t border-black/15 pt-4">
                <p className="text-[22px] font-medium leading-[1.15] tracking-[-0.025em] md:text-[clamp(20px,1.6vw,28px)]"><span className="tabular-nums text-black/35">{String.fromCharCode(65 + i)} </span>{d.k}</p>
                <div className="mt-3 grid grid-cols-1 gap-3 text-[14px] leading-[1.55] md:grid-cols-3 md:text-[13px]">
                  <p className="text-black/55">{d.no}</p>
                  <p className="text-black/80">{d.why}</p>
                  <p className="text-black/80">{d.cost}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* the rest of the night: the handover, the ring, the chamber */}
        <Scene className="pt-24 md:pt-[22vh]" name={t('Toute la nuit', 'All night')} depth="−17 m" title={t('La machine construit aussi le tunnel. Et à 6 h, la nuit se transmet.', 'The machine also builds the tunnel. And at 6 am, the night is handed over.')}>
          <p>{t('Chaque événement de la nuit est épinglé là où il s’est passé, sur les anneaux posés. Ce qui change pour le poste du matin est barré puis remplacé, et la relève se signe dans un cartouche, comme un plan.', 'Each event of the night is pinned where it happened, on the rings laid. What changes for the morning shift is crossed out and replaced, and the handover is signed in a title block, like a drawing.')}</p>
          <p>{t('Pour changer une molette usée, trois personnes entrent devant la roue, sous pression, et ressortent par paliers. L’écran suit le temps passé et l’heure de sortie à ne pas dépasser ; il ne remplace aucune procédure.', 'To change a worn cutter, three people go in front of the wheel, under pressure, and come out in stages. The screen follows the time spent and the latest exit time; it replaces no procedure.')}<Src n={5} /></p>
        </Scene>
        <div className="mt-10 md:mt-[6vh]">
          <Media src="/colosse/v2/3-releve-day.webp" alt={t('Relève : la nuit dessinée le long du tunnel, et le cartouche de relève', 'Handover: the night drawn along the tunnel, and the handover title block')} {...W} />
          <p className="mt-2 text-[13px] text-black/50">{t('Relève · le poste de nuit et le poste du matin', 'Handover · the night shift and the morning shift')}</p>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-x-3 gap-y-8 md:grid-cols-2">
          <div>
            <Media src="/colosse/v2/4-voussoirs-day.webp" alt={t('Voussoirs : l’anneau en construction, le voussoir en cours et ses contrôles', 'Segments: the ring being built, the current segment and its checks')} {...W} />
            <p className="mt-2 text-[13px] text-black/50">{t('Voussoirs · la machine construit le tunnel, anneau par anneau', 'Segments · the machine builds the tunnel, ring by ring')}</p>
          </div>
          <div>
            <Media src="/colosse/v2/5-hyperbare-day.webp" alt={t('Sous pression : la roue bloquée, le profil de pression, l’heure de sortie au plus tard, l’équipe de trois', 'Under pressure: the locked wheel, the pressure profile, the latest exit time, the crew of three')} {...W} />
            <p className="mt-2 text-[13px] text-black/50">{t('Sous pression · le pilote et le chef d’opération hyperbare', 'Under pressure · the driver and the hyperbaric operations leader')}</p>
          </div>
        </div>

        {/* cab mode and the system */}
        <Scene className="pt-24 md:pt-[22vh]" name={t('Le mode cabine', 'Cab mode')} depth="−22 m" title={t('La nuit, un écran blanc éblouit. Chaque écran existe aussi en sombre.', 'At night, a white screen dazzles. Every screen also exists in dark.')}>
          <p>{t('Mêmes repères, mêmes hachures. Seule la ligne du présent passe en jaune-vert, pour rester visible du coin de l’œil. Chaque couleur a un seul sens, et tout le produit change de thème sans redessiner un composant.', 'Same landmarks, same hatches. Only the line of the present turns yellow-green, to stay visible out of the corner of the eye. Each colour has one meaning, and the whole product changes theme without redrawing a component.')}</p>
        </Scene>
        <figure className="mt-10 md:mt-[6vh]">
          <Image src="/colosse/v2/tablette-jour-cabine.jpg" alt={t('La même tablette, coupée en deux : l’écran Anomalie de jour à gauche, en mode cabine à droite', 'The same tablet, split in two: the Anomaly screen by day on the left, in cab mode on the right')} width={2688} height={1792} sizes="(max-width: 768px) 100vw, 90vw" quality={90} className="block h-auto w-full" />
          <figcaption className="mt-2 text-[13px] text-black/50">{t('Le même écran, de jour et en cabine · image de concept, l’écran réel incrusté', 'The same screen, by day and in the cab · concept image, the real screen composited')}</figcaption>
        </figure>
        <div className="mt-10">
          <Compare
            pairs={[
              { name: t('Anomalie', 'Anomaly'), day: '/colosse/v2/2-anomalie-day.webp', night: '/colosse/v2/2-anomalie-cab.webp', alt: t('Anomalie', 'Anomaly') },
              { name: t('Pilotage', 'Driving'), day: '/colosse/v2/1-pilotage-day.webp', night: '/colosse/v2/1-pilotage-cab.webp', alt: t('Pilotage', 'Driving') },
            ]}
          />
        </div>
        <div className="mt-8">
          <details className="group">
            <summary className="cursor-pointer list-none text-[13px] text-black/60 [&::-webkit-details-marker]:hidden"><span className="inline-block w-4 group-open:rotate-45 transition-transform">+</span>{t('Le système : tokens, couleurs, hachures', 'The system: tokens, colours, hatches')}</summary>
            <div className="mt-4"><ColosseSystem /></div>
          </details>
        </div>

        {/* the prototype */}
        <Scene className="pt-24 md:pt-[22vh]" name={t('Le prototype', 'The prototype')} depth="−22 m" title={t('Fais avancer la machine. Décide quoi faire face au vide. Passe la main au matin.', 'Move the machine forward. Decide what to do about the void. Hand over to the morning.')} />
        <div className="mt-10 md:mt-[6vh]">
          <div className="border border-black/15 md:hidden">
            <Media video src="/colosse/colosse-prototype-v2.mp4" width={1622} height={1208} alt={t('Vidéo du prototype : la machine détecte le vide, le pilote choisit l’option A, puis la relève de 6 h', 'Prototype video: the machine detects the void, the driver picks option A, then the 6 am handover')} />
          </div>
          <div className="hidden aspect-[16/9] w-full border border-black/15 md:block">
            <iframe src="/colosse/prototype/index.html" title={t('Prototype Colosse', 'Colosse prototype')} className="h-full w-full" loading="lazy" />
          </div>
          <p className="mt-3 text-[13px]">
            <a href="/colosse/prototype/index.html" className="underline underline-offset-2">{t('Ouvrir le prototype en plein écran', 'Open the prototype full screen')} →</a>
            <span className="text-black/50 md:hidden"> {t('(à essayer sur ordinateur)', '(try it on a computer)')}</span>
          </p>
        </div>

        {/* what I would test first */}
        <Scene className="pt-24 md:pt-[22vh]" name={t('La suite', 'What’s next')} depth={t('Arrivée', 'Arrived')} title={t('Ce que je teste d’abord : la relève seule, sur une tablette, sans toucher à la conduite.', 'What I test first: the handover alone, on a tablet, without touching the driving.')}>
          <p>{t('Le pilotage d’un tunnelier est un système certifié que personne ne remplace par un prototype. La première version lit les données que la machine enregistre déjà et les dessine le long du tunnel : elle se livre sans rien modifier, et elle teste le langage de la coupe en grandeur réelle.', 'A TBM’s control system is certified and nobody replaces it with a prototype. The first version reads the data the machine already records and draws it along the tunnel: it ships without changing anything, and tests the section language at full scale.')}</p>
          <p>{t('Les ordres de grandeur viennent de documents publics ; les écrans, les seuils et le scénario sont mes choix de conception. Prochaine étape : confronter le prototype à des équipes de chantier. Si c’est ton métier, écris-moi.', 'The orders of magnitude come from public documents; the screens, thresholds and scenario are my design choices. Next step: put the prototype in front of site crews. If this is your job, write to me.')}</p>
        </Scene>
        <div className="mt-8 md:mt-[5vh]">
          <p className="text-[13px] text-black/50">{t('Trois paris, et ce qui me ferait changer d’avis', 'Three bets, and what would change my mind')}</p>
          {bets.map((x, i) => (
            <div key={i} className="grid grid-cols-1 gap-x-3 gap-y-2 border-t border-black/15 py-5 md:grid-cols-12">
              <p className="text-[20px] font-medium leading-[1.2] tracking-[-0.02em] md:col-span-5 md:text-[clamp(19px,1.4vw,24px)]"><span className="tabular-nums text-black/35">{i + 1} </span>{x.h}</p>
              <p className="text-[14px] leading-[1.55] md:col-span-3 md:col-start-7 md:text-[13px]"><span className="text-black/50">{t('J’observerais : ', 'I would watch: ')}</span>{x.o}</p>
              <p className="text-[14px] leading-[1.55] md:col-span-3 md:text-[13px]"><span className="text-black/50">{t('Changerait la conception : ', 'Would change the design: ')}</span>{x.w}</p>
            </div>
          ))}
        </div>

        {/* sources */}
        <section className="mt-20 text-[13px]">
          <div className="mb-3 border-t border-black/15 pt-2 text-black/50">{t('Sources', 'Sources')}</div>
          <ol className="space-y-1">
            {sources.map((s) => (
              <li key={s.n} id={`src-${s.n}`} className="flex gap-3">
                <span className="w-4 text-black/50">{s.n}</span>
                <a href={s.href} target="_blank" rel="noreferrer" className="underline underline-offset-2">{s.label}</a>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-black/50">{t('Normes citées : ANSI/ISA-101.01 (interfaces de supervision industrielle), EEMUA 191 (gestion des alarmes), Endsley 1995 (conscience de la situation).', 'Standards cited: ANSI/ISA-101.01 (industrial supervision interfaces), EEMUA 191 (alarm management), Endsley 1995 (situation awareness).')}</p>
        </section>
      </div>
      <NextProject path="/colosse" />
    </main>
  );
}
