'use client';

import { useT } from '@/components/i18n';
import { Presence } from '@/components/project/DesignSystem';
import './proto.css';

type T = <V,>(fr: V, en: V) => V;

const P = { paper: '#ffffff', ink: '#121212', grey: '#6c7176', line: '#e5e7e9', off: '#d8dbde', warn: '#c9461f' };
const FT = 'text-[14px] leading-[1.6] md:text-[13px]';
const GM = { fontFamily: 'PXGM, ui-monospace, monospace' } as const;
const NR = { fontFamily: 'PXNR, Georgia, serif', letterSpacing: '-0.015em' } as const;
const G = 'grid grid-cols-1 gap-x-3 lg:grid-cols-12';

/** A 5 × 5 grid where the number of lit dots says how much of a screen the colour takes. */
function Dose({ n, color }: { n: number; color: string }) {
  const pale = color === P.paper || color === '#f4f5f6';
  return (
    <div aria-hidden className="grid w-fit grid-cols-5 gap-[5px]">
      {Array.from({ length: 25 }).map((_, i) => (
        <span key={i} className="block h-[7px] w-[7px] rounded-full" style={{ background: i < n ? color : 'transparent', boxShadow: i < n && !pale ? undefined : `inset 0 0 0 1px ${P.off}` }} />
      ))}
    </div>
  );
}

/**
 * The system, set on the page itself: no sheet, no frame, no rule. Six colours on the six columns the close-ups stand on
 * above; three typefaces and three families of components on the page's axis.
 */
export function SystemSheet() {
  const t = useT() as T;
  const colours = [
    { name: t('Blanc', 'White'), hex: P.paper, n: 25, role: t('Fond des écrans', 'Screen background') },
    { name: t('Panneau', 'Panel'), hex: '#f4f5f6', n: 8, role: t('Le contexte, à droite', 'Context, on the right') },
    { name: t('Encre', 'Ink'), hex: P.ink, n: 9, role: t('Texte, action principale', 'Text, primary action') },
    { name: t('Gris', 'Grey'), hex: P.grey, n: 6, role: t('Ce qui est secondaire', 'What is secondary') },
    { name: t('Filet', 'Hairline'), hex: P.line, n: 4, role: t('Séparer sans encadrer', 'Separate without boxing') },
    { name: t('Alerte', 'Alert'), hex: P.warn, n: 1, role: t('L’irréversible et la pause, une fois par écran', 'The irreversible and the pause, once per screen') },
  ];
  const levels = [t('Observer', 'Observe'), t('Proposer', 'Propose'), t('Agir, puis prévenir', 'Act, then tell'), t('Agir seul', 'Act alone')];
  const meta = 'flex justify-between text-[11px]';
  return (
    <div className={FT} style={{ color: P.ink }}>
      {/* colour: each one a dose */}
      <p className="text-black/60">{t('Six couleurs. Le nombre de points dit la place que chacune prend.', 'Six colours. The number of dots says how much room each one takes.')}</p>
      <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 lg:mt-[4svh] lg:grid-cols-6">
        {colours.map((c, i) => (
          <div key={c.hex} className="pr-4">
            <Dose n={c.n} color={c.hex} />
            <p className="mt-5 font-medium" style={i === 5 ? { color: P.warn } : undefined}>{c.name}</p>
            <p className="text-[11px]" style={{ ...GM, color: P.grey }}>{c.hex}</p>
            <p className="mt-1 text-black/60">{c.role}</p>
          </div>
        ))}
      </div>

      {/* type: three families, each set in itself */}
      <div className={`${G} gap-y-10 pt-16 lg:pt-[10svh]`}>
        <div className="lg:col-span-6 lg:pr-[12%]">
          <p className={meta} style={{ ...GM, color: P.grey }}><span>Newsreader 400</span><span>40 / 1.08</span></p>
          <p className="mt-5 text-[26px] leading-[1.1] md:text-[clamp(30px,2.05vw,46px)] md:leading-[1.08]" style={NR}>{t('Réserver Paris → Lyon, jeudi 7\u00a0h\u00a056.', 'Book Paris → Lyon, Thursday\u00a07:56.')}</p>
          <p className="mt-4 text-black/60">{t('Pour ce que Proxy va faire, ou te demande. Toujours une phrase.', 'For what Proxy is about to do, or asks you. Always a sentence.')}</p>
        </div>
        <div className="lg:col-span-3 lg:col-start-7 lg:pr-6">
          <p className={meta} style={{ ...GM, color: P.grey }}><span>General Sans</span><span>14 / 1.45</span></p>
          <p className="mt-5 text-[15px] leading-[1.45]">{t('Payer 89 € avec ta carte pro.', 'Pay €89 with your work card.')}</p>
          <p className="text-[15px] leading-[1.45]" style={{ color: P.grey }}>{t('Réversible jusqu’au départ', 'Reversible until departure')}</p>
          <p className="mt-4 text-black/60">{t('L’interface et les étapes.', 'Interface and steps.')}</p>
        </div>
        <div className="lg:col-span-3 lg:col-start-10 lg:pr-6">
          <p className={meta} style={{ ...GM, color: P.grey }}><span>Geist Mono</span><span>11</span></p>
          <p className="mt-5 text-[13px] leading-[1.9]" style={GM}>10:41 · 89 €<br />142 € / 300 €<br />•••• 4417</p>
          <p className="mt-4 text-black/60">{t('Heures, montants, traces. Ce qu’on vérifie.', 'Times, amounts, traces. What you check.')}</p>
        </div>
      </div>

      {/* components: actions, autonomy, presence */}
      <div className={`${G} gap-y-10 pt-16 lg:pt-[10svh]`}>
        <div className="lg:col-span-6 lg:pr-[12%]">
          <p className="text-black/60">{t('Actions', 'Actions')}</p>
          <div className="mt-5 flex flex-wrap gap-2 text-[13px]">
            <span className="px-4 py-[10px] font-medium" style={{ background: P.ink, color: P.paper }}>{t('Valider', 'Approve')}</span>
            <span className="px-4 py-[10px]" style={{ boxShadow: `inset 0 0 0 1px ${P.ink}` }}>{t('Modifier', 'Edit')}</span>
            <span className="px-4 py-[10px]" style={{ boxShadow: `inset 0 0 0 1px ${P.line}` }}>{t('Refuser', 'Decline')}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-[12px]">
            <span className="px-2 py-[3px]" style={{ boxShadow: `inset 0 0 0 1px ${P.line}`, color: P.grey }}>{t('Agenda', 'Calendar')}</span>
            <span className="px-2 py-[3px]" style={{ background: P.ink, color: P.paper }}>{t('Tout', 'All')}</span>
            <span className="px-2 py-[3px]" style={{ boxShadow: `inset 0 0 0 1px ${P.warn}`, color: P.warn }}>{t('Irréversible', 'Irreversible')}</span>
          </div>
          <p className="mt-4 text-black/60">{t('Trois poids : plein, filet noir, filet clair. Le refus n’est jamais rouge.', 'Three weights: filled, black hairline, light hairline. Declining is never red.')}</p>
        </div>
        <div className="lg:col-span-3 lg:col-start-7 lg:pr-6">
          <p className="text-black/60">{t('Autonomie', 'Autonomy')}</p>
          <div className="mt-5 space-y-3">
            {levels.map((l, i) => (
              <div key={l} className="grid grid-cols-[1fr_96px] items-center gap-4">
                <span>{l}</span>
                <span aria-hidden className="flex gap-[3px]">
                  {[0, 1, 2, 3].map((j) => (
                    <span key={j} className="h-[5px] flex-1" style={{ background: j <= i ? P.ink : P.line }} />
                  ))}
                </span>
              </div>
            ))}
            <div className="grid grid-cols-[1fr_96px] items-center gap-4">
              <span style={{ color: P.grey }}>{t('Suggéré', 'Suggested')}</span>
              <span aria-hidden className="h-[5px]" style={{ background: `repeating-linear-gradient(90deg, ${P.grey} 0 2px, transparent 2px 5px)` }} />
            </div>
          </div>
        </div>
        <div className="lg:col-span-3 lg:col-start-10 lg:pr-6">
          <p className="text-black/60">{t('Présence', 'Presence')}</p>
          <div className="mt-5 flex gap-8">
            {(['work', 'wait', 'stop'] as const).map((k) => (
              <div key={k} className="space-y-3">
                <Presence k={k} size={7} />
                <span className="block text-[12px]" style={{ color: k === 'stop' ? P.warn : P.grey }}>{k === 'work' ? t('travaille', 'working') : k === 'wait' ? t('attend', 'waiting') : t('arrêté', 'stopped')}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-black/60">{t('Le seul élément animé. Toujours accompagné d’une phrase.', 'The only animated element. Always comes with a sentence.')}</p>
        </div>
      </div>
    </div>
  );
}
