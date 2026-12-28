'use client';

import { CSSProperties, ReactNode, useEffect, useState } from 'react';
import { useT } from '../i18n';
import { LivePresence } from './Live';
import { useSeen } from './Figures';
import { useInView } from './Loops';
import './proto.css';

type T = <V,>(fr: V, en: V) => V;
/** What the loop goes through: the request waits, Léa approves, Proxy works its way down the steps, then she takes one back. */
type Phase = 'ask' | 'press' | 'running' | 'done' | 'undone';

const INK = '#121212';
const WARN = '#c9461f';
const MUT = '#6c7176';
const GM: CSSProperties = { fontFamily: 'PXGM, ui-monospace, monospace' };
const NR: CSSProperties = { fontFamily: 'PXNR, Georgia, serif', letterSpacing: '-0.015em' };
const EASE = 'cubic-bezier(.65,0,.2,1)';
const FT = 'text-[14px] leading-[1.6] md:text-[13px]';
/** The page's own way of saying a sentence larger: the same size as everywhere else on the case. */
const SAY = 'text-[24px] font-medium leading-[1.14] tracking-[-0.03em] md:text-[clamp(30px,1.9vw,44px)] md:leading-[1.1]';

/**
 * The train request, as a double page: white while everything can still be taken back, ink once the money has left.
 * The fold between the two is the point of no return. It plays by itself: Léa approves, Proxy goes down its four steps,
 * the payment crosses the fold, and the calendar entry is taken back afterwards, which the payment cannot be.
 */
export function Request({ children }: { /** what the spread says, set at the top of the white page */ children?: ReactNode }) {
  const t = useT() as T;
  const [ref, on] = useSeen<HTMLElement>(0.3);
  const [loop, seen] = useInView<HTMLDivElement>(0.45);
  const [phase, setPhase] = useState<Phase>('ask');
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!seen) return;
    let timers: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, f: () => void) => timers.push(setTimeout(f, ms));
    const run = () => {
      timers.forEach(clearTimeout);
      timers = [];
      setPhase('ask');
      setStep(0);
      at(2900, () => setPhase('press'));
      at(3250, () => setPhase('running'));
      at(3250 + 560, () => setStep(1));
      at(3250 + 1400, () => setStep(2));
      at(3250 + 2240, () => setStep(3));
      at(3250 + 3000, () => setPhase('done'));
      at(3250 + 5700, () => setPhase('undone'));
      at(3250 + 9000, run);
    };
    run();
    return () => {
      timers.forEach(clearTimeout);
      setPhase('ask');
      setStep(0);
    };
  }, [seen]);

  const over = phase === 'done' || phase === 'undone';
  const going = phase === 'running';
  const state = going ? 'work' : over ? 'done' : 'wait';
  const status = going ? t('Proxy réserve', 'Proxy is booking') : over ? t('C’est fait, tout est dans le journal', 'Done, everything is in the log') : t('Proxy attend ta décision', 'Proxy is waiting for your decision');
  const clock = over ? '10:41' : '10:40';

  const steps = [
    { t: t('Réserver le 7 h 56', 'Book the 7:56'), d: t('siège côté fenêtre', 'window seat'), tag: t('réversible', 'reversible'), after: t('réservé', 'booked') },
    { t: t('Payer 89 €', 'Pay €89'), d: t('carte pro •••• 4417', 'work card •••• 4417'), tag: t('irréversible', 'irreversible'), after: t('payé, 10:41', 'paid, 10:41'), warn: true },
    { t: t('Agenda et billet', 'Calendar and ticket'), d: t('rangé dans « Déplacements »', 'filed under “Travel”'), tag: t('réversible', 'reversible'), after: t('fait, 10:41', 'done, 10:41'), back: t('retiré de l’agenda', 'removed from calendar') },
    { t: t('Prévenir Atelier Brume', 'Tell Atelier Brume'), d: t('tu relis avant l’envoi', 'you review before it is sent'), tag: t('réversible', 'reversible'), after: t('à relire', 'to review') },
  ];
  const stepState = (k: number) => {
    const done = over ? k < 3 : going && step > k;
    const back = phase === 'undone' && k === 2;
    return { done: done && !back, back };
  };
  /** How far the thick line has come: to the payment once the seat is booked, across the fold once the money has left. */
  const reach = over || (going && step >= 2) ? 2 : going && step >= 1 ? 1 : 0;

  const verb = t('Réserver', 'Book');
  const date = t('jeudi 4 décembre, 7 h 56.', 'Thursday 4 December, 7:56.');
  const price = t('89 €', '€89');

  // the request is printed, word after word, in the dots the presence is made of (the folio's own print)
  const [built, setBuilt] = useState(false);
  useEffect(() => {
    if (!on) return;
    const id = setTimeout(() => setBuilt(true), 2600);
    return () => clearTimeout(id);
  }, [on]);
  const print = { className: 'dot-in motion-reduce:!transition-none', 'data-in': on ? '' : undefined, 'data-done': built ? '' : undefined };
  const rise = (ms: number): CSSProperties => ({ paddingBlock: '0.14em', marginBlock: '-0.14em', transition: `--dr 1150ms var(--ease-print) ${ms}ms` });
  const fade = (ms: number): CSSProperties => ({ opacity: on ? 1 : 0, transition: `opacity 700ms ease ${ms}ms` });

  const amount = (
    <>
      <p style={{ ...NR, fontSize: 'clamp(30px, 2.5vw, 40px)', lineHeight: 1 }}>{price}</p>
      <div className="mt-3 flex h-[3px] w-[150px]" aria-hidden>
        <span className="h-full bg-current" style={{ width: `${(60 / 89) * 100}%` }} />
        <span className="h-full flex-1" style={{ background: `repeating-linear-gradient(90deg, ${WARN} 0 2px, transparent 2px 4px)` }} />
      </div>
      <p className={`${FT} mt-2 opacity-60`}>{t('au-dessus de ta limite de 60 €', 'over your €60 limit')}</p>
    </>
  );

  /** Léa's answer. Nobody presses it here: the loop does, once, and the buttons step back while Proxy works. */
  const answer = (
    <div aria-hidden className="motion-reduce:!transition-none" style={{ opacity: phase === 'ask' || phase === 'press' ? 1 : 0.22, transition: 'opacity 500ms ease' }}>
      <p className="flex items-center gap-3 text-[13px]">
        <span className="block h-[14px] w-[14px]" style={{ boxShadow: `inset 0 0 0 1px ${INK}` }} />
        {t('Ensuite, réserver seul les trains de moins de 100 €', 'Next time, book trains under €100 on your own')}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-[13px]">
        <span className="inline-flex h-[38px] items-center px-5 font-medium text-white motion-reduce:!transition-none" style={{ background: phase === 'press' ? '#4c5156' : INK, transform: `scale(${phase === 'press' ? 0.965 : 1})`, transition: 'transform 180ms ease, background-color 180ms ease' }}>
          {t('Valider et réserver', 'Approve and book')}
        </span>
        <span className="inline-flex h-[38px] items-center px-5 font-medium" style={{ boxShadow: `inset 0 0 0 1px ${INK}` }}>
          {t('Refuser', 'Decline')}
        </span>
      </div>
      <p className="mt-3 text-[13px]" style={{ color: MUT }}>{t('Rien n’est payé avant ta validation.', 'Nothing is paid before you approve.')}</p>
    </div>
  );

  const line = 'flex items-baseline gap-3 py-[5px] px-rise';
  const log = (
    <div className="text-[13px] leading-[1.45] text-white">
      <p className="opacity-55">{t('Journal', 'Log')}</p>
      <div className="mt-2 min-h-[78px]">
        {!over && <p className="py-[5px] opacity-60">{t('Rien pour l’instant.', 'Nothing yet.')}</p>}
        {over && (
          <>
            <p className={line}>
              <span className="tabular-nums opacity-55" style={GM}>10:41</span>
              <span className="flex-1">{t('Train réservé, 89 €', 'Train booked, €89')}</span>
            </p>
            <p className={line} style={{ animationDelay: '160ms' }}>
              <span className="tabular-nums opacity-55" style={GM}>10:41</span>
              <span className="flex-1">{phase === 'undone' ? t('Retiré de l’agenda', 'Removed from calendar') : t('Ajouté à l’agenda, billet rangé', 'Added to calendar, ticket filed')}</span>
              {phase === 'done' && <span className="underline underline-offset-[3px]">{t('Annuler', 'Undo')}</span>}
              {phase === 'undone' && <span className="px-rise opacity-55">{t('annulé', 'undone')}</span>}
            </p>
          </>
        )}
      </div>
    </div>
  );

  /** One step under the line. `far`: it stands past the fold, white on ink. */
  const one = (k: number, far: boolean, className = '') => {
    const s = steps[k];
    const { done, back } = stepState(k);
    const ink = far ? '#fff' : INK;
    const sub = far ? 'rgba(255,255,255,.6)' : MUT;
    const paid = s.warn && done;
    const tag = back ? s.back : done || (over && k === 3) ? s.after : s.tag;
    return (
      <div key={k} className={`motion-reduce:!transition-none ${className}`} style={{ opacity: on ? 1 : 0, transition: `opacity 700ms ${EASE} ${900 + k * 140}ms` }}>
        <span className="block h-[15px] w-[15px] rounded-full motion-reduce:!transition-none" style={{ background: s.warn ? (paid ? WARN : '#fff') : back ? 'transparent' : ink, boxShadow: s.warn ? `inset 0 0 0 2px ${WARN}` : back ? `inset 0 0 0 1.5px ${ink}` : undefined, transform: `scale(${done ? 1.2 : 1})`, transition: 'background-color 400ms ease, transform 500ms cubic-bezier(.3,1.6,.5,1)' }} />
        <p className="mt-4 text-[11px]" style={{ ...GM, color: sub }}>{back ? '↺' : done ? '✓' : `0${k + 1}`}</p>
        <p className={`mt-1 text-[15px] font-medium leading-[1.25] tracking-[-0.01em] ${back ? 'line-through' : ''}`} style={{ color: s.warn ? WARN : ink }}>{s.t}</p>
        <p className="text-[13px] leading-[1.45]" style={{ color: sub }}>{s.d}</p>
        <p className="mt-2 text-[13px] leading-[1.45] motion-reduce:!transition-none" style={{ color: s.warn ? WARN : sub, fontWeight: paid ? 500 : 400, transition: 'color 400ms ease' }}>{tag}</p>
      </div>
    );
  };

  return (
    <section ref={ref} data-top-dark aria-label={t('La demande de validation du billet de train : quatre étapes, dont le paiement, seule étape qui ne s’annule pas', 'The train ticket approval request: four steps, of which the payment is the only one that cannot be undone')} className="px-moment relative w-full overflow-hidden bg-white" style={{ color: INK }}>
      <div ref={loop}>
        {/* ───────── wide screens: a double page, the fold runs down the middle ───────── */}
        <div className="relative hidden min-h-[100svh] flex-col pb-[7svh] pt-[11svh] lg:flex">
          <div aria-hidden className="absolute inset-y-0 left-1/2 right-0 origin-left motion-reduce:!transition-none" style={{ background: INK, transform: `scaleX(${on ? 1 : 0})`, transition: `transform 1000ms ${EASE} 200ms` }} />
          <div aria-hidden className={`absolute inset-y-0 left-1/2 z-10 w-[2px] origin-top motion-reduce:!transition-none ${going && step >= 2 ? 'px-seam-hit' : ''}`} style={{ background: WARN, transform: `translateX(-50%) scaleY(${on ? 1 : 0})`, transition: `transform 800ms ${EASE}` }} />

          {/* top: what the spread says, and what it costs */}
          <div className="relative grid grid-cols-12 gap-x-3 px-3">
            <div className="col-span-6 pr-10">
              {children && <div className={SAY}>{children}</div>}
              <div className={`${FT} mt-[4svh] flex items-center gap-4`} style={fade(300)} aria-live="off">
                <LivePresence state={state} size={6} />
                <span>
                  {status} <span className="tabular-nums text-black/60">{clock}</span>
                </span>
              </div>
            </div>
            <p className={`${FT} col-span-3 col-start-7 pl-4`} style={{ color: WARN, ...fade(900) }}>{t('Point de non-retour', 'Point of no return')}</p>
            <div className="col-span-3 col-start-10 text-white" style={fade(1000)}>{amount}</div>
          </div>

          {/* the request, in Proxy's own voice: it leaves from one page and arrives on the other */}
          <div className="relative my-auto py-[5svh]" style={{ ...NR, fontSize: 'min(4.6vw, 8.6svh, 76px)', lineHeight: 1 }}>
            <p {...print} className={`pl-3 ${print.className}`} style={rise(350)}>{verb}</p>
            <div className="relative grid grid-cols-2">
              <span {...print} className={`pr-[0.5em] text-right ${print.className}`} style={rise(500)}>Paris</span>
              <span {...print} className={`pl-[0.5em] text-white ${print.className}`} style={rise(820)}>Lyon,</span>
              {/* the arrow is drawn, not typed: ink before the fold, white after it */}
              <svg aria-hidden viewBox="0 0 100 40" className="absolute left-1/2 motion-reduce:!transition-none" style={{ top: '0.4em', width: '0.7em', height: '0.28em', overflow: 'visible', opacity: on ? 1 : 0, transform: `translateX(${on ? '-50%' : '-125%'})`, transition: `opacity 600ms ease 650ms, transform 1000ms ${EASE} 650ms` }}>
                <defs>
                  <clipPath id="px-arrow-a"><rect x="-10" y="-10" width="60" height="60" /></clipPath>
                  <clipPath id="px-arrow-b"><rect x="50" y="-10" width="60" height="60" /></clipPath>
                </defs>
                {[['url(#px-arrow-a)', INK], ['url(#px-arrow-b)', '#fff']].map(([clip, stroke]) => (
                  <g key={clip} clipPath={clip} fill="none" stroke={stroke} strokeWidth="4.2">
                    <path d="M3 20H96" />
                    <path d="M80 5.5 96.5 20 80 34.5" strokeLinejoin="miter" />
                  </g>
                ))}
              </svg>
            </div>
            <div className="grid grid-cols-2" style={{ fontSize: '0.4em', lineHeight: 1.15, marginTop: '0.55em' }}>
              <span />
              <span {...print} className={`text-white/75 ${print.className}`} style={{ paddingLeft: 'calc(0.5em / 0.4)', ...rise(980) }}>{date}</span>
            </div>
          </div>

          {/* what Proxy will do, in order: four steps on the page's four guides, two on each side of the fold */}
          <div className="relative">
            <span aria-hidden className="absolute left-3 right-0 top-[7px] h-px origin-left bg-white motion-reduce:!transition-none" style={{ mixBlendMode: 'difference', transform: `scaleX(${on ? 1 : 0})`, transition: `transform 1300ms ${EASE} 600ms` }} />
            <span aria-hidden className="absolute left-3 top-[6px] h-[3px] bg-white motion-reduce:!transition-none" style={{ mixBlendMode: 'difference', width: reach === 2 ? 'calc(50% + 10px)' : reach === 1 ? 'calc(25% - 3px)' : '0px', transition: `width 760ms ${EASE}` }} />
            <div className="relative grid grid-cols-12 gap-x-3 px-3">
              {one(0, false, 'col-span-3')}
              {one(1, false, 'col-span-3')}
              {one(2, true, 'col-span-3 pl-4')}
              {one(3, true, 'col-span-3')}
            </div>
          </div>

          {/* her answer on one page, what it leaves behind on the other */}
          <div className="relative mt-[6svh] grid grid-cols-12 items-start gap-x-3 px-3" style={fade(1300)}>
            <div className="col-span-6">{answer}</div>
            <div className="col-span-4 col-start-7 pl-4">{log}</div>
          </div>
        </div>

        {/* ───────── narrow screens: the fold runs across ───────── */}
        <div className="lg:hidden">
          <div className="px-2 pb-7 pt-8 md:px-3">
            {children && <div className={SAY}>{children}</div>}
            <div className={`${FT} mt-6 flex items-center gap-4`}>
              <LivePresence state={state} size={6} />
              <span>
                {status} <span className="tabular-nums text-black/60">{clock}</span>
              </span>
            </div>
            <div className="mt-7" style={{ ...NR, fontSize: 'min(13vw, 76px)', lineHeight: 1 }}>
              <p>{verb}</p>
              <p>Paris</p>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-x-3">
              {one(0, false)}
              {one(1, false)}
            </div>
            <div className="mt-8">{answer}</div>
          </div>

          <div className="relative">
            <div aria-hidden className={`h-[2px] w-full ${going && step >= 2 ? 'px-seam-hit' : ''}`} style={{ background: WARN }} />
            <span className={`${FT} absolute right-2 top-[-26px] md:right-3`} style={{ color: WARN }}>{t('Point de non-retour', 'Point of no return')}</span>
          </div>

          <div className="px-2 pb-10 pt-7 text-white md:px-3" style={{ background: INK }}>
            <div style={{ ...NR, lineHeight: 1 }}>
              <p style={{ fontSize: 'min(13vw, 76px)' }}><span aria-hidden className="mr-[0.14em] inline-block" style={{ fontSize: '0.62em', transform: 'translateY(-0.12em)' }}>↓</span>Lyon,</p>
              <p className="mt-2 text-white/75" style={{ fontSize: 'min(5.4vw, 30px)', lineHeight: 1.15 }}>{date}</p>
            </div>
            <div className="mt-7">{amount}</div>
            <div className="mt-8 grid grid-cols-2 gap-x-3">
              {one(2, true)}
              {one(3, true)}
            </div>
            <div className="mt-8">{log}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
