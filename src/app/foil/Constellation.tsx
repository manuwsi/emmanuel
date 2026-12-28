'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTT } from './typo';

/**
 * La Constellation : les 148 cartes de la collection, un point chacune (plus la carte vaut, plus le point est gros).
 * On change d'angle : les mêmes points se rangent par jeu, par provenance, par année ou par valeur.
 * Données de démonstration, tirées d'une graine fixe ; seules Reshiram ex et Zekrom ex portent une valeur sourcée.
 * La somme des valeurs (≈ 4 260 €) tombe dans la fourchette affichée par l'accueil (3 900 – 4 600 €) ;
 * les dix cartes les plus chères en portent 48 %.
 */

type Card = { g: number; o: number; y: number; v: number; name?: string; range?: string; rangeEn?: string; hollow?: boolean };
type Label = { x: number; y: number; text: string; align: CanvasTextAlign };
type Layout = { x: Float32Array; y: Float32Array; r: Float32Array; labels: Label[] };

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COUNTS = [92, 31, 25];
const YEARS = ['2023', '2024', '2025', '2026'];
const VMIN = 2, VMAX = 900;

function build(): Card[] {
  const r = rng(7);
  const gauss = () => { let s = 0; for (let i = 0; i < 6; i++) s += r(); return (s - 3) / Math.SQRT1_2; };
  const pick = (w: number[]) => { let x = r(), i = 0; while (x > w[i] && i < w.length - 1) { x -= w[i]; i++; } return i; };
  const ORIGIN = [[0.45, 0.25, 0.3], [0.7, 0.1, 0.2], [0.3, 0, 0.7]];
  const cards: Card[] = [];
  COUNTS.forEach((n, g) => {
    for (let k = 0; k < n; k++) cards.push({ g, o: pick(ORIGIN[g]), y: pick([0.12, 0.22, 0.33, 0.33]), v: Math.min(VMAX, Math.max(VMIN, Math.exp(2.04 + 1.25 * gauss()))) });
  });
  cards[0] = { g: 0, o: 0, y: 3, v: 340, name: 'Reshiram ex', range: '300 – 380 €', rangeEn: '€300 – 380', hollow: true };
  cards[1] = { g: 0, o: 2, y: 2, v: 570, name: 'Zekrom ex', range: '497 – 642 €', rangeEn: '€497 – 642' };
  cards[2] = { ...cards[2], o: 2, y: 0, v: 190, name: 'Mewtwo δ' };
  cards[92] = { ...cards[92], o: 0, y: 2, v: 260, name: 'Gol D. Roger' };
  cards[123] = { ...cards[123], o: 2, y: 1, v: 120, name: 'Stardust Dragon' };
  return cards;
}

const size = (v: number) => 0.16 + 0.69 * Math.sqrt(v / VMAX);

function layouts(cards: Card[], W: number, H: number, top: number, bottom: number, names: { games: string[]; origins: string[]; euro: (v: number) => string }): Layout[] {
  const n = cards.length;
  const ax0 = W * 0.05, ax1 = W * 0.95, ay0 = top, ay1 = H - bottom;
  const AW = ax1 - ax0, AH = ay1 - ay0;
  const land = AW > AH * 1.15;
  const idx = cards.map((_, i) => i);
  const blank = (): Layout => ({ x: new Float32Array(n), y: new Float32Array(n), r: new Float32Array(n), labels: [] });

  // le classeur : la grille de départ
  const grid = blank();
  {
    const cols = land ? 22 : 10, rows = Math.ceil(n / cols);
    const s = Math.min(AW / cols, AH / rows);
    const x0 = ax0 + (AW - cols * s) / 2, y0 = ay0 + (AH - rows * s) / 2;
    idx.forEach((i) => { grid.x[i] = x0 + ((i % cols) + 0.5) * s; grid.y[i] = y0 + (Math.floor(i / cols) + 0.5) * s; grid.r[i] = s * 0.14; });
  }

  // des amas en spirale de tournesol, les plus grosses cartes au centre
  const clusters = (key: (c: Card) => number, labelsOf: string[]): Layout => {
    const L = blank();
    const groups = labelsOf.map((_, k) => idx.filter((i) => key(cards[i]) === k).sort((a, b) => cards[b].v - cards[a].v));
    const sq = groups.map((g) => Math.sqrt(Math.max(g.length, 1)));
    const place = (g: number[], cx: number, cy: number, c: number, k: number) => {
      g.forEach((i, j) => {
        const rad = c * Math.sqrt(j + 0.5), a = j * 2.39996323;
        L.x[i] = cx + rad * Math.cos(a); L.y[i] = cy + rad * Math.sin(a); L.r[i] = c * size(cards[i].v);
      });
      L.labels.push({ x: cx, y: cy + c * sq[k] + 24, text: `${labelsOf[k]}, ${g.length}`, align: 'center' });
    };
    if (land) {
      // en ligne, légèrement décalés en hauteur
      const gap = 2.6, K = groups.length;
      const sum = sq.reduce((a, b) => a + b, 0);
      const c = Math.min(AW / (2 * sum + gap * (K - 1)), ((AH - 30) * 0.8) / (2 * Math.max(...sq)));
      let cur = (AW - c * (2 * sum + gap * (K - 1))) / 2;
      const off = [-0.07, 0.07, -0.03];
      groups.forEach((g, k) => {
        cur += c * sq[k];
        place(g, ax0 + cur, ay0 + (AH - 30) / 2 + off[k % 3] * AH, c, k);
        cur += c * sq[k] + c * gap;
      });
    } else {
      // en hauteur : le plus grand amas en haut, les deux autres côte à côte dessous
      const [A, B, C] = groups.map((_, k) => k).sort((p, q) => groups[q].length - groups[p].length);
      const row = 2 * sq[B] + 2 * sq[C] + 2.2;
      const c = Math.min((AW * 0.96) / (2 * sq[A]), (AW * 0.98) / row, (AH - 70) / (2 * sq[A] + 2 * Math.max(sq[B], sq[C]) + 1.2));
      place(groups[A], ax0 + AW * 0.5, ay0 + c * sq[A], c, A);
      const cy = ay0 + 2 * c * sq[A] + 38 + c * 1.2 + c * Math.max(sq[B], sq[C]);
      const x0 = ax0 + (AW - row * c) / 2;
      place(groups[B], x0 + c * sq[B], cy, c, B);
      place(groups[C], x0 + 2 * c * sq[B] + 2.2 * c + c * sq[C], cy, c, C);
    }
    return L;
  };

  // par année : quatre colonnes de points, comme un histogramme
  const years = blank();
  {
    const groups = YEARS.map((_, k) => idx.filter((i) => cards[i].y === k).sort((a, b) => cards[b].v - cards[a].v));
    const cols = land ? 6 : 4, g = 1.8;
    const rows = Math.ceil(Math.max(...groups.map((x) => x.length)) / cols);
    const s = Math.min(AW / (4 * cols + 3 * g), ((AH - 30) * 0.96) / rows);
    const x0 = ax0 + (AW - s * (4 * cols + 3 * g)) / 2, base = ay1 - 30;
    groups.forEach((grp, k) => {
      const bx = x0 + k * s * (cols + g);
      grp.forEach((i, j) => { years.x[i] = bx + ((j % cols) + 0.5) * s; years.y[i] = base - (Math.floor(j / cols) + 0.5) * s; years.r[i] = s * 0.55 * size(cards[i].v); });
      years.labels.push({ x: bx + 2, y: base + 24, text: `${YEARS[k]}, ${grp.length}`, align: 'left' });
    });
  }

  // par valeur : un essaim le long d'un axe logarithmique
  const value = blank();
  {
    const order = [...idx].sort((a, b) => cards[a].v - cards[b].v);
    const lx = (v: number) => ax0 + 10 + ((Math.log(v) - Math.log(VMIN)) / (Math.log(VMAX) - Math.log(VMIN))) * (AW - 20);
    const cy = ay0 + (AH - 34) / 2;
    let u = land ? AH * 0.07 : AW * 0.04;
    for (let pass = 0; pass < 10; pass++) {
      const placed: number[] = [];
      let hmax = 0;
      for (const i of order) {
        const x = lx(cards[i].v), ri = u * size(cards[i].v), step = Math.max(1.5, u * 0.22);
        let y = cy;
        search: for (let k = 0; k < 400; k++) {
          for (const sgn of k === 0 ? [1] : [1, -1]) {
            const yy = cy + sgn * k * step;
            let ok = true;
            for (const j of placed) {
              const dx = value.x[j] - x, lim = ri + value.r[j] + 1.6;
              if (Math.abs(dx) < lim) { const dy = value.y[j] - yy; if (dx * dx + dy * dy < lim * lim) { ok = false; break; } }
            }
            if (ok) { y = yy; break search; }
          }
        }
        value.x[i] = x; value.y[i] = y; value.r[i] = ri; placed.push(i);
        hmax = Math.max(hmax, Math.abs(y - cy) + ri);
      }
      if (hmax <= (AH - 34) / 2) break;
      u *= 0.88;
    }
    for (const v of [5, 50, 500]) value.labels.push({ x: lx(v), y: ay1 - 6, text: names.euro(v), align: 'center' });
  }

  return [grid, clusters((c) => c.g, names.games), clusters((c) => c.o, names.origins), years, value];
}

export default function Constellation() {
  const t = useTT();
  const lang = t('fr', 'en');
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const [angle, setAngle] = useState(0);
  const [tip, setTip] = useState<{ x: number; y: number; i: number } | null>(null);
  const go = useRef<(k: number) => void>(() => {});
  const cards = useMemo(build, []);

  const ANGLES = [t('Jeu', 'Game'), t('Provenance', 'Origin'), t('Année', 'Year'), t('Valeur', 'Value')];
  const NOTES = [
    t('Trois jeux dans une seule collection.', 'Three games in one collection.'),
    t('Là où chaque carte a été achetée.', 'Where each card was bought.'),
    t('Quatre ans de collection, année par année.', 'Four years of collecting, year by year.'),
    t('Dix cartes portent près de la moitié de la valeur.', 'Ten cards hold nearly half of the value.'),
  ];
  const origins = [t('Japon', 'Japan'), t('Chine', 'China'), t('Europe', 'Europe')];
  const games = ['Pokémon', 'One Piece', 'Yu-Gi-Oh!'];

  useEffect(() => {
    const cv = canvas.current!, sec = root.current!;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const n = cards.length;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const font = getComputedStyle(cv).fontFamily;
    const x = new Float32Array(n), y = new Float32Array(n), r = new Float32Array(n);
    const vx = new Float32Array(n), vy = new Float32Array(n), vr = new Float32Array(n);
    const om = new Float32Array(n), t0 = new Float32Array(n);
    const rnd = rng(3);
    for (let i = 0; i < n; i++) om[i] = 4.2 + rnd() * 2.6;
    let L: Layout[] = [], cur = 0, W = 1, H = 1, dpr = 1;
    let raf = 0, last = 0, visible = false, started = false, hover = -1, labelA = 0, labelT0 = 0;

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < n; i++) {
        ctx.beginPath();
        ctx.arc(x[i], y[i], Math.max(0.4, r[i]), 0, Math.PI * 2);
        if (cards[i].hollow) {
          ctx.fillStyle = '#fff'; ctx.fill();
          ctx.lineWidth = Math.max(1.2, r[i] * 0.22); ctx.strokeStyle = '#0a0a0a'; ctx.stroke();
        } else {
          ctx.fillStyle = '#0a0a0a'; ctx.fill();
        }
      }
      if (hover >= 0) {
        ctx.beginPath(); ctx.arc(x[hover], y[hover], r[hover] + 6, 0, Math.PI * 2);
        ctx.lineWidth = 1; ctx.strokeStyle = '#0a0a0a'; ctx.stroke();
      }
      if (L[cur] && labelA > 0.01) {
        ctx.font = `13px ${font}`;
        ctx.fillStyle = `rgba(10,10,10,${0.55 * labelA})`;
        for (const l of L[cur].labels) { ctx.textAlign = l.align; ctx.fillText(l.text, l.x, l.y); }
      }
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      let moving = false;
      const T = L[cur];
      for (let i = 0; i < n; i++) {
        if (now < t0[i]) { moving = true; continue; }
        const w = om[i], w2 = w * w;
        vx[i] += (w2 * (T.x[i] - x[i]) - 2 * w * vx[i]) * dt; x[i] += vx[i] * dt;
        vy[i] += (w2 * (T.y[i] - y[i]) - 2 * w * vy[i]) * dt; y[i] += vy[i] * dt;
        vr[i] += (w2 * (T.r[i] - r[i]) - 2 * w * vr[i]) * dt; r[i] += vr[i] * dt;
        if (Math.abs(T.x[i] - x[i]) > 0.05 || Math.abs(T.y[i] - y[i]) > 0.05 || Math.abs(vx[i]) > 0.6 || Math.abs(vy[i]) > 0.6 || Math.abs(T.r[i] - r[i]) > 0.02) moving = true;
      }
      const target = now > labelT0 ? 1 : 0;
      labelA += (target - labelA) * Math.min(1, dt * 5);
      if (Math.abs(target - labelA) > 0.01) moving = true;
      draw();
      if (moving && visible) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(frame); } };

    const snap = (k: number) => {
      cur = k;
      x.set(L[k].x); y.set(L[k].y); r.set(L[k].r);
      vx.fill(0); vy.fill(0); vr.fill(0); t0.fill(0);
      labelA = 1; labelT0 = 0;
      draw();
    };

    const moveTo = (k: number) => {
      if (reduced) { snap(k); return; }
      const now = performance.now();
      // les points partent en vague, de gauche à droite
      for (let i = 0; i < n; i++) t0[i] = now + (x[i] / W) * 260 + (i % 7) * 12;
      labelA = 0; labelT0 = now + 520;
      cur = k; hover = -1; setTip(null);
      kick();
    };
    go.current = (k: number) => moveTo(k + 1);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const bottom = (controls.current?.offsetHeight ?? 110) + 26;
      L = layouts(cards, W, H, 84, bottom, { games, origins, euro: (v) => t(`${v} €`, `€${v}`) });
      if (started) snap(cur); else { snap(0); labelA = 0; draw(); }
    };
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    resize();

    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible && !started) {
        started = true;
        if (reduced) snap(1);
        else window.setTimeout(() => moveTo(1), 450);
      } else if (visible) kick();
    }, { threshold: 0.35 });
    io.observe(sec);

    const pickAt = (cx: number, cy: number) => {
      const b = cv.getBoundingClientRect();
      const px = cx - b.left, py = cy - b.top;
      let best = -1, bd = 1e9;
      for (let i = 0; i < n; i++) {
        const d = Math.hypot(x[i] - px, y[i] - py) - r[i];
        if (d < bd) { bd = d; best = i; }
      }
      const hit = bd < 12 ? best : -1;
      if (hit !== hover) {
        hover = hit;
        setTip(hit >= 0 ? { x: x[hit], y: y[hit] - r[hit], i: hit } : null);
        if (!raf) draw();
      }
    };
    const onMove = (e: PointerEvent) => { if (e.pointerType === 'mouse') pickAt(e.clientX, e.clientY); };
    const onDown = (e: PointerEvent) => { if (e.pointerType !== 'mouse') pickAt(e.clientX, e.clientY); };
    const onLeave = () => { if (hover >= 0) { hover = -1; setTip(null); if (!raf) draw(); } };
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerdown', onDown);
      cv.removeEventListener('pointerleave', onLeave);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cards, lang]);

  const c = tip ? cards[tip.i] : null;

  return (
    <section ref={root} className="relative h-[88svh] min-h-[540px] w-full select-none overflow-hidden md:h-[86vh]">
      <p className="absolute left-2 top-11 text-[14px] leading-[1.6] text-black/60 md:left-3 md:text-[13px]">{t('148 cartes, un point chacune.', '148 cards, one dot each.')}</p>
      <canvas ref={canvas} className="absolute inset-0 h-full w-full touch-pan-y font-sans" role="img" aria-label={t(`La collection de 148 cartes, un point par carte, rangée par ${ANGLES[angle].toLowerCase()}. ${NOTES[angle]}`, `The collection of 148 cards, one dot per card, arranged by ${ANGLES[angle].toLowerCase()}. ${NOTES[angle]}`)} />
      {tip && c && (
        <div className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap bg-[#0a0a0a] px-3 py-2 text-[12px] leading-[1.4] text-white" style={{ left: `clamp(84px, ${tip.x}px, calc(100% - 84px))`, top: tip.y - 12 }}>
          <span className="block font-medium">{c.name ?? games[c.g]}</span>
          <span className="block text-white/60">{c.name ? `${games[c.g]}, ` : ''}{origins[c.o]}, {YEARS[c.y]}</span>
          {c.range && <span className="block text-white/60">{t(c.range, c.rangeEn ?? c.range)}</span>}
        </div>
      )}
      <div ref={controls} className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-3 px-2 pb-16 md:flex-row md:items-end md:justify-between md:px-3 md:pb-8">
        <div className="pointer-events-auto flex flex-wrap gap-x-4 gap-y-1 text-[24px] font-medium leading-[1.14] tracking-[-0.03em] md:gap-x-7 md:text-[clamp(30px,1.9vw,44px)] md:leading-[1.1]">
          {ANGLES.map((a, i) => (
            <button key={a} type="button" aria-pressed={i === angle} onClick={() => { if (i !== angle) { setAngle(i); go.current(i); } }} className={`transition-colors duration-500 ${i === angle ? 'text-[#0a0a0a]' : 'text-black/25 hover:text-black/60'}`}>
              {a}
            </button>
          ))}
        </div>
        <p className="min-h-[4.4em] max-w-[36ch] text-[14px] leading-[1.45] text-black/60 md:min-h-0 md:text-right md:text-[13px]">
          {NOTES[angle]} <span className="text-black/50">{t('Plus une carte vaut, plus son point est gros.', 'The more a card is worth, the bigger its dot.')}</span>
        </p>
      </div>
    </section>
  );
}
