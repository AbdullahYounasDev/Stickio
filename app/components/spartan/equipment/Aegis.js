import { BRONZE, BRONZE_DARK, BRONZE_LIGHT, INK } from "../palette";

const GOLD = "#f4c542", GOLD_DARK = "#a8761c", SNAKE = "#4f7a4a", EYE = "#8ff0d0";

// The gorgon in the middle of it: a mane of snakes, staring eyes, bared teeth. Our own.
// Drawn about (0, 0), some 40 across.
function Gorgon() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* snakes writhing out from her head, each with its own head */}
      <g fill="none" stroke={SNAKE} strokeWidth="4">
        <path d="M-7 -10 Q-18 -12 -15 -21 M-2 -13 Q-6 -24 2 -23 M6 -12 Q15 -19 10 -24 M10 -5 Q22 -8 19 -15 M-11 -3 Q-22 0 -21 -9 M-11 6 Q-21 9 -17 17 M11 6 Q21 8 18 17" />
      </g>
      {[[-15, -21], [2, -23], [10, -24], [19, -15], [-21, -9], [-17, 17], [18, 17]].map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r="2.8" fill={SNAKE} stroke={INK} strokeWidth="1" />)}
      <path d="M0 -14 C10 -14 13 -6 12 2 C11 12 5 17 0 17 C-5 17 -11 12 -12 2 C-13 -6 -10 -14 0 -14 Z" fill={BRONZE_LIGHT} stroke={INK} strokeWidth="1.8" />
      <path d="M-9 -6 L-2 -2 M9 -6 L2 -2" fill="none" stroke={INK} strokeWidth="2.4" />
      <circle cx="-5" cy="0" r="2.6" fill={EYE} stroke={INK} strokeWidth="1" />
      <circle cx="5" cy="0" r="2.6" fill={EYE} stroke={INK} strokeWidth="1" />
      <path d="M0 1 L-2 6 H2" fill="none" stroke={BRONZE_DARK} strokeWidth="1.5" />
      <path d="M-6 10 Q0 7 6 10 Q0 15 -6 10 Z" fill={INK} />
      <path d="M-4 9 L-3 12 M4 9 L3 12" fill="none" stroke="#fff" strokeWidth="1.3" />
    </g>
  );
}

// Seen face on, as it spins through the air or stands on the road. r: 40.
export function AegisFace() {
  return (
    <g strokeLinejoin="round">
      <circle r="40" fill={GOLD} stroke={INK} strokeWidth="2.5" />
      <circle r="33" fill={BRONZE} stroke={GOLD_DARK} strokeWidth="2.5" />
      <Gorgon />
      {Array.from({ length: 12 }, (_, n) => <circle key={n} cx={Math.cos((n * Math.PI) / 6) * 36.5} cy={Math.sin((n * Math.PI) / 6) * 36.5} r="1.8" fill={GOLD_DARK} />)}
      <path d="M-27 -22 Q-10 -37 12 -32" fill="none" stroke="#fff" strokeWidth="3" opacity="0.55" strokeLinecap="round" />
    </g>
  );
}

// On his arm, turned towards the enemy (x), so its face is seen at a slant.
export function AegisArm() {
  return (
    <g strokeLinejoin="round">
      <ellipse cx="-5" rx="23" ry="45" fill={BRONZE_DARK} stroke={INK} strokeWidth="2.5" />
      <ellipse cx="3" rx="25" ry="45" fill={GOLD} stroke={INK} strokeWidth="2.5" />
      <ellipse cx="4" rx="20" ry="37" fill={BRONZE} stroke={GOLD_DARK} strokeWidth="2.5" />
      <g transform="translate(5 0) scale(0.78 1.22)"><Gorgon /></g>
      <path d="M8 -40 Q22 -30 26 -8" fill="none" stroke="#fff" strokeWidth="3" opacity="0.6" strokeLinecap="round" />
    </g>
  );
}

AegisFace.still = AegisArm.still = true; // drawn once, then stamped (see scene/paintTree)
