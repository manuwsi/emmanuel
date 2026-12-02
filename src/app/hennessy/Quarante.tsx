'use client';

import { useEffect, useRef, useState } from 'react';
import { useT } from '@/components/i18n';

/**
 * Les quarante carafes, toutes différentes : une simulation, peinte point par point comme le fait le bras.
 * Les couleurs viennent de la palette de la tablette ; les œuvres réelles sont celles de Florian Zumbrunn.
 */
const PAL: [string, string, string][] = [
  ['Vert foncé', 'Dark green', '#2f7a4c'], ['Bleu foncé', 'Dark blue', '#2048b0'], ['Bleu métal', 'Metal blue', '#5b88ad'], ['Bleu clair', 'Light blue', '#78c0e4'],
  ['Rose', 'Pink', '#e786b6'], ['Violet', 'Purple', '#6a3d9e'], ['Jaune', 'Yellow', '#f0c63a'], ['Abricot', 'Apricot', '#f2ad76'],
  ['Rouge', 'Red', '#d3323a'], ['Rouge métal', 'Metal red', '#a6574c'], ['Orange foncé', 'Dark orange', '#df5d29'], ['Blanc', 'White', '#f4f1ea'],
];
const BOTTLE = 'M128,112 C128,160 44,192 26,282 C14,342 34,404 92,410 L208,410 C266,404 286,342 274,282 C256,192 172,160 172,112 Z';
const W = 300, H = 420, N = 40;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
// quarante paires distinctes, toujours les mêmes d'une visite à l'autre
const PAIRS = (() => {
  const r = rng(40), seen = new Set<string>(), out: [number, number][] = [];
  while (out.length < N) {
    const a = Math.floor(r() * 12), b = Math.floor(r() * 12);
    if (a === b || seen.has(`${a}-${b}`)) continue;
    seen.add(`${a}-${b}`);
    out.push([a, b]);
  }
  return out;
})();

function paint(cv: HTMLCanvasElement, n: number) {
  const g = cv.getContext('2d');
  if (!g) return;
  const r = rng(1000 + n * 7919);
  const [a, b] = PAIRS[n];
  const o = [r() * 6, r() * 6, r() * 6, r() * 6], fx = 0.012 + r() * 0.012, fy = 0.014 + r() * 0.012;
  const field = (x: number, y: number) => Math.sin(x * fx + o[0]) + Math.sin(y * fy + o[1]) + Math.sin((x + y) * 0.011 + o[2]) * 1.3 + Math.sin((x - y) * 0.014 + o[3]);
  g.clearRect(0, 0, W, H);
  const path = new Path2D(BOTTLE);
  g.save();
  g.clip(path);
  g.fillStyle = '#1b1b1f';
  g.fillRect(0, 0, W, H);
  // la peau : des colonnes de points, posés seulement là où le champ est assez fort
  const cols = [PAL[a][2], PAL[b][2]];
  for (let x = 16; x < W - 14; x += 5) {
    for (let y = 114; y < 410; y += 3.4) {
      const f = field(x, y);
      if (f < -0.35) continue;
      g.fillStyle = cols[f > 1.15 + (r() - 0.5) * 0.9 ? 1 : 0];
      g.globalAlpha = 0.8 + r() * 0.2;
      g.fillRect(x, y, 3.5, 2.5);
    }
  }
  g.globalAlpha = 1;
  // le volume : bords sombres, reflet sur l'épaule gauche
  const v = g.createRadialGradient(W * 0.42, H * 0.62, 30, W * 0.5, H * 0.66, 190);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(0.72, 'rgba(0,0,0,0.1)');
  v.addColorStop(1, 'rgba(0,0,0,0.5)');
  g.fillStyle = v;
  g.fillRect(0, 0, W, H);
  g.restore();
  g.fillStyle = '#121214';
  g.fillRect(124, 92, 52, 22);
  const cap = g.createLinearGradient(118, 0, 182, 0);
  cap.addColorStop(0, '#8a6a2c');
  cap.addColorStop(0.45, '#e7c878');
  cap.addColorStop(1, '#7a5a22');
  g.fillStyle = cap;
  g.beginPath();
  g.roundRect(118, 40, 64, 56, 6);
  g.fill();
}

export default function Quarante() {
  const t = useT();
  const fr = t('fr', 'en') === 'fr';
  const wall = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(0);
  const [sel, setSel] = useState<number | null>(null);

  // le mur se peint quand il arrive à l'écran : une carafe après l'autre, du n° 01 au n° 40
  useEffect(() => {
    const el = wall.current;
    if (!el) return;
    const cvs = Array.from(el.querySelectorAll('canvas'));
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, k = 0, started = false;
    const step = () => {
      const upto = still ? N : Math.min(N, k + 1);
      for (; k < upto; k++) paint(cvs[k], k);
      setDone(k);
      if (k < N) raf = window.setTimeout(step, 55) as unknown as number;
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !started) { started = true; step(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(raf); };
  }, []);

  const name = (i: number) => PAL[i][fr ? 0 : 1].toLowerCase();
  const shown = sel ?? Math.max(0, done - 1);
  return (
    <div>
      <div ref={wall} className="grid grid-cols-5 gap-x-2 gap-y-6 md:grid-cols-10 md:gap-x-3 md:gap-y-10" onMouseLeave={() => setSel(null)}>
        {PAIRS.map((_, i) => (
          <button key={i} type="button" onMouseEnter={() => setSel(i)} onFocus={() => setSel(i)} onBlur={() => setSel(null)} aria-label={`N° ${i + 1} : ${name(PAIRS[i][0])}, ${name(PAIRS[i][1])}`} className={`block text-left transition-opacity duration-300 ${sel !== null && sel !== i ? 'opacity-35' : 'opacity-100'}`}>
            <canvas width={W} height={H} className={`block h-auto w-full transition-opacity duration-500 ${i < done ? 'opacity-100' : 'opacity-0'}`} />
            <span className="mt-1 block text-center text-[11px] tabular-nums text-white/45">{String(i + 1).padStart(2, '0')}</span>
          </button>
        ))}
      </div>
      <p className="mt-8 flex flex-wrap justify-between gap-x-6 gap-y-1 text-[13px]" aria-live="polite">
        <span className="tabular-nums">
          N° {String(shown + 1).padStart(2, '0')} / 40 <span className="text-white/55">· {name(PAIRS[shown][0])}, {name(PAIRS[shown][1])}</span>
        </span>
        <span className="text-white/45">{t('Simulation, d’après la palette de la tablette. Les œuvres réelles sont celles de Florian Zumbrunn.', 'A simulation, from the tablet’s palette. The real artworks are Florian Zumbrunn’s.')}</span>
      </p>
    </div>
  );
}
