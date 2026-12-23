// The flash that follows the blade. tips and middles: where the point and the middle
// of the blade have just been, oldest first.
export default function SwordTrail({ tips, middles, strength }) {
  const line = (points) => points.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L");
  return (
    <g opacity={strength}>
      <path d={`M${line(tips)} L${line([...middles].reverse())} Z`} fill="#fff" opacity="0.35" />
      <path d={`M${line(tips)}`} fill="none" stroke="#fff" strokeWidth="3.5" strokeLinejoin="round" />
    </g>
  );
}
