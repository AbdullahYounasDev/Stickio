// What to do about the blow that is coming, readable at a glance. There are only two colours:
// gold means your shield will stop it, blue means get out of its way.
const CUES = {
  block: { color: "#ffd35a", icon: <path d="M0 -13 L11 -8 Q11 7 0 13 Q-11 7 -11 -8 Z" /> },
  jump: { color: "#4fd8ff", icon: <path d="M0 -13 L12 1 H5 V12 H-5 V1 H-12 Z" /> },
  duck: { color: "#4fd8ff", icon: <path d="M0 13 L12 -1 H5 V-12 H-5 V-1 H-12 Z" /> },
  move: { color: "#4fd8ff", icon: <path d="M-13 0 L-2 -11 V-5 H2 V-11 L13 0 L2 11 V5 H-2 V11 Z" /> },
};

export default function Warning({ cue, y, time }) {
  const { color, icon } = CUES[cue];
  const pulse = 1 + Math.sin(time * 18) * 0.09;
  return (
    <g transform={`translate(0 ${y}) scale(${0.85 * pulse})`}>
      <circle r="19" fill="#140b08" opacity="0.85" stroke={color} strokeWidth="4" />
      <g fill={color}>{icon}</g>
    </g>
  );
}
