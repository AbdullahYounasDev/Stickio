// What he wears and carries in each age. Everything hangs from a joint, so it moves with him.
//
// Head, neck and back pieces are drawn around (0, 0) with x pointing forwards and y down.
// The head is a circle of radius 23. Hand pieces are drawn upright, around the fist.

const INK = "#1c120c", STEEL = "#d8dfe8", GOLD = "#e8b84a", BRONZE = "#c89a4a", WOOD = "#7a4b2c";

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

// A cloak that billows behind him as he walks.
function Cape({ color, trim, time, wind }) {
  const flare = 14 + wind * 44 + Math.sin(time * 4) * (2 + wind * 6);
  const ripple = Math.sin(time * 5 - 1.5) * (2 + wind * 5);
  const d = `M4 -8 Q-22 -4 ${-16 - flare * 0.6} 34 T${-14 - flare} ${84 - wind * 16} Q${-8 - flare * 0.5} ${76 + ripple} -10 ${80 - wind * 10} Q-2 40 4 -8 Z`;
  return <path d={d} fill={color} stroke={trim ?? INK} strokeWidth="3" strokeLinejoin="round" />;
}

const Sword = ({ curve = 0, long = 58, guard = GOLD }) => (
  <g>
    <path d={`M-3 -6 Q${curve - 4} ${-long * 0.6} ${curve} ${-long} Q${curve + 9} ${-long * 0.55} 5 -6 Z`} fill={STEEL} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    <path d="M-11 -5 H13" stroke={guard} strokeWidth="6" strokeLinecap="round" />
    <path d="M1 -3 V16" stroke={WOOD} strokeWidth="7" strokeLinecap="round" />
  </g>
);

const RoundShield = ({ face, rim, mark }) => (
  <g>
    <circle r="31" fill={face} stroke={INK} strokeWidth="2" />
    <circle r="25" fill="none" stroke={rim} strokeWidth="6" />
    {mark}
    <circle r="7" fill={rim} stroke={INK} strokeWidth="1.5" />
  </g>
);

// A hand piece tipped by some degrees. Long weapons dip forward when he crouches.
const held = (angle, Part) => ({ time, crouch }) => (
  <g transform={`rotate(${angle + Math.sin(time * 2.5) * 3 + crouch * 55})`}>{Part}</g>
);

export const OUTFITS = {
  SPARTA: {
    torso: () => (
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <path d="M-12 1 H13 L10 36 H-9 Z" fill={BRONZE} />
        <path d="M0 8 V30 M-7 16 Q0 22 8 16" fill="none" stroke="#7a5a24" />
        <path d="M-10 36 H11 L17 62 H8 L6 46 L3 62 H-6 L-7 46 L-10 62 H-16 Z" fill="#a82a22" />
        <path d="M-11 36 H12" stroke="#5e431c" strokeWidth="6" />
      </g>
    ),
    head: () => (
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <path d="M-26 -16 Q-30 -56 4 -54 Q28 -52 34 -34 Q10 -46 -14 -34 L-30 -2 Q-36 -10 -26 -16 Z" fill="#c92f2a" />
        <path d="M-25 8 Q-32 -32 2 -34 Q30 -32 27 -6 L20 -6 L20 -12 L4 -10 L8 14 L-4 14 L-8 2 Z" fill={BRONZE} />
        <path d="M-25 -14 Q0 -24 27 -14" fill="none" stroke="#7a5a24" />
      </g>
    ),
    back: (p) => <Cape color="#b52a26" {...p} />,
    hand: held(8, (
      <g>
        <path d="M0 54 V-96" stroke={WOOD} strokeWidth="6" strokeLinecap="round" />
        <path d="M0 -122 L9 -98 L0 -90 L-9 -98 Z" fill={STEEL} stroke={INK} strokeWidth="2" />
      </g>
    )),
    shield: () => <RoundShield face={BRONZE} rim="#8a6a2a" mark={<path d="M-11 13 L0 -15 L11 13" fill="none" stroke="#a82a22" strokeWidth="6" />} />,
  },
  NINJA: {
    torso: () => (
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <path d="M-11 0 H12 L10 46 L14 62 H-13 L-9 46 Z" fill="#141a26" />
        <path d="M-10 3 L9 32 M11 3 L1 17" fill="none" stroke="#3a4560" strokeWidth="4" />
        <path d="M-10 43 H11" stroke="#c92f2a" strokeWidth="7" />
        <path d="M-8 45 q-10 8 -8 20" fill="none" stroke="#c92f2a" strokeWidth="5" />
      </g>
    ),
    head: ({ time, wind }) => (
      <g stroke={INK} strokeWidth="2">
        <Tail color="#c92f2a" x={-22} y={-10} time={time} wind={wind} length={56} width={8} />
        <path d="M-24 2 Q-30 -30 0 -27 Q28 -28 25 -8 L-2 -6 L22 3 Q22 25 0 25 Q-20 24 -24 2 Z" fill="#141a26" />
        <path d="M-22 -14 Q0 -20 25 -13" fill="none" stroke="#c92f2a" strokeWidth="7" />
        <rect x="6" y="-19" width="13" height="9" rx="2" fill={STEEL} />
      </g>
    ),
    back: () => (
      <g transform="translate(-14 14) rotate(-38)">
        <rect x="-5" y="-12" width="10" height="66" rx="4" fill="#141a26" stroke="#c92f2a" strokeWidth="2" />
        <path d="M0 -14 V-38" stroke="#c92f2a" strokeWidth="8" strokeLinecap="round" />
        <path d="M-9 -13 H9" stroke={GOLD} strokeWidth="5" />
      </g>
    ),
    hand: ({ time }) => (
      <g transform={`rotate(${time * 140})`}>
        <path d="M0 -19 L5 -5 L19 0 L5 5 L0 19 L-5 5 L-19 0 L-5 -5 Z" fill={STEEL} stroke={INK} strokeWidth="2" />
        <circle r="3.5" fill={INK} />
      </g>
    ),
  },
  ARABIA: {
    torso: () => (
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <path d="M-11 0 H12 L19 80 Q0 87 -18 80 Z" fill="#f4ead6" />
        <path d="M2 2 V80" fill="none" stroke="#c89a4a" strokeWidth="3" />
        <path d="M-13 40 H14" stroke="#a8322c" strokeWidth="9" />
      </g>
    ),
    head: ({ time, wind }) => (
      <g stroke={INK} strokeWidth="2">
        <Tail color="#f4ead6" x={-20} y={-8} time={time} wind={wind} length={52} width={18} />
        <path d="M-27 -4 Q-31 -43 0 -42 Q28 -42 26 -14 Q0 -20 -16 -10 L-18 14 Z" fill="#f4ead6" />
        <path d="M-26 -18 Q0 -29 26 -18 M-26 -25 Q0 -36 24 -26" fill="none" stroke="#1c120c" strokeWidth="4" />
      </g>
    ),
    back: (p) => <Cape color="#2f5a74" trim={GOLD} {...p} />,
    hand: held(32, <Sword curve={22} long={66} />),
    shield: () => <RoundShield face="#8a3a2a" rim={GOLD} mark={<path d="M5 -14 A15 15 0 1 0 5 14 A19 19 0 0 1 5 -14 Z" fill={GOLD} />} />,
  },
  ZOMBIES: {
    torso: () => (
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <path d="M-12 1 H13 L12 50 L6 45 L1 53 L-4 46 L-11 52 Z" fill="#4d5a38" />
        <path d="M-12 8 L12 36" stroke="#7a5a34" strokeWidth="6" />
        <rect x="-3" y="30" width="12" height="11" rx="2" fill="#7a6a48" />
      </g>
    ),
    head: () => (
      <g stroke={INK} strokeWidth="2">
        <path d="M-23 -10 Q-24 -40 0 -40 Q24 -40 23 -12 Q0 -20 -23 -10 Z" fill="#5a6b3a" />
        <path d="M-25 -12 Q0 -22 25 -13" fill="none" stroke="#2c2f22" strokeWidth="7" />
        <path d="M24 -18 L70 -30 L70 6 Z" fill="#f4ffc0" opacity="0.22" stroke="none" />
        <circle cx="22" cy="-16" r="8" fill="#fff6a8" />
      </g>
    ),
    neck: () => <path d="M-13 -9 L15 -8 L-2 14 Z" fill="#a8322c" stroke={INK} strokeWidth="2" />,
    back: () => (
      <g stroke={INK} strokeWidth="2">
        <rect x="-34" y="0" width="28" height="44" rx="8" fill="#4d5a38" />
        <path d="M-32 -12 h24 v12 h-24 Z" fill="#7a6a48" />
        <path d="M-27 14 h14 M-20 7 v14" stroke="#d9433a" strokeWidth="5" />
      </g>
    ),
    hand: held(30, (
      <g>
        <path d="M-4 14 L-7 -50 Q0 -62 7 -50 L4 14 Z" fill="#a8713f" stroke={INK} strokeWidth="2" />
        <path d="M-7 -44 l-9 -6 M-6 -34 l-9 3 M7 -40 l9 -5 M6 -52 l8 -8" stroke={STEEL} strokeWidth="3" />
      </g>
    )),
  },
  VIKINGS: {
    torso: () => (
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <path d="M-15 2 H16 L17 58 L9 52 L3 61 L-4 53 L-11 60 L-16 54 Z" fill="#6b4a34" />
        <path d="M-17 -3 L-11 8 L-5 0 L1 10 L7 0 L13 8 L18 -3 Z" fill="#e9ddc4" />
        <path d="M-16 40 H17" stroke="#2c1c10" strokeWidth="7" />
        <circle cx="10" cy="40" r="5" fill={GOLD} />
      </g>
    ),
    head: () => (
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <path d="M-20 -22 Q-46 -24 -40 -54 Q-32 -36 -14 -34 Z M18 -24 Q46 -24 42 -54 Q34 -36 14 -34 Z" fill="#f0e6d0" />
        <path d="M-25 -8 Q-27 -42 0 -42 Q27 -42 25 -8 Z" fill="#9aa4b2" />
        <path d="M-25 -13 H25 M0 -42 V-13 M13 -13 V2" fill="none" stroke="#5a626e" strokeWidth="5" />
        <path d="M-4 6 Q22 6 22 2 Q28 34 8 42 Q-4 30 -4 6 Z" fill="#d98a3a" />
      </g>
    ),
    back: (p) => <Cape color="#6b4a34" trim="#e9ddc4" {...p} />,
    hand: held(22, (
      <g>
        <path d="M0 24 V-52" stroke={WOOD} strokeWidth="7" strokeLinecap="round" />
        <path d="M2 -56 Q30 -64 28 -30 Q18 -42 2 -38 Z M-2 -52 L-13 -50 L-12 -42 L-2 -42 Z" fill={STEEL} stroke={INK} strokeWidth="2" />
      </g>
    )),
    shield: () => <RoundShield face="#a8352c" rim="#c9d0d8" mark={<path d="M-22 0 H22 M0 -22 V22" stroke="#f0e6d0" strokeWidth="7" />} />,
  },
  KNIGHTS: {
    torso: () => (
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <path d="M-14 0 H15 V10 L11 16 L15 70 H-14 L-10 16 L-14 10 Z" fill="#f0ece0" />
        <path d="M0 8 V56 M-9 22 H10" fill="none" stroke="#b52a26" strokeWidth="7" />
        <path d="M-12 45 H13" stroke="#3a3f48" strokeWidth="6" />
        <circle cx="-9" cy="4" r="9" fill="#c3ccd6" />
      </g>
    ),
    head: ({ time }) => (
      <g stroke={INK} strokeWidth="2">
        <path d={`M-4 -38 Q-18 -66 ${-40 + Math.sin(time * 4) * 3} -52 Q-22 -50 -12 -34 Z`} fill="#c92f2a" />
        <path d="M-25 17 V-16 Q-24 -40 2 -40 Q27 -38 27 -14 V17 Q2 26 -25 17 Z" fill="#c3ccd6" />
        <path d="M-2 -8 H27 M-2 -1 H27" fill="none" strokeWidth="4" />
        <path d="M12 6 v10 M19 6 v9" fill="none" />
        <path d="M2 -40 V22" fill="none" stroke={GOLD} strokeWidth="4" />
      </g>
    ),
    back: (p) => <Cape color="#2f4f9a" trim={GOLD} {...p} />,
    hand: held(30, <Sword long={72} />),
    shield: () => (
      <g stroke={INK} strokeWidth="2">
        <path d="M-25 -30 H25 V2 Q22 24 0 36 Q-22 24 -25 2 Z" fill="#f0ece0" />
        <path d="M0 -24 V26 M-18 -8 H18" stroke="#b52a26" strokeWidth="9" />
      </g>
    ),
  },
  SAMURAI: {
    torso: () => (
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <path d="M-12 1 H13 L11 42 H-10 Z" fill="#9c2420" />
        <path d="M-11 13 H12 M-11 24 H12 M-10 34 H11" fill="none" stroke={GOLD} />
        <path d="M-13 44 H14 L18 72 H7 L2 58 L-4 72 H-17 Z" fill="#2b2038" />
        <path d="M-17 -2 H0 L-4 16 H-19 Z" fill="#7a1a18" />
      </g>
    ),
    head: () => (
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <path d="M8 -36 Q-4 -62 -26 -64 Q-12 -52 -8 -36 Z M14 -36 Q22 -62 42 -64 Q34 -52 28 -34 Z" fill={GOLD} />
        <path d="M-24 -10 Q-26 -40 2 -40 Q28 -38 26 -12 Z" fill="#9c2420" />
        <path d="M-24 -14 Q-42 -4 -40 16 L-14 8 L-12 -10 Z" fill="#7a1a18" />
        <path d="M-37 4 L-14 -2 M-25 -14 L27 -14" fill="none" stroke={GOLD} />
        <path d="M2 8 Q16 14 24 6 L20 22 Q10 27 2 20 Z" fill="#3a1512" />
      </g>
    ),
    back: () => (
      <g>
        <path d="M-18 40 V-66" stroke={WOOD} strokeWidth="4" />
        <rect x="-46" y="-66" width="28" height="52" fill="#f4ead6" stroke={INK} strokeWidth="2" />
        <circle cx="-32" cy="-40" r="9" fill="#c92f2a" />
      </g>
    ),
    hand: held(42, <Sword curve={13} long={76} guard="#2a1a10" />),
  },
  PIRATES: {
    torso: () => (
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <path d="M-11 1 H12 L11 44 H-10 Z" fill="#f4f0e4" />
        <path d="M-9 10 H10 M-9 20 H11 M-9 30 H10" fill="none" stroke="#b52a26" strokeWidth="4" />
        <path d="M-13 1 L-2 1 L-5 62 L-17 58 Z" fill="#2c2320" />
        <path d="M-13 45 H13" stroke="#4a2e19" strokeWidth="7" />
        <rect x="3" y="41" width="9" height="9" fill={GOLD} />
      </g>
    ),
    head: () => (
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <path d="M-23 -10 Q-22 -26 0 -26 Q24 -26 23 -12 Z" fill="#b52a26" />
        <path d="M-40 -16 Q-30 -30 -20 -30 Q-14 -54 4 -52 Q22 -50 24 -30 Q36 -28 40 -16 Q0 -32 -40 -16 Z" fill="#171310" />
        <circle cx="4" cy="-39" r="6" fill="#f4f0e4" />
        <path d="M-6 -30 l20 -6 M-6 -36 l20 6" stroke="#f4f0e4" />
        <path d="M-22 -14 L4 -6" fill="none" strokeWidth="3" />
        <ellipse cx="11" cy="-4" rx="8" ry="7" fill="#171310" />
      </g>
    ),
    back: (p) => <Cape color="#8a2430" trim={GOLD} {...p} />,
    hand: held(36, <Sword curve={15} long={56} />),
  },
};

// The pieces for one outfit, keyed by the joint they hang from.
// pop: 0..1 as a new outfit appears. wind: 0..1 from how fast he is moving.
export function dress(name, { pose, time, wind, pop, crouch }) {
  const outfit = OUTFITS[name];
  const p = { time, wind, crouch };
  const c = pop - 1;
  const size = 1 + 2.7 * c * c * c + 1.7 * c * c; // a soft bounce as it arrives
  const piece = (Part, place) => Part && <g transform={`${place} scale(${size})`} strokeLinecap="round">{Part(p)}</g>;
  // Cancel the arm's rotation so that things in the hand stay upright.
  const upright = (side) => -(pose.spine + pose[`${side}Shoulder`] + pose[`${side}Elbow`]);

  return {
    head: piece(outfit.head, "translate(0 22) rotate(180)"),
    torso: piece(outfit.torso, "translate(0 64) rotate(180)"),
    neck: piece(outfit.neck, "translate(0 64) rotate(180)"),
    back: piece(outfit.back, "translate(0 64) rotate(180)"),
    hand: piece(outfit.hand, `translate(0 6) rotate(${upright("right")})`),
    shield: piece(outfit.shield, `translate(0 4) rotate(${upright("left")})`),
  };
}
