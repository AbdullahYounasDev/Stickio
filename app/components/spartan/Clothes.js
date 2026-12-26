// What he wears at home: a plain tunic and a cord. No bronze, no leather.
import { INK } from "./palette";

// The torso's frame: (0, 0) is the base of the neck, y runs down to the hips.
export function Tunic() {
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
      <path d="M-13 0 Q0 -6 13 0 L11 30 L13 58 H-13 L-11 30 Z" fill="#d8cbb0" />
      <path d="M-6 -2 L1 12 L8 -2 M-4 20 L-2 46 M6 26 L5 44" fill="none" stroke="#a8987a" />
      <path d="M-12 47 Q0 52 12 47" fill="none" stroke="#7a4a2a" strokeWidth="4" />
    </g>
  );
}

export function Hem({ swing }) {
  return <path d={`M-13 54 H13 L${18 + swing * 3} 80 Q2 85 ${-18 + swing * 3} 80 Z`} fill="#d8cbb0" stroke={INK} strokeWidth="2" strokeLinejoin="round" />;
}
