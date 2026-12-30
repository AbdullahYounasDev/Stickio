import { BRONZE, BRONZE_DARK, INK, LEATHER } from "../palette";
import { ZEUS_LENGTH as HEAD } from "../weapons";

const IRON = "#3a4252", IRON_DARK = "#232936", GLOW = "#7fd4ff", WHITE = "#eaf8ff";

// Two crescent blades back to back, and the line along each edge where the lightning sits.
const BLADE = (side) => `M${side * 4} ${-HEAD - 10} C${side * 16} ${-HEAD - 14} ${side * 28} ${-HEAD - 22} ${side * 33} ${-HEAD - 30} C${side * 50} ${-HEAD - 10} ${side * 50} ${-HEAD + 18} ${side * 33} ${-HEAD + 36} C${side * 28} ${-HEAD + 24} ${side * 16} ${-HEAD + 14} ${side * 4} ${-HEAD + 12} Z`;
const EDGE = (side) => `M${side * 33} ${-HEAD - 30} C${side * 50} ${-HEAD - 10} ${side * 50} ${-HEAD + 18} ${side * 33} ${-HEAD + 36}`;

// The axe of the sky father. (0, 0) is the grip; the head is straight up.
export default function ZeusAxe() {
  return (
    <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
      <rect x="-4.5" y={-HEAD - 8} width="9" height={HEAD + 32} rx="3" fill={IRON_DARK} />
      {[-1, 1].map((side) => (
        <g key={side}>
          <path d={BLADE(side)} fill={IRON} />
          {/* its edge burns blue-white */}
          <path d={EDGE(side)} fill="none" stroke={GLOW} strokeWidth="9" opacity="0.45" />
          <path d={EDGE(side)} fill="none" stroke={WHITE} strokeWidth="2.5" />
          {/* a Greek key scratched into the flat */}
          <path d={`M${side * 14} ${-HEAD - 5} h${side * 14} v12 h${side * -9} v-6 h${side * 4}`} fill="none" stroke={BRONZE} strokeWidth="2" />
        </g>
      ))}
      <rect x="-8" y={-HEAD - 14} width="16" height="30" rx="3" fill={BRONZE_DARK} />
      <path d={`M0 ${-HEAD - 14} L-5 ${-HEAD - 26} L0 ${-HEAD - 40} L5 ${-HEAD - 26} Z`} fill={WHITE} />
      <path d={`M-1 ${-HEAD - 8} L4 ${-HEAD} L-3 ${-HEAD + 2} L2 ${-HEAD + 11}`} fill="none" stroke={GLOW} strokeWidth="2.5" />
      <rect x="-5.5" y="-12" width="11" height="28" rx="2" fill={LEATHER} />
      <circle cy="26" r="6" fill={BRONZE} />
    </g>
  );
}

ZeusAxe.still = true; // drawn once, then stamped (see scene/paintTree)
