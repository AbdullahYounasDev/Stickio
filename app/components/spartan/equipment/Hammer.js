import { BRONZE, BRONZE_DARK, BRONZE_LIGHT, INK, LEATHER } from "../palette";

import { HAMMER_LENGTH as HEAD } from "../weapons";

// The hammer of the forge god. (0, 0) is the grip; the head is straight up, its striking
// face towards the front.
export default function Hammer() {
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
      <rect x="-4" y={-HEAD + 12} width="8" height={HEAD} rx="2" fill="#6b4526" />
      {/* a great block of bronze, banded at both faces */}
      <path d={`M-25 ${-HEAD - 14} H21 L27 ${-HEAD - 8} V${-HEAD + 16} L21 ${-HEAD + 22} H-25 Z`} fill={BRONZE} />
      <rect x="-30" y={-HEAD - 11} width="9" height="30" rx="2" fill={BRONZE_DARK} />
      <rect x="20" y={-HEAD - 11} width="9" height="30" rx="2" fill={BRONZE_DARK} />
      <path d={`M-18 ${-HEAD - 10} H16`} fill="none" stroke={BRONZE_LIGHT} strokeWidth="3" />
      {/* the forge still burns inside it */}
      <path d={`M-18 ${-HEAD + 2} L-8 ${-HEAD + 6} L-6 ${-HEAD - 3} L3 ${-HEAD + 4} L8 ${-HEAD + 13} L17 ${-HEAD + 8} M3 ${-HEAD + 4} L12 ${-HEAD - 4} M-8 ${-HEAD + 6} L-13 ${-HEAD + 15}`} fill="none" stroke="#ff6a1f" strokeWidth="3.5" strokeLinecap="round" />
      <path d={`M-18 ${-HEAD + 2} L-8 ${-HEAD + 6} L-6 ${-HEAD - 3} L3 ${-HEAD + 4} L8 ${-HEAD + 13}`} fill="none" stroke="#ffe08a" strokeWidth="1.2" strokeLinecap="round" />
      {/* leather wound round the grip */}
      <rect x="-5" y="-13" width="10" height="28" rx="2" fill={LEATHER} />
      <path d="M-5 -6 L5 -10 M-5 2 L5 -2 M-5 10 L5 6" fill="none" strokeWidth="1.5" />
      <circle cy="19" r="5" fill={BRONZE_DARK} />
    </g>
  );
}

Hammer.still = true; // drawn once, then stamped (see scene/paintTree)
