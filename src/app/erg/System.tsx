'use client';

import { ReactNode } from 'react';

type T = <V,>(fr: V, en: V) => V;

/**
 * The system sheet of Erg, laid out as the technical drawings of the case: the glass at its real dimensions with its
 * measures in millimetres, the dots, the type, the tints, the vibrations, then the iPhone components. Measures come
 * from the screens themselves: the faces are drawn at 40 px per millimetre of glass.
 */
const PX = 40; // px per mm on the 2080 × 880 faces
const mm = (px: number) => (px / PX).toLocaleString('fr-FR', { maximumFractionDigits: 2 });
const W = 2080, H = 880;
const ROSE = '#de708e';

function Label({ children }: { children: ReactNode }) {
  return <span className="block text-[11px] uppercase tracking-[0.08em] text-white/45">{children}</span>;
}
function Block({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={`border-t border-white/15 pt-3 ${className}`}>
      <Label>{label}</Label>
      <div className="mt-4">{children}</div>
    </div>
  );
}

/** A dimension line in the glass's own pixels, labelled in millimetres. */
function Dim({ x1, y1, x2, y2, label, side = 1 }: { x1: number; y1: number; x2: number; y2: number; label: string; side?: 1 | -1 }) {
  const v = x1 === x2;
  const tick = 18;
  return (
    <g stroke="#fff" strokeWidth={3} fill="#fff">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      {v ? (
        <>
          <line x1={x1 - tick} y1={y1} x2={x1 + tick} y2={y1} />
          <line x1={x2 - tick} y1={y2} x2={x2 + tick} y2={y2} />
          <text x={x1 + side * 30} y={(y1 + y2) / 2} stroke="none" fontSize={46} textAnchor={side > 0 ? 'start' : 'end'} dominantBaseline="middle">{label}</text>
        </>
      ) : (
        <>
          <line x1={x1} y1={y1 - tick} x2={x1} y2={y1 + tick} />
          <line x1={x2} y1={y2 - tick} x2={x2} y2={y2 + tick} />
          <text x={(x1 + x2) / 2} y={y1 + side * 52} stroke="none" fontSize={46} textAnchor="middle" dominantBaseline="middle">{label}</text>
        </>
      )}
    </g>
  );
}

const MARKS = [
  { k: '1', x: 1200, y: 204 },
  { k: '2', x: 1420, y: 436 },
  { k: '3', x: 1160, y: 682 },
  { k: '4', x: 1726, y: 440 },
  { k: '5', x: 250, y: 818 },
];
const parts = (t: T) => [
  { k: '1', name: t('Le mot', 'The word'), text: t('L’état et la répétition. Toujours en haut, au même endroit.', 'The state and the repetition. Always at the top, in the same place.') },
  { k: '2', name: t('Le chiffre', 'The figure'), text: t('Ce qu’il reste à faire, aussi grand que les lignes droites le permettent.', 'What is left to do, as large as the straights allow.') },
  { k: '3', name: t('La ligne', 'The line'), text: t('Ce qui peut attendre : l’allure, la suite.', 'What can wait: the pace, what comes next.') },
  { k: '4', name: t('La trame', 'The pattern'), text: t('L’allure, dans la courbe côté pouce : plus on va vite, plus les points grossissent.', 'The pace, in the thumb-side bend: the faster you go, the larger the dots.') },
  { k: '5', name: t('La piste', 'The track'), text: t('400 m autour du verre, depuis la ligne d’arrivée côté pouce.', '400 m round the glass, from the finish line on the thumb side.') },
];

/** The glass at its real dimensions, its five parts numbered: shown in the gallery. */
export function GlassPlate({ t }: { t: T }) {
  const pad = 380;
  return (
    <div className="-mx-2 bg-[#0b0c0e] px-[5vw] py-[8vh] text-white md:-mx-3 md:px-[6vw] md:py-[10vh]">
      <div className="mx-auto max-w-[1180px]">
        <div className="flex items-baseline justify-between text-[13px]">
          <span className="font-medium">Erg</span>
          <span className="text-white/45">{t('Le verre, à ses dimensions réelles', 'The glass, at its real dimensions')}</span>
        </div>
        {/* the glass at its real dimensions */}
        <figure className="mt-[6vh]">
          <svg viewBox={`${-pad} ${-pad} ${W + 2 * pad} ${H + 2 * pad}`} className="block h-auto w-full" role="img" aria-label={t('Le verre et ses cotes : 52 × 22 mm, rayon 11 mm, écran arrêté à 0,75 mm du bord, chiffre de 6,7 mm de capitale, mot de 1,4 mm', 'The glass and its measures: 52 × 22 mm, 11 mm radius, display stopping 0.75 mm from the edge, figure 6.7 mm cap height, word 1.4 mm')}>
            <image href="/elan/w2/stage-effort.webp" x={0} y={0} width={W} height={H} />
            <Dim x1={0} y1={-90} x2={W} y2={-90} label="52 mm" side={-1} />
            <Dim x1={W + 90} y1={0} x2={W + 90} y2={H} label="22 mm" />
            <Dim x1={-90} y1={30} x2={-90} y2={H - 30} label={`${mm(H - 60)} mm`} side={-1} />
            <text x={W - 440} y={H + 120} fontSize={46} fill="#fff" fillOpacity={0.6}>{t('R 11 · écran à 0,75 mm du bord', 'R 11 · display 0.75 mm from the edge')}</text>
            {/* the type, measured on its capitals */}
            <g stroke={ROSE} strokeWidth={3}>
              <line x1={395} y1={436 - 134} x2={395} y2={436 + 134} />
              <line x1={375} y1={436 - 134} x2={415} y2={436 - 134} />
              <line x1={375} y1={436 + 134} x2={415} y2={436 + 134} />
              <line x1={640} y1={204 - 27} x2={640} y2={204 + 28} />
              <line x1={620} y1={204 - 27} x2={660} y2={204 - 27} />
              <line x1={620} y1={204 + 28} x2={660} y2={204 + 28} />
            </g>
            <text x={355} y={436} fontSize={46} fill={ROSE} textAnchor="end" dominantBaseline="middle">6,7 mm</text>
            <text x={600} y={204} fontSize={46} fill={ROSE} textAnchor="end" dominantBaseline="middle">1,4 mm</text>

            {/* the five parts, numbered where they sit */}
            {MARKS.map((m) => (
              <g key={m.k}>
                <circle cx={m.x} cy={m.y} r={28} fill="#fff" />
                <text x={m.x} y={m.y + 2} fontSize={32} fontWeight={500} fill="#0a0a0a" textAnchor="middle" dominantBaseline="middle">{m.k}</text>
              </g>
            ))}
          </svg>
          <figcaption className="mt-4 grid grid-cols-1 gap-x-3 gap-y-2 text-[13px] leading-[1.6] md:grid-cols-12">
            <span className="text-white/60 md:col-span-6">{t('Le verre à l’échelle de ses écrans : 40 points d’image par millimètre. Les cotes en rose sont les capitales du texte.', 'The glass at the scale of its screens: 40 image pixels per millimetre. The rose measures are the capitals of the text.')}</span>
            <span className="md:col-span-6">
              <span style={{ color: ROSE }}>{t('À corriger probablement. ', 'Probably to fix. ')}</span>
              <span className="text-white/80">{t('Le mot fait 1,4 mm de capitale : sans doute trop petit en courant. Proposition : 2 mm, la place existe au-dessus du chiffre. L’essai papier tranchera avant de toucher aux 17 écrans.', 'The word is 1.4 mm in cap height: probably too small while running. Proposal: 2 mm, there is room above the figure. The paper trial will decide before the 17 screens are touched.')}</span>
            </span>
          </figcaption>
        </figure>

        <ol className="mt-8 grid grid-cols-1 gap-x-3 gap-y-4 text-[13px] leading-[1.6] sm:grid-cols-2 lg:grid-cols-5">
          {parts(t).map((m) => (
            <li key={m.k} className="border-t border-white/15 pt-3">
              <span className="text-white/45">{m.k}</span> <span className="font-medium">{m.name}</span>
              <span className="mt-1 block text-white/60">{m.text}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/** The rest of the sheet: type, dots, vibrations, iPhone components. Folded in the gallery, open in the study. */
export default function ErgSystem({ t }: { t: T }) {
  return (
    <div className="-mx-2 bg-[#0b0c0e] px-[5vw] pb-[8vh] pt-[6vh] text-white md:-mx-3 md:px-[6vw] md:pb-[10vh]">
      <div className="mx-auto max-w-[1180px]">
        <div className="grid grid-cols-1 gap-x-[3vw] gap-y-12 md:grid-cols-2 xl:grid-cols-3">
          {/* type */}
          <Block label={t('Typographie · General Sans', 'Type · General Sans')}>
            {[
              ['320', 300, 46, t('Le chiffre · Light · 6,7 mm', 'The figure · Light · 6.7 mm')],
              ['Effort · 4/8', 400, 15, t('Le mot · Regular · 1,4 mm (2 mm proposé)', 'The word · Regular · 1.4 mm (2 mm proposed)')],
              ['4:02 /km', 400, 15, t('La ligne · Regular · 1,4 mm', 'The line · Regular · 1.4 mm')],
            ].map(([s, w, size, note]) => (
              <div key={String(s)} className="flex items-baseline justify-between gap-4 border-b border-white/10 py-2">
                <span style={{ fontWeight: Number(w), fontSize: Number(size), letterSpacing: Number(size) > 30 ? '-0.04em' : 0, fontVariantNumeric: 'tabular-nums' }}>{s}</span>
                <span className="text-right text-[12px] text-white/55">{note}</span>
              </div>
            ))}
            <p className="mt-3 text-[12px] leading-[1.6] text-white/55">{t('Une seule famille, trois graisses. Les chiffres sont à chasse fixe : le décompte ne fait pas danser l’écran.', 'One family, three weights. Figures are tabular: the countdown does not make the screen dance.')}</p>
          </Block>

          {/* dots */}
          <Block label={t('Les points', 'The dots')}>
            <svg viewBox="0 0 360 120" className="block h-auto w-full max-w-[360px]" aria-hidden>
              {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={14 + i * 24} cy={22} r={i < 6 ? 8 : 5} fill="#fff" fillOpacity={i < 6 ? 0.95 : 0.3} />)}
              <line x1={14 + 5.5 * 24} y1={6} x2={14 + 5.5 * 24} y2={38} stroke={ROSE} strokeWidth={2} />
              {Array.from({ length: 6 }, (_, c) => Array.from({ length: 3 }, (_, r) => <circle key={`${c}-${r}`} cx={20 + c * 22} cy={72 + r * 18 + (c % 2 ? 9 : 0)} r={1.8 + c * 1.05} fill="#fff" fillOpacity={0.3 + c * 0.11} />))}
            </svg>
            <ul className="mt-3 space-y-1 text-[12px] leading-[1.6] text-white/70">
              <li>{t('La piste : 176 points, un tous les 2,3 m de course. Éteint ⌀ 0,25 mm, allumé ⌀ 0,4 mm.', 'The track: 176 dots, one every 2.3 m run. Off ⌀ 0.25 mm, lit ⌀ 0.4 mm.')}</li>
              <li>{t('La trame : un réseau de 0,68 mm dans la courbe côté pouce ; les points grossissent avec l’allure.', 'The pattern: a 0.68 mm grid in the thumb-side bend; the dots grow with pace.')}</li>
              <li>{t('La ligne d’arrivée, côté pouce, en bas : tout part d’elle.', 'The finish line, thumb side, at the bottom: everything starts from it.')}</li>
            </ul>
          </Block>

          {/* vibrations */}
          <Block label={t('Les vibrations', 'The vibrations')}>
            {[
              [<span key="a" className="flex gap-[5px]">{[0, 1, 2].map((i) => <i key={i} className="block h-[8px] w-[8px] rounded-full bg-white" />)}</span>, t('3 courtes', '3 short'), t('ça va changer · 50 m ou 5 s avant', 'about to change · 50 m or 5 s before')],
              [<i key="b" className="block h-[8px] w-[28px] rounded-full bg-white" />, t('1 longue', '1 long'), t('ça change · départ, récup', 'it changes · start, recovery')],
              [<span key="c" className="flex gap-[5px]">{[0, 1].map((i) => <i key={i} className="block h-[8px] w-[8px] rounded-full border border-white" />)}</span>, t('2 rapides', '2 quick'), t('hors cible · si besoin', 'off target · if needed')],
            ].map(([g, a, b], i) => (
              <div key={i} className="grid grid-cols-[52px_80px_1fr] items-center border-b border-white/10 py-2 text-[13px]">
                {g}
                <span>{a}</span>
                <span className="text-white/55">{b}</span>
              </div>
            ))}
            <p className="mt-3 text-[12px] leading-[1.6] text-white/55">{t('Trois formes seulement, toujours doublées par l’écran. Le reste de la séance est silencieux.', 'Three shapes only, always doubled by the screen. The rest of the session is silent.')}</p>
          </Block>
        </div>

        {/* the iPhone, on its own light ground */}
        <div className="mt-[8vh] bg-[#f4f5f6] p-[6%] text-[#0a0a0a] md:p-[4%]">
          <Label>
            <span className="text-black/50">{t('iPhone · composants', 'iPhone · components')}</span>
          </Label>
          <div className="mt-6 grid grid-cols-1 items-start gap-x-[3vw] gap-y-10 md:grid-cols-3">
            <div className="space-y-3">
              <div className="flex h-[48px] items-center justify-center rounded-[12px] bg-[#0a0a0a] text-[15px] font-medium text-white">{t('Envoyer au poignet', 'Send to the wrist')}</div>
              <div className="flex h-[48px] items-center justify-center rounded-[12px] text-[15px] font-medium shadow-[inset_0_0_0_1px_rgba(10,10,10,0.12)]">{t('Modifier la séance', 'Edit the session')}</div>
              <div className="grid grid-cols-3 gap-2">
                {[t('+1 rép.', '+1 rep'), '−5 s', t('+15 s', '+15 s')].map((x) => <span key={x} className="flex h-[38px] items-center justify-center rounded-[10px] text-[13px] shadow-[inset_0_0_0_1px_rgba(10,10,10,0.12)]">{x}</span>)}
              </div>
              <p className="text-[12px] leading-[1.6] text-black/55">{t('Une action noire par écran, une seule. Le reste se dit en contour.', 'One black action per screen, only one. The rest is said in outline.')}</p>
            </div>
            <div className="space-y-3">
              <p className="text-[26px] leading-[1.35] tracking-[-0.02em]">
                <span className="rounded-[6px] bg-[#0a0a0a] px-[6px] text-white">8</span> × <span className="shadow-[inset_0_-2px_0_#0a0a0a]">400 m</span> {t('à', 'at')} <span className="shadow-[inset_0_-2px_0_#0a0a0a]">4:00 /km</span>
              </p>
              <p className="text-[12px] leading-[1.6] text-black/55">{t('La valeur modifiable est soulignée ; la valeur en cours de réglage passe en noir.', 'An editable value is underlined; the value being set turns black.')}</p>
            </div>
            <div className="space-y-3">
              <div className="rounded-[18px] p-4 text-white" style={{ background: 'radial-gradient(ellipse at 42% 40%, #34353a, #6e7075 70%, #9a9b9f)' }}>
                <span className="text-[12px] text-white/75">{t('Séance réussie', 'Session done')}</span>
                <p className="text-[48px] font-light leading-none tracking-[-0.04em]">7<span className="text-[16px]">/8</span></p>
                <span className="mt-3 flex gap-[5px]">
                  {Array.from({ length: 8 }, (_, i) => <i key={i} className="block h-[9px] w-[9px] rounded-full" style={{ background: i === 4 ? 'transparent' : '#fff', boxShadow: i === 4 ? `inset 0 0 0 1.5px ${ROSE}` : 'none' }} />)}
                </span>
              </div>
              <p className="text-[12px] leading-[1.6] text-black/55">{t('Les cartes reprennent la teinte du verre : on reconnaît la manchette dans le téléphone. Le rose ne sert qu’au hors cible.', 'Cards take the tint of the glass: you recognise the cuff in the phone. Rose is only used for off target.')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
