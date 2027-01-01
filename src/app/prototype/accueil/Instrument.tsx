'use client';

import Image from 'next/image';
import { CSSProperties, useEffect, useRef, useState } from 'react';
import Header from '@/components/Header';
import { useT } from '@/components/i18n';
import { projects } from '@/components/projects';
import './accueil.css';

/**
 * « La règle » — prototype d'accueil, hors production.
 *
 * Un cadre fixe (les quatre coins, les mots à gauche, une règle en bas) et une seule création à la fois sur la scène.
 * Chaque projet n'existe qu'une fois : une planche, qui est à la fois sa case sur la règle et son image sur la scène.
 * Tout l'écran est fonction d'une seule valeur, p (la position sur la règle, de 0 à 12) : la planche qui monte,
 * celle qui redescend, le titre qui tourne, le compteur, le curseur. Rien n'est animé « à côté ».
 */

type Item = { link: string; src: string; w: number; h: number; at: [string, string]; title: { fr: string; en: string }; sub: { fr: string; en: string }; group: 0 | 1 | 2 };

// Une création dominante par projet, prise dans ce qui existe déjà (aucun nouveau visuel).
// Toutes sont montrées dans le même cadre : large au bureau, carré au téléphone. L'image le remplit ; les deux dernières
// valeurs disent autour de quel point elle est recadrée (object-position), au bureau puis au téléphone.
const FRAME_DESK = 16 / 9;
const FRAME_PHONE = 1;
const VISUALS: [string, string, number, number, string, string][] = [
  ['/proxy', '/proxy/photo-laptop-v4.jpg', 2560, 1920, '50% 100%', '50% 50%'],
  ['/mue', '/mue/cover-v3.jpg', 2400, 1600, '50% 45%', '100% 50%'],
  ['/erg', '/elan/b/portrait.jpg', 2820, 1586, '50% 50%', '38% 50%'],
  ['/foil', '/foil/v3/inspection.jpg', 1920, 2400, '50% 22%', '50% 25%'],
  ['/colosse', '/colosse/cover-v3.jpg', 2400, 1800, '50% 50%', '46% 50%'],
  ['/shu-uemura', '/shu-cover-v7.jpg', 2400, 1800, '50% 100%', '50% 50%'],
  ['/hennessy', '/hennessy.webp', 3000, 1688, '50% 50%', '42% 50%'],
  ['/dailies', '/dailies/cover-v2.jpg', 1920, 1080, '50% 50%', '50% 50%'],
  ['/pause', '/pause/opening-poster.jpg', 2560, 1440, '50% 50%', '0% 50%'],
  ['/higan', '/higan/silhouette.jpg', 1797, 2248, '50% 33%', '50% 45%'],
];
// la règle se lit en trois groupes : 5 études, 4 autres projets, 1 exploration
const GROUP_START = [0, 5, 9];
// Au bureau, une image sur fond uni peut être montrée entière dans le cadre plutôt que recadrée : le cadre prend la couleur
// de son fond, et le sujet n'est pas coupé. Première valeur : son agrandissement par rapport à « entière », ancré sur le point
// de recadrage (ici le bas : les bras sortent du cadre comme ils sortent de la photo). Seconde : la couleur de son fond.
// Colosse n'y est pas : ses bras sortent de la photo par le côté droit, son bord se verrait au milieu du cadre.
const WHOLE: Record<string, [number, string]> = { '/proxy': [1.06, '#fff'], '/shu-uemura': [1.05, '#fefcff'] };
const whole = (it: Item, mobile: boolean) => (!mobile && WHOLE[it.link]?.[0]) || 0;
const ground = (it: Item, mobile: boolean) => (!mobile && WHOLE[it.link]?.[1]) || undefined;
const fit = (it: Item, mobile: boolean): CSSProperties => {
  const z = whole(it, mobile);
  return z ? { objectFit: 'contain', objectPosition: it.at[0], transform: `scale(${z})`, transformOrigin: it.at[0] } : { objectPosition: it.at[mobile ? 1 : 0] };
};
const ITEMS: Item[] = VISUALS.map(([link, src, w, h, desk, phone], i) => {
  const p = projects.find((x) => x.link === link)!;
  return { link, src, w, h, at: [desk, phone], title: p.title, sub: p.subtitle, group: (i >= GROUP_START[2] ? 2 : i >= GROUP_START[1] ? 1 : 0) as 0 | 1 | 2 };
});
const N = ITEMS.length;

/* ── la grammaire du mouvement ─────────────────────────────────────────────── */
const OMEGA = 7; // ressort amorti critique du déplacement (rad/s) : un glissement d'environ 1,1 s, sans rebond
const WHEEL_PX = 420; // course de molette pour passer d'un projet au suivant
const DEAL_AT = 450; // la pile attend, puis se déploie
const DEAL = 1300; // durée du trajet d'une vignette
const DEAL_GAP = 30; // décalage entre deux vignettes
const RULE_END = 2300; // la règle et ses cases sont en place (ms)
const LIFT_AT = 1500; // la première sélection part ici, si son image est prête
const LIFT_END = 2000; // durée de la première sélection (ms)
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const quartIO = (t: number) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);
const cubicIn = (t: number) => t * t * t;
const expoOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

/* ── la géométrie : tout est calculé une fois par taille d'écran, rien pendant le mouvement ── */
type Rect = { x: number; y: number; w: number; h: number };
type Geo = {
  W: number;
  H: number;
  mobile: boolean;
  m: number;
  stage: Rect;
  ruleX: number;
  ruleW: number;
  ruleY: number;
  slotH: number;
  slots: Rect[];
  poses: Rect[];
  s0: number[];
  text: { x: number; w: number; top: number | null; bottom: number | null };
  fs: number;
  LH: number;
  drag: number;
};

function compute(W: number, H: number, dpr: number): Geo {
  const mobile = W < 768;
  const m = mobile ? 8 : 12;
  const gut = 12;
  const colW = (W - 2 * m - 11 * gut) / 12;
  const FRAME = mobile ? FRAME_PHONE : FRAME_DESK;
  const sumAR = N * FRAME;
  const gapN = mobile ? 4 : 8;
  const gapG = mobile ? 11 : 28;
  const gaps = (N - 1 - (GROUP_START.length - 1)) * gapN + (GROUP_START.length - 1) * gapG;

  let ruleX: number, ruleW: number, ruleY: number, slotH: number, stage: Rect, text: Geo['text'], fs: number;
  if (!mobile) {
    ruleX = Math.round(m + 3 * (colW + gut));
    ruleW = W - m - ruleX;
    ruleY = H - 86;
    slotH = Math.min(30, Math.floor((ruleW - gaps) / sumAR));
    stage = { x: ruleX, y: 56, w: ruleW, h: Math.max(160, ruleY - slotH - 44 - 56) };
    const tw = 3 * colW + 2 * gut;
    text = { x: m, w: tw, top: null, bottom: H - (ruleY + 23) };
    fs = Math.round(clamp(tw / 13.2, 17, 26));
  } else {
    ruleX = m;
    ruleW = W - 2 * m;
    ruleY = H - 68;
    slotH = Math.min(22, Math.floor((ruleW - gaps) / sumAR));
    const top = ruleY - slotH - 20 - 104;
    stage = { x: m, y: 92, w: ruleW, h: Math.max(140, top - 22 - 92) };
    text = { x: m, w: ruleW, top, bottom: null };
    fs = 22;
  }
  // un seul cadre pour toutes les créations, aussi grand que la scène le permet. Seule limite : la plus petite image n'y est
  // pas agrandie de plus de moitié au-delà de ses pixels, à la densité réelle de l'écran
  const cap = Math.max(1, dpr);
  const room = (Math.min(...ITEMS.map((it) => Math.min(it.w, it.h * FRAME))) / cap) * 1.5;
  const fw = Math.round(Math.min(stage.w, stage.h * FRAME, room));
  const fh = Math.round(fw / FRAME);
  const poses: Rect[] = [];
  const s0: number[] = [];
  ITEMS.forEach(() => {
    const w = fw;
    const h = fh;
    // au bureau l'image pend de la ligne haute, alignée sur le titre de la page ; au téléphone elle se pose juste au-dessus de son nom
    // l'image sélectionnée occupe le centre de la scène, avec de l'air autour
    poses.push({ x: Math.round(stage.x + (stage.w - w) / 2), y: mobile ? stage.y + stage.h - h : Math.round(stage.y + (stage.h - h) / 2), w, h });
    s0.push(slotH / h);
  });
  const slots: Rect[] = [];
  let x = ruleX;
  ITEMS.forEach((_, k) => {
    const w = poses[k].w * s0[k];
    slots.push({ x, y: ruleY - slotH, w, h: slotH });
    x += w + (GROUP_START.includes(k + 1) ? gapG : gapN);
  });
  return { W, H, mobile, m, stage, ruleX, ruleW, ruleY, slotH, slots, poses, s0, text, fs, LH: Math.round(fs * 1.24), drag: stage.w + 48 };
}

type Ptr = { id: number; zone: 'rule' | 'stage'; x0: number; y0: number; p0: number; on: boolean; moved: boolean; lt: number; sel0: number };

export default function Instrument() {
  const t = useT();
  const root = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);
  const geoRef = useRef<Geo | null>(null);
  const [sel, setSel] = useState(0);
  const [near, setNear] = useState<number[]>([]);
  const [hover, setHover] = useState(-1);
  // les vignettes s'impriment une fois, à l'ouverture (0 : pas encore, 1 : en cours, 2 : posées)
  const [printed, setPrinted] = useState(0);
  const printOnce = useRef(false);

  const plates = useRef<(HTMLDivElement | null)[]>([]);
  const thumbs = useRef<(HTMLDivElement | null)[]>([]);
  const inners = useRef<(HTMLDivElement | null)[]>([]);
  const nums = useRef<(HTMLSpanElement | null)[]>([]);
  const subs = useRef<(HTMLDivElement | null)[]>([]);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const line = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const drum = useRef<HTMLDivElement>(null);
  const odo = useRef<HTMLDivElement>(null);
  const odoBox = useRef<HTMLSpanElement>(null);
  const drumWin = useRef<HTMLDivElement>(null);
  const cta = useRef<HTMLAnchorElement>(null);
  const goA = useRef<HTMLAnchorElement>(null);
  const stageEl = useRef<HTMLDivElement>(null);
  const seats = useRef<HTMLDivElement>(null);

  // l'état du mouvement vit hors de React : une valeur, p, et ce qui la pousse
  const S = useRef({
    p: 0, v: 0, T: 0, Ts: 0, G: 1, rest: 0, raw: 0, sel: 0, k0: 0,
    o: 0, ol: 0, speed: 1, ready: false, wait: 0,
    leave: -1, leaveK: 0, fired: false,
    wheel: false, wheelAt: 0, scrub: false, direct: false,
    ptr: null as Ptr | null, dragged: 0,
    hover: -1, hs: 0, hsT: 0, dots: false, jump: null as [number, number] | null,
    nod: new Array(N).fill(0) as number[],
    z: new Array(N).fill(0) as number[],
    cp: new Array(N).fill('?') as string[],
    so: new Array(N).fill(1) as number[],
    raf: 0, last: 0,
  });
  const noop = () => {};
  const api = useRef<{ kick: () => void; render: () => void; select: (k: number) => void; open: (k: number) => void }>({ kick: noop, render: noop, select: noop, open: noop });

  useEffect(() => {
    const el = root.current!;
    const st = S.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    st.dots = new URLSearchParams(window.location.search).get('t') === 'trame';
    // l'ancien lancement de l'accueil n'existe plus ici : on lève son drapeau pour que le reste du site n'attende pas
    if (document.documentElement.dataset.homeIntro === '1') {
      delete document.documentElement.dataset.homeIntro;
      window.dispatchEvent(new Event('dot:launched'));
    }

    // on revient d'une étude : même projet sélectionné, ouverture écourtée
    let seen = false;
    try {
      const k = Number(sessionStorage.getItem('acc:k'));
      seen = sessionStorage.getItem('acc:seen') === '1';
      if (seen && Number.isInteger(k) && k >= 0 && k < N) {
        st.p = st.T = st.Ts = st.rest = st.sel = st.k0 = k;
        setSel(k);
      }
      sessionStorage.setItem('acc:seen', '1');
    } catch {
      /* stockage indisponible : on ouvre sur le premier projet */
    }
    st.o = reduced || seen ? RULE_END : 0;
    if (seen) {
      st.speed = 1.5;
      el.setAttribute('data-seen', '');
    }
    st.ol = reduced || seen ? LIFT_END : 0;

    const measure = () => {
      const g = compute(el.clientWidth, el.clientHeight, window.devicePixelRatio || 1);
      geoRef.current = g;
      setGeo(g);
    };
    measure();

    const commit = (k: number) => {
      if (k === st.sel) return;
      st.sel = k;
      setSel(k);
      try {
        sessionStorage.setItem('acc:k', String(k));
      } catch {
        /* ignore */
      }
    };
    const live = () => commit(clamp(Math.round(st.T), 0, N - 1));
    const opening = () => st.o < RULE_END || st.ol < LIFT_END;
    const hurry = () => {
      if (opening()) st.speed = 3.4;
    };

    const render = () => {
      const g = geoRef.current;
      if (!g) return;
      const { o, ol, p } = st;
      const lv = st.leave;
      const out = lv < 0 ? 0 : cubicIn(clamp(lv / 300));
      // l'ouverture : la règle se trace, les cases se lèvent sur son passage, puis le système fait lui-même sa première sélection
      const lineE = quartIO(clamp((o - DEAL_AT - 250) / 1300));
      const liftE = quartIO(clamp(ol / 1900));
      const cursorE = quartIO(clamp((o - LIFT_AT + 60) / 420));
      const ctaE = clamp((ol - 1400) / 420);
      // le bloc du titre entre et sort par son propre masque ; entre deux projets, c'est le tambour qui tourne
      const away = 1.08 * (1 - expoOut(clamp((ol - 700) / 1100))) + out * 1.08;
      const here = clamp(1 - away * 1.6);

      // la scène est une piste : les images y glissent d'un seul tenant, et la première arrive de la droite à l'ouverture
      const pitch = g.stage.w + 48;
      const enter = (1 - liftE) * 1.02;

      for (let k = 0; k < N; k++) {
        const pl = plates.current[k];
        if (!pl) continue;
        const sl = g.slots[k];
        const d = Math.abs(p - k);
        const th = thumbs.current[k];
        if (th) {
          // sur la règle, les vignettes ne bougent pas : seule leur présence change
          const back = lv < 0 ? 0 : cubicIn(clamp((lv - Math.abs(k - st.leaveK) * 14) / 260));
          const act = clamp(1 - d);
          // l'ouverture prend son temps : une seule pile au centre, qui se déploie le long de la règle d'une même courbe
          const deal = quartIO(clamp((o - DEAL_AT - k * DEAL_GAP) / DEAL));
          const pileX = g.stage.x + g.stage.w / 2 - sl.w / 2;
          const pileY = g.stage.y + g.stage.h / 2 - sl.h / 2;
          th.style.transform = `translate3d(${(pileX + (sl.x - pileX) * deal).toFixed(2)}px,${(pileY + (sl.y - pileY) * deal - st.nod[k] * 4).toFixed(2)}px,0) scale(${(1 + 2.4 * (1 - deal)).toFixed(4)})`;
          th.style.opacity = (0.38 + 0.62 * clamp(Math.max(act * act, st.nod[k], 1 - deal))).toFixed(3);
          const cpT = back > 0 ? `inset(${(back * 100).toFixed(1)}% 0 0 0)` : '';
          if (st.cp[k] !== cpT) {
            th.style.clipPath = cpT;
            st.cp[k] = cpT;
          }
        }
        const po = g.poses[k];
        const off = k - p + enter;
        const on = Math.abs(off) < 1.15;
        if (st.z[k] !== (on ? 1 : 0)) {
          pl.style.visibility = on ? 'visible' : 'hidden';
          pl.style.willChange = on ? 'transform' : '';
          st.z[k] = on ? 1 : 0;
        }
        if (on) {
          const x = po.x + off * pitch;
          pl.style.transform = `translate3d(${x.toFixed(2)}px,${po.y}px,0)`;
          // l'image ne sort jamais de la scène : elle disparaît à ses bords
          const cl = Math.max(0, g.stage.x - x);
          const cr = Math.max(0, x + po.w - (g.stage.x + g.stage.w));
          pl.style.clipPath = cl > 0 || cr > 0 ? `inset(0 ${cr.toFixed(1)}px 0 ${cl.toFixed(1)}px)` : '';
          const inn = inners.current[k];
          if (inn) {
            // à l'intérieur, l'image va moins vite que son cadre et se détend en arrivant
            const fl = clamp(Math.abs(off));
            const far = fl * fl * (3 - 2 * fl);
            inn.style.transform = `translate3d(${(-Math.sign(off) * far * po.w * 0.04).toFixed(2)}px,0,0) scale(${(1 + far * 0.085 + (k === st.sel ? st.hs * 0.012 : 0)).toFixed(4)})`;
          }
        }

        const nu = nums.current[k];
        if (nu) {
          const numE = clamp((o - (DEAL_AT + k * DEAL_GAP + DEAL - 150)) / 400);
          nu.style.opacity = (numE * (0.36 + 0.64 * clamp(1 - d)) * (1 - out)).toFixed(3);
          nu.style.transform = `translate3d(0,${((1 - numE) * 4).toFixed(1)}px,0)`;
        }
        const su = subs.current[k];
        if (su) {
          const op = clamp(1 - Math.abs(p - k) * 2.3) * here;
          if (op > 0 || st.so[k] > 0) {
            su.style.opacity = op.toFixed(3);
            su.style.transform = `translate3d(0,${(clamp(k - p, -1, 1) * 9 + away * 6).toFixed(2)}px,0)`;
            st.so[k] = op;
          }
        }
      }
      for (let gI = 0; gI < 3; gI++) {
        const la = labels.current[gI];
        if (!la) continue;
        let op = 0;
        for (let k = 0; k < N; k++) if (ITEMS[k].group === gI) op += clamp(1 - Math.abs(p - k) * 2.3);
        la.style.opacity = (clamp(op) * here).toFixed(3);
      }
      if (seats.current) seats.current.style.opacity = (clamp((o - RULE_END + 250) / 250) * (lv < 0 ? 1 : 1 - clamp(lv / 90))).toFixed(3);
      if (line.current) {
        line.current.style.transformOrigin = lv < 0 ? '0 0' : '100% 0';
        line.current.style.transform = `scaleX(${(lineE * (1 - (lv < 0 ? 0 : quartIO(clamp(lv / 380))))).toFixed(4)})`;
      }
      if (cursor.current) {
        const pc = clamp(p, 0, N - 1);
        const i0 = Math.min(N - 2, Math.floor(pc));
        const fr = pc - i0;
        const a0 = g.slots[i0];
        const a1 = g.slots[i0 + 1];
        const cx = a0.x + (a1.x - a0.x) * fr;
        const cw = (a0.w + (a1.w - a0.w) * fr) * cursorE;
        cursor.current.style.transform = `translate3d(${cx.toFixed(2)}px,0,0) scaleX(${cw.toFixed(2)})`;
        cursor.current.style.opacity = (1 - out).toFixed(3);
      }
      if (drum.current) drum.current.style.transform = `translate3d(0,${(-p * g.LH).toFixed(2)}px,0)`;
      if (drumWin.current) drumWin.current.style.transform = `translate3d(0,${(away * g.LH).toFixed(2)}px,0)`;
      if (odo.current) odo.current.style.transform = `translate3d(0,${(-p * 18).toFixed(2)}px,0)`;
      if (odoBox.current) odoBox.current.style.opacity = here.toFixed(3);
      if (cta.current) {
        const settle = 1 - clamp(Math.abs(p - Math.round(p)) * 5);
        cta.current.style.opacity = (ctaE * (0.3 + 0.7 * settle) * (1 - out)).toFixed(3);
      }
    };

    const fire = () => {
      const g = geoRef.current;
      const a = goA.current;
      if (!g || !a) return;
      const po = g.poses[st.leaveK];
      const r = el.getBoundingClientRect();
      a.setAttribute('href', ITEMS[st.leaveK].link);
      // le clic part du centre de l'image : la trame de points du site prend le relais depuis là
      a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, view: window, clientX: r.left + po.x + po.w / 2, clientY: r.top + po.y + po.h / 2 }));
    };

    // la molette a des crans : une petite poussée suffit pour passer au projet suivant, une longue en traverse plusieurs
    const notch = () => {
      const d = st.raw - st.rest;
      if (Math.abs(d) < 0.12) return st.raw; // en dessous du cran, la règle penche seulement
      const k = Math.abs(d) < 1 ? st.rest + Math.sign(d) : Math.round(st.raw);
      return k < 0 || k > N - 1 ? clamp(k, 0, N - 1) + Math.sign(d) * Math.min(0.16, Math.abs(d) * 0.5) : k; // au bout, elle résiste
    };
    const settleWheel = () => {
      const dW = st.T - st.rest;
      const T = clamp(Math.abs(dW) > 0.12 && Math.abs(dW) < 0.5 ? st.rest + Math.sign(dW) : Math.round(st.T), 0, N - 1);
      st.T = st.rest = st.raw = T;
      st.wheel = false;
      commit(T);
    };

    const frame = (now: number) => {
      st.raf = 0;
      const dt = Math.min(50, Math.max(1, now - st.last));
      st.last = now;
      if (st.o < RULE_END) st.o = Math.min(RULE_END, st.o + dt * st.speed);
      // la première image part quand elle est prête (au plus tard 0,9 s après son heure)
      if (st.ol < LIFT_END && st.o >= LIFT_AT && (st.ready || st.speed > 1 || (st.wait += dt) > 900)) st.ol = Math.min(LIFT_END, st.ol + dt * st.speed);
      if (st.leave >= 0) {
        st.leave += dt;
        if (!st.fired && st.leave >= 140) {
          st.fired = true;
          fire();
        }
        if (st.leave > 4000) st.leave = -1; // la page n'est pas partie : le cadre revient
      }
      if (st.wheel && now - st.wheelAt > 130) settleWheel();
      if (!st.ptr?.on) {
        if (reduced) {
          st.p = st.Ts = st.T;
          st.v = 0;
        } else {
          // la cible est adoucie (départ sans à-coup), puis suivie par un ressort amorti critique, résolu exactement
          st.Ts += (st.T - st.Ts) * (1 - Math.exp(-dt / (st.direct ? 1 : 95)));
          const om = st.scrub ? 22 : OMEGA;
          const h = dt / 1000;
          const de = st.p - st.Ts;
          const e = Math.exp(-om * h);
          const c = st.v + om * de;
          st.p = st.Ts + (de + c * h) * e;
          st.v = (st.v - om * c * h) * e;
        }
      }
      // à grande vitesse, les planches traversées ne font que se soulever ; celle où l'on s'arrête s'ouvre en entier
      const gT = reduced ? 1 : 1 - 0.6 * smooth(3.4, 8.5, Math.abs(st.v));
      st.G += (gT - st.G) * (1 - Math.exp(-dt / 75));
      let busy = false;
      const ease = 1 - Math.exp(-dt / 70);
      for (let k = 0; k < N; k++) {
        const tg = st.hover === k && Math.round(st.T) !== k ? 1 : 0;
        if (Math.abs(tg - st.nod[k]) > 0.004) {
          st.nod[k] += (tg - st.nod[k]) * ease;
          busy = true;
        } else st.nod[k] = tg;
      }
      if (Math.abs(st.hsT - st.hs) > 0.004) {
        st.hs += (st.hsT - st.hs) * (1 - Math.exp(-dt / 140));
        busy = true;
      } else st.hs = st.hsT;
      render();
      const moving =
        opening() || st.leave >= 0 || !!st.ptr?.on || st.wheel || st.scrub || busy ||
        Math.abs(st.T - st.p) > 0.0004 || Math.abs(st.v) > 0.002 || Math.abs(gT - st.G) > 0.003;
      if (moving) st.raf = requestAnimationFrame(frame);
      else {
        st.p = st.Ts = st.T;
        st.v = 0;
        st.G = 1;
        st.jump = null;
        render();
      }
    };
    const kick = () => {
      if (st.raf) return;
      st.last = performance.now();
      st.raf = requestAnimationFrame(frame);
    };

    const select = (k: number) => {
      if (st.leave >= 0) return;
      hurry();
      st.T = clamp(k, 0, N - 1);
      // un saut de plusieurs cases se fait en un seul passage, sans montrer les projets intermédiaires
      const from = Math.round(st.p);
      st.jump = Math.abs(st.p - from) < 0.02 && Math.abs(st.T - from) > 1 ? [from, st.T] : null;
      st.rest = st.T;
      st.direct = false;
      st.wheel = false;
      commit(st.T);
      kick();
    };
    const open = (k: number) => {
      if (st.leave >= 0) return;
      if (reduced) {
        window.location.assign(ITEMS[k].link);
        return;
      }
      // le cadre se défait dans l'ordre inverse de l'ouverture, l'image reste, puis la page part de son centre
      st.T = st.rest = k;
      st.leave = 0;
      st.leaveK = k;
      st.fired = false;
      kick();
    };
    api.current = { kick, render, select, open };

    /* la molette et le pavé tactile : la même course, quel que soit l'axe */
    const onWheel = (e: WheelEvent) => {
      const g = geoRef.current;
      if (!g || g.mobile || e.ctrlKey) return;
      e.preventDefault();
      if (st.leave >= 0) return;
      let dy = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (e.deltaMode === 1) dy *= 32;
      else if (e.deltaMode === 2) dy *= g.H;
      hurry();
      st.jump = null;
      if (!st.wheel) st.raw = st.rest = clamp(Math.round(st.T), 0, N - 1);
      st.raw = clamp(st.raw + dy / WHEEL_PX, -0.4, N - 1 + 0.4);
      st.T = st.raw;
      void notch;
      st.direct = true;
      st.wheel = true;
      st.wheelAt = performance.now();
      live();
      kick();
    };

    /* le doigt et la souris : glisser la scène (1:1), ou parcourir la règle comme un curseur */
    const pos = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const zone = (x: number, y: number): Ptr['zone'] | null => {
      const g = geoRef.current!;
      if (y >= g.ruleY - g.slotH - (g.mobile ? 30 : 18) && y <= g.ruleY + (g.mobile ? 40 : 30) && x >= g.ruleX - 8 && x <= g.ruleX + g.ruleW + 8) return 'rule';
      if (y >= g.stage.y - 8 && y <= g.stage.y + g.stage.h + 8 && x >= g.stage.x - 8 && x <= g.stage.x + g.stage.w + 8) return 'stage';
      return null;
    };
    const pFromX = (x: number) => {
      const g = geoRef.current!;
      const c = (k: number) => g.slots[k].x + g.slots[k].w / 2;
      if (x <= c(0)) return 0;
      for (let k = 0; k < N - 1; k++) if (x < c(k + 1)) return k + (x - c(k)) / (c(k + 1) - c(k));
      return N - 1;
    };
    const band = (raw: number) => (raw < 0 ? raw * 0.3 : raw > N - 1 ? N - 1 + (raw - (N - 1)) * 0.3 : raw);

    const onDown = (e: PointerEvent) => {
      if ((e.pointerType === 'mouse' && e.button !== 0) || st.leave >= 0 || !geoRef.current || st.ptr) return;
      const { x, y } = pos(e);
      const z = zone(x, y);
      if (!z) return;
      hurry();
      st.jump = null;
      st.ptr = { id: e.pointerId, zone: z, x0: x, y0: y, p0: st.p, on: false, moved: false, lt: performance.now(), sel0: Math.abs(st.p - st.sel) < 0.05 ? st.sel : -1 };
      if (z === 'rule') {
        st.wheel = false;
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          /* ignore */
        }
        kick();
      }
    };
    const onMove = (e: PointerEvent) => {
      const pt = st.ptr;
      const g = geoRef.current;
      if (!pt || !g || e.pointerId !== pt.id) return;
      const { x, y } = pos(e);
      if (pt.zone === 'rule') {
        if (!pt.moved && Math.abs(x - pt.x0) <= 4) return;
        // on ne parcourt la règle qu'une fois le doigt en mouvement ; un simple toucher est un saut direct
        pt.moved = true;
        st.scrub = true;
        st.direct = true;
        st.jump = null;
        st.T = pFromX(x);
        live();
        kick();
        return;
      }
      if (!pt.on) {
        const dx = x - pt.x0;
        const dy = y - pt.y0;
        if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(dy) * 1.15) return;
        pt.on = true;
        pt.x0 = x;
        pt.p0 = st.p;
        pt.lt = performance.now();
        st.wheel = false;
        stageEl.current?.setAttribute('data-drag', '');
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          /* ignore */
        }
      }
      const now = performance.now();
      const np = band(pt.p0 - (x - pt.x0) / g.drag);
      const h = (now - pt.lt) / 1000;
      if (h > 0.001) st.v = st.v * 0.55 + ((np - st.p) / h) * 0.45;
      st.p = st.T = st.Ts = np;
      pt.lt = now;
      pt.moved = true;
      live();
      kick();
    };
    const onUp = (e: PointerEvent) => {
      const pt = st.ptr;
      if (!pt || e.pointerId !== pt.id) return;
      st.ptr = null;
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      if (pt.zone === 'rule') {
        st.scrub = false;
        const r0 = el.getBoundingClientRect();
        const k = clamp(Math.round(pt.moved ? st.T : pFromX(e.clientX - r0.left)), 0, N - 1);
        if (pt.moved || e.type !== 'pointerup') {
          st.T = st.rest = clamp(Math.round(st.T), 0, N - 1);
          commit(st.T);
        } else if (k !== pt.sel0) {
          st.ptr = null;
          select(k);
        }
        // toucher la case déjà sélectionnée ouvre le projet
        if (!pt.moved && e.type === 'pointerup' && k === pt.sel0) open(k);
      } else if (pt.on) {
        stageEl.current?.removeAttribute('data-drag');
        st.dragged = performance.now();
        if (performance.now() - pt.lt > 90) st.v = 0;
        const base = Math.round(pt.p0);
        let k = Math.round(st.p + (e.type === 'pointerup' ? st.v * 0.2 : 0));
        k = clamp(k, base - 3, base + 3);
        if (k === base && Math.abs(st.p - base) > 0.18) k = base + Math.sign(st.p - base);
        k = clamp(k, 0, N - 1);
        st.T = st.Ts = st.rest = k;
        st.direct = true;
        commit(k);
      }
      kick();
    };

    const onKey = (e: KeyboardEvent) => {
      const g = geoRef.current;
      if (!g || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      const vertical = !g.mobile;
      const base = Math.round(st.T);
      if (e.key === 'ArrowRight' || (vertical && e.key === 'ArrowDown')) {
        e.preventDefault();
        select(base + 1);
      } else if (e.key === 'ArrowLeft' || (vertical && e.key === 'ArrowUp')) {
        e.preventDefault();
        select(base - 1);
      } else if (vertical && e.key === 'Home') {
        e.preventDefault();
        select(0);
      } else if (vertical && e.key === 'End') {
        e.preventDefault();
        select(N - 1);
      } else if (e.key === 'Enter' && tag !== 'A' && tag !== 'BUTTON') open(st.sel);
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(st.raf);
      st.raf = 0;
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', measure);
    };
  }, []);

  // la géométrie change (premier calcul, redimensionnement) : on repose tout, et l'ouverture démarre
  useEffect(() => {
    if (!geo) return;
    if (!printOnce.current) {
      printOnce.current = true;
      const quick = window.matchMedia('(prefers-reduced-motion: reduce)').matches || S.current.o > 0;
      void quick;
      setPrinted(2);
    }
    api.current.render();
    api.current.kick();
  }, [geo]);

  // les grandes images ne sont montées que près de la sélection, puis gardées
  useEffect(() => {
    setNear((prev) => {
      const add = [sel - 1, sel, sel + 1].filter((k) => k >= 0 && k < N && !prev.includes(k));
      return add.length ? [...prev, ...add] : prev;
    });
  }, [sel]);

  const g = geo;
  const st = S.current;
  const groupName = [t('Sélection', 'Selected work'), t('Autres projets', 'Other projects'), 'Explorations'];
  const h1 = t(['Product Designer', 'à Paris.'], ['Product Designer', 'in Paris.']);
  const prev = t('Précédemment chez OKCC, studio créatif, pour ', 'Previously at OKCC, a creative studio, for ');
  const avail = t('Disponible en CDI, à Paris ou en remote', 'Available for a full-time role, in Paris or remote');
  const cur = ITEMS[sel];
  const curTitle = t(cur.title.fr, cur.title.en);

  return (
    <main className="!block w-full !overflow-visible bg-white text-[#0a0a0a] [scroll-snap-type:none]">
      <Header active="work" />
      <div ref={root} className="acc" data-lenis-prevent>
        {/* le cadre : qui, quoi, disponible */}
        <div className="absolute left-2 top-[38px] w-[calc(100vw-16px)] md:left-3 md:top-[56px] md:w-[calc((100vw-156px)/4+24px)]">
          <h1 className="text-[22px] font-medium leading-[1.08] tracking-[-0.035em] md:text-[clamp(28px,2.85vw,42px)] md:leading-[0.96] md:tracking-[-0.045em]">
            <span className="acc-mask" style={{ ['--i' as string]: 0 }}>
              <span>{h1[0]}</span>
            </span>{' '}
            <span className="acc-mask" style={{ ['--i' as string]: 1 }}>
              <span>{h1[1]}</span>
            </span>
          </h1>
          <div className="mt-1 text-[13px] leading-[1.38] md:mt-5">
            <p className="acc-fade hidden text-black/[0.55] md:block" style={{ ['--i' as string]: 3 }}>
              {prev}Hennessy, Shu Uemura, Louis Vuitton, L&apos;Oréal, YSL Beauty, HOKA.
            </p>
            <p className="acc-fade text-black/[0.55] md:mt-4" style={{ ['--i' as string]: 4 }}>{avail}</p>
          </div>
        </div>

        {/* avant que la règle soit posée, les liens existent déjà dans la page (moteurs de recherche, lecteurs d'écran) */}
        {!g && (
          <nav aria-label={t('Projets', 'Projects')} className="sr-only">
            <ul>
              {ITEMS.map((it) => (
                <li key={it.link}>
                  <a href={it.link}>{t(it.title.fr, it.title.en)}, {t(it.sub.fr, it.sub.en)}</a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {g && (
          <>
            {/* la scène : on la fait glisser, ou on touche l'image pour ouvrir */}
            <div ref={stageEl} className="acc-stage" style={{ left: g.stage.x, top: g.stage.y, width: g.stage.w, height: g.stage.h, zIndex: 1 }} />

            {/* les cases : on ne les voit que vides, quand leur planche est sur la scène */}
            <div ref={seats} aria-hidden style={{ opacity: 0 }}>
              {g.slots.map((sl, k) => (
                <div key={k} className="absolute border border-black/[0.14]" style={{ left: sl.x + 1, top: sl.y + 1, width: sl.w - 2, height: sl.h - 1, zIndex: 1 }} />
              ))}
            </div>

            {/* les planches : chaque projet une seule fois, à la fois case et image */}
            {ITEMS.map((it, k) => (
              <div key={it.link} ref={(n) => { plates.current[k] = n; }} className="acc-plate" style={{ width: g.poses[k].w, height: g.poses[k].h, zIndex: 20, visibility: 'hidden', background: ground(it, g.mobile) }} aria-hidden>
                <div ref={(n) => { inners.current[k] = n; }}>
                  <Image src={it.src} alt="" width={it.w} height={it.h} sizes="96px" quality={75} draggable={false} style={fit(it, g.mobile)} />
                  {near.includes(k) && (
                    <Image
                      src={it.src}
                      alt=""
                      width={it.w}
                      height={it.h}
                      sizes={`${Math.round(Math.max(g.poses[k].w, (g.poses[k].h * it.w) / it.h))}px`}
                      quality={90}
                      priority={k === st.k0}
                      draggable={false}
                      style={fit(it, g.mobile)}
                      data-full=""
                      onLoad={(e) => {
                        e.currentTarget.setAttribute('data-ok', '');
                        if (k === st.k0) st.ready = true;
                      }}
                    />
                  )}
                </div>
              </div>
            ))}

            {ITEMS.map((it, k) => (
              <div key={it.link} ref={(n) => { thumbs.current[k] = n; }} className="acc-thumb" data-in={printed ? '' : undefined} data-done={printed === 2 ? '' : undefined} style={{ width: g.slots[k].w, height: g.slots[k].h, zIndex: 3, opacity: 0, background: ground(it, g.mobile) }} aria-hidden>
                <Image src={it.src} alt="" width={it.w} height={it.h} sizes="96px" quality={75} priority={k < 6} draggable={false} style={fit(it, g.mobile)} />
              </div>
            ))}

            <a
              href={cur.link}
              data-no-transition=""
              className="acc-open"
              aria-label={t(`Voir le projet ${curTitle}`, `View project ${curTitle}`)}
              style={{ left: g.poses[sel].x, top: g.poses[sel].y, width: g.poses[sel].w, height: g.poses[sel].h, zIndex: 40 }}
              draggable={false}
              onPointerEnter={(e) => {
                if (e.pointerType !== 'mouse') return;
                st.hsT = 1;
                root.current?.setAttribute('data-stagehover', '');
                api.current.kick();
              }}
              onPointerLeave={() => {
                st.hsT = 0;
                root.current?.removeAttribute('data-stagehover');
                api.current.kick();
              }}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                if (performance.now() - st.dragged < 350) return;
                api.current.open(sel);
              }}
            />

            {/* la règle */}
            <div ref={line} className="absolute h-px bg-black/[0.16]" style={{ left: g.ruleX, top: g.ruleY, width: g.ruleW, transform: 'scaleX(0)', transformOrigin: '0 0' }} aria-hidden />
            <div ref={cursor} className="absolute left-0 h-[2px] w-px bg-[#0a0a0a]" style={{ top: g.ruleY - 0.5, transformOrigin: '0 0', transform: 'scaleX(0)' }} aria-hidden />
            <div className="acc-rulehit" style={{ left: g.ruleX - 8, top: g.ruleY - g.slotH - 18, width: g.ruleW + 16, height: g.slotH + 48, zIndex: 41 }} aria-hidden />

            <nav aria-label={t('Projets', 'Projects')}>
              {ITEMS.map((it, k) => {
                const sl = g.slots[k];
                const title = t(it.title.fr, it.title.en);
                return (
                  <a
                    key={it.link}
                    href={it.link}
                    data-no-transition=""
                    className="acc-slot"
                    aria-current={k === sel ? 'true' : undefined}
                    aria-label={`${title}, ${t(it.sub.fr, it.sub.en)}`}
                    draggable={false}
                    style={{ left: sl.x - 2, top: sl.y - 6, width: sl.w + 4, height: sl.h + 30, zIndex: 42, touchAction: 'none' }}
                    onFocus={(e) => {
                      if (e.currentTarget.matches(':focus-visible')) api.current.select(k);
                    }}
                    onPointerEnter={(e) => {
                      if (e.pointerType !== 'mouse') return;
                      st.hover = k;
                      setHover(k);
                      api.current.kick();
                    }}
                    onPointerLeave={() => {
                      st.hover = -1;
                      setHover(-1);
                      api.current.kick();
                    }}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                      e.preventDefault();
                      // au clavier : la case est déjà sélectionnée par le focus, Entrée ouvre. Au doigt et à la souris, c'est la règle qui décide.
                      if (e.detail === 0) api.current.open(k);
                    }}
                  >
                    <span
                      ref={(n) => { nums.current[k] = n; }}
                      className="absolute left-0 w-full text-center text-[9px] leading-[14px] tabular-nums md:text-[11px]"
                      style={{ top: sl.h + 6 + (g.mobile ? 6 : 8), opacity: 0 }}
                    >
                      {String(k + 1).padStart(2, '0')}
                    </span>
                  </a>
                );
              })}
            </nav>
            {!g.mobile && (
              <div className="acc-tip" data-on={hover >= 0 && hover !== sel ? '' : undefined} style={hover >= 0 ? { left: g.slots[hover].x, top: g.slots[hover].y - 26, zIndex: 43 } : { left: -999, top: 0 }} aria-hidden>
                <span>{hover >= 0 ? t(ITEMS[hover].title.fr, ITEMS[hover].title.en) : ''}</span>
              </div>
            )}

            {/* le projet sélectionné : groupe et compteur, titre, une ligne, le lien */}
            <div className="absolute text-[13px] leading-[18px]" style={{ left: g.text.x, width: g.text.w, top: g.text.top ?? undefined, bottom: g.text.bottom ?? undefined, zIndex: 44 }}>
              <div className="pointer-events-none flex items-start justify-between text-black/[0.55]">
                <span className="relative block h-[18px] flex-1">
                  {groupName.map((n, i) => (
                    <span key={n} ref={(el2) => { labels.current[i] = el2; }} className="absolute left-0 top-0 whitespace-nowrap" style={{ opacity: 0 }}>
                      {n}
                    </span>
                  ))}
                </span>
                <span ref={odoBox} className="flex h-[18px] tabular-nums" style={{ opacity: 0 }} aria-hidden>
                  <span className="block h-[18px] overflow-hidden text-[#0a0a0a]">
                    <span ref={odo} className="block will-change-transform">
                      {ITEMS.map((_, k) => (
                        <span key={k} className="block h-[18px]">
                          {String(k + 1).padStart(2, '0')}
                        </span>
                      ))}
                    </span>
                  </span>
                  <span className="ml-0.5">/ {N}</span>
                </span>
              </div>
              <div className="mt-1 overflow-hidden" style={{ height: g.LH }}>
                <div ref={drumWin} className="overflow-hidden will-change-transform" style={{ height: g.LH }}>
                <div ref={drum} className="will-change-transform" aria-live="polite">
                  {ITEMS.map((it, k) => (
                    <div key={it.link} className="whitespace-nowrap font-medium tracking-[-0.03em]" style={{ height: g.LH, lineHeight: `${g.LH}px`, fontSize: g.fs }} aria-hidden={k !== sel}>
                      {t(it.title.fr, it.title.en)}
                    </div>
                  ))}
                </div>
                </div>
              </div>
              <div className="pointer-events-none relative mt-0.5 h-[18px] text-black/[0.55]">
                {ITEMS.map((it, k) => (
                  <div key={it.link} ref={(n) => { subs.current[k] = n; }} className="absolute left-0 top-0 whitespace-nowrap" style={{ opacity: 0 }} aria-hidden={k !== sel}>
                    {t(it.sub.fr, it.sub.en)}
                  </div>
                ))}
              </div>
              <a
                ref={cta}
                href={cur.link}
                data-no-transition=""
                className="acc-cta mt-3 inline-block underline-offset-2 hover:underline"
                style={{ opacity: 0 }}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  api.current.open(sel);
                }}
              >
                {t('Voir le projet', 'View project')}
              </a>
            </div>
          </>
        )}
        {/* le passage vers l'étude emprunte la transition du site, depuis le centre de l'image */}
        <a ref={goA} href={cur.link} tabIndex={-1} aria-hidden className="pointer-events-none absolute left-0 top-0 h-px w-px opacity-0" />
      </div>

      {/* téléphone : la page continue sous l'instrument, rien n'est coupé */}
      <section className="px-2 pb-24 pt-10 text-[14px] leading-[1.5] md:hidden">
        <p className="text-black/[0.55]">{prev}Hennessy, Shu Uemura, Louis Vuitton, L&apos;Oréal, YSL Beauty, HOKA.</p>
        <p className="mt-6">
          <a href="mailto:emmanuelijjou@gmail.com" className="underline underline-offset-2">
            emmanuelijjou@gmail.com
          </a>
        </p>
      </section>
    </main>
  );
}
