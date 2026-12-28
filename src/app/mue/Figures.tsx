'use client';

import { FT } from '@/components/project/ProjectPage';

type T = <V,>(fr: V, en: V) => V;

/* The grammar of the page (see page.tsx): twelve columns, the running text on the seventh and the tenth, nothing ruled or boxed. */
const G = 'grid grid-cols-1 gap-x-3 lg:grid-cols-12';
const T7 = 'lg:col-span-3 lg:col-start-7';
const T10 = 'lg:col-span-3 lg:col-start-10';
const READ = 'text-[19px] font-medium leading-[1.3] tracking-[-0.02em] [text-wrap:pretty] md:text-[clamp(19px,1.5vw,26px)]';
const RED = '#C22B1F';

/**
 * A table of the study, without rules: what is named stands on the left half at reading size, its two columns of text on
 * the axis of the page. On a phone each cell carries the name of its column.
 */
export function Rows({ head, rows, sep, mute }: { head: [string, string, string]; rows: { k: React.ReactNode; a: React.ReactNode; b: React.ReactNode }[]; sep: string; mute?: 'a' | 'b' }) {
  const tone = (c: 'a' | 'b') => (mute === c ? 'text-black/60' : mute ? 'text-[#0a0a0a]' : 'text-black/70');
  return (
    <div className={`${FT} pt-12 lg:pt-[8svh]`}>
      <div className={`${G} hidden pb-3 text-black/60 lg:grid`}>
        <span className="lg:col-span-6">{head[0]}</span>
        <span className={T7}>{head[1]}</span>
        <span className={T10}>{head[2]}</span>
      </div>
      {rows.map((r, i) => (
        <div key={i} className={`${G} gap-y-2 py-5 lg:py-[2.4svh]`}>
          <p className={`${READ} max-w-[26ch] text-[#0a0a0a] lg:col-span-6`}>{r.k}</p>
          <p className={`max-w-[440px] lg:pr-6 ${tone('a')} ${T7}`}>
            <span className="text-black/60 lg:hidden">
              {head[1]}
              {sep}
            </span>
            {r.a}
          </p>
          <p className={`max-w-[440px] lg:pr-6 ${tone('b')} ${T10}`}>
            <span className="text-black/60 lg:hidden">
              {head[2]}
              {sep}
            </span>
            {r.b}
          </p>
        </div>
      ))}
    </div>
  );
}

/** The four pieces in drop order. Position is the only red one, on the body as on the screens. */
const PIECES = ['Seismo', 'Gas', 'Position', 'Camera'];

/**
 * The body as the product counts it: the same pill as on the stage above (worn pieces, out of four) and, under it,
 * the ground with what has been set down. Drawn from the state, nothing else.
 */
function Count({ worn, ground, t }: { worn: number; ground: number; t: T }) {
  const left = 4 - worn;
  return (
    <div>
      <p className="flex items-center gap-[12px] text-[13px] leading-none" aria-hidden>
        <b className="font-semibold tabular-nums">{worn}/4</b>
        <span className="flex gap-[6px]">
          {PIECES.map((p, i) => (
            <i key={p} className="block h-[11px] w-[11px] rounded-full" style={i >= left ? { background: i === 2 ? RED : '#111113' } : { boxShadow: 'inset 0 0 0 1px rgba(11,11,12,.3)' }} />
          ))}
        </span>
      </p>
      <div className="relative mt-6 h-[14px] w-[188px] border-b border-[#0a0a0a]/25" aria-hidden>
        {PIECES.map((p, i) =>
          i < ground ? <i key={p} className="absolute bottom-[-6px] block h-[11px] w-[11px] rounded-full" style={{ left: 14 + i * 44, background: i === 2 ? RED : '#111113' }} /> : null
        )}
      </div>
      <p className="sr-only">
        {t(`${worn} pièce${worn > 1 ? 's' : ''} sur le corps, ${ground} posée${ground > 1 ? 's' : ''} au sol`, `${worn} piece${worn === 1 ? '' : 's'} on the body, ${ground} set down on the ground`)}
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
      x: t('L’ingénieur place quatre stations sur la carte. MUÉ calcule la marche sur le relief et la soumet à validation.', 'The engineer places four stations on the map. MUÉ computes the walk over the relief and submits it for approval.'),
    },
    {
      n: t('Déposer', 'Drop'),
      where: t('Dans la zone fermée', 'Inside the closed zone'),
      worn: 1,
      ground: 3,
      x: t('MUÉ dépose ses pièces une à une. Si un emplacement pose problème, il en propose un autre et attend la décision.', 'MUÉ sets its pieces down one by one. If a spot is a problem, it proposes another and waits for the decision.'),
    },
    {
      n: t('Veiller', 'Watch'),
      where: t('Stations en place', 'Stations in place'),
      worn: 0,
      ground: 4,
      x: t('MUÉ est reparti. L’ingénieur suit les quatre stations depuis l’observatoire.', 'MUÉ has left. The engineer follows the four stations from the observatory.'),
    },
    {
      n: t('Récupérer', 'Retrieve'),
      where: t('Plus tard', 'Later'),
      worn: 4,
      ground: 0,
      x: t('MUÉ revient reprendre ses pièces. Il propose un ordre de reprise et l’ingénieur décide.', 'MUÉ comes back for its pieces. It proposes a pick-up order and the engineer decides.'),
    },
  ];
  return (
    <ol className="grid grid-cols-1 gap-x-3 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
      {rows.map((r) => (
        <li key={r.n}>
          <p className={READ}>{r.n}</p>
          <p className={`${FT} mt-1 text-black/60`}>{r.where}</p>
          <div className="mt-8">
            <Count worn={r.worn} ground={r.ground} t={t} />
          </div>
          <p className={`${FT} mt-8 max-w-[36ch] text-black/70 lg:pr-4`}>{r.x}</p>
        </li>
      ))}
    </ol>
  );
}

/** Three decisions that shape everything else, with the option each one ruled out. */
export function Decisions({ t }: { t: T }) {
  const rows = [
    [
      t('Intégrer les instruments au corps.', 'Build the instruments into the body.'),
      t('Un robot porteur, avec une soute et un bras pour poser.', 'A carrier robot, with a cargo bay and an arm to set things down.'),
      t('Une pièce portée fait partie de la coque : elle couvre le ventre, le dos ou la tête pendant la marche, et le robot s’allège à chaque dépose. Un bras ajouterait un mécanisme à protéger de la cendre.', 'A worn piece is part of the shell: it covers the belly, the back or the head during the walk, and the robot gets lighter with each drop. An arm would add a mechanism to protect from the ash.'),
    ],
    [
      t('Laisser la décision à l’ingénieur.', 'Leave the decision to the engineer.'),
      t('Un robot qui choisit seul ses emplacements, ou un pilotage pas à pas.', 'A robot that picks its own spots, or step-by-step remote control.'),
      t('Une station mal placée oblige à refaire une marche entière. Le choix revient à la personne qui sait ce que la station doit observer. MUÉ fournit la pente, la distance et la visibilité de chaque option.', 'A badly placed station means walking a whole route again. The choice belongs to the person who knows what the station has to observe. MUÉ provides the slope, the distance and the visibility of each option.'),
    ],
    [
      t('Garder une seule carte, de la préparation à la veille.', 'Keep a single map, from preparation to watch.'),
      t('Un outil pour préparer la mission, un autre pour la suivre.', 'One tool to prepare the mission, another to follow it.'),
      t('L’ingénieur garde les mêmes repères pendant toute la mission : le relief, la zone fermée et les quatre emplacements. Seules les informations mises en avant changent selon l’étape.', 'The engineer keeps the same landmarks throughout the mission: the relief, the closed zone and the four spots. Only the information brought forward changes with the stage.'),
    ],
  ];
  return (
    <Rows
      sep={t(' : ', ': ')}
      head={[t('Décision', 'Decision'), t('Option écartée', 'Option ruled out'), t('Raison', 'Reason')]}
      mute="a"
      rows={rows.map(([d, o, w]) => ({ k: d, a: o, b: w }))}
    />
  );
}

/**
 * Each tone with the share of the surface it covers, measured pixel by pixel (every pixel counts for the nearest tone):
 * the light ground on this page in gallery reading, screen by screen at 1440 × 900, with its images, films, 3D views and the
 * grounds they sit on hidden; the dark ground on the four mission screens. The light shares follow the page: measure them
 * again whenever its composition or its text changes.
 */
type Tone = readonly [hex: string, name: { fr: string; en: string }, share: number];
const LIGHT: readonly Tone[] = [
  ['#FFFFFF', t2('Page', 'Page'), 98.67],
  ['#F1F1F3', t2('Gris pâle', 'Pale grey'), 0.39],
  ['#B1B1B3', t2('Gris clair', 'Light grey'), 0.36],
  ['#7B7B7F', t2('Gris', 'Grey'), 0.29],
  ['#373739', t2('Texte', 'Text'), 0.12],
  ['#111113', t2('Encre', 'Ink'), 0.17],
  ['#C22B1F', t2('Rouge', 'Red'), 0.002],
];
const DARK: readonly Tone[] = [
  ['#0B0B0D', t2('Fond', 'Ground'), 29.01],
  ['#1A1A1E', t2('Carte', 'Card'), 52.63],
  ['#64646A', t2('Gris foncé', 'Dark grey'), 9.22],
  ['#9A9AA0', t2('Gris', 'Grey'), 3.82],
  ['#F1F1F3', t2('Encre', 'Ink'), 4.86],
  ['#E2402D', t2('Rouge', 'Red'), 0.47],
];
function t2(fr: string, en: string) {
  return { fr, en };
}

/** Widths along the strip, in %: the measured shares, with the thinnest bands widened to `min` so they stay visible. */
function lay(list: readonly Tone[], min: number) {
  const w = list.map((x) => Math.max(x[2], min));
  const sum = w.reduce((a, b) => a + b, 0);
  let at = 0;
  return w.map((v) => {
    const width = (v / sum) * 100;
    const band = { width, mid: at + width / 2 };
    at += width;
    return band;
  });
}

function share(v: number, t: T) {
  if (v < 0.1) return t('< 0,1\u00a0%', '< 0.1%');
  const s = v.toFixed(1);
  return t(`${s.replace('.', ',')}\u00a0%`, `${s}%`);
}

const ROW = 22;
const GAP = 14;

/**
 * The palette as the screens use it: one strip, each tone as wide as the surface it covers. The two widest carry their
 * name inside; the others hang theirs off a leader line, from left to right, so no line ever crosses a label.
 */
function Strip({ list, dark, source, t }: { list: readonly Tone[]; dark?: boolean; source: string; t: T }) {
  const phone = lay(list, 2.2);
  const wide = lay(list, 0.8);
  const at = (i: number, k: 'width' | 'mid') => ({ '--pm': `${phone[i][k]}%`, '--pd': `${wide[i][k]}%` }) as React.CSSProperties;
  const hung = list.map((x, i) => ({ x, i })).filter(({ x }) => x[2] < 20);
  const ink = dark ? 'text-white/90' : 'text-[#111113]';
  const mute = dark ? 'text-white/50' : 'text-black/50';
  const rule = dark ? 'rgba(255,255,255,.3)' : 'rgba(11,11,12,.3)';
  const seam = dark ? 'rgba(255,255,255,.09)' : 'rgba(11,11,12,.09)';
  const red = dark ? 'text-[#E2402D]' : 'text-[#C22B1F]';
  return (
    <figure>
      <figcaption className={`text-[12px] leading-[1.4] ${mute}`}>{source}</figcaption>
      <div className="mt-3 flex h-[96px] md:h-[118px]" aria-hidden style={{ boxShadow: `0 0 0 1px ${dark ? 'rgba(255,255,255,.14)' : 'rgba(11,11,12,.12)'}` }}>
        {list.map(([hex, n, p], i) => (
          <div key={hex} className="nuance relative h-full flex-none" style={{ ...at(i, 'width'), width: 'var(--p)', background: hex, boxShadow: i && p >= 5 ? `inset 1px 0 0 ${seam}` : undefined }}>
            {p >= 20 && (
              <div className="absolute inset-0 flex flex-col justify-between p-3 md:p-[14px]">
                <p className={`text-[12.5px] font-medium leading-[1.3] ${ink}`}>
                  {t(n.fr, n.en)}
                  <span className={`block text-[11px] font-normal tabular-nums ${mute}`}>{hex}</span>
                </p>
                <p className={`text-[26px] font-medium leading-none tracking-[-0.04em] tabular-nums md:text-[clamp(26px,2.2vw,38px)] ${ink}`}>{share(p, t)}</p>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="relative" style={{ height: GAP + hung.length * ROW }} aria-hidden>
        {hung.map(({ x: [hex, n, p], i }, r) => {
          const y = GAP + r * ROW + ROW / 2;
          const isRed = n.en === 'Red';
          return (
            <div key={hex}>
              <i className="nuance absolute top-0 block w-px" style={{ ...at(i, 'mid'), left: 'var(--p)', height: y, background: rule }} />
              <i className="nuance absolute block h-px w-[10px]" style={{ ...at(i, 'mid'), left: 'calc(var(--p) - 10px)', top: y, background: rule }} />
              <span className="nuance absolute -translate-y-1/2 whitespace-nowrap text-[12px] leading-none" style={{ ...at(i, 'mid'), right: 'calc(100% - var(--p) + 15px)', top: y }}>
                <span className={isRed ? red : ink}>{t(n.fr, n.en)}</span>
                <span className={`ml-2 tabular-nums ${mute}`}>{hex}</span>
                <span className={`ml-2 tabular-nums ${isRed ? red : ink}`}>{share(p, t)}</span>
              </span>
            </div>
          );
        })}
      </div>
      <ul className="sr-only">
        {list.map(([hex, n, p]) => (
          <li key={hex}>{`${t(n.fr, n.en)} ${hex} : ${share(p, t)}`}</li>
        ))}
      </ul>
    </figure>
  );
}

/**
 * The system, as it is built: the same type everywhere, two grounds, one red, and the components of the launch page drawn live
 * with its own styles. The mission screen's parts are shown as they are on the screen.
 */
export function System({ t, panel }: { t: T; panel: React.ReactNode }) {
  const word = { fontFamily: 'var(--sans)' } as const;
  return (
    <div className={`${G} items-stretch gap-y-10`}>
      {/* the light ground: the page itself, its type, its greys and the three things it writes over the body */}
      <div className="mx lg:col-span-6 lg:pr-[10%]">
        <p className="text-[clamp(56px,7vw,112px)] leading-[0.9] text-[#111113]" style={{ ...word, fontWeight: 800, fontStretch: '116%', letterSpacing: '.06em' }}>
          MUÉ
        </p>
        <p className={`${FT} mt-5 max-w-[40ch] text-black/70`}>
          {t('Archivo, une seule famille. Le nom est composé en graisse 800, élargi ; l’interface utilise les graisses 400 à 600.', 'Archivo, a single family. The name is set in weight 800, widened; the interface uses weights 400 to 600.')}
        </p>
        <div className="mt-10 lg:mt-[7svh]">
          <Strip list={LIGHT} t={t} source={t('Part de chaque teinte sur cette page, hors images', 'Share of each tone on this page, images excluded')} />
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-9 gap-y-4 text-[13px] leading-none text-[#111113]" style={word} aria-hidden>
          <span className="inline-flex items-center gap-[7px]">
            <b className="font-semibold tabular-nums">1/4</b>
            <span className="text-[#7B7B7F]">{t('sur le corps', 'on the body')}</span>
          </span>
          <span className="inline-flex items-center gap-[8px]">
            <b className="font-semibold tabular-nums">34 cm</b>
            {t('Le tambour du ventre, au-dessus du sol', 'Belly drum, above the ground')}
          </span>
          <span className="inline-flex items-center gap-[22px] font-[550]">
            <span className="inline-flex items-center gap-2">
              <i className="block h-[7px] w-[7px] rounded-full bg-[#111113]" />
              {t('Prévu', 'Planned')}
              <span className="font-normal opacity-60">{t('pente 36°', '36° slope')}</span>
            </span>
            <span className="inline-flex items-center gap-2 text-[#7B7B7F]">
              <i className="block h-[7px] w-[7px] rounded-full" style={{ boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.3)' }} />
              {t('Proposé', 'Proposed')}
              <span className="font-normal opacity-60">{t('pente 13°', '13° slope')}</span>
            </span>
          </span>
        </div>
      </div>

      {/* the dark ground: the mission screen, as it is */}
      <div className="bg-[#0b0b0d] p-5 md:p-8 lg:col-span-6 lg:col-start-7">
        <Strip list={DARK} dark t={t} source={t('Part de chaque teinte sur les quatre écrans de mission', 'Share of each tone on the four mission screens')} />
        <div className="mt-8 lg:mt-12">{panel}</div>
      </div>
    </div>
  );
}
