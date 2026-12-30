import { kit } from "../suits";

// The red cloak, pinned at the shoulder. It hangs heavy when he stands and streams when he runs.
export default function Cape({ time, wind, suit }) {
  const { ink: INK, bronze: BRONZE, cape: CRIMSON, capeDark: CRIMSON_DARK, capeLength: long = 1, capeFlare: flare = 0 } = kit(suit);
  const out = 16 + wind * 66 + flare;
  const hem = (100 - wind * 48) * long;
  const wave = (n) => Math.sin(time * (5 + wind * 4) - n) * (2 + wind * 8);
  return (
    <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
      <path d={`M2 -4 C-20 -6 ${-out * 0.6} ${20 + wave(0)} ${-out} ${hem * 0.72 + wave(1)} L${-out + 8} ${hem + wave(2)} C${-out * 0.6} ${hem - 8 + wave(3)} -20 ${hem + 2} -6 ${hem - 6} Q-2 40 2 -4 Z`} fill={CRIMSON} />
      <path d={`M-4 4 Q${-out * 0.45} ${34 + wave(1)} ${-out * 0.66} ${hem * 0.86 + wave(2)} M-6 22 Q-16 ${56 + wave(2)} -15 ${hem - 12}`} fill="none" stroke={CRIMSON_DARK} strokeWidth="3" />
      <circle cx="-2" cy="1" r="5" fill={BRONZE} />
    </g>
  );
}
