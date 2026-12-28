'use client';

import { useEffect, useRef, useState } from 'react';
import { useT } from '../i18n';
import { useInView } from './Loops';
import { Region } from './Show';
import { Rect } from './Proto';
import { GM, INK, Kind, Mark, NR, T } from './marks';
import './proto.css';

/** The top of the journal screen, in the screen's own pixels: its title, its legend, and the day written as a score. */
const SCORE: Rect = [0, 68, 1440, 432];

/**
 * The six actions of the morning, as the screen's own list holds them. `at` is where the screen writes each mark on its
 * score (left and top of the 16 px mark, inside the score); `tag` is the short name the screen gives the mark that is read.
 * The interface stays in French, like every screen of the prototype.
 */
const NOTES: { at: [number, number]; tag: string }[] = [
  { at: [263.06, 118], tag: '08:58 · Point avec Nadia → 11 h' },
  { at: [292.68, 182], tag: '09:15 · Facture Adobe, 59,99 €' },
  { at: [339.73, 246], tag: '09:42 · 14 factures classées' },
  { at: [392, 54], tag: '10:12 · Devis v3 → Nadia' },
  { at: [442.53, 182], tag: '10:41 · Train Paris → Lyon, 89 €' },
  { at: [442.53, 118], tag: '10:41 · Trajet à l’agenda, billet rangé' },
];
/** Where "now" stands on the score: a name never runs across that line. */
const NOW_X = 456;

/**
 * Moves the screen's own selection (the ring around a mark, and its name above it) to the note that is read.
 * The screen is real markup written when it comes near the window: the selection is applied when it arrives, then at each change.
 */
function useSelection(root: React.RefObject<HTMLElement | null>, active: number) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const apply = () => {
      const px = el.querySelector<HTMLElement>('.px');
      if (!px || !px.firstChild) return false;
      const spans = Array.from(px.querySelectorAll<HTMLElement>('span')).filter((m) => m.style.position === 'absolute');
      const marks = spans.filter((m) => m.style.borderRadius === '50%');
      const tag = spans.find((m) => m.style.fontWeight === '500');
      const [x, y] = NOTES[active].at;
      const mark = marks.find((m) => Math.abs(parseFloat(m.style.left) - x) < 1 && Math.abs(parseFloat(m.style.top) - y) < 1);
      if (!tag || !mark) return false;
      // the six marks answer the hand: the one that is pressed is read
      NOTES.forEach((n, i) => {
        const m = marks.find((k) => Math.abs(parseFloat(k.style.left) - n.at[0]) < 1 && Math.abs(parseFloat(k.style.top) - n.at[1]) < 1);
        if (!m) return;
        m.dataset.note = String(i);
        m.style.cursor = 'pointer';
      });
      marks.forEach((m) => (m.style.outline = 'none'));
      mark.style.outline = `1px solid ${INK}`;
      mark.style.outlineOffset = '4px';
      tag.textContent = NOTES[active].tag;
      tag.style.top = `${y - 26}px`;
      tag.style.left = `${x}px`;
      tag.style.transform = 'none';
      // a name that would cross the line of "now" is written to the left of its mark
      if (x + tag.offsetWidth > NOW_X) {
        tag.style.left = `${x + 16}px`;
        tag.style.transform = 'translateX(-100%)';
      }
      return true;
    };
    if (apply()) return;
    const mo = new MutationObserver(() => apply() && mo.disconnect());
    mo.observe(el, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [root, active]);
}

/**
 * The journal, on the product's own screen: the day as a score, from one edge of the window to the other. The morning
 * reads itself, one action after the other, until the reader picks one; the action being read is said under the screen,
 * in the product's voice: when, what, how much freedom Proxy had, and what set it off.
 */
export function JournalPlay({ label }: { label: string }) {
  const t = useT() as T;
  const [active, setActive] = useState(0);
  const [loop, seen] = useInView<HTMLDivElement>(0.45);
  const [held, setHeld] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  useSelection(screen, active);
  useEffect(() => {
    if (!seen || held) return;
    let id: ReturnType<typeof setInterval> | undefined;
    const wait = setTimeout(() => {
      id = setInterval(() => setActive((a) => (a + 1) % NOTES.length), 3200);
    }, 2200);
    return () => {
      clearTimeout(wait);
      if (id) clearInterval(id);
    };
  }, [seen, held]);
  const pick = (i: number) => {
    setHeld(true);
    setActive(i);
  };
  const info = [
    { time: '08:58', what: t('Point avec Nadia décalé de 10 h à 11 h.', 'Catch-up with Nadia moved from 10 to 11.'), cause: t('Déclencheur : courriel de Nadia, 08:51, « on peut décaler à 11 h ? »', 'Trigger: email from Nadia, 08:51, “can we move it to 11?”'), kind: 'told' as Kind, state: t('fait, puis prévenu', 'done, then told'), undo: t('annulable jusqu’à 10:58', 'undoable until 10:58') },
    { time: '09:15', what: t('Facture Adobe payée, 59,99 €.', 'Adobe invoice paid, €59.99.'), cause: t('Déclencheur : abonnement connu, sous 60 €', 'Trigger: known subscription, under €60'), kind: 'alone' as Kind, state: t('fait seul', 'done alone'), undo: t('reçu rangé', 'receipt filed') },
    { time: '09:42', what: t('14 factures classées.', '14 invoices filed.'), cause: t('Déclencheur : la règle « Fichiers : agir seul »', 'Trigger: the rule “Files: act alone”'), kind: 'alone' as Kind, state: t('fait seul', 'done alone'), undo: t('annulable jusqu’à 21:42', 'undoable until 21:42') },
    { time: '10:12', what: t('Devis v3 envoyé à Nadia.', 'Quote v3 sent to Nadia.'), cause: t('Déclencheur : un message de Léa. Proxy a demandé à quelle Nadia avant d’envoyer.', 'Trigger: a message from Léa. Proxy asked which Nadia before sending.'), kind: 'approved' as Kind, state: t('validé par Léa', 'approved by Léa'), undo: t('envoyé', 'sent') },
    { time: '10:41', what: t('Train Paris → Lyon réservé, 89 €.', 'Paris → Lyon train booked, €89.'), cause: t('Déclencheur : la demande de 10:40', 'Trigger: the 10:40 request'), kind: 'approved' as Kind, state: t('validé par Léa', 'approved by Léa'), undo: t('remboursable', 'refundable') },
    { time: '10:41', what: t('Trajet ajouté à l’agenda, billet rangé.', 'Trip added to the calendar, ticket filed.'), cause: t('Déclencheur : la suite de la validation de Léa', 'Trigger: follows Léa’s approval'), kind: 'told' as Kind, state: t('fait, puis prévenu', 'done, then told'), undo: t('annulable jusqu’à 11:11', 'undoable until 11:11') },
  ];
  const cur = info[active];
  return (
    <div ref={loop} className="px-moment">
      <div className="px-band px-2 py-10 md:px-3 lg:py-[8svh]" style={{ background: '#f1f2f4' }}>
        <div
          ref={screen}
          onClick={(e) => {
            const m = (e.target as HTMLElement).closest<HTMLElement>('[data-note]');
            if (m) pick(Number(m.dataset.note));
          }}
        >
          <Region id="journal" rect={SCORE} min={0.62} max={1.75} edge={false} label={label} />
        </div>
      </div>

      {/* the action being read, in full */}
      <div className="grid grid-cols-1 gap-x-3 gap-y-4 px-2 pt-7 md:px-3 lg:grid-cols-12 lg:items-start lg:pt-[5svh]" aria-live={held ? 'polite' : 'off'}>
        <div className="lg:col-span-3">
          <p key={`t${active}`} className="px-read text-[24px] leading-[1.14] tracking-[-0.02em] lg:text-[clamp(30px,1.9vw,44px)] lg:leading-[1.1]" style={GM}>
            {cur.time}
          </p>
        </div>
        <p key={`w${active}`} className="px-read text-[26px] leading-[1.12] lg:col-span-6 lg:col-start-4 lg:text-[clamp(32px,2.05vw,48px)] lg:leading-[1.08]" style={{ ...NR, textWrap: 'balance' }}>
          {cur.what}
        </p>
        <div key={`s${active}`} className="px-read text-[14px] leading-[1.6] lg:col-span-3 lg:col-start-10 lg:text-[13px]">
          <p className="flex items-center gap-2 font-medium">
            <Mark kind={cur.kind} d={12} />
            {cur.state}, {cur.undo}
          </p>
          <p className="mt-1 text-black/60">{cur.cause}</p>
        </div>
      </div>
    </div>
  );
}
