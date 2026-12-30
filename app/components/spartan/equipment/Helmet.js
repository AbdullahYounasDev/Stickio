import { kit } from "../suits";

// A crest made larger from its holder, for the suits that have it so.
const grown = (size, crest) => (size === 1 ? crest : <g transform={`translate(0 -28) scale(${size}) translate(0 28)`}>{crest}</g>);

// A Corinthian helmet with a horsehair crest. It is a thing of its own: he wears it,
// loses it and picks it up again. (0, 0) is the middle of the head, x forwards.
export default function Helmet({ time = 0, wind = 0, suit }) {
  const { ink: INK, bronze: BRONZE, bronzeDark: BRONZE_DARK, bronzeLight: BRONZE_LIGHT, crest: CRIMSON, crestDark: CRIMSON_DARK, crestSize = 1 } = kit(suit);
  const sway = Math.sin(time * 6) * (1 + wind * 5);
  const tail = -38 - wind * 12 + sway;
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
      {grown(crestSize, <>
        {/* crest of horsehair, standing on its holder */}
        <path d={`M22 -28 C24 -66 -30 -70 ${tail - 2} -20 L${tail + 8} -2 C-32 -34 -8 -46 14 -28 Z`} fill={CRIMSON} />
        <path d={`M16 -44 Q-14 -62 ${tail + 4} -18 M12 -37 Q-16 -48 ${tail + 9} -12 M8 -52 l3 9 M-4 -55 l1 10 M-16 -52 l-2 10 M-26 -43 l-4 9`} fill="none" stroke={CRIMSON_DARK} strokeWidth="1.6" />
      </>)}
      <path d="M-18 -24 Q2 -42 20 -25 L17 -19 Q0 -33 -15 -18 Z" fill={BRONZE_DARK} />
      {/* bowl, flared neck guard, cheek piece and the eye opening */}
      <path d="M-30 17 C-24 8 -27 -2 -27 -10 C-27 -40 29 -40 27 -7 L27 -2 L19 -2 L18 3 L26 6 L22 27 L9 22 L5 5 L-4 1 L-6 13 Q-15 22 -30 17 Z" fill={BRONZE} />
      <path d="M-27 -10 C-27 -26 -16 -33 -6 -33 C-18 -24 -19 -4 -22 12 L-28 15 C-24 7 -27 -2 -27 -10 Z" fill={BRONZE_DARK} stroke="none" />
      <path d="M-26 -9 Q0 -21 27 -9 M-26 -5 Q0 -17 27 -5" fill="none" stroke={BRONZE_DARK} strokeWidth="1.8" />
      <path d="M5 -3 L22 -4" fill="none" strokeWidth="4" />
      <path d="M22 -4 L23 9" fill="none" stroke={BRONZE_LIGHT} strokeWidth="3" />
      <path d="M-16 -20 Q-6 -31 10 -28" fill="none" stroke={BRONZE_LIGHT} strokeWidth="3" strokeLinecap="round" />
      {[[-18, -9], [-6, -13], [8, -13], [20, -10]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.6" fill={BRONZE_LIGHT} stroke="none" />)}
    </g>
  );
}

// His long hair and face, seen when the helmet is gone.
export function BareHead({ suit }) {
  const { ink: INK, crest: CRIMSON, hair: HAIR } = kit(suit);
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
      <path d="M14 -18 C4 -30 -26 -28 -26 -2 Q-26 14 -34 26 Q-18 30 -12 16 Q-20 4 -8 -10 Q2 -18 14 -18 Z" fill={HAIR} />
      <path d="M-20 -12 Q0 -24 21 -10" fill="none" stroke={CRIMSON} strokeWidth="4" />
      <path d="M8 -5 l8 -1" fill="none" strokeWidth="3" />
      <path d="M2 8 Q10 26 20 12 Q14 16 10 12 Q6 8 2 8 Z" fill={HAIR} />
    </g>
  );
}

// drawn once, then stamped (see scene/paintTree)
BareHead.still = true;
// the crest sways: a few looks of it are enough
Helmet.still = ({ time = 0, wind = 0, suit }) => `${Math.round((-38 - wind * 12 + Math.sin(time * 6) * (1 + wind * 5)) / 2)} ${suit}`;
