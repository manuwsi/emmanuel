'use client';

import { CSSProperties, ReactNode, useEffect, useRef, useState } from 'react';
import { useLang, useT } from '@/components/i18n';
import { labels } from './labels';
import './mue.css';

type Mounted = { setLang(next: ReturnType<typeof labels>): void; destroy(): void };
type Kind = 'mountMoult' | 'mountHood' | 'mountCrater';

/**
 * The 3D parts of the case run on the launch site's own engine, a plain module served beside its data in /mue/.
 * It is loaded by the browser once, mounted on a node, and stopped when the node leaves the page.
 */
const ENGINE = '/mue/engine.js';

function useEngine(kind: Kind) {
  const node = useRef<HTMLDivElement>(null);
  const live = useRef<Mounted | null>(null);
  const { lang } = useLang();
  const current = useRef(lang);
  current.current = lang;
  useEffect(() => {
    let gone = false;
    import(/* webpackIgnore: true */ /* turbopackIgnore: true */ ENGINE)
      .then((m) => {
        if (gone || !node.current) return;
        live.current = m[kind](node.current, labels(current.current));
      })
      .catch((e) => console.error(e));
    return () => {
      gone = true;
      live.current?.destroy();
      live.current = null;
    };
  }, [kind]);
  useEffect(() => {
    live.current?.setLang(labels(lang));
  }, [lang]);
  return node;
}

/**
 * The body, whole, then shedding its four pieces as the page goes down. The stage stays in the window; the chapters pass over it.
 * The engine writes in the parts left empty here (the lens, the pill, the card), in the page's language.
 */
export function Moult({ chapters, pace }: { chapters: ReactNode[]; pace?: number }) {
  const t = useT();
  const node = useEngine('mountMoult');
  return (
    <div ref={node} className="mx" data-opening="" data-pace={pace} style={pace ? ({ '--pace': pace } as CSSProperties) : undefined}>
      <section className="shed" id="shed" aria-label={t('MUÉ laisse ses quatre pièces', 'MUÉ sheds its four pieces')}>
        <div className="stage" id="stage">
          <div className="lensbg" id="lensbg" />
          <canvas
            id="gl"
            aria-label={t(
              'MUÉ en 3D. Maintenez le clic pour le tourner, passez la loupe dessus, faites défiler la page pour voir chaque pièce quitter le corps.',
              'MUÉ in 3D. Hold and drag to turn it, move the lens over it, scroll the page to see each piece leave the body.'
            )}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img id="plate" alt="" aria-hidden hidden />
          <div className="hud">
            <svg id="stems" aria-hidden />
            <div className="lens" id="lens">
              <i />
              <p className="span" id="span" />
              <p className="read glass" id="read" aria-live="off" />
            </div>
            <div className="dock glass" id="dock" aria-label={t('Le corps et ses quatre pièces', 'The body and its four pieces')}>
              <b className="knob" id="count" />
              <span>{t('sur le corps', 'on the body')}</span>
              <div className="slots" id="slots" />
            </div>
            <div id="cells" />
            <div id="tags" aria-hidden />
            <aside className="card" id="card" aria-label={t('Trois hauteurs du corps, lues sur le modèle', 'Three heights of the body, read on the model')}>
              <div>
                <p className="card-t">
                  {t('Le corps', 'The body')}
                  <span id="worn" />
                </p>
                <dl className="levels" id="levels" />
              </div>
              <canvas id="side" aria-hidden />
            </aside>
            <p className="hint" id="hint">
              {t('Survolez le robot avec la loupe, cliquez-glissez pour le tourner, faites défiler pour le voir déposer ses pièces.', 'Move the lens over the robot, click and drag to turn it, scroll to watch it set its pieces down.')}
            </p>
          </div>
          <p id="load">{t('Chargement de MUÉ…', 'Loading MUÉ…')}</p>
        </div>
        <div className="chapters">
          {chapters.map((c, i) => (
            <article key={i} className={`ch${i === 0 ? ' open' : ''}`} style={{ '--i': i } as CSSProperties}>
              <div>{c}</div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

/** The porthole: what the hood would face from each of its two spots, computed from the 1980 survey. */
export function Porthole({ aside }: { aside: ReactNode }) {
  const t = useT();
  const node = useEngine('mountHood');
  return (
    <div ref={node} className="mx">
      <div className="port" id="port">
        <canvas id="hood" aria-label={t('Le cratère vu depuis l’emplacement de la caméra, dessiné en points d’après le relevé. Glissez pour regarder autour.', 'The crater seen from the camera spot, drawn in dots from the survey. Drag to look around.')} />
        <div className="haze" />
        <canvas id="tape" aria-hidden />
        <div id="marks" />
        <p className="aim glass" id="aim" />
      </div>
      {/* under the view, on the axis of the page: what it is on the seventh column, the two spots and what each one sees on the tenth */}
      <div className="mt-8 grid grid-cols-1 gap-x-3 gap-y-8 lg:mt-[5svh] lg:grid-cols-12">
        <div className="lg:col-span-3 lg:col-start-7 lg:pr-6">{aside}</div>
        <div className="lg:col-span-3 lg:col-start-10">
          <div className="seg" id="spots" role="radiogroup" aria-label={t('Où se tient la capuche', 'Where the hood stands')}>
            <i className="thumb" />
          </div>
          <ul className="sight" id="sight" aria-live="polite" />
        </div>
      </div>
    </div>
  );
}

/** The crater glass: the whole site in dots, the four stations and the way in. Turned by hand. */
export function Crater() {
  const t = useT();
  const node = useEngine('mountCrater');
  return (
    <div ref={node} className="mx">
      <div className="crater" id="glass">
        <div className="disc" id="disc">
          <canvas id="crater" aria-label={t('Le cratère du mont St. Helens en points, avec les quatre stations et l’entrée. Glissez pour le tourner.', 'The crater of Mount St. Helens in dots, with the four stations and the way in. Drag to turn it.')} />
          <div id="pins" />
        </div>
        <span className="north" id="north" aria-hidden>
          N
        </span>
      </div>
    </div>
  );
}

/**
 * The navigable map, in the page. On a computer the wheel keeps scrolling the page over it: the map zooms with ⌘ or Ctrl held,
 * with a pinch, or with its own buttons, and moves by holding the click. It is never taller than the window. On a touch screen
 * a finger cannot share one gesture between the page and the map, so the map opens over the whole screen instead.
 */
export function MapFrame() {
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [near, setNear] = useState(false);
  const [touch, setTouch] = useState(false);
  const [mac, setMac] = useState(true);
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);
  useEffect(() => {
    setTouch(matchMedia('(hover: none), (pointer: coarse)').matches);
    setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => es[0].isIntersecting && setNear(true), { rootMargin: '60% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // the wheel over the map goes to the page, unless ⌘ or Ctrl is held (a trackpad pinch counts as Ctrl): the map is on the same site, so it can be listened to
  useEffect(() => {
    const f = frame.current;
    if (!f || open) return;
    let win: Window | null = null;
    let timer = 0;
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
      window.dispatchEvent(new WheelEvent('wheel', { deltaX: e.deltaX * k, deltaY: e.deltaY * k, deltaMode: 0, bubbles: true, cancelable: true }));
      if (!(window as unknown as { __lenis?: unknown }).__lenis) window.scrollBy(0, e.deltaY * k);
      setHint(true);
      clearTimeout(timer);
      timer = window.setTimeout(() => setHint(false), 1600);
    };
    const attach = () => {
      try {
        win?.removeEventListener('wheel', wheel, true);
        win = f.contentWindow;
        win?.addEventListener('wheel', wheel, { capture: true, passive: false });
      } catch {
        /* another origin: the map keeps its own wheel */
      }
    };
    f.addEventListener('load', attach);
    attach();
    return () => {
      f.removeEventListener('load', attach);
      try {
        win?.removeEventListener('wheel', wheel, true);
      } catch {}
      clearTimeout(timer);
    };
  }, [near, open]);
  // full screen: the page holds still underneath, Escape closes
  useEffect(() => {
    if (!open) return;
    const l = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    const root = document.documentElement;
    const was = root.style.overflow;
    root.style.overflow = 'hidden';
    l?.stop();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', key);
    return () => {
      root.style.overflow = was;
      l?.start();
      window.removeEventListener('keydown', key);
    };
  }, [open]);
  const pill = 'rounded-full bg-white/90 px-4 py-2 text-[13px] text-[#0a0a0a] shadow-[0_0_0_1px_rgba(11,11,12,.06),0_10px_24px_-12px_rgba(11,11,12,.4)] backdrop-blur';
  return (
    <div className="relative h-[64svh] w-full md:h-[min(56.25vw,80svh)]">
      <div ref={box} className={open ? 'fixed inset-0 z-[70] bg-white' : 'absolute inset-0 overflow-hidden bg-[#eef0f0]'}>
        {open && (
          <div className="absolute inset-x-0 top-0 flex h-12 items-center justify-between px-3 text-[13px]">
            <span>MUÉ · {t('la carte', 'the map')}</span>
            <button type="button" onClick={() => setOpen(false)} className={pill}>
              {t('Fermer', 'Close')}
            </button>
          </div>
        )}
        {near && (
          <iframe
            ref={frame}
            src="/mue/carte/index.html"
            title={t('Carte 3D navigable du cratère et de la mission', 'Navigable 3D map of the crater and the mission')}
            className={`absolute inset-x-0 bottom-0 w-full border-0 ${open ? 'top-12 h-[calc(100%-3rem)]' : 'top-0 h-full'}`}
            style={{ pointerEvents: touch && !open ? 'none' : 'auto' }}
          />
        )}
        {touch && !open && (
          <button type="button" onClick={() => setOpen(true)} className="absolute inset-0 flex items-center justify-center" aria-label={t('Ouvrir la carte en plein écran', 'Open the map full screen')}>
            <span className={pill}>{t('Ouvrir la carte', 'Open the map')}</span>
          </button>
        )}
        <span aria-hidden className={`pointer-events-none absolute bottom-20 left-1/2 -translate-x-1/2 whitespace-nowrap transition-opacity duration-300 ${pill} ${hint ? 'opacity-100' : 'opacity-0'}`}>
          {mac ? t('⌘ + molette pour zoomer, cliquer-glisser pour se déplacer', '⌘ + scroll to zoom, click and drag to move') : t('Ctrl + molette pour zoomer, cliquer-glisser pour se déplacer', 'Ctrl + scroll to zoom, click and drag to move')}
        </span>
      </div>
    </div>
  );
}

/** The film plays, muted, while it is on screen, unless the visitor asked for less motion. */
export function Film({ label }: { label: string }) {
  const v = useRef<HTMLVideoElement>(null);
  // 1080p where it is seen large, 720p on a phone
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => setSrc(matchMedia('(max-width: 820px)').matches ? '/mue/v/film-720.mp4' : '/mue/v/film-1080.mp4'), []);
  useEffect(() => {
    const el = v.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es[0].intersectionRatio > 0.45) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: [0, 0.45, 1] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [src]);
  return <video ref={v} src={src ?? undefined} poster="/mue/v/film.jpg" muted playsInline preload="metadata" controls aria-label={label} className="block aspect-video h-auto w-full bg-black" />;
}
