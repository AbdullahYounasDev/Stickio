// Embers on the wind, drifting in front of everything.
import { noise } from "./level";

const wrap = (v, size) => ((v % size) + size) % size;
const EMBERS = { n: 30, vx: -12, vy: -26, color: ["#ffb45a", "#ff7a3c"], r: 2 };

export function Weather({ width, time, camera, top = 0, lite = false }) {
  return (
    <g pointerEvents="none">
      {Array.from({ length: lite ? Math.ceil(EMBERS.n / 3) : EMBERS.n }, (_, i) => {
        const pace = 0.6 + noise(i + 40) * 0.8;
        const sway = Math.sin(time * 1.2 + i) * 12;
        const x = wrap(noise(i + 1) * (width + 60) + time * EMBERS.vx * pace - camera * 0.5 + sway, width + 60) - 30;
        const y = wrap(noise(i + 2) * (620 - top) + time * EMBERS.vy * pace + sway, 620 - top) - 10 + top;
        const r = EMBERS.r * (0.6 + noise(i + 3) * 0.7);
        return <ellipse key={i} cx={x} cy={y} rx={r} ry={r} fill={EMBERS.color[i % 2]} opacity={0.5 + 0.5 * Math.sin(time * 2.5 + i)} />;
      })}
    </g>
  );
}
