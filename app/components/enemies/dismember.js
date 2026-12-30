// What a blow takes off an enemy. Rules only.
//
// The head: a javelin takes it off when it kills, or on the second hit to the head.
// A killing sword stroke may take it (some strokes more often), never a stab.
// The arms: once he is badly hurt, a cut or a javelin in the body may take one off,
// more likely the harder the blow and the worse his state.
import { fling, spurt } from "./gore";
import { BEHEADS, ENEMIES } from "./types";

const STABS = ["thrust", "comet", "jab", "drive", "pierce", "joust", "skewer", "wrath"];
const ARM_FROM = 0.4; // share of his health gone before a limb can come off
const HEAVY_CUT = 0.3; // a blow this share of his health takes the arm at the shoulder

export const headComesOff = ({ how, head, headHits, dies, overkill, tough }) => {
  if (tough && !dies) return false;
  if (how === "javelin") return head && (dies || headHits >= 2);
  return dies && !STABS.includes(how) && Math.random() < (BEHEADS[how] ?? 0) + Math.min(0.25, overkill);
};

export function behead(war, foe, away, { height = 160, up = 330 } = {}) {
  const spear = foe.stuck.find((s) => s.at === "head"); // a javelin goes with the head
  foe.beheaded = true;
  foe.stuck = foe.stuck.filter((s) => s.at !== "head");
  const size = ENEMIES[foe.kind].size;
  fling(war, "head", foe.x, foe.y + height * size, away * (spear ? 260 : 170), up, away, { spear: spear?.tilt, seed: foe.seed, boss: size > 1, who: foe.kind, bare: foe.bareheaded });
  spurt(war, foe.x, foe.y + (height - 20) * size, away, 34, 1.4);
}

export function maybeSever(war, foe, { how, amount, away, head }) {
  if (head || STABS.includes(how) || ENEMIES[foe.kind].tough) return;
  const gone = 1 - Math.max(0, foe.health) / foe.full;
  if (gone < ARM_FROM) return;
  const chance = (gone - ARM_FROM) * 0.3 + (amount / foe.full) * 0.3;
  if (Math.random() >= chance) return;
  const arms = ["left", "right"].filter((side) => !foe.lost[side]);
  if (!arms.length) return;
  // the empty hand is nearer to harm than the sword hand
  const side = arms.length === 2 && Math.random() < 0.4 ? "right" : arms[0];
  const where = amount / foe.full >= HEAVY_CUT || Math.random() < 0.3 ? "shoulder" : "elbow";
  foe.lost = { ...foe.lost, [side]: where };
  const y = foe.y + (where === "shoulder" ? 132 : 104);
  fling(war, "arm", foe.x, y, away * 130, 260, away, { whole: where === "shoulder", near: side === "right", seed: foe.seed, who: foe.kind });
  if (side === "left" && ENEMIES[foe.kind].blocks && !foe.unarmed && !foe.shieldless) fling(war, "wicker", foe.x, foe.y + 80, away * 60, 160, away);
  if (side === "right" && !foe.bare && !foe.unarmed) fling(war, foe.kind === "spearman" ? "spear" : "sword", foe.x + foe.dir * 24, foe.y + 96, away * 70, 180, away);
  spurt(war, foe.x, y, away, 22, 1.1);
}
