'use client';

import { ReactNode } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import Header from '@/components/Header';
import { useT } from '@/components/i18n';
import { Bleed, Next } from '@/components/case/Kit';
import SecondSkin from '@/components/hennessy/SecondSkin';
import Frise from './Frise';
import '@/styles/globals.css';

const EASE = [0.22, 1, 0.36, 1] as const;
const WRAP = 'mx-auto w-full max-w-[1480px] px-2 md:px-3';

function Rise({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8% 0px' }} transition={{ duration: 0.9, ease: EASE, delay }} className={className}>
      {children}
    </motion.div>
  );
}

/** Le cartel d'une pièce, comme au mur d'une exposition : ce que c'est, et qui l'a fait. */
function Cartel({ rows, className = '' }: { rows: [string, string][]; className?: string }) {
  return (
    <dl className={`grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 border-t border-current/20 pt-3 text-[13px] ${className}`} style={{ borderColor: 'color-mix(in srgb, currentColor 18%, transparent)' }}>
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="opacity-55">{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Room({ n, name, title, children }: { n: string; name: string; title: string; children?: ReactNode }) {
  return (
    <Rise className="grid grid-cols-1 gap-x-3 md:grid-cols-12">
      <p className="text-[13px] opacity-55 md:col-span-12">
        {n} · {name}
      </p>
      <h2 className="mt-3 text-[30px] font-medium leading-[1.05] tracking-[-0.04em] [text-wrap:balance] md:col-span-8 md:text-[clamp(38px,3.5vw,68px)] md:leading-[1.02]">{title}</h2>
      {children && <div className="mt-5 max-w-[54ch] space-y-3 text-[15px] leading-[1.6] opacity-70 [text-wrap:pretty] md:col-span-5 md:text-[14px]">{children}</div>}
    </Rise>
  );
}

export default function Page() {
  const t = useT();

  const screens = [
    { src: '/hennessy1.webp', title: t('Accueil.', 'Welcome.'), text: t('La collection, l’artiste, et un seul bouton : « Créer mon œuvre ».', 'The collection, the artist, and a single button: “Create my artwork”.') },
    { src: '/hennessy2.png', title: t('La couleur dominante.', 'The dominant colour.'), text: t('Douze couleurs, en touches de peinture, à côté de la bouteille.', 'Twelve colours, as paint strokes, next to the bottle.') },
    { src: '/hennessy3.png', title: t('La couleur secondaire.', 'The secondary colour.'), text: t('La même grille, puis « Générer ma création ».', 'The same grid, then “Generate my artwork”.') },
    { src: '/hennessy4.webp', title: t('La génération.', 'The generation.'), text: t('L’œuvre se dessine en direct, en plein écran.', 'The artwork draws itself live, full screen.') },
    { src: '/hennessy5.png', title: t('La validation.', 'Approval.'), text: t('Valider l’œuvre sur la bouteille, ou en générer une nouvelle.', 'Approve the artwork on the bottle, or generate a new one.') },
    { src: '/hennessy6.png', title: t('Merci.', 'Thank you.'), text: t('L’œuvre sera imprimée, et le bras robotisé peut commencer.', 'The artwork will be printed, and the robotic arm can begin.') },
  ];

  const rejected = [
    { n: 1, src: '/hen-explo-1-palettes.png', d: t('Palettes prédéfinies : rapide, mais le visiteur ne compose pas vraiment son œuvre.', 'Preset palettes: quick, but visitors don’t really compose their artwork.') },
    { n: 2, src: '/hen-explo-2-list.png', d: t('Liste nommée : claire, mais longue à parcourir, et la couleur passe après le texte.', 'Named list: clear, but long to scan, and the colour comes after the text.') },
    { n: 4, src: '/hen-explo-4-carousel.png', d: t('Carrousel : plus compact, mais il cache une partie des choix.', 'Carousel: more compact, but it hides part of the choice.') },
  ];

  return (
    <main className="relative !block min-h-screen w-full !overflow-visible bg-white font-sans text-[#0a0a0a] [scroll-snap-type:none]">
      <Header crumb="Hennessy X.O Second Skin" />

      {/* ── ENTRÉE ────────────────────────────────────────────────────────────── */}
      <div className={`${WRAP} pt-28 md:pt-[22vh]`}>
        <div className="grid grid-cols-1 gap-x-3 gap-y-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <p className="text-[13px] text-black/55">{t('2025 · OKCC pour Hennessy · Tablette et visuels 3D', '2025 · OKCC for Hennessy · Tablet and 3D visuals')}</p>
            <h1 className="mt-3 text-[52px] font-medium leading-[0.86] tracking-[-0.055em] md:text-[clamp(84px,8.2vw,152px)]">
              Hennessy X.O <span className="block text-black/[0.32]">Second Skin</span>
            </h1>
          </div>
          <p className="max-w-[27ch] text-[20px] font-medium leading-[1.14] tracking-[-0.03em] md:col-span-4 md:col-start-9 md:pb-2 md:text-[clamp(22px,1.9vw,32px)]">
            {t('Quarante carafes, quarante œuvres. Deux couleurs choisies sur une tablette, une œuvre générée, un bras robotisé qui la peint sur la bouteille.', 'Forty decanters, forty artworks. Two colours picked on a tablet, an artwork generated, a robotic arm that paints it onto the bottle.')}
          </p>
        </div>
      </div>

      <div className="mt-12 md:mt-[9vh]">
        <Bleed
          src="/hennessy.webp"
          alt={t('Rendu 3D : un bras robotisé peint la seconde peau d’une carafe Hennessy X.O', '3D render: a robotic arm paints the second skin of a Hennessy X.O decanter')}
          aspect="3000/1688"
          mobileAspect="4/5"
          position="42% 50%"
          priority
        />
      </div>

      <div className={`${WRAP} pb-28 md:pb-[20vh]`}>
        <div className="mt-10 grid grid-cols-1 gap-x-3 gap-y-8 md:mt-[9vh] md:grid-cols-12">
          {[
            { k: t('Le contexte', 'The context'), v: t('Une édition limitée du Hennessy X.O avec l’artiste génératif Florian Zumbrunn : quarante carafes numérotées, chacune avec sa seconde peau.', 'A limited edition of Hennessy X.O with generative artist Florian Zumbrunn: forty numbered decanters, each with its second skin.') },
            { k: t('Ce que j’ai fait', 'What I did'), v: t('Chez OKCC, les visuels 3D des bouteilles sous Blender et l’interface de la tablette, où chaque visiteur choisit ses deux couleurs.', 'At OKCC, the 3D bottle visuals in Blender and the tablet interface, where each visitor picks their two colours.') },
            { k: t('Le parti pris', 'The stance'), v: t('La couleur d’abord, un choix à la fois : debout devant une tablette, chaque étape doit rester simple.', 'Colour first, one choice at a time: standing in front of a tablet, each step has to stay simple.') },
          ].map((x) => (
            <div key={x.k} className="border-t border-black/15 pt-3 md:col-span-4">
              <p className="text-[13px] text-black/55">{x.k}</p>
              <p className="mt-2 max-w-[38ch] text-[17px] font-medium leading-[1.3] tracking-[-0.015em] [text-wrap:pretty] md:text-[18px]">{x.v}</p>
            </div>
          ))}
        </div>

        {/* I — l'objet */}
        <div className="mt-28 grid grid-cols-1 items-end gap-x-3 gap-y-10 md:mt-[22vh] md:grid-cols-12">
          <Rise className="md:col-span-4 md:col-start-2">
            <Image src="/hennessy-detail.webp" alt={t('Détail du rendu : la carafe et sa seconde peau, sous l’outil du bras robotisé', 'Detail of the render: the decanter and its second skin, under the robotic arm’s tool')} width={960} height={1120} sizes="(max-width: 768px) 100vw, 480px" quality={90} className="block h-auto w-full max-w-[480px]" />
          </Rise>
          <div className="md:col-span-5 md:col-start-7">
            <Room n="I" name={t('L’objet', 'The object')} title={t('Une carafe, et une seconde peau peinte point par point.', 'A decanter, and a second skin painted dot by dot.')} />
            <Rise className="mt-10 max-w-[440px]">
              <Cartel
                rows={[
                  [t('Pièce', 'Piece'), t('Rendu 3D de la carafe et du bras', '3D render of the decanter and the arm')],
                  [t('Technique', 'Medium'), 'Blender'],
                  [t('Ma part', 'My part'), t('Les visuels 3D des bouteilles', 'The 3D bottle visuals')],
                  [t('Œuvre', 'Artwork'), t('Florian Zumbrunn, art génératif', 'Florian Zumbrunn, generative art')],
                ]}
              />
            </Rise>
          </div>
        </div>
      </div>

      {/* ── II — LE PARCOURS ──────────────────────────────────────────────────── */}
      <Frise items={screens} />

      {/* ── III — LA COULEUR ──────────────────────────────────────────────────── */}
      <section className="py-28 md:py-[20vh]">
        <div className={WRAP}>
          <Room n="III" name={t('La couleur', 'Colour')} title={t('Quatre façons de choisir deux couleurs. Une seule retenue.', 'Four ways to pick two colours. Only one kept.')}>
            <p>{t('C’est ce choix qui rend chaque bouteille unique. La version finale garde la grille, remplace les aplats par des touches de peinture, plus proches du travail de l’artiste, et sépare le choix en deux étapes.', 'This choice is what makes each bottle unique. The final version keeps the grid, swaps flat swatches for paint strokes, closer to the artist’s work, and splits the choice into two steps.')}</p>
          </Room>
          <div className="mt-14 grid grid-cols-1 gap-x-3 gap-y-12 md:mt-[11vh] md:grid-cols-12">
            <Rise className="md:col-span-6">
              <figure className="max-w-[683px]">
                <Image src="/hen-explo-3-grid.png" alt={t('Exploration retenue : une grille de nuanciers', 'Kept exploration: a swatch grid')} width={1366} height={1024} sizes="(max-width: 768px) 100vw, 683px" quality={90} className="block h-auto w-full border border-[#0a0a0a]" />
                <figcaption className="mt-3 grid grid-cols-[2.2em_1fr] text-[13px]">
                  <span className="tabular-nums text-black/45">03</span>
                  <span>
                    <span className="font-medium">{t('Retenue.', 'Kept.')}</span> {t('Grille de nuanciers : la couleur devient l’élément principal, tout est visible d’un coup.', 'Swatch grid: colour becomes the main element, everything is visible at once.')}
                  </span>
                </figcaption>
              </figure>
            </Rise>
            <div className="space-y-6 md:col-span-5 md:col-start-8">
              {rejected.map((v, i) => (
                <Rise key={v.n} delay={i * 0.06}>
                  <figure className="grid grid-cols-[42%_1fr] items-start gap-x-4 border-t border-black/15 pt-3 md:grid-cols-[200px_1fr]">
                    <Image src={v.src} alt={t(`Exploration ${v.n}, écartée`, `Exploration ${v.n}, set aside`)} width={1366} height={1024} sizes="200px" className="block h-auto w-full border border-black/10 opacity-80 grayscale-[35%]" />
                    <figcaption className="grid grid-cols-[2.2em_1fr] text-[13px] text-black/60">
                      <span className="tabular-nums text-black/45">0{v.n}</span>
                      <span>{v.d}</span>
                    </figcaption>
                  </figure>
                </Rise>
              ))}
            </div>
          </div>
        </div>

        {/* IV — à toi */}
        <div className={`${WRAP} mt-28 md:mt-[22vh]`}>
          <Room n="IV" name={t('À toi', 'Your turn')} title={t('Deux couleurs, et ta seconde peau.', 'Two colours, and your second skin.')} />
          <div className="mt-12 md:mt-[9vh]">
            <SecondSkin />
          </div>
        </div>
      </section>

      {/* ── V — L'ÉDITION ─────────────────────────────────────────────────────── */}
      <section className="bg-[#0c0c0b] py-28 text-white md:py-[20vh]">
        <div className={WRAP}>
          <p className="text-[13px] text-white/55">V · {t('L’édition', 'The edition')}</p>
          <div className="mt-6 grid grid-cols-1 items-end gap-x-3 gap-y-12 md:grid-cols-12">
            <Rise className="md:col-span-6">
              <p className="text-[46vw] font-medium leading-[0.74] tracking-[-0.07em] tabular-nums md:text-[clamp(280px,31vw,520px)]" aria-label={t('Quarante carafes', 'Forty decanters')}>
                40
              </p>
            </Rise>
            <Rise className="md:col-span-5 md:col-start-8" delay={0.08}>
              <p className="max-w-[24ch] text-[24px] font-medium leading-[1.1] tracking-[-0.035em] md:text-[clamp(26px,2.4vw,44px)]">{t('Quarante carafes numérotées. Aucune n’est identique.', 'Forty numbered decanters. No two are the same.')}</p>
              <Cartel
                className="mt-10"
                rows={[
                  [t('Édition', 'Edition'), t('Hennessy X.O Collection par Florian Zumbrunn', 'Hennessy X.O Collection by Florian Zumbrunn')],
                  [t('Lieu', 'Place'), t('Boutique Hennessy, Cognac', 'Hennessy Boutique, Cognac')],
                  [t('Montré à', 'Shown at'), t('VivaTech 2025, espace LVMH', 'VivaTech 2025, LVMH space')],
                  [t('Distinction', 'Award'), t('Lovie Awards 2025, Bronze et People’s Lovie, Best Art Direction (AI Apps and Experiences). Projet présenté par OKCC.', 'Lovie Awards 2025, Bronze and People’s Lovie, Best Art Direction (AI Apps and Experiences). Entered by OKCC.')],
                  [t('Équipe', 'Team'), t('OKCC (concept, direction artistique, production), Florian Zumbrunn (artiste), 7e Axe (robotique)', 'OKCC (concept, art direction, production), Florian Zumbrunn (artist), 7e Axe (robotics)')],
                  [t('Ma part', 'My part'), t('Visuels 3D des bouteilles, interface de la tablette', '3D bottle visuals, tablet interface')],
                ]}
              />
            </Rise>
          </div>
        </div>
      </section>

      <Next path="/hennessy" />
    </main>
  );
}
