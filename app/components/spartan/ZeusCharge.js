// The power in him through the sky finisher. The world goes dark and he does not: a soft
// light stands behind him and his axe, small bolts come down to it from the sky, blue-white
// lightning runs over both arms and the haft, growing until the throw, and his eyes burn.
// (Only paths and circles, so that it looks the same on the lightest graphics.)
import { GRIP, SCALE, sceneAt, ZEUS } from "./zeus";

const HEAD = 76; // from the grip to the axe head
const ramp = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));

// a jagged line that jumps to a new shape as it burns (held still with less flashing)
function jagged(from, to, seed, beat, size, parts = 5) {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const long = Math.hypot(dx, dy) || 1;
  let d = `M${from[0].toFixed(1)} ${from[1].toFixed(1)}`;
  for (let n = 1; n < parts; n++) {
    const k = Math.sin((beat * 7 + seed + n) * 12.9898) * 43758.5453;
    const off = ((k - Math.floor(k)) * 2 - 1) * size;
    d += ` L${(from[0] + (dx * n) / parts - (dy / long) * off).toFixed(1)} ${(from[1] + (dy * n) / parts + (dx / long) * off).toFixed(1)}`;
  }
  return `${d} L${to[0].toFixed(1)} ${to[1].toFixed(1)}`;
}

function Bolts({ d, wide, calm }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#2f8cff" strokeWidth={wide * 3.4} opacity={calm ? 0.22 : 0.34} />
      <path d={d} stroke="#7fd4ff" strokeWidth={wide * 1.7} opacity={calm ? 0.55 : 0.8} />
      <path d={d} stroke="#f4fcff" strokeWidth={wide * 0.7} />
    </g>
  );
}

// A soft light: rings of it one inside another, brightest in the middle.
function Glow({ x, y, r, strength }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[[1, 0.08], [0.82, 0.1], [0.64, 0.13], [0.47, 0.17], [0.3, 0.24]].map(([size, alpha]) => (
        <circle key={size} r={r * size} fill="#8fd8ff" opacity={alpha * strength} />
      ))}
    </g>
  );
}

const beatOf = (time, calm) => (calm ? 0 : Math.floor(time * 18));
const grown = (t) => ramp(t, ZEUS.sky, ZEUS.hurl); // how far the power has built up

// Behind him and behind the axe that has left his hands, and from the sky to it.
export function ZeusLight({ action, camera, ground, top, time, calm }) {
  const { t } = action;
  if (t < ZEUS.sky) return null;
  const s = sceneAt(action);
  const power = grown(t);
  const him = { x: s.x - camera, y: ground - s.y - 34 };
  const fade = 1 - 0.65 * ramp(t, ZEUS.grab, ZEUS.grab + 0.35);
  const breathe = calm ? 1 : 1 + Math.sin(time * 20) * 0.05;
  // the head of the axe, in his hands or out of them
  const a = (s.angle * Math.PI) / 180;
  const head = s.axe
    ? { x: s.axe.x - camera + action.dir * Math.sin((s.axe.angle * Math.PI) / 180) * HEAD * SCALE, y: ground - s.axe.y - Math.cos((s.axe.angle * Math.PI) / 180) * HEAD * SCALE }
    : { x: s.x - camera + action.dir * (s.near[0] + Math.sin(a) * HEAD) * SCALE, y: ground - s.y + (s.near[1] - Math.cos(a) * HEAD) * SCALE };
  const beat = beatOf(time, calm);
  return (
    <g>
      <Glow x={him.x} y={him.y} r={(112 + 48 * power) * breathe} strength={fade * (0.85 + 0.35 * power)} />
      {s.axe && t < ZEUS.hit && <Glow x={head.x} y={head.y} r={86 * breathe} strength={1.2} />}
      {t < ZEUS.hurl && [-1, 1].map((side) => (
        <Bolts key={side} d={jagged([head.x + side * (70 + 20 * side), top - 10], [head.x, head.y], side * 5, beat, calm ? 14 : 30, 9)} wide={1 + 1.4 * power} calm={calm} />
      ))}
    </g>
  );
}

// Over him, in his own frame: along both arms and the haft, and in his eyes. figure: zeusFigure's.
export default function ZeusCharge({ figure, x, y, turn, time, calm }) {
  const { lean, near, far, angle, arms, both, held, t } = figure.scene;
  const r = (lean * Math.PI) / 180, a = (angle * Math.PI) / 180;
  const shoulder = [64 * Math.sin(r), -64 * Math.cos(r)];
  const elbow = ({ shoulder: at }) => [shoulder[0] - Math.sin((at * Math.PI) / 180) * 42, shoulder[1] + Math.cos((at * Math.PI) / 180) * 42];
  const u = [Math.sin(a), -Math.cos(a)];
  const head = [near[0] + u[0] * HEAD, near[1] + u[1] * HEAD];
  const power = grown(t);
  const beat = beatOf(time, calm);
  const size = (calm ? 4 : 7) + 7 * power;
  const line = (points, seed) => points.slice(1).map((to, n) => jagged(points[n], to, seed + n * 3, beat, size)).join(" ");
  const lines = [line([shoulder, elbow(arms[0]), near], 1), line([shoulder, elbow(arms[1]), both ? [near[0] + u[0] * GRIP, near[1] + u[1] * GRIP] : far], 11)];
  if (held) lines.push(line([near, head], 23));
  if (held && power > 0.35) lines.push(line([near, [head[0] + u[1] * 30, head[1] - u[0] * 30]], 31), line([head, [head[0] - u[1] * 36, head[1] + u[0] * 36]], 41));
  // (the eyes: his head sits a neck's length and a head above the shoulders)
  const eye = [shoulder[0] * 1.5 + 13, shoulder[1] * 1.55];
  return (
    <g transform={`translate(${x} ${y}) scale(${SCALE * turn} ${SCALE})`}>
      {lines.map((d, n) => <Bolts key={n} d={d} wide={2 + 1.8 * power} calm={calm} />)}
      <circle cx={eye[0]} cy={eye[1]} r={13 + 5 * power} fill="#7fd4ff" opacity="0.45" />
      <ellipse cx={eye[0] + 3} cy={eye[1]} rx={13 + 6 * power} ry="3" fill="#f4fcff" opacity="0.9" />
      <circle cx={eye[0]} cy={eye[1]} r="5.5" fill="#fff" />
    </g>
  );
}
