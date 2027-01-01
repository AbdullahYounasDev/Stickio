// The power in him as he hangs in the sky: it runs along his arms and the haft, and his
// eyes burn. Drawn over him, in his own frame. figure: from zeusFigure.
import { GRIP, SCALE } from "./zeus";

export default function ZeusCharge({ figure, x, y, turn, time, calm }) {
  const { lean, near, angle } = figure.scene;
  const r = (lean * Math.PI) / 180, a = (angle * Math.PI) / 180;
  const shoulder = [64 * Math.sin(r), -64 * Math.cos(r)];
  const u = [Math.sin(a), -Math.cos(a)];
  const head = [near[0] + u[0] * 76, near[1] + u[1] * 76];
  // a jagged line that jumps to a new shape as it burns (held still with less flashing)
  const beat = calm ? 0 : Math.floor(time * 18);
  const crackle = (from, to, seed) => {
    const points = [from, ...[0.25, 0.5, 0.75].map((at, n) => {
      const k = Math.sin((beat + seed + n) * 12.9898) * (calm ? 3 : 8);
      return [from[0] + (to[0] - from[0]) * at + k, from[1] + (to[1] - from[1]) * at - k * 0.7];
    }), to];
    return points.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
  };
  const lines = [crackle(shoulder, near, 1), crackle(shoulder, [near[0] + u[0] * GRIP, near[1] + u[1] * GRIP], 5), crackle(near, head, 9)];
  // (the eyes: his head sits a neck's length and a head above the shoulders)
  const eye = [shoulder[0] * 1.5 + 13, shoulder[1] * 1.55];
  return (
    <g transform={`translate(${x} ${y}) scale(${SCALE * turn} ${SCALE})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {lines.map((points, n) => (
        <g key={n}>
          <polyline points={points} stroke="#7fd4ff" strokeWidth="7" opacity={calm ? 0.25 : 0.4} />
          <polyline points={points} stroke="#eaf8ff" strokeWidth="2" opacity={calm ? 0.6 : 0.95} />
        </g>
      ))}
      <circle cx={eye[0]} cy={eye[1]} r="9" fill="#7fd4ff" opacity="0.4" stroke="none" />
      <circle cx={eye[0]} cy={eye[1]} r="3.5" fill="#eaf8ff" stroke="none" />
    </g>
  );
}
