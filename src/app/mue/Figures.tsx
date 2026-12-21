'use client';

import { FT } from '@/components/project/ProjectPage';

type T = <V,>(fr: V, en: V) => V;

const LINE = 'border-[#dcdfe2]';
const HM = 'text-[21px] font-medium leading-[1.2] tracking-[-0.025em] md:text-[clamp(22px,1.3vw,32px)] md:leading-[1.16]';
const RED = '#C22B1F';

/** The four pieces in drop order. Position is the only red one, on the body as on the screens. */
const PIECES = ['Seismo', 'Gas', 'Position', 'Camera'];

/**
 * The body as the product counts it: the same pill as on the stage above (worn pieces, out of four) and, under it,
 * the ground with what has been set down. Drawn from the state, nothing else.
 */
function Count({ worn, ground, t }: { worn: number; ground: number; t: T }) {
  const left = 4 - worn;
  return (
    <div className="mx">
      <div className="glass inline-flex h-[46px] items-center gap-[10px] rounded-full pl-[5px] pr-[12px]">
        <b className="knob !h-[36px] !w-[36px] !text-[12.5px]">{worn}/4</b>
        <span className="flex gap-[6px]" aria-hidden>
          {PIECES.map((p, i) => (
            <i key={p} className="block h-[20px] w-[20px] rounded-full" style={i >= left ? { background: i === 2 ? RED : '#242428' } : { boxShadow: 'inset 0 0 0 1.5px rgba(11,11,12,.16)' }} />
          ))}
        </span>
      </div>
      <div className="relative mt-5 h-[22px] w-[188px] border-b border-[#0a0a0a]/25" aria-hidden>
        {PIECES.map((p, i) =>
          i < ground ? <i key={p} className="absolute bottom-[-6px] block h-[11px] w-[11px] rounded-full" style={{ left: 14 + i * 44, background: i === 2 ? RED : '#242428' }} /> : null
        )}
      </div>
      <p className="sr-only">
        {t(`${worn} pièces sur le corps, ${ground} posées au sol`, `${worn} pieces on the body, ${ground} set down on the ground`)}
      </p>
    </div>
  );
}

/** The model: four stages, who decides in each, and what the body is carrying. */
export function Phases({ t }: { t: T }) {
  const rows = [
    {
      n: t('Préparer', 'Prepare'),
      where: t('À l’observatoire', 'At the observatory'),
      worn: 4,
      ground: 0,
      x: t('L’ingénieur pose quatre stations sur la carte. MUÉ calcule une marche sur le relief et la soumet.', 'The engineer places four stations on the map. MUÉ computes a walk over the relief and submits it.'),
    },
    {
      n: t('Déposer', 'Drop'),
      where: t('Dans la zone fermée', 'Inside the closed zone'),
      worn: 1,
      ground: 3,
      x: t('MUÉ marche et laisse ses pièces une à une. Quand un emplacement ne tient pas, il en propose un autre et attend la réponse.', 'MUÉ walks and leaves its pieces one by one. When a spot does not hold, it proposes another and waits for the answer.'),
    },
    {
      n: t('Veiller', 'Watch'),
      where: t('Les stations, seules', 'The stations, alone'),
      worn: 0,
      ground: 4,
      x: t('Le corps est reparti. L’écran passe à ce que voient les quatre stations.', 'The body has left. The screen turns to what the four stations see.'),
    },
    {
      n: t('Récupérer', 'Retrieve'),
      where: t('Plus tard', 'Later'),
      worn: 4,
      ground: 0,
      x: t('MUÉ refait la marche et reprend ses pièces. Cette étape n’est pas encore dessinée.', 'MUÉ walks the route again and takes its pieces back. This stage is not designed yet.'),
    },
  ];
  return (
    <ol className={`grid grid-cols-1 gap-x-3 gap-y-10 sm:grid-cols-2 lg:grid-cols-4`}>
      {rows.map((r, i) => (
        <li key={r.n} className={`border-t ${LINE} pt-3`}>
          <p className={`${FT} text-black/60`}>
            <span className="tabular-nums text-[#0a0a0a]">0{i + 1}</span> · {r.where}
          </p>
          <p className={`${HM} mt-3`}>{r.n}</p>
          <div className="mt-7">
            <Count worn={r.worn} ground={r.ground} t={t} />
          </div>
          <p className={`${FT} mt-7 max-w-[36ch] text-black/70`}>{r.x}</p>
        </li>
      ))}
    </ol>
  );
}

/** Three decisions that shape everything else, with the option each one ruled out. */
export function Decisions({ t }: { t: T }) {
  const rows = [
    [
      t('Les instruments sont des parties du corps.', 'The instruments are parts of the body.'),
      t('Un robot porteur, avec une soute et un bras pour poser.', 'A carrier robot, with a cargo bay and an arm to set things down.'),
      t('Une pièce portée fait partie de la coque : elle couvre le ventre, le dos ou la tête pendant la marche, et le corps s’allège à chaque dépose. Un bras ajouterait un mécanisme de plus à protéger de la cendre.', 'A worn piece is part of the shell: it covers the belly, the back or the head on the walk, and the body gets lighter with each drop. An arm would add one more mechanism to protect from the ash.'),
    ],
    [
      t('MUÉ propose, l’ingénieur décide.', 'MUÉ proposes, the engineer decides.'),
      t('Un robot qui choisit seul ses emplacements, ou un pilotage pas à pas.', 'A robot that picks its own spots, or step-by-step remote control.'),
      t('Une station mal placée coûte une marche entière. Le choix revient à quelqu’un qui sait ce qu’elle doit voir ; MUÉ apporte la pente, la distance et ce qui reste en vue depuis chaque option.', 'A badly placed station costs a whole walk. The choice belongs to someone who knows what it must see; MUÉ brings the slope, the distance and what stays in sight from each option.'),
    ],
    [
      t('Une seule carte, de la préparation à la veille.', 'One map, from preparation to watch.'),
      t('Un outil pour préparer la mission, un autre pour la suivre.', 'One tool to prepare the mission, another to follow it.'),
      t('L’ingénieur garde les mêmes repères du début à la fin : le relief, la zone fermée, les quatre emplacements. Seul ce que l’écran met en avant change avec l’étape.', 'The engineer keeps the same landmarks from start to finish: the relief, the closed zone, the four spots. Only what the screen brings forward changes with the stage.'),
    ],
  ];
  return (
    <div className={FT}>
      <div className={`hidden grid-cols-8 gap-x-3 border-t ${LINE} pb-2 pt-3 text-black/60 lg:grid`}>
        <span className="col-span-3">{t('Décision', 'Decision')}</span>
        <span className="col-span-2 col-start-4">{t('Ce que j’ai écarté', 'What I ruled out')}</span>
        <span className="col-span-3 col-start-6">{t('Pourquoi', 'Why')}</span>
      </div>
      {rows.map(([d, o, w], i) => (
        <div key={i} className={`grid grid-cols-1 gap-x-3 gap-y-2 border-t ${LINE} py-4 lg:grid-cols-8 md:py-[2.2vh]`}>
          <p className={`${HM} lg:col-span-3 lg:pr-[8%]`}>
            <span className="tabular-nums text-black/60">{i + 1}</span> {d}
          </p>
          <p className="text-black/60 max-lg:mt-1 lg:col-span-2 lg:col-start-4 lg:pr-4">
            <span className="lg:hidden">{t('Écarté : ', 'Ruled out: ')}</span>
            {o}
          </p>
          <p className="lg:col-span-3 lg:col-start-6 md:max-w-[46ch]">{w}</p>
        </div>
      ))}
    </div>
  );
}

const LIGHT = [
  ['#FFFFFF', t2('Page', 'Page')],
  ['#F1F1F3', t2('Puce', 'Chip')],
  ['#B1B1B3', t2('Gris clair', 'Light grey')],
  ['#7B7B7F', t2('Gris', 'Grey')],
  ['#373739', t2('Texte', 'Text')],
  ['#111113', t2('Encre', 'Ink')],
  ['#C22B1F', t2('Rouge', 'Red')],
] as const;
const DARK = [
  ['#0B0B0D', t2('Fond', 'Ground')],
  ['#1A1A1E', t2('Carte', 'Card')],
  ['#64646A', t2('Gris foncé', 'Dark grey')],
  ['#9A9AA0', t2('Gris', 'Grey')],
  ['#F1F1F3', t2('Encre', 'Ink')],
  ['#E2402D', t2('Rouge', 'Red')],
] as const;
function t2(fr: string, en: string) {
  return { fr, en };
}

function Swatches({ list, dark, t }: { list: readonly (readonly [string, { fr: string; en: string }])[]; dark?: boolean; t: T }) {
  return (
    <div className="grid grid-cols-4 gap-x-2 gap-y-4 sm:grid-cols-7">
      {list.map(([hex, n]) => (
        <div key={hex}>
          <i className="block aspect-square w-full rounded-full" style={{ background: hex, boxShadow: `inset 0 0 0 1px ${dark ? 'rgba(255,255,255,.12)' : 'rgba(11,11,12,.1)'}` }} />
          <p className={`mt-2 text-[12px] leading-[1.35] ${dark ? 'text-white/85' : 'text-[#0a0a0a]'}`}>{t(n.fr, n.en)}</p>
          <p className={`text-[11px] tabular-nums ${dark ? 'text-white/45' : 'text-black/50'}`}>{hex}</p>
        </div>
      ))}
    </div>
  );
}

/**
 * The system, as it is built: the same type everywhere, two grounds, one red, and the components of the launch page drawn live
 * with its own styles. The mission screen's parts are shown as they are on the screen.
 */
export function System({ t, panel }: { t: T; panel: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-12">
      {/* the light ground: the launch page, its greys and its glass */}
      <div className="mx relative overflow-hidden rounded-[28px] bg-[#f4f5f5] p-5 md:p-8 lg:col-span-7">
        <p className="text-[12.5px] text-[#7B7B7F]" style={{ fontFamily: 'var(--sans)' }}>
          {t('Le fond clair · la page de lancement, la carte, les planches', 'The light ground · the launch page, the map, the plates')}
        </p>
        <p className="mt-6 text-[clamp(56px,7vw,112px)] leading-[0.9] text-[#111113]" style={{ fontFamily: 'var(--sans)', fontWeight: 800, fontStretch: '116%', letterSpacing: '.06em' }}>
          MUÉ
        </p>
        <p className="mt-4 max-w-[40ch] text-[14px] leading-[1.5] text-[#373739]" style={{ fontFamily: 'var(--sans)' }}>
          {t('Archivo, une seule famille : le nom en 800, élargi ; l’interface entre 400 et 600.', 'Archivo, a single family: the name in 800, widened; the interface between 400 and 600.')}
        </p>
        <div className="mt-8">
          <Swatches list={LIGHT} t={t} />
        </div>
        <div className="mt-9 flex flex-wrap items-center gap-3" style={{ fontFamily: 'var(--sans)' }} aria-hidden>
          <span className="glass inline-flex h-[56px] items-center rounded-full px-[6px]">
            <b className="knob">1/4</b>
            <span className="px-3 text-[13px] text-[#B1B1B3]">{t('sur le corps', 'on the body')}</span>
            <i className="mr-[6px] block h-[44px] w-[44px] rounded-full" style={{ boxShadow: 'inset 0 0 0 1px rgba(11,11,12,.1)' }} />
          </span>
          <span className="glass inline-flex h-[36px] items-center gap-[10px] rounded-full pl-[5px] pr-[15px] text-[13px]">
            <b className="grid h-[26px] min-w-[44px] place-items-center rounded-full bg-white px-[9px] font-semibold tabular-nums shadow-[0_0_0_1px_rgba(11,11,12,.07),0_4px_10px_-3px_rgba(11,11,12,.3)]">34 cm</b>
            {t('Le tambour du ventre, au-dessus du sol', 'Belly drum, above the ground')}
          </span>
          <span className="chip">{t('Dépose 1 sur 4 · Seismo', 'Drop 1 of 4 · Seismo')}</span>
          <span className="chip red">Position</span>
        </div>
        <div className="mt-4 flex max-w-[420px] rounded-full bg-[#F1F1F3] p-1 text-[13px] font-[550]" style={{ fontFamily: 'var(--sans)' }} aria-hidden>
          <span className="flex h-[40px] flex-1 items-center justify-center gap-2 rounded-full bg-white text-[#111113] shadow-[0_0_0_1px_rgba(11,11,12,.07),0_4px_10px_-3px_rgba(11,11,12,.3)]">
            {t('Prévu', 'Planned')}
            <span className="font-normal opacity-60">{t('pente 36°', '36° slope')}</span>
          </span>
          <span className="flex h-[40px] flex-1 items-center justify-center gap-2 text-[#7B7B7F]">
            {t('Proposé', 'Proposed')}
            <span className="font-normal opacity-60">{t('pente 13°', '13° slope')}</span>
          </span>
        </div>
      </div>

      {/* the dark ground: the mission screen, as it is */}
      <div className="relative overflow-hidden rounded-[28px] bg-[#0b0b0d] p-5 md:p-8 lg:col-span-5">
        <p className="text-[12.5px] text-white/50">{t('Le fond sombre · l’écran de mission', 'The dark ground · the mission screen')}</p>
        <div className="mt-6">
          <Swatches list={DARK} dark t={t} />
        </div>
        <div className="mt-8 lg:mt-12">{panel}</div>
      </div>
    </div>
  );
}
