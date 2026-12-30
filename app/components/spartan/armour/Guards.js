import { kit } from "../suits";

// Limb armour, drawn along a bone: (0, 0) is its upper joint and y runs down it.

// Greaves over the shins, with a knee cap.
export const Greave = ({ suit }) => {
  const { ink: INK, bronze: BRONZE, bronzeDark: BRONZE_DARK, bronzeLight: BRONZE_LIGHT } = kit(suit);
  return (
  <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
    <path d="M-8 2 Q0 -9 10 0 Q13 20 6 48 H-5 Q-11 24 -8 2 Z" fill={BRONZE} />
    <path d="M3 8 Q6 24 2 44" fill="none" stroke={BRONZE_LIGHT} />
    <path d="M-7 8 Q1 14 10 7" fill="none" stroke={BRONZE_DARK} />
  </g>
  );
};

// The guard on the forearm.
export const Bracer = ({ suit }) => {
  const { ink: INK, bronze: BRONZE, leather: LEATHER } = kit(suit);
  return (
  <g stroke={INK} strokeWidth="2">
    <path d="M-8 16 H8 L7 36 H-7 Z" fill={LEATHER} />
    <path d="M-8 20 H8 M-7 32 H7" stroke={BRONZE} strokeWidth="3" />
  </g>
  );
};

// The shoulder piece.
export const Pauldron = ({ suit }) => {
  const { ink: INK, bronze: BRONZE } = kit(suit);
  return (
    <path d="M-10 6 Q-12 -10 0 -10 Q12 -10 10 6 Q0 12 -10 6 Z" fill={BRONZE} stroke={INK} strokeWidth="2" />
  );
};

// Sandal straps over the foot.
export const Sandal = ({ suit }) => {
  const { leather: LEATHER } = kit(suit);
  return (
    <path d="M-7 0 L7 6 M-7 9 L7 13 M7 -1 V16" fill="none" stroke={LEATHER} strokeWidth="2.5" />
  );
};

// drawn once, then stamped (see scene/paintTree)
Greave.still = Bracer.still = Pauldron.still = Sandal.still = true;
