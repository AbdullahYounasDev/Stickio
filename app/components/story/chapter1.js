// Chapter 1, "Ashes": the words and the places. What happens in each is in mission.js.
// seed and x choose the stretch of road. Distances in mission.js are measured from x.
const FLAT = { seed: 56, x: 21400 }; // 900 of level, empty ground

export const CHAPTER = { number: 1, title: "Ashes" };

export const MISSIONS = [
  {
    // flat: a plain village street, with nothing on it to trip over
    id: "burning", name: "The Burning Night", seed: 56, x: 400, flat: true, sky: "night",
    story: ["An ordinary evening at home. Your little sister Myra has a question for you, the same one as every night.", "You are too tired to answer."],
    goal: "Tap or press Space to move the talking on",
    outro: "You walk until the smoke is behind you, with nothing in your hands. Somewhere ahead is a cart, and your sister.",
    stars: ["Reach the old road", "Never be seen while escaping", "Kick back three times in the fight"],
  },
  {
    id: "sword", name: "The Broken Sword", ...FLAT, sky: "dawn",
    story: ["Your sword snapped in the night. Ahead, raiders are picking through what they stole.", "A good kick will shake the blade out of a careless hand."],
    goal: "Kick a raider's sword loose, take it, and beat them all",
    outro: "A raider's blade is not your father's, but it cuts.",
    stars: ["Arm yourself and win", "Win with most of your health", "Finish within 75 seconds"],
  },
  {
    id: "camp", name: "Night Camp", ...FLAT, sky: "night",
    story: ["The raiders are camped, and their captain keeps a map of where the prisoners go.", "Crouch to move quietly. Sleepers hear heavy feet; watchers see what is in front of them."],
    goal: "Steal the map from the far tent",
    outro: "The map shows a cart of prisoners on the forest road, due at noon.",
    stars: ["Take the map", "Never be seen", "Silence every guard"],
  },
  {
    id: "cart", name: "The Prisoner Cart", ...FLAT, sky: "day",
    story: ["There it is, with guards on both sides and someone you know behind the bars.", "Beat the guards, then break the lock."],
    goal: "Beat the guards and break open the cart",
    outro: "Lyra, the best archer in your village, climbs down. \"The Gatekeeper holds the bridge,\" says Lyra. \"I'm coming with you.\"",
    stars: ["Free the prisoner", "Win with half your health", "Keep your shield whole"],
  },
  {
    id: "bridge", name: "The Toll Bridge", ...FLAT, sky: "dusk",
    story: ["One bridge crosses the river, and the Gatekeeper stands on it with a great axe.", "Lyra will shoot from behind you. You must do the rest."],
    goal: "Bring down the Gatekeeper and finish them",
    outro: "The bridge is yours. Beyond it lies the Forest Fort, and the next of your people.",
    stars: ["Cross the bridge", "Win with half your health", "Win within two minutes"],
  },
];
