'use client';

import { useT } from '@/components/i18n';

/**
 * Planche 01 — the long section, drawn to one scale (24 px per metre), as a plate of a drawing set.
 * The street and the school at the top right; the ground in its hatches; the machine at −22 m, bottom left, its train leaving the frame;
 * the old quarry 31,6 m ahead of the wheel, under the school. The drawing uses the page's ink, so it survives the descent into the dark.
 */
const S = 22;                 // px per metre
const Y0 = 330;               // the street level
const XW = 320;               // the face of the wheel
const AX = Y0 + 22 * S;       // the tunnel axis, −22 m
const R = 5 * S;              // the wheel radius
const y = (m: number) => Y0 + m * S;
const MONO = { fontFamily: 'DSGM, ui-monospace, monospace' } as const;

export default function Coupe({ className = '' }: { className?: string }) {
  const t = useT();
  const XV = XW + 31.6 * S;   // the void, 31,6 m ahead
  const layers = [
    { a: 0, b: 3.5, id: 'remb', fr: 'REMBLAIS', en: 'FILL' },
    { a: 3.5, b: 12.5, id: 'marn', fr: 'MARNES ET CAILLASSES', en: 'MARL AND RUBBLE' },
    { a: 12.5, b: 27.8, id: 'calc', fr: 'CALCAIRE GROSSIER', en: 'COARSE LIMESTONE' },
    { a: 27.8, b: 31, id: 'argi', fr: 'ARGILE PLASTIQUE', en: 'PLASTIC CLAY' },
  ];
  // the buildings along the street: x, width, height (m); the school is the wide low one above the void
  const blds = [
    [130, 7, 15], [160, 6, 18], [190, 9, 12], [230, 6, 21], [262, 8, 15], [300, 7, 18], [334, 10, 12], [380, 6, 15], [410, 8, 18], [446, 7, 12],
    [484, 9, 15], [526, 6, 18], [556, 8, 12], [594, 7, 15], [628, 9, 18], [672, 6, 12], [702, 8, 15], [742, 7, 18], [776, 9, 12], [820, 6, 15],
    [850, 8, 21], [890, 7, 12], [950, 82, 10, 'school'], [1128, 6, 15],
  ] as const;
  return (
    <svg viewBox="0 0 1240 1300" className={`block h-auto w-full ${className}`} role="img" aria-label={t('Coupe longitudinale : la rue et l’école en surface, les couches de sol, le tunnelier à 22 mètres de profondeur et le vide 31,6 mètres devant la roue', 'Long section: the street and the school at the surface, the ground layers, the TBM at 22 metres depth and the void 31.6 metres ahead of the wheel')} style={MONO}>
      <defs>
        <pattern id="cp-remb" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="0.9" fill="currentColor" /><circle cx="6" cy="6" r=".6" fill="currentColor" opacity=".6" /></pattern>
        <pattern id="cp-marn" width="16" height="10" patternUnits="userSpaceOnUse"><line x1="1" y1="3" x2="7" y2="3" stroke="currentColor" strokeWidth=".8" /><line x1="9" y1="8" x2="15" y2="8" stroke="currentColor" strokeWidth=".8" /></pattern>
        <pattern id="cp-calc" width="18" height="9" patternUnits="userSpaceOnUse"><line x1="0" y1="8.5" x2="18" y2="8.5" stroke="currentColor" strokeWidth=".7" /><line x1="4" y1="0" x2="4" y2="4.2" stroke="currentColor" strokeWidth=".7" /><line x1="13" y1="4.5" x2="13" y2="8.5" stroke="currentColor" strokeWidth=".7" /><line x1="0" y1="4.3" x2="18" y2="4.3" stroke="currentColor" strokeWidth=".45" /></pattern>
        <pattern id="cp-argi" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" strokeWidth=".8" /></pattern>
        <pattern id="cp-void" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="5" stroke="#e3382a" strokeWidth="1" /></pattern>
        <clipPath id="cp-ground"><rect x="40" y={Y0} width="1160" height={31 * S} /></clipPath>
      </defs>

      {/* the frame of the plate */}
      <rect x="40" y="40" width="1160" height="1220" fill="none" stroke="currentColor" strokeOpacity=".5" strokeWidth="1" />
      <text x="60" y="76" fontSize="12" letterSpacing="1.2" fill="currentColor" fillOpacity=".6" dy="0.35em">COLOSSE · {t('PLANCHE 01 · COUPE LONGITUDINALE · TRONÇON FICTIF SOUS PARIS', 'PLATE 01 · LONG SECTION · FICTIONAL STRETCH UNDER PARIS')}</text>
      <text x="1180" y="76" fontSize="12" letterSpacing="1.2" fill="currentColor" fillOpacity=".6" dy="0.35em" textAnchor="end">1:250 · PK 3+320</text>

      {/* the depth ruler, left */}
      {Array.from({ length: 32 }, (_, i) => (
        <g key={i}>
          <line x1={i % 5 ? 104 : 96} x2="112" y1={y(i)} y2={y(i)} stroke="currentColor" strokeOpacity={i % 5 ? 0.35 : 0.8} strokeWidth="1" />
          {i % 5 === 0 && <text x="88" y={y(i)} fontSize="11" fill="currentColor" fillOpacity=".7" textAnchor="end" dy="0.35em">{i === 0 ? '0' : `−${i}`}</text>}
        </g>
      ))}
      <line x1="112" x2="112" y1={y(0)} y2={y(31)} stroke="currentColor" strokeOpacity=".6" strokeWidth="1" />
      <text x="64" y={y(31) + 22} fontSize="10" letterSpacing="1" fill="currentColor" fillOpacity=".5" dy="0.35em">{t('PROFONDEUR · M', 'DEPTH · M')}</text>

      {/* the ground: hatches, a line between layers, the name of each in its layer */}
      <g clipPath="url(#cp-ground)">
        {/* the ground itself, printed light under the drawing: fill, marl, limestone, each in its own band (concept image) */}
        <image href="/colosse/v2/strates.jpg" x="112" y={y(0)} width="1088" height={27.8 * S} preserveAspectRatio="none" />
        {layers.map((l) => (
          <g key={l.id}>
            <rect x="112" y={y(l.a)} width="1088" height={(l.b - l.a) * S} fill={`url(#cp-${l.id})`} opacity={l.id === 'argi' ? 0.42 : 0.22} />
            <line x1="112" x2="1200" y1={y(l.b)} y2={y(l.b)} stroke="currentColor" strokeOpacity=".5" strokeWidth=".8" />
            <text x="124" y={y(l.a) + 16} fontSize="10.5" letterSpacing="1" fill="var(--paper, #fff)" stroke="var(--paper, #fff)" strokeWidth="5" paintOrder="stroke" dy="0.35em">{t(l.fr, l.en)}</text>
            <text x="124" y={y(l.a) + 16} fontSize="10.5" letterSpacing="1" fill="currentColor" fillOpacity=".75" dy="0.35em">{t(l.fr, l.en)}</text>
          </g>
        ))}
        {/* the water table */}
        <line x1="112" x2="1200" y1={y(8.2)} y2={y(8.2)} stroke="currentColor" strokeOpacity=".9" strokeWidth="1" strokeDasharray="6 5" />
        <text x="1188" y={y(8.2) - 10} fontSize="10.5" letterSpacing="1" fill="currentColor" fillOpacity=".75" textAnchor="end" dy="0.35em">▽ {t('NAPPE −8,2 M', 'WATER TABLE −8.2 M')}</text>
        {/* the existing metro, a small tube crossed above, right of the machine */}
        <ellipse cx={XW + 12 * S} cy={y(11.2)} rx={1.9 * S} ry={2.6 * S} fill="var(--paper, #fff)" stroke="currentColor" strokeWidth="1.2" />
        <text x={XW + 12 * S + 2.6 * S} y={y(11.2)} fontSize="10.5" letterSpacing="1" fill="currentColor" fillOpacity=".75" dy="0.35em">{t('MÉTRO EXISTANT', 'EXISTING METRO')}</text>
        {/* the void, 31,6 m ahead, 2,1 m above the crown: hatched red, named */}
        <path d={`M ${XV - 2.4 * S} ${y(14.9)} q ${0.6 * S} ${-2.6 * S} ${3.0 * S} ${-2.2 * S} q ${1.8 * S} ${0.6 * S} ${0.9 * S} ${2.1 * S} q ${-1.2 * S} ${0.5 * S} ${-3.9 * S} ${0.1 * S} z`} fill="url(#cp-void)" stroke="#e3382a" strokeWidth="1.2" />
        <text x={XV + 2.0 * S} y={y(12.9)} fontSize="10.5" letterSpacing="1" fill="#e3382a" dy="0.35em">{t('VIDE PROBABLE', 'PROBABLE VOID')}</text>
        <text x={XV + 2.0 * S} y={y(12.9) + 15} fontSize="10.5" letterSpacing="1" fill="#e3382a" fillOpacity=".8" dy="0.35em">{t('ANCIENNE CARRIÈRE · SONDE 02:09', 'OLD QUARRY · PROBE 02:09')}</text>
        {/* the tunnel: the bore ahead is dotted, the rings behind are drawn */}
        <rect x="40" y={AX - R} width={XW - 40} height={2 * R} fill="var(--paper, #fff)" />
        <line x1="40" x2={XW} y1={AX - R} y2={AX - R} stroke="currentColor" strokeWidth="1.4" />
        <line x1="40" x2={XW} y1={AX + R} y2={AX + R} stroke="currentColor" strokeWidth="1.4" />
        {Array.from({ length: 6 }, (_, i) => (
          <line key={i} x1={XW - 12 * S - i * 2 * S} x2={XW - 12 * S - i * 2 * S} y1={AX - R} y2={AX + R} stroke="currentColor" strokeOpacity=".5" strokeWidth=".8" />
        ))}
        <line x1={XW} x2="1200" y1={AX - R} y2={AX - R} stroke="currentColor" strokeOpacity=".5" strokeWidth="1" strokeDasharray="3 6" />
        <line x1={XW} x2="1200" y1={AX + R} y2={AX + R} stroke="currentColor" strokeOpacity=".5" strokeWidth="1" strokeDasharray="3 6" />
        <line x1="40" x2="1200" y1={AX} y2={AX} stroke="currentColor" strokeOpacity=".4" strokeWidth=".7" strokeDasharray="14 5 2 5" />
        {/* the machine: the shield, 12 m, and the first gantry of the train, leaving the frame */}
        <rect x={XW - 12 * S} y={AX - R + 2} width={12 * S} height={2 * R - 4} fill="var(--paper, #fff)" stroke="currentColor" strokeWidth="1.6" />
        <rect x={XW - 1.4 * S} y={AX - R + 2} width={1.4 * S} height={2 * R - 4} fill="currentColor" />
        <line x1={XW - 12 * S} x2={XW - 12 * S} y1={AX - R + 2} y2={AX + R - 2} stroke="currentColor" strokeWidth="1.6" />
        <line x1={XW - 8 * S} x2={XW - 8 * S} y1={AX - R + 2} y2={AX + R - 2} stroke="currentColor" strokeOpacity=".5" strokeWidth=".8" strokeDasharray="4 4" />
        <circle cx={XW - 6 * S} cy={AX} r={0.8 * S} fill="none" stroke="currentColor" strokeWidth="1" />
        <line x1={XW - 6 * S} x2={XW - 2.4 * S} y1={AX} y2={AX - 2.8 * S} stroke="currentColor" strokeWidth="1.2" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={XW - 12 * S - 1.2 * S - (i + 1) * 7.5 * S} y={AX - 2.8 * S} width={6.6 * S} height={5.6 * S} fill="none" stroke="currentColor" strokeOpacity=".55" strokeWidth=".8" strokeDasharray="2 3" />
        ))}
        {/* the person in the tunnel, 1,8 m, beside the second gantry */}
      </g>
      {/* a person on the street, 1,8 m, beside the school */}
      <g fill="currentColor">
        <circle cx={XV - 4.6 * S} cy={Y0 - 1.65 * S} r={0.16 * S} />
        <rect x={XV - 4.6 * S - 0.18 * S} y={Y0 - 1.45 * S} width={0.36 * S} height={1.45 * S} />
      </g>
      {/* the surface: the street line, the buildings, the school named */}
      <line x1="112" x2="1200" y1={Y0} y2={Y0} stroke="currentColor" strokeWidth="1.6" />
      {blds.map((b, i) => {
        const [bx, bw, bh] = b;
        const isSchool = b[3] === 'school';
        const h = bh * S * (isSchool ? 0.5 : 0.22); // elevations drawn low, so the street stays a line and not a skyline; the school at its height
        return (
          <g key={i}>
            <rect x={bx} y={Y0 - h} width={bw * (isSchool ? 1.9 : 3.2)} height={h} fill="var(--paper, #fff)" stroke="currentColor" strokeOpacity={isSchool ? 1 : 0.55} strokeWidth={isSchool ? 1.4 : 0.8} />
            {isSchool && <text x={bx + 8} y={Y0 - h - 14} fontSize="11" letterSpacing="1.2" fill="currentColor" dy="0.35em">{t('ÉCOLE', 'SCHOOL')}</text>}
          </g>
        );
      })}
      {/* dimensions: the axis depth, the void ahead, the cover above the void */}
      <g stroke="currentColor" strokeWidth=".9" fill="currentColor" fontSize="11">
        <line x1={XW + 20 * S} x2={XW + 20 * S} y1={Y0} y2={AX} />
        <line x1={XW + 20 * S - 5} x2={XW + 20 * S + 5} y1={Y0} y2={Y0} /><line x1={XW + 20 * S - 5} x2={XW + 20 * S + 5} y1={AX} y2={AX} />
        <text x={XW + 20 * S + 8} y={(Y0 + AX) / 2 + 30} dy="0.35em" stroke="none">{t('22,0 M À L’AXE', '22.0 M TO AXIS')}</text>
        <line x1={XW} x2={XV} y1={AX + R + 2.2 * S} y2={AX + R + 2.2 * S} />
        <line x1={XW} x2={XW} y1={AX + R + 2.2 * S - 5} y2={AX + R + 2.2 * S + 5} /><line x1={XV} x2={XV} y1={AX + R + 2.2 * S - 5} y2={AX + R + 2.2 * S + 5} />
        <text x={(XW + XV) / 2} y={AX + R + 2.2 * S + 16} dy="0.35em" textAnchor="middle" stroke="none">{t('31,6 M DEVANT LA ROUE', '31.6 M AHEAD OF THE WHEEL')}</text>
        <line x1={XV - 0.4 * S} x2={XV - 0.4 * S} y1={Y0} y2={y(12.6)} strokeDasharray="2 3" strokeOpacity=".7" />
        <line x1={XV + 1.2 * S} x2={XV + 1.2 * S} y1={y(14.9)} y2={AX - R} />
        <line x1={XV + 1.2 * S - 5} x2={XV + 1.2 * S + 5} y1={AX - R} y2={AX - R} /><line x1={XV + 1.2 * S - 5} x2={XV + 1.2 * S + 5} y1={y(14.9)} y2={y(14.9)} />
        <text x={XV + 1.2 * S + 8} y={y(15.95)} dy="0.35em" stroke="none">2,1 M</text>
      </g>
      {/* the title block */}
      <g fontSize="10.5" letterSpacing="1" fill="currentColor">
        <line x1="40" x2="1200" y1="1040" y2="1040" stroke="currentColor" strokeOpacity=".5" />
        {[
          [60, t('OBJET', 'SUBJECT'), t('POSTE DE PILOTAGE · TUNNELIER YSÉE', 'DRIVING STATION · TBM YSÉE')],
          [420, t('PLANCHE', 'PLATE'), t('01 · COUPE LONGITUDINALE', '01 · LONG SECTION')],
          [720, t('ÉCHELLE', 'SCALE'), t('1:250 · SANS EXAGÉRATION VERTICALE', '1:250 · NO VERTICAL EXAGGERATION')],
          [1040, t('STATUT', 'STATUS'), t('CONCEPT · 2026', 'CONCEPT · 2026')],
        ].map(([x, k, v], i) => (
          <g key={i}>
            <text x={x} y="1072" fillOpacity=".5" dy="0.35em">{k}</text>
            <text x={x} y="1096" dy="0.35em">{v}</text>
          </g>
        ))}
        <line x1="40" x2="1200" y1="1128" y2="1128" stroke="currentColor" strokeOpacity=".5" />
        <text x="60" y="1160" fillOpacity=".5" dy="0.35em">{t('NOTE', 'NOTE')}</text>
        <text x="60" y="1184" dy="0.35em">{t('ORDRES DE GRANDEUR DE DOCUMENTS PUBLICS. LE TRONÇON, L’ÉCOLE ET LE VIDE SONT FICTIFS.', 'ORDERS OF MAGNITUDE FROM PUBLIC DOCUMENTS. THE STRETCH, THE SCHOOL AND THE VOID ARE FICTIONAL.')}</text>
        <text x="60" y="1208" dy="0.35em">{t('COUCHES : REMBLAIS 0 À −3,5 · MARNES ET CAILLASSES −3,5 À −12,5 · CALCAIRE GROSSIER −12,5 À −27,8 · NAPPE −8,2.', 'LAYERS: FILL 0 TO −3.5 · MARL AND RUBBLE −3.5 TO −12.5 · COARSE LIMESTONE −12.5 TO −27.8 · WATER TABLE −8.2.')}</text>
        <text x="1180" y="1208" textAnchor="end" dy="0.35em" fillOpacity=".5">E. IJJOU</text>
      </g>
    </svg>
  );
}
