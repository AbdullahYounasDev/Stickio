// What the guide teaches: each enemy's moves and the way out of each. Every lesson is played
// by the game's own rules (demo.js), so what it shows is what happens.
//
// gap: how far off the enemy starts. keys(t): what is held at time t. walk(t): 1 towards
// them, -1 away. jump: when you leave the ground. attack: the move they begin with.

const between = (from, to, ...keys) => (t) => (t >= from && t < to ? keys : []);
const all = (...parts) => (t) => parts.flatMap((part) => part(t));
const shield = between(0, 9, "Block");
const away = (from, to) => (t) => (t >= from && t < to ? -1 : 0);
// a few sword strokes, one after another
const strikes = (from, count = 2, every = 0.34) => all(...Array.from({ length: count }, (_, n) => between(from + n * every, from + n * every + 0.08, "Strike")));

export const FOES = [
  {
    kind: "champion", name: "Warlord",
    lessons: [
      { id: "cleave", name: "Axe cut", cue: "block", watch: "Axe raised over the shoulder", answer: "Hold your shield, then cut back", gap: 210, attack: "cleave", keys: all(between(0, 1, "Block"), strikes(1.05)), lasts: 2.4 },
      { id: "reap", name: "Two great cuts", cue: "block", watch: "Axe drawn far back behind them", answer: "Shield both cuts. Then they are out of breath: strike", gap: 215, attack: "reap", keys: all(between(0, 1.6, "Block"), strikes(1.75, 3)), lasts: 3.1 },
      { id: "crush", name: "Great chop", cue: "jump", watch: "Axe held high in both hands", answer: "Step back out of reach", gap: 215, attack: "crush", walk: away(0.3, 1.1), lasts: 2.3 },
      { id: "grab", name: "Grab and throw", cue: "move", watch: "Open hand reaching for you", answer: "Kick them before they reach you. A shield will not help", gap: 130, attack: "grab", keys: all(between(0.15, 0.27, "Kick"), strikes(0.85, 3)), lasts: 2.4 },
      { id: "hurl", name: "Flying axe", cue: "duck", watch: "Axe laid right back to throw", answer: "Sit, and stay down until it has passed twice", gap: 330, attack: "hurl", keys: between(0.2, 2.5, "ArrowDown"), lasts: 3 },
      { id: "leap", name: "Leaping slam", cue: "move", watch: "Crouching low to spring", answer: "Walk away from where they will land", gap: 360, attack: "leap", walk: away(0.4, 1.4), lasts: 2.4, wide: true, tall: true },
      { id: "charge", name: "Charge", cue: "jump", watch: "Horns down, foot scraping", answer: "Jump over them as they arrive", gap: 420, attack: "charge", jump: 0.92, lasts: 2.4, wide: true },
      { id: "wave", name: "Ground breaker", cue: "jump", watch: "Knee lifted to stamp", answer: "Jump as the crack reaches you", gap: 330, attack: "wave", jump: 1.14, lasts: 2.5, wide: true },
      { id: "roar", name: "War roar", cue: "block", watch: "Hunched, filling their chest", answer: "Shield holds you steady. In a journey two swordsmen answer the call", gap: 230, attack: "roar", keys: shield, lasts: 1.9 },
      { id: "finish", name: "Finish with their axe", watch: "They drop to their knees", answer: "Get close and press Sword before the count ends", gap: 160, kneel: "sword", keys: strikes(1.1, 1), lasts: 6.2, wide: true, tall: true },
      { id: "impale", name: "Finish with a javelin", watch: "“Weak: spear them!” under the health bar", answer: "Throw to bring them down, then close in and press Javelin", gap: 200, weak: true, keys: all(between(0.3, 0.4, "Throw"), between(2.2, 2.3, "Throw")), lasts: 6.8, tall: true },
    ],
  },
  {
    kind: "spearman", name: "Spearman",
    lessons: [
      { id: "thrust", name: "Spear thrust", cue: "block", watch: "Spear drawn back", answer: "Hold your shield", gap: 165, attack: "thrust", keys: between(0, 1.4, "Block"), lasts: 1.9 },
      { id: "throw", name: "Thrown spear", cue: "block", watch: "Spear lifted to the ear", answer: "Shield up, facing it", gap: 300, attack: "throw", keys: shield, lasts: 2.3, wide: true },
      { id: "sweep", name: "Ankle sweep", cue: "jump", watch: "Dropping low, spear held flat", answer: "Jump. A shield is too high to stop it", gap: 160, attack: "sweep", jump: 0.36, lasts: 1.8 },
      { id: "rush", name: "Shield charge", cue: "jump", watch: "Crouched behind their shield", answer: "Jump over them", gap: 420, attack: "charge", jump: 1.1, lasts: 2.3, wide: true },
    ],
  },
  {
    kind: "swordsman", name: "Swordsman",
    lessons: [
      { id: "slash", name: "Sword cut", cue: "block", watch: "Sword raised", answer: "Shield first, then cut back", gap: 110, attack: "slash", keys: all(between(0, 0.9, "Block"), strikes(0.95, 3)), lasts: 2.4 },
      { id: "kick", name: "Kick them off", watch: "They are coming close", answer: "Kick to knock them back, or off their feet", gap: 130, keys: between(0.25, 0.37, "Kick"), lasts: 2 },
    ],
  },
];
