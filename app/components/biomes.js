// The environments. They come in a random order, and each lasts ZONE sections.
import { deal } from "./random";

export const ZONE = 18; // about 45 seconds of walking

// looks: what the small, medium and big obstacles and the low barrier are made of.
export const BIOMES = [
  {
    name: "FOREST",
    sky: ["#060a1f", "#1c2754", "#5d4a75"], orb: "#fbeec4", orbY: 120, stars: 1,
    far: "#232b57", near: "#17213f", soil: "#1f5a48", deep: "#081a18", edge: "#4fae7c", rock: "#3d5c63",
    tree: "pine", treeColor: "#10283a", weather: "fireflies", liquid: "#123a5a", landmark: "tent", horizon: "hills",
    looks: { small: "log", medium: "stump", big: "crates", barrier: "branch" },
  },
  {
    name: "BLOSSOM",
    sky: ["#6d77b8", "#c99bc4", "#ffd9cf"], orb: "#fff6e8", orbY: 150, stars: 0,
    far: "#a98bb5", near: "#80709c", soil: "#5f8a4e", deep: "#263c28", edge: "#a9d67a", rock: "#76836a",
    tree: "sakura", treeColor: "#f7a8c4", weather: "petals", liquid: "#5b8fc0", landmark: "pagoda", horizon: "hills",
    looks: { small: "bench", medium: "lantern", big: "rocks", barrier: "torii" },
  },
  {
    name: "BEACH",
    sky: ["#2f86c4", "#7cc4e0", "#ffe9c2"], orb: "#fff4b8", orbY: 130, stars: 0,
    far: "#4aa6bd", near: "#2f8aa8", soil: "#e3bd7c", deep: "#8f6a42", edge: "#f8e2ad", rock: "#b99566",
    tree: "palm", treeColor: "#2e8b62", weather: "gulls", liquid: "#2e9bc2", landmark: "boat", horizon: "sea",
    looks: { small: "log", medium: "barrel", big: "castle", barrier: "net" },
  },
  {
    name: "SNOW",
    sky: ["#3f5f96", "#7fa3cc", "#d6e4f2"], orb: "#ffffff", orbY: 140, stars: 0,
    far: "#b4cbe3", near: "#819fc2", soil: "#d3e2f1", deep: "#5f7ea4", edge: "#ffffff", rock: "#6f86a6",
    tree: "snowpine", treeColor: "#2f5566", weather: "snow", liquid: "#3f86b5", landmark: "cabin", horizon: "peaks",
    looks: { small: "sled", medium: "snowman", big: "ice", barrier: "icicles" },
  },
  {
    name: "AUTUMN",
    sky: ["#4d759f", "#a9c0c8", "#ffd9a3"], orb: "#fff3c4", orbY: 150, stars: 0,
    far: "#b0806a", near: "#855a4b", soil: "#7a6a2c", deep: "#33260f", edge: "#c99b36", rock: "#76603f",
    tree: "autumn", treeColor: "#c8582a", weather: "leaves", liquid: "#2f7391", landmark: "balloon", horizon: "hills",
    looks: { small: "pumpkins", medium: "mushroom", big: "hay", barrier: "branch" },
  },
  {
    name: "MEADOW",
    sky: ["#4a6fb5", "#98b4e0", "#f6d9e8"], orb: "#fff1b0", orbY: 170, stars: 0,
    far: "#8d86bd", near: "#6d6aa6", soil: "#6d5a9e", deep: "#2c2247", edge: "#b99cf0", rock: "#7a719a",
    tree: "cypress", treeColor: "#2d5a47", weather: "butterflies", liquid: "#4c7fc4", landmark: "windmill", horizon: "hills",
    looks: { small: "rocks", medium: "beehive", big: "planter", barrier: "arch" },
  },
  {
    name: "DESERT",
    sky: ["#3b1f4d", "#c4506a", "#ffb569"], orb: "#ffdd8a", orbY: 250, stars: 0,
    far: "#a8506a", near: "#7d3a50", soil: "#d99150", deep: "#6e3a2a", edge: "#f4c079", rock: "#a95f3c",
    tree: "cactus", treeColor: "#4d3a3f", weather: "sand", liquid: "#8a5a2c", landmark: "pyramid", horizon: "dunes",
    looks: { small: "pillar", medium: "pot", big: "bricks", barrier: "lintel" },
  },
  {
    name: "AURORA",
    sky: ["#03101f", "#0b2b45", "#1f5566"], orb: "#e8fbff", orbY: 110, stars: 1,
    far: "#16384f", near: "#0d2538", soil: "#8fb4c9", deep: "#1c3448", edge: "#d5f4ff", rock: "#426178",
    tree: "snowpine", treeColor: "#0f2f33", weather: "sparkle", liquid: "#14607a", landmark: "igloo", horizon: "peaks", aurora: true,
    looks: { small: "rocks", medium: "crystal", big: "ice", barrier: "icicles" },
  },
];

export const biomeOfZone = (zone) => deal(BIOMES, zone, 500);
export const biomeOfSection = (i) => biomeOfZone(Math.floor(i / ZONE));

const mixColor = (a, b, t) => {
  const part = (hex, n) => parseInt(hex.slice(1 + n * 2, 3 + n * 2), 16);
  return `rgb(${[0, 1, 2].map((n) => Math.round(part(a, n) + (part(b, n) - part(a, n)) * t)).join(",")})`;
};

// Colours at a place in the world, fading slowly from one environment to the next.
export function paletteAt(x, zoneWidth) {
  const at = x / zoneWidth - 0.5;
  const i = Math.floor(at);
  const t = Math.min(1, Math.max(0, (at - i - 0.5) * 6 + 0.5)); // fade near the border only
  const a = biomeOfZone(i);
  const b = biomeOfZone(i + 1);
  const colour = (key) => mixColor(a[key], b[key], t);
  return {
    sky: [0, 1, 2].map((n) => mixColor(a.sky[n], b.sky[n], t)),
    orb: colour("orb"), far: colour("far"), near: colour("near"), soil: colour("soil"),
    deep: colour("deep"), edge: colour("edge"),
    orbY: a.orbY + (b.orbY - a.orbY) * t,
    stars: a.stars + (b.stars - a.stars) * t,
    aurora: (a.aurora ? 1 - t : 0) + (b.aurora ? t : 0),
    biome: t < 0.5 ? a : b,
  };
}
