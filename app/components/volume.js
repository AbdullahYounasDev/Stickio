// The volume sliders run from 0 to 100. NORMAL is the level the game was mixed at;
// above it is louder, below it fades away smoothly to silence.
export const NORMAL = 70;

export const gainFor = (slider) => (slider / NORMAL) ** 1.7;
