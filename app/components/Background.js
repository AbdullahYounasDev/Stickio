// The endless world, drawn from position numbers, so nothing needs to be stored.
// GROUND is the screen height of the base ground.
import { biomeOfSection, paletteAt, ZONE } from "./biomes";
import { CLEARANCE, feature, land, mountain, mountainHeight, noise, SECTION, terrain } from "./level";
import { Barrier, Block } from "./Obstacles";
import { Landmark, Plant, Soldier } from "./Scenery";

export const GROUND = 500;
const ZONE_WIDTH = ZONE * SECTION;

// The position numbers currently on screen, for items `gap` apart.
function visible(offset, width, gap) {
  const first = Math.floor(offset / gap) - 2;
  return Array.from({ length: Math.ceil(width / gap) + 5 }, (_, n) => first + n);
}

function ridge(offset, width, base, height, seed, sharp) {
  const gap = 170;
  const list = visible(offset, width, gap);
  const y = (i) => base - noise(seed + i) * 25;
  let d = `M${list[0] * gap - offset} 1000 L${list[0] * gap - offset} ${y(list[0])}`;
  for (const i of list) {
    const x = i * gap - offset;
    const peak = base - height * (0.4 + noise(seed + i + 0.5) * 0.6);
    d += sharp ? ` L${x + gap / 2} ${peak + 30} L${x + gap} ${y(i + 1)}` : ` Q${x + gap / 2} ${peak} ${x + gap} ${y(i + 1)}`;
  }
  return `${d} L${(list.at(-1) + 1) * gap - offset} 1000 Z`;
}

// The soil, mountains, grass and obstacles the man walks on.
function Path({ width, camera, colours }) {
  const sections = visible(camera, width, SECTION);

  // Sample the ground evenly, and exactly at each edge so ledges stay sharp.
  const points = visible(camera, width, 8).map((i) => i * 8);
  for (const i of sections) {
    const f = feature(i);
    points.push(i * SECTION - 0.01, i * SECTION);
    for (const g of f?.gaps ?? []) {
      for (const e of [f.centre + g.from, f.centre + g.to]) points.push(e - 0.01, e + 0.01);
    }
  }
  points.sort((a, b) => a - b);

  const y = (x) => GROUND - terrain(x);
  const top = points.map((x) => `${x - camera} ${y(x)}`).join(" L");
  const zones = [...new Set(sections.map((i) => Math.floor(i / ZONE)))];

  return (
    <g>
      {sections.flatMap((i) => {
        const f = feature(i);
        const { liquid } = biomeOfSection(i);
        return (f?.gaps ?? []).map((g, n) => {
          const left = f.centre + g.from - camera;
          const wide = g.to - g.from;
          const rim = GROUND - land(f.centre + g.to);
          return (
            <g key={`${i}-${n}`}>
              <rect x={left} y={rim} width={wide} height="500" fill="#03050c" />
              <rect x={left} y={rim + 62} width={wide} height="500" fill={liquid} />
              <path d={`M${left} ${rim + 62} q${wide / 4} -6 ${wide / 2} 0 t${wide / 2} 0`} fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="2" />
            </g>
          );
        });
      })}

      <path d={`M${points[0] - camera} 1000 L${top} L${points.at(-1) - camera} 1000 Z`} fill="url(#land)" />

      {zones.flatMap((z) => [0, 1].map((n) => {
        const m = mountain(z, n);
        if (m.end < camera - 100 || m.start > camera + width + 100) return null;
        const rock = biomeOfSection(z * ZONE).rock;
        const xs = Array.from({ length: (m.end - m.start) / 10 + 1 }, (_, n) => m.start + n * 10);
        const line = xs.map((x) => `${x - camera} ${GROUND - mountainHeight(x)}`).join(" L");
        const middle = (m.start + m.end) / 2 - camera;
        const summit = GROUND - m.height;
        return (
          <g key={`${z}-${n}`}>
            <path d={`M${line} Z`} fill={rock} />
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

      <path d={`M${top}`} fill="none" stroke={colours.edge} strokeWidth="5" strokeLinejoin="round" />

      {/* tufts of grass, all in one shape to keep slow phones quick */}
      <path
        d={visible(camera, width, 14).map((i) => {
          const x = i * 14 + noise(i + 7) * 8;
          if (terrain(x) < 0) return "";
          const size = ["pine", "sakura", "cypress", "bamboo", "dead"].includes(biomeOfSection(Math.floor(x / SECTION)).tree) ? 1 : 0.45;
          return `M${x - camera} ${y(x) + 1} l${noise(i + 70) * 8 - 4} ${(-6 - noise(i + 30) * 10) * size}`;
        }).join("")}
        fill="none" stroke={colours.edge} strokeWidth="2" strokeLinecap="round"
      />

      {sections.map((i) => {
        const f = feature(i);
        if (!f) return null;
        const biome = biomeOfSection(i);
        const base = GROUND - land(f.centre);
        const left = f.centre - camera;
        return (
          <g key={i}>
            {f.blocks.map((b, n) => (
              <Block key={n} look={b.look} biome={biome} x={left + b.from} y={base + 2} width={b.to - b.from} height={b.height + 2} />
            ))}
            {f.low && <Barrier x={left + f.low.from} y={base - CLEARANCE} width={f.low.to - f.low.from} biome={biome} />}
          </g>
        );
      })}
    </g>
  );
}

// The far view: rolling hills, sharp peaks, soft dunes or the sea.
function Horizon({ width, camera, lift, colours, time }) {
  const { horizon } = colours.biome;
  if (horizon === "sea") {
    const top = 395 + lift * 0.3;
    return (
      <g>
        <rect y={top} width={width} height={600 - top + 400} fill={colours.far} />
        <rect y={top + 45} width={width} height="600" fill={colours.near} />
        {Array.from({ length: 36 }, (_, i) => {
          const x = ((((noise(i + 5) * (width + 80) + time * 9 - camera * 0.1) % (width + 80)) + width + 80) % (width + 80)) - 40;
          return <path key={i} d={`M${x} ${top + 8 + noise(i + 8) * 90} q9 -5 18 0 t18 0`} fill="none" stroke="#fff" strokeWidth="2" opacity={0.25 + 0.25 * Math.sin(time * 2 + i)} />;
        })}
      </g>
    );
  }
  const sharp = horizon === "peaks";
  const tall = horizon === "dunes" ? 0.55 : 1;
  return (
    <g>
      <path d={ridge(camera * 0.12, width, 440 + lift * 0.2, 190 * tall, 3, sharp)} fill={colours.far} />
      <path d={ridge(camera * 0.3, width, 485 + lift * 0.4, 120 * tall, 41, sharp)} fill={colours.near} />
    </g>
  );
}

// camera: how far the view has travelled. lift: how far it has risen to follow a climb.
// top: the highest point in view (0, or above it when the camera stands back).
export default function Background({ width, camera, lift, time, top = 0 }) {
  const sky = width + 100;
  const colours = paletteAt(camera + width / 2, ZONE_WIDTH);

  return (
    <g>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={colours.sky[0]} />
          <stop offset="0.55" stopColor={colours.sky[1]} />
          <stop offset="1" stopColor={colours.sky[2]} />
        </linearGradient>
        <radialGradient id="glow">
          <stop offset="0.2" stopColor={colours.orb} stopOpacity="0.45" />
          <stop offset="1" stopColor={colours.orb} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="land" x1="0" y1="330" x2="0" y2="640" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={colours.soil} />
          <stop offset="1" stopColor={colours.deep} />
        </linearGradient>
      </defs>

      <rect y={top} width={width} height={600 - top + 100} fill="url(#sky)" />
      {colours.stars > 0 &&
        Array.from({ length: 140 }, (_, i) => (
          <circle
            key={i}
            cx={((((noise(i + 1) * sky - camera * 0.02) % sky) + sky) % sky) - 50}
            cy={top + noise(i + 500) * (330 - top)}
            r={0.5 + noise(i + 900) * 1.2}
            fill="#fff"
            opacity={(0.3 + noise(i + 1300) * 0.6) * colours.stars}
          />
        ))}
      <circle cx={width * 0.78} cy={colours.orbY + top * 0.6} r="120" fill="url(#glow)" />
      <circle cx={width * 0.78} cy={colours.orbY + top * 0.6} r="44" fill={colours.orb} />

      {colours.aurora > 0 &&
        [["#5dffb0", 90], ["#6fd8ff", 135], ["#b48cff", 175]].map(([color, y], n) => (
          <path
            key={color}
            d={`M-20 ${y} ${Array.from({ length: 9 }, (_, i) => `L${(i * (width + 40)) / 8 - 20} ${y + Math.sin(time * 0.35 + i * 0.9 + n * 2) * 34}`).join(" ")}`}
            fill="none" stroke={color} strokeWidth="46" strokeLinecap="round" strokeLinejoin="round" opacity={0.13 * colours.aurora}
          />
        ))}

      <Horizon width={width} camera={camera} lift={lift} colours={colours} time={time} />

      {/* one landmark now and then, far behind */}
      {visible(camera * 0.4, width, 760).map((i) => {
        const x = i * 760 + 500 + noise(i + 4000) * 200;
        const biome = biomeOfSection(Math.floor((x - width / 2) / 0.4 / SECTION + width / 2 / SECTION));
        const base = biome.horizon === "sea" ? 430 + lift * 0.3 : GROUND - 12 + lift * 0.6;
        return (
          // A neighbouring age's landmark fades away instead of lingering here.
          <g key={i} transform={`translate(${x - camera * 0.4} ${base})`} style={{ opacity: biome === colours.biome ? 1 : 0, transition: "opacity 1.2s" }}>
            <Landmark kind={biome.landmark} time={time} />
          </g>
        );
      })}

      <g transform={`translate(0 ${lift * 0.7})`}>
        {visible(camera * 0.6, width, 210).map((i) => {
          if (noise(i + 2000) >= 0.65) return null;
          const x = i * 210 + noise(i + 2100) * 120;
          const biome = biomeOfSection(Math.floor((x / 0.6) / SECTION));
          return (
            <g key={i} transform={`translate(${x - camera * 0.6} ${GROUND + 6}) scale(${0.55 + noise(i + 2200) * 0.55})`}>
              <Plant kind={biome.tree} color={biome.treeColor} />
            </g>
          );
        })}
      </g>

      {/* little bands of soldiers in the distance */}
      {visible(camera * 0.75, width, 520).flatMap((i) => {
        if (noise(i + 5000) >= 0.7) return [];
        const start = i * 520 + noise(i + 5100) * 200;
        const { army } = biomeOfSection(Math.floor(start / 0.75 / SECTION));
        return Array.from({ length: 2 + Math.floor(noise(i + 5200) * 3) }, (_, n) => (
          <g key={`${i}-${n}`} opacity="0.85" transform={`translate(${start + n * 38 - camera * 0.75} ${GROUND + 4 + lift * 0.85}) scale(0.8)`}>
            <Soldier kind={army} time={time} phase={n * 1.7 + i} />
          </g>
        ));
      })}

      <g transform={`translate(0 ${lift})`}>
        <Path width={width} camera={camera} colours={colours} />

        {/* stones in the soil show the ground passing underfoot */}
        {visible(camera, width, 90).map((i) => {
          const at = i * 90 + noise(i + 3000) * 60;
          const ground = terrain(at);
          return ground < 0 ? null : (
            <ellipse
              key={i}
              cx={at - camera}
              cy={GROUND - ground + 18 + noise(i + 3100) * 60}
              rx={4 + noise(i + 3200) * 9}
              ry={2 + noise(i + 3300) * 4}
              fill={colours.edge}
              opacity="0.25"
            />
          );
        })}
      </g>
    </g>
  );
}

// The name of the environment the man is in, and its look.
export const biomeAt = (x) => biomeOfSection(Math.floor(x / SECTION));
