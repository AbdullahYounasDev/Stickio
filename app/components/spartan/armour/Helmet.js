import { BRONZE, BRONZE_DARK, BRONZE_LIGHT, CRIMSON, CRIMSON_DARK, INK } from "../palette";

// A Corinthian helmet with a horsehair crest. (0, 0) is the middle of the head, x forwards.
export default function Helmet({ time, wind }) {
  const sway = Math.sin(time * 6) * (1 + wind * 5);
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
      {/* crest */}
      <path d={`M20 -27 C20 -60 -30 -62 ${-38 - wind * 12 + sway} -18 L${-28 - wind * 8 + sway} -4 C-30 -30 -10 -42 14 -24 Z`} fill={CRIMSON} />
      <path d={`M12 -40 Q-14 -54 ${-32 - wind * 10 + sway} -16 M2 -34 Q-18 -38 ${-28 - wind * 9 + sway} -10`} fill="none" stroke={CRIMSON_DARK} />
      <path d="M-18 -24 Q2 -40 20 -25 L18 -20 Q0 -32 -16 -19 Z" fill={BRONZE_DARK} />
      {/* bowl, neck guard and cheek piece with the eye opening */}
      <path d="M-26 14 C-34 -40 30 -40 27 -6 L27 -2 L19 -2 L18 1 L25 4 L21 25 L8 20 L6 4 L-4 0 L-7 12 Q-16 20 -26 14 Z" fill={BRONZE} />
      <path d="M-25 -10 Q0 -20 27 -9" fill="none" stroke={BRONZE_DARK} strokeWidth="3" />
      <path d="M5 -3 L21 -4" fill="none" strokeWidth="4" />
      <path d="M-18 -18 Q-8 -28 6 -27" fill="none" stroke={BRONZE_LIGHT} strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}
