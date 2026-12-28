import { TWIN_LENGTH } from "../weapons";
import { BRONZE, BRONZE_LIGHT, CRIMSON, INK, LEATHER } from "../palette";

// One of the pair: a short blade that hooks forward, broad near the point, so that the two
// are known by their outline alone. (0, 0) is the grip; the point is up.
export default function TwinBlade() {
  const tip = -TWIN_LENGTH;
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
      <path d={`M-4 -10 Q-10 -38 0 -58 Q9 -74 24 ${tip} Q22 -62 14 -48 Q4 -30 5 -10 Z`} fill="#e6edf3" />
      <path d={`M0 -14 Q-3 -40 8 -60 L18 ${tip + 8}`} fill="none" stroke="#8d9aa6" strokeWidth="1.5" />
      <path d="M-10 -10 Q0 -16 11 -10 L9 -5 H-8 Z" fill={BRONZE_LIGHT} />
      <rect x="-4" y="-6" width="8" height="19" rx="2" fill={LEATHER} />
      <circle cy="17" r="5" fill={BRONZE} />
      <path d="M-2 21 q-9 7 -7 19 q4 -7 8 -9 q0 7 4 11 q1 -11 -1 -21 Z" fill={CRIMSON} strokeWidth="1.5" />
    </g>
  );
}

TwinBlade.still = true; // drawn once, then stamped (see scene/paintTree)
