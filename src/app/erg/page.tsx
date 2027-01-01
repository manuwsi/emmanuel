'use client';

import { Fragment, ReactNode, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { FT } from '@/components/project/ProjectPage';
import { useT } from '@/components/i18n';
import { ReadingLine, ReadingProvider, ReadingSwitch, Why, useReading } from '@/components/proxy/Reading';
import Header from '@/components/Header';
import NextProject from '@/components/dot/NextProject';
import { Colophon, G, Head, Part, READ, Rows, SAY, T10, T7, Txt, Words } from '@/components/case/Grid';
import '@/components/proxy/proto.css';
import styles from './elan.module.css';
import Run from './Run';
import GlassText from './GlassText';
import ErgSystem, { GlassPlate } from './System';
import { PhoneEdit, PhoneHome, PhoneProgress, PhoneSent, PhoneSummary } from './Phone';

type T = <V,>(fr: V, en: V) => V;

/** The folio's display voice, the same sizes as the other leading cases. */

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
  { f: '08-chrecup', name: t('Changement : récup', 'Switch: recovery') },
  { f: '09-recup', name: t('Récupération', 'Recovery') },
  { f: '10-finrecup', name: t('Fin de récup', 'End of recovery') },
  { f: '11-go', name: t('Changement : effort', 'Switch: effort') },
  { f: '12-derniere', name: t('Dernière répétition', 'Last rep') },
  { f: '13-pause', name: t('Pause', 'Pause') },
  { f: '14-gps', name: t('GPS faible', 'Weak GPS') },
  { f: '15-calme', name: t('Retour au calme', 'Cool-down') },
  { f: '16-resume', name: t('Résumé', 'Summary') },
  { f: '17-coeur', name: t('Option : récup au cœur', 'Option: heart-rate recovery') },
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
    { k: 'effort', name: t('Effort', 'Effort'), says: t('Quatrième répétition sur huit. Il reste 320 m, à 4:02 /km.', 'Fourth repetition of eight. 320 m to go, at 4:02 /km.') },
    { k: 'vite', name: t('Trop vite', 'Too fast'), says: t('Le verre rosit : 3:48 /km pour une cible à 4:00, la ligne demande de ralentir.', 'The glass turns rose: 3:48 /km against a 4:00 target, the line says to slow down.') },
    { k: 'recup', name: t('Récup', 'Recovery'), says: t('Le verre bleuit : 42 secondes de récupération avant le prochain 400 m.', 'The glass turns blue: 42 seconds of recovery before the next 400 m.') },
  ] as const;
  const [on, setOn] = useState(0);
  return (
    <figure className="-mx-2 bg-[#0b0c0e] px-2 pb-8 pt-[9vh] text-white md:-mx-3 md:px-3 md:pb-10 lg:pt-[12svh]">
      <div className={G}>
      <div className={`relative lg:col-span-8 lg:col-start-3 ${styles.cap2}`} style={{ aspectRatio: '2080 / 880' }}>
        {states.map((s, i) => (
          <Image
            key={s.k}
            src={`/elan/w2/stage-${s.k}.webp`}
            alt={t(`L’écran de la manchette, état ${s.name}`, `The cuff’s screen, ${s.name} state`)}
            width={2080}
            height={880}
            sizes="(max-width: 1024px) 96vw, 66vw"
            className="absolute inset-0 h-full w-full transition-opacity duration-[900ms] ease-[var(--ease-state)]"
            style={{ opacity: i === on ? 1 : 0 }}
            loading="eager"
            quality={92}
          />
        ))}
      </div>
      </div>
      <figcaption className={`${FT} ${G} mt-[7vh] gap-y-4 lg:mt-[10svh]`}>
        <div role="group" aria-label={t('État de l’écran', 'Screen state')} className="flex gap-5 lg:col-span-4 lg:col-start-3">
          {states.map((s, i) => (
            <button key={s.k} type="button" onClick={() => setOn(i)} aria-pressed={i === on} className={`px-quiet ${i === on ? 'text-white' : 'text-white/45 hover:text-white/80'}`}>
              {s.name}
            </button>
          ))}
        </div>
        <p className="max-w-[440px] text-white/70 lg:col-span-4 lg:col-start-7" aria-live="polite">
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
          </svg>
          <GlassText word="Effort · 4/8" fig={String(left)} unit="M" sub="4:02 /km" />
        </div>
      </div>
      <figcaption className={`${FT} mt-4 grid grid-cols-1 gap-x-3 md:grid-cols-12`}>
        <span className="tabular-nums text-black/60 md:col-span-6">{t(`Piste de 400 m, couloir 1 : ${Math.round(d)} m courus depuis la ligne d’arrivée`, `400 m track, lane 1: ${Math.round(d)} m run from the finish line`)}</span>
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
  const [seen, setSeen] = useState(false);
  const [loaded, setLoaded] = useState(0);
  // the three layers are fetched with the page, and the read only starts once they are all decoded: nothing pops in late
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setSeen(true);
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (seen && loaded >= 3) setRun((n) => (n === 0 ? 1 : n));
  }, [seen, loaded]);
  // never wait forever on a slow network
  useEffect(() => {
    if (!seen) return;
    const id = window.setTimeout(() => setLoaded(3), 2500);
    return () => window.clearTimeout(id);
  }, [seen]);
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
    [t('0,2 s', '0.2 s'), t('La teinte', 'The tint'), t('Vue du coin de l’œil : effort, récupération ou hors cible.', 'Seen from the corner of the eye: effort, recovery or off target.')],
    [t('0,5 s', '0.5 s'), t('Le mot', 'The word'), t('Toujours au même endroit, il confirme la teinte.', 'Always in the same place, it confirms the tint.')],
    [t('1 s', '1 s'), t('Le chiffre', 'The figure'), t('Un seul : ce qu’il reste à faire.', 'Only one: what is left to do.')],
  ];
  return (
    <div className={`${G} items-start gap-y-8`}>
      <button ref={ref} type="button" onClick={() => setRun((n) => n + 1)} className={`block w-full text-left lg:col-span-8 ${styles.cap2}`} aria-label={t('Rejouer la lecture en trois temps', 'Replay the three-beat read')}>
        <span className="relative block w-full overflow-hidden rounded-full" style={{ aspectRatio: '2080 / 880' }}>
          {[0, 1, 2].map((i) => (
            <Image key={i} src={`/elan/w2/glance2-${i}.webp`} alt="" width={2080} height={880} loading="eager" onLoad={() => setLoaded((n) => n + 1)} sizes="(max-width: 768px) 92vw, 960px" quality={92} className="absolute inset-0 h-full w-full transition-opacity duration-[220ms] ease-out" style={{ opacity: beat >= i ? 1 : 0 }} />
          ))}
        </span>
      </button>
      <div className={`${FT} lg:col-span-3 lg:col-start-10`}>
        <ol className="grid grid-cols-3 gap-x-3 lg:grid-cols-1 lg:gap-y-[3.2svh]">
          {beats.map(([time, name, text], i) => (
            <li key={i} className="transition-opacity duration-150" style={{ opacity: beat >= i ? 1 : 0.3 }}>
              <span className={`${SAY} block tabular-nums`}>{time}</span>
              <span className="mt-2 block font-medium">{name}</span>
              <span className="mt-1 block max-w-[34ch] text-black/60 max-md:hidden">{text}</span>
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-[34ch] text-black/60 lg:mt-[4svh]">{t('Animation à vitesse réelle, sur les durées cibles. Appuyer sur le verre pour la rejouer.', 'Animation at real speed, on the target durations. Press the glass to replay it.')}</p>
      </div>
    </div>
  );
}

/** The research behind the rules of the glass: what each study shows, and what I did with it. */
function Grounding({ t }: { t: T }) {
  const rows = [
    {
      src: 'McMillan, 2017',
      href: 'https://link.springer.com/chapter/10.1007/978-3-319-58637-3_22',
      finding: t('Filmés au quotidien, les coups d’œil à une montre connectée durent en général moins de 3 secondes et se font sans la toucher.', 'Filmed in daily life, glances at a smartwatch generally last under 3 seconds and involve no touch.'),
      rule: t('Pendant l’effort, aucun écran ne se touche ni ne défile.', 'During the effort, no screen is touched or scrolled.'),
    },
    {
      src: 'Healey & Enns, 2012',
      href: 'https://www.csc2.ncsu.edu/faculty/healey/download/tvcg.12a.pdf',
      finding: t('Ce qui se repère en moins de 200 à 250 ms, avant même un mouvement des yeux, est dit pré-attentif. La teinte en fait partie.', 'What is spotted in under 200 to 250 ms, before the eyes even move, is called preattentive. Hue is one such feature.'),
      rule: t('L’état est donné par la teinte de tout le verre, visible du coin de l’œil.', 'The state is given by the tint of the whole glass, visible from the corner of the eye.'),
    },
    {
      src: 'Kwon, Yi & Zhu, 2013',
      href: 'https://journals.sagepub.com/doi/10.1177/0018720813485089',
      finding: t('Lire en courant est difficile parce que la tête monte et descend à chaque foulée. La taille des caractères joue sur la réussite.', 'Reading while running is hard because the head moves up and down with every stride. Type size affects success.'),
      rule: t('Un seul chiffre par écran, le plus grand possible.', 'One figure per screen, as large as possible.'),
    },
    {
      src: 'Karuei et al., 2010',
      href: 'https://www.cs.ubc.ca/labs/spin/node/58',
      finding: t('En marchant, on détecte nettement moins de vibrations qu’assis (54 % contre 74 %). Les poignets sont les plus sensibles des zones testées.', 'While walking, people detect far fewer vibrations than when sitting (54% against 74%). The wrists are the most sensitive of the sites tested.'),
      rule: t('Trois signaux seulement, de formes très différentes. La vibration précède chaque changement.', 'Only three signals, with very different shapes. The vibration comes before each change.'),
    },
  ];
  return (
    <figure className={FT}>
      <div className="hidden grid-cols-[170px_1fr_1fr] gap-3 pb-2 text-black/60 md:grid">
        <span>{t('Source', 'Source')}</span>
        <span>{t('Ce qu’elle montre', 'What it shows')}</span>
        <span>{t('Ce que j’en ai fait', 'What I did with it')}</span>
      </div>
      {rows.map((r) => (
        <div key={r.src} className="grid grid-cols-1 gap-1 py-3 md:grid-cols-[170px_1fr_1fr] md:gap-3">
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
      className="h-auto w-full min-w-[640px] max-w-[1000px]"
      role="img"
      aria-label={t('Partition des vibrations : une longue au départ, deux rapides hors cible, trois courtes avant chaque changement.', 'Vibration score: one long at the start, two quick ones off target, three short ones before each change.')}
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
      <text x={30} y={y + 96} fontSize={13} fill="#0a0a0a" fillOpacity={0.5}>{t('Effort, 400 m', 'Effort, 400 m')}</text>
      <text x={628} y={y + 96} fontSize={13} fill="#0a0a0a" fillOpacity={0.5}>{t('Récupération, 1:00', 'Recovery, 1:00')}</text>
    </svg>
  );
}


/** A screen of the cuff, never larger than its pixels. */
function Watch({ f, name, t, size = 'm' }: { f: string; name: string; t: T; size?: 's' | 'm' | 'l' }) {
  return (
    <figure className={size === 'l' ? styles.wL : size === 's' ? styles.wS : styles.wM}>
      <Image src={`/elan/w2/${f}.webp`} alt={t(`Écran de la manchette : ${name}`, `Cuff screen: ${name}`)} width={1040} height={440} sizes={size === 's' ? '(max-width: 1024px) 78vw, 25vw' : size === 'm' ? '(max-width: 1024px) 78vw, 33vw' : '(max-width: 1024px) 100vw, 50vw'} className="block h-auto w-full" />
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
function Phase({ tone, lap, lapLabel, word, title, text, children }: { tone: 'plain' | 'effort' | 'fast' | 'rest'; air?: 'tight' | 'open' | 'wide'; lap: number; lapLabel: string; word: string; figure?: string; unit?: string; title: string; text: ReactNode; flip?: boolean; children: ReactNode }) {
  return (
    <section className={`fine-wide ${styles.phase}`} data-tone={tone}>
      <div className={`${G} items-start gap-y-5`}>
        <div className="lg:col-span-6">
          <p className="flex items-center gap-3 text-[13px] leading-none">
            <Laps at={lap} label={lapLabel} />
            <span>{word}</span>
          </p>
          <h3 className={`${SAY} mt-5 max-w-[20ch]`}>{title}</h3>
        </div>
        <div className={`${FT} max-w-[440px] opacity-70 [text-wrap:pretty] lg:col-span-4 lg:col-start-7 lg:pr-6 lg:pt-[calc(33px+0.5vw)]`}>{text}</div>
      </div>
      <div className="pt-10 lg:pt-[7svh]">{children}</div>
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
  // the gallery is the short case; the study is the same page with everything unfolded
  const { study, set } = useReading();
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

      {/* OPENING — the name, what it is, the facts; the object on the body, whole, screen off */}
      <section className="grid grid-cols-1 gap-x-3 px-2 pb-16 pt-[76px] md:px-3 lg:min-h-[100svh] lg:grid-cols-12 lg:grid-rows-[1fr_auto] lg:pb-[44px] lg:pt-[11svh]">
        <div className="lg:col-span-4 lg:pr-6">
          <span className="flex items-center gap-[5px]" aria-hidden>
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i} className="block h-[7px] w-[7px] rounded-full" style={{ background: i === 4 ? '#de708e' : '#0a0a0a', opacity: i < 5 ? 1 : 0.18 }} />
            ))}
          </span>
          <h1 className={`${SAY} mt-7`}>Erg</h1>
          <p className={`${SAY} max-w-[17ch] text-black/50`}>{t('Manchette de course et appli de fractionné, pensées pour le coup d’œil', 'A running cuff and an interval app, designed for the glance')}</p>
          <p className={`${FT} mt-6 max-w-[38ch] lg:mt-[4svh]`}>{t('Savoir où on en est dans sa séance en une seconde, sans casser sa foulée.', 'Know where you are in your session in one second, without breaking stride.')}</p>
        </div>
        <figure className="-mx-2 mt-10 md:mx-0 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:flex lg:flex-col lg:items-end lg:justify-end">
          <Image src="/elan/b/hanche.jpg" alt={t('Photographie de concept en noir et blanc : main sur la hanche entre deux répétitions, la manchette au poignet gauche, écran éteint', 'Black and white concept photograph: hand on the hip between two repetitions, the cuff on the left wrist, screen off')} width={1792} height={2400} priority sizes="(max-width: 768px) 100vw, 44vw" quality={90} className="block h-auto w-full lg:h-[calc(100svh-11svh-44px)] lg:w-auto" />
        </figure>
        <dl className={`${FT} mt-9 grid max-w-[440px] grid-cols-[92px_minmax(0,1fr)] gap-x-3 lg:col-span-4 lg:row-start-2 lg:mt-0 lg:self-end`}>
          {facts.map(([k, v]) => (
            <Fragment key={k}>
              <dt className="text-black/60">{k}</dt>
              <dd>{v}</dd>
            </Fragment>
          ))}
        </dl>
      </section>

      {/* THE PRODUCT: the glass is a track */}
      <Part chapter={t('Le produit', 'The product')}>
        <Head
          say={t('Le verre a la forme d’une piste de 400 mètres, sans cadran.', 'The glass has the shape of a 400-metre track, with no dial.')}
          a={
            <>
              <p className="text-[#0a0a0a]">{t('Une manchette ouverte en titane, avec un seul écran, un verre long tourné vers l’œil.', 'An open titanium cuff with a single screen, a long glass turned towards the eye.')}</p>
              {study && <p>{t('Les points s’allument autour du verre à mesure de la distance courue, depuis la même ligne d’arrivée et dans le même sens que sur la piste : un repère que le coureur connaît déjà. L’allure se lit dans la courbe côté pouce, la première visible quand le bras est dans l’axe.', 'The dots light up round the glass as distance is run, from the same finish line and in the same direction as on the track: a landmark the runner already knows. The pace reads in the thumb-side bend, the first part in view when the arm is in line.')}</p>}
            </>
          }
        />
        <div className="pt-14 lg:pt-[10svh]">
          <TrackParallel t={t} />
        </div>
      </Part>
{study && (
      <div className="mt-12 px-2 md:px-3 lg:mt-[10svh]">
        <GlassStage t={t} />
      </div>
)}

      {/* THE SHORT OPENING (gallery): the problem on the left, what Erg does on the axis, on one line */}
      {!study && (
        <Part chapter={t('L’essentiel', 'The essentials')}>
          <div className={`${G} items-start gap-y-8`}>
            <p className={`${SAY} max-w-[22ch] lg:col-span-5`}>{t('En fractionné, le coureur n’accorde à sa montre qu’un coup d’œil, et les montres de sport affichent tout à la fois.', 'During intervals, the runner gives the watch no more than a glance, and sports watches show everything at once.')}</p>
            <p className={`${READ} max-w-[44ch] lg:col-span-6 lg:col-start-7`}>{t('Avec Erg, la séance se prépare sur l’iPhone, se lit sur le verre et se juge à la fin. Le verre donne d’abord une teinte, puis un mot, puis un chiffre.', 'With Erg, the session is prepared on the iPhone, read on the glass and judged at the end. The glass gives a tint first, then a word, then a figure.')}</p>
          </div>
        </Part>
      )}

      {/* THE ESSENTIALS — the thirty-second read */}
{study && (
      <Part chapter={t('L’essentiel', 'The essentials')}>
        <Head
          size={READ}
          wide
          say={
            <p>
            {t('En fractionné, le coureur n’accorde à sa montre qu’un coup d’œil, et les montres de sport affichent tout à la fois. Avec Erg, la séance se prépare sur l’iPhone, se lit sur le verre et se juge à la fin. Le verre donne d’abord une teinte, puis un mot, puis un chiffre : l’état de la séance est connu avant d’avoir lu.', 'During intervals, the runner gives the watch no more than a glance, and sports watches show everything at once. With Erg, the session is prepared on the iPhone, read on the glass and judged at the end. The glass gives a tint first, then a word, then a figure: the state of the session is known before anything is read.')}
            </p>
          }
          a={<p>{t('Le case suit une séance de 8 × 400 m, de sa préparation sur le téléphone au résumé final. Il comprend la manchette modélisée en 3D, 17 écrans pour le verre, 5 pour l’iPhone et la séance jouable en entier. Rien n’a encore été testé en courant. Un coureur qui pratique le fractionné a donné un premier avis.', 'The case follows an 8 × 400 m session, from its preparation on the phone to the final summary. It includes the cuff modelled in 3D, 17 screens for the glass, 5 for the iPhone and the whole session, playable. Nothing has been tested while running yet. A runner who does intervals gave a first opinion.')}</p>}
          b={
            <>
            <Why label={t('Le point de départ', 'The starting point')} className="mt-3">
              <p>{t('Le projet part d’une pratique : le fractionné en solo sur piste, où la montre tient lieu d’entraîneur. Les montres de sport mesurent tout. La difficulté tient à ce qu’elles affichent au moment où le coureur a le moins de temps pour regarder.', 'The project starts from a practice: intervals alone on a track, where the watch stands in for a coach. Sports watches measure everything. The difficulty lies in what they show at the moment the runner has the least time to look.')}</p>
            </Why>
              <ReadingLine className="text-black/60" />
            </>
          }
        />
      </Part>
)}

      {/* THE PROBLEM */}
{study && (
      <Part chapter={t('Le problème', 'The problem')}>
        <Head
          say={t('Une séance de fractionné pose trois questions. Les montres comparées n’y répondent pas d’un coup d’œil.', 'An interval session raises three questions. The watches I compared do not answer them at a glance.')}
          a={
            <Why label={t('Le contexte', 'The context')}>
            <p>{t('La comparaison porte sur les écrans de séance de Garmin, de l’Apple Watch, de Runna et de Strava.', 'The comparison covers the session screens of Garmin, the Apple Watch, Runna and Strava.')}</p>
            <p>{t('Un coureur qui pratique le fractionné m’a confirmé qu’en courant, il ne regarde que la distance restante et l’allure. Le reste attend la fin de la séance.', 'A runner who does intervals confirmed that while running he only looks at the distance left and the pace. The rest waits until the session is over.')}</p>
            </Why>
          }
        />
        <Rows
          sep={t(' : ', ': ')}
          head={[t('Question du coureur', 'The runner’s question'), t('Moment', 'When'), t('Ce que font les montres', 'What watches do')]}
          rows={[
              { n: t('Avant', 'Before'), q: t('Qu’est-ce que je cours aujourd’hui ?', 'What am I running today?'), a: t('Créer une séance d’intervalles sur la montre demande de traverser plusieurs écrans de réglages.', 'Building an interval session on the watch means going through several settings screens.') },
              { n: t('Pendant', 'During'), q: t('Où j’en suis, et suis-je à la bonne allure ?', 'Where am I, and am I on pace?'), a: t('Les écrans de données affichent plusieurs champs de même importance. Le coup d’œil devient une lecture.', 'Data screens show several fields of equal weight. The glance turns into reading.') },
              { n: t('Après', 'After'), q: t('Ai-je tenu ma séance ?', 'Did I hold my session?'), a: t('Le résumé liste les tours et les moyennes. La réponse reste à déduire.', 'The summary lists laps and averages. The answer is left to work out.') },
          ].map((x) => ({ k: x.q, a: x.n, b: x.a }))}
        />
      </Part>
)}

      {/* THE PRINCIPLE: what the eye does in one second, and the research the rules stand on */}
      <Part chapter={t('Le principe', 'The principle')}>
        <Head
          say={t('La teinte, le mot, le chiffre.', 'Tint, word, figure.')}
          a={
            <>
              <p className="text-[#0a0a0a]">{t('Trois couches qui se lisent toujours dans le même ordre.', 'Three layers that are always read in the same order.')}</p>
              {study && (<Why label={t('La méthode', 'The method')}>
            <p>{t('Avant de dessiner les écrans, j’ai fixé l’ordre de lecture et une durée cible par couche, puis appuyé chaque règle sur une étude publiée. Tous les écrans de la séance appliquent ce principe.', 'Before drawing the screens, I set the reading order and a target duration per layer, then grounded each rule in a published study. Every screen of the session applies this principle.')}</p>
              </Why>)}
            </>
          }
        />
        <div className="pt-14 lg:pt-[10svh]">
          <Glance t={t} />
        </div>
{study && (
        <div className={`${G} pt-10 lg:pt-[6svh]`}>
          <div className="lg:col-span-6 lg:col-start-7">
            <Why label={t('Les quatre études derrière ces règles', 'The four studies behind these rules')} className={FT} inner="pb-1 md:pt-10">
              <Grounding t={t} />
            </Why>
          </div>
        </div>
)}
      </Part>

      {/* THE OBJECT: a cuff rather than a watch, and what its geometry does and does not prove */}
      <Part chapter={t('L’objet', 'The object')}>
        <Head
          say={t('Une manchette, parce qu’en course l’avant-bras reste dans l’axe, pouce vers le haut.', 'A cuff, because when running the forearm stays in line, thumb up.')}
          a={
            study && <Why label={t('Le dessin', 'The design')}>
            <p>{t('Une montre ronde se lit le bras ramené devant soi. La manchette est ouverte, en titane microbillé. Son verre de 52 × 22 mm s’enroule sur le poignet et se décale vers le pouce, pour que sa courbe fasse face à l’œil sans tourner le poignet.', 'A round watch is read with the arm brought in front of you. The cuff is open, in bead-blasted titanium. Its 52 × 22 mm glass wraps over the wrist and shifts towards the thumb, so that its curve faces the eye without turning the wrist.')}</p>
            <p>{t('J’ai exploré trois directions de forme et gardé celle qui servait le mieux la lecture en trois temps. La pièce fait 9,4 cm³ de titane, pour une ouverture de 30 mm.', 'I explored three form directions and kept the one that best served the three-beat read. The piece is 9.4 cm³ of titanium, with a 30 mm opening.')}</p>
            </Why>
          }
        />
        <div className={`${G} gap-y-3 pt-14 lg:pt-[10svh]`}>
          <figure className="lg:col-span-6">
              <Image src="/elan/b/gros.jpg" alt={t('Photographie de concept : la manchette vue côté petit doigt, la nervure polie et la lame qui épouse le poignet', 'Concept photograph: the cuff seen from the little-finger side, the polished ridge and the blade following the wrist')} width={1856} height={2304} sizes="(max-width: 768px) 100vw, 40vw" quality={88} className="block h-auto w-full" />
          </figure>
          <figure className="lg:col-span-5 lg:col-start-8 lg:self-end">
              <Image src={t('/elan/b/coupe-fr.jpg', '/elan/b/coupe-en.jpg')} alt={t('Coupe du poignet gauche avec la manchette : radius, cubitus, tendons, verre décalé vers le pouce, ouverture de 30 mm, regard au repos sur la courbe', 'Section of the left wrist with the cuff: radius, ulna, tendons, glass shifted towards the thumb, 30 mm opening, gaze at rest on the curve')} width={1600} height={2000} sizes="(max-width: 768px) 100vw, 40vw" quality={92} className="block h-auto w-full" />
          </figure>
        </div>

        {/* the honest part of the geometry: what the model says, and what it does not */}
{study && (
        <div className={`${G} items-start gap-y-8 pt-24 lg:pt-[16svh]`}>
          <p className={`${SAY} max-w-[22ch] lg:col-span-6`}>{t('Mesuré sur le modèle 3D, l’avantage de la manchette ne concerne que la teinte.', 'Measured on the 3D model, the cuff’s advantage only concerns the tint.')}</p>
          {[
                [t('Au repos', 'At rest'), '31°', t('La courbe du verre est vue presque de face : la teinte se voit sans bouger le poignet.', 'The curve of the glass is seen almost square-on: the tint shows without moving the wrist.')],
                [t('Pour lire le chiffre', 'To read the figure'), '≈ 48°', t('Le poignet doit tourner d’environ 48°, autant qu’avec un cadran rond.', 'The wrist has to turn about 48°, as much as with a round dial.')],
          ].map(([k, v, x], i) => (
            <div key={k} className={`${FT} ${i ? T10 : T7} lg:pr-6 lg:pt-[0.5vw]`}>
              <p className="text-black/60">{k}</p>
              <p className={`${SAY} mt-1 tabular-nums`}>{v}</p>
              <p className="mt-3 max-w-[40ch] text-black/70">{x}</p>
            </div>
          ))}
          <p className={`${FT} max-w-[60ch] text-black/60 lg:col-span-6 lg:col-start-7`}>{t('Angles calculés pour une posture de course supposée : œil 53 cm au-dessus du poignet, 19 cm en arrière, 15 cm vers l’intérieur. L’essai papier servira à les mesurer.', 'Angles computed for an assumed running posture: eye 53 cm above the wrist, 19 cm behind, 15 cm inwards. The paper trial will measure them.')}</p>
        </div>
)}

{study && (
        <div className={`${G} gap-y-3 pt-24 lg:pt-[16svh]`}>
          <figure className="bg-black lg:col-span-5 lg:self-end">
              <Image src="/elan/b/radio.jpg" alt={t('Radiographie de concept : l’avant-bras plié en position de course, la manchette posée sur les têtes du radius et du cubitus', 'Concept radiograph: the forearm bent in running position, the cuff on the heads of the radius and the ulna')} width={1248} height={832} sizes="(max-width: 1024px) 100vw, 42vw" quality={92} className="block h-auto w-full" />
          </figure>
          <figure className="lg:col-span-4 lg:col-start-7 lg:self-end">
              <Image src={t('/elan/b/dune-fr.jpg', '/elan/b/dune-en.jpg')} alt={t('Triptyque : la manchette rendue en 3D avec ses cotes, un avant-bras gauche en mouvement avec la rotation du poignet, une crête de dune dont le vent arrache le sable', 'Triptych: the cuff rendered in 3D with its dimensions, a left forearm in motion with the turn of the wrist, a dune crest with the wind tearing sand off it')} width={1696} height={2120} sizes="(max-width: 768px) 100vw, 32vw" quality={90} className="block h-auto w-full" />
          </figure>
        </div>
)}
      </Part>

      {/* the object alone, in the studio */}
      <figure className="mt-24 lg:mt-[19svh]">
        <Image src="/elan/b/portrait.jpg" alt={t('Rendu 3D en studio : la manchette en titane microbillé, nervure et arêtes polies, vue côté petit doigt', '3D studio render: the cuff in bead-blasted titanium, polished ridge and edges, seen from the little-finger side')} width={2820} height={1586} sizes="100vw" quality={90} className="block h-auto w-full" />
      </figure>

      {/* the finish: bead-blasted titanium, laid in the beads that blast it */}
{study && (
      <Part chapter={t('La finition', 'The finish')} top="pt-3">
        <div className={`${G} items-end gap-y-6`}>
          <figure className="lg:col-span-8">
            <Image src="/erg/billes-mat.jpg" alt={t('Rendu 3D : la manchette posée sur un lit de fines billes de verre', '3D render: the cuff laid on a bed of fine glass beads')} width={2400} height={1600} sizes="(max-width: 768px) 100vw, 66vw" quality={90} className="block h-auto w-full" />
          </figure>
          {study && (
          <Txt className={T10}>
            <p>{t('La finition est un microbillage : projeté de fines billes de verre, le titane devient mat et diffuse la lumière. En plein soleil, seuls les bords polis et le verre accrochent un reflet.', 'The finish is bead blasting: blasted with fine glass beads, the titanium turns matte and diffuses light. In full sun, only the polished edges and the glass catch a reflection.')}</p>
          </Txt>
          )}
        </div>
      </Part>
)}

      {/* THE NAME */}
{study && (
      <Part chapter={t('Le nom', 'The name')}>
        <Head say={t('Erg : une mer de dunes, et une unité de travail.', 'Erg: a sea of dunes, and a unit of work.')} a={<p>{t('Le projet s’appelait Élan, un nom déjà très utilisé, y compris dans le sport. Les dunes donnent les images du case. L’unité de travail décrit le fractionné : un effort découpé en répétitions.', 'The project was called Élan, a name already widely used, sport included. The dunes give the case its pictures. The unit of work describes interval training: an effort cut into repetitions.')}</p>} />
      </Part>
)}
      <figure className="mt-12 lg:mt-[8svh] min-[1720px]:px-3">
        <Image src={t('/erg/nom-fr.jpg', '/erg/nom-en.jpg')} alt={t('Une crête de dune noire dont le vent arrache le sable, avec le mot erg et ses deux sens : mer de dunes du Sahara, unité de travail', 'A black dune crest with the wind tearing sand off it, with the word erg and its two meanings: a sea of dunes in the Sahara, a unit of work')} width={1696} height={704} sizes="100vw" quality={90} className="block h-auto w-full min-[1720px]:w-[calc((100%-132px)*8/12+84px)]" />
      </figure>

      {/* THE SESSION: told as one run, prepared, started, held, pushed too far, eased, judged */}
      {study ? (
        <>
      <Part chapter={t('La séance', 'The session')}>
        <Head say={t('Huit fois 400 mètres, une minute de récupération : la séance, écran par écran.', 'Eight times 400 metres, one minute of recovery: the session, screen by screen.')} a={<p>{t('Le téléphone sert à préparer la séance et à la relire. La manchette ne garde que ce qui se lit en courant : seize écrans et une option, présentés dans l’ordre de la séance. Le fond de la page reprend la teinte du verre à chaque étape.', 'The phone is for preparing the session and reviewing it. The cuff only keeps what can be read while running: sixteen screens and one option, shown in the order of the session. The ground of the page takes the tint of the glass at each stage.')}</p>} />
        {/* the whole session, playable: the glass as it would change on the wrist, twenty times faster */}
        <div className="pt-14 lg:pt-[10svh]">
          <Run t={t} />
        </div>
      </Part>
      <div className="mt-20 px-2 md:px-3 lg:mt-[12svh]">
        <div className="fine-flow">
          <Phase tone="plain" air="open" lap={0} lapLabel={t('Avant la première répétition', 'Before the first repetition')} word={t('Avant, sur l’iPhone', 'Before, on the iPhone')} figure="8 × 400" unit="m" title={t('La dernière séance est déjà prête.', 'The last session is already set up.')} text={<><p>{t('Elle s’ajuste en un geste, puis s’envoie au poignet.', 'It is adjusted in one gesture, then sent to the wrist.')}</p><Why className="mt-3"><p>{t('Tous les réglages se font sur le téléphone. La manchette n’a aucun écran de réglage.', 'All the settings are done on the phone. The cuff has no settings screen.')}</p></Why></>}>
            <div className={styles.phones}>
              <PhoneNote name={t('Accueil', 'Home')} decision={t('Trois ajustements rapides : une répétition de plus, cinq secondes plus vite au kilomètre, quinze secondes de récupération en plus.', 'Three quick adjustments: one more repetition, five seconds faster per kilometre, fifteen more seconds of recovery.')}><PhoneHome t={t} /></PhoneNote>
              <PhoneNote name={t('Ajuster', 'Adjust')} decision={t('La séance s’écrit comme une phrase. On touche une valeur pour la modifier.', 'The session is written as a sentence. Touch a value to change it.')}><PhoneEdit t={t} /></PhoneNote>
              <PhoneNote name={t('Au poignet', 'On the wrist')} decision={t('Les trois vibrations sont présentées ici, avant de courir.', 'The three vibrations are introduced here, before running.')}><PhoneSent t={t} /></PhoneNote>
            </div>
          </Phase>

          <Phase flip tone="effort" air="open" lap={1} lapLabel={t('Première répétition sur huit', 'First repetition of eight')} word={t('Départ', 'Start')} figure="Go" title={t('Un mot, un chiffre, la piste.', 'A word, a figure, the track.')} text={<p>{t('Les écrans d’avant l’effort sont construits comme ceux de l’effort. Le coureur apprend à lire le verre avant de courir.', 'The screens before the effort are built like the effort screens. The runner learns to read the glass before running.')}</p>}>
            <div className={styles.watchRow}>
              {['01-jour', '02-pret', '03-echauf', '11-go'].map((f) => (
                <Watch key={f} f={f} name={W[f]} t={t} size="s" />
              ))}
            </div>
          </Phase>

          <Phase tone="effort" air="tight" lap={4} lapLabel={t('Quatrième répétition sur huit', 'Fourth repetition of eight')} word={t('Effort', 'Effort')} figure="320" unit="m" title={t('En plein effort, un seul chiffre.', 'Mid-effort, a single figure.')} text={<><p>{t('Le chiffre est la distance restante. La piste avance avec la répétition.', 'The figure is the distance left. The track advances with the repetition.')}</p><Why className="mt-3"><p>{t('« GPS faible » est le seul écran qui retire une information : quand l’allure n’est plus fiable, la trame disparaît et le chiffre devient un temps.', '“Weak GPS” is the one screen that removes a piece of information: when the pace is no longer reliable, the pattern disappears and the figure becomes a time.')}</p></Why></>}>
            <div className={styles.watchRow}>
              {['04-effort', '07-fin', '12-derniere', '14-gps'].map((f) => (
                <Watch key={f} f={f} name={W[f]} t={t} size="s" />
              ))}
            </div>
          </Phase>

          <Phase flip tone="fast" air="tight" lap={5} lapLabel={t('Cinquième répétition sur huit', 'Fifth repetition of eight')} word={t('Trop vite', 'Too fast')} figure="3:48" unit="/km" title={t('Hors cible, le verre change de teinte et donne la consigne.', 'Off target, the glass changes tint and gives the instruction.')} text={<p>{t('Le chiffre devient l’allure. La ligne donne la consigne et la cible : « ralentis » en rose, « accélère » en bleu.', 'The figure becomes the pace. The line gives the instruction and the target: “slow down” in rose, “speed up” in blue.')}</p>}>
            <div className={styles.watchRow}>
              {['05-vite', '06-lent'].map((f) => (
                <Watch key={f} f={f} name={W[f]} t={t} size="m" />
              ))}
            </div>
          </Phase>
          <figure className="fine-wide -mx-2 bg-[#030303] px-[4vw] pb-[6vw] pt-[2vw] md:-mx-3 md:px-[10vw] md:pb-[5vw]">
            <Image src="/elan/b/huit.jpg" alt={t('Rendu 3D de nuit, pose longue : à chaque tour, le poignet laisse une traînée de lumière au même endroit ; la cinquième, partie trop vite, est rose', '3D night render, long exposure: on every lap the wrist leaves a trail of light at the same spot; the fifth, too fast, is rose')} width={2400} height={1600} sizes="(max-width: 768px) 92vw, 80vw" quality={90} className="block h-auto w-full" />
            <Cap dark className="mt-4">{t('Pose longue simulée en 3D : huit passages devant le même objectif. Le cinquième, trop rapide, est rose.', 'Long exposure simulated in 3D: eight passes in front of the same lens. The fifth, too fast, is rose.')}</Cap>
          </figure>

          <Phase tone="rest" air="wide" lap={5} lapLabel={t('Entre la cinquième et la sixième répétition', 'Between the fifth and sixth repetitions')} word={t('Récup', 'Recovery')} figure="0:42" title={t('En récupération, le verre décompte le temps.', 'In recovery, the glass counts the time down.')} text={<><p>{t('La manchette vibre avant le changement d’écran : la reprise s’annonce au poignet.', 'The cuff vibrates before the screen changes: the restart is announced on the wrist.')}</p><Why className="mt-3"><p>{t('En option, la récupération suit le pouls : le cœur de points se vide quand il redescend, et la répétition suivante part quand il est vide.', 'As an option, recovery follows the pulse: the heart of dots empties as it comes down, and the next repetition starts when it is empty.')}</p></Why></>}>
            <div className={styles.watchRow}>
              {['08-chrecup', '09-recup', '10-finrecup', '17-coeur'].map((f) => (
                <Watch key={f} f={f} name={W[f]} t={t} size="s" />
              ))}
            </div>
          </Phase>
          <div className="fine-wide">
            <div className={`${G} items-start gap-y-6 py-16 lg:py-[12svh]`}>
              <p className={`${SAY} lg:col-span-6`}>{t('Trois vibrations, sans regarder.', 'Three vibrations, without looking.')}</p>
              <Txt className={`${T7} lg:pt-[0.5vw]`}>
                <p>{t('Trois courtes avant un changement, une longue au changement, deux rapides hors cible. L’écran affiche chaque fois la même information.', 'Three short before a change, one long at the change, two quick when off target. The screen shows the same information each time.')}</p>
              </Txt>
              <div className="overflow-x-auto pt-6 lg:col-span-9 lg:pt-[5svh]">
                <HapticScore t={t} />
              </div>
            </div>
          </div>

          <Phase flip tone="plain" air="open" lap={8} lapLabel={t('Huit répétitions terminées', 'Eight repetitions done')} word={t('Après, sur l’iPhone', 'After, on the iPhone')} figure="7 / 8" title={t('À l’arrivée, le verdict d’abord.', 'At the finish, the verdict first.')} text={<p>{t('Le résumé ouvre sur le résultat : sept répétitions sur huit dans la cible. Le détail suit, répétition par répétition, avec l’écart à la cible.', 'The summary opens on the result: seven repetitions out of eight on target. The detail follows, repetition by repetition, with the gap to the target.')}</p>}>
            <div className={styles.endRow}>
              <div className={styles.watchRow}>
                {['15-calme', '16-resume', '13-pause'].map((f) => (
                  <Watch key={f} f={f} name={W[f]} t={t} size="s" />
                ))}
              </div>
              <div className={styles.phones}>
                <PhoneNote name={t('Résumé', 'Summary')} decision={t('Le résumé se termine par un seul conseil pour la séance suivante.', 'The summary ends with a single piece of advice for the next session.')}><PhoneSummary t={t} /></PhoneNote>
                <PhoneNote name={t('Progression', 'Progress')} decision={t('L’appli propose deux façons de durcir la séance. Le coureur choisit.', 'The app offers two ways to make the session harder. The runner chooses.')}><PhoneProgress t={t} /></PhoneNote>
              </div>
            </div>
          </Phase>
          {/* the end of the session, as the sand would keep it */}
          <figure className="fine-wide -mx-2 md:-mx-3 min-[1720px]:mx-0">
            <Image src="/erg/foulee.jpg" alt={t('Photographie de concept : une ligne de pas monte une pente de dune claire vers la crête, les empreintes se resserrent', 'Concept photograph: a line of footprints climbs a pale dune slope towards the crest, the prints closing up')} width={1696} height={704} sizes="100vw" quality={90} className="block h-auto w-full min-[1720px]:w-[calc((100%-132px)*8/12+84px)]" />
            <Cap className="mt-2 px-2 md:px-3 min-[1720px]:px-0">{t('Les trois dernières répétitions ralentissent, de deux à quatre secondes au-dessus de la cible.', 'The last three repetitions slow down, two to four seconds over the target.')}</Cap>
          </figure>
        </div>
      </div>
        </>
      ) : (
        <>
      <Part chapter={t('La séance', 'The session')}>
        <Head say={t('Huit fois 400 mètres, une minute de récupération : la séance, écran par écran.', 'Eight times 400 metres, one minute of recovery: the session, screen by screen.')} />
        <div className="pt-14 lg:pt-[10svh]">
          <Run t={t} />
        </div>
      </Part>

      {/* every screen of the glass, once, under the word of its moment */}
      <Part chapter={t('Les écrans du verre', 'The screens of the glass')}>
        <div className={styles.set}>
          {(
            [
              [t('Départ', 'Start'), ['01-jour', '02-pret', '03-echauf', '11-go']],
              [t('Effort', 'Effort'), ['04-effort', '07-fin', '12-derniere', '14-gps']],
              [t('Hors cible', 'Off target'), ['05-vite', '06-lent']],
              [t('Récup', 'Recovery'), ['08-chrecup', '09-recup', '10-finrecup', '17-coeur']],
              [t('Fin', 'Finish'), ['15-calme', '16-resume', '13-pause']],
            ] as [string, string[]][]
          ).map(([word, files]) => (
            <div key={word} className={styles.setRow}>
              <p className={`${FT} text-black/60`}>{word}</p>
              <div className={styles.setGrid}>
                {files.map((f) => (
                  <Watch key={f} f={f} name={W[f]} t={t} size="s" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </Part>

      <figure className="mt-24 bg-[#030303] px-[4vw] pb-[6vw] pt-[2vw] md:px-[10vw] md:pb-[5vw] lg:mt-[19svh]">
            <Image src="/elan/b/huit.jpg" alt={t('Rendu 3D de nuit, pose longue : à chaque tour, le poignet laisse une traînée de lumière au même endroit ; la cinquième, partie trop vite, est rose', '3D night render, long exposure: on every lap the wrist leaves a trail of light at the same spot; the fifth, too fast, is rose')} width={2400} height={1600} sizes="(max-width: 768px) 92vw, 80vw" quality={90} className="block h-auto w-full" />
            <Cap dark className="mt-4">{t('Pose longue simulée en 3D : huit passages devant le même objectif. Le cinquième, trop rapide, est rose.', 'Long exposure simulated in 3D: eight passes in front of the same lens. The fifth, too fast, is rose.')}</Cap>
          </figure>

      <Part chapter={t('Les vibrations', 'The vibrations')}>
        <Head say={t('Trois vibrations, sans regarder.', 'Three vibrations, without looking.')} a={<p>{t('Trois courtes avant un changement, une longue au changement, deux rapides hors cible.', 'Three short before a change, one long at the change, two quick when off target.')}</p>} />
        <div className={`${G} hidden lg:grid`}>
          <div className="pt-[6svh] lg:col-span-9">
            <HapticScore t={t} />
          </div>
        </div>
      </Part>

      <Part chapter={t('Sur l’iPhone', 'On the iPhone')}>
        <Head say={t('Le téléphone sert à préparer la séance et à la relire.', 'The phone is for preparing the session and reviewing it.')} />
        <div className={`${styles.app} pt-10 lg:pt-[8svh]`}>
          <figure><PhoneHome t={t} /><figcaption className={`${FT} mt-3`}>{t('Accueil', 'Home')}</figcaption></figure>
          <figure className="max-lg:hidden"><PhoneEdit t={t} /><figcaption className={`${FT} mt-3`}>{t('Ajuster', 'Adjust')}</figcaption></figure>
          <figure className="max-lg:hidden"><PhoneSent t={t} /><figcaption className={`${FT} mt-3`}>{t('Au poignet', 'On the wrist')}</figcaption></figure>
          <figure><PhoneSummary t={t} /><figcaption className={`${FT} mt-3`}>{t('Résumé', 'Summary')}</figcaption></figure>
          <figure className="max-lg:hidden"><PhoneProgress t={t} /><figcaption className={`${FT} mt-3`}>{t('Progression', 'Progress')}</figcaption></figure>
        </div>
      </Part>

      <figure className="mt-24 lg:mt-[19svh] min-[1720px]:px-3">
            <Image src="/erg/foulee.jpg" alt={t('Photographie de concept : une ligne de pas monte une pente de dune claire vers la crête, les empreintes se resserrent', 'Concept photograph: a line of footprints climbs a pale dune slope towards the crest, the prints closing up')} width={1696} height={704} sizes="100vw" quality={90} className="block h-auto w-full min-[1720px]:w-[calc((100%-132px)*8/12+84px)]" />
            <Cap className="mt-2 px-2 md:px-3 min-[1720px]:px-0">{t('Les trois dernières répétitions ralentissent, de deux à quatre secondes au-dessus de la cible.', 'The last three repetitions slow down, two to four seconds over the target.')}</Cap>
          </figure>
        </>
      )}

      {/* THE SYSTEM */}
      {study ? (
      <Part chapter={t('Le système', 'The system')}>
        <Head say={t('Un écran, cinq parties, une information par partie.', 'One screen, five parts, one piece of information per part.')} a={<p className="text-[#0a0a0a]">{t('Six teintes, une piste, une trame, une seule famille de caractères.', 'Six tints, one track, one pattern, a single typeface family.')}</p>} />
        <div className="pt-14 lg:pt-[10svh]">
          <GlassPlate t={t} />
        </div>
        <div className="pt-14 lg:pt-[10svh]">
          <Tints t={t} />
        </div>
        <Words>
          <Txt className={T7}>
            <p>{t('Une teinte par état, toujours accompagnée de son mot. Le rose est réservé au hors cible : c’est la seule couleur vive du système.', 'One tint per state, always with its word. Rose is kept for off target: it is the only bright colour in the system.')}</p>
          </Txt>
        </Words>

        {/* the system sheet, folded in the gallery, open in the study */}
        <div className="pt-10 lg:pt-[6svh]">
            <Why label={t('La planche du système : typographie, points, vibrations, composants iPhone', 'The system sheet: type, dots, vibrations, iPhone components')} className={FT} inner="pt-8 md:pt-[6vh]">
              <ErgSystem t={t} />
            </Why>
        </div>

        {/* what the object asks of the engineering: decided, and still to be checked */}
        <div className="pt-24 lg:pt-[16svh]">
          <Head say={t('Ce que l’objet demande à l’ingénierie.', 'What the object asks of engineering.')} />
          <Rows
            sep={t(' : ', ': ')}
            head={[t('Contrainte', 'Constraint'), t('Ce que j’ai décidé', 'What I decided'), t('Ce qui reste à valider', 'What is left to check')]}
            mute="b"
            rows={[
                [t('L’allure', 'The pace'), t('L’allure GPS saute d’un instant à l’autre. La trame affiche une allure lissée sur les dernières secondes ; l’écran « GPS faible » la retire quand le signal ne suit plus.', 'GPS pace jumps from one moment to the next. The pattern shows a pace smoothed over the last seconds; the “Weak GPS” screen removes it when the signal no longer keeps up.'), t('La durée du lissage : trop courte, la trame clignote ; trop longue, elle signale en retard un départ trop rapide.', 'The smoothing window: too short, the pattern flickers; too long, it flags a fast start too late.')],
                [t('L’écran', 'The screen'), t('Un OLED souple, courbé dans un seul sens, comme les premiers bracelets à écran courbe. Le verre reste teinté en permanence pendant l’effort.', 'A flexible OLED, curved in one direction only, like the first curved-screen bands. The glass stays tinted throughout the effort.'), t('La lisibilité de la teinte en plein soleil, et ce que coûte un fond teinté plutôt que noir.', 'How readable the tint is in full sun, and what a tinted ground costs compared with black.')],
                [t('La batterie', 'The battery'), t('9,4 cm³ de titane laissent peu de place. L’écran ne s’allume qu’au coup d’œil, le GPS ne tourne que pendant la séance.', '9.4 cm³ of titanium leave little room. The screen only lights at a glance, the GPS only runs during the session.'), t('L’autonomie réelle sur une séance d’une heure. Aucun chiffre n’est avancé ici : il faut un ingénieur électronique.', 'Real battery life over a one-hour session. No figure is given here: it needs an electronics engineer.')],
                [t('Les vibrations', 'The vibrations'), t('Le moteur loge dans la tête de la manchette, sous le verre, sur le dessus du poignet.', 'The motor sits in the head of the cuff, under the glass, on top of the wrist.'), t('Que les trois formes se distinguent bras en mouvement (hypothèse 3, plus bas).', 'That the three shapes can be told apart with the arm swinging (assumption 3, below).')],
            ].map(([k, d, v]) => ({ k, a: d, b: v }))}
          />
        </div>
      </Part>
      ) : (
      <Part chapter={t('Le système', 'The system')}>
        <Head say={t('Six teintes, une piste, une trame, une seule famille de caractères.', 'Six tints, one track, one pattern, a single typeface family.')} a={<p>{t('Une teinte par état, toujours accompagnée de son mot. Le rose est réservé au hors cible.', 'One tint per state, always with its word. Rose is kept for off target.')}</p>} />
        <div className="pt-14 lg:pt-[10svh]">
          <Tints t={t} />
        </div>
      </Part>
      )}

      {/* STEPPING BACK: nothing here has been run with. What would be checked first, and what would prove it wrong */}
      {study ? (
        <>
      <Part chapter={t('Le premier essai', 'The first trial')}>
        <Head say={t('Trois hypothèses à vérifier avant de fabriquer quoi que ce soit.', 'Three assumptions to check before making anything.')} a={<p className="text-[#0a0a0a]">{t('L’essai porte sur une seule séance, le fractionné sur piste, et sur trois états : effort, hors cible, récupération.', 'The trial covers a single session, intervals on a track, and three states: effort, off target, recovery.')}</p>} />

        {/* the first version: the app, on the watches that already exist; the cuff is the bet that follows */}
        <div className={`${G} items-end gap-y-6 pt-14 lg:pt-[10svh]`}>
          <div className="grid grid-cols-3 gap-3 lg:col-span-5" style={{ maxWidth: 'calc(var(--w-cap) * 1.27 + 24px)' }}>
              {['04-effort', '05-vite', '09-recup'].map((f) => (
                <Image key={f} src={`/elan/w/${f}.webp`} alt={t(`Le même écran sur un cadran rond : ${W[f]}`, `The same screen on a round dial: ${W[f]}`)} width={440} height={440} sizes="(max-width: 768px) 30vw, 180px" className="block h-auto w-full" />
              ))}
          </div>
          <div className={`${FT} lg:col-span-6 lg:col-start-7`}>
            <p className={`${READ} max-w-[26ch]`}>{t('La version 1 : l’appli, sur les montres qui existent.', 'Version 1: the app, on the watches that already exist.')}</p>
            <p className="mt-4 max-w-[52ch] text-black/70">{t('La lecture en trois temps ne dépend pas de la manchette. La première version serait une appli pour Apple Watch : la teinte, le mot et le chiffre sur l’écran rond, la séance préparée sur l’iPhone, les trois vibrations. Elle ne demande aucune fabrication et sert de test en conditions réelles. La manchette vient ensuite, si la lecture fonctionne.', 'The three-beat read does not depend on the cuff. The first version would be an Apple Watch app: tint, word and figure on the round screen, the session prepared on the iPhone, the three vibrations. It needs no manufacturing and serves as a test in real conditions. The cuff comes next, if the read works.')}</p>
          </div>
        </div>
        <Rows
          sep={t(' : ', ': ')}
          head={[t('Les trois hypothèses les plus risquées', 'The three riskiest assumptions'), t('Ce que j’observerais', 'What I would watch'), t('Ce qui changerait la conception', 'What would change the design')]}
          rows={[
              {
                h: t('La teinte se lit avant le mot, même dehors.', 'The tint is read before the word, even outdoors.'),
                o: t('Si le coureur nomme l’état d’un regard, en plein soleil et en mouvement, sans lire le mot.', 'Whether the runner names the state at a glance, in full sun and in motion, without reading the word.'),
                w: t('Un gris et un bleu confondus au soleil. L’état devrait passer par la forme de l’écran, ou par la vibration seule.', 'A grey and a blue mixed up in sunlight. The state would have to come through the shape of the screen, or vibration alone.'),
              },
              {
                h: t('Le verre tourné vers le pouce se lit mieux qu’un cadran rond.', 'The glass turned towards the thumb reads better than a round dial.'),
                o: t('L’angle dont le coureur tourne vraiment le poignet, avec la planche papier puis sur piste, face au cadran rond.', 'The angle the runner really turns the wrist, with the paper sheet then on the track, against the round dial.'),
                w: t('Le même geste qu’avec un cadran rond, ce que le calcul laisse déjà prévoir pour le chiffre. Il faudrait alors placer le chiffre dans la courbe.', 'The same movement as with a round dial, which the calculation already suggests for the figure. The figure would then have to move into the bend.'),
              },
              {
                h: t('Trois vibrations se distinguent sans regarder.', 'Three vibrations can be told apart without looking.'),
                o: t('Si le coureur les reconnaît bras en mouvement, sans l’écran, sur une séance entière.', 'Whether the runner recognises them with the arm swinging, without the screen, over a whole session.'),
                w: t('Des signaux confondus ou manqués. Il n’en faudrait qu’un, et l’écran ferait le reste.', 'Signals mixed up or missed. There would be only one, and the screen would do the rest.'),
              },
          ].map((x) => ({ k: x.h, a: x.o, b: x.w }))}
        />
        <div className={`${G} gap-y-3 pt-10 lg:pt-[6svh]`}>
          <p className={`${READ} lg:col-span-6`}>{t('Comment je saurais que ça marche.', 'How I would know it works.')}</p>
          <ul className={`${FT} max-w-[64ch] space-y-2 text-black/70 lg:col-span-5 lg:col-start-7`}>
                <li>{t('Le temps de regard : l’état nommé en moins d’une seconde, mesuré sur une vidéo au ralenti du coureur.', 'Glance time: the state named in under a second, measured on a slow-motion video of the runner.')}</li>
                <li>{t('Les répétitions tenues dans la cible : la même séance courue deux fois, avec Erg puis avec sa montre habituelle.', 'Repetitions held on target: the same session run twice, with Erg then with the runner’s usual watch.')}</li>
                <li>{t('Les regards doublés : combien de fois le coureur doit regarder une seconde fois pour comprendre.', 'Double glances: how many times the runner has to look a second time to understand.')}</li>
          </ul>
        </div>
        <div className={`${G} gap-y-3 pt-10 lg:pt-[6svh]`}>
          <p className={`${READ} lg:col-span-6`}>{t('Par quoi je commencerais.', 'Where I would start.')}</p>
          <p className={`${FT} max-w-[64ch] text-black/70 lg:col-span-5 lg:col-start-7`}>
                {t('Un essai papier à l’échelle 1 : cinq bandes à découper et poser sur le poignet, lues bras dans l’axe puis en trottinant, avec le cadran rond pour comparer. Puis cinq coureurs sur piste, une séance chacun, autour de trois moments : le départ, la cinquième répétition, la récupération. ', 'A full-scale paper trial: five strips to cut out and lay on the wrist, read with the arm in line then while jogging, with the round dial to compare. Then five runners on a track, one session each, around three moments: the start, the fifth repetition, the recovery. ')}
                <a href="/erg/essai-lecture.pdf" target="_blank" rel="noreferrer" className="px-quiet text-[#0a0a0a] underline decoration-black/25 underline-offset-[3px] hover:decoration-black">
                  {t('Télécharger la planche d’essai (PDF)', 'Download the trial sheet (PDF)')}
                </a>
          </p>
        </div>
      </Part>

      <Colophon
        sources={[
          ['https://link.springer.com/chapter/10.1007/978-3-319-58637-3_22', 'McMillan, The Smartwatch in Multi-device Interaction, DUXU 2017, Springer LNCS 10289'],
          ['https://www.csc2.ncsu.edu/faculty/healey/download/tvcg.12a.pdf', 'Healey & Enns, Attention and Visual Memory in Visualization and Computer Graphics, IEEE TVCG, 2012'],
          ['https://journals.sagepub.com/doi/10.1177/0018720813485089', 'Kwon, Yi & Zhu, ReadingMate: The Effect of the Content Stabilizing Technique, Font Size, and Interline Spacing on the Letter-Counting Task Performance of Treadmill Runners, Human Factors, 2013'],
          ['https://www.cs.ubc.ca/labs/spin/node/58', 'Karuei et al., Vibration Perception in Mobile Contexts, Graphics Interface, 2010'],
        ]}
        notes={[
          [t('Scénario', 'Scenario'), t('La séance, les allures et les valeurs affichées sont fictives.', 'The session, the paces and the values shown are fictional.')],
          [t('Images', 'Images'), t('Les photographies, la radiographie et les dunes sont générées ; sur les photographies, l’écran reste éteint. La manchette est modélisée et rendue en 3D.', 'The photographs, the radiograph and the dunes are generated; on the photographs, the screen stays off. The cuff is modelled and rendered in 3D.')],
        ]}
      />
        </>
      ) : (
      <Part chapter={t('Le premier essai', 'The first trial')}>
        <div className={`${G} items-end gap-y-6`}>
          <div className="grid grid-cols-3 gap-3 lg:col-span-5" style={{ maxWidth: 'calc(var(--w-cap) * 1.27 + 24px)' }}>
              {['04-effort', '05-vite', '09-recup'].map((f) => (
                <Image key={f} src={`/elan/w/${f}.webp`} alt={t(`Le même écran sur un cadran rond : ${W[f]}`, `The same screen on a round dial: ${W[f]}`)} width={440} height={440} sizes="(max-width: 768px) 30vw, 180px" className="block h-auto w-full" />
              ))}
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <p className={`${READ} max-w-[26ch]`}>{t('La version 1 : l’appli, sur les montres qui existent.', 'Version 1: the app, on the watches that already exist.')}</p>
          </div>
        </div>
        <div className={`${G} items-start gap-y-8 pt-24 lg:pt-[16svh]`}>
          <p className={`${SAY} max-w-[21ch] lg:col-span-5`}>{t('Rien n’a encore été testé en courant.', 'Nothing has been tested while running yet.')}</p>
          <Txt className={T7}>
            <p>{t('La séance, les allures et les valeurs affichées sont fictives.', 'The session, the paces and the values shown are fictional.')}</p>
            <p>{t('Les photographies, la radiographie et les dunes sont générées ; sur les photographies, l’écran reste éteint. La manchette est modélisée et rendue en 3D.', 'The photographs, the radiograph and the dunes are generated; on the photographs, the screen stays off. The cuff is modelled and rendered in 3D.')}</p>
          </Txt>
          <Txt className={T10}>
            <p>
              <button type="button" onClick={() => set(true)} className="px-quiet text-left text-[#0a0a0a] underline decoration-black/25 underline-offset-[3px] hover:decoration-black">
                {t('Lire l’étude complète, avec le raisonnement et les sources', 'Read the full study, with the reasoning and the sources')}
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
