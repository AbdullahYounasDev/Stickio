// The Spartan's sword moves. Add a move here and it can be chosen in chooseStrike.
//
// time: seconds. at: the moment (0..1) the blade cuts the air. sound: what that moment sounds like.
// keys: [moment, shoulder, elbow, sword angle] for the sword arm (angles as in moves.js).
export const SWORD = {
  cut: { time: 0.33, at: 0.36, sound: "swing", keys: [[0.24, -184, -68, -58], [0.34, -192, -62, -68], [0.5, -98, -8, 92], [0.64, -40, -8, 140], [0.8, -30, -32, 134]] },
  thrust: { time: 0.31, at: 0.32, sound: "thrust", keys: [[0.3, 30, -124, 88], [0.48, -86, -4, 91], [0.68, -84, -6, 92]] },
  spin: { time: 0.46, at: 0.2, sound: "spin", keys: [[0.14, 44, -60, 70], [0.3, -92, -2, 92], [0.78, -90, -2, 93]] },
  dive: { time: 0.44, at: 0.3, sound: "swing", keys: [[0.24, -196, -52, -44], [0.46, -66, -6, 142], [0.8, -36, -18, 158]] },
  // running: he somersaults forward, the blade making a wheel around him
  wheel: { time: 0.62, at: 0.2, sound: "spin", keys: [[0.14, -188, -28, -40], [0.34, -104, -4, 72], [0.8, -78, -4, 104]] },
  // the ultimates, earned by a run of strokes: which one depends on what he faces
  comet: { time: 1.45, at: 0.16, sound: "lunge", keys: [[0.1, 20, -118, 88], [0.18, -88, -4, 90], [0.64, -88, -4, 90], [0.74, -50, -8, 142], [0.88, -172, -8, 0]] }, // running
  phalanx: { time: 1.9, at: 0.25, sound: "warcry", keys: [[0.1, -174, -8, 0], [0.22, -184, -12, -12], [0.3, -88, -4, 90], [0.88, -88, -4, 90]] }, // many
  judgement: { time: 2, at: 0.55, sound: "spin", keys: [[0.14, -176, -6, 0], [0.44, -190, -10, -6], [0.55, -54, -8, 122], [0.84, -44, -12, 140]] }, // one
};

const CHAIN = ["cut", "thrust", "spin"]; // pressing again quickly moves along the chain
export const CHAIN_WINDOW = 0.6; // how long after a stroke the next press still continues it
export const FURY_NEEDS = 5; // strokes in a row before Spartan Fury is ready
export const WHEEL_LEAP = 390;
export const ULTIMATES = new Set(["comet", "phalanx", "judgement"]);
export const TAUNT = { after: 5, time: 2.8, taps: [0.12, 0.26, 0.4], cry: 0.55 }; // standing still

// Which move a press of the sword gives, from what he is doing at that moment.
// foes: how many enemies are around him.
export function chooseStrike({ fury, grounded, running, chain, foes }) {
  if (grounded && fury >= FURY_NEEDS) return running ? "comet" : foes >= 2 ? "phalanx" : "judgement";
  if (!grounded) return "dive";
  if (running) return "wheel";
  return CHAIN[chain % CHAIN.length];
}
export const IMPACT_LASTS = 1.1; // seconds the broken ground stays

// Finishing a beaten boss with his own axe, in seconds from the press: grip it, pull it from
// the earth, spring, take his head on the way down, stand over him, and hurl the axe away.
export const EXECUTE = {
  time: 4, grab: 0.45, pull: 0.82, jump: 1.05, chop: 1.88, down: 1.96, pose: 2.5, throw: 3.15, lands: 3.8,
  reach: 230, stand: 182, strike: 138, height: 175, flight: 620,
};

// Where the leap carries him. t: time into the finisher.
export function leapOf(t) {
  const u = Math.min(1, Math.max(0, (t - EXECUTE.jump) / (EXECUTE.down - EXECUTE.jump)));
  return { u, height: Math.sin(Math.PI * u) * EXECUTE.height };
}
