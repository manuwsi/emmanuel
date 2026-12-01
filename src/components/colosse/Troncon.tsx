'use client';

import { useT } from '@/components/i18n';

/**
 * Planche 00 — the stretch, at true scale (24 px per metre both ways, no exaggeration): the street and its buildings in
 * elevation, the school on its piles, the ground in its own matter, the existing metro crossed, the water table, the
 * lined tunnel and its back-up train, the TBM in section with its parts, and 31,6 m ahead of the wheel, 2,1 m above
 * the crown, under the school, the void: the only red. A plate of a drawing set, the whole width of the page.
 */
const S = 24;
const Y0 = 540;                  // the street
const y = (m: number) => Y0 + m * S;
const AX = y(22);                // the tunnel axis, −22 m
const R = 5 * S;                 // the bore radius, 5 m
const XF = 900;                  // the face of the wheel
const XV = XF + 31.6 * S;        // the void, 31,6 m ahead
const W = 2400;
const MONO = { fontFamily: 'DSGM, ui-monospace, monospace' } as const;
const RED = '#e3382a';

export default function Troncon({ className = '' }: { className?: string }) {
  const t = useT();
  const crown = AX - R;
  const invert = AX + R;
  const blds: [number, number, number][] = [
    [40, 150, 15], [200, 120, 18], [330, 170, 12], [510, 130, 16], [650, 150, 15], [810, 120, 18], [940, 160, 12], [1110, 140, 16], [1260, 120, 15], [1390, 100, 12], [2000, 150, 16], [2160, 130, 18], [2300, 60, 15],
  ];
  const rings = [] as number[];
  for (let x = 640 - 48; x > 40; x -= 48) rings.push(x);
  const gantries = [0, 1, 2, 3].map((i) => 600 - 12 - i * 136);
  return (
    <svg viewBox={`0 0 ${W} 1400`} className={`block h-auto w-full ${className}`} role="img" aria-label={t('Planche : coupe du tronçon à l’échelle réelle. La rue et ses immeubles, l’école sur ses pieux, les couches de sol, le métro existant, la nappe, le tunnel revêtu et son train, le tunnelier en coupe, et 31,6 mètres devant la roue, sous l’école, le vide en rouge', 'Plate: section of the stretch at true scale. The street and its buildings, the school on its piles, the ground layers, the existing metro, the water table, the lined tunnel and its train, the TBM in section, and 31.6 metres ahead of the wheel, under the school, the void in red')} style={MONO}>
      <defs>
        <pattern id="tr-seg" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="currentColor" fillOpacity=".7" /><line x1="0" y1="0" x2="0" y2="5" stroke="var(--paper, #fff)" strokeWidth="1.2" /></pattern>
        <pattern id="tr-argi" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="currentColor" strokeOpacity=".35" strokeWidth=".9" /></pattern>
        <pattern id="tr-void" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="6" stroke={RED} strokeWidth="1.3" /></pattern>
        <pattern id="tr-soil" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" fillOpacity=".5" /><circle cx="5.5" cy="5" r=".7" fill="currentColor" fillOpacity=".35" /></pattern>
        <pattern id="tr-win" width="12" height={3 * S} patternUnits="userSpaceOnUse"><line x1="0" y1={3 * S - 0.5} x2="12" y2={3 * S - 0.5} stroke="currentColor" strokeOpacity=".16" strokeWidth=".8" /></pattern>
        <clipPath id="tr-ground"><rect x="40" y={Y0} width={W - 80} height={31 * S} /></clipPath>
      </defs>

      {/* the frame and the title line */}
      <text x="40" y="24" fontSize="14" letterSpacing="1.4" fill="currentColor" fillOpacity=".6" dy="0.35em">COLOSSE · {t('PLANCHE 00 · LE TRONÇON, À L’ÉCHELLE RÉELLE', 'PLATE 00 · THE STRETCH, AT TRUE SCALE')}</text>
      <text x={W - 40} y="24" fontSize="14" letterSpacing="1.4" fill="currentColor" fillOpacity=".6" dy="0.35em" textAnchor="end">PK 3+285 → 3+381</text>

      {/* the buildings, in elevation, floors every 3 m; the school, low and wide, on its piles */}
      {blds.map(([x, w, h], i) => (
        <g key={i}>
          <rect x={x} y={Y0 - h * S} width={w} height={h * S} fill="url(#tr-win)" />
          <rect x={x} y={Y0 - h * S} width={w} height={h * S} fill="none" stroke="currentColor" strokeOpacity=".5" strokeWidth="1.1" />
          <line x1={x + w / 2} x2={x + w / 2} y1={Y0} y2={Y0 + 3 * S} stroke="currentColor" strokeOpacity=".28" strokeDasharray="4 4" />
        </g>
      ))}
      <rect x="1500" y={Y0 - 10 * S} width="460" height={10 * S} fill="var(--paper, #fff)" stroke="currentColor" strokeWidth="2" />
      {Array.from({ length: 3 }, (_, i) => <line key={i} x1="1500" x2="1960" y1={Y0 - (i + 1) * 3 * S} y2={Y0 - (i + 1) * 3 * S} stroke="currentColor" strokeOpacity=".25" />)}
      <text x="1500" y={Y0 - 10 * S - 22} fontSize="15" letterSpacing="1.6" fill="currentColor" dy="0.35em">{t('ÉCOLE DU 14', 'SCHOOL No. 14')}</text>
      {/* a person on the pavement, 1,8 m */}
      <g fill="currentColor"><circle cx="1470" cy={Y0 - 1.62 * S} r="4" /><rect x="1466" y={Y0 - 1.45 * S} width="8" height={1.45 * S} /></g>

      {/* the ground: its own matter, the limits between layers, the names */}
      <g clipPath="url(#tr-ground)">
        <image href="/colosse/v2/strates-large.jpg" x="40" y={Y0} width="2360" height={27.8 * S} preserveAspectRatio="none" />
        <rect x="40" y={y(27.8)} width={W} height={3.2 * S} fill="var(--paper, #fff)" />
        <rect x="40" y={y(27.8)} width={W} height={3.2 * S} fill="url(#tr-argi)" />
        {[3.5, 12.5, 27.8].map((d) => <line key={d} x1="40" x2={W} y1={y(d)} y2={y(d)} stroke="currentColor" strokeOpacity=".55" strokeWidth="1" />)}
        {/* the school's piles, down into the marl */}
        {[1530, 1600, 1670, 1740, 1810, 1880, 1930].map((x) => <line key={x} x1={x} x2={x} y1={Y0} y2={y(9)} stroke="currentColor" strokeWidth="2.2" strokeOpacity=".75" />)}
        {/* the water table */}
        <line x1="40" x2={W} y1={y(8.2)} y2={y(8.2)} stroke="#3b7cb0" strokeWidth="1.4" strokeDasharray="10 7" />
        {/* the existing metro, crossed: a ring */}
        <circle cx={XF + 12 * S} cy={y(11.2)} r={3.2 * S} fill="var(--paper, #fff)" stroke="currentColor" strokeWidth="2.4" />
        <circle cx={XF + 12 * S} cy={y(11.2)} r={2.8 * S} fill="none" stroke="currentColor" strokeOpacity=".4" />
        <line x1={XF + 12 * S - 2.4 * S} x2={XF + 12 * S + 2.4 * S} y1={y(12.6)} y2={y(12.6)} stroke="currentColor" strokeOpacity=".5" />

        {/* the void: 31,6 m ahead, 2,1 m above the crown, under the school */}
        <path d={`M ${XV - 80} ${crown - 2.1 * S - 6} q 10 -46 70 -52 q 70 -4 86 30 q 10 26 -40 30 q -60 4 -116 -8 z`} fill="url(#tr-void)" stroke={RED} strokeWidth="2.2" />

        {/* the bore ahead of the wheel, not yet dug: dotted */}
        <line x1={XF} x2={W} y1={crown} y2={crown} stroke="currentColor" strokeOpacity=".5" strokeWidth="1.2" strokeDasharray="4 8" />
        <line x1={XF} x2={W} y1={invert} y2={invert} stroke="currentColor" strokeOpacity=".5" strokeWidth="1.2" strokeDasharray="4 8" />
        <line x1="40" x2={W} y1={AX} y2={AX} stroke="currentColor" strokeOpacity=".35" strokeWidth=".9" strokeDasharray="22 7 3 7" />

        {/* the tunnel behind: the lining, rings of segments cut in section, 2 m each */}
        <rect x="40" y={crown} width={XF - 40} height={2 * R} fill="var(--paper, #fff)" />
        <rect x="40" y={crown} width="600" height="10" fill="url(#tr-seg)" />
        <rect x="40" y={invert - 10} width="600" height="10" fill="url(#tr-seg)" />
        <line x1="40" x2="640" y1={crown} y2={crown} stroke="currentColor" strokeWidth="1.6" />
        <line x1="40" x2="640" y1={invert} y2={invert} stroke="currentColor" strokeWidth="1.6" />
        {rings.map((x) => (
          <g key={x}>
            <line x1={x} x2={x} y1={crown} y2={crown + 10} stroke="var(--paper, #fff)" strokeWidth="2" />
            <line x1={x} x2={x} y1={invert - 10} y2={invert} stroke="var(--paper, #fff)" strokeWidth="2" />
            <line x1={x} x2={x} y1={crown + 10} y2={invert - 10} stroke="currentColor" strokeOpacity=".08" />
          </g>
        ))}
        {/* the ventilation duct along the crown, the conveyor belt, the track */}
        <rect x="40" y={crown + 16} width="560" height="22" fill="var(--paper, #fff)" stroke="currentColor" strokeOpacity=".6" />
        <line x1="40" x2="640" y1={crown + 54} y2={crown + 64} stroke="currentColor" strokeWidth="2.4" strokeOpacity=".55" strokeDasharray="14 6" />
        <line x1="40" x2="640" y1={invert - 26} y2={invert - 26} stroke="currentColor" strokeWidth="1.6" strokeOpacity=".7" />
        <line x1="40" x2="640" y1={invert - 20} y2={invert - 20} stroke="currentColor" strokeOpacity=".4" />
        {/* the back-up gantries: frames, decks, equipment, wheels on the rails */}
        {gantries.map((gx, i) => (
          <g key={gx} stroke="currentColor" fill="var(--paper, #fff)">
            <rect x={gx - 124} y={crown + 74} width="124" height={invert - 30 - (crown + 74)} strokeOpacity=".6" strokeWidth="1.2" />
            <line x1={gx - 124} x2={gx} y1={AX + 6} y2={AX + 6} strokeOpacity=".5" />
            <line x1={gx - 124} x2={gx} y1={crown + 74} y2={AX + 6} strokeOpacity=".25" />
            <line x1={gx} x2={gx - 124} y1={crown + 74} y2={AX + 6} strokeOpacity=".25" />
            <rect x={gx - 104} y={AX + 18} width={i % 2 ? 46 : 64} height="58" strokeOpacity=".7" />
            <rect x={gx - 48} y={AX + 34} width="36" height="42" strokeOpacity=".7" />
            <circle cx={gx - 106} cy={invert - 30} r="7" strokeOpacity=".8" />
            <circle cx={gx - 18} cy={invert - 30} r="7" strokeOpacity=".8" />
          </g>
        ))}
        {/* a person on the first gantry, 1,8 m */}
        <g fill="currentColor"><circle cx="520" cy={AX + 6 - 1.62 * S} r="4" /><rect x="516" y={AX + 6 - 1.45 * S} width="8" height={1.45 * S} /></g>

        {/* the TBM: 12 m of shield. Tail skin over the last ring, jacks, erector, man-lock, drive, bulkhead, chamber, head */}
        <path d={`M 612 ${crown + 2} L ${XF - 4} ${crown + 2} Q ${XF + 22} ${AX} ${XF - 4} ${invert - 2} L 612 ${invert - 2} Z`} fill="var(--paper, #fff)" stroke="currentColor" strokeWidth="2.4" />
        <line x1="612" x2="612" y1={crown + 2} y2={invert - 2} stroke="currentColor" strokeWidth="1.6" />
        <line x1="612" x2="660" y1={crown + 14} y2={crown + 14} stroke="currentColor" strokeOpacity=".5" />
        <line x1="612" x2="660" y1={invert - 14} y2={invert - 14} stroke="currentColor" strokeOpacity=".5" />
        {[crown + 22, AX - 8, invert - 38].map((yy) => (
          <g key={yy}>
            <rect x="642" y={yy} width="86" height="16" fill="var(--paper, #fff)" stroke="currentColor" strokeWidth="1.1" />
            <line x1="680" x2="728" y1={yy + 8} y2={yy + 8} stroke="currentColor" strokeWidth="3" />
          </g>
        ))}
        <circle cx="676" cy={AX + 52} r="22" fill="var(--paper, #fff)" stroke="currentColor" strokeWidth="1.3" />
        <line x1="676" x2="644" y1={AX + 52} y2={invert - 20} stroke="currentColor" strokeWidth="2.2" />
        <rect x="744" y={crown + 22} width="54" height="62" fill="var(--paper, #fff)" stroke="currentColor" strokeWidth="1.2" />
        <text x="771" y={crown + 56} fontSize="11" letterSpacing="1" fill="currentColor" fillOpacity=".6" textAnchor="middle" dy="0.35em">{t('SAS', 'LOCK')}</text>
        <rect x="800" y={AX - 52} width="44" height="104" fill="var(--paper, #fff)" stroke="currentColor" strokeWidth="1.3" />
        <line x1="800" x2="844" y1={AX - 52} y2={AX + 52} stroke="currentColor" strokeOpacity=".4" />
        <line x1="844" x2="800" y1={AX - 52} y2={AX + 52} stroke="currentColor" strokeOpacity=".4" />
        <rect x="846" y={crown + 4} width="10" height={2 * R - 8} fill="currentColor" />
        <path d={`M 856 ${crown + 4} L ${XF - 6} ${crown + 4} Q ${XF + 16} ${AX} ${XF - 6} ${invert - 4} L 856 ${invert - 4} Z`} fill="url(#tr-soil)" />
        <path d={`M ${XF - 4} ${crown + 2} Q ${XF + 22} ${AX} ${XF - 4} ${invert - 2}`} fill="none" stroke="currentColor" strokeWidth="6" />
        {Array.from({ length: 19 }, (_, i) => {
          const u = i / 18;
          const yy = crown + 8 + (2 * R - 16) * u;
          const xx = XF - 4 + 26 * (1 - (2 * u - 1) ** 2) * 0.98;
          return <line key={i} x1={xx} x2={xx + 9} y1={yy} y2={yy} stroke="currentColor" strokeWidth="2.2" />;
        })}
        {[-0.7, 0, 0.7].map((u) => <line key={u} x1="874" x2={XF + 10 - Math.abs(u) * 8} y1={AX} y2={AX + u * R} stroke="currentColor" strokeOpacity=".6" strokeWidth="1.6" />)}
        <circle cx="874" cy={AX} r="10" fill="var(--paper, #fff)" stroke="currentColor" strokeWidth="1.6" />
        {/* the screw conveyor: from the bottom of the chamber up towards the back */}
        <path d={`M 880 ${invert - 18} L 690 ${crown + 104}`} stroke="currentColor" strokeOpacity=".6" strokeWidth="18" strokeLinecap="round" />
        <path d={`M 880 ${invert - 18} L 690 ${crown + 104}`} stroke="var(--paper, #fff)" strokeWidth="14" strokeLinecap="round" />
        {Array.from({ length: 16 }, (_, i) => {
          const u = i / 15;
          const x1 = 880 - 190 * u;
          const y1 = invert - 18 - (invert - 18 - (crown + 104)) * u;
          return <line key={i} x1={x1 - 4} y1={y1 + 6} x2={x1 + 4} y2={y1 - 6} stroke="currentColor" strokeOpacity=".7" strokeWidth="1.2" />;
        })}
      </g>

      {/* the line of the present at the face */}
      <line x1={XF + 12} x2={XF + 12} y1={Y0 - 30} y2={1300} stroke="currentColor" strokeWidth="1.8" />
      <rect x={XF + 12} y={Y0 - 58} width="238" height="28" fill="currentColor" />
      <text x={XF + 24} y={Y0 - 44} fontSize="14" letterSpacing="1.3" fill="var(--paper, #fff)" dy="0.35em">PK 3+320,4 · {t('LA ROUE', 'THE WHEEL')}</text>

      {/* the names of the layers, the metro, the water */}
      <g fontSize="14" letterSpacing="1.4">
        {[[0, t('REMBLAIS', 'FILL')], [3.5, t('MARNES ET CAILLASSES', 'MARL AND RUBBLE')], [12.5, t('CALCAIRE GROSSIER', 'COARSE LIMESTONE')], [27.8, t('ARGILE PLASTIQUE', 'PLASTIC CLAY')]].map(([d, n]) => (
          <g key={n as string}>
            <rect x="52" y={y(d as number) + 10} width={(n as string).length * 10.4 + 16} height="22" fill="var(--paper, #fff)" />
            <text x="60" y={y(d as number) + 21} fill="currentColor" fillOpacity=".8" dy="0.35em">{n}</text>
          </g>
        ))}
        <rect x={XF + 12 * S + 3.4 * S} y={y(11.2) - 12} width="178" height="24" fill="var(--paper, #fff)" />
        <text x={XF + 12 * S + 3.4 * S + 8} y={y(11.2)} fill="currentColor" fillOpacity=".8" dy="0.35em">{t('MÉTRO EXISTANT', 'EXISTING METRO')}</text>
        <rect x={W - 216} y={y(8.2) - 30} width="176" height="22" fill="var(--paper, #fff)" />
        <text x={W - 48} y={y(8.2) - 19} fill="#3b7cb0" textAnchor="end" dy="0.35em">▽ {t('NAPPE −8,2 M', 'WATER −8.2 M')}</text>
      </g>

      {/* the void named, and its dimensions: the only red of the plate */}
      <rect x={XV + 92} y={crown - 2.1 * S - 58} width="420" height="48" fill="var(--paper, #fff)" fillOpacity=".92" />
      <g fill={RED} fontSize="15" letterSpacing="1.4">
        <text x={XV + 100} y={crown - 2.1 * S - 44} dy="0.35em">{t('VIDE PROBABLE · ≈ 6 M', 'PROBABLE VOID · ≈ 6 M')}</text>
        <text x={XV + 100} y={crown - 2.1 * S - 22} fontSize="13" fillOpacity=".8" dy="0.35em">{t('ANCIENNE CARRIÈRE · SONDE FRONTALE 02:09', 'OLD QUARRY · FRONTAL PROBE 02:09')}</text>
      </g>
      <g stroke={RED} strokeWidth="1.4" fill={RED} fontSize="14">
        <line x1={XV + 40} x2={XV + 40} y1={crown - 2.1 * S} y2={crown} />
        <line x1={XV + 32} x2={XV + 48} y1={crown - 2.1 * S} y2={crown - 2.1 * S} />
        <line x1={XV + 32} x2={XV + 48} y1={crown} y2={crown} />
        <text x={XV + 56} y={crown - 1.05 * S} stroke="none" dy="0.35em">2,1 M</text>
        <line x1={XF + 12} x2={XV} y1={invert + 46} y2={invert + 46} />
        <line x1={XF + 12} x2={XF + 12} y1={invert + 36} y2={invert + 56} />
        <line x1={XV} x2={XV} y1={invert + 36} y2={invert + 56} />
        <text x={(XF + XV) / 2} y={invert + 72} stroke="none" textAnchor="middle" dy="0.35em">{t('31,6 M DEVANT LA ROUE', '31.6 M AHEAD OF THE WHEEL')}</text>
        <line x1={XV} x2="1730" y1={crown - 2.1 * S - 60} y2={Y0 + 6} strokeOpacity=".5" strokeDasharray="3 5" />
      </g>

      {/* the depth ruler, left, and the scale bar */}
      {Array.from({ length: 32 }, (_, i) => (
        <g key={i}>
          <line x1="0" x2={i % 5 ? 12 : 26} y1={y(i)} y2={y(i)} stroke="currentColor" strokeOpacity={i % 5 ? 0.4 : 0.9} />
          {i % 5 === 0 && i > 0 && <text x="30" y={y(i)} fontSize="12" fill="currentColor" fillOpacity=".7" dy="0.35em">−{i}</text>}
        </g>
      ))}
      <g transform={`translate(40 ${1340})`} fontSize="12" fill="currentColor">
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={i * 5 * S} y="0" width={5 * S} height="8" fill={i % 2 ? 'none' : 'currentColor'} stroke="currentColor" />)}
        <text x="0" y="26" fillOpacity=".7" dy="0.35em">0</text>
        <text x={25 * S} y="26" fillOpacity=".7" textAnchor="end" dy="0.35em">25 M</text>
      </g>
      <text x={W - 40} y="1350" fontSize="12" letterSpacing="1.2" fill="currentColor" fillOpacity=".55" textAnchor="end" dy="0.35em">{t('TRONÇON, ÉCOLE ET VIDE FICTIFS · ORDRES DE GRANDEUR DE DOCUMENTS PUBLICS · E. IJJOU', 'FICTIONAL STRETCH, SCHOOL AND VOID · ORDERS OF MAGNITUDE FROM PUBLIC DOCUMENTS · E. IJJOU')}</text>
    </svg>
  );
}
