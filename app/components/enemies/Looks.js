// The pieces a swordsman is drawn from: a plain stick man's head, and his sword.
// Both are also drawn on their own when they are knocked from him.
export const INK = "#0e0912";
export const BODY = "#3b2a47", FAR = "#5d4a6b", JOINT = "#8f76a3";
export const BLOOD = "#a4161a", WOUND = "#7a0d10";

// Centred on the middle of the head, face to the right. Only an eye, to show which way he looks.
export function Head({ dead }) {
  return (
    <g strokeLinecap="round">
      <circle r="22" fill={BODY} stroke={INK} strokeWidth="2.5" />
      {dead ? <path d="M7 -7 l8 8 M15 -7 l-8 8" stroke="#fff" strokeWidth="2.6" /> : <circle cx="11" cy="-3" r="3.4" fill="#fff" />}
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
      <circle cy="17" r="4.5" fill="#c89a4a" />
    </g>
  );
}
