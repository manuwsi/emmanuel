'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { FT } from '@/components/project/ProjectPage';
import styles from './elan.module.css';

type T = <V,>(fr: V, en: V) => V;

/**
 * The session, playable. An 8 × 400 m at 4:00 /km with one minute of recovery, run twenty times faster than life:
 * the glass changes tint, word and figure as it would on the wrist, the track of dots fills with each repetition,
 * and each vibration is shown when it would be felt. The fifth repetition starts too fast. Values are fictional.
 */
const SPEED = 20;
const EFFORT = 96; // seconds for 400 m at 4:00 /km
const FAST = 91; // the fifth, at 3:48 /km
const REST = 60;
const LEAD = 4; // the ready screen, before the first repetition
const G = { W: 2080, H: 880, half: 600, R: 378.4, n: 176, cx: 925.6 };

type Phase = { k: 'ready' | 'effort' | 'rest' | 'done'; rep: number; start: number; dur: number };
const PHASES: Phase[] = (() => {
  const out: Phase[] = [{ k: 'ready', rep: 0, start: 0, dur: LEAD }];
  let t = LEAD;
  for (let r = 1; r <= 8; r++) {
    const d = r === 5 ? FAST : EFFORT;
    out.push({ k: 'effort', rep: r, start: t, dur: d });
    t += d;
    if (r < 8) {
      out.push({ k: 'rest', rep: r, start: t, dur: REST });
      t += REST;
    }
  }
  out.push({ k: 'done', rep: 8, start: t, dur: 6 });
  return out;
})();
const TOTAL = PHASES[PHASES.length - 1].start + PHASES[PHASES.length - 1].dur;

/** The dots of the glass, evenly spaced round its outline from the finish line on the thumb side, run anticlockwise. */
const DOTS = (() => {
  const { W, H, half, R, n } = G;
  const per = 4 * half + 2 * Math.PI * R;
  return Array.from({ length: n }, (_, i) => {
    let s = (per * i) / n;
    if (s < Math.PI * R) { const a = -Math.PI / 2 + s / R; return [W / 2 + half + R * Math.cos(a), H / 2 - R * Math.sin(a)]; }
    s -= Math.PI * R; if (s < 2 * half) return [W / 2 + half - s, H / 2 - R];
    s -= 2 * half; if (s < Math.PI * R) { const a = Math.PI / 2 + s / R; return [W / 2 - half + R * Math.cos(a), H / 2 - R * Math.sin(a)]; }
    s -= Math.PI * R; return [W / 2 - half + s, H / 2 + R];
  });
})();

type Buzz = { k: 'short' | 'long' | 'quick'; at: number };
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function screenAt(t: number, tr: T) {
  const ph = PHASES.find((p) => t >= p.start && t < p.start + p.dur) ?? PHASES[PHASES.length - 1];
  const u = Math.min(1, Math.max(0, (t - ph.start) / ph.dur));
  if (ph.k === 'ready') return { ph, base: 'calme', word: tr('GPS prêt', 'GPS ready'), fig: 'Go', unit: '', sub: tr('appuie sur Start', 'press Start'), prog: 0 };
  if (ph.k === 'done') return { ph, base: 'calme', word: tr('Séance réussie', 'Session done'), fig: '7', unit: '/8', sub: tr('dans la cible', 'on target'), prog: 1 };
  if (ph.k === 'rest') {
    const left = Math.ceil(REST - u * REST);
    if (left <= 5) return { ph, base: 'recup', word: tr('Prépare-toi', 'Get ready'), fig: String(left), unit: '', sub: tr('400 m à 4:00 /km', '400 m at 4:00 /km'), prog: u };
    return { ph, base: 'recup', word: tr(`Récup · ${ph.rep}/8`, `Recovery · ${ph.rep}/8`), fig: mmss(left), unit: '', sub: tr('puis 400 m', 'then 400 m'), prog: u };
  }
  const m = Math.max(0, Math.round(400 - u * 400));
  const word = ph.rep === 8 ? tr('Dernière · 8/8', 'Last · 8/8') : tr(`Effort · ${ph.rep}/8`, `Effort · ${ph.rep}/8`);
  if (ph.rep === 5 && u > 0.14 && u < 0.78) return { ph, base: 'vite', word: tr('Trop vite', 'Too fast'), fig: '3:48', unit: '/KM', sub: tr('ralentis · cible 4:00', 'slow down · target 4:00'), prog: u };
  if (m <= 50) return { ph, base: 'effort', word: tr('Presque', 'Almost'), fig: String(m), unit: 'M', sub: tr(`récup dans ${Math.ceil((1 - u) * ph.dur)} s`, `recovery in ${Math.ceil((1 - u) * ph.dur)} s`), prog: u };
  return { ph, base: 'effort', word, fig: String(m), unit: 'M', sub: ph.rep === 5 ? '3:59 /km' : '4:02 /km', prog: u };
}

/** When each vibration would be felt, in session seconds. */
const BUZZES: Buzz[] = (() => {
  const b: Buzz[] = [];
  PHASES.forEach((p) => {
    if (p.k === 'effort') {
      b.push({ k: 'long', at: p.start });
      if (p.rep === 5) b.push({ k: 'quick', at: p.start + p.dur * 0.14 });
      b.push({ k: 'short', at: p.start + p.dur * 0.875 });
    }
    if (p.k === 'rest') { b.push({ k: 'long', at: p.start }); b.push({ k: 'short', at: p.start + p.dur - 5 }); }
    if (p.k === 'done') b.push({ k: 'long', at: p.start });
  });
  return b;
})();

export default function Run({ t }: { t: T }) {
  const [time, setTime] = useState(0);
  const [play, setPlay] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef<number | null>(null);
  const seen = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      // it plays whenever it is in view, unless the reader paused it
      if (e.isIntersecting && !seen.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlay(true);
      if (!e.isIntersecting) setPlay(false);
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!play) { last.current = null; return; }
    let raf = 0;
    const tick = (now: number) => {
      const dt = last.current === null ? 0 : (now - last.current) / 1000;
      last.current = now;
      if (dt > 0) setTime((x) => (x + Math.min(dt, 0.1) * SPEED) % TOTAL);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [play]);

  const s = screenAt(time, t);
  const buzz = [...BUZZES].reverse().find((b) => time >= b.at && time - b.at < 1.6 * SPEED);
  const buzzNow = buzz && time - buzz.at < 0.35 * SPEED;
  const buzzLabel = { short: [t('3 courtes', '3 short'), t('ça va changer', 'about to change')], long: [t('1 longue', '1 long'), t('ça change', 'it changes')], quick: [t('2 rapides', '2 quick'), t('hors cible', 'off target')] } as const;
  const lit = Math.round(s.prog * G.n);

  return (
    <div ref={ref}>
      <div className="-mx-2 bg-[#0b0c0e] px-[6vw] pb-8 pt-[8vh] text-white md:-mx-3 md:px-[12vw] md:pb-10 md:pt-[12vh]">
        <div className={`relative mx-auto max-w-[1040px] ${buzzNow ? styles.buzz : ''}`} style={{ aspectRatio: `${G.W} / ${G.H}` }}>
          {(['calme', 'effort', 'vite', 'recup'] as const).map((b) => (
            <Image key={b} src={`/elan/w2/base-${b}.webp`} alt="" width={G.W} height={G.H} sizes="(max-width: 768px) 88vw, 1040px" className="absolute inset-0 h-full w-full transition-opacity duration-300 ease-out" style={{ opacity: s.base === b ? 1 : 0 }} />
          ))}
          <svg viewBox={`0 0 ${G.W} ${G.H}`} className="absolute inset-0 h-full w-full" role="img" aria-label={`${s.word} · ${s.fig}${s.unit ? ' ' + s.unit : ''} · ${s.sub}`}>
            {DOTS.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={i < lit ? 8 : 5} fill="#fff" fillOpacity={i < lit ? 0.95 : 0.3} />
            ))}
            {s.ph.k === 'done' &&
              Array.from({ length: 8 }, (_, j) => {
                const [x, y] = DOTS[Math.round(((j + 0.5) / 8) * G.n) % G.n];
                return j === 4 ? <circle key={`r${j}`} cx={x} cy={y} r={15} fill="none" stroke="#fff" strokeWidth={4} /> : <circle key={`r${j}`} cx={x} cy={y} r={16} fill="#fff" />;
              })}
            <text x={G.cx} y={204} textAnchor="middle" dominantBaseline="middle" fontSize={76} fill="#fff">{s.word}</text>
            <text x={G.cx} y={436} textAnchor="middle" dominantBaseline="middle" fill="#fff">
              <tspan fontSize={s.fig.length > 4 ? 330 : 372} fontWeight={300} style={{ fontVariantNumeric: 'tabular-nums' }}>{s.fig}</tspan>
              {s.unit && <tspan fontSize={76} dx={26} dy={92}>{s.unit}</tspan>}
            </text>
            <text x={G.cx} y={682} textAnchor="middle" dominantBaseline="middle" fontSize={76} fill="#fff">{s.sub}</text>
          </svg>
        </div>

        {/* what the wrist feels at that moment */}
        <div className={`${FT} mx-auto mt-8 flex h-6 max-w-[1040px] items-center gap-3 md:mt-[6vh]`} aria-live="polite">
          {buzz && (
            <>
              <span className="flex items-center gap-[5px]" aria-hidden>
                {buzz.k === 'long' ? <i className="block h-[8px] w-[26px] rounded-full bg-white" /> : Array.from({ length: buzz.k === 'short' ? 3 : 2 }, (_, i) => <i key={i} className={`block h-[8px] w-[8px] rounded-full ${buzz.k === 'quick' ? 'border border-white' : 'bg-white'}`} />)}
              </span>
              <span className="text-white">{buzzLabel[buzz.k][0]}</span>
              <span className="text-white/55">{buzzLabel[buzz.k][1]}</span>
            </>
          )}
        </div>

        {/* the session as a line: eight efforts, seven recoveries; a press goes to that moment */}
        <div className="mx-auto mt-6 max-w-[1040px]">
          <div className="flex h-[22px] items-stretch gap-[3px]">
            {PHASES.filter((p) => p.k === 'effort' || p.k === 'rest').map((p) => {
              const on = time >= p.start && time < p.start + p.dur;
              const done = time >= p.start + p.dur;
              const fill = on ? (time - p.start) / p.dur : done ? 1 : 0;
              return (
                <button
                  key={`${p.k}${p.rep}`}
                  type="button"
                  onClick={() => setTime(p.start + 0.01)}
                  aria-label={p.k === 'effort' ? t(`Aller à la répétition ${p.rep}`, `Go to repetition ${p.rep}`) : t(`Aller à la récupération ${p.rep}`, `Go to recovery ${p.rep}`)}
                  className="relative overflow-hidden rounded-[2px] bg-white/25"
                  style={{ flexGrow: p.dur, flexBasis: 0 }}
                >
                  <span className="absolute inset-y-0 left-0" style={{ width: `${fill * 100}%`, background: p.k === 'rest' ? '#8e9ab4' : p.rep === 5 ? '#de708e' : '#fff' }} />
                </button>
              );
            })}
          </div>
          <div className={`${FT} mt-4 flex flex-wrap items-center justify-between gap-3 text-white/60`}>
            <span className="flex gap-5">
              <button type="button" onClick={() => { seen.current = play; setPlay((p) => !p); }} className="px-quiet text-white">{play ? t('Pause', 'Pause') : t('Lire', 'Play')}</button>
              <button type="button" onClick={() => { setTime(0); setPlay(true); }} className="px-quiet hover:text-white">{t('Recommencer', 'Restart')}</button>
            </span>
            <span>{t('Une séance de 8 × 400 m, vingt fois plus vite que la réalité. Touchez la ligne pour aller à une répétition. Valeurs fictives.', 'An 8 × 400 m session, twenty times faster than real life. Touch the line to go to a repetition. Fictional values.')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
