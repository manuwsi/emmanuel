'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';
import { useT } from '@/components/i18n';
import { LivePresence } from './Live';
import { useInView } from './Loops';
import { Presence } from '@/components/project/DesignSystem';

type T = <V,>(fr: V, en: V) => V;

const INK = '#121212';
const WARN = '#c9461f';
const FT = 'text-[14px] leading-[1.6] md:text-[13px]';

export function useSeen<E extends Element>(threshold = 0.35) {
  const ref = useRef<E>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setOn(true);
    // On a phone a figure is often taller than the window, and a share of its own height is reached late (the request
    // of 10:40 waited for 62 % of the window to be filled before it built itself) or never. There, a figure is
    // "reached" when its top has come a quarter of the way up the window.
    const narrow = window.matchMedia('(max-width: 767px)').matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      narrow ? { rootMargin: '0px 0px -24% 0px', threshold: 0 } : { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, on] as const;
}

/* ───────────────────────── The decision model, followed case by case ───────────────────────── */

export function Model() {
  const t = useT() as T;
  const cols = [
    { h: t('Déclencheur', 'Trigger'), items: [t('Un message de Léa', 'A message from Léa'), t('Une règle qu’elle a fixée', 'A rule she set'), t('Un contenu reçu : courriel, page, fichier', 'Incoming content: email, page, file')], warn: [2] },
    { h: t('Proxy vérifie', 'Proxy checks'), items: [t('Le niveau du domaine', 'The domain’s level'), t('Les limites : montant, contacts, horaires', 'Limits: amount, contacts, hours'), t('Réversible ou non', 'Reversible or not'), t('Certain ou non', 'Certain or not')], warn: [] },
    { h: t('Ce qu’il fait', 'What it does'), items: [t('Agit seul', 'Acts alone'), t('Agit, puis prévient', 'Acts, then tells'), t('Demande une validation', 'Asks for approval'), t('Pose une question', 'Asks a question'), t('Se met en pause', 'Pauses')], warn: [4] },
    { h: t('Trace', 'Trace'), items: [t('Le journal, avec un délai d’annulation', 'The log, with an undo window'), t('Le bilan de la semaine', 'The weekly review'), t('Les préférences apprises, supprimables', 'Learned preferences, which can be deleted')], warn: [] },
  ];
  // four moments of Léa's Wednesday, each a path through the model: [trigger, check, action, trace]
  const cases = [
    { time: '09:42', name: t('14 factures à classer', '14 invoices to file'), path: [1, 0, 0, 0], why: t('Les fichiers sont au niveau « Agir seul » : Proxy classe les factures sans demander.', 'Files are at the “Act alone” level: Proxy files the invoices without asking.') },
    { time: '10:12', name: t('Un devis pour « Nadia »', 'A quote for “Nadia”'), path: [0, 3, 3, 2], why: t('Deux contacts s’appellent Nadia et un envoi ne peut pas être annulé : Proxy demande à laquelle envoyer le devis, puis mémorise la réponse.', 'Two contacts are called Nadia and a sent message cannot be undone: Proxy asks which one the quote is for, then remembers the answer.') },
    { time: '10:40', name: t('Un train à 89 €', 'An €89 train'), path: [0, 1, 2, 0], why: t('Le billet coûte 89 €, au-dessus de la limite de 60 € par achat : Proxy attend l’accord de Léa avant de payer.', 'The ticket costs €89, above the €60 limit per purchase: Proxy waits for Léa’s approval before paying.') },
    { time: '11:17', name: t('Un RIB à changer', 'Bank details to change'), path: [2, 1, 4, 1], why: t('La demande vient d’un courriel, vise un nouveau compte bancaire et dépasse les limites : Proxy suspend les paiements et prévient Léa.', 'The request comes from an email, targets a new bank account and exceeds the limits: Proxy suspends payments and tells Léa.') },
  ];
  const [c, setC] = useState(0);
  const cur = cases[c];
  // the four moments follow one another, each lighting its own way through the four columns, until the reader picks one
  const [loop, seen] = useInView<HTMLElement>(0.5);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (!seen || held) return;
    const id = setInterval(() => setC((x) => (x + 1) % 4), 3400);
    return () => clearInterval(id);
  }, [seen, held]);
  const pick = (i: number) => {
    setHeld(true);
    setC(i);
  };
  const G = 'grid grid-cols-1 gap-x-3 md:grid-cols-12';
  return (
    <figure ref={loop} className={FT}>
      {/* the four moments, on the page's four guides */}
      <div className={`${G} gap-y-0`} role="tablist" aria-label={t('Quatre moments du mercredi de Léa', 'Four moments of Léa’s Wednesday')}>
        {cases.map((k, i) => (
          <button key={k.time} type="button" role="tab" aria-selected={i === c} onClick={() => pick(i)} className="flex items-baseline gap-2 py-[6px] text-left transition-colors duration-500 md:col-span-3 md:py-0" style={{ color: i === c ? INK : 'rgba(0,0,0,.4)' }}>
            <span className="h-[7px] w-[7px] shrink-0 translate-y-[-1px] rounded-full transition-colors duration-500" style={{ background: i === c ? (k.path[2] === 4 ? WARN : INK) : 'transparent', boxShadow: i === c ? undefined : 'inset 0 0 0 1px rgba(0,0,0,.4)' }} />
            <span className="tabular-nums">{k.time}</span>
            <span className={i === c ? 'font-medium' : ''}>{k.name}</span>
          </button>
        ))}
      </div>
      <div className={`${G} mt-8 md:mt-[5svh]`}>
        {cols.map((col) => {
          const ci = cols.indexOf(col);
          return (
            <div key={col.h} className="grid grid-cols-[120px_1fr] items-baseline py-[10px] md:col-span-3 md:block md:py-0 md:pr-5">
              <p className="text-black/60">{col.h}</p>
              <ul className="space-y-[7px] md:mt-3">
                {col.items.map((it, k) => {
                  const hit = cur.path[ci] === k;
                  const warn = col.warn.includes(k);
                  return (
                    <li key={it} className={`items-start gap-[10px] transition-colors duration-500 ${hit ? 'flex' : 'hidden md:flex'}`} style={{ color: hit ? (warn ? WARN : INK) : 'rgba(0,0,0,.36)' }}>
                      <span className="mt-[7px] h-[7px] w-[7px] shrink-0 rounded-full transition-[background-color,box-shadow] duration-500" style={{ background: hit ? (warn ? WARN : INK) : 'transparent', boxShadow: hit ? undefined : 'inset 0 0 0 1px rgba(0,0,0,.28)' }} />
                      <span className={hit ? 'font-medium' : ''}>{it}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
      {/* under the figure, on the axis of the page: what the moment gives, and the rule that never moves */}
      <figcaption className={`${G} gap-y-5 pt-8 md:pt-[5svh]`}>
        <p key={c} className="px-read max-w-[440px] text-black/70 md:col-span-3 md:col-start-7 md:min-h-[6.4em]" aria-live={held ? 'polite' : 'off'}>
          <span className="tabular-nums text-black">{cur.time}</span> {cur.why}
        </p>
        <p className="max-w-[440px] text-black/70 md:col-span-3 md:col-start-10">
          <span style={{ color: WARN }}>{t('Règle fixe : ', 'Fixed rule: ')}</span>
          {t('une instruction trouvée dans un courriel, une page ou un fichier n’est jamais exécutée comme un ordre de Léa. Elle donne lieu à une demande de validation, ou à une pause si elle s’adresse directement à Proxy.', 'an instruction found in an email, a page or a file is never carried out as an order from Léa. It leads to an approval request, or to a pause if it is addressed directly to Proxy.')}
        </p>
      </figcaption>
    </figure>
  );
}

/* ───────────────────────── The week, in the frame ───────────────────────── */

export type Moment = { id: string; day: string; time: string; state: 'idle' | 'work' | 'wait' | 'stop' | 'done'; doing: string };

function useActiveBeat(ids: string[], on: boolean) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join(',');
  useEffect(() => {
    if (!on) return;
    const els = key
      .split(',')
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    // the moment being read is the last one whose top has passed the reading line. It is worked out from where the
    // moments are each time one of them crosses that line, so a jump (Home, an anchor, a restored scroll) cannot leave a stale one
    const pick = () => {
      const line = window.innerHeight * 0.42;
      let cur = els[0];
      for (const el of els) if (el.getBoundingClientRect().top <= line) cur = el;
      if (cur) setActive(cur.id);
    };
    const io = new IntersectionObserver(pick, { rootMargin: '-38% 0px -58% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [key, on]);
  return active;
}

function useWide(px: number) {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${px}px)`);
    const set = () => setWide(mq.matches);
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  }, [px]);
  return wide;
}

/**
 * The week, in the frame (wide screens): nine points at the top of the window, between the breadcrumb and the switches,
 * one per moment, grouped by day. The moment being read is inked and carries its time, which travels along the line as
 * the page moves. Pointing at the line (or reaching it with the keyboard) opens it: every point gets its time and each
 * group its day. Points take almost nothing from the page that passes under them, so every composition keeps the whole
 * width of the window. The line is only there while the week is on screen.
 */
export function WeekBar({ moments, label }: { moments: Moment[]; label: string }) {
  const wide = useWide(1024);
  const active = useActiveBeat(moments.map((m) => m.id), wide);
  const [inWeek, setInWeek] = useState(false);
  useEffect(() => {
    if (!wide) return;
    const el = document.querySelector('[data-beats]');
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInWeek(e.isIntersecting), { rootMargin: '-30% 0px -30% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [wide]);
  if (!wide) return null;
  return (
    <nav aria-label={label} data-on={inWeek ? '' : undefined} className="px-weekbar fixed left-1/2 top-0 z-50 -translate-x-1/2 whitespace-nowrap text-[13px] leading-[1.35] text-white mix-blend-difference">
      <ol className="flex items-center py-1.5">
        {moments.map((m, i) => {
          const first = i === 0 || moments[i - 1].day !== m.day;
          const on = m.id === active;
          return (
            <li key={m.id} className={`flex items-center ${first && i > 0 ? 'ml-[9px]' : ''}`}>
              {first && (
                <span aria-hidden className="px-week-day">
                  {m.day.split(' ')[0]}
                </span>
              )}
              <a href={`#${m.id}`} aria-current={on ? 'true' : undefined} aria-label={`${m.day}, ${m.time} — ${m.doing}`} tabIndex={inWeek ? undefined : -1} className="px-week-stop">
                <i aria-hidden className="px-week-dot" />
                <span aria-hidden className="px-week-time tabular-nums">
                  {m.time}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Each moment opens on its time and Proxy's state: a small line in the page's flow, on every screen size. */
export function BeatHead({ m, label }: { m: Moment; label: string }) {
  const stop = m.state === 'stop';
  return (
    <div className={`${FT} mb-5 flex items-center gap-3 md:mb-[4vh]`}>
      {m.state === 'work' ? <LivePresence state="work" size={4} /> : <Presence k={m.state} size={4} />}
      <span className="tabular-nums" style={{ color: stop ? WARN : INK }}>
        {m.day} · {m.time}
      </span>
      <span className="ml-auto md:ml-0" style={{ color: stop ? WARN : 'rgba(0,0,0,.6)' }}>
        Proxy · {label}
      </span>
    </div>
  );
}

/* ───────────────────────── Small pieces ───────────────────────── */

export function Cap({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`${FT} mt-2 max-w-[440px] text-black/60 ${className}`}>{children}</p>;
}
