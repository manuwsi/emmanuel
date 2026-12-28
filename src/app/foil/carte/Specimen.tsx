'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';
import { useT } from '@/components/i18n';
import { FRAG, VERT } from './shader';

type Mode = 'pointer' | 'ask' | 'tilt' | 'drag' | 'still';

export const CARDS = [
  { id: 'zekrom', name: 'Zekrom ex', ref: '172/086, Black White Rare, Black Bolt (EN)', illus: 'takuyoa' },
  { id: 'reshiram', name: 'Reshiram ex', ref: '174/086, Black White Rare, White Flare (JP)', illus: '5ban Graphics' },
];

/** Ressort amorti critique : arrive sans rebond, à la vitesse choisie. */
class Spring {
  x: number; v = 0; to: number;
  constructor(x: number, public w: number) { this.x = x; this.to = x; }
  step(dt: number) {
    const a = this.w * this.w * (this.to - this.x) - 2 * this.w * this.v;
    this.v += a * dt;
    this.x += this.v * dt;
  }
  get idle() { return Math.abs(this.to - this.x) < 1e-4 && Math.abs(this.v) < 1e-4; }
}

const DEG = Math.PI / 180;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function rotate(v: [number, number, number], ax: number, ay: number): [number, number, number] {
  // tourne la lampe autour de la carte (inverse de l'inclinaison du téléphone)
  const [x, y, z] = v;
  const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
  const x1 = cy * x + sy * z, z1 = -sy * x + cy * z;
  const y2 = cx * y - sx * z1, z2 = sx * y + cx * z1;
  return [x1, y2, z2];
}

export default function Specimen({ title, fade }: { title?: ReactNode; fade?: string }) {
  const titled = !!title;
  const [card, setCard] = useState(0);
  const cardRef = useRef(0);
  const switchTo = useRef<(i: number) => void>(() => {});
  const t = useT();
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<Mode>('pointer');
  const [fallback, setFallback] = useState(false);
  const [still, setStill] = useState(0.35);
  const modeRef = useRef<Mode>('pointer');
  const stillRef = useRef(0.35);
  const askTilt = useRef<() => void>(() => {});

  useEffect(() => { modeRef.current = mode; }, [mode]);
  useEffect(() => { stillRef.current = still; }, [still]);

  useEffect(() => {
    const cv = canvas.current!, sec = root.current!;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const gl2 = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }) as WebGL2RenderingContext | null;
    const gl = (gl2 || cv.getContext('webgl', { antialias: false, alpha: false })) as WebGLRenderingContext | null;
    if (!gl) { setFallback(true); return; }

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
      return s;
    };
    let program: WebGLProgram;
    try {
      program = gl.createProgram()!;
      gl.attachShader(program, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(program, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('link');
    } catch (e) {
      console.warn(e); setFallback(true); return;
    }
    gl.useProgram(program);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(program, n);
    const u = { shift: U('uShift'), res: U('uRes'), texel: U('uTexel'), asp: U('uAspect'), cz: U('uCamZ'), tilt: U('uTilt'), light: U('uLight'), sigma: U('uSigma'), time: U('uTime') };
    const uA = U('uA'), uB = U('uB');
    gl.uniform1i(uA, 0);
    gl.uniform1i(uB, 1);
    gl.uniform1f(u.sigma, 0.32);

    // ---- état : la lampe et l'inclinaison, chacune sur un ressort
    const L0: [number, number, number] = [-0.95, 0.85, 0.95];
    const lx = new Spring(-2.2, 3.2), ly = new Spring(0.7, 3.2);
    const ax = new Spring(0, 7), ay = new Spring(0, 7);        // inclinaison de la carte (téléphone, glissé)
    const tx = new Spring(0, 5), ty = new Spring(0, 5);        // léger mouvement de la carte (souris)
    const springs = [lx, ly, ax, ay, tx, ty];
    let hovering = false, dragging = false, prog = 0.5;
    let dirty = true, visible = false, raf = 0, last = 0;
    const t0 = performance.now();

    let ready = 0;
    const load = (src: string, unit: number, nearest: boolean) => {
      const img = new Image();
      img.onload = () => {
        const tex = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const mip = !nearest && !!gl2;
        if (mip) gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, nearest ? gl.NEAREST : mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, nearest ? gl.NEAREST : gl.LINEAR);
        if (unit === 0) { gl.uniform2f(u.texel, 1 / img.width, 1 / img.height); natH = img.height; resize(); }
        ready++;
        dirty = true;
      };
      img.onerror = () => setFallback(true);
      img.src = src;
    };
    let natH = 900;
    CARDS.forEach((c, i) => {
      load(`/foil/cards/${c.id}.webp`, i * 2, false);
      load(`/foil/carte/${c.id}-b.png`, i * 2 + 1, false);
    });

    const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.75 : 2);
    let W = 1, H = 1;
    const resize = () => {
      W = Math.max(1, Math.round(cv.clientWidth * dpr));
      H = Math.max(1, Math.round(cv.clientHeight * dpr));
      cv.width = W; cv.height = H;
      gl.viewport(0, 0, W, H);
      const asp = W / H;
      const TAN = 0.2679;
      // la carte n'est jamais affichée au-delà de la résolution du scan
      const cssH = H / dpr;
      const frac = Math.min(coarse ? (titled ? 0.5 : 0.62) : 0.68, natH / dpr / cssH);
      gl.uniform1f(u.shift, coarse && titled ? 0.2 : 0);
      const cz = Math.max(0.5 / (TAN * frac), 0.358 / (TAN * asp * (coarse ? 0.8 : 0.86)));
      gl.uniform2f(u.res, W, H);
      gl.uniform1f(u.asp, asp);
      gl.uniform1f(u.cz, cz);
      dirty = true;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    resize();

    // ---- défilement : la lumière balaie la carte quand on ne la touche pas
    const onScroll = () => {
      const r = sec.getBoundingClientRect();
      prog = clamp((window.innerHeight - r.top) / (window.innerHeight + r.height), 0, 1);
      dirty = true;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // ---- souris : la lampe suit le pointeur
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = sec.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * 2 - 1, py = ((e.clientY - r.top) / r.height) * 2 - 1;
      hovering = true;
      lx.to = px * 1.35; ly.to = -py * 1.1 + 0.1;
      ty.to = px * 5 * DEG; tx.to = -py * 3.5 * DEG;
      dirty = true;
    };
    const onLeave = () => { hovering = false; tx.to = 0; ty.to = 0; dirty = true; };

    // ---- toucher : glisser horizontalement incline la carte (le défilement vertical reste libre)
    let sx = 0, sy = 0, bx = 0, by = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || modeRef.current === 'tilt') return;
      dragging = true; sx = e.clientX; sy = e.clientY; bx = ax.x; by = ay.x;
      ax.w = ay.w = 9;
    };
    const onDrag = (e: PointerEvent) => {
      if (!dragging) return;
      ay.to = clamp(by + (e.clientX - sx) * 0.16 * DEG, -26 * DEG, 26 * DEG);
      ax.to = clamp(bx + (e.clientY - sy) * 0.05 * DEG, -10 * DEG, 10 * DEG);
      if (modeRef.current !== 'drag') setMode('drag');
      dirty = true;
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false; ax.w = ay.w = 2.6; ax.to = 0; ay.to = 0; dirty = true;
    };
    sec.addEventListener('pointermove', onMove);
    sec.addEventListener('pointerleave', onLeave);
    cv.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onDrag);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    // ---- inclinaison du téléphone
    let base: [number, number] | null = null;
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return;
      if (!base) base = [e.beta, e.gamma];
      // la référence suit lentement la tenue du téléphone
      base[0] += (e.beta - base[0]) * 0.004;
      base[1] += (e.gamma - base[1]) * 0.004;
      ax.to = clamp(e.beta - base[0], -24, 24) * DEG;
      ay.to = clamp(e.gamma - base[1], -24, 24) * DEG;
      if (modeRef.current !== 'tilt') setMode('tilt');
      dirty = true;
    };
    const startTilt = () => {
      ax.w = ay.w = 7;
      window.addEventListener('deviceorientation', onOrient);
    };
    type Req = { requestPermission?: () => Promise<'granted' | 'denied'> };
    const DOE = (typeof DeviceOrientationEvent !== 'undefined' ? DeviceOrientationEvent : null) as unknown as Req | null;
    if (reduced) setMode('still');
    else if (coarse) {
      // une première passe de lumière à l'arrivée, sans rien toucher
      ay.x = -22 * DEG; ay.w = 2.2;
      if (DOE && typeof DOE.requestPermission === 'function') {
        setMode('ask');
        askTilt.current = () => {
          DOE.requestPermission!().then((r) => { if (r === 'granted') startTilt(); else setMode('drag'); }).catch(() => setMode('drag'));
        };
      } else if (DOE) {
        setMode('drag');
        startTilt();
      } else setMode('drag');
    }

    // ---- changer de carte : la lumière repasse
    switchTo.current = (i: number) => {
      cardRef.current = i;
      gl.uniform1i(uA, i * 2);
      gl.uniform1i(uB, i * 2 + 1);
      if (modeRef.current === 'pointer' || modeRef.current === 'still') { lx.x = hovering ? lx.x - 1.6 : -2.2; }
      else { ay.x = -22 * DEG; ay.w = 2.2; }
      dirty = true;
    };

    // ---- boucle : ne dessine que si la scène est visible et que quelque chose bouge
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }, { threshold: 0 });
    io.observe(sec);

    function frame(now: number) {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const m = modeRef.current;
      if (m === 'still') {
        lx.x = lx.to = -1.3 + stillRef.current * 2.6; ly.x = ly.to = 0.6;
        dirty = true;
      } else if (m === 'pointer' && !hovering) {
        lx.to = -1.35 + prog * 2.7; ly.to = 0.62;
      } else if ((m === 'drag' || m === 'ask') && !dragging) {
        ay.to = (prog - 0.5) * 34 * DEG;
      }
      let moving = false;
      for (const s of springs) { if (!s.idle) { s.step(dt); moving = true; } }
      if (ready === CARDS.length * 2 && (moving || dirty)) {
        let L: [number, number, number];
        let tilt: [number, number];
        if (m === 'pointer' || m === 'still') {
          L = [lx.x, ly.x, 0.92];
          tilt = [tx.x, ty.x];
        } else {
          // la carte est le téléphone : la lampe tourne à l'inverse, la carte ne bouge qu'un peu
          L = rotate(L0, -ax.x, -ay.x);
          tilt = [ax.x * 0.22, ay.x * 0.22];
        }
        gl!.uniform3f(u.light, L[0], L[1], L[2]);
        gl!.uniform2f(u.tilt, tilt[0], tilt[1]);
        gl!.uniform1f(u.time, (now - t0) / 1000);
        gl!.drawArrays(gl!.TRIANGLES, 0, 3);
        dirty = false;
      }
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onDrag);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('deviceorientation', onOrient);
      sec.removeEventListener('pointermove', onMove);
      sec.removeEventListener('pointerleave', onLeave);
      cv.removeEventListener('pointerdown', onDown);
    };
  }, []);

  const hint: Record<Mode, string> = {
    pointer: t('Déplace la lumière', 'Move the light'),
    ask: '',
    tilt: t('Incline ton téléphone', 'Tilt your phone'),
    drag: t('Glisse sur la carte', 'Slide across the card'),
    still: '',
  };

  const c = CARDS[card];
  const pick = (i: number) => { if (i === cardRef.current) return; setCard(i); switchTo.current(i); };

  return (
    <section ref={root} data-top-dark className="relative h-[100svh] min-h-[560px] select-none overflow-hidden bg-[#09090a] text-white" aria-label={t(`${c.name} sous une seule lampe : la lumière révèle le foil`, `${c.name} under a single lamp: the light reveals the foil`)}>
      {fallback ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/foil/cards/${c.id}.webp`} alt="" className="absolute left-1/2 top-1/2 h-[min(62%,450px)] -translate-x-1/2 -translate-y-1/2 rounded-[3.4%]" />
      ) : (
        <canvas ref={canvas} className="absolute inset-0 h-full w-full touch-pan-y" />
      )}
      {/* when the page goes on in black, the table dissolves into it */}
      {fade && <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[24%]" style={{ background: `linear-gradient(to bottom, transparent, ${fade})` }} />}
      {title && <div className="pointer-events-none absolute inset-x-0 top-0 px-2 pt-16 md:px-3 md:pt-24">{title}</div>}
      <div className="pointer-events-none absolute inset-x-0 bottom-14 flex items-end justify-between gap-6 px-2 text-[13px] md:bottom-16 md:px-3">
        <p className={`leading-[1.45] ${titled ? 'max-md:hidden' : ''}`}>
          <span className="block">{c.name} <span className="hidden text-white/[0.45] md:inline">{c.ref}</span></span>
          {!titled && <span className="block text-white/[0.45]">{t('La valeur est une question d’angle.', 'Value is a matter of angle.')}</span>}
        </p>
        <div className="flex items-center gap-5">
          <div className="pointer-events-auto flex gap-3">
            {CARDS.map((k, i) => (
              <button key={k.id} onClick={() => pick(i)} aria-pressed={i === card} className={`transition-colors ${i === card ? 'text-white' : 'text-white/40 hover:text-white/70'}`}>
                {k.name.replace(' ex', '')}
              </button>
            ))}
          </div>
          {mode === 'ask' ? (
            <button onClick={() => askTilt.current()} className="pointer-events-auto shrink-0 whitespace-nowrap rounded-full border border-white/25 px-4 py-2 text-[13px] text-white/[0.85] transition-colors active:bg-white/10">
              {t('Incliner pour éclairer', 'Tilt to light it')}
            </button>
          ) : mode === 'still' ? (
            <label className="pointer-events-auto flex items-center gap-3 text-white/60">
              {t('Lumière', 'Light')}
              <input type="range" min={0} max={1} step={0.001} value={still} onChange={(e) => setStill(+e.target.value)} className="w-28 accent-white" />
            </label>
          ) : (
            <span className="hidden text-white/[0.45] md:inline">{hint[mode]}</span>
          )}
        </div>
      </div>
    </section>
  );
}
