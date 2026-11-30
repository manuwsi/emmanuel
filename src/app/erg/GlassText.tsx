'use client';

/**
 * The words of the glass, set in HTML over its picture rather than in SVG: Safari places SVG baselines differently
 * from the other browsers, and the figure slipped under the word on an iPhone. Sizes are in container units of the
 * glass (the faces are 2080 px wide), so the text keeps its place and its size at any width.
 */
const cq = (px: number) => `${(px / 2080) * 100}cqw`;

export default function GlassText({ word, fig, unit, sub }: { word: string; fig: string; unit?: string; sub: string }) {
  const at = (top: string) => ({ position: 'absolute' as const, left: '44.5%', top, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap' as const, lineHeight: 1 });
  return (
    <div className="pointer-events-none absolute inset-0 text-white [container-type:inline-size]" aria-hidden>
      <span style={{ ...at('23.2%'), fontSize: cq(76) }}>{word}</span>
      <span style={{ ...at('51%'), display: 'flex', alignItems: 'baseline' }}>
        <span style={{ fontSize: cq(fig.length > 4 ? 330 : 372), fontWeight: 300, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.01em' }}>{fig}</span>
        {unit && <span style={{ fontSize: cq(76), marginLeft: cq(26) }}>{unit}</span>}
      </span>
      <span style={{ ...at('77.5%'), fontSize: cq(76) }}>{sub}</span>
    </div>
  );
}
