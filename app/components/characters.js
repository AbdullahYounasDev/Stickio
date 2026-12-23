// The nine mods you can choose from. Each age has its own hero: a name, a colour
// for the near limbs (`body`) and far limbs (`far`), and a build (`bulk`).
// OVERALL is the journey through every age.

export const OVERALL = "OVERALL";

export const HERO = { body: "#ffffff", far: "#9aa3c7", bulk: 1 };

export const MODS = [
  { id: OVERALL, title: "Overall", hero: "The Wanderer", line: "Every age, one long journey", ...HERO },
  { id: "SPARTA", title: "Sparta", hero: "The Hoplite", line: "Temples, spears and war drums", body: "#f2bd85", far: "#b07f57", bulk: 1.12 },
  { id: "NINJA", title: "Ninja", hero: "The Shadow", line: "Bamboo woods under the moon", body: "#8d9ac6", far: "#566090", bulk: 0.86 },
  { id: "ARABIA", title: "Arabia", hero: "The Desert Rider", line: "Domes, dunes and markets", body: "#d9995f", far: "#96663f", bulk: 1 },
  { id: "ZOMBIES", title: "Zombies", hero: "The Survivor", line: "Stay calm in the graveyard", body: "#e4ecd8", far: "#98a58c", bulk: 0.95 },
  { id: "VIKINGS", title: "Vikings", hero: "The Raider", line: "Longships and frozen peaks", body: "#f4c3a8", far: "#ad8270", bulk: 1.3 },
  { id: "KNIGHTS", title: "Knights", hero: "The Crusader", line: "Castles and iron gates", body: "#cfd8e6", far: "#8791a6", bulk: 1.18 },
  { id: "SAMURAI", title: "Samurai", hero: "The Ronin", line: "Blossoms and red gates", body: "#ffe1d0", far: "#b99589", bulk: 1.04 },
  { id: "PIRATES", title: "Pirates", hero: "The Captain", line: "Islands, cannons and gulls", body: "#eeb27a", far: "#a87750", bulk: 1.06 },
];

export const modOf = (id) => MODS.find((mod) => mod.id === id) ?? MODS[0];
