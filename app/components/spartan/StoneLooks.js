// The things a foot catches on. All are low and about as wide as each other. (0, 0) is
// where they rest on the ground.
export const STONE_LOOKS = [
  // a rock, with a chip off it
  <g key="rock">
    <path d="M-13 1 L-10 -8 L-2 -13 L8 -9 L13 1 Z" fill="#8f877a" />
    <path d="M-10 -8 L-2 -13 L8 -9 L-1 -6 Z" fill="#b9b1a2" stroke="none" />
    <path d="M12 1 L15 -4 L20 -3 L22 1 Z" fill="#7a7266" />
  </g>,
  // the drum of a fallen column
  <g key="column">
    <path d="M-18 1 V-14 L8 -16 L17 -12 V1 Z" fill="#e6dcc6" />
    <ellipse cx="13" cy="-6" rx="6" ry="7.5" fill="#cbbd9f" />
    <path d="M-12 -14 V1 M-5 -14 V1 M2 -15 V1" fill="none" stroke="#a99b7e" strokeWidth="1.6" />
  </g>,
  // a broken pot
  <g key="pot">
    <path d="M-15 1 Q-20 -12 -8 -16 L-4 -9 L1 -15 L6 -7 Q10 -3 7 1 Z" fill="#c4633a" />
    <path d="M-15 -7 Q-6 -4 7 -5" fill="none" stroke="#3d1c10" strokeWidth="3" />
    <path d="M11 1 L14 -7 L22 -3 L18 1 Z" fill="#a84f2c" />
  </g>,
  // a skull and a bone
  <g key="skull">
    <path d="M-10 1 V-4 Q-17 -9 -11 -16 Q-2 -23 7 -16 Q12 -9 5 -4 V1 Z" fill="#ece3cc" />
    <circle cx="-6" cy="-10" r="3" fill="#2a2018" stroke="none" />
    <circle cx="3" cy="-10" r="3" fill="#2a2018" stroke="none" />
    <path d="M10 -1 L24 -5" fill="none" stroke="#14100c" strokeWidth="7" strokeLinecap="round" />
    <path d="M10 -1 L24 -5" fill="none" stroke="#ece3cc" strokeWidth="3.5" strokeLinecap="round" />
  </g>,
  // a wheel broken off a chariot
  <g key="wheel">
    <path d="M-20 1 A20 20 0 0 1 16 -12 L11 -8 A14 14 0 0 0 -13 1 Z" fill="#8a5a34" />
    <path d="M-2 1 L-13 -11 M-2 1 L0 -17 M-2 1 L12 -9" fill="none" stroke="#8a5a34" strokeWidth="3.5" />
    <circle cx="-2" cy="-1" r="4.5" fill="#5a3620" />
  </g>,
  // a sawn stump with its roots
  <g key="stump">
    <path d="M-15 1 Q-8 -2 -10 -14 H9 Q8 -2 17 1 Z" fill="#6e4526" />
    <ellipse cx="-0.5" cy="-14" rx="9.5" ry="4" fill="#d3a56b" />
    <ellipse cx="-0.5" cy="-14" rx="4" ry="1.6" fill="none" stroke="#8a5a34" strokeWidth="1.2" />
  </g>,
];
