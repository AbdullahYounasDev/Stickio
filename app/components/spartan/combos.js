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
  // The long spear: nothing but the point, straight along the line.
  jab: { time: 0.42, at: 0.36, sound: "spearJab", keys: [[0.24, 28, -112, 90], [0.44, -80, -6, 91], [0.64, -76, -10, 91]] },
  drive: { time: 0.48, at: 0.4, sound: "spearDrive", keys: [[0.28, -168, -96, 96], [0.5, -102, -6, 101], [0.72, -98, -10, 102]] }, // over the shoulder
  pierce: { time: 0.64, at: 0.42, sound: "spearLunge", keys: [[0.34, 46, -104, 88], [0.52, -92, -2, 91], [0.82, -90, -2, 92]] }, // all his weight behind it
  joust: { time: 0.72, at: 0.18, sound: "spearLunge", keys: [[0.12, 24, -116, 90], [0.24, -72, -34, 82], [0.66, -98, -30, 76], [0.8, -44, -8, 126], [0.9, -44, -8, 128]] }, // running: up on the point, and down
  skewer: { time: 0.52, at: 0.3, sound: "spearDrive", keys: [[0.24, -176, -62, 132], [0.46, -82, -14, 142], [0.8, -58, -20, 148]] }, // from the air
  // The hammer: slow to lift, heavy when it lands.
  maul: { time: 0.56, at: 0.5, sound: "hammerSwing", keys: [[0.34, -194, -54, -52], [0.46, -202, -46, -62], [0.58, -72, -6, 110], [0.72, -40, -10, 150], [0.86, -34, -28, 140]] },
  backswing: { time: 0.6, at: 0.46, sound: "hammerSwing", keys: [[0.34, 42, -52, 138], [0.56, -96, -10, 90], [0.72, -152, -20, 18], [0.86, -138, -30, 12]] },
  quake: { time: 0.76, at: 0.56, sound: "hammerHeavy", keys: [[0.4, -198, -30, -40], [0.52, -206, -28, -50], [0.64, -54, -8, 130], [0.84, -48, -14, 142]] },
  ram: { time: 0.7, at: 0.2, sound: "hammerSwing", keys: [[0.18, 40, -62, 128], [0.4, -90, -8, 92], [0.76, -100, -10, 86]] }, // running
  meteor: { time: 0.56, at: 0.3, sound: "hammerHeavy", keys: [[0.28, -204, -30, -42], [0.5, -60, -6, 138], [0.84, -40, -16, 156]] }, // from the air
  fling: { time: 0.42, at: 0.45, sound: "hammerThrow", keys: [[0.34, -208, -46, -100], [0.52, -80, -4, 90], [0.8, -70, -12, 100]] },
  punch: { time: 0.26, at: 0.4, sound: "swing", keys: [[0.24, 30, -116, 80], [0.46, -88, -4, 90], [0.64, -86, -6, 90]] }, // while the hammer is away
  // The Aegis: the right hand's keys, and off for the arm that carries it.
  rap: { time: 0.28, at: 0.4, sound: "swing", keys: [[0.24, 30, -116, 80], [0.46, -88, -4, 90], [0.66, -86, -6, 90]], off: [[0.3, -34, -84, 0], [0.7, -46, -62, 0]] },
  edge: { time: 0.34, at: 0.4, sound: "aegisSwing", keys: [[0.3, 36, -90, 60], [0.6, 40, -80, 60]], off: [[0.28, -156, -52, 0], [0.5, -84, -6, 0], [0.68, -28, -16, 0], [0.84, -34, -40, 0]] },
  whirl: { time: 0.5, at: 0.22, sound: "aegisWhirl", keys: [[0.14, 44, -60, 70], [0.3, 60, -30, 70], [0.8, 56, -30, 70]], off: [[0.14, 36, -60, 0], [0.3, -94, -4, 0], [0.8, -90, -4, 0]] },
  shove: { time: 0.66, at: 0.16, sound: "aegisWhirl", keys: [[0.2, 34, -96, 70], [0.8, 34, -96, 70]], off: [[0.14, -76, -40, 0], [0.34, -88, -18, 0], [0.8, -86, -20, 0]] }, // running
  crash: { time: 0.48, at: 0.3, sound: "aegisSwing", keys: [[0.24, -150, -40, 40], [0.5, 20, -60, 80]], off: [[0.24, -178, -24, 0], [0.48, -58, -8, 0], [0.84, -40, -20, 0]] }, // from the air
  discus: { time: 0.36, at: 0.45, sound: "aegisThrow", keys: [[0.34, -96, -20, 90], [0.6, 30, -70, 60], [0.82, 20, -80, 60]], off: [[0.34, 62, -70, 0], [0.52, -96, -6, 0], [0.8, -84, -14, 0]] },
  ricochet: { time: 1.2, at: 0.24, sound: "aegisThrow", keys: [[0.12, -120, -30, 60], [0.3, 34, -70, 60], [0.92, 34, -70, 60]], off: [[0.14, 70, -74, 0], [0.26, -100, -4, 0], [0.4, -150, -14, 0], [0.92, -154, -14, 0]] },
  // The Axe of Zeus: wide, strong strokes.
  hew: { time: 0.46, at: 0.42, sound: "axeSwing", keys: [[0.28, -190, -44, -52], [0.4, -196, -40, -58], [0.54, -76, -6, 108], [0.7, -40, -12, 148], [0.86, -34, -28, 140]] },
  rive: { time: 0.48, at: 0.4, sound: "axeSwing", keys: [[0.28, 46, -48, 140], [0.52, -96, -8, 90], [0.7, -156, -18, 14], [0.86, -142, -28, 10]] },
  sunder: { time: 0.64, at: 0.5, sound: "axeHeavy", keys: [[0.36, -200, -28, -40], [0.46, -206, -26, -50], [0.58, -54, -8, 130], [0.84, -48, -14, 142]] },
  reave: { time: 0.66, at: 0.2, sound: "axeSwing", keys: [[0.18, 40, -60, 126], [0.4, -90, -8, 92], [0.76, -100, -10, 86]] }, // running
  smite: { time: 0.52, at: 0.3, sound: "axeHeavy", keys: [[0.28, -204, -30, -42], [0.5, -60, -6, 138], [0.84, -40, -16, 156]] }, // from the air
  // Wrath of Zeus: the axe raised to the sky while the bolts fall, and lowered after the last
  olympian: { time: 1.5, at: 0.3, sound: "thunder", keys: [[0.1, -120, -60, 40], [0.24, -176, -6, 0], [0.86, -178, -6, 0]] },
  // (cuts: the moments a blade lands; each is counted, however far apart the frames are)
  // The twin blades: keys for the right hand, off for the left, and quick.
  slice: { cuts: [0.34, 0.62], time: 0.22, at: 0.3, sound: "twinCut", keys: [[0.18, -172, -36, -24], [0.42, -62, -8, 122], [0.7, -44, -20, 134]], off: [[0.4, -22, -96, -96], [0.6, -152, -40, -8], [0.82, -62, -12, 122]] },
  cross: { cuts: [0.4, 0.66], time: 0.24, at: 0.34, sound: "twinCross", keys: [[0.22, 58, -62, -78], [0.48, -96, -14, 96], [0.74, -82, -20, 100]], off: [[0.24, -176, -32, 18], [0.56, -68, -18, 114], [0.8, -50, -30, 132]] },
  // a flurry, a breath with both blades raised, and the great cross
  flurry: { cuts: [0.1, 0.18, 0.26, 0.34, 0.7], time: 0.6, at: 0.08, sound: "twinFlurry", keys: [[0.06, 20, -110, 90], [0.12, -96, -4, 82], [0.19, 22, -112, 90], [0.27, -104, -4, 100], [0.35, 20, -112, 90], [0.48, -184, -26, -36], [0.62, -188, -22, -42], [0.72, -48, -6, 132], [0.86, -40, -10, 140]], off: [[0.06, -92, -4, 104], [0.12, 22, -112, 92], [0.19, -102, -4, 78], [0.27, 22, -112, 92], [0.35, -90, -6, 96], [0.48, -160, -44, 36], [0.62, -164, -40, 42], [0.72, -36, -22, 124], [0.86, -30, -26, 130]] },
  rush: { cuts: [0.22, 0.38, 0.54, 0.72], time: 0.56, at: 0.18, sound: "twinFlurry", keys: [[0.14, -170, -30, -30], [0.28, -66, -8, 118], [0.42, -168, -34, -20], [0.56, -72, -8, 112], [0.72, -160, -30, -20], [0.84, -60, -12, 126]], off: [[0.14, -40, -20, 130], [0.28, -160, -36, -20], [0.42, -68, -8, 118], [0.56, -164, -34, -24], [0.72, -70, -8, 116]] }, // running
  cyclone: { cuts: [0.14, 0.32, 0.5, 0.68], time: 0.5, at: 0.14, sound: "twinCross", keys: [[0.14, -92, -4, 92], [0.86, -92, -4, 92]], off: [[0.14, 92, 4, -92], [0.86, 92, 4, -92]] }, // from the air: the drill
  // the ultimates, earned by a run of strokes: which one depends on what he faces
  comet: { time: 1.45, at: 0.16, sound: "lunge", keys: [[0.1, 20, -118, 88], [0.18, -88, -4, 90], [0.64, -88, -4, 90], [0.74, -50, -8, 142], [0.88, -172, -8, 0]] }, // running
  phalanx: { time: 1.9, at: 0.25, sound: "warcry", keys: [[0.1, -174, -8, 0], [0.22, -184, -12, -12], [0.3, -88, -4, 90], [0.88, -88, -4, 90]] }, // many
  judgement: { time: 2, at: 0.55, sound: "spin", keys: [[0.14, -176, -6, 0], [0.44, -190, -10, -6], [0.55, -54, -8, 122], [0.84, -44, -12, 140]] }, // one
  // Wrath of Olympus, the spear's: he leaps, hurls it down as lightning, and takes it up again
  wrath: { time: 1.8, at: 0.5, sound: "lunge", keys: [[0.12, 34, -104, 90], [0.3, -188, -44, 104], [0.4, -62, -4, 136], [0.62, -46, -12, 138], [0.86, -40, -40, 90]] },
  // Forge Storm, the hammer's: round his head, away, and his hand held up until it is home
  forge: { time: 1.66, at: 0.2, sound: "hammerThrow", keys: [[0.05, -100, -20, 88], [0.09, -182, -20, -6], [0.13, -150, -14, -100], [0.17, -196, -30, -80], [0.24, -80, -4, 92], [0.36, -166, -12, 0], [0.92, -168, -12, 0]] },
  // Thousand Cuts, the twins': through every one of them, then stillness, and they fall
  thousand: { time: 2.1, at: 0.8, sound: "twinFlurry", keys: [[0.1, 26, -112, 90], [0.18, -100, -4, 82], [0.26, 24, -112, 90], [0.34, -106, -4, 100], [0.42, 24, -112, 90], [0.5, -96, -4, 82], [0.6, 24, -112, 90], [0.68, -48, -26, 150], [0.9, -48, -26, 150]], off: [[0.1, -96, -4, 104], [0.18, 24, -112, 92], [0.26, -104, -4, 78], [0.34, 24, -112, 92], [0.42, -96, -6, 96], [0.5, 24, -112, 92], [0.6, -100, -4, 80], [0.68, -30, -30, 140], [0.9, -30, -30, 140]] },
};

// The jump attacks, whose blow lands when he does. Each is held at this moment of its stroke
// for as long as he is still in the air. (The twins' drill strikes on its way down instead.)
export const PLUNGE = { dive: 0.39, skewer: 0.39, meteor: 0.44, crash: 0.39, smite: 0.44 };
export const HANG_MOST = 4; // seconds: no fall is as long, so no stroke can stick

export const CHAIN_WINDOW = 0.6; // how long after a stroke the next press still continues it
export const FURY_NEEDS = 5; // strokes in a row before Spartan Fury is ready
export const WHEEL_LEAP = 390;
export const ULTIMATES = new Set(["comet", "phalanx", "judgement", "wrath", "thousand", "forge", "ricochet", "olympian"]);
// The scripted endings: nothing may trip, strike or interrupt him while one plays.
export const SCENES = new Set(["execute", "impale", "zeus"]);
export const TAUNT = { after: 5, time: 2.8, taps: [0.12, 0.26, 0.4], cry: 0.55 }; // standing still

// Which move a press of the sword gives, from what he is doing at that moment.
// foes: how many enemies are around him.
// weapon: the one in his hand (weapons.js), which names the rest of the strokes.
export function chooseStrike({ fury, grounded, running, chain, foes, weapon }) {
  // (the found weapons each have one of their own)
  if (grounded && fury >= FURY_NEEDS) return weapon.ultimate ?? (running ? "comet" : foes >= 2 ? "phalanx" : "judgement");
  if (!grounded) return weapon.air;
  if (running) return weapon.running;
  return weapon.chain[chain % weapon.chain.length]; // pressing again quickly moves along the chain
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
