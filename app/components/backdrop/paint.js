// The far view and the ground, painted on a canvas. Each stretch of hills and road is worked
// out once, kept, and from then on only slid across, which is what keeps a phone smooth.
// Coordinates are those of the scene: x from the left edge of the view, y downwards.
import { LAND, ZONE } from "../sparta";
import { land, mountain, mountainHeight, noise, SECTION, terrain } from "../level";

export const GROUND = 500;
const HILL = 170, HILLS = 8; // the width of one hill, and how many are kept together
const ROAD = SECTION * 3; // the length of one kept stretch of road

// The position numbers from a little left of the view to a little right of it.
function visible(offset, width, gap) {
  const first = Math.floor(offset / gap) - 2;
  return Array.from({ length: Math.ceil(width / gap) + 5 }, (_, n) => first + n);
}

// Makes each thing once. Old ones are dropped, so that a long walk does not fill the memory.
function keeper(make, most = 8) {
  const kept = new Map();
  return (i) => {
    let thing = kept.get(i);
    if (!thing) {
      kept.set(i, (thing = make(i)));
      if (kept.size > most) kept.delete(kept.keys().next().value);
    }
    return thing;
  };
}

function ridge(chunk, base, height, seed) {
  const path = new Path2D();
  const y = (i) => base - noise(seed + i) * 25;
  const first = chunk * HILLS;
  path.moveTo(first * HILL, 1000);
  path.lineTo(first * HILL, y(first));
  for (let i = first; i < first + HILLS; i++) {
    path.quadraticCurveTo(i * HILL + HILL / 2, base - height * (0.4 + noise(seed + i + 0.5) * 0.6), (i + 1) * HILL, y(i + 1));
  }
  path.lineTo((first + HILLS) * HILL + 1, y(first + HILLS)); // a hair over, so no seam shows
  path.lineTo((first + HILLS) * HILL + 1, 1000);
  path.closePath();
  return path;
}

// The soil, its edge, the grass and the stones in it, along one stretch of road.
function road(chunk) {
  const from = chunk * ROAD, to = from + ROAD;
  const points = [];
  for (let x = from; x <= to; x += 8) points.push(x);
  points.push(to);
  for (let i = chunk * 3; i <= chunk * 3 + 3; i++) points.push(...[i * SECTION - 0.01, i * SECTION].filter((x) => x > from && x < to));
  points.sort((a, b) => a - b);

  const y = (x) => GROUND - terrain(x);
  const edge = new Path2D();
  points.forEach((x, n) => (n ? edge.lineTo(x, y(x)) : edge.moveTo(x, y(x))));
  const soil = new Path2D(edge);
  soil.lineTo(to + 1, y(to));
  soil.lineTo(to + 1, 1000);
  soil.lineTo(from, 1000);
  soil.closePath();

  const grass = new Path2D();
  for (let i = Math.ceil(from / 14); i * 14 < to; i++) {
    const x = i * 14 + noise(i + 7) * 8;
    grass.moveTo(x, y(x) + 1);
    grass.lineTo(x + noise(i + 70) * 8 - 4, y(x) - 5 - noise(i + 30) * 10);
  }
  const stones = new Path2D();
  for (let i = Math.ceil(from / 90); i * 90 < to; i++) {
    const x = i * 90 + noise(i + 3000) * 60;
    const rx = 4 + noise(i + 3200) * 9, cy = y(x) + 18 + noise(i + 3100) * 60;
    stones.moveTo(x + rx, cy);
    stones.ellipse(x, cy, rx, 2 + noise(i + 3300) * 4, 0, 0, Math.PI * 2);
  }
  return { soil, edge, grass, stones };
}

function peaks(zone) {
  return [0, 1].map((n) => {
    const m = mountain(zone, n);
    const rock = new Path2D();
    for (let x = m.start; x <= m.end; x += 10) x === m.start ? rock.moveTo(x, GROUND - mountainHeight(x)) : rock.lineTo(x, GROUND - mountainHeight(x));
    rock.closePath();
    const middle = (m.start + m.end) / 2;
    const cracks = new Path2D(`M${middle - 190} ${GROUND} l60 -55 l24 18 l52 -48 M${middle + 40} ${GROUND - 30} l46 -40 l20 14 l44 -26 M${middle - 40} ${GROUND - 12} l38 -30 l30 10`);
    return { ...m, rock, cracks, middle, flag: zone === 0 && n === 0 };
  });
}

// (0, 0) is the foot of each.
function shapes() {
  const temple = new Path2D("M-90 -10 H90 V0 H-90 Z M-86 -98 H86 V-84 H-86 Z");
  for (const x of [-72, -44, -16, 12, 40, 68]) temple.rect(x - 5, -84, 12, 74);
  return {
    temple,
    roof: new Path2D("M-90 -98 L0 -134 L90 -98 Z"),
    trunk: new Path2D("M-4 -20 H4 V2 H-4 Z"),
    cypress: new Path2D("M0 -170 C30 -110 30 -40 0 -16 C-30 -40 -30 -110 0 -170 Z"),
  };
}

// A hoplite far away, marching on the spot.
function soldier(ctx, time, phase) {
  const step = Math.sin(time * 5 + phase) * 8;
  const line = (width, color, points) => {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.beginPath();
    for (const [n, [x, y]] of points.entries()) n ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    ctx.stroke();
  };
  const dot = (x, y, r, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  line(6, "#4a241c", [[-step, 0], [0, -26], [step, 0]]);
  line(6, "#4a241c", [[0, -26], [0, -52]]);
  line(5, "#4a241c", [[14, -34], [0, -46], [-10, -30]]);
  line(3, "#4a241c", [[14, 0], [14, -88]]);
  dot(0, -62, 9, "#4a241c");
  dot(-4, -38, 13, "#b8863a");
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#b8392f";
  ctx.beginPath();
  ctx.moveTo(-10, -68);
  ctx.quadraticCurveTo(0, -84, 10, -70);
  ctx.stroke();
}

// One painter for each journey, since each has its own world.
export function createBackdrop() {
  const far = keeper((c) => ridge(c, 440, 190, 3));
  const near = keeper((c) => ridge(c, 485, 120, 41));
  const roads = keeper(road);
  const mountains = keeper(peaks, 4);
  let art = null, paints = null;

  // camera: how far the view has travelled. lift: how far it has risen. view: see camera/zoom.
  return function paint(ctx, { camera, lift, time, view }) {
    const { width, height, top } = view;
    const { canvas } = ctx;
    const s = canvas.height / height;
    art ??= shapes();
    const { e, f } = ctx.getTransform(); // any shake already on it
    ctx.setTransform(s, 0, 0, s, (canvas.width - width * s) / 2 + e, -top * s + f);
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.globalAlpha = 1; // whatever was painted last must not show through
    ctx.setLineDash([]);

    // The colour washes only change when the camera stands nearer or further.
    if (paints?.top !== top || paints.width !== width) {
      const sky = ctx.createLinearGradient(0, top, 0, 700);
      LAND.sky.forEach((color, n) => sky.addColorStop([0, 0.55, 1][n], color));
      const soil = ctx.createLinearGradient(0, 330, 0, 640);
      soil.addColorStop(0, LAND.soil);
      soil.addColorStop(1, LAND.deep);
      const x = width * 0.78, y = LAND.orbY + top * 0.6;
      const glow = ctx.createRadialGradient(x, y, 24, x, y, 120);
      glow.addColorStop(0, `${LAND.orb}73`);
      glow.addColorStop(1, `${LAND.orb}00`);
      paints = { top, width, sky, soil, glow, x, y };
    }
    ctx.fillStyle = paints.sky;
    ctx.fillRect(0, top, width, 700 - top);
    ctx.fillStyle = paints.glow;
    ctx.fillRect(paints.x - 120, paints.y - 120, 240, 240);
    ctx.fillStyle = LAND.orb;
    ctx.beginPath();
    ctx.arc(paints.x, paints.y, 44, 0, Math.PI * 2);
    ctx.fill();

    // Slides a layer: everything drawn inside sits at its own place in the world.
    const layer = (x, y, draw) => {
      ctx.save();
      ctx.translate(x, y);
      draw();
      ctx.restore();
    };

    for (const [chunks, speed, rise, color] of [[far, 0.12, 0.2, LAND.far], [near, 0.3, 0.4, LAND.near]]) {
      const offset = camera * speed, span = HILL * HILLS;
      layer(-offset, lift * rise, () => {
        ctx.fillStyle = color;
        for (let c = Math.floor(offset / span); c * span < offset + width; c++) ctx.fill(chunks(c));
      });
    }

    for (const i of visible(camera * 0.4, width, 760)) {
      layer(i * 760 + 500 + noise(i + 4000) * 200 - camera * 0.4, GROUND - 12 + lift * 0.6, () => {
        ctx.fillStyle = "#d9c7a8";
        ctx.fill(art.temple);
        ctx.fillStyle = "#c4ae8c";
        ctx.fill(art.roof);
      });
    }

    for (const i of visible(camera * 0.6, width, 210)) {
      if (noise(i + 2000) >= 0.65) continue;
      layer(i * 210 + noise(i + 2100) * 120 - camera * 0.6, GROUND + 6 + lift * 0.7, () => {
        const size = 0.55 + noise(i + 2200) * 0.55;
        ctx.scale(size, size);
        ctx.fillStyle = "#4a3524";
        ctx.fill(art.trunk);
        ctx.fillStyle = LAND.tree;
        ctx.fill(art.cypress);
      });
    }

    // little bands of soldiers in the distance
    ctx.globalAlpha = 0.85;
    for (const i of visible(camera * 0.75, width, 520)) {
      if (noise(i + 5000) >= 0.7) continue;
      const start = i * 520 + noise(i + 5100) * 200;
      for (let n = 0; n < 2 + Math.floor(noise(i + 5200) * 3); n++) {
        const x = start + n * 38 - camera * 0.75;
        if (x < -40 || x > width + 40) continue;
        layer(x, GROUND + 4 + lift * 0.85, () => {
          ctx.scale(0.8, 0.8);
          soldier(ctx, time, n * 1.7 + i);
        });
      }
    }
    ctx.globalAlpha = 1;

    const stretches = [];
    for (let c = Math.floor((camera - 20) / ROAD); c * ROAD < camera + width + 20; c++) stretches.push(roads(c));

    layer(-camera, lift, () => {
      ctx.fillStyle = paints.soil;
      stretches.forEach((r) => ctx.fill(r.soil));

      const zone = ZONE * SECTION;
      for (let z = Math.floor((camera - 100) / zone); z * zone < camera + width + 100; z++) {
        for (const m of mountains(z)) {
          if (m.end < camera - 100 || m.start > camera + width + 100) continue;
          ctx.fillStyle = LAND.rock;
          ctx.fill(m.rock);
          ctx.strokeStyle = "rgba(0, 0, 0, 0.22)";
          ctx.lineWidth = 4;
          ctx.stroke(m.cracks);
          if (!m.flag) continue;
          const summit = GROUND - m.height;
          ctx.strokeStyle = "#e8e4da";
          ctx.stroke(new Path2D(`M${m.middle} ${summit} v-46`));
          ctx.fillStyle = "#e5484d";
          ctx.fill(new Path2D(`M${m.middle + 2} ${summit - 46} l34 10 l-34 12 Z`));
        }
      }

      ctx.strokeStyle = LAND.edge;
      ctx.lineWidth = 5;
      stretches.forEach((r) => ctx.stroke(r.edge));
      ctx.lineWidth = 2;
      stretches.forEach((r) => ctx.stroke(r.grass));
      ctx.fillStyle = LAND.edge;
      ctx.globalAlpha = 0.25;
      stretches.forEach((r) => ctx.fill(r.stones));
      ctx.globalAlpha = 1;
    });
  };
}
