'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { useTT } from '@/app/foil/typo';

type Live = Window & { setP?: (p: number) => void; play?: () => void };

/**
 * The living screen. On the ground it draws, the Driving screen stays in place while the page goes on, and the page's
 * own scroll runs it: the machine digs, the rings are laid, the clock and the counters run; at 02:09 the probe answers
 * with a void under the school, red appears for the first time, and the screen becomes the Anomaly screen with its three
 * options. It follows the reader's pace, forwards and back; nothing is played for them. The screen is live markup, sharp
 * at any size. Three sentences on the left say where one is; the one that is true now is lit.
 * With reduced motion, nothing is held: the screen is shown at the decision, the three sentences all lit.
 */
export default function Advance({ src = '/colosse/live/avance.html', light = false, short = false }: { src?: string; light?: boolean; /** the same three steps on a shorter stretch of scroll */ short?: boolean }) {
  const t = useTT();
  const root = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const still = useReducedMotion();
  const [k, setK] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const pan = useRef(0);
  const thin = useRef(false);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: root, offset: ['start start', 'end end'] });

  const live = () => frame.current?.contentWindow as Live | null;
  // on a phone the screen is framed on its drawing, then the frame slides to the decision panel as it appears
  const place = (v: number) => {
    const f = frame.current;
    if (!f || !box.current) return;
    const s = box.current.clientWidth / (thin.current ? 1000 : 1440);
    const u = thin.current ? Math.min(1, Math.max(0, (v - 0.6) / 0.16)) : 0;
    const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    pan.current = e * 440;
    f.style.transform = `translate(${(-pan.current * s).toFixed(2)}px, 0) scale(${s})`;
  };
  const drive = (v: number) => {
    const w = live();
    w?.setP?.(still ? 1 : v);
    place(still ? 1 : v);
    setStep(still ? 3 : v < 0.48 ? 0 : v < 0.68 ? 1 : 2);
  };
  useMotionValueEvent(scrollYProgress, 'change', drive);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const mq = window.matchMedia('(max-width: 767px)');
    const fit = () => {
      thin.current = mq.matches;
      setNarrow(mq.matches);
      setK(el.clientWidth / (mq.matches ? 1000 : 1440));
    };
    fit();
    mq.addEventListener('change', fit);
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => {
      ro.disconnect();
      mq.removeEventListener('change', fit);
    };
  }, []);

  useEffect(() => {
    place(still ? 1 : scrollYProgress.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k, narrow]);

  useEffect(() => {
    const f = frame.current;
    const el = box.current;
    if (!f || !el) return;
    let seen = false;
    let ready = false;
    const go = () => {
      if (!ready) return;
      drive(scrollYProgress.get());
      if (seen) live()?.play?.();
    };
    const onLoad = () => {
      ready = true;
      go();
    };
    f.addEventListener('load', onLoad);
    if (f.contentDocument?.readyState === 'complete') onLoad();
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          seen = true;
          go();
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      f.removeEventListener('load', onLoad);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still]);

  const lines = [
    t('Le pilote creuse : les anneaux se posent, les compteurs tournent.', 'The driver digs: the rings are laid, the counters run.'),
    t('La sonde répond comme un vide, 31 m devant la roue, sous une école.', 'The probe reads like a void, 31 m ahead of the wheel, under a school.'),
    t('Trois options apparaissent, avec leur effet sous l’école. Quelqu’un signe.', 'Three options appear, with their effect under the school. Someone signs.'),
  ];

  return (
    <section ref={root} {...(light ? {} : { 'data-top-dark': '' })} className={`relative ${light ? 'bg-white text-[#0a0a0a]' : '-mx-2 bg-[#141414] text-white md:-mx-3'} ${still ? '' : short ? 'h-[220vh] md:h-[230vh]' : 'h-[300vh] md:h-[320vh]'}`} aria-label={t('L’écran Pilotage, puis Anomalie', 'The Driving screen, then Anomaly')}>
      <div className={`${still ? 'relative' : 'sticky top-0 h-[100svh]'} overflow-hidden`}>
        {!light && <Image src="/colosse/v2/sol.jpg" alt="" aria-hidden fill sizes="100vw" quality={85} className="object-cover" />}
        {!light && <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/20 to-black/5" />}
        <div className="relative grid h-full grid-cols-1 content-center gap-x-3 gap-y-6 px-2 py-16 md:grid-cols-12 md:items-center md:px-3 md:py-0">
          <ol className="space-y-5 md:col-span-3 lg:col-span-4">
            {lines.map((l, i) => (
              <li key={i} className="max-w-[24ch] text-[19px] font-medium leading-[1.3] tracking-[-0.02em] transition-opacity duration-500 md:text-[clamp(19px,1.5vw,26px)]" style={{ opacity: step === 3 || step === i ? 1 : 0.28 }}>
                {l}
              </li>
            ))}
          </ol>
          <div className="md:col-span-9 md:col-start-4 lg:col-span-7 lg:col-start-6">
            <div className={light ? 'bg-[#f1f1ef] p-[4%] md:p-[4.5%]' : ''}>
            <div ref={box} role="img" aria-label={t('Écran Pilotage de Colosse, de jour : la machine creuse sous la rue ; à 02:09 un vide apparaît en rouge sous l’école, et l’écran passe en Anomalie avec trois options et leur tassement estimé', 'Colosse Driving screen, by day: the machine digs under the street; at 02:09 a void appears in red under the school, and the screen turns into Anomaly with three options and their estimated settlement')} className="relative w-full overflow-hidden bg-white" style={{ aspectRatio: narrow ? '1000 / 900' : '1440 / 900', boxShadow: light ? 'none' : '0 50px 110px -40px rgb(0 0 0 / 0.8), 0 0 0 1px rgb(255 255 255 / 0.06)' }}>
              <iframe
                ref={frame}
                src={src}
                title={t('Écran Pilotage, puis Anomalie', 'Driving screen, then Anomaly')}
                tabIndex={-1}
                aria-hidden
                className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
                style={{ width: 1440, height: 900, transform: `scale(${k})`, visibility: k ? 'visible' : 'hidden' }}
              />
            </div>
            </div>
            <p className={`mt-3 text-[14px] leading-[1.6] md:text-[13px] ${light ? 'text-black/60' : 'text-white/60'}`}>{t('L’écran réel, en code. Il suit le défilement, dans les deux sens.', 'The real screen, in code. It follows the scroll, both ways.')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
