// The Warlord's gear: a horned iron helm, a great axe and heavy plates.
// The helm and axe are also drawn on their own when they are knocked from him.
import { GOLD, INK, LEATHER, SKIN } from "./Looks";

export const IRON = "#59616e", IRON_DARK = "#363c46", IRON_LIGHT = "#aab4c2";
export const CHAMPION_OUTFIT = { tunic: "#4a1418", far: "#2e0c10", sash: "#1d1d22" };

// Centred on the middle of the head, face to the right.
export function ChampionHead({ dead, time = 0 }) {
  const glow = 0.7 + 0.3 * Math.sin(time * 6);
  return (
    <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
      {/* the far horn, a plume, then the helm */}
      <path d="M-4 -20 C-14 -36 -8 -50 6 -56 C0 -44 4 -34 10 -24 Z" fill="#b9a887" />
      <path d={`M-12 -20 C-34 -30 -46 ${-14 + Math.sin(time * 7) * 5} -56 ${2 + Math.sin(time * 8) * 6} C-40 -6 -30 0 -20 4 Z`} fill="#8d1f22" />
      <circle r="21" fill={SKIN} />
      <path d="M-23 14 C-30 -30 30 -34 25 -2 L23 5 L14 2 L12 22 L2 14 L-4 24 Z" fill={IRON} />
      <path d="M-18 -18 C-4 -28 12 -26 22 -12" fill="none" stroke={IRON_LIGHT} strokeWidth="3" />
      <path d="M-23 -7 Q0 -16 25 -5" fill="none" stroke={GOLD} strokeWidth="4" />
      {/* a slit with a burning eye */}
      <path d="M4 -4 L23 -1 L22 6 L6 4 Z" fill="#14070a" strokeWidth="1.5" />
      {!dead && <ellipse cx="15" cy="1" rx="4" ry="2.2" fill="#ff5a2a" opacity={glow} stroke="none" />}
      <path d="M-8 -14 C-30 -22 -36 -40 -26 -54 C-24 -38 -14 -30 2 -24 Z" fill="#e8dcc0" />
    </g>
  );
}

// A two-bladed axe pointing up from the grip at (0, 0).
export function Axe() {
  return (
    <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
      <rect x="-4.5" y="-92" width="9" height="118" rx="3" fill={LEATHER} />
      <path d="M-4.5 -4 L4.5 2 M-4.5 6 L4.5 12 M-4.5 16 L4.5 22" fill="none" stroke={GOLD} strokeWidth="1.6" />
      <path d="M3 -90 C18 -96 30 -108 33 -118 C48 -96 48 -68 33 -46 C30 -58 18 -66 3 -70 Z" fill="#dde4ec" />
      <path d="M-3 -90 C-16 -95 -24 -102 -27 -110 C-40 -92 -40 -72 -27 -54 C-24 -63 -15 -68 -3 -70 Z" fill="#9aa5b6" />
      <path d="M31 -108 C40 -92 40 -72 31 -56" fill="none" stroke="#fff" strokeWidth="1.8" />
      <rect x="-7" y="-93" width="14" height="26" rx="3" fill={IRON_DARK} />
      <path d="M0 -92 L-5 -108 L0 -124 L5 -108 Z" fill={IRON_LIGHT} />
      <circle cy="-80" r="3.5" fill="#c4232b" />
      <circle cy="28" r="7" fill={GOLD} />
    </g>
  );
}

// Over the tunic, in the chest's own frame: neck at (0, 0), y towards the hips.
export function Breastplate() {
  return (
    <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
      <path d="M-19 0 Q0 -10 19 0 L16 34 Q0 46 -16 34 Z" fill={IRON} />
      <path d="M0 -4 V38 M-13 16 Q0 24 13 16" fill="none" stroke={IRON_DARK} strokeWidth="3" />
      <path d="M-14 3 Q0 -4 14 3" fill="none" stroke={IRON_LIGHT} strokeWidth="2.5" />
      <path d="M-15 46 H15 L18 60 H-18 Z" fill={IRON_DARK} />
      <circle cy="53" r="5" fill={GOLD} strokeWidth="1.5" />
    </g>
  );
}

// A spiked shoulder plate, at the top of an upper arm.
export function Pauldron() {
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
      <path d="M-13 -6 Q0 -15 13 -6 L11 16 Q0 24 -11 16 Z" fill={IRON} />
      <path d="M-13 2 L-25 -4 L-12 -7 Z M13 2 L25 -4 L12 -7 Z" fill={IRON_LIGHT} />
      <path d="M-11 8 Q0 13 11 8" fill="none" stroke={GOLD} strokeWidth="2.5" />
    </g>
  );
}

// His cape, hung from the shoulders, in the chest's frame. It lifts as he moves.
export function Cloak({ time = 0, lift = 0 }) {
  const a = Math.sin(time * 5) * 4, b = Math.sin(time * 6.5 + 1) * 6;
  const out = 20 + lift * 34;
  return (
    <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
      <path d={`M-14 -2 C${-30 - out / 2} 30 ${-24 - out} ${60 + a} ${-30 - out} ${112 - lift * 26 + b} L${-18 - out * 0.7} ${102 - lift * 22} L${-14 - out * 0.5} ${116 - lift * 24 + a} L${-4 - out * 0.3} ${104 - lift * 14} L6 ${108 + b * 0.5} C4 70 8 30 12 -2 Z`} fill="#7d1a20" />
      <path d={`M-12 4 C${-22 - out / 2} 34 ${-16 - out} ${62 + a} ${-20 - out * 0.8} ${96 - lift * 22}`} fill="none" stroke="#4d0d12" strokeWidth="5" />
      <path d="M-15 -3 Q0 6 14 -3" fill="none" stroke={GOLD} strokeWidth="5" />
    </g>
  );
}

// drawn once, then stamped (see scene/paintTree)
Axe.still = Breastplate.still = Pauldron.still = true;
