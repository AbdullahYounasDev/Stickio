// The pieces a swordsman is drawn from: his head and his sword.
// Both are also drawn on their own when they are knocked from him.
export const INK = "#160c10";
export const SKIN = "#c2875c", SKIN_FAR = "#96644a";
export const CLOTH = "#6b2f63", CLOTH_DARK = "#471d42";
const HAIR = "#241612", BAND = "#d0932f", WRAP = "#d8c6a0";
export { WRAP };

// Centred on the middle of the head, face to the right.
export function Head({ dead, roar }) {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle r="21" fill={SKIN} stroke={INK} strokeWidth="2.5" />
      {/* hair, tied back */}
      <path d="M-21 2 C-26 -18 -8 -28 8 -23 C16 -20 20 -14 20 -9 C6 -14 -6 -12 -10 -4 C-12 4 -12 10 -16 13 Z" fill={HAIR} stroke={INK} strokeWidth="1.5" />
      <path d="M-19 -6 C-30 -6 -32 8 -38 12 C-30 14 -22 10 -17 4 Z" fill={HAIR} stroke={INK} strokeWidth="1.5" />
      <path d="M-20 -10 Q0 -17 21 -8" fill="none" stroke={BAND} strokeWidth="5" />
      <path d="M-19 -9 L-31 -3 M-19 -9 L-29 -15" stroke={BAND} strokeWidth="3" />
      {/* ear, nose, beard */}
      <path d="M-6 0 q-6 -2 -4 6 q2 5 6 2" fill="none" stroke={INK} strokeWidth="1.6" />
      <path d="M19 -3 L25 5 L19 7" fill={SKIN} stroke={INK} strokeWidth="1.8" />
      <path d="M-3 9 Q4 14 16 11 Q20 12 19 14 Q14 27 4 24 Q-4 20 -3 9 Z" fill={HAIR} stroke={INK} strokeWidth="1.5" />
      {dead ? (
        <path d="M7 -5 l7 7 M14 -5 l-7 7" stroke={INK} strokeWidth="2.2" />
      ) : (
        <g>
          <path d="M5 -7 L17 -4" stroke={INK} strokeWidth="2.6" />
          <ellipse cx="11" cy="-1" rx="3.6" ry="2.4" fill="#fff" />
          <circle cx="12.4" cy="-1" r="1.7" fill={INK} />
        </g>
      )}
      {(roar || dead) && <ellipse cx="13" cy="13" rx="4" ry={roar ? 4 : 2.4} fill="#3a1010" />}
    </g>
  );
}

// A curved blade pointing up from the grip at (0, 0).
export function Blade() {
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-4 -9 C-7 -34 -5 -52 6 -68 C11 -76 17 -80 22 -82 C19 -68 17 -48 11 -34 C8 -26 6 -18 5 -9 Z" fill="#dbe2ea" />
      <path d="M-4 -9 C-7 -34 -5 -52 6 -68 C11 -76 17 -80 22 -82 C10 -66 4 -48 2 -34 C1 -24 1 -16 1 -9 Z" fill="#9aa6b4" stroke="none" />
      <path d="M4 -14 C4 -32 7 -48 13 -62" fill="none" stroke="#fff" strokeWidth="1.4" />
      <path d="M-13 -7 Q0 -13 13 -7 L12 -4 Q0 -8 -12 -4 Z" fill="#c89a4a" />
      <rect x="-3.5" y="-5" width="7" height="19" rx="2.5" fill="#4a2e19" />
      <path d="M-3.5 0 H3.5 M-3.5 5 H3.5 M-3.5 10 H3.5" stroke={WRAP} strokeWidth="1.4" />
      <circle cy="17" r="4.5" fill="#c89a4a" />
    </g>
  );
}
