// What he wears in each environment. Everything is attached to a joint, so it moves with him.
//
// Head and neck pieces are drawn around (0, 0) with x pointing forwards and y down.
// The head is a circle of radius 23.

const INK = "#24160f";

// A scarf or cloth that streams out behind him, more the faster he walks.
function Tail({ color, stripe, x, y, time, wind, length = 62, width = 11 }) {
  const wave = (n) => Math.sin(time * 4 - n) * (3 + wind * 5);
  const droop = 34 * (1 - wind);
  const d = `M${x} ${y} Q${x - length * 0.35} ${y + droop * 0.3 + wave(1)} ${x - length * 0.65} ${y + droop * 0.7 + wave(2)} T${x - length} ${y + droop + wave(3)}`;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={INK} strokeWidth={width + 3} />
      <path d={d} stroke={color} strokeWidth={width} />
      {stripe && <path d={d} stroke={stripe} strokeWidth={width} strokeDasharray="4 13" strokeLinecap="butt" />}
    </g>
  );
}

const Scarf = ({ color, stripe, time, wind }) => (
  <g>
    <Tail color={color} stripe={stripe} x={-8} y={-5} time={time} wind={wind} />
    <rect x="-15" y="-13" width="30" height="16" rx="8" fill={color} stroke={INK} strokeWidth="1.5" />
  </g>
);

const Glasses = () => (
  <g stroke={INK} strokeWidth="3" fill="#1d2b3a">
    <path d="M-20 -6 L4 -5" fill="none" />
    <rect x="3" y="-10" width="16" height="11" rx="5" />
    <path d="M7 -7 l4 0" stroke="#bfe6fb" strokeWidth="2" />
  </g>
);

const Flowers = ({ at, colors }) =>
  at.map(([x, y], n) => (
    <g key={n} transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy="-5" rx="4" ry="5.5" transform={`rotate(${a})`} fill={colors[n % colors.length]} stroke={INK} strokeWidth="0.8" />
      ))}
      <circle r="3" fill="#ffd34d" />
    </g>
  ));

// Each outfit may have pieces for the head, the neck, the back and the front hand.
export const OUTFITS = {
  FOREST: {
    head: () => (
      <g stroke={INK} strokeWidth="2">
        <path d="M-20 -13 Q-19 -44 0 -42 Q19 -44 20 -13 Z" fill="#8a6a3c" />
        <path d="M-20 -20 H20 V-13 H-20 Z" fill="#3f5a34" />
        <ellipse cx="2" cy="-13" rx="36" ry="6" fill="#a37f48" />
        <path d="M-14 -20 q-12 -14 -6 -28 q11 8 6 28" fill="#d9573f" />
      </g>
    ),
    back: () => (
      <g stroke={INK} strokeWidth="2">
        <rect x="-34" y="0" width="28" height="44" rx="9" fill="#7a5a34" />
        <rect x="-36" y="-10" width="30" height="14" rx="7" fill="#c0453f" />
        <rect x="-30" y="20" width="18" height="15" rx="4" fill="#9a764a" />
      </g>
    ),
    hand: ({ time }) => (
      <g transform={`rotate(${Math.sin(time * 3) * 7})`}>
        <circle cy="20" r="34" fill="#ffd978" opacity="0.18" />
        <circle cy="20" r="21" fill="#ffd978" opacity="0.28" />
        <path d="M-7 10 Q0 -6 7 10" fill="none" stroke={INK} strokeWidth="3" />
        <rect x="-10" y="10" width="20" height="24" rx="5" fill="#ffe59a" stroke={INK} strokeWidth="2.5" />
        <path d="M-12 10 H12 M-12 34 H12 M0 14 V30" stroke={INK} strokeWidth="3" />
      </g>
    ),
  },
  BLOSSOM: {
    head: () => (
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <path d="M-42 -9 L0 -46 L42 -9 Q0 -20 -42 -9 Z" fill="#e8c88a" />
        <path d="M0 -46 L-20 -14 M0 -46 V-17 M0 -46 L20 -14" fill="none" strokeWidth="1" />
        <Flowers at={[[20, -24]]} colors={["#ff9fbd"]} />
      </g>
    ),
    neck: (p) => <Scarf color="#f48fb1" stripe="#fff" {...p} />,
  },
  BEACH: {
    head: () => (
      <g stroke={INK} strokeWidth="2">
        <Glasses />
        <path d="M-19 -14 Q-18 -40 0 -40 Q18 -40 19 -14 Z" fill="#f3d27e" />
        <ellipse cx="1" cy="-14" rx="39" ry="7" fill="#f7dc92" />
        <path d="M-19 -21 H19 V-15 H-19 Z" fill="#e5484d" />
      </g>
    ),
    neck: () => <path d="M-13 -6 Q2 20 15 -6" fill="none" stroke="#ff8a3c" strokeWidth="6" strokeDasharray="1 8" strokeLinecap="round" />,
    hand: ({ time }) => (
      <g transform={`rotate(${Math.sin(time * 2.4) * 5})`} stroke={INK} strokeWidth="2">
        <path d="M-12 10 H12 L8 36 H-8 Z" fill="#3fb6d6" />
        <path d="M-12 10 Q0 -8 12 10" fill="none" strokeWidth="3" />
        <path d="M5 10 l10 -18" stroke="#e5484d" strokeWidth="4" />
      </g>
    ),
  },
  SNOW: {
    head: ({ time }) => (
      <g stroke={INK} strokeWidth="2">
        <path d="M-25 -7 Q-26 -44 0 -43 Q26 -44 25 -7 Z" fill="#d93f45" />
        <rect x="-27" y="-16" width="54" height="13" rx="6" fill="#fff" />
        <path d="M-12 -40 V-17 M0 -43 V-17 M12 -40 V-17" fill="none" stroke="#a82c33" />
        <circle cx={-6 + Math.sin(time * 4) * 2} cy="-49" r="10" fill="#fff" />
      </g>
    ),
    neck: (p) => <Scarf color="#2f9e6e" stripe="#fff" {...p} />,
  },
  AUTUMN: {
    head: () => (
      <g stroke={INK} strokeWidth="2">
        <path d="M-27 -11 Q-34 -40 -2 -38 Q30 -40 27 -18 L38 -11 Q10 -20 -27 -11 Z" fill="#8a4b2a" />
        <path d="M-2 -38 l3 -9" fill="none" strokeWidth="3" />
        <path d="M-16 -30 q-18 -6 -16 -22 q18 2 16 22" fill="#f0a030" />
      </g>
    ),
    neck: (p) => <Scarf color="#e8862e" stripe="#7a3416" {...p} />,
  },
  MEADOW: {
    head: () => (
      <g>
        <path d="M-24 -10 Q0 -34 24 -10" fill="none" stroke="#4f7d45" strokeWidth="6" strokeLinecap="round" />
        <Flowers at={[[-23, -11], [-13, -22], [1, -26], [15, -21], [24, -10]]} colors={["#c89bf5", "#ff9fbd", "#ffffff"]} />
      </g>
    ),
    back: ({ time }) => (
      <g stroke={INK} strokeWidth="1.5" transform={`translate(-14 16) scale(${0.55 + Math.abs(Math.sin(time * 7)) * 0.45} 1)`}>
        <ellipse cx="-26" cy="-4" rx="24" ry="17" fill="#9fd8ff" transform="rotate(25 -26 -4)" />
        <ellipse cx="-20" cy="22" rx="15" ry="11" fill="#c89bf5" transform="rotate(-20 -20 22)" />
      </g>
    ),
  },
  DESERT: {
    head: ({ time, wind }) => (
      <g stroke={INK} strokeWidth="2">
        <Tail color="#f4ead6" x={-20} y={-8} time={time} wind={wind} length={52} width={17} />
        <path d="M-27 -4 Q-31 -43 0 -42 Q28 -42 26 -14 Q0 -20 -16 -10 L-18 12 Z" fill="#f4ead6" />
        <path d="M-25 -20 Q0 -30 26 -18" fill="none" stroke="#c0453f" strokeWidth="6" />
        <Glasses />
      </g>
    ),
    neck: (p) => <Scarf color="#c9724a" {...p} />,
  },
  AURORA: {
    head: () => (
      <g stroke={INK} strokeWidth="2">
        <path d="M-20 4 Q-38 -46 2 -40 Q38 -36 22 6" fill="none" stroke="#e9f4fb" strokeWidth="14" strokeLinecap="round" strokeDasharray="1 9" />
        <path d="M-19 -13 Q-18 -38 2 -35 Q22 -34 20 -15" fill="#3d6fb6" />
        <circle cx="-5" cy="1" r="11" fill="#7fe0d0" />
        <circle cx="-5" cy="1" r="4" fill="#fff" />
      </g>
    ),
    neck: (p) => <Scarf color="#7a5ad6" stripe="#7fe0d0" {...p} />,
  },
};

// The pieces for one outfit, keyed by the joint they hang from.
// pop: 0..1 as a new outfit appears. wind: 0..1 from how fast he is moving.
export function dress(name, { pose, time, wind, pop }) {
  const outfit = OUTFITS[name];
  const p = { time, wind };
  const c = pop - 1;
  const size = 1 + 2.7 * c * c * c + 1.7 * c * c; // a soft bounce as it arrives
  const piece = (Part, place) => Part && <g transform={`${place} scale(${size})`}>{Part(p)}</g>;
  const armAngle = pose.spine + pose.rightShoulder + pose.rightElbow;

  return {
    head: piece(outfit.head, "translate(0 22) rotate(180)"),
    neck: piece(outfit.neck, "translate(0 64) rotate(180)"),
    back: piece(outfit.back, "translate(0 64) rotate(180)"),
    hand: piece(outfit.hand, `translate(0 6) rotate(${-armAngle})`),
  };
}
