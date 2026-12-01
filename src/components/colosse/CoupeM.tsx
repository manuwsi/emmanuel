'use client';

import { useT } from '@/components/i18n';

/**
 * The same section for a phone, turned into a core: a vertical column, the street at the top, the ground in its hatches,
 * the tunnel cut across at −22 m, the void just above its crown. 18 px per metre. The depth runs down the screen, as a phone does.
 */
const S = 18;
const Y0 = 150;
const y = (m: number) => Y0 + m * S;
const MONO = { fontFamily: 'DSGM, ui-monospace, monospace' } as const;

export default function CoupeM({ className = '' }: { className?: string }) {
  const t = useT();
  const AX = y(22), R = 5 * S, CX = 250;
  const layers = [
    { a: 0, b: 3.5, id: 'remb', fr: 'REMBLAIS', en: 'FILL' },
    { a: 3.5, b: 12.5, id: 'marn', fr: 'MARNES ET CAILLASSES', en: 'MARL AND RUBBLE' },
    { a: 12.5, b: 27.8, id: 'calc', fr: 'CALCAIRE GROSSIER', en: 'COARSE LIMESTONE' },
    { a: 27.8, b: 31, id: 'argi', fr: 'ARGILE PLASTIQUE', en: 'PLASTIC CLAY' },
  ];
  return (
    <svg viewBox="0 0 390 860" className={`block h-auto w-full ${className}`} role="img" aria-label={t('Coupe verticale : l’école en surface, les couches de sol, le tunnel à 22 mètres et le vide juste au-dessus', 'Vertical section: the school at the surface, the ground layers, the tunnel at 22 metres and the void just above it')} style={MONO}>
      <defs>
        <pattern id="cm-remb" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="0.9" fill="currentColor" /><circle cx="6" cy="6" r=".6" fill="currentColor" opacity=".6" /></pattern>
        <pattern id="cm-marn" width="16" height="10" patternUnits="userSpaceOnUse"><line x1="1" y1="3" x2="7" y2="3" stroke="currentColor" strokeWidth=".8" /><line x1="9" y1="8" x2="15" y2="8" stroke="currentColor" strokeWidth=".8" /></pattern>
        <pattern id="cm-calc" width="18" height="9" patternUnits="userSpaceOnUse"><line x1="0" y1="8.5" x2="18" y2="8.5" stroke="currentColor" strokeWidth=".7" /><line x1="4" y1="0" x2="4" y2="4.2" stroke="currentColor" strokeWidth=".7" /><line x1="13" y1="4.5" x2="13" y2="8.5" stroke="currentColor" strokeWidth=".7" /><line x1="0" y1="4.3" x2="18" y2="4.3" stroke="currentColor" strokeWidth=".45" /></pattern>
        <pattern id="cm-argi" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" strokeWidth=".8" /></pattern>
        <pattern id="cm-void" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="5" stroke="#e3382a" strokeWidth="1" /></pattern>
      </defs>
      <rect x="0.5" y="0.5" width="389" height="859" fill="none" stroke="currentColor" strokeOpacity=".5" />
      <text x="14" y="22" fontSize="9.5" letterSpacing="1" fill="currentColor" fillOpacity=".6" dy="0.35em">COLOSSE · {t('PLANCHE 01 · COUPE', 'PLATE 01 · SECTION')}</text>
      <text x="376" y="22" fontSize="9.5" letterSpacing="1" fill="currentColor" fillOpacity=".6" dy="0.35em" textAnchor="end">1:400 · PK 3+320</text>
      {/* the ruler */}
      {Array.from({ length: 32 }, (_, i) => (
        <g key={i}>
          <line x1={i % 5 ? 52 : 46} x2="58" y1={y(i)} y2={y(i)} stroke="currentColor" strokeOpacity={i % 5 ? 0.35 : 0.8} />
          {i % 5 === 0 && <text x="40" y={y(i)} fontSize="9.5" fill="currentColor" fillOpacity=".7" textAnchor="end" dy="0.35em">{i === 0 ? '0' : `−${i}`}</text>}
        </g>
      ))}
      <line x1="58" x2="58" y1={y(0)} y2={y(31)} stroke="currentColor" strokeOpacity=".6" />
      {/* the ground */}
      <image href="/colosse/v2/strates-m.jpg" x="58" y={y(0)} width="318" height={27.8 * S} preserveAspectRatio="none" />
      {layers.map((l) => (
        <g key={l.id}>
          <rect x="58" y={y(l.a)} width="318" height={(l.b - l.a) * S} fill={`url(#cm-${l.id})`} opacity={l.id === 'argi' ? 0.42 : 0.22} />
          <line x1="58" x2="376" y1={y(l.b)} y2={y(l.b)} stroke="currentColor" strokeOpacity=".5" strokeWidth=".8" />
          <text x="66" y={y(l.a) + 12} fontSize="8.5" letterSpacing="1" fill="var(--paper, #fff)" stroke="var(--paper, #fff)" strokeWidth="4" paintOrder="stroke" dy="0.35em">{t(l.fr, l.en)}</text>
          <text x="66" y={y(l.a) + 12} fontSize="8.5" letterSpacing="1" fill="currentColor" fillOpacity=".75" dy="0.35em">{t(l.fr, l.en)}</text>
        </g>
      ))}
      <line x1="58" x2="376" y1={y(8.2)} y2={y(8.2)} stroke="currentColor" strokeOpacity=".9" strokeDasharray="5 4" />
      <text x="370" y={y(8.2) - 9} fontSize="8.5" letterSpacing="1" fill="currentColor" fillOpacity=".75" textAnchor="end" dy="0.35em">▽ {t('NAPPE −8,2 M', 'WATER −8.2 M')}</text>
      {/* the void, above the crown, to the right */}
      <path d={`M ${CX + 50} ${AX - R - 2.1 * S - 18} q 16 -16 42 -6 q 14 10 2 24 q -20 10 -40 0 z`} fill="url(#cm-void)" stroke="#e3382a" strokeWidth="1.1" />
      <text x={CX + 52} y={AX - R - 2.1 * S - 34} fontSize="8.5" letterSpacing="1" fill="#e3382a" dy="0.35em">{t('VIDE PROBABLE', 'PROBABLE VOID')}</text>
      {/* the tunnel, cut across: the ring and the wheel seen face on */}
      <circle cx={CX} cy={AX} r={R} fill="var(--paper, #fff)" stroke="currentColor" strokeWidth="1.6" />
      <circle cx={CX} cy={AX} r={R - 7} fill="none" stroke="currentColor" strokeOpacity=".5" strokeWidth=".8" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 + 0.26;
        return <line key={i} x1={CX + Math.cos(a) * 10} y1={AX + Math.sin(a) * 10} x2={CX + Math.cos(a) * (R - 10)} y2={AX + Math.sin(a) * (R - 10)} stroke="currentColor" strokeOpacity=".7" strokeWidth="2.4" />;
      })}
      <circle cx={CX} cy={AX} r="9" fill="var(--paper, #fff)" stroke="currentColor" strokeWidth="1.2" />
      <text x={CX} y={AX + R + 14} fontSize="8.5" letterSpacing="1" fill="currentColor" fillOpacity=".75" textAnchor="middle" dy="0.35em">{t('Ø 10 M · AXE −22,0 M', 'Ø 10 M · AXIS −22.0 M')}</text>
      {/* the person, beside the ring, 1,8 m */}
      <g fill="currentColor">
        <circle cx={CX - R - 16} cy={AX + R - 1.65 * S} r={0.16 * S} />
        <rect x={CX - R - 16 - 0.18 * S} y={AX + R - 1.45 * S} width={0.36 * S} height={1.45 * S} />
      </g>
      {/* the dimension from the crown to the void */}
      <g stroke="currentColor" strokeWidth=".9" fill="currentColor" fontSize="9">
        <line x1={CX + 72} x2={CX + 72} y1={AX - R - 2.1 * S} y2={AX - R} />
        <line x1={CX + 68} x2={CX + 76} y1={AX - R} y2={AX - R} /><line x1={CX + 68} x2={CX + 76} y1={AX - R - 2.1 * S} y2={AX - R - 2.1 * S} />
        <text x={CX + 78} y={AX - R - 1.05 * S} dy="0.35em" stroke="none">2,1 M</text>
      </g>
      {/* the street and the school */}
      <line x1="58" x2="376" y1={Y0} y2={Y0} stroke="currentColor" strokeWidth="1.6" />
      <rect x={CX + 20} y={Y0 - 44} width="110" height="44" fill="var(--paper, #fff)" stroke="currentColor" strokeWidth="1.3" />
      <text x={CX + 26} y={Y0 - 56} fontSize="9.5" letterSpacing="1.2" fill="currentColor" dy="0.35em">{t('ÉCOLE', 'SCHOOL')}</text>
      {[70, 100, 140, 170, 210].map((x, i) => (
        <rect key={i} x={x} y={Y0 - 18 - (i % 2) * 10} width="24" height={18 + (i % 2) * 10} fill="var(--paper, #fff)" stroke="currentColor" strokeOpacity=".55" strokeWidth=".8" />
      ))}
      {/* the title block */}
      <g fontSize="8.5" letterSpacing="1" fill="currentColor">
        <line x1="0" x2="390" y1="748" y2="748" stroke="currentColor" strokeOpacity=".5" />
        <text x="14" y="770" fillOpacity=".5" dy="0.35em">{t('OBJET', 'SUBJECT')}</text><text x="14" y="786" dy="0.35em">{t('POSTE DE PILOTAGE · TUNNELIER YSÉE', 'DRIVING STATION · TBM YSÉE')}</text>
        <text x="14" y="812" fillOpacity=".5" dy="0.35em">{t('NOTE', 'NOTE')}</text><text x="14" y="828" dy="0.35em">{t('ORDRES DE GRANDEUR PUBLICS · TRONÇON FICTIF', 'PUBLIC ORDERS OF MAGNITUDE · FICTIONAL STRETCH')}</text>
        <text x="376" y="828" textAnchor="end" dy="0.35em" fillOpacity=".5">E. IJJOU</text>
      </g>
    </svg>
  );
}
