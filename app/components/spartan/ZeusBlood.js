// The blood of the sky finisher, bright enough to be seen in the dark: as the axe goes in, as
// it goes deeper, and most as it comes out, in an arc that follows the axe. With Blood off,
// gold sparks. (Drawn from the moment alone, so it costs nothing to keep.)
import { gore } from "../goreSetting";
import { SCALE, sceneAt, slideOf, ZEUS } from "./zeus";

const HAFT = 80; // from the grip to where the blade bites
const LASTS = 1;
const FALL = 850;

// when, over how long, how many (and how many on light graphics), and how hard
const BURSTS = [
  [ZEUS.hit, 0.08, 20, 12, 1],
  [ZEUS.push + 0.08, 0.1, 14, 9, 0.8],
  [ZEUS.out - 0.1, 0.32, 70, 30, 1.5],
];

const chance = (n) => {
  const v = Math.sin(n * 91.345) * 47453.5453;
  return v - Math.floor(v);
};

// The head of the axe in his hands at one moment, in the world.
function headAt(action, t) {
  const s = sceneAt(action, t);
  const a = (s.angle * Math.PI) / 180;
  return { x: s.x + action.dir * (s.near[0] + Math.sin(a) * HAFT) * SCALE, y: s.y - (s.near[1] - Math.cos(a) * HAFT) * SCALE };
}

export default function ZeusBlood({ action, camera, ground, lite, calm }) {
  const { t, mark, floor, dir } = action;
  let d = "";
  BURSTS.forEach(([from, over, full, light, force], b) => {
    if (t < from || t > from + over + LASTS) return;
    const count = lite ? light : full;
    for (let i = 0; i < count; i++) {
      const born = from + (over * i) / count;
      const age = t - born;
      if (age < 0 || age > LASTS) continue;
      const n = b * 100 + i;
      const out = b === 2;
      // the last comes away with the blade; the others burst from the wound
      const start = out ? headAt(action, born) : { x: mark + dir * slideOf(born), y: floor + 106 };
      const next = out ? headAt(action, born + 0.04) : start;
      const vx = (next.x - start.x) * 16 * chance(n + 1) + (chance(n + 2) - (b ? 0.75 : 0.3)) * dir * 260 * force;
      const vy = (next.y - start.y) * 16 * chance(n + 3) + (chance(n + 4) * 300 - 40) * force;
      const at = (s) => [start.x + vx * s - camera, ground - (start.y + vy * s - (FALL / 2) * s * s)];
      const [x1, y1] = at(age);
      if (y1 > ground - floor) continue; // on the ground
      const [x2, y2] = at(Math.max(0, age - (lite ? 0.028 : 0.022) - chance(n + 5) * 0.018));
      d += `M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}`;
    }
  });
  if (!d) return null;
  const gold = !gore.blood;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={gold ? (calm ? "#d9b25a" : "#ffd35a") : "#e0151c"} strokeWidth={gold ? 5 : 7.5} />
      <path d={d} stroke={gold ? "#fff3c0" : "#ff6a5a"} strokeWidth={gold ? 2 : 3} opacity={gold && calm ? 0.5 : 1} />
    </g>
  );
}
