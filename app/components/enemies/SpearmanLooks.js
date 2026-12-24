// The spearman's gear: a long spear, a tall wicker shield and a pointed bronze cap.
import { GOLD, INK, LEATHER, SKIN } from "./Looks";

export const SPEAR_OUTFIT = { tunic: "#1f5a57", far: "#143b39", sash: "#c9862e" };
const BRONZE = "#b98a3c", BRONZE_LIGHT = "#f0d08a", BRONZE_DARK = "#7a5520";

// Pointing up from the grip at (0, 0): much longer than he is tall.
// buried: its head is inside something, and not to be seen.
export function Spear({ buried = false }) {
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M0 74 V-118" strokeWidth="9" />
      <path d="M0 74 V-118" stroke="#8a5a34" strokeWidth="5" />
      {/* butt spike */}
      <path d="M-5 70 L0 92 L5 70 Z" fill={BRONZE_DARK} />
      {/* leaf-shaped head with a rib down it, and a red pennant under it */}
      {!buried && (
        <g>
          <path d="M-3 -112 C-16 -128 -10 -144 0 -166 C10 -144 16 -128 3 -112 Z" fill="#e8eef5" />
          <path d="M0 -114 V-164 C10 -144 16 -128 3 -112 Z" fill="#93a1b3" stroke="none" />
          <path d="M0 -116 V-154" stroke="#fff" strokeWidth="1.4" />
        </g>
      )}
      <path d="M-3 -106 C-18 -104 -28 -92 -40 -96 C-32 -86 -30 -80 -38 -72 C-24 -78 -12 -88 -3 -94 Z" fill="#b3263a" />
      <path d="M-6 -112 H6 V-103 H-6 Z" fill={GOLD} />
      {/* wrapped grip */}
      <path d="M-4 -10 L4 -6 M-4 -2 L4 2 M-4 6 L4 10" stroke={GOLD} strokeWidth="1.6" />
    </g>
  );
}

// A tall curved shield of hide over wicker, turned to the enemy, so that we see it from the
// side. (0, 0) is the hand behind it, x forwards.
export function WickerShield() {
  return (
    <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
      {/* the boss, standing out towards the enemy */}
      <path d="M27 -18 Q48 -12 48 -3 Q48 6 27 12 Z" fill={BRONZE} />
      {/* a thick board bowed forwards, flat at top and foot: wooden back near, bronze face beyond */}
      <path d="M-4 -54 L16 -58 Q34 -34 34 -3 Q34 28 16 50 L-4 46 Q10 22 10 -3 Q10 -32 -4 -54 Z" fill="#8a5a34" />
      <path d="M6 -56 L16 -58 Q34 -34 34 -3 Q34 28 16 50 L6 48 Q22 26 22 -3 Q22 -34 6 -56 Z" fill={BRONZE} />
      <path d="M1 -38 L19 -36 M2 30 L20 29" fill="none" stroke={SPEAR_OUTFIT.sash} strokeWidth="5" />
      <path d="M28 -32 Q31 -20 31 -8" fill="none" stroke={BRONZE_LIGHT} strokeWidth="2.5" strokeLinecap="round" />
      {/* the strap they hold it by */}
      <path d="M12 -13 Q-5 -3 12 8" fill="none" stroke={LEATHER} strokeWidth="4" />
    </g>
  );
}

// A pointed bronze cap with a tassel, a cloth over the neck and a short beard. Face to the right.
export function SpearmanHead({ dead, time = 0, bare = false, hatOnly = false }) {
  const stir = Math.sin(time * 7) * 4;
  return (
    <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
      {!bare && (
        <g>
      {/* cloth falling behind the neck */}
      <path d={`M-16 -8 C-30 0 -34 ${16 + stir} -40 ${30 + stir} L-20 26 C-16 18 -12 12 -8 8 Z`} fill={SPEAR_OUTFIT.sash} />
        </g>
      )}
      {!hatOnly && (
        <g>
      <circle r="20" fill={SKIN} />
      {/* beard along the jaw */}
      <path d="M-8 10 Q4 14 20 6 Q20 22 8 28 Q-4 26 -8 10 Z" fill="#2a1a14" />
      {dead ? (
        <path d="M7 -3 l8 7 M15 -3 l-8 7" fill="none" strokeWidth="2.4" />
      ) : (
        <g>
          <path d="M5 -5 L20 -2" fill="none" strokeWidth="2.8" />
          <circle cx="13" cy="2" r="2.4" fill={INK} stroke="none" />
        </g>
      )}
        </g>
      )}
      {bare ? (
        <path d="M-20 2 C-26 -18 -8 -29 8 -23 L4 -18 L14 -18 L10 -14 C-4 -16 -12 -8 -12 6 Z" fill="#2a1a14" />
      ) : (
        <g>
      {/* the cap */}
      <path d="M-22 -4 C-22 -24 -8 -30 0 -46 C8 -30 22 -24 24 -8 Q0 -16 -22 -4 Z" fill={BRONZE} />
      <path d="M-2 -40 C-8 -28 -16 -22 -18 -9" fill="none" stroke={BRONZE_LIGHT} strokeWidth="3" />
      <path d="M-22 -5 Q0 -17 24 -9" fill="none" stroke={BRONZE_DARK} strokeWidth="5" />
      <circle cy="-47" r="3.5" fill={GOLD} strokeWidth="1.5" />
      <path d={`M0 -48 C-14 -56 -26 ${-48 + stir} -34 ${-36 + stir} C-24 -42 -12 -42 0 -48 Z`} fill="#b3263a" />
        </g>
      )}
    </g>
  );
}

// A long coat with a vest of bronze scales over it, drawn from the shoulders down.
export function Coat() {
  return (
    <g>
      <path d="M-15 -1 Q0 -8 15 -1 L13 40 L22 96 L8 92 L0 100 L-8 92 L-20 96 L-13 40 Z" fill={SPEAR_OUTFIT.tunic} strokeWidth="2.5" />
      <path d="M-14 0 Q0 -6 14 0 L12 46 L-12 46 Z" fill={BRONZE} strokeWidth="2" />
      <path d="M-13 9 q4 6 8 0 q4 6 8 0 q4 6 9 0 M-12 20 q4 6 8 0 q4 6 8 0 q4 6 8 0 M-12 31 q4 6 8 0 q4 6 8 0 q4 6 8 0" fill="none" stroke={BRONZE_DARK} strokeWidth="2" />
      <path d="M-13 44 Q0 50 13 44 L13 58 Q0 64 -13 58 Z" fill={SPEAR_OUTFIT.sash} strokeWidth="2" />
      <path d="M-14 5 L13 42" fill="none" stroke={LEATHER} strokeWidth="5" />
      <path d="M-19 92 L-9 87 M21 92 L9 87" fill="none" stroke={GOLD} strokeWidth="2.5" />
    </g>
  );
}

Spear.still = WickerShield.still = Coat.still = true;
