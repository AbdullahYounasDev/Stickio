// The suits. A suit changes how he looks and nothing else: helmet, crest, cape, armour,
// guards and the plain shield. A new one is an entry here (its price in coins/prices.js).
// Rules and colours only; the drawings are in armour/, equipment/ and armour/Extras.js.
import { BRONZE, BRONZE_DARK, BRONZE_LIGHT, CRIMSON, CRIMSON_DARK, INK, LEATHER, WOOD } from "./palette";

// bronze: the metal. crest: the horsehair, and the trim. cape, cloth (the skirt under the
// straps), field (the face of the shield), ink (the line round everything).
const HOPLITE = {
  ink: INK, bronze: BRONZE, bronzeDark: BRONZE_DARK, bronzeLight: BRONZE_LIGHT, leather: LEATHER, wood: WOOD,
  crest: CRIMSON, crestDark: CRIMSON_DARK, cape: CRIMSON, capeDark: CRIMSON_DARK, cloth: CRIMSON, field: CRIMSON, fieldDark: CRIMSON_DARK,
  near: "#f2bd85", far: "#cf955f", hair: "#3b2416",
};

const suit = (name, about, colors = {}, extras = {}) => ({ name, about, ...HOPLITE, ...colors, ...extras });

export const SUITS = {
  hoplite: suit("Hoplite", "Bronze and crimson"),
  crimson: suit("Crimson Guard", "Dark red, black cape", {
    bronze: "#8c211d", bronzeDark: "#55100e", bronzeLight: "#d8655a", leather: "#2b1a1a", crest: "#c3302a", crestDark: "#6e1210",
    cape: "#201b1f", capeDark: "#0d0b0d", cloth: "#2a2226", field: "#241e22", fieldDark: "#141013",
  }, { capeFlare: 18 }),
  shadow: suit("Shadow", "All black, glowing eyes", {
    // (a thin light line round him, so that he is not lost against a dark sky)
    ink: "#b4c8f4", bronze: "#23222a", bronzeDark: "#131219", bronzeLight: "#545468", leather: "#1a181f", wood: "#201c22", crest: "#1d1b25", crestDark: "#0e0d13",
    cape: "#16151c", capeDark: "#08080c", cloth: "#17161d", field: "#1c1b24", fieldDark: "#101016", near: "#2b2933", far: "#1f1e26", hair: "#101016",
  }, { eyes: "#8ff0ff" }),
  ice: suit("Ice Warrior", "Blue and white, cold breath", {
    bronze: "#5b93d0", bronzeDark: "#2d5891", bronzeLight: "#eef8ff", leather: "#2c4a70", crest: "#f4fbff", crestDark: "#a9d0ee",
    cape: "#dff0fd", capeDark: "#94bce4", cloth: "#3f6fa8", field: "#eef8ff", fieldDark: "#b4d2ec",
  }, { breath: "#e6f6ff" }),
  gold: suit("Golden King", "Shining gold, great crest, long cape", {
    bronze: "#ffc92c", bronzeDark: "#b7800a", bronzeLight: "#fff6b8", leather: "#7a4a12", crest: "#fff1c2", crestDark: "#d3a63e",
    cape: "#a8141c", capeDark: "#6a080e", cloth: "#a8141c", field: "#ffd851", fieldDark: "#c8920f",
  }, { crestSize: 1.28, capeLength: 1.45, capeFlare: 30, shine: "#fffbe0" }),
  zeus: suit("Son of Zeus", "White and blue, living lightning", {
    bronze: "#eef3fc", bronzeDark: "#3d6dcc", bronzeLight: "#ffffff", leather: "#24407c", crest: "#2f66dd", crestDark: "#1c3f94",
    cape: "#2b57c6", capeDark: "#173689", cloth: "#2b57c6", field: "#2f66dd", fieldDark: "#1c3f94",
  }, { spark: "#8fdcff" }),
};

// The colours and extras of a suit; the Hoplite's when none (or one unknown) is named.
export const kit = (id) => (Object.hasOwn(SUITS, id ?? "") ? SUITS[id] : SUITS.hoplite);
