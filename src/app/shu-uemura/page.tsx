'use client';

import { ReactNode } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import Header from '@/components/Header';
import { useT } from '@/components/i18n';
import { Bleed, Next } from '@/components/case/Kit';
import Parcours from './Parcours';
import '@/styles/globals.css';

const EASE = [0.22, 1, 0.36, 1] as const;
const WRAP = 'mx-auto w-full max-w-[1480px] px-2 md:px-3';

/** Un écran de l'appli, à son ratio et jamais plus large que son fichier (390 px). */
function Phone({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`relative w-full max-w-[300px] overflow-hidden rounded-[7%/3.3%] ${className}`} style={{ aspectRatio: '390/844' }}>
      <Image src={src} alt={alt} fill unoptimized sizes="300px" className="object-cover" />
    </div>
  );
}

function Rise({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8% 0px' }} transition={{ duration: 0.9, ease: EASE, delay }} className={className}>
      {children}
    </motion.div>
  );
}

function Scene({ name, title, children }: { name: string; title: string; children?: ReactNode }) {
  return (
    <Rise className="grid grid-cols-1 gap-x-3 md:grid-cols-12">
      <p className="text-[13px] opacity-55 md:col-span-12">{name}</p>
      <h2 className="mt-3 text-[30px] font-medium leading-[1.05] tracking-[-0.04em] [text-wrap:balance] md:col-span-8 md:text-[clamp(38px,3.5vw,68px)] md:leading-[1.02]">{title}</h2>
      {children && <div className="mt-5 max-w-[54ch] space-y-3 text-[15px] leading-[1.6] opacity-70 [text-wrap:pretty] md:col-span-5 md:text-[14px]">{children}</div>}
    </Rise>
  );
}

export default function Page() {
  const t = useT();
  const S = (f: string) => `/shu-flow-${f}.png`;

  const versions = [
    {
      k: t('Premier jet', 'First draft'),
      v: t('Les bases : un compte, une galerie de demandes, un chat neutre.', 'The groundwork: an account, a request gallery, a neutral chat.'),
      s: [['/shu-draft-login.png', t('Premier jet, connexion', 'First draft, login')], ['/shu-draft-requests.png', t('Premier jet, galerie de demandes', 'First draft, request gallery')], ['/shu-draft-chat.png', t('Premier jet, chat', 'First draft, chat')]],
    },
    {
      k: 'V1',
      v: t('La marque arrive : le rouge, le choix d’un mentor, l’analyse du visage. Mais l’ensemble reste générique.', 'The brand arrives: the red, choosing a mentor, face analysis. But the whole stays generic.'),
      s: [['/shu-v1-cover.png', t('V1, accueil', 'V1, welcome')], ['/shu-v1-mentor.png', t('V1, choix du mentor', 'V1, choosing a mentor')], ['/shu-v1-facemesh.png', t('V1, analyse du visage', 'V1, face analysis')]],
    },
    {
      k: t('Version finale', 'Final version'),
      v: t('Elle s’appuie sur le savoir-faire de la maison : ses propres mesures du visage, des décors en béton dans l’esprit de Tokyo, des tutoriels liés aux produits.', 'It builds on the house’s craft: its own face measurements, concrete settings in a Tokyo spirit, product-linked tutorials.'),
      s: [[S('01-cover'), t('Version finale, accueil', 'Final version, welcome')], [S('02-select-haruto'), t('Version finale, choix du mentor', 'Final version, choosing a mentor')], [S('05-face-scan'), t('Version finale, analyse du visage', 'Final version, face analysis')]],
    },
  ];

  const film = [
    { n: 1, d: t('La cliente choisit son mentor.', 'The client picks her mentor.') },
    { n: 2, d: t('Le mentor apparaît et engage la conversation.', 'The mentor appears and starts the conversation.') },
    { n: 3, d: t('Les mesures Shu Uemura se dessinent sur le visage.', 'Shu Uemura’s measurements are drawn on the face.') },
    { n: 4, d: t('Les trois mentors accompagnent des milliers de clientes.', 'The three mentors guide thousands of clients.') },
  ];

  return (
    <main className="relative !block min-h-screen w-full !overflow-visible bg-white font-sans text-[#0a0a0a] [scroll-snap-type:none]">
      <Header crumb="Shu Uemura AI:tutor" />

      {/* ── OUVERTURE ─────────────────────────────────────────────────────────── */}
      <div className={`${WRAP} pt-28 md:pt-[22vh]`}>
        <div className="grid grid-cols-1 gap-x-3 gap-y-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <p className="text-[13px] text-black/55">{t('2025 · OKCC · Application mobile', '2025 · OKCC · Mobile app')}</p>
            <h1 className="mt-3 text-[52px] font-medium leading-[0.86] tracking-[-0.055em] md:text-[clamp(84px,8.2vw,152px)]">
              Shu Uemura <span className="block text-black/[0.32]">AI:tutor</span>
            </h1>
          </div>
          <p className="max-w-[26ch] text-[20px] font-medium leading-[1.14] tracking-[-0.03em] md:col-span-4 md:col-start-9 md:pb-2 md:text-[clamp(22px,1.9vw,32px)]">
            {t('Un coach maquillage sur mobile, qui lit le visage de la cliente et lui montre le geste, produit par produit.', 'A mobile make-up coach that reads the client’s face and shows her the technique, product by product.')}
          </p>
        </div>
      </div>

      <div className="mt-12 md:mt-[9vh]">
        <Bleed
          src="/shu-cover-v7.jpg"
          alt={t('Une main tient un pinceau Shu Uemura et l’iPhone, ouvert sur l’analyse du visage', 'A hand holds a Shu Uemura brush and the iPhone, open on the face analysis')}
          aspect="2400/1500"
          mobileAspect="4/5"
          position="50% 80%"
          priority
          bg="#ffffff"
        />
      </div>

      <div className={`${WRAP} pb-28 md:pb-[20vh]`}>
        <div className="mt-10 grid grid-cols-1 gap-x-3 gap-y-8 md:mt-[9vh] md:grid-cols-12">
          {[
            { k: t('La demande', 'The brief'), v: t('Shu Uemura voulait aider ses clientes à choisir et à appliquer leurs produits, avec un coach personnel sur leur téléphone.', 'Shu Uemura wanted to help its clients choose and apply their products, with a personal coach on their phone.') },
            { k: t('Ce que j’ai fait', 'What I did'), v: t('Tous les écrans de l’appli, en trois itérations avec le client. Et un film en IA pour présenter le concept au CEO, avant le développement.', 'Every screen of the app, over three iterations with the client. And an AI film to present the concept to the CEO, before development.') },
            { k: t('Le parti pris', 'The stance'), v: t('Un mentor, pas un chatbot : l’appli mesure le visage avec les repères de la maison, puis montre le geste.', 'A mentor, not a chatbot: the app measures the face with the house’s landmarks, then shows the technique.') },
          ].map((x) => (
            <div key={x.k} className="border-t border-black/15 pt-3 md:col-span-4">
              <p className="text-[13px] text-black/55">{x.k}</p>
              <p className="mt-2 max-w-[38ch] text-[17px] font-medium leading-[1.3] tracking-[-0.015em] [text-wrap:pretty] md:text-[18px]">{x.v}</p>
            </div>
          ))}
        </div>
        <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-2 text-[13px] text-black/55">
          {[
            [t('Contexte', 'Context'), t('Projet client, chez OKCC', 'Client project, at OKCC')],
            [t('Rôle', 'Role'), t('UI design, film de présentation en IA', 'UI design, AI concept film')],
            [t('Outils', 'Tools'), 'Figma, Runway, Kling'],
            [t('Issue', 'Outcome'), t('Concept bien reçu, projet livré', 'Concept well received, project delivered')],
          ].map(([k, v]) => (
            <div key={k} className="flex gap-2">
              <dt>{k}</dt>
              <dd className="text-[#0a0a0a]">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* ── LE PARCOURS ───────────────────────────────────────────────────────── */}
      <Parcours />

      {/* ── LE VISAGE ─────────────────────────────────────────────────────────── */}
      <section className="bg-[#dcdee3] py-28 md:py-[20vh]">
        <div className={WRAP}>
          <Scene name={t('Le moment clé', 'The key moment')} title={t('L’appli lit le visage, puis montre le geste.', 'The app reads the face, then shows the technique.')}>
            <p>{t('Les mesures sont celles de la maison. La forme de sourcil recommandée en découle, et le tutoriel se déroule ensuite sur le visage de la cliente, avec le produit Shu Uemura à utiliser à chaque étape.', 'The measurements are the house’s own. The recommended brow shape follows from them, and the tutorial then plays out on the client’s face, with the Shu Uemura product to use at each step.')}</p>
          </Scene>
          <div className="mt-14 grid grid-cols-3 gap-x-3 md:mt-[11vh] md:grid-cols-12">
            {[
              { f: '05-face-scan', k: t('Les mesures', 'The measurements'), cls: 'md:col-span-3 md:col-start-2' },
              { f: '06-brow-shape', k: t('La forme', 'The shape'), cls: 'md:col-span-3 md:mt-[9vh]' },
              { f: '07-pencil', k: t('Le geste', 'The technique'), cls: 'md:col-span-3 md:mt-[18vh]' },
            ].map((s, i) => (
              <Rise key={s.f} delay={i * 0.08} className={s.cls}>
                <figure>
                  <Phone src={S(s.f)} alt={`Shu Uemura AI:tutor — ${s.k}`} className="shadow-[0_40px_70px_-36px_rgba(20,24,34,.55)]" />
                  <figcaption className="mt-3 text-[13px]">
                    <span className="mr-2 tabular-nums text-black/45">0{i + 1}</span>
                    {s.k}
                  </figcaption>
                </figure>
              </Rise>
            ))}
          </div>
        </div>
      </section>

      {/* ── TROIS VERSIONS ────────────────────────────────────────────────────── */}
      <section className="py-28 md:py-[20vh]">
        <div className={WRAP}>
          <Scene name={t('Trois itérations avec le client', 'Three iterations with the client')} title={t('D’une appli générique à une appli Shu Uemura.', 'From a generic app to a Shu Uemura one.')} />
          <div className="mt-14 md:mt-[11vh]">
            {versions.map((v, r) => (
              <Rise key={v.k} className="grid grid-cols-1 gap-x-3 gap-y-5 border-t border-black/15 py-6 md:grid-cols-12 md:py-8">
                <div className="md:col-span-4">
                  <p className={`text-[24px] font-medium leading-[1.08] tracking-[-0.035em] md:text-[clamp(26px,2.4vw,44px)] ${r < 2 ? 'text-black/[0.38]' : ''}`}>{v.k}</p>
                  <p className="mt-3 max-w-[36ch] text-[15px] leading-[1.55] text-black/70 md:text-[14px]">{v.v}</p>
                </div>
                <div className="grid grid-cols-3 gap-x-3 md:col-span-6 md:col-start-6">
                  {v.s.map(([src, alt]) => (
                    <Phone key={src} src={src} alt={alt} className={r < 2 ? 'max-w-[190px] border border-black/10' : 'shadow-[0_30px_60px_-34px_rgba(0,0,0,.5)]'} />
                  ))}
                </div>
              </Rise>
            ))}
          </div>
        </div>
      </section>

      {/* ── LE FILM ───────────────────────────────────────────────────────────── */}
      <section className="bg-[#0b0c0e] py-28 text-white md:py-[20vh]">
        <div className={WRAP}>
          <Scene name={t('Le film de présentation', 'The concept film')} title={t('Avant le développement, un film pour faire exister le concept.', 'Before development, a film to make the concept exist.')}>
            <p>{t('Je l’ai écrit et réalisé en IA, avec Runway et Kling, pour présenter AI:tutor au CEO de Shu Uemura. Il part du geste d’un maquilleur de la maison et arrive aux mentors virtuels.', 'I wrote and made it with AI, using Runway and Kling, to present AI:tutor to Shu Uemura’s CEO. It starts from a house make-up artist’s gesture and ends with the virtual mentors.')}</p>
          </Scene>
          <div className="mt-14 grid grid-cols-1 gap-x-3 gap-y-10 sm:grid-cols-2 md:mt-[11vh] md:grid-cols-12 md:gap-y-[9vh]">
            {film.map((f, i) => (
              <Rise key={f.n} delay={(i % 2) * 0.08} className={['md:col-span-5', 'md:col-span-5 md:col-start-8 md:mt-[9vh]', 'md:col-span-5 md:col-start-2', 'md:col-span-5 md:col-start-8 md:mt-[9vh]'][i]}>
                <figure className="max-w-[540px]">
                  <Image src={`/shu-sb-${f.n}.jpg`} alt={f.d} width={540} height={292} sizes="(max-width: 640px) 100vw, 540px" className="block h-auto w-full" />
                  <figcaption className="mt-3 text-[13px]">
                    <span className="mr-2 tabular-nums text-white/45">0{f.n}</span>
                    {f.d}
                  </figcaption>
                </figure>
              </Rise>
            ))}
          </div>
          <p className="mt-16 max-w-[62ch] text-[13px] text-white/45 md:mt-[11vh]">
            {t('Quatre images tirées du film. Les écrans de cette page sont ceux livrés en 2025, montrés à leur taille d’origine ; la photographie d’ouverture est une mise en scène réalisée pour ce portfolio.', 'Four stills from the film. The screens on this page are those delivered in 2025, shown at their original size; the opening photograph is a staging made for this portfolio.')}
          </p>
        </div>
      </section>

      <Next path="/shu-uemura" />
    </main>
  );
}
