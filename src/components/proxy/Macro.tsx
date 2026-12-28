'use client';

import { useEffect, useRef, useState } from 'react';
import { useT } from '@/components/i18n';
import { FT } from '@/components/project/ProjectPage';
import { Proto, Rect } from './Proto';
import { ScreenId } from './screens';
import { usePresence } from './Show';
import { SCREEN_HREF } from './Hang';
import { useSeen } from './Figures';
import { useSize } from './marks';

type T = <V,>(fr: V, en: V) => V;

/**
 * One plate. `from` is a square of a real screen, seen from a step back (a whole button, a whole gauge); `rect` is the square
 * inside it that the plate is about. The screen is laid out once for the wide view, and a camera closes in on the detail:
 * when the plate arrives, and again each time the hand leaves it. Under the hand, the camera steps back to show where
 * the detail comes from.
 */
type Plate = { k: string; id: ScreenId; rect: Rect; from: Rect; label: string; name: string; rule: string; live?: boolean };

function PlateView({ p, on, i, cell }: { p: Plate; on: boolean; i: number; cell: number }) {
  const t = useT() as T;
  const ref = useRef<HTMLAnchorElement>(null);
  // the presence keeps working, even from this close
  usePresence(ref, p.live ? '.dm.xl' : '.px-none', 520);
  // once every plate has arrived, they answer the hand without waiting for each other
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    if (!on) return;
    const id = window.setTimeout(() => setArrived(true), 3200);
    return () => window.clearTimeout(id);
  }, [on]);
  const [mx, my, mw] = p.rect;
  const [cx, cy, cw] = p.from;
  const S = cw / mw;
  // the point of the wide view that does not move while the camera closes in on the detail
  const ox = ((S * (mx - cx)) / cw / (S - 1)) * 100;
  const oy = ((S * (my - cy)) / cw / (S - 1)) * 100;
  const times = cell ? Math.round(cell / mw) : 0;
  return (
    <a
      ref={ref}
      href={SCREEN_HREF[p.id]}
      className="px-plate group relative block aspect-square overflow-hidden bg-white"
      aria-label={`${p.label}${times ? t(`, agrandi ${times} fois`, `, enlarged ${times} times`) : ''}. ${t('Ouvrir cet écran dans le prototype', 'Open this screen in the prototype')}`}
    >
      <div className="px-plate-cam h-full w-full" data-on={on ? '' : undefined} style={{ ['--s' as string]: S, transformOrigin: `${ox}% ${oy}%`, transitionDelay: on && !arrived ? `${i * 110}ms` : undefined }}>
        <Proto id={p.id} region={p.from} label="" eager={p.live} className="h-full w-full" />
      </div>
    </a>
  );
}

/**
 * The design system, as a picture before it is a sheet. Six rules; each is shown where it applies, on the real interface,
 * from very close: the markup of the screens is the same as everywhere on the page, only the distance changes.
 * Nothing is redrawn, so nothing can drift from the product.
 */
export function SystemCloseUp() {
  const t = useT() as T;
  const [ref, on] = useSeen<HTMLDivElement>(0.4);
  const grid = useRef<HTMLDivElement>(null);
  // the width of one plate, to say how many times the interface is enlarged
  const [gw] = useSize(grid);
  const cell = gw ? ((grid.current?.firstElementChild as HTMLElement | null)?.clientWidth ?? 0) : 0;
  const plates: Plate[] = [
    {
      k: 'A',
      id: 'validation',
      rect: [1071, 809.5, 34, 34],
      from: [1064, 722, 178, 178],
      label: t('Le coin du bouton « Valider et réserver »', 'The corner of the “Approve and book” button'),
      name: t('0 px', '0 px'),
      rule: t('Aucun arrondi. Le bouton principal est un aplat noir.', 'No rounded corners. The primary button is a solid black block.'),
    },
    {
      k: 'B',
      id: 'aujourdhui',
      rect: [194.5, 117, 47, 47],
      from: [180, 76, 200, 200],
      label: t('Les deux premières lettres de la phrase « Proxy compare deux offres »', 'The first two letters of the sentence “Proxy compare deux offres”'),
      name: 'Newsreader',
      rule: t('Utilisé uniquement pour les phrases de Proxy : ce qu’il fait, ou ce qu’il demande.', 'Used only for Proxy’s sentences: what it is doing, or what it asks.'),
    },
    {
      k: 'C',
      id: 'validation',
      rect: [307.5, 420.8, 30, 30],
      from: [236, 350, 170, 170],
      label: t('L’étiquette « irréversible » de l’étape de paiement', 'The “irréversible” tag of the payment step'),
      name: t('Orange', 'Orange'),
      rule: t('Réservé aux actions irréversibles et à la pause. Une seule fois par écran.', 'Kept for irreversible actions and the pause. Once per screen.'),
    },
    {
      k: 'D',
      id: 'aujourdhui',
      rect: [73, 117, 86, 86],
      from: [44, 88, 144, 144],
      label: t('Le centre de la grille de présence, pendant que Proxy travaille', 'The centre of the presence grid, while Proxy is working'),
      name: t('25 points', '25 dots'),
      rule: t('Indique l’état de Proxy. C’est le seul élément animé de l’interface.', 'Shows Proxy’s state. It is the only animated element in the interface.'),
      live: true,
    },
    {
      k: 'E',
      id: 'aujourdhui',
      rect: [1088, 14, 46, 46],
      from: [1030, 0, 165, 165],
      label: t('Le budget de la semaine, dans la barre du haut', 'The week’s budget, in the top bar'),
      name: 'Geist Mono',
      rule: t('Pour les heures, les montants et les références.', 'For times, amounts and references.'),
    },
    {
      k: 'F',
      id: 'aujourdhui',
      rect: [1235, 154, 30, 30],
      from: [1084, 68, 332, 332],
      label: t('Deux segments de la jauge d’autonomie d’un domaine', 'Two segments of a domain’s autonomy gauge'),
      name: t('4 niveaux', '4 levels'),
      rule: t('Niveau d’autonomie d’un domaine : un segment plein par niveau accordé.', 'A domain’s autonomy level: one filled segment per level granted.'),
    },
  ];
  return (
    <figure ref={ref} data-world="system" className="px-moment">
      {/* six plates in a row, each named in a word and said in a line: the same six columns as the colours under them */}
      <div ref={grid} className="grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 lg:grid-cols-6">
        {plates.map((p, i) => (
          <div key={p.k}>
            <PlateView p={p} on={on} i={i} cell={cell} />
            <p className={`${FT} mt-3 pr-4`}>
              <span className="block text-[#0a0a0a]">{p.name}</span>
              <span className="block text-black/60">{p.rule}</span>
            </p>
          </div>
        ))}
      </div>
    </figure>
  );
}
