// The Spartan's sword moves. Add a move here and it can be chosen in chooseStrike.
//
// time: seconds. at: the moment (0..1) the blade cuts the air. sound: what that moment sounds like.
// keys: [moment, shoulder, elbow, sword angle] for the sword arm (angles as in moves.js).
export const SWORD = {
  cut: { time: 0.33, at: 0.36, sound: "swing", keys: [[0.24, -184, -68, -58], [0.34, -192, -62, -68], [0.5, -98, -8, 92], [0.64, -40, -8, 140], [0.8, -30, -32, 134]] },
  thrust: { time: 0.31, at: 0.32, sound: "thrust", keys: [[0.3, 30, -124, 88], [0.48, -86, -4, 91], [0.68, -84, -6, 92]] },
  spin: { time: 0.46, at: 0.2, sound: "spin", keys: [[0.14, 44, -60, 70], [0.3, -92, -2, 92], [0.78, -90, -2, 93]] },
  lunge: { time: 0.44, at: 0.3, sound: "lunge", keys: [[0.22, 40, -126, 90], [0.4, -94, -2, 92], [0.78, -90, -2, 92]] },
  dive: { time: 0.44, at: 0.3, sound: "swing", keys: [[0.24, -196, -52, -44], [0.46, -66, -6, 142], [0.8, -36, -18, 158]] },
  fury: { time: 1.4, at: 0.42, sound: "spin", keys: [[0.08, 16, -84, 44], [0.26, -176, -40, -20], [0.46, -206, -22, -46], [0.6, -46, -6, 152], [0.82, -40, -14, 156]] },
};

const CHAIN = ["cut", "thrust", "spin"]; // pressing again quickly moves along the chain
export const CHAIN_WINDOW = 0.6; // how long after a stroke the next press still continues it
export const FURY_NEEDS = 5; // strokes in a row before Spartan Fury is ready
export const FURY_LEAP = 520;
export const TAUNT = { after: 5, time: 2.8, taps: [0.12, 0.26, 0.4], cry: 0.55 }; // standing still

// Which move a press of the sword gives, from what he is doing at that moment.
export function chooseStrike({ fury, grounded, running, chain }) {
  if (grounded && fury >= FURY_NEEDS) return "fury";
  if (!grounded) return "dive";
  if (running) return "lunge";
  return CHAIN[chain % CHAIN.length];
}
export const IMPACT_LASTS = 1.1; // seconds the broken ground stays

// Finishing a beaten boss with his own axe. All in seconds from the press.
export const EXECUTE = { time: 2.7, grab: 0.4, chop: 1.05, whirl: 1.4, lands: 2.4, reach: 150, stand: 110 };
