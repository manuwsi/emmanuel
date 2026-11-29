'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ProjectPage, Media, Chapter, Summary } from '@/components/project/ProjectPage';
import { useT } from '@/components/i18n';
import styles from './elan.module.css';

type T = <V,>(fr: V, en: V) => V;

const problems = (t: T) => [
  {
    when: t('Avant', 'Before'),
    title: t('Programmer une séance', 'Setting up a session'),
    text: t(
      'Sur la montre, créer une séance d’intervalles demande de traverser plusieurs écrans de réglages.',
      'On the watch, building an interval session means going through several settings screens.'
    ),
  },
  {
    when: t('Pendant', 'During'),
    title: t('Lire en courant', 'Reading while running'),
    text: t(
      'Les écrans de données affichent plusieurs champs de même importance. Le coup d’œil devient une lecture.',
      'Data screens show several fields of equal weight. A glance turns into reading.'
    ),
  },
  {
    when: t('Après', 'After'),
    title: t('Savoir si c’était réussi', 'Knowing if it went well'),
    text: t(
      'Le résumé liste les tours et les moyennes. La réponse à « ai-je tenu ma séance ? » reste à déduire.',
      'The summary lists laps and averages. The answer to “did I hold my session?” is left to work out.'
    ),
  },
];

const glance = (t: T) => [
  {
    time: t('0,2 s', '0.2 s'),
    title: t('La teinte', 'The tint'),
    text: t(
      'Vu du coin de l’œil : effort, récupération ou hors cible.',
      'Seen from the corner of the eye: effort, recovery or off target.'
    ),
  },
  {
    time: t('0,5 s', '0.5 s'),
    title: t('Le mot', 'The word'),
    text: t(
      'Effort, Récup, Trop vite. Toujours au même endroit, il confirme la teinte.',
      'Effort, Recovery, Too fast. Always in the same place, it confirms the tint.'
    ),
  },
  {
    time: t('1 s', '1 s'),
    title: t('Le chiffre', 'The number'),
    text: t(
      'Un seul chiffre, le plus grand possible : ce qu’il reste à faire.',
      'A single number, as large as possible: what is left to do.'
    ),
  },
];

const layers = (t: T) => [
  { n: '04', title: t('Le chiffre', 'The number'), text: t('Ce qu’il reste à faire.', 'What is left to do.') },
  { n: '03', title: t('L’anneau de points', 'The ring of dots'), text: t('L’avancement dans la répétition.', 'Progress through the rep.') },
  { n: '02', title: t('La trame', 'The dot field'), text: t('L’intensité : elle monte avec l’effort.', 'Intensity: it rises with effort.') },
  { n: '01', title: t('Le verre teinté', 'The tinted glass'), text: t('L’état : effort, récupération, hors cible.', 'The state: effort, recovery, off target.') },
];

const screens = (t: T) => [
  { f: '01-jour', name: t('Séance du jour', 'Today’s session') },
  { f: '02-pret', name: t('Prêt', 'Ready') },
  { f: '03-echauf', name: t('Échauffement', 'Warm-up') },
  { f: '04-effort', name: t('Effort', 'Effort') },
  { f: '05-vite', name: t('Trop vite', 'Too fast') },
  { f: '06-lent', name: t('Trop lent', 'Too slow') },
  { f: '07-fin', name: t('Fin d’effort', 'End of effort') },
  { f: '08-chrecup', name: t('Changement : récup', 'Switch: recovery') },
  { f: '09-recup', name: t('Récupération', 'Recovery') },
  { f: '10-finrecup', name: t('Fin de récup', 'End of recovery') },
  { f: '11-go', name: t('Changement : effort', 'Switch: effort') },
  { f: '12-derniere', name: t('Dernière répétition', 'Last rep') },
  { f: '13-pause', name: t('Pause', 'Pause') },
  { f: '14-gps', name: t('GPS faible', 'Weak GPS') },
  { f: '15-calme', name: t('Retour au calme', 'Cool-down') },
  { f: '16-resume', name: t('Résumé', 'Summary') },
  { f: '17-coeur', name: t('Option : récup au cœur', 'Option: heart-rate recovery') },
];

const drawings = (t: T) => [
  {
    key: 'empreinte',
    where: t('Résumé · iPhone', 'Summary · iPhone'),
    title: t('L’empreinte de la séance', 'The session’s fingerprint'),
    text: t(
      'Un anneau par tour, huit en tout. Plus le point est gros, plus l’allure était rapide. On voit tout de suite que le premier tour est parti trop vite.',
      'One ring per lap, eight in all. The bigger the dot, the faster the pace. You can see right away that the first lap started too fast.'
    ),
  },
  {
    key: 'coeur',
    where: t('Option · montre', 'Option · watch'),
    title: t('La récupération au cœur', 'Recovery by heart rate'),
    text: t(
      'Le cœur se vide quand le pouls redescend. Quand il est vide, on repart : la récupération dépend du coureur, pas du chronomètre.',
      'The heart empties as the pulse comes down. When it is empty, you go again: recovery depends on the runner, not on the stopwatch.'
    ),
  },
  {
    key: 'foulee',
    where: t('Résumé · iPhone', 'Summary · iPhone'),
    title: t('La foulée', 'The stride'),
    text: t(
      'L’écart entre deux appuis, déduit de l’allure et de la cadence. Il raccourcit quand la fatigue arrive.',
      'The gap between two footfalls, derived from pace and cadence. It shortens as fatigue sets in.'
    ),
  },
  {
    key: 'ondes',
    where: t('Pendant · montre', 'During · watch'),
    title: t('Les vibrations', 'The vibrations'),
    text: t(
      'Chaque signal a sa forme : trois ondes serrées, une onde large, deux ondes décalées.',
      'Each signal has its own shape: three tight waves, one wide wave, two offset waves.'
    ),
  },
];

const phoneScreens = (t: T) => [
  { f: 'accueil', h: 1688, name: t('Accueil', 'Home') },
  { f: 'creer', h: 1688, name: t('Ajuster la séance', 'Adjust the session') },
  { f: 'envoyee', h: 1688, name: t('Sur la montre', 'On the watch') },
  { f: 'progression', h: 1688, name: t('Progression', 'Progress') },
  { f: 'resume', h: 3120, name: t('Résumé, écran complet', 'Summary, full screen') },
];

/** Partition des vibrations sur une répétition, puis sa récupération. */
function HapticScore({ t }: { t: T }) {
  const y = 92;
  const dotsLine = Array.from({ length: 95 }, (_, i) => 30 + i * 10);
  const short = (x: number, n: number, hollow = false) =>
    Array.from({ length: n }, (_, i) => (
      <circle key={`${x}-${i}`} cx={x + i * 16} cy={y - 30} r={6} fill={hollow ? 'none' : '#0a0a0a'} stroke="#0a0a0a" strokeWidth={1.5} />
    ));
  const long = (x: number) => <rect x={x - 17} y={y - 37} width={34} height={14} rx={7} fill="#0a0a0a" />;
  const label = (x: number, a: string, b: string, anchor: 'start' | 'middle' | 'end' = 'middle') => (
    <>
      <text x={x} y={y + 34} textAnchor={anchor} fontSize={15} fontWeight={500} fill="#0a0a0a">{a}</text>
      <text x={x} y={y + 55} textAnchor={anchor} fontSize={13} fill="#0a0a0a" fillOpacity={0.5}>{b}</text>
    </>
  );
  return (
    <svg
      viewBox="0 0 1000 200"
      className="w-full h-auto min-w-[640px]"
      role="img"
      aria-label={t('Partition des vibrations : une longue au départ, deux rapides hors cible, trois courtes avant chaque changement.', 'Vibration score: one long at the start, two quick ones off target, three short ones before each change.')}
    >
      {dotsLine.map((x) => (
        <circle key={x} cx={x} cy={y} r={1.6} fill="#0a0a0a" fillOpacity={0.4} />
      ))}
      {long(40)}
      {label(30, 'Go', t('1 longue', '1 long'), 'start')}
      {short(232, 2, true)}
      {label(240, t('Hors cible', 'Off target'), t('2 rapides, si besoin', '2 quick, if needed'))}
      {short(504, 3)}
      {label(520, t('50 m avant', '50 m before'), t('3 courtes', '3 short'))}
      {long(620)}
      {label(620, t('Récup', 'Recovery'), t('1 longue', '1 long'))}
      {short(864, 3)}
      {label(880, t('5 s avant', '5 s before'), t('3 courtes', '3 short'))}
      {long(960)}
      {label(970, 'Go', t('1 longue', '1 long'), 'end')}
      <line x1={30} y1={y + 74} x2={612} y2={y + 74} stroke="#0a0a0a" strokeWidth={2} />
      <line x1={628} y1={y + 74} x2={970} y2={y + 74} stroke="#0a0a0a" strokeOpacity={0.35} strokeWidth={2} />
      <text x={30} y={y + 96} fontSize={13} fill="#0a0a0a" fillOpacity={0.5}>{t('Effort · 400 m', 'Effort · 400 m')}</text>
      <text x={628} y={y + 96} fontSize={13} fill="#0a0a0a" fillOpacity={0.5}>{t('Récupération · 1:00', 'Recovery · 1:00')}</text>
    </svg>
  );
}


const H = 'text-[22px] font-medium leading-[1.14] tracking-[-0.03em] md:text-[clamp(26px,1.7vw,42px)] md:leading-[1.1]';

/** A watch screen, never larger than its pixels. */
function Watch({ f, name, t, size = 'm' }: { f: string; name: string; t: T; size?: 's' | 'm' | 'l' }) {
  return (
    <figure className={size === 'l' ? styles.wL : size === 's' ? styles.wS : styles.wM}>
      <Image src={`/elan/w/${f}.webp`} alt={t(`Écran de montre : ${name}`, `Watch screen: ${name}`)} width={440} height={440} sizes="(max-width: 768px) 44vw, 300px" className="block h-auto w-full" />
      <figcaption className="mt-2 text-[12px] leading-snug text-current opacity-60 md:text-[13px]">{name}</figcaption>
    </figure>
  );
}

/** The eight repetitions, as the watch counts them: where we are in the session. */
function Laps({ at, label }: { at: number; label: string }) {
  return (
    <span className="flex items-center gap-[5px]" role="img" aria-label={label}>
      {Array.from({ length: 8 }, (_, i) => (
        <i key={i} className="block h-[7px] w-[7px] rounded-full" style={{ background: 'currentColor', opacity: i < at ? 1 : 0.18 }} />
      ))}
    </span>
  );
}

/**
 * One phase of the session. Its ground takes the faintest tint of the glass in that state, its figure is the one the
 * watch shows at that moment, and the room it is given follows the effort: tight when it is hard, open when it eases.
 */
function Phase({ tone, air, lap, lapLabel, word, figure, unit, title, text, flip = false, children }: { tone: 'plain' | 'effort' | 'fast' | 'rest'; air: 'tight' | 'open' | 'wide'; lap: number; lapLabel: string; word: string; figure: string; unit?: string; title: string; text: React.ReactNode; flip?: boolean; children: React.ReactNode }) {
  return (
    <section className={`fine-wide ${styles.phase}`} data-tone={tone} data-air={air}>
      <div className={styles.phaseGrid}>
        <div className={`${styles.phaseSay} ${flip ? styles.flip : ''}`}>
          <p className="flex items-center gap-3 text-[13px] leading-none">
            <Laps at={lap} label={lapLabel} />
            <span className="uppercase tracking-[0.08em]">{word}</span>
          </p>
          <p className={styles.figure} aria-hidden>
            {figure}
            {unit && <small>{unit}</small>}
          </p>
          <h3 className={`${H} max-w-[18ch]`}>{title}</h3>
          <div className="mt-4 max-w-[440px] text-[14px] leading-[1.6] opacity-70 md:text-[13px]">{text}</div>
        </div>
        <div className={`${styles.phaseShow} ${flip ? styles.flipShow : ''}`}>{children}</div>
      </div>
    </section>
  );
}

/**
 * The read in three beats, played at its real speed: the tint at 0.2 s, the word at 0.5 s, the figure at 1 s.
 * It plays once when reached, and again on a press.
 */
function Glance({ t }: { t: T }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [run, setRun] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setRun(1);
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const beats = [
    ['0,2 s', t('La teinte', 'The tint')],
    ['0,5 s', t('Le mot', 'The word')],
    ['1 s', t('Le chiffre', 'The figure')],
  ];
  return (
    <button ref={ref} type="button" onClick={() => setRun((n) => n + 1)} className={styles.glance} aria-label={t('Rejouer la lecture en trois temps : la teinte, le mot, le chiffre', 'Replay the three-beat read: tint, word, figure')}>
      <span key={run} className={styles.glanceRun} data-run={run ? '' : undefined}>
        <span className={styles.face}>
          <span className={styles.gTint} />
          <span className={styles.gWord}>Effort · 4/8</span>
          <span className={styles.gNum}>
            320<small>m</small>
          </span>
        </span>
        <span className={styles.beats}>
          {beats.map(([time, name]) => (
            <span key={time} className={styles.beat}>
              <span className="tabular-nums">{t(time, time.replace(',', '.'))}</span>
              <span className="opacity-60">{name}</span>
            </span>
          ))}
        </span>
      </span>
      <span className="mt-3 block text-left text-[12px] leading-snug text-black/55 md:text-[13px]">{t('À vitesse réelle. Appuyer pour rejouer.', 'At real speed. Press to replay.')}</span>
    </button>
  );
}

/** A render made for the whole window, on the exact ground of its phase; a portrait framing on a phone. */
function Wide({ name, alt, ground, note, dark = false }: { name: string; alt: string; ground: string; note?: React.ReactNode; dark?: boolean }) {
  return (
    <figure className={`fine-wide ${styles.wide}`} style={{ background: ground, color: dark ? '#e9e7e2' : '#0a0a0a' }}>
      <Image src={`/elan/${name}.jpg`} alt={alt} width={3840} height={2160} sizes="100vw" quality={90} className="hidden h-auto w-full md:block" />
      <Image src={`/elan/${name}-portrait.jpg`} alt="" width={1620} height={2160} sizes="100vw" quality={88} className="block h-auto w-full md:hidden" />
      {note && <figcaption className={styles.wideCap}>{note}</figcaption>}
    </figure>
  );
}

function Caption({ children }: { children: React.ReactNode }) {
  return <span className="block text-[13px] text-black/55">{children}</span>;
}

export default function Page() {
  const t = useT();
  const W = Object.fromEntries(screens(t).map((x) => [x.f, x.name])) as Record<string, string>;

  return (
    <ProjectPage
      className={styles.page}
      title="Élan"
      subtitle={t(
        'Une appli de fractionné qu’on lit d’un coup d’œil. Concept pour montre et iPhone.',
        'An interval-training app you read at a glance. A concept for watch and iPhone.'
      )}
      meta={{
        year: '2026',
        context: t('Projet personnel, concept', 'Personal project, concept'),
        role: t('Recherche, concept, UX/UI, direction artistique, 3D', 'Research, concept, UX/UI, art direction, 3D'),
        tools: 'Figma, Blender, Claude',
      }}
      hero={
        <div className="space-y-8 md:space-y-10">
          <Media
          src="/elan/hero.jpg"
          alt={t(
            'Rendu 3D de la montre : écran d’effort, 320 mètres restants, allure 4:02 au kilomètre',
            '3D render of the watch: effort screen, 320 metres left, pace 4:02 per kilometre'
          )}
          width={2000}
          height={1250}
          priority
        />
          <Summary
            items={[
              { k: t('Le problème', 'The problem'), v: t('Pour les coureurs qui font du fractionné seuls : en plein effort, un coup d’œil dure une seconde, et les montres affichent tout à la fois.', 'For runners who do intervals on their own: mid-effort, a glance lasts a second, and watches show everything at once.') },
              { k: t('Ce que j’ai conçu', 'What I designed'), v: t('Une appli montre et iPhone : préparer la séance d’un geste, une seule information par écran en courant, un verdict à la fin.', 'A watch and iPhone app: set up the session in one gesture, one piece of information per screen while running, a verdict at the end.') },
              { k: t('Le parti pris', 'The stance'), v: t('Une lecture en trois temps, la teinte, le mot, le chiffre : on sait où on en est avant même de lire.', 'A three-step read, tint, word, figure: you know where you are before you even read.') },
            ]}
          />
        </div>
      }
      intro={t(
        <>
          <p className="text-black/60">Projet personnel. Un premier échange avec un coureur a orienté les choix ; le test sur piste est la prochaine étape.</p>
        </>,
        <>
          <p className="text-black/60">Personal project. A first conversation with a runner shaped the choices; the track test is the next step.</p>
        </>
      )}
    >


      {/* PROBLEM */}
      <Chapter n={1} title={t('Le problème', 'The problem')} lede={t('Trois questions, une seconde pour y répondre.', 'Three questions, one second to answer them.')}>
        <p>
          {t('En fractionné, on se pose trois questions : où j’en suis, suis-je à la bonne allure, quand ça change. Les montres de sport, elles, affichent tout en même temps.', 'In interval training you ask three questions: where am I, am I on pace, when does it change. Sports watches show everything at once.')}
        </p>
        <p>
          {t('J’ai comparé Garmin, Apple Watch, Runna et Strava. Un premier échange avec un coureur qui pratique le fractionné a confirmé l’essentiel : en courant, il ne regarde que la distance restante et l’allure.', 'I compared Garmin, Apple Watch, Runna and Strava. A first conversation with a runner who does intervals confirmed the essentials: while running, he only looks at distance left and pace.')}
        </p>
      </Chapter>
      <ol className="fine-r grid grid-cols-1 md:grid-cols-3 gap-px bg-black/15 border border-black/15">
        {problems(t).map((p) => (
          <li key={p.title} className="bg-white p-6 md:p-8 flex flex-col gap-4">
            <span className="text-[13px] text-black/55">{p.when}</span>
            <h4 className="font-medium">{p.title}</h4>
            <p className="text-sm text-black/60 leading-relaxed">{p.text}</p>
          </li>
        ))}
      </ol>

      {/* THE PRINCIPLE, before the run: what the eye does in one second, and how the screen is built for it */}
      <Chapter n={3} title={t('Le principe', 'The principle')} lede={t('Une lecture en trois temps : la teinte, le mot, le chiffre.', 'A three-step read: tint, word, figure.')}>
        <p>
          {t('En une seconde, on lit une partie d’écran, toujours dans le même ordre. La montre est conçue pour cette lecture en trois temps.', 'In one second you read part of a screen, always in the same order. The watch is built for that three-step reading.')}
        </p>
      </Chapter>
      <div className="fine-r space-y-3">
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-px bg-black/15 border border-black/15">
          {glance(t).map((g) => (
            <li key={g.title} className="bg-white p-6 md:p-8 flex flex-col gap-3">
              <span className="text-[15vw] font-medium leading-[0.88] tracking-[-0.05em] md:text-[clamp(48px,5vw,128px)]">{g.time}</span>
              <h4 className="pt-3 font-medium">{g.title}</h4>
              <p className="text-sm text-black/60 leading-relaxed">{g.text}</p>
            </li>
          ))}
        </ol>
        <Caption>
          {t(
            'Durées cibles, fixées comme objectif de conception.',
            'Target durations, set as a design goal.'
          )}
        </Caption>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-px bg-black/15 border border-black/15">
        <div className="md:col-span-7 bg-[#0c0d0f]">
          <video
            className="w-full h-auto block"
            poster="/elan/explode.jpg"
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            aria-label={t(
              'Vue éclatée en 3D de l’écran : boîtier et verre teinté, trame de points, anneau de progression, chiffres, verre de protection',
              'Exploded 3D view of the screen: case and tinted glass, dot field, progress ring, numbers, cover glass'
            )}
          >
            <source src="/elan/explode.mp4" type="video/mp4" />
          </video>
        </div>
        <div className="md:col-span-5 bg-white p-6 md:p-8 flex flex-col justify-between gap-10">
          <div className="space-y-4">
            <span className="text-[13px] text-black/55">{t('Vue éclatée', 'Exploded view')}</span>
            <h4 className="font-medium">
              {t('Un écran, quatre couches, une information par couche.', 'One screen, four layers, one piece of information per layer.')}
            </h4>
          </div>
          <ol className="divide-y divide-black/15 border-t border-black/15">
            {layers(t).map((l) => (
              <li key={l.n} className="grid grid-cols-[3rem_1fr] gap-2 py-4">
                <span className="text-[13px] text-black/55 pt-0.5">{l.n}</span>
                <div className="space-y-1">
                  <h5 className="font-medium">{l.title}</h5>
                  <p className="text-sm text-black/60 leading-relaxed">{l.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* THE SESSION — the case is told as one run: prepared, started, held, pushed too far, eased, judged.
          Each phase takes the tint of the glass in that state and the room the effort leaves. */}
      <Chapter n={4} title={t('La séance', 'The session')} lede={t('Huit fois 400 mètres, une minute de récupération. Un écran, une question.', 'Eight times 400 metres, one minute of recovery. One screen, one question.')}>
        <p>{t('Le téléphone prépare et relit. La montre ne garde que ce qui se lit en courant : seize écrans et une option, dans l’ordre où on les rencontre.', 'The phone prepares and reviews. The watch only keeps what can be read while running: sixteen screens and one option, in the order you meet them.')}</p>
      </Chapter>
      <Media
        src="/elan/trio.jpg"
        alt={t(
          'Rendu 3D de trois montres : récupération, effort, trop vite',
          '3D render of three watches: recovery, effort, too fast'
        )}
        width={1700}
        height={956}
      />

      {/* the whole session at once, as the light of the screen would trace it: the rhythm of the page that follows */}
      <figure className={`fine-wide ${styles.trace}`}>
        <Image src="/elan/seance.jpg" alt={t('Tracé lumineux d’une séance : huit salves serrées pour les efforts, sept ondes lentes pour les récupérations, la cinquième salve rosée et plus haute', 'Light trace of a session: eight tight bursts for the efforts, seven slow waves for the recoveries, the fifth burst rose and taller')} width={3840} height={1180} sizes="100vw" quality={90} className="hidden h-auto w-full md:block" />
        <Image src="/elan/seance-portrait.jpg" alt="" width={1620} height={3000} sizes="100vw" quality={88} className="block h-auto w-full md:hidden" />
        <div className={styles.traceLaps} aria-hidden>
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} style={{ gridColumn: 2 * i + 1 }} data-fast={i === 4 ? '' : undefined}>
              {i + 1}
              {i === 4 && <em>{t('trop vite', 'too fast')}</em>}
            </span>
          ))}
        </div>
        <figcaption className={styles.traceCap}>
          <span className="opacity-60">{t('Image de concept · tracé simulé.', 'Concept image · simulated trace.')}</span> {t('Une séance entière, comme une pose longue de l’écran au poignet : huit efforts, sept récupérations, la cinquième répétition partie trop vite.', 'A whole session, like a long exposure of the screen on the wrist: eight efforts, seven recoveries, the fifth repetition gone too fast.')}
        </figcaption>
      </figure>

      <Phase tone="plain" air="open" lap={0} lapLabel={t('Avant la première répétition', 'Before the first repetition')} word={t('Avant · iPhone', 'Before · iPhone')} figure="8 × 400" unit="m" title={t('La séance d’hier est déjà là.', 'Yesterday’s session is already there.')} text={<p>{t('On l’ajuste d’un geste, une répétition de plus ou cinq secondes plus vite, puis on l’envoie à la montre. La séance s’écrit comme une phrase : on touche une valeur pour la modifier.', 'You adjust it in one gesture, one more repetition or five seconds faster, then send it to the watch. The session is written like a sentence: touch a value to change it.')}</p>}>
        <div className={styles.phonesRow}>
          {phoneScreens(t).slice(0, 3).map((p) => (
            <figure key={p.f}>
              <Image src={`/elan/p/${p.f}.webp`} alt={t(`Écran iPhone : ${p.name}`, `iPhone screen: ${p.name}`)} width={780} height={p.h} sizes="(max-width: 768px) 60vw, 320px" className="block h-auto w-full border border-black/10" />
              <figcaption className="mt-2 text-[12px] leading-snug text-black/60 md:text-[13px]">{p.name}</figcaption>
            </figure>
          ))}
        </div>
      </Phase>

      <Phase flip tone="effort" air="open" lap={1} lapLabel={t('Première répétition sur huit', 'First repetition of eight')} word={t('Départ', 'Start')} figure="Go" title={t('Au départ, une seconde suffit.', 'At the start, one second is enough.')} text={<p>{t('La teinte dit l’état avant qu’on lise. Le mot la confirme, toujours au même endroit. Le chiffre arrive en dernier : ce qu’il reste à faire.', 'The tint gives the state before you read. The word confirms it, always in the same place. The figure comes last: what is left to do.')}</p>}>
        <div className={styles.startRow}>
          <Glance t={t} />
          <div className={styles.watchRow}>
            {['01-jour', '02-pret', '03-echauf', '11-go'].map((f) => (
              <Watch key={f} f={f} name={W[f]} t={t} size="s" />
            ))}
          </div>
        </div>
      </Phase>

      <Phase tone="effort" air="tight" lap={4} lapLabel={t('Quatrième répétition sur huit', 'Fourth repetition of eight')} word={t('Effort · 4/8', 'Effort · 4/8')} figure="320" unit="m" title={t('En plein effort, un seul chiffre.', 'Mid-effort, a single figure.')} text={<p>{t('La distance restante, le plus grand possible. L’anneau de points avance avec la répétition ; rien d’autre ne demande à être lu.', 'The distance left, as large as possible. The ring of dots advances with the repetition; nothing else asks to be read.')}</p>}>
        <div className={styles.effortRow}>
          <Watch f="04-effort" name={W['04-effort']} t={t} size="l" />
          <div className={styles.watchRow}>
            {['07-fin', '12-derniere', '14-gps'].map((f) => (
              <Watch key={f} f={f} name={W[f]} t={t} size="s" />
            ))}
          </div>
        </div>
      </Phase>
      <Wide name="r-effort" ground="#f3f3f1" alt={t('Rendu 3D, très gros plan : le verre vu en angle rasant, le chiffre 320 domine, la trame de points au premier plan', '3D render, extreme close-up: the glass at a grazing angle, the figure 320 dominates, the field of dots in the foreground')} note={<span className="opacity-60">{t('Rendu 3D.', '3D render.')}</span>} />

      {/* too fast: the one dark room of the page. The film of a session, then the moment the glass turns rose */}
      <Phase flip tone="fast" air="tight" lap={5} lapLabel={t('Cinquième répétition sur huit', 'Fifth repetition of eight')} word={t('Trop vite', 'Too fast')} figure="3:48" unit="/km" title={t('Trop vite : le verre rosit, le mot dit quoi faire.', 'Too fast: the glass turns rose, the word says what to do.')} text={<p>{t('« Ralentis », « Accélère » : une consigne plutôt qu’un constat. La couleur n’est jamais seule à porter l’information, le mot la répète toujours.', '“Slow down”, “Speed up”: an instruction rather than a statement. Colour never carries the information alone, the word always repeats it.')}</p>}>
        <div className={styles.watchRow}>
          {['05-vite', '06-lent'].map((f) => (
            <Watch key={f} f={f} name={W[f]} t={t} size="m" />
          ))}
        </div>
      </Phase>
      <Wide dark name="r-night" ground="#030303" alt={t('Rendu 3D de nuit : l’écran rosé affiche « Trop vite, 3:48 /km, ralentis », sa lumière laisse une traînée le long du balancement du bras', '3D night render: the rose screen reads “Trop vite, 3:48 /km, ralentis”, its light leaves a trail along the swing of the arm')} note={<><span className="opacity-60">{t('Rendu 3D · la traînée est simulée.', '3D render · the trail is simulated.')}</span> {t('La lumière de l’écran, étirée par le balancement du bras.', 'The light of the screen, drawn out by the swing of the arm.')}</>} />
      <div className={`fine-wide ${styles.night}`}>
        <div className={styles.nightFilm}>
          <Media video src="/motion/elan-interval.mp4" width={1920} height={1080} alt={t('Animation : trois montres passent d’un écran de séance au suivant, décalées', 'Animation: three watches move from one session screen to the next, out of step')} />
        </div>
      </div>

      {/* recovery: the page lets go as well */}
      <Chapter title={t('Sans regarder', 'Without looking')}>
        <p>
          {t(
            'La montre vibre avant que l’écran change. Trois signaux : ça va changer, ça change, on sort de la cible.',
            'The watch vibrates before the screen changes. Three signals: it is about to change, it changes, you are off target.'
          )}
        </p>
      </Chapter>
      <div className="fine-r border border-black/15 p-5 md:p-10 overflow-x-auto">
        <HapticScore t={t} />
      </div>
      <Phase tone="rest" air="wide" lap={5} lapLabel={t('Entre la cinquième et la sixième répétition', 'Between the fifth and sixth repetitions')} word={t('Récup', 'Recovery')} figure="0:42" title={t('En récupération, tout se relâche. L’écran aussi.', 'In recovery, everything lets go. The screen too.')} text={<p>{t('Le verre bleuit, le chiffre devient un temps. Quinze secondes de plus ou repartir tout de suite, d’un bouton. En option, le cœur se vide quand le pouls redescend : quand il est vide, on repart.', 'The glass turns blue, the figure becomes a time. Fifteen more seconds or go again right away, with one button. As an option, the heart empties as the pulse comes down: when it is empty, you go again.')}</p>}>
        <div className={styles.watchRow}>
          {['08-chrecup', '09-recup', '10-finrecup', '17-coeur'].map((f) => (
            <Watch key={f} f={f} name={W[f]} t={t} size="m" />
          ))}
        </div>
      </Phase>

      <Wide name="r-rest" ground="#edf1f6" alt={t('Rendu 3D : la montre en récupération, écran bleuté, 0:42, puis 400 m', '3D render: the watch in recovery, bluish screen, 0:42, then 400 m')} note={<span className="opacity-60">{t('Rendu 3D.', '3D render.')}</span>} />

      <Phase flip tone="plain" air="open" lap={8} lapLabel={t('Huit répétitions terminées', 'Eight repetitions done')} word={t('Après · iPhone', 'After · iPhone')} figure="7 / 8" title={t('À l’arrivée, le verdict d’abord.', 'At the finish, the verdict first.')} text={<p>{t('Sept répétitions sur huit dans la cible. Le détail vient ensuite, pour qui le veut : chaque répétition avec son écart, et l’empreinte de la séance.', 'Seven repetitions out of eight on target. The detail comes after, for those who want it: each repetition with its gap, and the session’s fingerprint.')}</p>}>
        <div className={styles.endRow}>
          <div className={styles.watchRow}>
            {['15-calme', '16-resume', '13-pause'].map((f) => (
              <Watch key={f} f={f} name={W[f]} t={t} size="s" />
            ))}
          </div>
          <div className={styles.phonesRow}>
            {phoneScreens(t).slice(3).map((p) => (
              <figure key={p.f}>
                <Image src={`/elan/p/${p.f}.webp`} alt={t(`Écran iPhone : ${p.name}`, `iPhone screen: ${p.name}`)} width={p.f === 'resume' ? 975 : 780} height={p.h} sizes="(max-width: 768px) 60vw, 320px" className="block h-auto w-full border border-black/10" />
                <figcaption className="mt-2 text-[12px] leading-snug text-black/60 md:text-[13px]">{p.name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </Phase>
      <Media
        src="/elan/phones.jpg"
        alt={t(
          'Rendu 3D de trois téléphones : accueil, réglage de la séance, résumé',
          '3D render of three phones: home, session set-up, summary'
        )}
        width={1700}
        height={1062}
      />

      {/* DRAWN DATA */}
      <Chapter n={5} title={t('Les données en points', 'Data in dots')} lede={t('On reconnaît la forme avant de lire le chiffre.', 'You recognise the shape before reading the figure.')}>
        <p>
          {t(
            'Du blanc, du verre fumé et des points. Chaque illustration représente une mesure, donc on reconnaît la forme avant de lire le chiffre.',
            'White, smoked glass and dots. Each illustration stands for a measurement, so you recognise the shape before you read the number.'
          )}
        </p>
      </Chapter>
      <div className="fine-r space-y-3">
        <ol className="grid grid-cols-1 md:grid-cols-2 gap-px bg-black/15 border border-black/15">
          {drawings(t).map((d) => (
            <li key={d.key} className="bg-white flex flex-col">
              <div className={`${styles.smoke} relative aspect-[4/3]`}>
                <div className="absolute inset-0 flex items-center justify-center p-8 md:p-14">
                {d.key === 'ondes' ? (
                  <div className="grid grid-cols-3 gap-3 md:gap-6 w-full max-w-[520px] text-center text-white text-[12px] md:text-[13px]">
                    {[
                      ['court', t('ça va changer', 'about to change')],
                      ['long', t('ça change', 'it changes')],
                      ['rapide', t('hors cible', 'off target')],
                    ].map(([k, label]) => (
                      <div key={k} className="space-y-2">
                        <Image src={`/elan/d/onde-${k}.svg`} alt="" width={150} height={150} unoptimized className="w-full h-auto" />
                        <span className="block">{label}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Image
                    src={`/elan/d/${d.key}.svg`}
                    alt={d.title}
                    width={d.key === 'empreinte' ? 340 : d.key === 'coeur' ? 260 : 460}
                    height={d.key === 'empreinte' ? 220 : d.key === 'coeur' ? 240 : 500}
                    unoptimized
                    className={d.key === 'empreinte' ? 'w-[82%] h-auto' : d.key === 'coeur' ? 'w-[44%] h-auto' : 'max-h-full w-auto'}
                  />
                )}
                </div>
              </div>
              <div className="p-6 md:p-8 flex flex-col gap-3">
                <span className="text-[13px] text-black/55">{d.where}</span>
                <h4 className="font-medium">{d.title}</h4>
                <p className="text-sm text-black/60 leading-relaxed max-w-md">{d.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* NEXT — one runner gave his view; nobody has run with it yet */}
      <Chapter n={7} title={t('La suite', 'What’s next')}>
        <p>
          {t('Prochaine étape : un test de lisibilité en mouvement pour fixer la taille des chiffres, puis le prototype sur piste avec des coureurs.', 'Next step: a legibility test in motion to set the figure size, then the prototype on the track with runners.')}
        </p>
      </Chapter>
      <div className="fine-r">
        <p className={`${H} max-w-[24ch]`}>{t('Un coureur m’a donné son avis. Personne n’a encore couru avec.', 'One runner gave me his view. Nobody has run with it yet.')}</p>
        <ol className="mt-8 max-w-[760px] space-y-5 text-[14px] leading-[1.6] md:mt-[5vh] md:text-[clamp(13px,0.8vw,17px)]">
          {[
            [t('La teinte se lit avant le mot.', 'The tint is read before the word.'), t('À vérifier dehors, en plein soleil et en mouvement. Si on ne la voit pas, l’état devra passer par la forme, ou par la vibration seule.', 'To check outside, in full sun and in motion. If it cannot be seen, the state will have to come through shape, or vibration alone.')],
            [t('Un seul chiffre suffit en courant.', 'One figure is enough while running.'), t('À vérifier en regardant ce que le coureur cherche à l’écran. S’il veut l’allure et la distance d’un même regard, il faudra deux valeurs, clairement hiérarchisées.', 'To check by watching what the runner looks for on screen. If they want pace and distance in one look, two values will be needed, clearly ranked.')],
            [t('Trois vibrations se distinguent sans regarder.', 'Three vibrations can be told apart without looking.'), t('À vérifier bras en mouvement. Si elles se confondent, il n’en faudra qu’une, et l’écran fera le reste.', 'To check with the arm swinging. If they get mixed up, there will be only one, and the screen will do the rest.')],
          ].map(([bet, check], i) => (
            <li key={i} className="grid grid-cols-[2.2em_1fr] border-t border-black/15 pt-3">
              <span className="tabular-nums text-black/55">{i + 1}</span>
              <span>
                <span className="font-medium">{bet}</span> <span className="text-black/70">{check}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </ProjectPage>
  );
}
