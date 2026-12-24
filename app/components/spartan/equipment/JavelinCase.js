import { BRONZE, CRIMSON, INK, LEATHER, STEEL, WOOD } from "../palette";

// The case of javelins. count: how many are left in it. (0, 0) is its middle.
export function CaseBody({ count }) {
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
      {[[-8, -54], [0, -65], [8, -50]].slice(0, count).map(([x, top]) => (
        <g key={x}>
          <path d={`M${x} -18 V${top}`} stroke={WOOD} strokeWidth="4.5" />
          <path d={`M${x} ${top - 19} Q${x + 7} ${top - 6} ${x + 2} ${top} H${x - 2} Q${x - 7} ${top - 6} ${x} ${top - 19} Z`} fill={STEEL} />
          <path d={`M${x} ${top - 15} V${top - 2} M${x - 3} ${top + 3} H${x + 3}`} stroke={BRONZE} strokeWidth="2" />
        </g>
      ))}
      <path d="M-13 -22 H13 L9 40 Q0 46 -9 40 Z" fill={LEATHER} />
      <path d="M-13 -17 H13 M-11 18 H11" stroke={BRONZE} strokeWidth="5" />
      <path d="M-4 -4 L0 6 L4 -4" fill="none" stroke={CRIMSON} strokeWidth="3" />
      <path d="M-7 24 v10 M0 24 v12 M7 24 v10" stroke={BRONZE} strokeWidth="1.5" />
    </g>
  );
}

// Slung on his back, in the torso's frame: (0, 0) is the base of the neck, y runs down.
export default function JavelinCase({ count }) {
  return (
    <g transform="translate(-23 22) rotate(-30)">
      <CaseBody count={count} />
    </g>
  );
}

// drawn once, then stamped (see scene/paintTree)
CaseBody.still = true;
