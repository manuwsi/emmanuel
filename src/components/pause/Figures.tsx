'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { GAMES, SNAPSHOT, type Game } from './games';

type T = <V,>(fr: V, en: V) => V;

/* The rule of the prototype, copied from /pause/proto/pause.js so the figures say exactly what the interface does. */
export const daysOf = (g: Game) => (g.last ? Math.max(0, Math.floor((SNAPSHOT - g.last) / 86400)) : null);
export function vitality(d: number | null) {
  if (d === null) return 0.08;
  if (d <= 7) return 1;
  return Math.max(0.12, 1 - (Math.log2(d / 7) / Math.log2(365 / 7)) * 0.88);
}
const short = (n: string) =>
  n
    .replace(" DIRECTOR'S CUT", '')
    .replace(': Destroy All Monsters Melee Remastered', '')
    .replace(' REMAKE INTERGRADE', ' VII Remake')
    .replace('FINAL FANTASY VII VII Remake', 'Final Fantasy VII Remake')
    .replace("JoJo's Bizarre Adventure: All-Star Battle R", 'JoJo’s Bizarre Adventure: ASBR')
    .replace('Call of Duty: Modern Warfare 3 (2011) – Multiplayer', 'Call of Duty: MW3 (2011)')
    .replace('METAL GEAR SOLID Δ: SNAKE EATER', 'Metal Gear Solid Δ')
    .replace(': Japanese Drift Master', '')
    .replace('ELDEN RING', 'Elden Ring')
    .replace('SILENT HILL f', 'Silent Hill f')
    .replace('Marvel’s Spider-Man Remastered', 'Spider-Man Remastered');

const DMAX = 800;
/** Position on a log scale of days, 0 → 100 %. */
const pct = (d: number) => (100 * Math.log10(1 + d)) / Math.log10(1 + DMAX);
const rOf = (mins: number) => 2.6 + Math.sqrt(mins / 60) * 1.15;
const TICKS = (t: T) => [
  [0, t('auj.', 'today')],
  [7, t('1 sem.', '1 wk')],
  [30, t('1 mois', '1 mo')],
  [90, t('3 mois', '3 mo')],
  [365, t('1 an', '1 yr')],
  [730, t('2 ans', '2 yrs')],
] as [number, string][];
const ROW = 'grid grid-cols-[minmax(0,10em)_3em_minmax(0,1fr)] items-center gap-x-3';

/** The library on 30 Nov 2026: one line per game, from today back to its last session. Set in HTML so it reads at text size. */
export function LibraryMap({ t }: { t: T }) {
  const rows = [...GAMES].sort((a, b) => (b.last || 0) - (a.last || 0));
  const bands = [
    [0, 13, t('Éveillé', 'Awake'), 0.07],
    [13, 66, t('Au repos', 'Resting'), 0.04],
    [66, DMAX, t('Endormi', 'Asleep'), 0.018],
  ] as [number, number, string, number][];
  return (
    <figure
      className="w-full overflow-x-auto text-[12px] leading-none md:text-[12px]"
      role="img"
      aria-label={t('Les vingt jeux installés, classés par dernière session. Quatre ont été joués cette semaine ; onze n’ont pas été lancés depuis plus de trois mois, dont un jamais.', 'The twenty installed games, ordered by last session. Four were played this week; eleven have not been launched for over three months, one of them never.')}
    >
      <div className="min-w-[560px]">
        <div className={`${ROW} pb-2 text-black/55`}>
          <span />
          <span className="text-right">{t('Joué', 'Played')}</span>
          <span className="relative h-3">
            {bands.map(([a, , l]) => (
              <span key={l} className="absolute top-0" style={{ left: `${pct(a)}%` }}>{l}</span>
            ))}
          </span>
        </div>
        <div className="relative">
          <div className={`${ROW} pointer-events-none absolute inset-0`} aria-hidden>
            <span /><span />
            <span className="relative h-full">
              {bands.map(([a, b, l, o]) => (
                <span key={l} className="absolute inset-y-0" style={{ left: `${pct(a)}%`, width: `${pct(b) - pct(a)}%`, background: `rgba(10,10,10,${o})` }} />
              ))}
            </span>
          </div>
          {rows.map((g) => {
            const d = daysOf(g), x = d === null ? 100 : pct(d), r = rOf(g.mins);
            return (
              <div key={g.id} className={`${ROW} relative h-[22px]`}>
                <span className="truncate">{short(g.name)}</span>
                <span className="text-right tabular-nums text-black/55">{g.mins ? `${Math.round(g.mins / 60)} h` : '—'}</span>
                <span className="relative h-full">
                  <span
                    className="absolute top-1/2 h-[3px] -translate-y-1/2"
                    style={{ left: 0, width: `${x}%`, backgroundImage: 'radial-gradient(circle, rgba(10,10,10,.38) 1px, transparent 1.4px)', backgroundSize: '6px 3px' }}
                  />
                  <span
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                    style={d === null
                      ? { left: `calc(${x}% - 5px)`, width: 9, height: 9, border: '1.2px solid #0a0a0a' }
                      : { left: `${x}%`, width: r * 2, height: r * 2, background: '#0a0a0a', opacity: 0.18 + 0.82 * vitality(d) }}
                  />
                  <span className="absolute top-1/2 -translate-y-1/2 whitespace-nowrap tabular-nums text-black/55" style={x > 88 ? { right: `calc(${100 - x}% + ${r + 8}px)` } : { left: `calc(${x}% + ${r + 6}px)` }}>
                    {d === null ? t('jamais lancé', 'never launched') : d === 0 ? t('auj.', 'today') : `${d} ${t('j', 'd')}`}
                  </span>
                </span>
              </div>
            );
          })}
        </div>
        <div className={`${ROW} pt-2 text-black/55`}>
          <span /><span />
          <span className="relative h-3">
            {TICKS(t).map(([d, l]) => (
              <span key={l} className="absolute top-0 -translate-x-1/2 whitespace-nowrap" style={{ left: `${pct(d)}%` }}>{l}</span>
            ))}
          </span>
        </div>
      </div>
    </figure>
  );
}

/** The fading rule as a curve, with the twenty games set on it. Drawn at about the size it is shown. */
export function FadeCurve({ t }: { t: T }) {
  const W = 640, H = 300, X0 = 54, X1 = 612, Y0 = 236, Y1 = 30;
  const xOf = (d: number) => X0 + ((X1 - X0) * pct(d)) / 100;
  const yOf = (v: number) => Y0 - (Y0 - Y1) * v;
  const pts: string[] = [];
  for (let d = 0; d <= DMAX; d += d < 20 ? 0.5 : 4) pts.push(`${xOf(d).toFixed(1)},${yOf(vitality(d)).toFixed(1)}`);
  const named: Record<number, 'a' | 'b'> = { 2215430: 'a', 1245620: 'a', 2417610: 'b', 1372110: 'a' };
  const rr = (m: number) => rOf(m) * 0.8;
  return (
    <figure className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full min-w-[520px]" role="img"
        aria-label={t('Courbe : la trame reste pleine sept jours, puis s’amincit sur une échelle logarithmique jusqu’à un an, où il ne reste qu’une trace.', 'Curve: the dot field stays full for seven days, then thins on a logarithmic scale until one year, where only a trace is left.')}>
        {[0, 0.5, 1].map((v) => (
          <g key={v}>
            <line x1={X0} x2={X1} y1={yOf(v)} y2={yOf(v)} stroke="#0a0a0a" strokeOpacity={0.1} />
            <text x={X0 - 10} y={yOf(v) + 4} fontSize={11} textAnchor="end" fill="#0a0a0a" fillOpacity={0.5}>{Math.round(v * 100)} %</text>
          </g>
        ))}
        <text x={X0} y={14} fontSize={11} fill="#0a0a0a" fillOpacity={0.55}>{t('Trame restante', 'Dot field left')}</text>
        <polyline points={pts.join(' ')} fill="none" stroke="#0a0a0a" strokeWidth={1.4} />
        {TICKS(t).map(([d, l]) => (
          <g key={l}>
            <line x1={xOf(d)} x2={xOf(d)} y1={Y0} y2={Y0 + 5} stroke="#0a0a0a" strokeOpacity={0.4} />
            <text x={xOf(d)} y={Y0 + 20} fontSize={11} textAnchor="middle" fill="#0a0a0a" fillOpacity={0.5}>{l}</text>
          </g>
        ))}
        <text x={X1} y={H - 6} fontSize={11} textAnchor="end" fill="#0a0a0a" fillOpacity={0.55}>{t('Temps depuis la dernière session', 'Time since the last session')}</text>
        {GAMES.filter((g) => g.last).map((g) => {
          const d = daysOf(g)!, x = xOf(d), y = yOf(vitality(d)), r = rr(g.mins);
          const n = named[g.id];
          return (
            <g key={g.id}>
              <circle cx={x} cy={y} r={r} fill="#0a0a0a" fillOpacity={0.12} stroke="#0a0a0a" strokeOpacity={0.6} />
              {n && (
                <text x={n === 'a' ? x + r + 5 : x - r - 5} y={n === 'a' ? y - r - 3 : y + r + 13} textAnchor={n === 'a' ? 'start' : 'end'} fontSize={11} fill="#0a0a0a">{short(g.name)}</text>
              )}
            </g>
          );
        })}
        <circle cx={X1} cy={yOf(0.08)} r={3.5} fill="none" stroke="#0a0a0a" strokeWidth={1.1} />
        <text x={X1 - 8} y={yOf(0.08) - 8} fontSize={11} textAnchor="end" fill="#0a0a0a" fillOpacity={0.55}>{t('jamais lancé', 'never launched')}</text>
      </svg>
    </figure>
  );
}

/** The prototype itself, loaded on demand so the case stays light. */
export function LivePrototype({ t }: { t: T }) {
  const [on, setOn] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  return (
    <figure className="w-full">
      <div className="relative aspect-video w-full overflow-hidden bg-[#0a0a0b]">
        {on ? (
          <iframe
            ref={frame}
            src="/pause/proto/index.html?embed=1"
            title={t('Prototype PAUSE', 'PAUSE prototype')}
            allow="gamepad; autoplay; fullscreen"
            onLoad={() => frame.current?.contentWindow?.focus()}
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <button type="button" onClick={() => setOn(true)} className="group absolute inset-0 block w-full cursor-pointer text-left" aria-label={t('Lancer le prototype', 'Launch the prototype')}>
            <Image src="/pause/home-ghost.jpg" alt="" fill priority sizes="(max-width: 768px) 100vw, 75vw" className="object-cover" />
            <span className="absolute bottom-[5%] right-[4%] flex items-center gap-2.5 bg-[#F2F2EE] px-5 py-3 text-[14px] font-medium text-[#0a0a0b] transition-transform duration-500 group-hover:-translate-y-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0a0a0b]" />
              {t('Lancer le prototype', 'Launch the prototype')}
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-2 text-[14px] leading-[1.6] text-black/55 md:text-[13px]">
        {t('Prototype interactif : flèches, Entrée, Échap, M pour le menu. Une manette branchée fonctionne aussi. ', 'Interactive prototype: arrows, Enter, Escape, M for the menu. A connected controller works too. ')}
        <a href="/pause/proto/index.html" target="_blank" rel="noreferrer" className="underline underline-offset-2">
          {t('Ouvrir en plein écran', 'Open full screen')}
        </a>
      </figcaption>
    </figure>
  );
}
