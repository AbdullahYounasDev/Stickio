// The endless world, drawn from position numbers, so nothing needs to be stored.
// GROUND is the screen height of the base ground.
import { LAND, ZONE } from "./sparta";
import { CLEARANCE, feature, land, mountain, mountainHeight, noise, SECTION, terrain } from "./level";
import { Barrier, Block } from "./Obstacles";
import { Cypress, Soldier, Temple } from "./Scenery";

export const GROUND = 500;

// The position numbers currently on screen, for items `gap` apart.
function visible(offset, width, gap) {
  const first = Math.floor(offset / gap) - 2;
  return Array.from({ length: Math.ceil(width / gap) + 5 }, (_, n) => first + n);
}

function ridge(offset, width, base, height, seed) {
  const gap = 170;
  const list = visible(offset, width, gap);
  const y = (i) => base - noise(seed + i) * 25;
  let d = `M${list[0] * gap - offset} 1000 L${list[0] * gap - offset} ${y(list[0])}`;
  for (const i of list) {
    const x = i * gap - offset;
    const peak = base - height * (0.4 + noise(seed + i + 0.5) * 0.6);
    d += ` Q${x + gap / 2} ${peak} ${x + gap} ${y(i + 1)}`;
  }
  return `${d} L${(list.at(-1) + 1) * gap - offset} 1000 Z`;
}

// The soil, mountains, grass and obstacles the man walks on.
function Path({ width, camera }) {
  const sections = visible(camera, width, SECTION);

  // Sample the ground evenly, and exactly at each edge so ledges stay sharp.
  const points = visible(camera, width, 8).map((i) => i * 8);
  for (const i of sections) points.push(i * SECTION - 0.01, i * SECTION);
  points.sort((a, b) => a - b);

  const y = (x) => GROUND - terrain(x);
  const top = points.map((x) => `${x - camera} ${y(x)}`).join(" L");
  const zones = [...new Set(sections.map((i) => Math.floor(i / ZONE)))];

  return (
    <g>
      <path d={`M${points[0] - camera} 1000 L${top} L${points.at(-1) - camera} 1000 Z`} fill="url(#land)" />

      {zones.flatMap((z) => [0, 1].map((n) => {
        const m = mountain(z, n);
        if (m.end < camera - 100 || m.start > camera + width + 100) return null;
        const xs = Array.from({ length: (m.end - m.start) / 10 + 1 }, (_, n) => m.start + n * 10);
        const line = xs.map((x) => `${x - camera} ${GROUND - mountainHeight(x)}`).join(" L");
        const middle = (m.start + m.end) / 2 - camera;
        const summit = GROUND - m.height;
        return (
          <g key={`${z}-${n}`}>
            <path d={`M${line} Z`} fill={LAND.rock} />
            <path
              d={`M${middle - 190} ${GROUND} l60 -55 l24 18 l52 -48 M${middle + 40} ${GROUND - 30} l46 -40 l20 14 l44 -26 M${middle - 40} ${GROUND - 12} l38 -30 l30 10`}
              fill="none" stroke="#000" strokeOpacity="0.22" strokeWidth="4" strokeLinecap="round"
            />
            {z === 0 && n === 0 && (
              <g>
                <path d={`M${middle} ${summit} v-46`} stroke="#e8e4da" strokeWidth="4" />
                <path d={`M${middle + 2} ${summit - 46} l34 10 l-34 12 Z`} fill="#e5484d" />
              </g>
            )}
          </g>
        );
      }))}

      <path d={`M${top}`} fill="none" stroke={LAND.edge} strokeWidth="5" strokeLinejoin="round" />

      {/* tufts of grass, all in one shape to keep slow phones quick */}
      <path
        d={visible(camera, width, 14).map((i) => {
          const x = i * 14 + noise(i + 7) * 8;
          return `M${x - camera} ${y(x) + 1} l${noise(i + 70) * 8 - 4} ${-6 - noise(i + 30) * 10}`;
        }).join("")}
        fill="none" stroke={LAND.edge} strokeWidth="2" strokeLinecap="round"
      />

      {sections.map((i) => {
        const f = feature(i);
        if (!f) return null;
        const base = GROUND - land(f.centre);
        const left = f.centre - camera;
        return (
          <g key={i}>
            {f.blocks.map((b, n) => (
              <Block key={n} look={b.look} x={left + b.from} y={base + 2} width={b.to - b.from} height={b.height + 2} />
            ))}
            {f.low && <Barrier x={left + f.low.from} y={base - CLEARANCE} width={f.low.to - f.low.from} />}
          </g>
        );
      })}
    </g>
  );
}

// The far view: two ranges of rolling hills.
function Horizon({ width, camera, lift }) {
  return (
    <g>
      <path d={ridge(camera * 0.12, width, 440 + lift * 0.2, 190, 3)} fill={LAND.far} />
      <path d={ridge(camera * 0.3, width, 485 + lift * 0.4, 120, 41)} fill={LAND.near} />
    </g>
  );
}

// camera: how far the view has travelled. lift: how far it has risen to follow a climb.
// top: the highest point in view (0, or above it when the camera stands back).
export default function Background({ width, camera, lift, time, top = 0 }) {
  return (
    <g>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={LAND.sky[0]} />
          <stop offset="0.55" stopColor={LAND.sky[1]} />
          <stop offset="1" stopColor={LAND.sky[2]} />
        </linearGradient>
        <radialGradient id="glow">
          <stop offset="0.2" stopColor={LAND.orb} stopOpacity="0.45" />
          <stop offset="1" stopColor={LAND.orb} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="land" x1="0" y1="330" x2="0" y2="640" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={LAND.soil} />
          <stop offset="1" stopColor={LAND.deep} />
        </linearGradient>
      </defs>

      <rect y={top} width={width} height={600 - top + 100} fill="url(#sky)" />
      <circle cx={width * 0.78} cy={LAND.orbY + top * 0.6} r="120" fill="url(#glow)" />
      <circle cx={width * 0.78} cy={LAND.orbY + top * 0.6} r="44" fill={LAND.orb} />

      <Horizon width={width} camera={camera} lift={lift} />

      {/* a temple now and then, far behind */}
      {visible(camera * 0.4, width, 760).map((i) => {
        const x = i * 760 + 500 + noise(i + 4000) * 200;
        return (
          <g key={i} transform={`translate(${x - camera * 0.4} ${GROUND - 12 + lift * 0.6})`}>
            <Temple />
          </g>
        );
      })}

      <g transform={`translate(0 ${lift * 0.7})`}>
        {visible(camera * 0.6, width, 210).map((i) => {
          if (noise(i + 2000) >= 0.65) return null;
          const x = i * 210 + noise(i + 2100) * 120;
          return (
            <g key={i} transform={`translate(${x - camera * 0.6} ${GROUND + 6}) scale(${0.55 + noise(i + 2200) * 0.55})`}>
              <Cypress color={LAND.tree} />
            </g>
          );
        })}
      </g>

      {/* little bands of soldiers in the distance */}
      {visible(camera * 0.75, width, 520).flatMap((i) => {
        if (noise(i + 5000) >= 0.7) return [];
        const start = i * 520 + noise(i + 5100) * 200;
        return Array.from({ length: 2 + Math.floor(noise(i + 5200) * 3) }, (_, n) => (
          <g key={`${i}-${n}`} opacity="0.85" transform={`translate(${start + n * 38 - camera * 0.75} ${GROUND + 4 + lift * 0.85}) scale(0.8)`}>
            <Soldier time={time} phase={n * 1.7 + i} />
          </g>
        ));
      })}

      <g transform={`translate(0 ${lift})`}>
        <Path width={width} camera={camera} />

        {/* stones in the soil show the ground passing underfoot */}
        {visible(camera, width, 90).map((i) => {
          const at = i * 90 + noise(i + 3000) * 60;
          return (
            <ellipse
              key={i}
              cx={at - camera}
              cy={GROUND - terrain(at) + 18 + noise(i + 3100) * 60}
              rx={4 + noise(i + 3200) * 9}
              ry={2 + noise(i + 3300) * 4}
              fill={LAND.edge}
              opacity="0.25"
            />
          );
        })}
      </g>
    </g>
  );
}
