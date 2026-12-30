// Weapons lying on the road: standing in the ground, glowing, with the name above.
import { INK } from "./palette";
import { AegisFace } from "./equipment/Aegis";
import Hammer from "./equipment/Hammer";
import LongSpear from "./equipment/LongSpear";
import Sword from "./equipment/Sword";
import TwinBlade from "./equipment/TwinBlade";
import ZeusAxe from "./equipment/ZeusAxe";
import { TAKING } from "./finds";
import { WEAPONS } from "./weapons";

const PLANTED = {
  twins: <><g transform="translate(-16 -58) rotate(158)"><TwinBlade /></g><g transform="translate(16 -58) rotate(202) scale(-1 1)"><TwinBlade /></g></>,
  aegis: <g transform="translate(0 -44)"><AegisFace /></g>,
  zeus: <g transform="translate(0 -78) rotate(172)"><ZeusAxe /></g>,
  hammer: <g transform="translate(0 -74) rotate(176)"><Hammer /></g>,
  spear: <g transform="translate(0 -56) rotate(7)"><LongSpear /></g>,
  sword: <g transform="translate(0 -62) rotate(186)"><Sword /></g>,
};

const APART = 320; // the longest name is about this wide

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

// The first time: how to take it, with the key or the thumb wheel that does it.
function Lesson({ buttons, time }) {
  const beat = 1 + Math.sin(time * 7) * 0.06;
  const push = Math.min(1, Math.max(0, Math.sin(time * 4) * 1.6 + 0.6)); // the thumb pulling the wheel down
  return (
    <g transform={`translate(0 20) scale(${beat})`} fontSize="22" letterSpacing="1" fill="#fff">
      <text x="-26" y="8" textAnchor="end">HOLD</text>
      <text x="26" y="8" textAnchor="start">TO TAKE</text>
      {buttons ? (
        <g stroke="none">
          <circle r="19" fill="#160d05" opacity="0.7" />
          <circle r="19" fill="none" stroke="#ffd35a" strokeWidth="3" />
          <circle cy={9 * push} r="9" fill="#ffd35a" />
          <path d={`M-3.5 ${9 * push - 1} L0 ${9 * push + 3} L3.5 ${9 * push - 1}`} fill="none" stroke="#160d05" strokeWidth="2.5" />
        </g>
      ) : (
        <g stroke="none">
          <path d="M-17 -11 Q-17 -17 -11 -17 H11 Q17 -17 17 -11 V11 Q17 17 11 17 H-11 Q-17 17 -17 11 Z" fill="#ffd35a" />
          <path d="M0 -9 V8 M-7 2 L0 9 L7 2" fill="none" stroke="#160d05" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
}

// Its name, and how far he is to taking it: in front of everyone, and higher than his head.
// lesson: he has never taken one, so show him how ({ buttons }: he plays with the ones on the screen).
export function FoundNames({ gear, taking, camera, width, ground, lesson, time, at }) {
  // two lying close together would write over each other: of those, only the nearer is named
  const named = [];
  for (const g of seen(gear, camera, width).sort((a, b) => Math.abs(a.x - at) - Math.abs(b.x - at))) {
    if (!named.some((o) => Math.abs(o.x - g.x) < APART)) named.push(g);
  }
  return named.map((g) => {
    const held = taking?.id === g.id ? Math.min(1, taking.t / TAKING) : 0;
    return (
      <g key={g.id} transform={`translate(${g.x - camera} ${ground - g.y - 232})`} fontFamily="Georgia, serif" fontWeight="bold" textAnchor="middle" paintOrder="stroke" stroke={INK} strokeWidth="5">
        <text fontSize="23" fill="#ffe9b0" letterSpacing="1">{WEAPONS[g.weapon].name.toUpperCase()}</text>
        {lesson ? <g transform="translate(0 6)"><Lesson {...lesson} time={time} /></g> : <text y="20" fontSize="15" fill="#fff" strokeWidth="4">HOLD SIT TO TAKE</text>}
        {held > 0 && <circle cy="-40" r="16" fill="none" stroke="#ffd35a" strokeWidth="6" strokeDasharray={`${101 * held} 101`} transform="rotate(-90 0 -40)" />}
      </g>
    );
  });
}
