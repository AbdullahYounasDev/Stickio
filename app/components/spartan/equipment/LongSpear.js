import { BRONZE, BRONZE_DARK, BRONZE_LIGHT, CRIMSON, INK, LEATHER } from "../palette";

import { SPEAR_LENGTH as BLADE } from "../weapons";

const BUTT = 66; // and from the grip to the spike at the other end

// A dory, the long spear of the hoplite. (0, 0) is the grip; the point is straight up.
export default function LongSpear() {
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
      <rect x="-3.5" y={-BLADE + 36} width="7" height={BLADE - 36 + BUTT - 12} rx="2" fill="#8a5a2c" />
      {/* a broad leaf of a head */}
      <path d={`M0 ${-BLADE} Q14 ${-BLADE + 20} 6 ${-BLADE + 36} L3 ${-BLADE + 42} H-3 L-6 ${-BLADE + 36} Q-14 ${-BLADE + 20} 0 ${-BLADE} Z`} fill={BRONZE_LIGHT} />
      <path d={`M0 ${-BLADE + 4} V${-BLADE + 38}`} fill="none" stroke={BRONZE_DARK} strokeWidth="1.5" />
      {/* a red tassel under it */}
      <path d={`M-4 ${-BLADE + 42} q-14 10 -11 26 q5 -10 9 -12 q-1 10 4 16 q1 -14 6 -28 Z`} fill={CRIMSON} strokeWidth="1.5" />
      <rect x="-5" y={-BLADE + 40} width="10" height="7" rx="2" fill={BRONZE} />
      {/* wrapped grip, and the spike at the butt */}
      <rect x="-4.5" y="-11" width="9" height="22" rx="2" fill={LEATHER} />
      <path d={`M-5 ${BUTT - 14} H5 L0 ${BUTT} Z`} fill={BRONZE} />
    </g>
  );
}

LongSpear.still = true; // drawn once, then stamped (see scene/paintTree)
