// The people of the story who do not fight: Myra, Father, and Myra in the cart.
import { INK, SKIN } from "../enemies/Looks";

const CAST = {
  myra: { size: 0.62, tunic: "#d9c7a0", sash: "#8d4a6a", hair: "#4a2414" },
  father: { size: 1.05, tunic: "#6e5a46", sash: "#8d1f22", hair: "#b9b4ac" },
};

// The little wooden shield, with the crooked sun she painted.
export const Toy = ({ turn = 0 }) => (
  <g transform={`rotate(${turn})`} strokeLinecap="round">
    <circle r="22" fill="#a9743f" stroke={INK} strokeWidth="3" />
    <circle cx="2" cy="-1" r="7" fill="#ffd35a" />
    <path d="M2 -12 v-5 M12 -7 l5 -4 M13 4 l6 2 M4 11 l1 6 M-7 7 l-6 4 M-9 -4 l-6 -3 M-5 -11 l-3 -5" stroke="#ffd35a" strokeWidth="2.5" />
  </g>
);

// The Sun Shield: gold, with a blazing sun.
const SunShield = () => (
  <g strokeLinecap="round">
    <circle r="36" fill="#e8b84a" stroke={INK} strokeWidth="3" />
    <circle r="28" fill="none" stroke="#8a6428" strokeWidth="3" />
    <circle r="11" fill="#fff0b0" />
    <path d="M0 -15 v-10 M0 15 v10 M-15 0 h-10 M15 0 h10 M-11 -11 l-7 -7 M11 11 l7 7 M11 -11 l7 -7 M-11 11 l-7 7" stroke="#fff0b0" strokeWidth="4" />
  </g>
);

export default function Actor({ a, time }) {
  const look = CAST[a.who];
  const swing = a.walking ? Math.sin(time * 11) * 14 : 0;
  const breath = Math.sin(time * 3) * 1.2;
  // carried over a raider's shoulder, she kicks
  const kick = a.carried ? Math.sin(time * 14) * 10 : 0;
  const hips = a.kneel ? -30 : -58;
  const limbs = (d, colour, width) => (
    <g fill="none">
      <path d={d} stroke={INK} strokeWidth={width + 4} />
      <path d={d} stroke={colour} strokeWidth={width} />
    </g>
  );
  const up = a.shield === "up";
  return (
    <g strokeLinecap="round" strokeLinejoin="round" transform={`${a.dead ? "translate(0 -14) rotate(-88)" : a.carried ? "translate(0 -128) rotate(62)" : ""} scale(${a.dir * look.size} ${look.size})`}>
      {limbs(a.kneel ? `M0 ${hips} L22 -26 L22 0 M0 ${hips} L-6 -2 L-32 -2` : `M0 ${hips} L${-7 - swing} -30 L${-9 - swing * 1.3} 0 M0 ${hips} L${7 + swing + kick} -30 L${9 + swing * 1.3 + kick} 0`, SKIN, 8)}
      <g transform={`translate(0 ${hips + 58 + breath})`}>
        <path d="M-13 -104 Q0 -110 13 -104 L17 -44 Q0 -38 -17 -44 Z" fill={look.tunic} stroke={INK} strokeWidth="2.5" />
        <path d="M-14 -66 Q0 -60 14 -66" fill="none" stroke={look.sash} strokeWidth="6" />
        <circle cy="-124" r="17" fill={SKIN} stroke={INK} strokeWidth="2.5" />
        {a.who === "myra" ? (
          <path d="M-18 -122 Q-16 -148 6 -143 Q18 -140 17 -130 Q2 -136 -6 -128 Q-10 -112 -20 -104 Q-22 -114 -18 -122 Z" fill={look.hair} stroke={INK} strokeWidth="2" />
        ) : (
          <path d="M-17 -124 Q-14 -147 8 -142 Q18 -138 17 -131 Q0 -136 -7 -124 Z M2 -116 Q10 -96 18 -112 Q14 -109 9 -112 Z" fill={look.hair} stroke={INK} strokeWidth="2" />
        )}
        {a.dead ? <path d="M6 -127 l8 6 m0 -6 l-8 6" stroke={INK} strokeWidth="2" /> : <circle cx="9" cy="-125" r="2" fill={INK} />}
        {limbs(up ? "M-2 -96 L12 -132 L22 -166" : a.carried ? "M-2 -96 L24 -84 L38 -100" : `M-2 -96 L${10 - swing} -74 L${24 - swing} -70`, SKIN, 7)}
        {a.shield === "sun" && <g transform="translate(24 -70)"><SunShield /></g>}
        {a.shield === true && <g transform={a.carried ? "translate(38 -100)" : "translate(26 -72)"}><Toy /></g>}
        {up && <g transform="translate(22 -176) scale(1.25)"><Toy /></g>}
      </g>
      {/* set down on the floor, not in her hands */}
      {a.shield === "down" && <g transform="translate(48 -20)"><Toy turn={24} /></g>}
    </g>
  );
}
