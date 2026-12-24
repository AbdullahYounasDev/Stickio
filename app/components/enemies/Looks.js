// The pieces a swordsman is drawn from: his colours, his head in its scarf, and his sword.
// The head and sword are also drawn on their own when they are knocked from him.
export const INK = "#140b10";
export const SKIN = "#cf9468", SKIN_FAR = "#a3704d";
export const BLOOD = "#a4161a", WOUND = "#7a0d10";
export const GOLD = "#d9a441", LEATHER = "#5a3620";

// Each man wears one of these, so a group does not look like copies.
const OUTFITS = [
  { scarf: "#17796f", scarfDark: "#0f544d", tunic: "#263457", far: "#182340", sash: "#a8243a" },
  { scarf: "#7a2c78", scarfDark: "#561f55", tunic: "#2b2b33", far: "#1b1b22", sash: "#d08a24" },
  { scarf: "#a32b2b", scarfDark: "#721c1c", tunic: "#33402f", far: "#222c20", sash: "#d9c08a" },
];
export const outfitOf = (seed = 0) => OUTFITS[Math.abs(seed) % OUTFITS.length];

// Centred on the middle of the head, face to the right: a wrapped headscarf with a long
// tail, a veil over the mouth and a sharp eye.
// bare: his headgear is gone. hatOnly: the headgear by itself.
export function Head({ dead, seed, time = 0, bare = false, hatOnly = false }) {
  const { scarf, scarfDark } = outfitOf(seed);
  const wave = Math.sin(time * 7 + seed) * 5, flick = Math.sin(time * 9.5 + seed) * 7;
  return (
    <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
      {!bare && (
        <g>
      {/* the tails of the scarf, stirring behind him */}
      <path d={`M-18 -6 C-32 ${-6 + wave} -42 ${8 - wave} -58 ${6 + flick} L-52 ${14 + flick} C-40 ${18 - wave} -30 ${8 + wave} -14 6 Z`} fill={scarf} />
      <path d={`M-17 2 C-28 ${8 - wave} -32 ${22 + wave} -44 ${26 - flick} L-36 ${30 - flick} C-26 ${28 + wave} -20 ${16} -10 10 Z`} fill={scarfDark} />
        </g>
      )}
      {!hatOnly && (
        <g>
      <circle r="20" fill={SKIN} />
      {/* veil over nose and mouth */}
      <path d="M-14 6 Q4 1 23 3 Q22 18 8 25 Q-6 24 -14 6 Z" fill={scarfDark} />
      <path d="M-6 12 Q6 10 18 11 M-4 18 Q6 17 13 17" fill="none" stroke={INK} strokeWidth="1.2" opacity="0.6" />
        </g>
      )}
      {bare ? (
        <path d="M-20 4 C-28 -18 -10 -30 6 -25 L2 -20 L12 -21 L9 -16 C-4 -18 -12 -8 -12 8 Z" fill="#2a1a14" />
      ) : (
        <g>
      {/* the wrap */}
      <path d="M-22 4 C-28 -26 0 -34 16 -26 C24 -22 25 -13 23 -8 C10 -12 -4 -12 -12 -6 C-16 -2 -16 6 -19 12 Z" fill={scarf} />
      <path d="M-20 -14 C-6 -24 10 -24 22 -15 M-17 -22 C-6 -29 6 -30 15 -25" fill="none" stroke={scarfDark} strokeWidth="3" />
      <path d="M-22 -6 C-8 -17 10 -17 23 -9" fill="none" stroke={GOLD} strokeWidth="3.6" />
      <circle cx="13" cy="-14" r="3.6" fill={GOLD} strokeWidth="1.5" />
        </g>
      )}
      {!hatOnly && (
        <g>
      {dead ? (
        <path d="M7 -5 l8 7 M15 -5 l-8 7" fill="none" strokeWidth="2.4" />
      ) : (
        <g>
          <path d="M5 -7 L20 -3" fill="none" strokeWidth="2.8" />
          <path d="M7 -1 Q12 -5 18 -1 Q12 3 7 -1 Z" fill="#fff" strokeWidth="1.2" />
          <circle cx="13.5" cy="-1" r="2" fill={INK} stroke="none" />
        </g>
      )}
        </g>
      )}
    </g>
  );
}

// A curved sabre pointing up from the grip at (0, 0): long blade with a groove along it,
// brass guard with curled ends, wrapped grip and a heavy pommel.
export function Blade() {
  return (
    // a sabre: the edge leads, on the rounded side, and the point sweeps back
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" transform="scale(-1 1)">
      <path d="M-5 -10 C-7 -34 -6 -60 4 -80 C9 -90 16 -97 24 -100 C20 -90 17 -80 16 -70 L11 -66 C8 -48 6 -28 6 -10 Z" fill="#e8eef5" />
      <path d="M-5 -10 C-7 -34 -6 -60 4 -80 C9 -90 16 -97 24 -100 C13 -86 6 -70 3 -50 C1 -36 1 -22 1 -10 Z" fill="#93a1b3" stroke="none" />
      <path d="M2 -16 C1 -40 4 -62 11 -78" fill="none" stroke="#5f6d80" strokeWidth="2" />
      <path d="M4.5 -18 C4 -38 6 -54 9 -64" fill="none" stroke="#fff" strokeWidth="1.3" />
      <path d="M-16 -13 Q-12 -6 0 -9 Q12 -6 17 -13 Q18 -4 8 -3 L-7 -3 Q-18 -4 -16 -13 Z" fill={GOLD} />
      <circle cy="-6.5" r="2.4" fill="#a8243a" strokeWidth="1" />
      <rect x="-4" y="-3" width="8" height="18" rx="2.5" fill={LEATHER} />
      <path d="M-4 1 L4 4 M-4 6 L4 9 M-4 11 L4 14" fill="none" stroke={GOLD} strokeWidth="1.2" />
      <path d="M-6 15 H6 Q8 22 0 24 Q-8 22 -6 15 Z" fill={GOLD} />
    </g>
  );
}

// drawn once, then stamped (see scene/paintTree)
Blade.still = true;
