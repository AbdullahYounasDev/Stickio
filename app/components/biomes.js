// The environments. They come in a random order, and each lasts ZONE sections.
import { deal, world } from "./random";

export const ZONE = 18; // about 45 seconds of walking

// army: who marches in the distance. looks: the obstacles. stone: the colours of steps.
export const BIOMES = [
  {
    name: "SPARTA",
    sky: ["#3f6ea8", "#e0a46a", "#ffd9a0"], orb: "#fff0bd", orbY: 190, stars: 0,
    far: "#a8786a", near: "#85584e", soil: "#b08a55", deep: "#4a3420", edge: "#e6c98a", rock: "#8f7358",
    tree: "cypress", treeColor: "#3d5236", weather: "embers", liquid: "#2f6f8f", landmark: "temple", horizon: "hills", army: "spartan",
    looks: { small: "drum", medium: "amphora", big: "shields", barrier: "spears" },
    stone: ["#e8e0cf", "#d3c8b2", "#8d816a"],
  },
  {
    name: "NINJA",
    sky: ["#05081a", "#172a45", "#2f5560"], orb: "#e8f4e4", orbY: 110, stars: 1,
    far: "#1b3142", near: "#10222c", soil: "#2c4a3a", deep: "#0a1712", edge: "#6fae82", rock: "#34524a",
    tree: "bamboo", treeColor: "#24503a", weather: "leaves", liquid: "#153a4a", landmark: "dojo", horizon: "peaks", army: "ninja",
    looks: { small: "bamboo", medium: "lantern", big: "palisade", barrier: "blades" },
    stone: ["#5b6b72", "#4a585f", "#222c31"],
  },
  {
    name: "ARABIA",
    sky: ["#41306a", "#d9705a", "#ffc87a"], orb: "#ffe6a0", orbY: 230, stars: 0,
    far: "#b3607a", near: "#8a4358", soil: "#d99a55", deep: "#70402a", edge: "#f6cb85", rock: "#a8663f",
    tree: "palm", treeColor: "#5a5a32", weather: "sand", liquid: "#8a5a2c", landmark: "domes", horizon: "dunes", army: "arab",
    looks: { small: "carpet", medium: "jar", big: "market", barrier: "awning" },
    stone: ["#dcae72", "#c58f57", "#7c4c2a"],
  },
  {
    name: "ZOMBIES",
    sky: ["#070a0d", "#1c2a24", "#4f5c34"], orb: "#d9f0a0", orbY: 130, stars: 1,
    far: "#223029", near: "#141d19", soil: "#3b3f30", deep: "#0d0f0a", edge: "#7f9a4a", rock: "#3f4438",
    tree: "dead", treeColor: "#0d1210", weather: "spores", liquid: "#6fbf2f", landmark: "church", horizon: "hills", army: "zombie",
    looks: { small: "coffin", medium: "grave", big: "crypt", barrier: "chains" },
    stone: ["#6d716a", "#5a5e57", "#2c2f2a"],
  },
  {
    name: "VIKINGS",
    sky: ["#1f3354", "#56779a", "#c3d3de"], orb: "#eef6ff", orbY: 140, stars: 0,
    far: "#8ea6bd", near: "#546f8a", soil: "#c9d8e4", deep: "#4a6178", edge: "#ffffff", rock: "#60758c",
    tree: "snowpine", treeColor: "#213f47", weather: "snow", liquid: "#2c6485", landmark: "longship", horizon: "peaks", army: "viking",
    looks: { small: "logs", medium: "mead", big: "runes", barrier: "prow" },
    stone: ["#8c96a3", "#737e8c", "#3f4752"],
  },
  {
    name: "KNIGHTS",
    sky: ["#4a6890", "#98aec2", "#e8d9bd"], orb: "#fff5d0", orbY: 150, stars: 0,
    far: "#7d8a80", near: "#566456", soil: "#5f7a3a", deep: "#232f16", edge: "#98b552", rock: "#6d6f68",
    tree: "pine", treeColor: "#27422c", weather: "crows", liquid: "#35617a", landmark: "castle", horizon: "hills", army: "knight",
    looks: { small: "anvil", medium: "barrel", big: "rampart", barrier: "portcullis" },
    stone: ["#a4a39c", "#8b8a83", "#4e4d48"],
  },
  {
    name: "SAMURAI",
    sky: ["#5a4a86", "#d9829a", "#ffd2b0"], orb: "#ff6a55", orbY: 230, stars: 0,
    far: "#8a6a94", near: "#6a4a72", soil: "#6a7f46", deep: "#2b3318", edge: "#b6cf6c", rock: "#6f6470",
    tree: "sakura", treeColor: "#f2a0bb", weather: "petals", liquid: "#4d7fae", landmark: "shiro", horizon: "peaks", army: "samurai",
    looks: { small: "taiko", medium: "sake", big: "palisade", barrier: "torii" },
    stone: ["#9b8b80", "#857569", "#4a3f37"],
  },
  {
    name: "PIRATES",
    sky: ["#1d5f8f", "#59a9c4", "#ffdca6"], orb: "#fff2b0", orbY: 160, stars: 0,
    far: "#2f8fa6", near: "#1f6f8c", soil: "#d9b274", deep: "#7a5730", edge: "#f3d99c", rock: "#a8875a",
    tree: "palm", treeColor: "#2e7d55", weather: "gulls", liquid: "#2389ad", landmark: "galleon", horizon: "sea", army: "pirate",
    looks: { small: "cannonballs", medium: "keg", big: "chest", barrier: "net" },
    stone: ["#a8754a", "#8f5f39", "#4a2e19"],
  },
];

// Choosing an age keeps you in it; otherwise (Overall) they are dealt in a random order.
export const biomeOfZone = (zone) => BIOMES.find((b) => b.name === world.mod) ?? deal(BIOMES, zone, 500);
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
