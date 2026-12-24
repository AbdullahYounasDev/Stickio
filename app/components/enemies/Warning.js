// What to do about the blow that is coming, readable at a glance. There are only two colours:
// gold means your shield will stop it, blue means get out of its way.
const CUES = {
  block: { color: "#ffd35a", word: "BLOCK", icon: <path d="M0 -13 L11 -8 Q11 7 0 13 Q-11 7 -11 -8 Z" /> },
  jump: { color: "#4fd8ff", word: "JUMP", icon: <path d="M0 -13 L12 1 H5 V12 H-5 V1 H-12 Z" /> },
  move: { color: "#4fd8ff", word: "GET OUT", icon: <path d="M-13 0 L-2 -11 V-5 H2 V-11 L13 0 L2 11 V5 H-2 V11 Z" /> },
};

// word: spelled out for the great blows; a common swordsman's needs only the sign.
export default function Warning({ cue, y, time, word = false }) {
  const { color, icon, word: says } = CUES[cue];
  const pulse = 1 + Math.sin(time * 18) * 0.09;
  return (
    <g transform={`translate(0 ${y}) scale(${(word ? 1.15 : 0.75) * pulse})`}>
      <circle r="19" fill="#140b08" opacity="0.85" stroke={color} strokeWidth="4" />
      <g fill={color}>{icon}</g>
      {word && <text y="-29" textAnchor="middle" fontSize="19" fontWeight="bold" fontFamily="Georgia, serif" letterSpacing="2" fill={color} stroke="#140b08" strokeWidth="5" paintOrder="stroke">{says}</text>}
    </g>
  );
}
