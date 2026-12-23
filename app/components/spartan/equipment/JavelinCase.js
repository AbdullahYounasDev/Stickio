import { BRONZE, CRIMSON, INK, LEATHER, STEEL, WOOD } from "../palette";

// The case of javelins slung on his back. count: how many are left in it.
// Drawn in the torso's frame: (0, 0) is the base of the neck, y runs down the back.
export default function JavelinCase({ count }) {
  return (
    <g transform="translate(-23 22) rotate(-30)" stroke={INK} strokeWidth="2" strokeLinejoin="round">
      {[[-8, -52], [0, -62], [8, -48]].slice(0, count).map(([x, top]) => (
        <g key={x}>
          <path d={`M${x} -18 V${top}`} stroke={WOOD} strokeWidth="4.5" />
          <path d={`M${x} ${top - 17} L${x + 5} ${top} H${x - 5} Z`} fill={STEEL} />
        </g>
      ))}
      <path d="M-13 -22 H13 L9 40 Q0 46 -9 40 Z" fill={LEATHER} />
      <path d="M-13 -17 H13 M-11 18 H11" stroke={BRONZE} strokeWidth="5" />
      <path d="M-4 -4 L0 6 L4 -4" fill="none" stroke={CRIMSON} strokeWidth="3" />
    </g>
  );
}
