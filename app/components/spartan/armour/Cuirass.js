import { kit } from "../suits";

// Both drawn in the torso's frame: (0, 0) is the base of the neck, y runs down to the hips.

// The bronze breastplate shaped to the chest.
export default function Cuirass({ suit }) {
  const { ink: INK, bronze: BRONZE, bronzeDark: BRONZE_DARK, bronzeLight: BRONZE_LIGHT, leather: LEATHER } = kit(suit);
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
      <path d="M-13 0 Q2 -5 14 1 Q21 16 15 28 L11 52 H-11 L-13 28 Q-17 12 -13 0 Z" fill={BRONZE} />
      <path d="M-6 17 Q4 26 17 16 M3 27 V48 M-4 34 H10 M-3 42 H9" fill="none" stroke={BRONZE_DARK} />
      <path d="M-8 4 Q-11 14 -8 24" fill="none" stroke={BRONZE_LIGHT} strokeWidth="3" strokeLinecap="round" />
      <path d="M-10 0 L13 47" fill="none" stroke={LEATHER} strokeWidth="4" />
    </g>
  );
}

// The skirt of leather strips (pteruges), which swings as he moves.
export function Pteruges({ swing, suit }) {
  const { ink: INK, bronzeDark: BRONZE_DARK, bronzeLight: BRONZE_LIGHT, leather: LEATHER, cloth: CRIMSON } = kit(suit);
  return (
    <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
      <path d="M-12 56 L12 56 L16 76 L-16 76 Z" fill={CRIMSON} />
      {[-13, -6, 1, 8].map((x, n) => (
        <g key={x} transform={`rotate(${swing * (n - 1.5) * 4} ${x + 3} 56)`}>
          <path d={`M${x} 56 h6 v19 l-3 4 l-3 -4 Z`} fill={LEATHER} />
          <circle cx={x + 3} cy="72" r="1.8" fill={BRONZE_LIGHT} />
        </g>
      ))}
      <rect x="-14" y="50" width="28" height="8" rx="3" fill={BRONZE_DARK} />
    </g>
  );
}

// drawn once, then stamped (see scene/paintTree)
Cuirass.still = true;
Pteruges.still = ({ swing, suit }) => `${Math.round(swing * 5)} ${suit}`;
