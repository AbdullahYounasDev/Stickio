import { BRONZE, CRIMSON, INK, LEATHER, STEEL, WOOD } from "../palette";

// A throwing javelin lying along x, point forwards. (0, 0) is where the hand holds it.
export default function Javelin() {
  return (
    <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
      <rect x="-62" y="-3" width="124" height="6" rx="3" fill={WOOD} />
      <path d="M60 -6 L84 0 L60 6 L64 0 Z" fill={STEEL} />
      <rect x="54" y="-4" width="8" height="8" fill={BRONZE} />
      <path d="M-9 -3 V3 M-4 -3 V3 M1 -3 V3 M6 -3 V3" stroke={LEATHER} strokeWidth="3" />
      <path d="M-62 0 L-74 -7 L-64 -2 Z M-62 0 L-74 7 L-64 2 Z" fill={CRIMSON} />
    </g>
  );
}

// drawn once, then stamped (see scene/paintTree)
Javelin.still = true;
