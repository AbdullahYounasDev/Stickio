import { BRONZE, BRONZE_DARK, BRONZE_LIGHT, CRIMSON, INK, LEATHER, WOOD } from "../palette";

// The aspis, a deep round shield seen a little from the side. (0, 0) is its centre.

// The painted face, with the lambda of Lacedaemon.
export function ShieldFace() {
  return (
    <g>
      <ellipse cx="4" rx="26" ry="38" fill={BRONZE_DARK} stroke={INK} strokeWidth="2.5" />
      <ellipse rx="26" ry="38" fill={BRONZE} stroke={INK} strokeWidth="2.5" />
      <ellipse rx="19" ry="29" fill={CRIMSON} stroke={BRONZE_DARK} strokeWidth="3" />
      <path d="M-12 18 L0 -20 L12 18" fill="none" stroke={BRONZE_LIGHT} strokeWidth="6" strokeLinejoin="round" />
      <path d="M-20 -14 Q-16 -30 -4 -34" fill="none" stroke="#fff" strokeWidth="3" opacity="0.5" strokeLinecap="round" />
    </g>
  );
}

// The hollow inside, which you see when the shield arm is on the far side of him.
export function ShieldInside() {
  return (
    <g>
      <ellipse cx="5" rx="27" ry="39" fill={BRONZE_DARK} stroke={INK} strokeWidth="2.5" />
      <ellipse rx="27" ry="39" fill={BRONZE} stroke={INK} strokeWidth="2.5" />
      <ellipse rx="22" ry="33" fill={WOOD} stroke={LEATHER} strokeWidth="2" />
      <path d="M-11 -29 V29 M2 -33 V33 M14 -25 V25" stroke={LEATHER} strokeWidth="1.5" fill="none" />
      {[[0, -28], [0, 28], [-16, 0], [16, 0]].map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r="2.5" fill={BRONZE_LIGHT} />)}
    </g>
  );
}

// The bronze band the forearm passes through. Drawn over the forearm, across the bone.
export function ArmStrap() {
  return (
    <g>
      <rect x="-10" y="-7" width="20" height="14" rx="5" fill={BRONZE} stroke={INK} strokeWidth="2" />
      <path d="M-6 0 H6" stroke={BRONZE_DARK} strokeWidth="2" />
    </g>
  );
}
