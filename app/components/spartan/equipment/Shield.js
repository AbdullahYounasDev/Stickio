import { BRONZE, BRONZE_DARK, BRONZE_LIGHT, CRIMSON, CRIMSON_DARK, INK, LEATHER, WOOD } from "../palette";

// The aspis, a deep round shield. He carries it turned to the enemy, so from where we
// stand we see it from the side: a curved bowl, its painted face mostly pointing ahead.
// (0, 0) is the middle of the rim and x points towards the enemy.

// depth: how far the bowl swells forward. turn: how much of the face shows (half its width).
export function ShieldFront({ turn = 11 }) {
  const t = turn;
  const depth = t + 15;
  return (
    <g strokeLinejoin="round">
      {/* the far edge of the rim, which gives it thickness */}
      <ellipse cx="-5" rx={t} ry="44" fill={LEATHER} stroke={INK} strokeWidth="2.5" />
      {/* the bowl */}
      <path d={`M0 -44 C${depth * 1.25} -40 ${depth * 1.25} 40 0 44 C${-t * 1.3} 40 ${-t * 1.3} -40 0 -44 Z`} fill={BRONZE} stroke={INK} strokeWidth="2.5" />
      {/* painted field, squeezed by the angle */}
      <path d={`M1 -34 C${depth} -30 ${depth} 30 1 34 C${-t * 0.8} 28 ${-t * 0.8} -28 1 -34 Z`} fill={CRIMSON} stroke={BRONZE_DARK} strokeWidth="2.5" />
      <path d={`M1 -34 C${-t * 0.8} -28 ${-t * 0.8} 28 1 34 C${-t * 0.2} 20 ${-t * 0.2} -20 1 -34 Z`} fill={CRIMSON_DARK} />
      <path d={`M${-t * 0.3} 20 L${depth * 0.42} -22 L${depth * 0.66} 18`} fill="none" stroke={BRONZE_LIGHT} strokeWidth="4.5" />
      {/* light catching the forward curve, shade on the near rim */}
      <path d={`M${depth * 0.45} -36 C${depth * 0.98} -26 ${depth * 0.98} 4 ${depth * 0.82} 18`} fill="none" stroke="#fff" strokeWidth="3" opacity="0.6" strokeLinecap="round" />
      <path d={`M0 -44 C${-t * 1.3} -40 ${-t * 1.3} 40 0 44`} fill="none" stroke={BRONZE_DARK} strokeWidth="5" />
      <path d={`M-2 -42 C${-t * 1.25} -36 ${-t * 1.25} -4 ${-t * 1.05} 8`} fill="none" stroke={BRONZE_LIGHT} strokeWidth="1.8" />
    </g>
  );
}

// The hollow inside, which you see when the shield arm is on the far side of him.
export function ShieldInside() {
  return (
    <g>
      <path d="M2 -41 C34 -36 34 36 2 41 Z" fill={BRONZE_DARK} stroke={INK} strokeWidth="2.5" />
      <ellipse rx="19" ry="41" fill={BRONZE} stroke={INK} strokeWidth="2.5" />
      <ellipse cx="1" rx="14" ry="34" fill={WOOD} stroke={LEATHER} strokeWidth="2.5" />
      {/* the shadow inside the bowl */}
      <path d="M1 -34 C18 -28 18 28 1 34 C9 18 9 -18 1 -34 Z" fill={INK} opacity="0.3" />
      <path d="M-7 -28 V28 M2 -33 V33" stroke={LEATHER} strokeWidth="1.5" fill="none" />
      {[[0, -30], [0, 30], [-11, 0], [11, 0]].map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r="2.3" fill={BRONZE_LIGHT} />)}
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
