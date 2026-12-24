// Which answer the coming blow calls for. Warning.js draws it, spartan/sounds.js sounds it.
export const cueOf = (foe) => (foe.attack === "leap" || foe.attack === "whirl" ? "move" : foe.attack === "wave" || foe.attack === "sweep" || foe.attack === "charge" || foe.crush ? "jump" : "block");
