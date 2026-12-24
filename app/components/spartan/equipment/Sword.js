import { BRONZE, BRONZE_DARK, BRONZE_LIGHT, CRIMSON, INK, LEATHER, STEEL, STEEL_DARK } from "../palette";

export const SWORD_LENGTH = 90; // from the grip to the point

// A xiphos, the leaf-bladed short sword. (0, 0) is the middle of the grip; the blade points up.
export default function Sword() {
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
      {/* blade: one half catches the light, the other is in shade */}
      <path d="M-5 -14 C-5 -30 -13 -46 -10 -64 Q-7 -76 0 -90 Q7 -76 10 -64 C13 -46 5 -30 5 -14 Z" fill={STEEL} />
      <path d="M0 -14 V-89 Q7 -76 10 -64 C13 -46 5 -30 5 -14 Z" fill={STEEL_DARK} stroke="none" />
      <path d="M0 -18 V-80" stroke="#fff" strokeWidth="1.5" />
      <path d="M-6.5 -46 Q-9.5 -60 -4 -74" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
      {/* winged crossguard with a red stone */}
      <path d="M-17 -19 Q-10 -12 0 -15 Q10 -12 17 -19 Q16 -9 6 -8 L0 -5 L-6 -8 Q-16 -9 -17 -19 Z" fill={BRONZE} />
      <circle cy="-10.5" r="2.6" fill={CRIMSON} stroke={BRONZE_DARK} strokeWidth="1" />
      {/* wrapped grip and pommel */}
      <rect x="-4" y="-7" width="8" height="17" rx="2" fill={LEATHER} />
      <path d="M-4 -3 L4 0 M-4 2 L4 5 M-4 7 L3 9" stroke={BRONZE_LIGHT} strokeWidth="1.3" />
      <path d="M-7 10 H7 L5 16 Q0 20 -5 16 Z" fill={BRONZE} />
    </g>
  );
}

// The sheath at his hip; the grip shows when the sword is put away.
export function Scabbard({ full }) {
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
      <path d="M-3 -1 L-34 42 L-30 52 L-24 46 L7 7 Z" fill={LEATHER} />
      <path d="M-30 43 l8 6 M-6 6 l8 7" stroke={BRONZE} strokeWidth="4" />
      {full && (
        <g transform="translate(6 -4) rotate(36)">
          <path d="M-14 -1 Q0 6 14 -1 L12 4 Q0 9 -12 4 Z" fill={BRONZE} />
          <rect x="-3.5" y="-15" width="7" height="15" rx="2" fill={LEATHER} />
          <circle cy="-18" r="4.5" fill={BRONZE} />
        </g>
      )}
    </g>
  );
}

// drawn once, then stamped (see scene/paintTree)
Sword.still = Scabbard.still = true;
