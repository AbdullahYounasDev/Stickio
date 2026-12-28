// Weapons lying on the road: standing in the ground, glowing, with the name above.
import { INK } from "./palette";
import LongSpear from "./equipment/LongSpear";
import Sword from "./equipment/Sword";
import TwinBlade from "./equipment/TwinBlade";
import { TAKING } from "./finds";
import { WEAPONS } from "./weapons";

const PLANTED = {
  twins: <><g transform="translate(-16 -58) rotate(158)"><TwinBlade /></g><g transform="translate(16 -58) rotate(202) scale(-1 1)"><TwinBlade /></g></>,
  spear: <g transform="translate(0 -56) rotate(7)"><LongSpear /></g>,
  sword: <g transform="translate(0 -62) rotate(186)"><Sword /></g>,
};

const seen = (gear, camera, width) => gear.filter((g) => g.x > camera - 120 && g.x < camera + width + 120);

// The weapon and its glow, behind the fighters. ground: screen height of world level 0.
export default function FoundScene({ gear, camera, width, ground, time }) {
  return seen(gear, camera, width).map((g) => {
    const pulse = 1 + Math.sin(time * 4 + g.id) * 0.1;
    return (
      <g key={g.id} transform={`translate(${g.x - camera} ${ground - g.y})`}>
        <ellipse cy="-2" rx={44 * pulse} ry={11 * pulse} fill="#ffd978" opacity="0.35" />
        <ellipse cy="-80" rx={30 * pulse} ry={100 * pulse} fill="#ffe9b0" opacity="0.14" />
        <g transform="scale(0.75)" strokeLinecap="round">{PLANTED[g.weapon]}</g>
      </g>
    );
  });
}

// Its name, and how far he is to taking it: in front of everyone, and higher than his head.
export function FoundNames({ gear, taking, camera, width, ground }) {
  return seen(gear, camera, width).map((g) => {
    const held = taking?.id === g.id ? Math.min(1, taking.t / TAKING) : 0;
    return (
      <g key={g.id} transform={`translate(${g.x - camera} ${ground - g.y - 232})`} fontFamily="Georgia, serif" fontWeight="bold" textAnchor="middle" paintOrder="stroke" stroke={INK} strokeWidth="5">
        <text fontSize="23" fill="#ffe9b0" letterSpacing="1">{WEAPONS[g.weapon].name.toUpperCase()}</text>
        <text y="20" fontSize="15" fill="#fff" strokeWidth="4">HOLD SIT TO TAKE</text>
        {held > 0 && <circle cy="-40" r="16" fill="none" stroke="#ffd35a" strokeWidth="6" strokeDasharray={`${101 * held} 101`} transform="rotate(-90 0 -40)" />}
      </g>
    );
  });
}
