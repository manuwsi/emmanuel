'use client';

import { ReactNode, useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import Header from '@/components/Header';
import NextProject from '@/components/dot/NextProject';
import { useT } from '@/components/i18n';
import Montage from './Montage';
import Planche from './Planche';
import Devis from './Devis';
import Diff from './Diff';
import Retours from './Retours';
import './dailies.css';

const EASE = [0.22, 1, 0.36, 1] as const;
const WRAP = 'mx-auto w-full max-w-[1480px] px-2 md:px-3';

/** Le détail d'une scène, replié : la phrase reste, le raisonnement s'ouvre à la demande. */
function Fold({ children }: { children: ReactNode }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className="grid transition-[grid-template-rows] duration-[320ms] ease-[var(--ease-state)]" style={{ gridTemplateRows: open ? '1fr' : '0fr' }}>
        <div className={`overflow-hidden transition-opacity duration-[320ms] ${open ? 'opacity-100 delay-75' : 'opacity-0'}`} aria-hidden={!open}>
          <div className="space-y-3 pt-3">{children}</div>
        </div>
      </div>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="dl-mut mt-2">
        {open ? t('− Réduire', '− Less') : t('+ Lire la suite', '+ Read more')}
      </button>
    </div>
  );
}

function Scene({ name, title, children, className = '' }: { name: string; title: string; children?: ReactNode; className?: string }) {
  return (
    <motion.header initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE }} viewport={{ once: true, margin: '-80px' }} className={`grid grid-cols-1 gap-x-3 md:grid-cols-12 ${className}`}>
      <p className="dl-mut text-[13px] md:col-span-12">{name}</p>
      <h2 className="mt-3 text-[32px] font-medium leading-[1.04] tracking-[-0.04em] [text-wrap:balance] md:col-span-9 md:text-[clamp(40px,3.7vw,72px)] md:leading-[1.02]">{title}</h2>
      {children && (
        <div className="dl-mut mt-5 max-w-[60ch] text-[15px] leading-[1.6] [text-wrap:pretty] md:col-span-6 md:text-[14px]">
          <Fold>{children}</Fold>
        </div>
      )}
    </motion.header>
  );
}

function Beat({ title, children, className = '' }: { title: string; children?: ReactNode; className?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE }} viewport={{ once: true, margin: '-80px' }} className={className}>
      <h3 className="max-w-[20ch] text-[24px] font-medium leading-[1.08] tracking-[-0.035em] [text-wrap:balance] md:text-[clamp(26px,2.4vw,44px)]">{title}</h3>
      {children && <div className="dl-mut mt-4 max-w-[50ch] text-[15px] leading-[1.6] [text-wrap:pretty] md:text-[14px]">{children}</div>}
    </motion.div>
  );
}

/** Un écran de l'outil, entier, à sa définition : jamais agrandi, jamais recadré. */
function Shot({ n, alt, className = '', priority = false }: { n: string; alt: string; className?: string; priority?: boolean }) {
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8% 0px' }} transition={{ duration: 1, ease: EASE }} className={className}>
      <Image src={`/dailies/v3/${n}.webp`} alt={alt} width={2880} height={1800} sizes="(max-width: 768px) 100vw, (max-width: 1480px) 98vw, 1456px" quality={90} priority={priority} className="dl-rule block h-auto w-full border" />
    </motion.div>
  );
}

/** Un panneau de l'outil, isolé, à sa taille réelle (rendu à 3x) : c'est là que se lit le détail. */
function Crop({ n, w, h, alt, className = '', shadow = false }: { n: string; w: number; h: number; alt: string; className?: string; shadow?: boolean }) {
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8% 0px' }} transition={{ duration: 1, ease: EASE }} className={className} style={{ maxWidth: w / 3 }}>
      <Image src={`/dailies/v3/${n}.webp`} alt={alt} width={w} height={h} sizes={`(max-width: 768px) 100vw, ${Math.round(w / 3)}px`} quality={90} className={`block h-auto w-full ${shadow ? 'shadow-[0_30px_80px_rgba(0,0,0,0.10)]' : ''}`} />
    </motion.div>
  );
}

export default function Page() {
  const t = useT();

  return (
    <main className="relative !block min-h-screen w-full !overflow-visible overflow-x-clip font-sans [scroll-snap-type:none]">
      <Header crumb="Dailies" />

      {/* ── LE STUDIO ─────────────────────────────────────────────────────────── */}
      <section data-top-dark className="dl-dark pb-20 md:pb-[14vh]">
        <div className={`${WRAP} pt-28 md:pt-[22vh]`}>
          <div className="grid grid-cols-1 gap-x-3 gap-y-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              <p className="dl-mut text-[13px]">{t('Concept · 2026 · Outil de production', 'Concept · 2026 · Production tool')}</p>
              <h1 className="mt-3 text-[64px] font-medium leading-[0.84] tracking-[-0.055em] md:text-[clamp(96px,9vw,168px)]">Dailies</h1>
            </div>
            <p className="max-w-[26ch] text-[20px] font-medium leading-[1.12] tracking-[-0.03em] md:col-span-4 md:col-start-9 md:pb-2 md:text-[clamp(22px,1.9vw,32px)]">
              {t('Un film en IA, c’est des centaines d’images qu’il faut savoir retrouver, chiffrer et faire valider.', 'A film made with AI is hundreds of images you need to find again, cost and get approved.')}
            </p>
          </div>

          <div className="mt-12 md:mt-[9vh]">
            <Planche />
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-3 gap-y-8 md:mt-[9vh] md:grid-cols-12">
            {[
              { k: t('Le problème', 'The problem'), v: t('Trente secondes de film demandent des centaines de générations, réparties entre plusieurs outils. On perd la bonne version, son origine et ce qu’elle a coûté.', 'Thirty seconds of film take hundreds of generations spread across tools. The right version, its origin and its cost get lost.') },
              { k: t('La proposition', 'The proposal'), v: t('Un outil pour les studios : chaque plan garde ses versions, leur prompt et leur prix, et le client ne valide qu’une seule version.', 'A tool for studios: every shot keeps its versions, their prompt and their price, and the client approves a single version.') },
              { k: t('Le parti pris', 'The stance'), v: t('Le coût s’affiche avant de générer, jamais après.', 'The cost shows before generating, never after.') },
            ].map((x) => (
              <div key={x.k} className="dl-rule border-t pt-3 md:col-span-4">
                <p className="dl-mut text-[13px]">{x.k}</p>
                <p className="mt-2 max-w-[38ch] text-[17px] font-medium leading-[1.3] tracking-[-0.015em] [text-wrap:pretty] md:text-[18px]">{x.v}</p>
              </div>
            ))}
          </div>
          <dl className="dl-mut mt-10 flex flex-wrap gap-x-10 gap-y-2 text-[13px]">
            {[
              [t('Contexte', 'Context'), t('Projet personnel', 'Personal project')],
              [t('Rôle', 'Role'), t('Cadrage, interface, prototype codé', 'Framing, interface, coded prototype')],
              [t('Outils', 'Tools'), t('HTML et CSS, avec Claude', 'HTML and CSS, with Claude')],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-2">
                <dt>{k}</dt>
                <dd className="text-[var(--ink)]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className={`${WRAP} mt-20 md:mt-[14vh]`}>
          <Shot n="01-projet" alt={t('Dailies, la page d’un projet : un film de trente secondes en huit plans, son budget de rendus et l’état de chaque plan', 'Dailies, a project page: a thirty-second film in eight shots, its render budget and the status of each shot')} />
        </div>

        {/* le film : huit plans, deux cent quatorze crédits */}
        <div className={`${WRAP} mt-28 md:mt-[24vh]`}>
          <Scene name={t('Le film', 'The film')} title={t('Trente secondes à l’écran, deux cent quatorze crédits de rendus.', 'Thirty seconds on screen, two hundred and fourteen render credits.')}>
            <p>{t('Le point de départ vient de la production de vidéo en IA en agence : les générations s’accumulent dans plusieurs outils, puis dans un Drive ou une conversation. Au moment de livrer, personne ne sait plus quel prompt a donné le plan retenu, ni combien le film a vraiment coûté.', 'The starting point comes from producing AI video in an agency: generations pile up in several tools, then in a Drive or a chat thread. At delivery, nobody knows which prompt produced the chosen shot, or what the film really cost.')}</p>
            <p>{t('Dailies part du plan, pas du fichier. La largeur d’un plan est sa durée dans le film ; la colonne dessous, ce qu’il a déjà coûté.', 'Dailies starts from the shot, not the file. A shot’s width is its length in the film; the column below it is what it has cost so far.')}</p>
          </Scene>
          <div className="mt-12 md:mt-[9vh]">
            <Montage />
          </div>
          <p className="dl-dim mt-6 text-[13px]">{t('Le studio, le client et le film sont fictifs. Les images du film ont été générées pour ce projet.', 'The studio, the client and the film are fictional. The film’s images were generated for this project.')}</p>
        </div>

        {/* le plan : chaque image garde son origine */}
        <div className={`${WRAP} mt-28 md:mt-[24vh]`}>
          <Scene name={t('Le plan', 'The shot')} title={t('Chaque image garde son origine.', 'Every image keeps its origin.')}>
            <p>{t('Sur la page d’un plan, l’artiste retrouve les variantes gardées et tout ce qu’il faut pour refaire la bonne : le prompt, le modèle, l’image de départ, la graine, le coût. Les variantes écartées sont masquées, pas supprimées.', 'On a shot page, the artist finds the kept variants and everything needed to redo the right one: prompt, model, source image, seed, cost. Rejected variants are hidden, not deleted.')}</p>
          </Scene>
          <Shot n="02-plan" className="mt-12 md:mt-[9vh]" alt={t('La page d’un plan : la version choisie, ses variantes, et à droite son prompt, son modèle, son image de départ et son coût', 'A shot page: the chosen version, its variants, and on the right its prompt, model, source image and cost')} />
        </div>

        {/* le coût avant de générer */}
        <div className={`${WRAP} mt-24 md:mt-[16vh]`}>
          <Beat title={t('Le bouton annonce son prix.', 'The button states its price.')}>
            <p>{t('Changez le modèle, la durée ou le nombre de variantes : le coût et la marge du film se recalculent avant de lancer quoi que ce soit.', 'Change the model, the length or the number of variants: the cost and the film’s margin are recalculated before anything is launched.')}</p>
          </Beat>
          <div className="mt-12 md:mt-[8vh]">
            <Devis />
          </div>
          <p className="dl-dim mt-8 text-[13px]">{t('Tarifs de démonstration, repris des écrans du prototype.', 'Demonstration rates, taken from the prototype screens.')}</p>
        </div>

        {/* comparer */}
        <div className={`${WRAP} mt-28 md:mt-[24vh]`}>
          <div className="grid grid-cols-1 gap-x-3 gap-y-10 md:grid-cols-12">
            <Beat className="md:col-span-4" title={t('Deux versions, et ce qui les sépare.', 'Two versions, and what sets them apart.')}>
              <p>{t('Avant d’envoyer, l’artiste superpose deux versions. Les mots qui ont changé dans le prompt sont marqués : on voit d’où vient la différence.', 'Before sending, the artist overlays two versions. The words that changed in the prompt are marked: you see where the difference comes from.')}</p>
            </Beat>
            <div className="md:col-span-8">
              <Diff />
            </div>
          </div>
        </div>
      </section>

      {/* ── LE PASSAGE : une image, deux lectures ─────────────────────────────── */}
      <section className="grid grid-cols-1 md:grid-cols-2" aria-label={t('La même image, côté studio et côté client', 'The same image, studio side and client side')}>
        <div data-top-dark className="dl-dark px-2 pb-16 pt-4 md:px-3 md:pb-[14vh] md:pl-3 md:pr-[4vw]">
          <p className="dl-mut text-[13px]">{t('Ce que voit le studio', 'What the studio sees')}</p>
          <div className="relative mt-4 aspect-video w-full">
            <Image src="/dailies/film/pl06.jpg" alt={t('Le plan 06 côté studio, avec sa ligne d’identité et la prise cerclée', 'Shot 06 on the studio side, with its identity line and the circled take')} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
            <svg className="pointer-events-none absolute left-[14%] top-[3%] w-[72%]" viewBox="0 0 400 240" aria-hidden>
              <path d="M52 128 C40 60 150 18 232 22 C330 28 378 84 356 142 C334 204 214 226 132 210 C70 198 44 164 60 110 C70 76 104 52 150 40" fill="none" stroke="var(--gras)" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            <p className="dl-mono absolute inset-x-2 bottom-2 flex justify-between text-white" aria-hidden>
              <span>PL06 · TK 08/13 · V5</span>
              <span>KLING · 4 CR · 00:00:22:00</span>
            </p>
          </div>
          <p className="dl-mut mt-4 max-w-[40ch] text-[13px]">{t('Treize prises, cinq versions, cinquante-deux crédits, un retour à traiter.', 'Thirteen takes, five versions, fifty-two credits, one comment to handle.')}</p>
        </div>
        <div className="dl-light px-2 pb-16 pt-10 md:px-3 md:pb-[14vh] md:pl-[4vw] md:pt-4">
          <p className="dl-mut text-[13px]">{t('Ce que reçoit le client', 'What the client receives')}</p>
          <div className="relative mt-4 aspect-video w-full">
            <Image src="/dailies/film/pl06.jpg" alt={t('Le même plan côté client, sans aucune marque', 'The same shot on the client side, with no marks')} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
          </div>
          <p className="dl-serif mt-4 text-[26px] leading-[1.05] md:text-[clamp(26px,2.2vw,40px)]">Douze bains</p>
          <p className="dl-mut mt-1 text-[13px]">{t('Version 3 · 0:22', 'Version 3 · 0:22')}</p>
        </div>
      </section>

      {/* ── LE CLIENT ─────────────────────────────────────────────────────────── */}
      <section className="dl-light pb-28 pt-28 md:pb-[20vh] md:pt-[22vh]">
        <div className={WRAP}>
          <Scene name={t('Le client', 'The client')} title={t('De l’autre côté, il n’y a qu’une version.', 'On the other side, there is only one version.')}>
            <p>{t('Le client ne voit que la version envoyée. Les anciennes restent consultables, jamais validables : un vieux lien ouvert sur un téléphone renvoie vers la bonne.', 'The client only sees the version sent. Older ones stay viewable, never approvable: an old link opened on a phone points to the right one.')}</p>
            <p>{t('L’interface change de ton : claire, calme, avec le titre du film avant celui de l’outil. Les composants et les couleurs d’état restent les mêmes.', 'The interface changes tone: light, calm, with the film’s title before the tool’s. Components and status colours stay the same.')}</p>
          </Scene>
          <Shot n="04-revue" className="mt-12 md:mt-[9vh]" alt={t('La revue côté client : le film, ce qui a changé depuis la version précédente, et les retours rattachés à un plan et à une seconde', 'The client review: the film, what changed since the previous version, and comments tied to a shot and a second')} />
        </div>

        <div className={`${WRAP} mt-28 md:mt-[22vh]`}>
          <Beat title={t('Un retour, un plan, une seconde.', 'One comment, one shot, one second.')}>
            <p>{t('Chaque retour est écrit à un moment du film. Il arrive au studio sur le bon plan, avec ce que coûterait la correction.', 'Each comment is written at a moment in the film. It reaches the studio on the right shot, with what the fix would cost.')}</p>
          </Beat>
          <div className="mt-14 md:mt-[9vh]">
            <Retours />
          </div>
        </div>

        <div className={`${WRAP} mt-28 md:mt-[22vh]`}>
          <div className="grid grid-cols-1 gap-x-3 gap-y-14 md:grid-cols-12">
            <div className="md:col-span-6">
              <Beat title={t('Une version, un bouton.', 'One version, one button.')}>
                <p>{t('Le client voit exactement ce qu’il valide, et quand il recevra les fichiers.', 'The client sees exactly what they approve, and when the files will arrive.')}</p>
              </Beat>
              <Crop n="c-panneau" w={1608} h={1290} shadow className="mt-10 md:mt-[7vh]" alt={t('Le panneau de validation : la version 4, sa durée, les retours traités, les formats, la date de livraison et un seul bouton', 'The approval panel: version 4, its length, the comments handled, the formats, the delivery date and a single button')} />
            </div>
            <figure className="md:col-span-3 md:col-start-9 md:mt-[18vh]">
              <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8% 0px' }} transition={{ duration: 1, ease: EASE }} className="max-w-[300px]">
                <Image src="/dailies/v3/09-mobile.webp" alt={t('Sur téléphone, un ancien lien prévient qu’une version plus récente est arrivée', 'On a phone, an old link warns that a newer version has arrived')} width={780} height={1688} sizes="300px" quality={90} className="dl-rule block h-auto w-full border" />
              </motion.div>
              <figcaption className="dl-mut mt-3 max-w-[30ch] text-[13px]">{t('Un ancien lien, rouvert sur un téléphone, renvoie vers la bonne version.', 'An old link, reopened on a phone, points to the right version.')}</figcaption>
            </figure>
          </div>
        </div>

        <div className={`${WRAP} mt-24 md:mt-[18vh]`}>
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8% 0px' }} transition={{ duration: 1, ease: EASE }}>
            <Image src="/dailies/v3/c-valide.webp" alt={t('La version 4 est validée : le studio est prévenu, les fichiers arrivent le 26 novembre', 'Version 4 is approved: the studio is notified, the files arrive on 26 November')} width={3120} height={1668} sizes="(max-width: 1480px) 98vw, 1456px" quality={90} className="block h-auto w-full" />
          </motion.div>
        </div>
      </section>

      {/* ── RETOUR AU STUDIO ──────────────────────────────────────────────────── */}
      <section className="dl-dark pb-28 pt-28 md:pb-[20vh] md:pt-[22vh]">
        <div className={WRAP}>
          <Scene name={t('Quand ça se passe mal', 'When things go wrong')} title={t('Prévenir avant de dépenser.', 'Warn before spending.')}>
            <p>{t('Deux cas que le parcours idéal ne montre pas. Le budget ne suffit plus : l’outil propose de demander des crédits ou de faire un brouillon moins cher, et rien n’est débité avant le choix. Une génération échoue : elle n’est pas comptée, et le retour client qui l’a déclenchée reste affiché.', 'Two cases the ideal flow doesn’t show. The budget runs out: the tool offers to ask for credits or make a cheaper draft, and nothing is charged before the choice. A generation fails: it isn’t counted, and the client comment that triggered it stays visible.')}</p>
          </Scene>
          <div className="mt-12 grid grid-cols-1 gap-x-3 gap-y-12 md:mt-[9vh] md:grid-cols-12">
            <figure className="md:col-span-6">
              <Crop n="c-depasse" w={1620} h={1101} className="dl-rule border" alt={t('Budget dépassé : demander des crédits à la productrice, ou faire un brouillon en basse définition', 'Over budget: ask the producer for credits, or make a low-definition draft')} />
              <figcaption className="dl-mut mt-3 text-[13px]">{t('Le budget ne suffit plus.', 'The budget runs out.')}</figcaption>
            </figure>
            <figure className="md:col-span-5 md:col-start-8 md:mt-[12vh]">
              <Crop n="c-echec" w={1428} h={990} alt={t('Une génération a échoué : elle n’est pas comptée, on peut relancer ou essayer un autre modèle, et le retour client à l’origine reste affiché', 'A generation failed: it isn’t counted, you can retry or try another model, and the client comment behind it stays visible')} />
              <figcaption className="dl-mut mt-3 text-[13px]">{t('Une génération échoue.', 'A generation fails.')}</figcaption>
            </figure>
          </div>
        </div>

        {/* ce qui tient, ce qui reste à prouver */}
        <div className={`${WRAP} mt-28 md:mt-[24vh]`}>
          <div className="grid grid-cols-1 gap-x-3 gap-y-12 md:grid-cols-12">
            {[
              {
                k: t('Ce qui existe déjà', 'What already exists'),
                v: t('Frame.io fait référence pour la revue vidéo, mais il reçoit des fichiers finis, sans leur prompt ni leur coût. Les plateformes de génération gardent l’origine des images et parlent peu du client. Dailies réunit les deux et ajoute le prix avant de générer.', 'Frame.io is the reference for video review, but it receives finished files, without their prompt or cost. Generation platforms keep the origin of images and say little about the client. Dailies brings both together and adds the price before generating.'),
                n: t('D’après leurs pages publiques, novembre 2026.', 'From their public pages, November 2026.'),
              },
              {
                k: t('Ce qui le rend faisable', 'What makes it feasible'),
                v: t('Runway et Kling exposent chaque génération comme une tâche, avec un statut. Dailies peut donc en garder le prompt, le modèle et l’état, et calculer le coût avant de lancer : une durée multipliée par un tarif.', 'Runway and Kling expose each generation as a task with a status. Dailies can therefore keep its prompt, model and state, and compute the cost before launching: a length multiplied by a rate.'),
                n: t('Limite : une génération faite hors de Dailies n’est pas captée.', 'Limit: a generation made outside Dailies isn’t captured.'),
              },
              {
                k: t('Ce qui reste à prouver', 'What remains to be proven'),
                v: t('Tout. Le concept n’a été montré à aucun studio. Les cinq problèmes de départ sont des hypothèses tirées de mon expérience, pas des résultats d’étude.', 'Everything. The concept has not been shown to any studio. The five starting problems are assumptions drawn from my experience, not research findings.'),
                n: t('Prochaine étape : faire essayer la revue et la validation à des studios.', 'Next step: have studios try the review and approval.'),
              },
            ].map((x) => (
              <div key={x.k} className="dl-rule border-t pt-3 md:col-span-4">
                <p className="dl-mut text-[13px]">{x.k}</p>
                <p className="mt-3 max-w-[44ch] text-[15px] leading-[1.55] [text-wrap:pretty] md:text-[14px]">{x.v}</p>
                <p className="dl-dim mt-3 max-w-[44ch] text-[13px]">{x.n}</p>
              </div>
            ))}
          </div>
          <p className="mt-16 text-[13px]">
            <a href="/dailies/proto2/index.html" className="underline underline-offset-4">
              {t('Ouvrir le prototype cliquable', 'Open the clickable prototype')}
            </a>
            <span className="dl-mut"> · {t('dix écrans, à voir sur ordinateur', 'ten screens, best on a computer')}</span>
          </p>
        </div>
      </section>

      <div className="bg-white text-[#0a0a0a]">
        <NextProject path="/dailies" />
      </div>
    </main>
  );
}
