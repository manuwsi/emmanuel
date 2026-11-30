'use client';

import { useEffect, useRef, useState } from 'react';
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

/** The same library on a phone: one line per game, its state in five dots and the days since it was played. */
export function LibraryList({ t }: { t: T }) {
  const rows = [...GAMES].sort((a, b) => (b.last || 0) - (a.last || 0));
  return (
    <ol className="w-full text-[14px] leading-[1.35]" aria-label={t('Les vingt jeux installés, du plus récent au plus ancien', 'The twenty installed games, most recent first')}>
      {rows.map((g) => {
        const d = daysOf(g), n = d === null ? 0 : Math.max(1, Math.round(vitality(d) * 5));
        return (
          <li key={g.id} className="grid grid-cols-[minmax(0,1fr)_auto_4.2em] items-center gap-x-3 border-t border-black/10 py-[7px]">
            <span className="truncate">{short(g.name)}</span>
            <span className="flex gap-[3px]" aria-hidden>
              {Array.from({ length: 5 }, (_, k) => (
                <span key={k} className={`h-[6px] w-[6px] rounded-full ${k < n ? 'bg-[#0a0a0a]' : 'bg-black/15'}`} />
              ))}
            </span>
            <span className="text-right tabular-nums text-black/55">{d === null ? t('jamais', 'never') : d === 0 ? t('auj.', 'today') : `${d} ${t('j', 'd')}`}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** The fading rule as a curve, with the twenty games set on it. Drawn at about the size it is shown. */
export function FadeCurve({ t }: { t: T }) {
  const W = 640, H = 300, X0 = 54, X1 = 612, Y0 = 236, Y1 = 30;
  const xOf = (d: number) => X0 + ((X1 - X0) * pct(d)) / 100;
  const yOf = (v: number) => Y0 - (Y0 - Y1) * v;
  const pts: string[] = [];
  for (let d = 0; d <= DMAX; d += d < 20 ? 0.5 : 4) pts.push(`${xOf(d).toFixed(1)},${yOf(vitality(d)).toFixed(1)}`);
  const named: Record<number, 'a' | 'b'> = { 2215430: 'a', 1245620: 'a', 2417610: 'b' };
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
        <text x={X1} y={yOf(0.08) + 18} fontSize={11} textAnchor="end" fill="#0a0a0a" fillOpacity={0.55}>{t('jamais lancé', 'never launched')}</text>
      </svg>
    </figure>
  );
}

/** The prototype itself, loaded on demand so the case stays light. */
export function LivePrototype({ t, dark = false }: { t: T; dark?: boolean }) {
  const [on, setOn] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  return (
    <figure className="w-full">
      <a href="/pause/proto/index.html" target="_blank" rel="noreferrer" className="relative block md:hidden">
        <Image src="/pause/m-home-ghost.jpg" alt={t('L’accueil de PAUSE, Ghost of Tsushima sélectionné', 'The PAUSE home screen, Ghost of Tsushima selected')} width={1400} height={1459} quality={90} sizes="100vw" className="block h-auto w-full" />
        <span className="absolute bottom-4 right-4 flex items-center gap-2.5 bg-[#F2F2EE] px-4 py-2.5 text-[14px] font-medium text-[#0a0a0b]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#0a0a0b]" />
          {t('Ouvrir le prototype', 'Open the prototype')}
        </span>
      </a>
      <p className={`mt-3 text-[14px] leading-[1.6] md:hidden ${dark ? 'text-white/55' : 'text-black/55'}`}>
        {t('Le prototype est fait pour un écran de salon : il s’ouvre en plein écran, à tenir en paysage, ou mieux, sur un ordinateur.', 'The prototype is made for a living-room screen: it opens full screen, to hold in landscape, or better, on a computer.')}
      </p>
      <div className="relative hidden aspect-video w-full overflow-hidden bg-[#0a0a0b] md:block">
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
            <Image src="/pause/home-ghost.jpg" alt="" fill priority quality={90} sizes="75vw" className="object-cover" />
            <span className="absolute bottom-[5%] right-[4%] flex items-center gap-2.5 bg-[#F2F2EE] px-5 py-3 text-[14px] font-medium text-[#0a0a0b] transition-transform duration-500 group-hover:-translate-y-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0a0a0b]" />
              {t('Lancer le prototype', 'Launch the prototype')}
            </span>
          </button>
        )}
      </div>
      <figcaption className={`mt-3 hidden text-[13px] leading-[1.6] md:block ${dark ? 'text-white/55' : 'text-black/55'}`}>
        {t('Prototype interactif : flèches, Entrée, Échap, M pour le menu. Une manette branchée fonctionne aussi. ', 'Interactive prototype: arrows, Enter, Escape, M for the menu. A connected controller works too. ')}
        <a href="/pause/proto/index.html" target="_blank" rel="noreferrer" className="underline underline-offset-2">
          {t('Ouvrir en plein écran', 'Open full screen')}
        </a>
      </figcaption>
    </figure>
  );
}

/* ---------- the fading, live ---------- */

const MON = 1000;
const toDays = (x: number) => Math.round(Math.pow(10, (x / MON) * Math.log10(1 + DMAX)) - 1);
const toX = (d: number) => Math.round((MON * Math.log10(1 + d)) / Math.log10(1 + DMAX));

/**
 * The rule, at hand: one real picture from the Steam cache, set in dots by the same formulas as the prototype.
 * The slider moves the last session back in time; “Wake it” plays what happens when you stop on the game.
 */
export function FadeLab({ t, src = '/pause/proto/assets/hero/1174180.jpg', fx = 0.7 }: { t: T; src?: string; fx?: number }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const grid = useRef<{ C: number; R: number; r: Float32Array; rgb: Uint8ClampedArray; hs: Float32Array } | null>(null);
  const [days, setDays] = useState(226);
  const x = toX(days);
  const [wake, setWake] = useState<number | null>(null); // 0..1 progress of a wake-up, or null
  // on a phone the picture is set upright, framed on its subject
  const [portrait, setPortrait] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const on = () => setPortrait(mq.matches);
    on(); mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const v = vitality(days);
  const state = v >= 0.85 ? t('Éveillé', 'Awake') : v >= 0.5 ? t('Au repos', 'Resting') : t('Endormi', 'Asleep');

  // read the picture once
  useEffect(() => {
    const im = new window.Image();
    im.onload = () => {
      const C = portrait ? 60 : 120, R = portrait ? 75 : 68;
      const o = document.createElement('canvas'); o.width = C; o.height = R;
      const g = o.getContext('2d')!;
      const nw = im.naturalWidth, nh = im.naturalHeight, sw = Math.min(nw, (nh * (portrait ? 4 / 5 : 16 / 9)));
      const sx = Math.max(0, Math.min(nw - sw, fx * nw - (portrait ? 0.5 : 0.62) * sw));
      g.drawImage(im, sx, 0, sw, nh, 0, 0, C, R);
      const d = g.getImageData(0, 0, C, R).data;
      const r = new Float32Array(C * R), hs = new Float32Array(C * R);
      for (let k = 0; k < C * R; k++) {
        const l = (0.2126 * d[k * 4] + 0.7152 * d[k * 4 + 1] + 0.0722 * d[k * 4 + 2]) / 255;
        r[k] = 0.5 * (0.12 + 0.88 * Math.pow(l, 0.8));
        const h = Math.sin(k * 12.9898 + 78.233) * 43758.5453; hs[k] = h - Math.floor(h);
      }
      grid.current = { C, R, r, rgb: d, hs };
      draw(v, null);
    };
    im.src = src;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, portrait]);

  function draw(vit: number, w: number | null) {
    const el = cv.current, gr = grid.current;
    if (!el || !gr) return;
    const W = el.clientWidth, H = el.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (el.width !== Math.round(W * dpr)) { el.width = Math.round(W * dpr); el.height = Math.round(H * dpr); }
    const ctx = el.getContext('2d')!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const S = W / gr.C;
    const keepAt = 0.2 + 0.8 * vit, shrink = 0.45 + 0.55 * vit, desat = (1 - vit) * 0.85, dim = (0.55 + 0.45 * vit) * 0.86;
    const maxD = Math.hypot(gr.C, gr.R);
    for (let row = 0; row < gr.R; row++) for (let c = 0; c < gr.C; c++) {
      const k = row * gr.C + c;
      const R0 = gr.rgb[k * 4], G0 = gr.rgb[k * 4 + 1], B0 = gr.rgb[k * 4 + 2];
      const Y = 0.2126 * R0 + 0.7152 * G0 + 0.0722 * B0;
      // asleep: what is left of the dot, and its greyed colour
      let rad = gr.hs[k] < keepAt ? gr.r[k] * shrink : 0;
      let m = desat, dd = dim;
      if (w !== null) {
        // waking from the bottom-left tile outwards, as in the prototype
        const dn = Math.hypot(c, gr.R - row) / maxD;
        const p = Math.max(0, Math.min(1, (w - dn * 0.55) / 0.45));
        const e = 1 - Math.pow(1 - p, 3);
        const full = gr.r[k];
        rad = rad + (full - rad) * e + (full - rad) * 0.12 * Math.sin(e * Math.PI);
        m = desat * (1 - e); dd = dim + (0.86 - dim) * e;
      }
      if (rad * S < 0.3) continue;
      const f = (ch: number) => Math.round((ch + (Y - ch) * m) * dd);
      ctx.fillStyle = `rgb(${f(R0)},${f(G0)},${f(B0)})`;
      ctx.beginPath(); ctx.arc((c + 0.5) * S, (row + 0.5) * S, rad * S, 0, Math.PI * 2); ctx.fill();
    }
  }

  useEffect(() => { if (wake === null) draw(v, null); });
  useEffect(() => {
    const on = () => draw(v, wake);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  });

  function wakeUp() {
    if (wake !== null) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dur = reduce ? 1 : 450 + 1300 * (1 - v);
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      draw(v, p); setWake(p);
      if (p < 1) requestAnimationFrame(step);
      else setTimeout(() => { setWake(null); draw(v, null); }, 1800);
    };
    requestAnimationFrame(step);
  }

  const presets: [string, number][] = [
    [t('Hier', 'Yesterday'), 1],
    [t('3 semaines', '3 weeks'), 21],
    [t('7 mois', '7 months'), 226],
    [t('2 ans', '2 years'), 730],
  ];
  const wakeMs = Math.round(450 + 1300 * (1 - v));
  return (
    <figure className="w-full text-[14px] leading-[1.6] text-white md:text-[13px]">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#0a0a0b] md:aspect-video">
        <canvas ref={cv} className="absolute inset-0 h-full w-full" role="img"
          aria-label={t(`Image de Red Dead Redemption 2 tramée en points, état : ${state}`, `Red Dead Redemption 2 picture in dots, state: ${state}`)} />
      </div>
      <div className="mt-4 grid grid-cols-1 gap-x-3 gap-y-4 md:grid-cols-12">
        <div className="md:col-span-5">
          <label htmlFor="pause-days" className="block text-white/55">{t('Dernière session', 'Last session')}</label>
          <p className="mt-1 text-[22px] font-medium leading-[1.15] tracking-[-0.02em] md:text-[clamp(22px,1.4vw,30px)]" aria-live="polite">
            {days === 0 ? t('aujourd’hui', 'today') : days === 1 ? t('hier', 'yesterday') : t(`il y a ${days} jours`, `${days} days ago`)}
            <span className="text-white/45"> · {wake !== null ? t('réveillé', 'awake') : state.toLowerCase()}</span>
          </p>
          <input id="pause-days" type="range" min={0} max={MON} value={x} onChange={(e) => setDays(toDays(+e.target.value))}
            aria-valuetext={t(`${days} jours, ${state}`, `${days} days, ${state}`)}
            className="pause-range mt-4 w-full" />
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-white/55">
            {presets.map(([l, d]) => (
              <button key={l} type="button" onClick={() => setDays(d)} className={`underline-offset-2 hover:text-white ${days === d ? 'text-white underline' : ''}`}>{l}</button>
            ))}
          </div>
        </div>
        <div className="md:col-span-4 md:col-start-7 text-white/70">
          <p>{t(`Il reste ${Math.round((0.2 + 0.8 * v) * 100)} % des points, à ${Math.round((0.45 + 0.55 * v) * 100)} % de leur taille.`, `${Math.round((0.2 + 0.8 * v) * 100)} % of the dots remain, at ${Math.round((0.45 + 0.55 * v) * 100)} % of their size.`)}</p>
          <p className="mt-1">{v >= 0.97 ? t('Le jeu est entier : pas de réveil.', 'The game is whole: no wake-up.') : t(`Réveil en ${(wakeMs / 1000).toFixed(1).replace('.', ',')} s.`, `Wakes in ${(wakeMs / 1000).toFixed(1)} s.`)}</p>
        </div>
        <div className="md:col-span-2 md:col-start-11 md:text-right">
          <button type="button" onClick={wakeUp} disabled={v >= 0.97 || wake !== null}
            className="inline-flex items-center gap-2.5 bg-[#F2F2EE] px-5 py-3 font-medium text-[#0a0a0b] transition-opacity disabled:opacity-35">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0a0a0b]" />
            {t('Le réveiller', 'Wake it')}
          </button>
        </div>
      </div>
    </figure>
  );
}

/** The wake-up, filmed on the real prototype. It plays only while it is on screen; with reduced motion it waits to be asked. */
export function WakeFilm({ t }: { t: T }) {
  const v = useRef<HTMLVideoElement>(null);
  const [still, setStill] = useState(false);
  useEffect(() => {
    const el = v.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setStill(reduce);
    if (reduce) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? el.play().catch(() => {}) : el.pause()), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <video
      ref={v}
      src="/pause/wake.mp4"
      poster="/pause/wake-poster.jpg"
      muted
      loop
      playsInline
      preload="metadata"
      controls={still}
      width={2560}
      height={1440}
      aria-label={t('Film du prototype : défilement rapide de la bibliothèque, arrêt sur Metal Gear Solid Δ qui se réveille, puis Final Fantasy VII Remake', 'Film of the prototype: fast scroll through the library, a stop on Metal Gear Solid Δ which wakes up, then Final Fantasy VII Remake')}
      className="block h-auto w-full bg-[#0a0a0b]"
    />
  );
}
