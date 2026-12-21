'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';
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
export function Moult({ chapters }: { chapters: ReactNode[] }) {
  const t = useT();
  const node = useEngine('mountMoult');
  return (
    <div ref={node} className="mx" data-opening="">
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
              {t('Passez la loupe sur le corps · maintenez le clic pour le tourner · faites défiler pour le voir se défaire', 'Move the lens over the body · hold and drag to turn it · scroll to watch it shed')}
            </p>
          </div>
          <p id="load">{t('Chargement de MUÉ…', 'Loading MUÉ…')}</p>
        </div>
        <div className="chapters">
          {chapters.map((c, i) => (
            <article key={i} className={`ch${i === 0 ? ' open' : ''}`}>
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
      <div className="mt-8 grid grid-cols-1 gap-x-3 gap-y-8 md:mt-10 md:grid-cols-12">
        <div className="md:col-span-5">{aside}</div>
        <div className="md:col-span-4 md:col-start-9">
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
 * The navigable map, in the page. It only takes the wheel and the hand once clicked, so the page keeps scrolling over it;
 * it lets go when the pointer leaves it, or when it leaves the window.
 */
export function MapFrame() {
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        const e = es[0];
        if (e.isIntersecting) setNear(true);
        if (!e.isIntersecting) setOn(false);
      },
      { rootMargin: '60% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={box} onMouseLeave={() => setOn(false)} className="relative aspect-[4/5] w-full overflow-hidden bg-[#eef0f0] sm:aspect-[16/10]">
      {near && <iframe src="/mue/carte/index.html" title={t('Carte 3D navigable du cratère et de la mission', 'Navigable 3D map of the crater and the mission')} className="absolute inset-0 h-full w-full border-0" />}
      {!on && (
        <button type="button" onClick={() => setOn(true)} className="group absolute inset-0 flex cursor-pointer items-center justify-center p-3 text-center" aria-label={t('Activer la carte', 'Activate the map')}>
          <span className="rounded-full bg-white/85 px-4 py-2 text-[13px] text-[#0a0a0a] shadow-[0_0_0_1px_rgba(11,11,12,.06),0_10px_24px_-12px_rgba(11,11,12,.4)] backdrop-blur transition-colors group-hover:bg-white">
            {t('Cliquer pour se déplacer dans la carte', 'Click to move around the map')}
          </span>
        </button>
      )}
    </div>
  );
}

/** The film plays, muted, while it is on screen, unless the visitor asked for less motion. */
export function Film({ label }: { label: string }) {
  const v = useRef<HTMLVideoElement>(null);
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
  }, []);
  return <video ref={v} src="/mue/v/film.mp4" poster="/mue/v/film.jpg" muted playsInline preload="metadata" controls aria-label={label} className="block h-auto w-full bg-black" />;
}
