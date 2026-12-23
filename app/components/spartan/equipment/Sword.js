import { BRONZE, INK, LEATHER, STEEL, STEEL_DARK } from "../palette";

// A xiphos, the leaf-bladed short sword. (0, 0) is the middle of the grip; the blade points up.
export default function Sword() {
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
      <path d="M-4 -11 C-4 -28 -11 -38 -8 -52 L0 -68 L8 -52 C11 -38 4 -28 4 -11 Z" fill={STEEL} />
      <path d="M0 -14 V-60" stroke={STEEL_DARK} />
      <rect x="-11" y="-13" width="22" height="6" rx="3" fill={BRONZE} />
      <rect x="-3.5" y="-8" width="7" height="17" fill={LEATHER} />
      <circle cy="11" r="4.5" fill={BRONZE} />
    </g>
  );
}

// The empty sheath at his hip; the grip shows when the sword is put away.
export function Scabbard({ full }) {
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
      <path d="M-4 0 L-27 34 L-22 42 L-18 37 L5 6 Z" fill={LEATHER} />
      <path d="M-24 36 l6 5" stroke={BRONZE} strokeWidth="4" />
      {full && (
        <g transform="translate(5 -5) rotate(36)">
          <rect x="-9" y="-1" width="18" height="5" rx="2" fill={BRONZE} />
          <rect x="-3" y="-13" width="6" height="13" fill={LEATHER} />
          <circle cy="-15" r="4" fill={BRONZE} />
        </g>
      )}
    </g>
  );
}
