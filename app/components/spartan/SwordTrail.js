// The flash that follows the blade. tips and middles: where the point and the middle
// of the blade have just been, oldest first.
// color: a blade that burns (the twins); without it, plain white.
export default function SwordTrail({ tips, middles, strength, color }) {
  const line = (points) => points.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L");
  return (
    <g opacity={strength}>
      <path d={`M${line(tips)} L${line([...middles].reverse())} Z`} fill={color ?? "#fff"} opacity={color ? 0.6 : 0.35} />
      {color && <path d={`M${line(tips)}`} fill="none" stroke={color} strokeWidth="11" strokeLinejoin="round" opacity="0.7" />}
      <path d={`M${line(tips)}`} fill="none" stroke="#fff" strokeWidth="3.5" strokeLinejoin="round" />
    </g>
  );
}
