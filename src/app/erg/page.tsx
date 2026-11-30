'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { FT } from '@/components/project/ProjectPage';
import { useT } from '@/components/i18n';
import { ReadingLine, ReadingProvider, ReadingSwitch, Why } from '@/components/proxy/Reading';
import Header from '@/components/Header';
import NextProject from '@/components/dot/NextProject';
import DotText from '@/components/dot/DotText';
import '@/components/proxy/proto.css';
import styles from './elan.module.css';
import Run from './Run';
import ErgSystem from './System';
import { PhoneEdit, PhoneHome, PhoneProgress, PhoneSent, PhoneSummary } from './Phone';

type T = <V,>(fr: V, en: V) => V;

/** The folio's display voice, the same sizes as the other leading cases. */
const H = 'text-[22px] font-medium leading-[1.14] tracking-[-0.03em] md:text-[clamp(26px,1.7vw,42px)] md:leading-[1.1]';
const HX = 'text-[26px] font-medium leading-[1.12] tracking-[-0.03em] md:text-[clamp(38px,2.6vw,64px)] md:leading-[1.06] md:tracking-[-0.035em]';
const HM = 'text-[21px] font-medium leading-[1.2] tracking-[-0.025em] md:text-[clamp(22px,1.3vw,32px)] md:leading-[1.16]';
const LINE = 'border-[#dcdfe2]';

/** A chapter's note: its label decodes in dots, one sentence stays, the rest folds into the study. */
function Note({ label, lede, more, children, className = '' }: { label: string; lede?: string; more?: string; children?: ReactNode; className?: string }) {
  return (
    <div className={`${FT} ${className}`} data-chapter={label}>
      <h3 className="text-black/60">
        <DotText text={label} play="view" />
      </h3>
      {lede && <p className="mt-3 max-w-[38ch] font-medium">{lede}</p>}
      {children && (
        <Why label={more} className="mt-3 max-w-[440px] text-black/70">
          {children}
        </Why>
      )}
    </div>
  );
}

/** A concept image is always named as such, under it. */
function Cap({ children, className = '', dark = false }: { children: ReactNode; className?: string; dark?: boolean }) {
  return <p className={`${FT} ${dark ? 'text-white/60' : 'text-black/55'} ${className}`}>{children}</p>;
}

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

/** A screen of the iPhone with the one decision it carries, under it. */
function PhoneNote({ children, name, decision }: { children: ReactNode; name: string; decision: string }) {
  return (
    <figure>
      {children}
      <figcaption className={`${FT} mt-3`}>
        <span className="block font-medium">{name}</span>
        <span className="mt-1 block max-w-[34ch] text-black/60">{decision}</span>
      </figcaption>
    </figure>
  );
}

/**
 * 01 — the product at once: the glass, large, in its three states. One state chosen, and its sentence follows.
 * The faces are drawn at 2080 px: at this size they stay sharp on a dense screen.
 */
function GlassStage({ t }: { t: T }) {
  const states = [
    { k: 'effort', name: t('Effort', 'Effort'), says: t('Il reste 320 m. L’allure se lit dans la trame, côté pouce.', '320 m to go. The pace reads in the pattern, on the thumb side.') },
    { k: 'vite', name: t('Trop vite', 'Too fast'), says: t('Le verre rosit, le mot dit quoi faire : ralentis.', 'The glass turns rose, the word says what to do: slow down.') },
    { k: 'recup', name: t('Récup', 'Recovery'), says: t('Le verre bleuit, le chiffre devient un temps.', 'The glass turns blue, the figure becomes a time.') },
  ] as const;
  const [on, setOn] = useState(0);
  return (
    <figure className="-mx-2 bg-[#0b0c0e] px-[6vw] pb-8 pt-[9vh] text-white md:-mx-3 md:px-[12vw] md:pb-10 md:pt-[14vh]">
      <div className="relative mx-auto max-w-[1040px]" style={{ aspectRatio: '2080 / 880' }}>
        {states.map((s, i) => (
          <Image
            key={s.k}
            src={`/elan/w2/stage-${s.k}.webp`}
            alt={t(`L’écran de la manchette, état ${s.name}`, `The cuff’s screen, ${s.name} state`)}
            width={2080}
            height={880}
            sizes="(max-width: 768px) 88vw, 1040px"
            className="absolute inset-0 h-full w-full transition-opacity duration-[900ms] ease-[var(--ease-state)]"
            style={{ opacity: i === on ? 1 : 0 }}
            priority={i === 0}
          />
        ))}
      </div>
      <figcaption className={`${FT} mx-auto mt-[9vh] grid max-w-[1040px] grid-cols-1 gap-y-4 md:mt-[12vh] md:grid-cols-12 md:gap-x-3`}>
        <div role="group" aria-label={t('État de l’écran', 'Screen state')} className="flex gap-5 md:col-span-5">
          {states.map((s, i) => (
            <button key={s.k} type="button" onClick={() => setOn(i)} aria-pressed={i === on} className={`px-quiet ${i === on ? 'text-white' : 'text-white/45 hover:text-white/80'}`}>
              {s.name}
            </button>
          ))}
        </div>
        <p className="text-white/70 md:col-span-7" aria-live="polite">
          {states[on].says}
        </p>
      </figcaption>
    </figure>
  );
}

/**
 * The glass is a track. On the left, a 400 m track seen from above, drawn to its real dimensions; on the right, the glass.
 * The same distance lights both: lane 1 on the track, the dots round the glass, from the same finish line. Each part of the
 * glass (bend, straight, bend, straight) stands for the same part of the track, so the two advance together.
 */
const TRACK = { W: 1718, H: 958, K: 9, ST: 84.39, R: 36.8 };
const GLASS = { W: 2080, H: 880, half: 600, R: 378.4, n: 176 };
const SEG = [Math.PI * TRACK.R, TRACK.ST, Math.PI * TRACK.R, TRACK.ST];        // metres: bend, back straight, bend, home straight
function onTrack(d: number): [number, number] {
  const { W, H, K, ST, R } = TRACK; let s = ((d % 400) + 400) % 400;
  if (s < SEG[0]) { const a = -Math.PI / 2 + s / R; return [W / 2 + (ST / 2) * K + R * K * Math.cos(a), H / 2 - R * K * Math.sin(a)]; }
  s -= SEG[0]; if (s < SEG[1]) return [W / 2 + (ST / 2 - s) * K, H / 2 - R * K];
  s -= SEG[1]; if (s < SEG[2]) { const a = Math.PI / 2 + s / R; return [W / 2 - (ST / 2) * K + R * K * Math.cos(a), H / 2 - R * K * Math.sin(a)]; }
  s -= SEG[2]; return [W / 2 + (-ST / 2 + s) * K, H / 2 + R * K];
}
/** A point of the glass from the distance run, part by part (the bends of the glass are shorter than those of a track). */
function onGlass(d: number): [number, number] {
  const { W, H, half, R } = GLASS; let s = Math.min(Math.max(d, 0), 400); const cx = W / 2;
  if (s < SEG[0]) { const a = -Math.PI / 2 + (s / SEG[0]) * Math.PI; return [cx + half + R * Math.cos(a), H / 2 - R * Math.sin(a)]; }
  s -= SEG[0]; if (s < SEG[1]) return [cx + half - (s / SEG[1]) * 2 * half, H / 2 - R];
  s -= SEG[1]; if (s < SEG[2]) { const a = Math.PI / 2 + (s / SEG[2]) * Math.PI; return [cx - half + R * Math.cos(a), H / 2 - R * Math.sin(a)]; }
  s -= SEG[2]; return [cx - half + (s / SEG[3]) * 2 * half, H / 2 + R];
}
/** The 176 dots of the glass, evenly spaced along its outline, each with the distance it stands for. */
const GLASS_DOTS = (() => {
  const { half, R, n } = GLASS; const len = [Math.PI * R, 2 * half, Math.PI * R, 2 * half]; const per = len.reduce((a, b) => a + b, 0);
  return Array.from({ length: n }, (_, i) => {
    let u = (per * i) / n; let seg = 0;
    while (u >= len[seg]) { u -= len[seg]; seg += 1; }
    const d = SEG.slice(0, seg).reduce((a, b) => a + b, 0) + (u / len[seg]) * SEG[seg];
    return { d, p: onGlass(d) };
  });
})();

function TrackParallel({ t }: { t: T }) {
  const ref = useRef<HTMLDivElement>(null);
  const [d, setD] = useState(80);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0; let t0 = 0; let seen = false;
    const lap = 9000, hold = 1600;
    const tick = (now: number) => {
      if (!t0) t0 = now;
      const e = (now - t0) % (lap + hold);
      setD(Math.min(400, (e / lap) * 400));
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !seen) { seen = true; t0 = 0; raf = requestAnimationFrame(tick); }
      else if (!en.isIntersecting && seen) { seen = false; cancelAnimationFrame(raf); }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  const trail: string[] = [];
  for (let x = 0; x <= d; x += 2) trail.push(onTrack(x).join(','));
  trail.push(onTrack(d).join(','));
  const [rx, ry] = onTrack(d);
  const left = Math.max(0, Math.round(400 - d));
  const fin = onTrack(0);
  return (
    <figure ref={ref}>
      <div className="grid grid-cols-1 items-center gap-x-3 gap-y-8 md:grid-cols-12">
        <div className="relative md:col-span-6" style={{ aspectRatio: `${TRACK.W} / ${TRACK.H}` }}>
          <Image src="/erg/piste.jpg" alt={t('Une piste de 400 m vue du dessus, aux dimensions réelles', 'A 400 m track seen from above, at its real dimensions')} width={TRACK.W} height={TRACK.H} sizes="(max-width: 768px) 92vw, 46vw" className="absolute inset-0 h-full w-full" />
          <svg viewBox={`0 0 ${TRACK.W} ${TRACK.H}`} className="absolute inset-0 h-full w-full" aria-hidden>
            <polyline points={trail.join(' ')} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
            <line x1={fin[0]} y1={fin[1] - 14} x2={fin[0]} y2={fin[1] + 90} stroke="#fff" strokeWidth={3} />
            <circle cx={rx} cy={ry} r={15} fill="#fff" stroke="#0a0a0a" strokeWidth={4} />
          </svg>
        </div>
        <div className="relative md:col-span-6" style={{ aspectRatio: `${GLASS.W} / ${GLASS.H}` }}>
          <Image src="/elan/w2/glass-blank.webp" alt={t('Le verre de la manchette, état Effort', 'The cuff’s glass, Effort state')} width={GLASS.W} height={GLASS.H} sizes="(max-width: 768px) 92vw, 46vw" className="absolute inset-0 h-full w-full" />
          <svg viewBox={`0 0 ${GLASS.W} ${GLASS.H}`} className="absolute inset-0 h-full w-full" aria-hidden>
            {GLASS_DOTS.map((g, i) => {
              const lit = g.d <= d;
              return <circle key={i} cx={g.p[0]} cy={g.p[1]} r={lit ? 8 : 5} fill="#fff" fillOpacity={lit ? 0.95 : 0.3} />;
            })}
            <text x={925.6} y={204} textAnchor="middle" dominantBaseline="middle" fontSize={76} fill="#fff">Effort · 4/8</text>
            <text x={925.6} y={436} textAnchor="middle" dominantBaseline="middle" fill="#fff">
              <tspan fontSize={372} fontWeight={300} style={{ fontVariantNumeric: 'tabular-nums' }}>{left}</tspan>
              <tspan fontSize={76} dx={26} dy={92}>M</tspan>
            </text>
            <text x={925.6} y={682} textAnchor="middle" dominantBaseline="middle" fontSize={76} fill="#fff">4:02 /km</text>
          </svg>
        </div>
      </div>
      <figcaption className={`${FT} mt-4 grid grid-cols-1 gap-x-3 md:grid-cols-12`}>
        <span className="tabular-nums text-black/60 md:col-span-6">{t(`Piste de 400 m, couloir 1 · ${Math.round(d)} m courus depuis la ligne d’arrivée`, `400 m track, lane 1 · ${Math.round(d)} m run from the finish line`)}</span>
        <span className="text-black/60 md:col-span-6">{t('Le verre · la même distance, les mêmes virages, la même ligne d’arrivée côté pouce', 'The glass · the same distance, the same bends, the same finish line on the thumb side')}</span>
      </figcaption>
    </figure>
  );
}

/**
 * The read in three beats, played at its real speed on the glass: the tint at 0.2 s, the word at 0.5 s, the figure at 1 s.
 * It plays once when it is reached, and again on a press.
 */
function Glance({ t }: { t: T }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [beat, setBeat] = useState(-1);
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
  useEffect(() => {
    if (!run) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setBeat(2);
      return;
    }
    setBeat(-1);
    const ids = [200, 500, 1000].map((ms, i) => window.setTimeout(() => setBeat(i), ms));
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [run]);
  const beats = [
    [t('0,2 s', '0.2 s'), t('La teinte', 'The tint'), t('Vue du coin de l’œil : effort, récupération ou hors cible.', 'Seen from the corner of the eye: effort, recovery or off target.')],
    [t('0,5 s', '0.5 s'), t('Le mot', 'The word'), t('Toujours au même endroit, il confirme la teinte.', 'Always in the same place, it confirms the tint.')],
    [t('1 s', '1 s'), t('Le chiffre', 'The figure'), t('Un seul, le plus grand possible : ce qu’il reste à faire.', 'Only one, as large as possible: what is left to do.')],
  ];
  return (
    <div>
      <button ref={ref} type="button" onClick={() => setRun((n) => n + 1)} className="block w-full text-left" aria-label={t('Rejouer la lecture en trois temps', 'Replay the three-beat read')}>
        <span className="relative block w-full overflow-hidden rounded-full" style={{ aspectRatio: '1040 / 440' }}>
          {[0, 1, 2].map((i) => (
            <Image key={i} src={`/elan/w2/glance-${i}.webp`} alt="" width={1040} height={440} sizes="(max-width: 768px) 92vw, 720px" className="absolute inset-0 h-full w-full transition-opacity duration-150 ease-linear" style={{ opacity: beat >= i ? 1 : 0 }} />
          ))}
        </span>
      </button>
      <ol className={`${FT} mt-8 grid grid-cols-3 gap-x-3 md:mt-[6vh]`}>
        {beats.map(([time, name, text], i) => (
          <li key={i} className={`border-t ${LINE} pt-3 transition-opacity duration-150`} style={{ opacity: beat >= i ? 1 : 0.3 }}>
            <span className="block text-[clamp(34px,4.2vw,84px)] font-medium leading-[0.9] tracking-[-0.05em] tabular-nums">{time}</span>
            <span className="mt-3 block font-medium">{name}</span>
            <span className="mt-1 block text-black/60 max-md:hidden">{text}</span>
          </li>
        ))}
      </ol>
      <p className={`${FT} mt-4 text-black/55`}>{t('À vitesse réelle. Appuyer sur le verre pour rejouer. Ces durées sont des objectifs de conception, pas des mesures.', 'At real speed. Press the glass to replay. These durations are design goals, not measurements.')}</p>
    </div>
  );
}

/** The research behind the rules of the glass: what each study shows, and what I did with it. */
function Grounding({ t }: { t: T }) {
  const rows = [
    {
      src: 'McMillan, 2017',
      href: 'https://link.springer.com/chapter/10.1007/978-3-319-58637-3_22',
      finding: t('Filmés au quotidien, les coups d’œil à une montre connectée durent en général moins de 3 secondes, sans la toucher.', 'Filmed in daily life, glances at a smartwatch generally last under 3 seconds, without touching it.'),
      rule: t('Pendant l’effort, rien ne se touche et rien ne défile : chaque écran se lit en un coup d’œil. Ce qui demande des réglages part sur l’iPhone.', 'During the effort nothing is touched and nothing scrolls: every screen is read in one glance. Whatever needs settings goes to the iPhone.'),
    },
    {
      src: 'Healey & Enns, 2012',
      href: 'https://www.csc2.ncsu.edu/faculty/healey/download/tvcg.12a.pdf',
      finding: t('Ce qui se repère en moins de 200 à 250 ms, avant même un mouvement des yeux, est dit pré-attentif. La teinte en fait partie.', 'What is spotted in under 200 to 250 ms, before the eyes even move, is called preattentive. Hue is one such feature.'),
      rule: t('L’état passe par la teinte de tout le verre, visible du coin de l’œil. Le mot la répète toujours : la couleur ne porte jamais l’information seule.', 'The state travels through the tint of the whole glass, visible from the corner of the eye. The word always repeats it: colour never carries the information alone.'),
    },
    {
      src: 'Kwon, Yi & Zhu, 2013',
      href: 'https://journals.sagepub.com/doi/10.1177/0018720813485089',
      finding: t('Lire en courant est difficile parce que la tête monte et descend à chaque foulée. La taille des caractères pèse sur la réussite.', 'Reading while running is hard because the head bobs with every stride. Type size weighs on success.'),
      rule: t('Un seul chiffre, aussi grand que les lignes droites du verre le permettent. Le petit texte ne porte que ce qui peut attendre.', 'One figure, as large as the straights of the glass allow. Small text only carries what can wait.'),
    },
    {
      src: 'Karuei et al., 2010',
      href: 'https://www.cs.ubc.ca/labs/spin/node/58',
      finding: t('En marchant, on détecte nettement moins de vibrations qu’assis (54 % contre 74 %). Les poignets restent parmi les endroits les plus sensibles.', 'While walking, people detect far fewer vibrations than when sitting (54% against 74%). The wrists remain among the most sensitive sites.'),
      rule: t('Trois signaux seulement, aux formes très différentes, et toujours doublés par l’écran. Une vibration annonce le changement avant qu’il arrive.', 'Only three signals, with very different shapes, always doubled by the screen. A vibration announces the change before it comes.'),
    },
  ];
  return (
    <figure className={FT}>
      <div className={`hidden grid-cols-[170px_1fr_1fr] gap-3 border-b ${LINE} pb-2 text-black/60 md:grid`}>
        <span>{t('Source', 'Source')}</span>
        <span>{t('Ce qu’elle montre', 'What it shows')}</span>
        <span>{t('Ce que j’en ai fait', 'What I did with it')}</span>
      </div>
      {rows.map((r) => (
        <div key={r.src} className={`grid grid-cols-1 gap-1 border-b ${LINE} py-3 md:grid-cols-[170px_1fr_1fr] md:gap-3`}>
          <a href={r.href} target="_blank" rel="noreferrer" className="underline underline-offset-2">
            {r.src}
          </a>
          <span className="text-black/60">{r.finding}</span>
          <span>{r.rule}</span>
        </div>
      ))}
    </figure>
  );
}

/** The glass, taken apart: each part named where it sits, as on a specimen sheet. */
function Anatomy({ t }: { t: T }) {
  const marks = [
    { x: 31, y: 23, k: '1', name: t('Le mot', 'The word'), text: t('L’état et la répétition. Toujours en haut, au même endroit.', 'The state and the repetition. Always at the top, in the same place.') },
    { x: 15.5, y: 50, k: '2', name: t('Le chiffre', 'The figure'), text: t('Ce qu’il reste à faire, en Light, aussi grand que possible.', 'What is left to do, in Light, as large as possible.') },
    { x: 29, y: 77.5, k: '3', name: t('La ligne', 'The line'), text: t('Ce qui peut attendre : l’allure, la suite.', 'What can wait: the pace, what comes next.') },
    { x: 83, y: 50, k: '4', name: t('La trame', 'The pattern'), text: t('L’allure, dans la courbe côté pouce : plus on va vite, plus les points grossissent.', 'The pace, in the thumb-side bend: the faster you go, the larger the dots.') },
    { x: 12, y: 93, k: '5', name: t('La piste', 'The track'), text: t('400 m autour du verre, depuis une ligne d’arrivée côté pouce. Les points s’allument avec la distance.', '400 m round the glass, from a finish line on the thumb side. The dots light up with distance.') },
  ];
  return (
    <figure>
      <div className="relative mx-auto max-w-[1040px]" style={{ aspectRatio: '2080 / 880' }}>
        <Image src="/elan/w2/stage-effort.webp" alt={t('L’écran Effort, chaque partie numérotée', 'The Effort screen, each part numbered')} width={2080} height={880} sizes="(max-width: 768px) 92vw, 1040px" className="absolute inset-0 h-full w-full" />
        {marks.map((m) => (
          <span key={m.k} aria-hidden className="absolute flex h-[22px] w-[22px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[11px] font-medium text-[#0a0a0a] md:h-[26px] md:w-[26px] md:text-[12px]" style={{ left: `${m.x}%`, top: `${m.y}%` }}>
            {m.k}
          </span>
        ))}
      </div>
      <ol className={`${FT} mx-auto mt-8 grid max-w-[1040px] grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:mt-[6vh] lg:grid-cols-5`}>
        {marks.map((m) => (
          <li key={m.k} className={`border-t ${LINE} pt-3`}>
            <span className="tabular-nums text-black/60">{m.k}</span> <span className="font-medium">{m.name}</span>
            <span className="mt-1 block text-black/60">{m.text}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

/** The tints of the glass: one per state, each with its word. Colour is never alone. */
function Tints({ t }: { t: T }) {
  const tints = [
    { c: ['#34353a', '#6e7075', '#9a9b9f'], name: t('Effort', 'Effort'), word: t('Effort · 4/8', 'Effort · 4/8') },
    { c: ['#532a30', '#8f555c', '#b98d92'], name: t('Trop vite', 'Too fast'), word: t('Ralentis', 'Slow down') },
    { c: ['#24405a', '#4e7190', '#87a4bb'], name: t('Trop lent', 'Too slow'), word: t('Accélère', 'Speed up') },
    { c: ['#3a4662', '#77829b', '#a3abbe'], name: t('Récup', 'Recovery'), word: t('Récup · 4/8', 'Recovery · 4/8') },
    { c: ['#47423b', '#82786b', '#aba194'], name: t('Avant, après', 'Before, after'), word: t('Échauffement', 'Warm-up') },
    { c: ['#2b2b2d', '#535457', '#7a7b7e'], name: t('Pause', 'Pause'), word: t('En pause', 'Paused') },
  ];
  return (
    <ol className={`${FT} grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-6`}>
      {tints.map((x) => (
        <li key={x.name}>
          <span className="flex aspect-[2.2/1] items-start rounded-full px-[14%] pt-[9%] text-[11px] text-white md:text-[12px]" style={{ background: `radial-gradient(ellipse at 45% 47%, ${x.c[0]}, ${x.c[1]} 62%, ${x.c[2]})` }}>
            <span className="mx-auto">{x.word}</span>
          </span>
          <span className="mt-3 block font-medium">{x.name}</span>
          <span className="block tabular-nums text-black/55">{x.c[0]}</span>
        </li>
      ))}
    </ol>
  );
}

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


/** A screen of the cuff, never larger than its pixels. */
function Watch({ f, name, t, size = 'm' }: { f: string; name: string; t: T; size?: 's' | 'm' | 'l' }) {
  return (
    <figure className={size === 'l' ? styles.wL : size === 's' ? styles.wS : styles.wM}>
      <Image src={`/elan/w2/${f}.webp`} alt={t(`Écran de la manchette : ${name}`, `Cuff screen: ${name}`)} width={1040} height={440} sizes="(max-width: 768px) 80vw, 520px" className="block h-auto w-full" />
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
  const W = Object.fromEntries(screens(t).map((x) => [x.f, x.name])) as Record<string, string>;
  const facts = [
    [t('Année', 'Year'), '2026'],
    [t('Contexte', 'Context'), t('Projet personnel, concept', 'Personal project, concept')],
    [t('Rôle', 'Role'), t('Recherche, UX/UI, design industriel, 3D', 'Research, UX/UI, industrial design, 3D')],
    [t('Outils', 'Tools'), 'Figma, Blender, Claude'],
  ];

  return (
    <main className={`relative block min-h-screen w-full overflow-x-clip bg-white font-sans text-[#0a0a0a] ${styles.page}`}>
      <Header crumb="Erg" />
      <ReadingSwitch />
      <noscript>
        <style>{'.px-fold{grid-template-rows:1fr}.px-fold>[data-fold-in]{visibility:visible;-webkit-mask-image:none;mask-image:none}'}</style>
      </noscript>

      {/* OPENING — the name, the promise, the facts; the object on the body, whole, screen off */}
      <section className="grid grid-cols-1 gap-x-3 px-2 pb-16 pt-[72px] md:min-h-[100svh] md:grid-cols-12 md:px-3 md:pb-3 md:pt-[78px]">
        <div className="md:col-span-4 md:pr-6 xl:col-span-3">
          <span className="flex items-center gap-[5px]" aria-hidden>
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i} className="block h-[7px] w-[7px] rounded-full" style={{ background: i === 4 ? '#de708e' : '#0a0a0a', opacity: i < 5 ? 1 : 0.18 }} />
            ))}
          </span>
          <h1 className="mt-7 text-[76px] font-medium leading-[0.86] tracking-[-0.05em] md:text-[clamp(80px,8.2vw,132px)]">Erg</h1>
          <p className={`${FT} mt-5 text-black/60`}>{t('Manchette de course et appli de fractionné, pensées pour le coup d’œil', 'A running cuff and an interval app, designed for the glance')}</p>
          <p className={`${H} mt-7 max-w-[15em]`}>{t('Savoir où on en est dans sa séance en une seconde, sans casser sa foulée.', 'Know where you are in your session in one second, without breaking stride.')}</p>
          <dl className={`${FT} mt-9 grid max-w-[340px] grid-cols-2 gap-x-3 gap-y-4`}>
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-black/60">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <figure className="-mx-2 mt-10 md:col-span-7 md:col-start-6 md:mx-0 md:mt-0 md:flex md:flex-col md:items-end md:justify-end">
          <Image src="/elan/b/hanche.jpg" alt={t('Photographie de concept en noir et blanc : main sur la hanche entre deux répétitions, la manchette au poignet gauche, écran éteint', 'Black and white concept photograph: hand on the hip between two repetitions, the cuff on the left wrist, screen off')} width={1792} height={2400} priority sizes="(max-width: 768px) 100vw, 44vw" quality={90} className="block h-auto w-full md:h-[calc(100svh-96px)] md:w-auto" />
          <Cap className="mt-2 px-2 md:px-0">{t('Image de concept · photographie générée, manchette rendue en 3D.', 'Concept image · generated photograph, cuff rendered in 3D.')}</Cap>
        </figure>
      </section>

      <div className="px-2 md:px-3">
        {/* 01 — THE PRODUCT: the glass, large, in its three states */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-20 md:grid-cols-12 md:pt-[16vh]">
          <Note label={t('01 → Le produit', '01 → The product')} lede={t('Une manchette ouverte en titane, et un seul écran : un verre long, tourné vers l’œil.', 'An open titanium cuff, and a single screen: a long glass, turned towards the eye.')} className="md:col-span-3 md:pt-[9px]" />
          <div className="md:col-span-8 md:col-start-5">
            <p className={`${HX} max-w-[20ch]`}>{t('Pas de cadran : le verre a la forme d’une piste de 400 mètres.', 'No dial: the glass has the shape of a 400-metre track.')}</p>
            <p className={`${FT} mt-5 max-w-[460px] text-black/70`}>{t('La progression fait le tour du verre comme on fait le tour de la piste : chaque point qui s’allume, c’est la distance déjà courue, depuis la même ligne d’arrivée et dans le même sens. Sur une piste, on sait où on en est d’un regard ; le verre reprend ce repère. L’allure se lit dans la courbe côté pouce, la première visible quand le bras est dans l’axe.', 'Progress runs round the glass the way you run round the track: each dot that lights up is distance already run, from the same finish line and in the same direction. On a track you know where you are at a glance; the glass borrows that landmark. The pace reads in the thumb-side bend, the first part in view when the arm is in line.')}</p>
          </div>
          <div className="md:col-span-12 md:mt-[8vh]">
            <TrackParallel t={t} />
          </div>
        </section>
      </div>
      <div className="mt-12 px-2 md:mt-[10vh] md:px-3">
        <GlassStage t={t} />
      </div>

      <div className="px-2 md:px-3">
        {/* THE ESSENTIALS — the thirty-second read */}
        <section className={`grid grid-cols-1 gap-x-3 gap-y-8 pt-24 md:grid-cols-12 md:pt-[20vh] ${FT}`}>
          <p className="text-black/60 md:col-span-12">{t('L’essentiel', 'In short')}</p>
          <div className="text-black/70 md:col-span-5 md:pr-6">
            <p className="max-w-[600px]">{t('Le case suit une séance de 8 × 400 m, du téléphone qui la prépare au verdict de la fin. Une manchette dessinée en 3D, 17 écrans pour le verre, 5 pour l’iPhone, et la séance jouable en entier. Rien n’a encore été testé en courant ; un coureur qui pratique le fractionné a donné un premier avis.', 'The case follows an 8 × 400 m session, from the phone that prepares it to the verdict at the end. A cuff designed in 3D, 17 screens for the glass, 5 for the iPhone, and the whole session playable. Nothing has been tested while running yet; a runner who does intervals gave a first opinion.')}</p>
            <Why label={t('Le point de départ, et la nature des images', 'The starting point, and what the pictures are')} className="mt-3">
              <p>{t('Le projet est né d’une pratique : le fractionné seul, sur piste, où la montre est le seul entraîneur. Les montres de sport savent tout mesurer ; le problème est ce qu’elles montrent au moment où l’on a le moins de temps pour regarder.', 'The project came from a practice: intervals alone on a track, where the watch is the only coach. Sports watches can measure everything; the problem is what they show at the moment when there is the least time to look.')}</p>
              <p>{t('Les écrans sont dessinés d’après les vraies valeurs d’une séance. Les photographies, la radiographie, les dunes et les rendus 3D sont des images de concept, toujours nommées comme telles : elles mettent l’objet en scène, sans montrer un usage réel ni une fonction de plus. Sur les photographies, l’écran reste éteint.', 'The screens are drawn from the real values of a session. The photographs, the radiograph, the dunes and the 3D renders are concept images, always named as such: they stage the object, without showing a real use or an extra feature. On the photographs, the screen stays off.')}</p>
            </Why>
          </div>
          <ReadingLine className="text-black/60 md:col-span-3 md:col-start-10 md:text-right" />
          <div className={`grid grid-cols-1 gap-x-3 gap-y-9 border-t ${LINE} pt-3 md:col-span-12 md:mt-[5vh] xl:grid-cols-12`}>
            {[
              { k: t('Le problème', 'The problem'), v: t('En plein effort, un coup d’œil dure une seconde. Les montres de sport, elles, affichent tout à la fois.', 'Mid-effort, a glance lasts a second. Sports watches show everything at once.') },
              { k: t('Ce que j’ai conçu', 'What I designed'), v: t('Une manchette et une appli : la séance se prépare sur l’iPhone, se lit sur le verre en un coup d’œil, se juge à la fin.', 'A cuff and an app: the session is prepared on the iPhone, read on the glass at a glance, judged at the end.') },
              { k: t('Le parti pris', 'The stance'), v: t('La teinte, le mot, le chiffre. On sait où on en est avant même de lire.', 'Tint, word, figure. You know where you are before you even read.') },
            ].map((x) => (
              <div key={x.k} className="xl:col-span-4">
                <span className={`${FT} block text-black/60`}>{x.k}</span>
                <p className={`${H} mt-3 max-w-[22em] xl:mt-[3vh] xl:pr-[9%]`}>{x.v}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 02 — THE PROBLEM */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-24 md:grid-cols-12 md:pt-[20vh]">
          <p className={`${HX} max-w-[21ch] md:col-span-8 md:col-start-5 md:row-start-1`}>{t('En fractionné, on se pose trois questions en courant. Les montres répondent à toutes en même temps.', 'In intervals, you ask three questions while running. Watches answer all of them at once.')}</p>
          <Note label={t('02 → Le problème', '02 → The problem')} more={t('Le contexte', 'The context')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]">
            <p>{t('J’ai comparé les écrans de séance de Garmin, de l’Apple Watch, de Runna et de Strava : chacun aligne plusieurs champs de même poids, et la séance se règle sur la montre, écran par écran.', 'I compared the session screens of Garmin, the Apple Watch, Runna and Strava: each lines up several fields of equal weight, and the session is set on the watch, screen by screen.')}</p>
            <p>{t('Un premier échange avec un coureur qui pratique le fractionné a confirmé l’essentiel : en courant, il ne regarde que la distance restante et l’allure. Le reste attend la fin.', 'A first conversation with a runner who does intervals confirmed the essentials: while running, he only looks at the distance left and the pace. The rest waits for the end.')}</p>
          </Note>
          <ol className={`grid grid-cols-1 gap-x-3 gap-y-8 md:col-span-12 md:mt-[7vh] md:grid-cols-12`}>
            {[
              { n: t('Avant', 'Before'), q: t('Qu’est-ce que je cours aujourd’hui ?', 'What am I running today?'), a: t('Créer une séance d’intervalles sur la montre demande de traverser plusieurs écrans de réglages.', 'Building an interval session on the watch means going through several settings screens.') },
              { n: t('Pendant', 'During'), q: t('Où j’en suis, et suis-je à la bonne allure ?', 'Where am I, and am I on pace?'), a: t('Les écrans de données affichent plusieurs champs de même importance. Le coup d’œil devient une lecture.', 'Data screens show several fields of equal weight. The glance turns into reading.') },
              { n: t('Après', 'After'), q: t('Ai-je tenu ma séance ?', 'Did I hold my session?'), a: t('Le résumé liste les tours et les moyennes. La réponse reste à déduire.', 'The summary lists laps and averages. The answer is left to work out.') },
            ].map((x, i) => (
              <li key={x.n} className={`border-t ${LINE} pt-3 md:col-span-4 ${i === 1 ? 'md:mt-[6vh]' : i === 2 ? 'md:mt-[12vh]' : ''}`}>
                <span className={`${FT} text-black/60`}>{x.n}</span>
                <p className={`${HM} mt-3 max-w-[18ch]`}>{x.q}</p>
                <p className={`${FT} mt-3 max-w-[38ch] text-black/70`}>{x.a}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 03 — THE PRINCIPLE: what the eye does in one second, and the research the rules stand on */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-24 md:grid-cols-12 md:pt-[22vh]">
          <Note label={t('03 → Le principe', '03 → The principle')} lede={t('Trois couches qui se lisent toujours dans le même ordre.', 'Three layers that are always read in the same order.')} more={t('La méthode', 'The method')} className="md:col-span-3 md:pt-[9px]">
            <p>{t('Avant les écrans, j’ai fixé l’ordre de lecture et une durée cible pour chaque couche, puis appuyé chaque règle sur la recherche publiée. Chaque écran de la séance est un état de ce principe.', 'Before the screens, I set the reading order and a target duration for each layer, then grounded each rule in published research. Every screen of the session is one state of this principle.')}</p>
          </Note>
          <div className="md:col-span-8 md:col-start-5">
            <p className={`${HX} max-w-[18ch]`}>{t('La teinte, le mot, le chiffre.', 'Tint, word, figure.')}</p>
            <div className="mt-10 md:mt-[8vh]">
              <Glance t={t} />
            </div>
            <Why label={t('Les quatre études derrière ces règles', 'The four studies behind these rules')} className={`${FT} mt-10 md:mt-[8vh]`} inner="pb-1 md:pt-10">
              <Grounding t={t} />
            </Why>
          </div>
        </section>

        {/* 04 — THE OBJECT: a cuff rather than a watch, and what its geometry does and does not prove */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-24 md:grid-cols-12 md:pt-[22vh]">
          <p className={`${HX} max-w-[22ch] md:col-span-8 md:col-start-5 md:row-start-1`}>{t('Une manchette plutôt qu’une montre : en course, l’avant-bras reste dans l’axe, pouce vers le haut.', 'A cuff rather than a watch: when running, the forearm stays in line, thumb up.')}</p>
          <Note label={t('04 → L’objet', '04 → The object')} more={t('Le dessin', 'The design')} className="max-md:order-first md:col-span-3 md:col-start-1 md:row-start-1 md:pt-[9px]">
            <p>{t('Une montre ronde se lit le bras ramené devant soi. La manchette est ouverte, en titane microbillé : son verre de 52 × 22 mm s’enroule sur le poignet et se décale vers le pouce, pour que sa courbe fasse face à l’œil sans tourner le poignet.', 'A round watch is read with the arm brought in front of you. The cuff is open, in bead-blasted titanium: its 52 × 22 mm glass wraps over the wrist and shifts towards the thumb, so that its curve faces the eye without turning the wrist.')}</p>
            <p>{t('J’ai exploré trois directions de forme avant de garder celle-ci, la plus singulière et la plus cohérente avec la lecture en trois temps. 9,4 cm³ de titane, une ouverture de 30 mm.', 'I explored three form directions before keeping this one, the most singular and the most consistent with the three-beat read. 9.4 cm³ of titanium, a 30 mm opening.')}</p>
          </Note>
          <div className="grid grid-cols-1 gap-3 md:col-span-12 md:mt-[6vh] md:grid-cols-12">
            <figure className="md:col-span-5 md:col-start-2">
              <Image src="/elan/b/gros.jpg" alt={t('Photographie de concept : la manchette vue côté petit doigt, la nervure polie et la lame qui épouse le poignet', 'Concept photograph: the cuff seen from the little-finger side, the polished ridge and the blade following the wrist')} width={1856} height={2304} sizes="(max-width: 768px) 100vw, 40vw" quality={88} className="block h-auto w-full" />
              <Cap className="mt-2">{t('Image de concept · photographie générée, manchette rendue en 3D puis intégrée. Écran éteint.', 'Concept image · generated photograph, cuff rendered in 3D then integrated. Screen off.')}</Cap>
            </figure>
            <figure className="md:col-span-5 md:col-start-8 md:self-end">
              <Image src={t('/elan/b/coupe-fr.jpg', '/elan/b/coupe-en.jpg')} alt={t('Coupe du poignet gauche avec la manchette : radius, cubitus, tendons, verre décalé vers le pouce, ouverture de 30 mm, regard au repos sur la courbe', 'Section of the left wrist with the cuff: radius, ulna, tendons, glass shifted towards the thumb, 30 mm opening, gaze at rest on the curve')} width={1600} height={2000} sizes="(max-width: 768px) 100vw, 40vw" quality={92} className="block h-auto w-full" />
              <Cap className="mt-2">{t('Coupe schématique, cotes du modèle 3D.', 'Schematic section, dimensions from the 3D model.')}</Cap>
            </figure>
          </div>

          {/* the honest part of the geometry: what the model says, and what it does not */}
          <div className="md:col-span-8 md:col-start-5 md:mt-[12vh]">
            <p className={`${H} max-w-[24ch]`}>{t('Le modèle 3D en dit autant qu’il en cache.', 'The 3D model says as much as it hides.')}</p>
            <div className={`${FT} mt-6 grid grid-cols-1 gap-x-3 md:grid-cols-8`}>
              {[
                [t('Au repos', 'At rest'), '31°', t('La courbe du verre est vue presque de face : la teinte est là avant tout geste.', 'The curve of the glass is seen almost square-on: the tint is there before any movement.')],
                [t('Pour lire le chiffre', 'To read the figure'), '≈ 48°', t('Il faut tourner le poignet d’environ 48°, autant qu’avec un cadran rond. Le gain porte sur la teinte, pas sur le chiffre.', 'The wrist has to turn about 48°, as much as with a round dial. The gain is on the tint, not on the figure.')],
              ].map(([k, v, x]) => (
                <div key={k} className={`border-t ${LINE} py-3 md:col-span-4 md:pr-6`}>
                  <span className="text-black/60">{k}</span>
                  <span className="mt-2 block text-[clamp(40px,4vw,80px)] font-medium leading-[0.9] tracking-[-0.05em] tabular-nums">{v}</span>
                  <span className="mt-3 block max-w-[40ch] text-black/70">{x}</span>
                </div>
              ))}
            </div>
            <p className={`${FT} mt-3 max-w-[60ch] text-black/55`}>{t('Calculé sur une posture de course supposée (œil 53 cm au-dessus du poignet, 19 cm en arrière, 15 cm vers l’intérieur), pas mesuré. Le premier essai papier sert à vérifier ces deux chiffres.', 'Computed on an assumed running posture (eye 53 cm above the wrist, 19 cm behind, 15 cm inwards), not measured. The first paper trial is there to check these two figures.')}</p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:col-span-12 md:mt-[12vh] md:grid-cols-12">
            <figure className="bg-black md:col-span-7">
              <Image src="/elan/b/radio.jpg" alt={t('Radiographie de concept : l’avant-bras plié en position de course, la manchette posée sur les têtes du radius et du cubitus', 'Concept radiograph: the forearm bent in running position, the cuff on the heads of the radius and the ulna')} width={1248} height={832} sizes="(max-width: 768px) 100vw, 58vw" quality={92} className="block h-auto w-full" />
            </figure>
            <figure className="md:col-span-4 md:col-start-9 md:self-end">
              <Image src={t('/elan/b/dune-fr.jpg', '/elan/b/dune-en.jpg')} alt={t('Triptyque : la manchette rendue en 3D avec ses cotes, un avant-bras gauche en mouvement avec la rotation du poignet, une crête de dune dont le vent arrache le sable', 'Triptych: the cuff rendered in 3D with its dimensions, a left forearm in motion with the turn of the wrist, a dune crest with the wind tearing sand off it')} width={1696} height={2120} sizes="(max-width: 768px) 100vw, 32vw" quality={90} className="block h-auto w-full" />
            </figure>
            <Cap className="md:col-span-7">{t('Radiographie générée, la manchette y est calculée comme du métal traversé par les rayons. Triptyque : manchette rendue en 3D, bras et dune générés ; les 48° sont un calcul.', 'Generated radiograph, the cuff computed as metal crossed by the rays. Triptych: cuff rendered in 3D, arm and dune generated; the 48° is a calculation.')}</Cap>
          </div>
        </section>
      </div>

      {/* the object alone, in the studio */}
      <figure className="mt-24 md:mt-[20vh]">
        <Image src="/elan/b/portrait.jpg" alt={t('Rendu 3D en studio : la manchette en titane microbillé, nervure et arêtes polies, vue côté petit doigt', '3D studio render: the cuff in bead-blasted titanium, polished ridge and edges, seen from the little-finger side')} width={2820} height={1586} sizes="100vw" quality={90} className="block h-auto w-full" />
        <Cap className="mt-2 px-2 md:px-3">{t('Rendu 3D · titane microbillé, verre noir.', '3D render · bead-blasted titanium, black glass.')}</Cap>
      </figure>

      {/* the finish: bead-blasted titanium, laid in the beads that blast it */}
      <div className="px-2 md:px-3">
        <section className="grid grid-cols-1 gap-x-3 gap-y-6 pt-16 md:grid-cols-12 md:pt-[14vh]">
          <figure className="md:col-span-8">
            <Image src="/erg/billes-mat.jpg" alt={t('Rendu 3D : la manchette posée sur un lit de fines billes de verre', '3D render: the cuff laid on a bed of fine glass beads')} width={2400} height={1600} sizes="(max-width: 768px) 100vw, 66vw" quality={90} className="block h-auto w-full" />
            <Cap className="mt-2">{t('Rendu 3D · la manchette posée dans des billes de verre.', '3D render · the cuff laid in glass beads.')}</Cap>
          </figure>
          <div className={`${FT} md:col-span-3 md:col-start-10 md:self-end`}>
            <p className="font-medium">{t('Le microbillage', 'Bead blasting')}</p>
            <p className="mt-2 max-w-[34ch] text-black/70">{t('Le titane est mat parce qu’on l’a projeté de fines billes de verre. La surface diffuse la lumière au lieu de la renvoyer : en plein soleil, seuls les bords polis et le verre accrochent un reflet.', 'The titanium is matte because it has been blasted with fine glass beads. The surface diffuses light instead of throwing it back: in full sun, only the polished edges and the glass catch a reflection.')}</p>
          </div>
        </section>
      </div>

      <div className="px-2 md:px-3">
        {/* THE NAME */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-24 md:grid-cols-12 md:pt-[20vh]">
          <Note label={t('Le nom', 'The name')} lede={t('Erg : une mer de dunes, et une unité de travail.', 'Erg: a sea of dunes, and a unit of work.')} className="md:col-span-3 md:pt-[9px]" />
          <p className={`${FT} max-w-[520px] text-black/70 md:col-span-5 md:col-start-5 md:pt-[9px]`}>{t('Le projet s’appelait Élan. Le mot allait bien avec le geste, mais il est déjà partout, y compris dans le sport. Erg désigne les grandes mers de dunes du Sahara, et c’est aussi une unité de travail en physique. Un fractionné, c’est ça : du travail découpé en morceaux, et une crête que le vent arrache sans la défaire.', 'The project was called Élan. The word suited the gesture, but it is everywhere already, sport included. An erg is one of the great seas of dunes in the Sahara, and also a unit of work in physics. That is what an interval session is: work cut into pieces, and a crest the wind tears at without undoing it.')}</p>
        </section>
      </div>
      <figure className="mt-12 md:mt-[8vh]">
        <Image src={t('/erg/nom-fr.jpg', '/erg/nom-en.jpg')} alt={t('Une crête de dune noire dont le vent arrache le sable, avec le mot erg et ses deux sens : mer de dunes du Sahara, unité de travail', 'A black dune crest with the wind tearing sand off it, with the word erg and its two meanings: a sea of dunes in the Sahara, a unit of work')} width={1696} height={704} sizes="100vw" quality={90} className="block h-auto w-full" />
        <Cap className="mt-2 px-2 md:px-3">{t('Image de concept · dune générée.', 'Concept image · generated dune.')}</Cap>
      </figure>

      <div className="px-2 md:px-3">
        {/* 05 — THE SESSION: told as one run, prepared, started, held, pushed too far, eased, judged */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-6 pb-14 pt-24 md:grid-cols-12 md:pb-[14vh] md:pt-[22vh]">
          <Note label={t('05 → La séance', '05 → The session')} className="md:col-span-3 md:pt-[9px]" />
          <div className="md:col-span-7 md:col-start-5">
            <p className={`${H} max-w-[24ch]`}>{t('Huit fois 400 mètres, une minute de récupération. Racontée écran par écran.', 'Eight times 400 metres, one minute of recovery. Told screen by screen.')}</p>
            <p className={`${FT} mt-4 max-w-[460px] text-black/70`}>{t('Le téléphone prépare et relit. La manchette ne garde que ce qui se lit en courant : seize écrans et une option, dans l’ordre où on les rencontre. La page prend la teinte du verre à chaque moment, et l’espace que l’effort laisse.', 'The phone prepares and reviews. The cuff only keeps what can be read while running: sixteen screens and one option, in the order you meet them. The page takes the tint of the glass at each moment, and the room the effort leaves.')}</p>
          </div>
        </section>

        {/* the whole session, playable: the glass as it would change on the wrist, twenty times faster */}
        <div className="mb-20 md:mb-[12vh]">
          <Run t={t} />
        </div>
        <div className="fine-flow">
          <Phase tone="plain" air="open" lap={0} lapLabel={t('Avant la première répétition', 'Before the first repetition')} word={t('Avant · iPhone', 'Before · iPhone')} figure="8 × 400" unit="m" title={t('La séance d’hier est déjà là.', 'Yesterday’s session is already there.')} text={<><p>{t('On l’ajuste d’un geste, une répétition de plus ou cinq secondes plus vite, puis on l’envoie au poignet. La séance s’écrit comme une phrase : on touche une valeur pour la modifier.', 'You adjust it in one gesture, one more repetition or five seconds faster, then send it to the wrist. The session is written like a sentence: touch a value to change it.')}</p><Why className="mt-3"><p>{t('Tout ce qui se règle quitte le poignet. Sur la manchette, aucun écran de réglage : il n’y a rien à faire en courant, seulement à lire.', 'Everything that is set leaves the wrist. On the cuff there is no settings screen: there is nothing to do while running, only to read.')}</p></Why></>}>
            <div className="grid grid-cols-1 gap-x-[2vw] gap-y-10 sm:grid-cols-3">
              <PhoneNote name={t('Accueil', 'Home')} decision={t('La séance d’hier est proposée par défaut. On l’ajuste d’un geste, on ne la recrée pas.', 'Yesterday’s session is offered by default. You adjust it in one gesture, you do not rebuild it.')}><PhoneHome t={t} /></PhoneNote>
              <PhoneNote name={t('Ajuster', 'Adjust')} decision={t('La séance s’écrit comme une phrase : on touche une valeur pour la changer. Aucun formulaire.', 'The session is written as a sentence: touch a value to change it. No form.')}><PhoneEdit t={t} /></PhoneNote>
              <PhoneNote name={t('Au poignet', 'On the wrist')} decision={t('Les trois vibrations s’apprennent ici, au calme, avant de courir. Pas au premier kilomètre.', 'The three vibrations are learnt here, at rest, before running. Not in the first kilometre.')}><PhoneSent t={t} /></PhoneNote>
            </div>
          </Phase>

          <Phase flip tone="effort" air="open" lap={1} lapLabel={t('Première répétition sur huit', 'First repetition of eight')} word={t('Départ', 'Start')} figure="Go" title={t('Au départ, une seconde suffit.', 'At the start, one second is enough.')} text={<p>{t('Les écrans d’avant la séance gardent la même grammaire que ceux de l’effort : le mot en haut, un seul chiffre, la piste autour. On apprend à lire le verre avant de courir.', 'The screens before the session keep the same grammar as the effort screens: the word on top, one figure, the track round it. You learn to read the glass before running.')}</p>}>
            <div className={styles.watchRow}>
              {['01-jour', '02-pret', '03-echauf', '11-go'].map((f) => (
                <Watch key={f} f={f} name={W[f]} t={t} size="s" />
              ))}
            </div>
          </Phase>

          <Phase tone="effort" air="tight" lap={4} lapLabel={t('Quatrième répétition sur huit', 'Fourth repetition of eight')} word={t('Effort · 4/8', 'Effort · 4/8')} figure="320" unit="m" title={t('En plein effort, un seul chiffre.', 'Mid-effort, a single figure.')} text={<><p>{t('La distance restante, le plus grand possible. La piste avance avec la répétition ; rien d’autre ne demande à être lu.', 'The distance left, as large as possible. The track advances with the repetition; nothing else asks to be read.')}</p><Why className="mt-3"><p>{t('« GPS faible » est le seul écran qui retire quelque chose : quand l’allure n’est plus fiable, la trame disparaît et le chiffre devient un temps. Mieux vaut ne rien montrer qu’une allure fausse.', '“Weak GPS” is the one screen that takes something away: when the pace is no longer reliable, the pattern disappears and the figure becomes a time. Better to show nothing than a false pace.')}</p></Why></>}>
            <div className={styles.effortRow}>
              <Watch f="04-effort" name={W['04-effort']} t={t} size="l" />
              <div className={styles.watchRow}>
                {['07-fin', '12-derniere', '14-gps'].map((f) => (
                  <Watch key={f} f={f} name={W[f]} t={t} size="s" />
                ))}
              </div>
            </div>
          </Phase>

          <Phase flip tone="fast" air="tight" lap={5} lapLabel={t('Cinquième répétition sur huit', 'Fifth repetition of eight')} word={t('Trop vite', 'Too fast')} figure="3:48" unit="/km" title={t('Trop vite : le verre rosit, le mot dit quoi faire.', 'Too fast: the glass turns rose, the word says what to do.')} text={<p>{t('« Ralentis », « Accélère » : une consigne plutôt qu’un constat. La couleur n’est jamais seule à porter l’information, le mot la répète toujours.', '“Slow down”, “Speed up”: an instruction rather than a statement. Colour never carries the information alone, the word always repeats it.')}</p>}>
            <div className={styles.watchRow}>
              {['05-vite', '06-lent'].map((f) => (
                <Watch key={f} f={f} name={W[f]} t={t} size="m" />
              ))}
            </div>
          </Phase>
          <figure className="fine-wide -mx-2 bg-[#030303] px-[4vw] pb-[6vw] pt-[2vw] md:-mx-3 md:px-[10vw] md:pb-[5vw]">
            <Image src="/elan/b/huit.jpg" alt={t('Rendu 3D de nuit, pose longue : à chaque tour, le poignet laisse une traînée de lumière au même endroit ; la cinquième, partie trop vite, est rose', '3D night render, long exposure: on every lap the wrist leaves a trail of light at the same spot; the fifth, too fast, is rose')} width={2400} height={1600} sizes="(max-width: 768px) 92vw, 80vw" quality={90} className="block h-auto w-full" />
            <Cap dark className="mt-4">{t('Rendu 3D · pose longue simulée. Huit passages devant le même objectif ; le cinquième est parti trop vite.', '3D render · simulated long exposure. Eight passes in front of the same lens; the fifth went too fast.')}</Cap>
          </figure>

          <Phase tone="rest" air="wide" lap={5} lapLabel={t('Entre la cinquième et la sixième répétition', 'Between the fifth and sixth repetitions')} word={t('Récup', 'Recovery')} figure="0:42" title={t('En récupération, tout se relâche. L’écran aussi.', 'In recovery, everything lets go. The screen too.')} text={<><p>{t('Le verre bleuit, le chiffre devient un temps. La manchette vibre avant que l’écran change : on sait que ça repart sans regarder.', 'The glass turns blue, the figure becomes a time. The cuff vibrates before the screen changes: you know it is starting again without looking.')}</p><Why className="mt-3"><p>{t('En option, la récupération se règle au cœur plutôt qu’au chronomètre : le cœur de points se vide quand le pouls redescend, et on repart quand il est vide.', 'As an option, recovery is set by heart rate rather than by the clock: the heart of dots empties as the pulse comes down, and you go again when it is empty.')}</p></Why></>}>
            <div className={styles.watchRow}>
              {['08-chrecup', '09-recup', '10-finrecup', '17-coeur'].map((f) => (
                <Watch key={f} f={f} name={W[f]} t={t} size="m" />
              ))}
            </div>
          </Phase>
          <div className="fine-wide">
            <div className="grid grid-cols-1 gap-x-3 gap-y-6 py-16 md:grid-cols-12 md:py-[12vh]">
              <div className={`${FT} md:col-span-3`}>
                <p className="font-medium">{t('Sans regarder', 'Without looking')}</p>
                <p className="mt-2 max-w-[34ch] text-black/70">{t('Trois signaux, aux formes très différentes, toujours doublés par l’écran : ça va changer, ça change, on sort de la cible.', 'Three signals with very different shapes, always doubled by the screen: about to change, it changes, off target.')}</p>
              </div>
              <div className={`overflow-x-auto border-t ${LINE} pt-6 md:col-span-9`}>
                <HapticScore t={t} />
              </div>
            </div>
          </div>

          <Phase flip tone="plain" air="open" lap={8} lapLabel={t('Huit répétitions terminées', 'Eight repetitions done')} word={t('Après · iPhone', 'After · iPhone')} figure="7 / 8" title={t('À l’arrivée, le verdict d’abord.', 'At the finish, the verdict first.')} text={<p>{t('Sept répétitions sur huit dans la cible. Le détail vient ensuite, pour qui le veut : chaque répétition avec son écart, et l’empreinte de la séance.', 'Seven repetitions out of eight on target. The detail comes after, for those who want it: each repetition with its gap, and the session’s fingerprint.')}</p>}>
            <div className={styles.endRow}>
              <div className={styles.watchRow}>
                {['15-calme', '16-resume', '13-pause'].map((f) => (
                  <Watch key={f} f={f} name={W[f]} t={t} size="s" />
                ))}
              </div>
              <div className="grid grid-cols-1 gap-x-[2vw] gap-y-10 sm:grid-cols-2 lg:max-w-[640px]">
                <PhoneNote name={t('Résumé', 'Summary')} decision={t('Le verdict d’abord, en une ligne. Le détail ensuite, pour qui le veut, et une seule phrase à retenir plutôt qu’un tableau de moyennes.', 'The verdict first, in one line. The detail after, for those who want it, and one sentence to remember rather than a table of averages.')}><PhoneSummary t={t} /></PhoneNote>
                <PhoneNote name={t('Progression', 'Progress')} decision={t('La suite est proposée, jamais imposée : deux façons de monter d’un cran, au choix du coureur.', 'The next step is offered, never imposed: two ways to step up, the runner’s choice.')}><PhoneProgress t={t} /></PhoneNote>
              </div>
            </div>
          </Phase>
          {/* the end of the session, as the sand would keep it */}
          <figure className="fine-wide -mx-2 md:-mx-3">
            <Image src="/erg/foulee.jpg" alt={t('Photographie de concept : une ligne de pas monte une pente de dune claire vers la crête, les empreintes se resserrent', 'Concept photograph: a line of footprints climbs a pale dune slope towards the crest, the prints closing up')} width={1696} height={704} sizes="100vw" quality={90} className="block h-auto w-full" />
            <Cap className="mt-2 px-2 md:px-3">{t('Image de concept · photographie générée. Les dernières répétitions ralentissent d’une à quatre secondes : le résumé le montre, répétition par répétition.', 'Concept image · generated photograph. The last repetitions slow down by one to four seconds: the summary shows it, repetition by repetition.')}</Cap>
          </figure>
        </div>

        {/* 06 — THE SYSTEM */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-24 md:grid-cols-12 md:pt-[22vh]">
          <Note label={t('06 → Le système', '06 → The system')} lede={t('Six teintes, une piste, une trame, une seule famille de caractères.', 'Six tints, one track, one pattern, a single typeface family.')} className="md:col-span-3 md:pt-[9px]" />
          <div className="md:col-span-8 md:col-start-5">
            <p className={`${HX} max-w-[22ch]`}>{t('Un écran, cinq parties, une information par partie.', 'One screen, five parts, one piece of information per part.')}</p>
          </div>
          <div className="mt-6 md:col-span-12 md:mt-[8vh]">
            <Anatomy t={t} />
          </div>
          <div className="md:col-span-8 md:col-start-5 md:mt-[12vh]">
            <p className={`${FT} mb-6 max-w-[460px] text-black/70`}>{t('Une teinte par état, toujours accompagnée de son mot. Le rose est réservé au hors cible : c’est la seule couleur vive du système.', 'One tint per state, always with its word. Rose is kept for off target: it is the only bright colour in the system.')}</p>
            <Tints t={t} />
          </div>

          {/* the system sheet, folded in the gallery, open in the study */}
          <div className="md:col-span-12 md:mt-[6vh]">
            <Why label={t('La planche du système : le verre en millimètres, les points, la typographie, les vibrations, l’iPhone', 'The system sheet: the glass in millimetres, the dots, the type, the vibrations, the iPhone')} className={FT} inner="pt-8 md:pt-[6vh]">
              <ErgSystem t={t} />
            </Why>
          </div>

          {/* what the object asks of the engineering: decided, and still to be checked */}
          <div className="md:col-span-8 md:col-start-5 md:mt-[12vh]">
            <p className={`${H} max-w-[26ch]`}>{t('Ce que l’objet demande à l’ingénierie.', 'What the object asks of engineering.')}</p>
            <div className={`${FT} mt-6`}>
              <div className={`hidden grid-cols-8 gap-x-3 border-t ${LINE} pb-2 pt-3 text-black/60 lg:grid`}>
                <span className="col-span-2">{t('Contrainte', 'Constraint')}</span>
                <span className="col-span-3 col-start-3">{t('Ce que j’ai décidé', 'What I decided')}</span>
                <span className="col-span-3 col-start-6">{t('Ce qui reste à valider', 'What is left to check')}</span>
              </div>
              {[
                [t('L’allure', 'The pace'), t('L’allure GPS saute d’un instant à l’autre. La trame affiche une allure lissée sur les dernières secondes ; l’écran « GPS faible » la retire quand le signal ne suit plus.', 'GPS pace jumps from one moment to the next. The pattern shows a pace smoothed over the last seconds; the “Weak GPS” screen removes it when the signal no longer keeps up.'), t('La durée du lissage : trop courte, la trame clignote ; trop longue, elle signale en retard un départ trop rapide.', 'The smoothing window: too short, the pattern flickers; too long, it flags a fast start too late.')],
                [t('L’écran', 'The screen'), t('Un OLED souple, courbé dans un seul sens, comme les premiers bracelets à écran courbe. Le verre reste teinté en permanence pendant l’effort.', 'A flexible OLED, curved in one direction only, like the first curved-screen bands. The glass stays tinted throughout the effort.'), t('La lisibilité de la teinte en plein soleil, et ce que coûte un fond teinté plutôt que noir.', 'How readable the tint is in full sun, and what a tinted ground costs compared with black.')],
                [t('La batterie', 'The battery'), t('9,4 cm³ de titane laissent peu de place. L’écran ne s’allume qu’au coup d’œil, le GPS ne tourne que pendant la séance.', '9.4 cm³ of titanium leave little room. The screen only lights at a glance, the GPS only runs during the session.'), t('L’autonomie réelle sur une séance d’une heure. Aucun chiffre n’est avancé ici : il faut un ingénieur électronique.', 'Real battery life over a one-hour session. No figure is given here: it needs an electronics engineer.')],
                [t('Les vibrations', 'The vibrations'), t('Le moteur loge dans la tête de la manchette, sous le verre, sur le dessus du poignet.', 'The motor sits in the head of the cuff, under the glass, on top of the wrist.'), t('Que les trois formes se distinguent bras en mouvement (hypothèse 3, plus bas).', 'That the three shapes can be told apart with the arm swinging (assumption 3, below).')],
              ].map(([k, d, v]) => (
                <div key={k} className={`grid grid-cols-1 gap-x-3 gap-y-1 border-t ${LINE} py-3 lg:grid-cols-8`}>
                  <span className="font-medium lg:col-span-2">{k}</span>
                  <span className="lg:col-span-3 lg:col-start-3 lg:pr-4">{d}</span>
                  <span className="text-black/60 lg:col-span-3 lg:col-start-6">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 07 — STEPPING BACK: nothing here has been run with. What would be checked first, and what would prove it wrong */}
        <section className="grid grid-cols-1 gap-x-3 gap-y-8 pt-24 md:grid-cols-12 md:gap-y-10 md:pt-[22vh]">
          <div className="md:col-span-8 md:col-start-5 md:row-start-1">
            <p className={`${HX} max-w-[22ch]`}>{t('Personne n’a encore couru avec. Voici ce que je vérifierais d’abord, et ce qui me donnerait tort.', 'Nobody has run with it yet. Here is what I would check first, and what would prove me wrong.')}</p>
          </div>
          <Note label={t('07 → Avec du recul', '07 → Stepping back')} more={t('La première version', 'The first version')} className="max-md:order-first md:col-span-3 md:row-start-1 md:pt-[9px]">
            <p>{t('La première version tient en une séance type, le fractionné sur piste, et trois états : effort, hors cible, récupération. Le reste attend le test.', 'The first version covers one type of session, intervals on a track, and three states: effort, off target, recovery. The rest waits for the test.')}</p>
            <p>{t('La lecture en trois temps ne dépend pas de la manchette : elle pourrait équiper l’écran rond de n’importe quelle montre.', 'The three-beat read does not depend on the cuff: it could equip the round screen of any watch.')}</p>
          </Note>
          <div className="text-[14px] leading-[1.6] md:col-span-8 md:col-start-5 md:mt-[4vh] md:text-[clamp(13px,0.78vw,17px)]">
            <div className={`hidden grid-cols-8 gap-x-3 border-t ${LINE} pb-2 pt-3 text-black/60 lg:grid`}>
              <span className="col-span-3">{t('Les trois hypothèses les plus risquées', 'The three riskiest assumptions')}</span>
              <span className="col-span-2 col-start-4">{t('Ce que j’observerais', 'What I would watch')}</span>
              <span className="col-span-3 col-start-6">{t('Ce qui me donnerait tort', 'What would prove me wrong')}</span>
            </div>
            {[
              {
                h: t('La teinte se lit avant le mot, même dehors.', 'The tint is read before the word, even outdoors.'),
                o: t('Si le coureur nomme l’état d’un regard, en plein soleil et en mouvement, sans lire le mot.', 'Whether the runner names the state at a glance, in full sun and in motion, without reading the word.'),
                w: t('Un gris et un bleu confondus au soleil. L’état devrait passer par la forme de l’écran, ou par la vibration seule.', 'A grey and a blue mixed up in sunlight. The state would have to come through the shape of the screen, or vibration alone.'),
              },
              {
                h: t('Le verre tourné vers le pouce se lit mieux qu’un cadran rond.', 'The glass turned towards the thumb reads better than a round dial.'),
                o: t('L’angle dont le coureur tourne vraiment le poignet, avec la planche papier puis sur piste, face au cadran rond.', 'The angle the runner really turns the wrist, with the paper sheet then on the track, against the round dial.'),
                w: t('Le même geste qu’avec un cadran rond, ce que le calcul laisse déjà craindre pour le chiffre. Il faudrait alors placer le chiffre dans la courbe.', 'The same movement as with a round dial, which the calculation already suggests for the figure. The figure would then have to move into the bend.'),
              },
              {
                h: t('Trois vibrations se distinguent sans regarder.', 'Three vibrations can be told apart without looking.'),
                o: t('Si le coureur les reconnaît bras en mouvement, sans l’écran, sur une séance entière.', 'Whether the runner recognises them with the arm swinging, without the screen, over a whole session.'),
                w: t('Des signaux confondus ou manqués. Il n’en faudrait qu’un, et l’écran ferait le reste.', 'Signals mixed up or missed. There would be only one, and the screen would do the rest.'),
              },
            ].map((x, i) => (
              <div key={i} className={`grid grid-cols-1 gap-x-3 gap-y-2 border-t ${LINE} py-4 lg:grid-cols-8 md:py-[2.2vh]`}>
                <p className={`${HM} lg:col-span-3 lg:pr-[8%]`}>
                  <span className="tabular-nums text-black/60">{i + 1}</span> {x.h}
                </p>
                <p className="max-lg:mt-1 lg:col-span-2 lg:col-start-4 lg:pr-4">
                  <span className="text-black/60 lg:hidden">{t('J’observerais : ', 'I would watch: ')}</span>
                  {x.o}
                </p>
                <p className="lg:col-span-3 lg:col-start-6 md:max-w-[44ch]">
                  <span className="text-black/60 lg:hidden">{t('Me donnerait tort : ', 'Would prove me wrong: ')}</span>
                  {x.w}
                </p>
              </div>
            ))}
            <div className={`border-t ${LINE} py-4 text-black/70 lg:grid lg:grid-cols-8 lg:gap-x-3 md:py-[2.2vh]`}>
              <span className={`${HM} block text-[#0a0a0a] max-lg:mb-2 lg:col-span-3`}>{t('Comment je saurais que ça marche.', 'How I would know it works.')}</span>
              <ul className="space-y-2 lg:col-span-5 lg:col-start-4 md:max-w-[64ch]">
                <li>{t('Le temps de regard : l’état nommé en moins d’une seconde, mesuré sur une vidéo au ralenti du coureur.', 'Glance time: the state named in under a second, measured on a slow-motion video of the runner.')}</li>
                <li>{t('Les répétitions tenues dans la cible : la même séance courue deux fois, avec Erg puis avec sa montre habituelle.', 'Repetitions held on target: the same session run twice, with Erg then with the runner’s usual watch.')}</li>
                <li>{t('Les regards doublés : combien de fois le coureur doit regarder une seconde fois pour comprendre.', 'Double glances: how many times the runner has to look a second time to understand.')}</li>
              </ul>
            </div>
            <p className={`border-t ${LINE} pt-3 text-black/70 lg:grid lg:grid-cols-8 lg:gap-x-3 md:pt-[2.2vh]`}>
              <span className={`${HM} block text-[#0a0a0a] max-lg:mb-2 lg:col-span-3`}>{t('Par quoi je commencerais.', 'Where I would start.')}</span>
              <span className="lg:col-span-5 lg:col-start-4 md:max-w-[64ch]">
                {t('Un essai papier à l’échelle 1 : cinq bandes à découper et poser sur le poignet, lues bras dans l’axe puis en trottinant, avec le cadran rond pour comparer. Puis cinq coureurs sur piste, une séance chacun, autour de trois moments : le départ, la cinquième répétition, la récupération. ', 'A full-scale paper trial: five strips to cut out and lay on the wrist, read with the arm in line then while jogging, with the round dial to compare. Then five runners on a track, one session each, around three moments: the start, the fifth repetition, the recovery. ')}
                <a href="/erg/essai-lecture.pdf" target="_blank" rel="noreferrer" className="px-quiet text-[#0a0a0a] underline decoration-black/25 underline-offset-[3px] hover:decoration-black">
                  {t('Télécharger la planche d’essai (PDF)', 'Download the trial sheet (PDF)')} ↓
                </a>
              </span>
            </p>
          </div>
          <div className={`${FT} space-y-1 border-t ${LINE} pt-3 text-black/60 md:col-span-8 md:col-start-5 md:mt-[8vh]`}>
            <p className="text-[#0a0a0a]">{t('Sources', 'Sources')}</p>
            <p>{t('La séance, les allures et les valeurs affichées sont fictives.', 'The session, the paces and the values shown are fictional.')}</p>
            <p><a className="underline underline-offset-2" href="https://link.springer.com/chapter/10.1007/978-3-319-58637-3_22" target="_blank" rel="noreferrer">McMillan, The Smartwatch in Multi-device Interaction, DUXU 2017, Springer LNCS 10289</a></p>
            <p><a className="underline underline-offset-2" href="https://www.csc2.ncsu.edu/faculty/healey/download/tvcg.12a.pdf" target="_blank" rel="noreferrer">Healey &amp; Enns, Attention and Visual Memory in Visualization and Computer Graphics, IEEE TVCG, 2012</a></p>
            <p><a className="underline underline-offset-2" href="https://journals.sagepub.com/doi/10.1177/0018720813485089" target="_blank" rel="noreferrer">Kwon, Yi &amp; Zhu, ReadingMate: The Effect of the Content Stabilizing Technique, Font Size, and Interline Spacing on the Letter-Counting Task Performance of Treadmill Runners, Human Factors, 2013</a></p>
            <p><a className="underline underline-offset-2" href="https://www.cs.ubc.ca/labs/spin/node/58" target="_blank" rel="noreferrer">Karuei et al., Vibration Perception in Mobile Contexts, Graphics Interface, 2010</a></p>
          </div>
        </section>
      </div>

      <div className="h-24 md:h-[16vh]" />
      <NextProject path={pathname} whole />
    </main>
  );
}
