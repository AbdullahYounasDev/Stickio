// The volume sliders run from 0 to 100. NORMAL is the level the game was mixed at;
// above it is louder, below it fades away smoothly to silence.
export const NORMAL = 70;

export const gainFor = (slider) => (slider / NORMAL) ** 1.7;

// The music rises less steeply above NORMAL, so that at the very top there is still room
// left for the sound effects without the two together crackling.
export const musicGainFor = (slider) => (slider <= NORMAL ? gainFor(slider) : 1 + (gainFor(slider) - 1) * 0.45);
