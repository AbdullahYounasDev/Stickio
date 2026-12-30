// What some suits have besides their colours. All of it is a few small shapes, fewer in low
// quality (lite), and the lightning holds still and dim with "Less flashing" (calm).

// Eyes that glow softly. Drawn in the helmet's frame.
export function Eyes({ color, lite }) {
  return (
    <g stroke="none" fill={color}>
      {!lite && <circle cx="14" cy="-3" r="8" opacity="0.3" />}
      <circle cx="14" cy="-3" r="3" />
    </g>
  );
}

// Breath in cold air: little clouds from his mouth, one after another.
export function Breath({ color, time, lite }) {
  return (
    <g stroke="none" fill={color}>
      {(lite ? [0, 0.5] : [0, 0.25, 0.5, 0.75]).map((later) => {
        const u = (time * 0.6 + later) % 1;
        return u < 0.75 && <circle key={later} cx={24 + u * 30} cy={10 - u * 9} r={3 + u * 8} opacity={0.75 * (1 - u / 0.75)} />;
      })}
    </g>
  );
}

// Small lightning over the armour. seeds: which jags, from those below.
const JAGS = ["M-9 6 L-2 14 L-7 19 L1 30", "M10 10 L3 17 L9 22 L4 34", "M-8 30 L-1 35 L-6 42 L2 50", "M-6 4 L2 12 L-3 16 L4 24", "M5 24 L-1 30 L4 35 L-2 44"];

export function Sparks({ color, time, lite, calm }) {
  if (calm) return <path d={JAGS[0]} fill="none" stroke={color} strokeWidth="1.5" opacity="0.5" />;
  const beat = Math.floor(time * 9);
  return (
    <g fill="none" strokeLinejoin="round">
      {(lite ? [0] : [0, 2]).map((n) => {
        const d = JAGS[(beat + n * 2) % JAGS.length];
        return (
          <g key={n} opacity={(beat + n) % 4 === 0 ? 0.25 : 1}>
            {!lite && <path d={d} stroke={color} strokeWidth="5" opacity="0.35" />}
            <path d={d} stroke="#f2fbff" strokeWidth="1.6" />
          </g>
        );
      })}
    </g>
  );
}

// A glint that comes and goes on polished gold.
export function Shine({ color, time, x = 0, y = 0 }) {
  const u = Math.max(0, Math.sin(time * 2.2 + x));
  return u > 0.55 && <path d={`M${x} ${y - 9 * u} L${x + 2} ${y - 2} L${x + 9 * u} ${y} L${x + 2} ${y + 2} L${x} ${y + 9 * u} L${x - 2} ${y + 2} L${x - 9 * u} ${y} L${x - 2} ${y - 2} Z`} fill={color} stroke="none" opacity={u} />;
}
