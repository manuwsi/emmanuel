'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import data from './scrub.json';

type T = <V,>(fr: V, en: V) => V;
type Geo = { w: number; h: number; k: number[]; x: number[]; y: number[] };

/*
 * One runner, 01:50 → 03:50, as race control would see him. Everything here is simulated and fictional.
 * The probable zone starts at the last sure point and grows with the silence: between a slow pace (stops included)
 * and a fast one. A station that is online also bounds it: if it has not seen him, he has not passed it.
 * Les Granges loses its network at 01:58, so the zone may run past it until the link comes back at 03:20.
 */
const SLOW = 44; // min per km, stops included
const FAST = 13.3;
const OFF = [118, 200]; // Les Granges offline, minutes after midnight
const GRANGES = 23.9;
const COL = 34.3;
// the runner's real track, only revealed when his phone catches up (03:36)
const TRACK: [number, number][] = [
  [110, 19.9], [125, 20.9], [140, 22.0], [155, 23.2], [164, 23.9], [174, 23.9], [190, 24.7], [205, 25.4], [216, 25.9],
];
const PINGS_BACKFILLED = [125, 140, 155, 190, 205];

const hm = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`;
const lerpTrack = (m: number) => {
  for (let i = 0; i < TRACK.length - 1; i++) {
    const [a, ka] = TRACK[i];
    const [b, kb] = TRACK[i + 1];
    if (m >= a && m <= b) return ka + ((kb - ka) * (m - a)) / (b - a);
  }
  return TRACK[TRACK.length - 1][1];
};

function state(m: number) {
  const offline = m >= OFF[0] && m < OFF[1];
  let sure: { t: number; k: number; kind: 'phone' | 'station' };
  if (m >= 216) sure = { t: 216, k: 25.9, kind: 'phone' };
  else if (m >= OFF[1]) sure = { t: 164, k: GRANGES, kind: 'station' };
  else sure = { t: 110, k: 19.9, kind: 'phone' };
  const dt = m - sure.t;
  const lo = sure.k + dt / SLOW;
  let hi = sure.k + dt / FAST;
  // an online station that has not seen him bounds the zone
  const next = sure.k < GRANGES ? GRANGES : COL;
  if (!(next === GRANGES && offline)) hi = Math.min(hi, next);
  return { offline, sure, lo: Math.min(lo, hi), hi, backfilled: m >= 216 };
}

function useGeo(): Geo {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const q = window.matchMedia('(max-width: 767px)');
    const on = () => setMobile(q.matches);
    on();
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);
  return (mobile ? data.m : data.d) as Geo;
}

function at(g: Geo, k: number) {
  const i = Math.max(0, Math.min(g.k.length - 2, Math.floor((k - g.k[0]) / 0.05)));
  const f = Math.max(0, Math.min(1, (k - g.k[i]) / 0.05));
  return { x: g.x[i] + (g.x[i + 1] - g.x[i]) * f, y: g.y[i] + (g.y[i + 1] - g.y[i]) * f };
}

export default function TimeScrub({ t }: { t: T }) {
  const g = useGeo();
  const mobile = g.w < 1000;
  const [m, setM] = useState(134);
  const [playing, setPlaying] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const s = useMemo(() => state(m), [m]);

  // play: one night-hour per ~12 seconds, stops at the end; reduced motion jumps instead
  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setM(230);
      setPlaying(false);
      return;
    }
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const d = (now - last) / 1000;
      last = now;
      setM((v) => {
        const nv = Math.min(230, v + d * 5);
        if (nv >= 230) setPlaying(false);
        return nv;
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  useEffect(() => {
    const c = cv.current;
    const b = box.current;
    if (!c || !b) return;
    const draw = () => {
      const W = b.clientWidth;
      const H = (W * g.h) / g.w;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
      c.style.height = `${H}px`;
      const x = c.getContext('2d')!;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, W, H);
      const P = (k: number) => {
        const p = at(g, k);
        return [p.x * W, p.y * H] as const;
      };
      const u = W / (mobile ? 390 : 900); // scale unit
      // the zone: a glow along the route, then dots spreading sideways
      const span = s.hi - s.lo;
      x.globalCompositeOperation = 'lighter';
      for (let k = s.lo; k <= s.hi; k += 0.06) {
        const [px, py] = P(k);
        const r = 26 * u;
        const gr = x.createRadialGradient(px, py, 0, px, py, r);
        gr.addColorStop(0, 'rgba(255,182,110,0.10)');
        gr.addColorStop(1, 'rgba(255,182,110,0)');
        x.fillStyle = gr;
        x.beginPath();
        x.arc(px, py, r, 0, Math.PI * 2);
        x.fill();
      }
      x.globalCompositeOperation = 'source-over';
      const step = Math.max(0.05, span / 40);
      for (let k = s.lo; k <= s.hi + 1e-6; k += step) {
        const [px, py] = P(k);
        const [qx, qy] = P(k + 0.03);
        const dl = Math.hypot(qx - px, qy - py) || 1;
        const nx = -(qy - py) / dl;
        const ny = (qx - px) / dl;
        const mid = 1 - Math.abs((k - s.lo) / (span || 1) - 0.5) * 2;
        const n = 1 + Math.round(mid * Math.min(3, 1 + span * 0.8));
        for (let j = -n + 1; j < n; j++) {
          const a = 0.95 - 0.55 * (Math.abs(j) / n);
          x.fillStyle = `rgba(255,182,110,${a.toFixed(2)})`;
          x.beginPath();
          x.arc(px + nx * j * 6 * u, py + ny * j * 6 * u, (2.1 - 0.6 * (Math.abs(j) / n)) * u, 0, Math.PI * 2);
          x.fill();
        }
      }
      // ends of the zone
      for (const k of [s.lo, s.hi]) {
        const [px, py] = P(k);
        const [qx, qy] = P(k + 0.03);
        const dl = Math.hypot(qx - px, qy - py) || 1;
        const nx = -(qy - py) / dl;
        const ny = (qx - px) / dl;
        x.strokeStyle = '#FFB66E';
        x.lineWidth = 1.5 * u;
        x.beginPath();
        x.moveTo(px - nx * 16 * u, py - ny * 16 * u);
        x.lineTo(px + nx * 16 * u, py + ny * 16 * u);
        x.stroke();
      }
      // once his phone catches up, the night fills in behind him
      if (s.backfilled) {
        x.strokeStyle = 'rgba(244,235,221,0.75)';
        x.lineWidth = 2 * u;
        x.beginPath();
        for (let k = 19.9; k <= 25.9; k += 0.05) {
          const [px, py] = P(k);
          if (k === 19.9) x.moveTo(px, py);
          else x.lineTo(px, py);
        }
        x.stroke();
        for (const pm of PINGS_BACKFILLED) {
          const [px, py] = P(lerpTrack(pm));
          x.fillStyle = '#F4EBDD';
          x.beginPath();
          x.arc(px, py, 3.2 * u, 0, Math.PI * 2);
          x.fill();
        }
      }
      // the last sure point
      const [sx, sy] = P(s.sure.k);
      x.fillStyle = '#F4EBDD';
      if (s.sure.kind === 'station') {
        x.fillRect(sx - 7 * u, sy - 7 * u, 14 * u, 14 * u);
      } else {
        x.beginPath();
        x.arc(sx, sy, 6 * u, 0, Math.PI * 2);
        x.fill();
        x.strokeStyle = 'rgba(244,235,221,0.45)';
        x.lineWidth = 1.2 * u;
        x.beginPath();
        x.arc(sx, sy, 12 * u, 0, Math.PI * 2);
        x.stroke();
      }
      // Les Granges offline: an ember outline over its square
      if (s.offline) {
        const [gx, gy] = P(GRANGES);
        x.strokeStyle = '#FF6A3D';
        x.lineWidth = 2.2 * u;
        x.strokeRect(gx - 10 * u, gy - 10 * u, 20 * u, 20 * u);
      }
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(b);
    return () => ro.disconnect();
  }, [g, s, mobile]);

  const gpos = at(g, GRANGES);
  const rpos = at(g, 13.4);
  const cpos = at(g, COL);
  const lbl = 'pointer-events-none absolute whitespace-nowrap bg-[#0B0C10] px-1.5 py-1 text-[10px] uppercase leading-[1.25] tracking-[0.14em] text-[#F4EBDD] md:text-[11px]';

  const phase =
    m < OFF[0]
      ? t('Son téléphone vient d’envoyer sa position. La zone est encore courte.', 'His phone has just sent its position. The zone is still short.')
      : m < 164
        ? t('Rien depuis 01:50, et c’est normal : la zone s’allonge avec le silence, entre son allure la plus lente et la plus rapide.', 'Nothing since 01:50, and that is expected: the zone stretches with the silence, between his slowest and fastest pace.')
        : m < OFF[1]
          ? t('Les Granges est hors ligne : il a pu y passer sans qu’on le sache. La zone n’est plus bornée au poste.', 'Les Granges is offline: he may have passed it without anyone knowing. The zone is no longer bounded by the station.')
          : m < 216
            ? t('Le réseau revient aux Granges. Son passage de 02:44 arrive, et la zone repart de là.', 'The network is back at Les Granges. His 02:44 passage comes in, and the zone starts again from there.')
            : t('Son téléphone retrouve du réseau et envoie d’un coup les positions gardées en mémoire. La nuit se remplit derrière lui.', 'His phone finds a signal and sends the positions it kept, all at once. The night fills in behind him.');

  const rows: [string, string][] = [
    [t('Dernier point sûr', 'Last sure point'), `${s.sure.kind === 'phone' ? t('Téléphone', 'Phone') : 'Les Granges'} · km ${s.sure.k.toFixed(1)} · ${hm(s.sure.t)}`],
    [t('Zone probable', 'Probable zone'), `km ${s.lo.toFixed(1)} – ${s.hi.toFixed(1)}`],
    ['Les Granges', s.offline ? t('Hors ligne depuis 01:58', 'Offline since 01:58') : m >= OFF[1] ? t('En ligne · passage 02:44 reçu', 'Online · 02:44 passage received') : t('En ligne', 'Online')],
  ];

  return (
    <div className="grid grid-cols-1 gap-x-3 gap-y-6 text-[#F2F2EE] md:grid-cols-12">
      <div ref={box} className="relative md:col-span-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={mobile ? '/fanal/scrub-m.jpg' : '/fanal/scrub-d.jpg'} alt={t('Relief de nuit entre le Refuge du Lac et le Col de la Sèche', 'Night relief between Refuge du Lac and Col de la Sèche')} className="block h-auto w-full" />
        <canvas ref={cv} aria-hidden className="absolute inset-0 w-full" />
        <span className={lbl} style={{ left: `${rpos.x * 100}%`, top: `${rpos.y * 100}%`, transform: 'translate(-108%, -50%)' }}>Refuge du Lac</span>
        <span className={lbl} style={{ left: `${gpos.x * 100}%`, top: `${gpos.y * 100}%`, transform: 'translate(14px, -130%)' }}>
          Les Granges
          {s.offline && <span className="block text-[#FF6A3D]">{t('Hors ligne', 'Offline')}</span>}
        </span>
        <span className={lbl} style={{ left: `${cpos.x * 100}%`, top: `${cpos.y * 100}%`, transform: 'translate(14px, -50%)' }}>Col de la Sèche</span>
      </div>
      <div className="md:col-span-4 md:flex md:flex-col md:justify-between md:pl-3">
        <div>
          <p className="text-[13px] text-white/55">{t('Malo, dossard 0427, vu par le poste de course', 'Malo, bib 0427, as race control sees him')}</p>
          <p className="mt-2 text-[56px] font-medium leading-none tracking-[-0.04em] tabular-nums md:text-[clamp(56px,5vw,84px)]">{hm(m)}</p>
          <dl className="mt-6 space-y-3 text-[14px] leading-[1.45] md:text-[13px]">
            {rows.map(([k, v]) => (
              <div key={k} className="border-t border-white/15 pt-2">
                <dt className="text-white/55">{k}</dt>
                <dd className={k === 'Les Granges' && s.offline ? 'text-[#FF6A3D]' : ''}>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 max-w-[36ch] text-[14px] leading-[1.5] text-white/75 md:text-[13px]" aria-live="polite">{phase}</p>
        </div>
        <div className="mt-8 flex items-start gap-3">
            <button
              type="button"
              onClick={() => {
                if (m >= 230) setM(110);
                setPlaying((p) => !p);
              }}
              className="shrink-0 border border-white/30 px-3 py-1.5 text-[13px] hover:border-white"
            >
              {playing ? t('Pause', 'Pause') : t('Lire la nuit', 'Play the night')}
            </button>
            <div className="min-w-0 flex-1 pt-1">
              <input
                type="range"
                min={110}
                max={230}
                step={1}
                value={Math.round(m)}
                onChange={(e) => {
                  setPlaying(false);
                  setM(Number(e.target.value));
                }}
                aria-label={t('Heure de la nuit', 'Time of night')}
                aria-valuetext={hm(m)}
                className="block w-full accent-[#FFB66E]"
              />
              <div className="relative mt-1 h-4 text-[11px] tabular-nums text-white/45">
                {[110, 164, 200, 230].map((v) => (
                  <span key={v} className="absolute top-0" style={{ left: `${((v - 110) / 120) * 100}%`, transform: v === 110 ? 'none' : v === 230 ? 'translateX(-100%)' : 'translateX(-50%)' }}>
                    {hm(v)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}
