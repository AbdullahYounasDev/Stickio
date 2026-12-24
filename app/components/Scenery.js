// Cypresses, temples, marching hoplites, and embers on the wind.
import { noise } from "./level";

// (0, 0) is the foot of the tree.
export const Cypress = ({ color }) => (
  <g>
    <rect x="-4" y="-20" width="8" height="22" fill="#4a3524" />
    <path d="M0 -170 C30 -110 30 -40 0 -16 C-30 -40 -30 -110 0 -170 Z" fill={color} />
  </g>
);

// Something to look at in the distance. (0, 0) is its base.
export const Temple = () => (
  <g fill="#d9c7a8">
    <rect x="-90" y="-10" width="180" height="10" />
    {[-72, -44, -16, 12, 40, 68].map((x) => <rect key={x} x={x - 5} y="-84" width="12" height="74" />)}
    <rect x="-86" y="-98" width="172" height="14" />
    <path d="M-90 -98 L0 -134 L90 -98 Z" fill="#c4ae8c" />
  </g>
);

// A hoplite far away. (0, 0) is between the feet; marches on the spot.
export function Soldier({ time, phase }) {
  const step = Math.sin(time * 5 + phase) * 8;
  const color = "#4a241c";
  return (
    <g stroke={color} strokeWidth="6" strokeLinecap="round" fill="none">
      <path d={`M${-step} 0 L0 -26 L${step} 0 M0 -26 L0 -52`} />
      <path d="M0 -46 L14 -34 M0 -46 L-10 -30" strokeWidth="5" />
      <circle cx="0" cy="-62" r="9" fill={color} stroke="none" />
      <path d="M14 0 V-88" strokeWidth="3" />
      <circle cx="-4" cy="-38" r="13" fill="#b8863a" stroke="none" />
      <path d="M-10 -68 q10 -16 20 -2" stroke="#b8392f" />
    </g>
  );
}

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
