// The ground breaking under a slam: a shock ring, cracks, dust and flying grit.
import { IMPACT_LASTS } from "./combos";

export default function Impact({ impact, camera, ground }) {
  const t = impact.t / IMPACT_LASTS;
  const size = impact.big ? 1 : 0.5;
  const spread = 1 - (1 - t) ** 3; // fast at first, then settling
  return (
    <g transform={`translate(${impact.x - camera} ${ground - impact.y}) scale(${size})`} strokeLinecap="round">
      <path
        d="M0 2 L-34 8 L-52 4 L-88 14 M-34 8 L-42 24 M0 2 L28 12 L60 6 L96 16 M28 12 L36 30 M0 2 L-6 22 L8 38 M60 6 L76 -1"
        fill="none" stroke="#1c120c" strokeWidth="4" opacity={1 - t * t}
      />
      <ellipse rx={20 + spread * 190} ry={6 + spread * 34} fill="none" stroke="#ffe3a3" strokeWidth={9 * (1 - t)} opacity={1 - t} />
      {Array.from({ length: 14 }, (_, i) => {
        const side = i % 2 ? 1 : -1;
        const x = side * (14 + spread * (30 + (i % 7) * 24));
        return <circle key={i} cx={x} cy={-spread * (8 + (i % 4) * 12)} r={(9 + (i % 5) * 4) * (0.5 + spread)} fill="#d9b98a" opacity={0.6 * (1 - t)} />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const x = (i % 2 ? 1 : -1) * (20 + i * 11) * spread;
        const y = -(90 + (i % 5) * 34) * t + 210 * t * t;
        return y < 6 && <path key={i} d="M-5 2 L-2 -5 L5 -2 L3 4 Z" transform={`translate(${x} ${y}) rotate(${t * 500 + i * 40})`} fill="#7a5a38" />;
      })}
    </g>
  );
}
