import { kit } from "../suits";

// The aspis, a deep round shield. He carries it turned to the enemy, so from where we
// stand we see it from the side: a curved bowl, its painted face mostly pointing ahead.
// (0, 0) is the middle of the rim and x points towards the enemy.

// depth: how far the bowl swells forward. turn: how much of the face shows (half its width).
export function ShieldFront({ turn = 11, suit }) {
  const { ink: INK, bronze: BRONZE, bronzeDark: BRONZE_DARK, bronzeLight: BRONZE_LIGHT, leather: LEATHER, field: CRIMSON, fieldDark: CRIMSON_DARK } = kit(suit);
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
export function ShieldInside({ suit }) {
  const { ink: INK, bronze: BRONZE, bronzeDark: BRONZE_DARK, bronzeLight: BRONZE_LIGHT, leather: LEATHER, wood: WOOD } = kit(suit);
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

// Cracks that spread as it takes blows. wear: 0 sound, 1 cracked, 2 nearly gone.
export function Cracks({ wear, suit }) {
  const { ink: INK } = kit(suit);
  if (!wear) return null;
  return (
    <g fill="none" stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
      <path d="M2 -40 L8 -24 L1 -12 L10 0 L4 9" />
      {wear > 1 && <path d="M10 0 L20 8 M1 -12 L-9 -8 M4 9 L9 24 L1 41 M8 -24 L19 -28" />}
    </g>
  );
}

// The two halves of a broken one, lying where they fell.
export function BrokenShield({ suit }) {
  const { ink: INK, bronze: BRONZE, field: CRIMSON } = kit(suit);
  return (
    <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round" fill={BRONZE}>
      <path d="M-13 -46 C14 -40 16 -20 10 -6 L1 -13 L-8 -4 L-14 -10 Z" transform="translate(-7 -6) rotate(-14)" />
      <path d="M-14 2 L-6 9 L3 0 L10 8 C14 26 6 42 -13 46 Z" transform="translate(6 8) rotate(18)" />
      <path d="M-4 -30 l6 8 M-2 26 l5 -7" stroke={CRIMSON} strokeWidth="6" />
    </g>
  );
}

// The bronze band the forearm passes through. Drawn over the forearm, across the bone.
export function ArmStrap({ suit }) {
  const { ink: INK, bronze: BRONZE, bronzeDark: BRONZE_DARK } = kit(suit);
  return (
    <g>
      <rect x="-10" y="-7" width="20" height="14" rx="5" fill={BRONZE} stroke={INK} strokeWidth="2" />
      <path d="M-6 0 H6" stroke={BRONZE_DARK} strokeWidth="2" />
    </g>
  );
}

// drawn once, then stamped (see scene/paintTree)
// the front turns smoothly as it is raised: whole degrees are near enough
ShieldFront.still = ({ turn = 11, suit }) => `${Math.round(turn)} ${suit}`;
ShieldInside.still = Cracks.still = BrokenShield.still = ArmStrap.still = true;
