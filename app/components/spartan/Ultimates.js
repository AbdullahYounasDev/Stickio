// What the ultimate powers put in the world: the ghost phalanx, the sword from the sky and
// the fire of the comet charge. Their timing lives in combos.js, their harm in enemies/battle.js.
import { makePose } from "../pose";
import { WARRIOR } from "./controller";
import { spartanPose, STANCE } from "./moves";
import Spartan from "./Spartan";

import LongSpear from "./equipment/LongSpear";
const GOLD = "#ffd35a";

// Ghosts of the old Spartans charge out of him, both ways. One is drawn; the rest copy it.
export function Phalanx({ charge, camera, ground, time, scale, lite, suit }) {
  const man = { walk: 1, crouch: 0, air: 0, cycle: (time * 2.6) % 1, time, run: 1, spread: STANCE, warrior: { ...WARRIOR, run: 1, power: 1, suit } };
  const { pose: stance, height } = makePose(man);
  const { pose, gear } = spartanPose(stance, man);
  const fade = Math.min(1, (1 - charge.at) * 6);
  const ranks = Array.from({ length: lite ? 3 : 5 }, (_, n) => n);
  return (
    <g opacity={fade}>
      <defs>
        <g id="ghost"><Spartan pose={pose} gear={gear} time={time} wind={1} /></g>
      </defs>
      <g style={lite ? undefined : { filter: "sepia(1) saturate(7) brightness(1.45) drop-shadow(0 0 9px #ffc94a)" }}>
        {ranks.flatMap((n) =>
          [-1, 1].map((side) => {
            const out = charge.front - n * 105;
            if (out < 25) return null;
            return (
              <use key={`${n}${side}`} href="#ghost" opacity={0.78 - n * 0.11}
                transform={`translate(${charge.x + side * out - camera} ${ground - charge.y - (height + 6) * scale}) scale(${scale * side} ${scale})`} />
            );
          })
        )}
      </g>
    </g>
  );
}

// A sword as tall as a temple: it gathers in the sky over its mark, then falls on it.
export function SkySword({ sky, camera, ground }) {
  const { at, x, y } = sky;
  const shown = Math.min(1, Math.max(0, (at - 0.1) * 5), (0.95 - at) * 5);
  const fall = Math.min(1, Math.max(0, (at - 0.44) / 0.11)) ** 2;
  const tip = 230 - 260 * fall; // height of its point above the ground; it ends buried
  const grow = 0.55 + 0.3 * Math.min(1, Math.max(0, (at - 0.1) / 0.25));
  return (
    <g transform={`translate(${x - camera} ${ground - y - tip}) scale(${grow})`} opacity={Math.max(0, shown)} strokeLinejoin="round">
      <ellipse cy="-190" rx="110" ry="260" fill={GOLD} opacity="0.22" />
      <ellipse cy="-190" rx="55" ry="215" fill="#fff1bd" opacity="0.35" />
      <path d="M0 0 L-34 -72 L-27 -292 L27 -292 L34 -72 Z" fill="#fff1bd" stroke="#ff9a2a" strokeWidth="7" />
      <path d="M0 -14 L-8 -84 L-7 -286 L7 -286 L8 -84 Z" fill="#fff" />
      <path d="M-96 -292 Q-52 -318 -22 -300 L22 -300 Q52 -318 96 -292 Q48 -296 22 -282 L-22 -282 Q-48 -296 -96 -292 Z" fill={GOLD} stroke="#a8551a" strokeWidth="5" />
      <rect x="-11" y="-380" width="22" height="82" rx="5" fill="#a8551a" stroke={GOLD} strokeWidth="4" />
      <circle cy="-394" r="20" fill={GOLD} stroke="#a8551a" strokeWidth="5" />
      <circle cy="-300" r="9" fill="#ff3b2a" />
    </g>
  );
}

// The spear he has hurled: from the top of his leap down to the mark, and standing there.
export function ThrownSpear({ wrath: { x, y, at, from, dir }, camera, ground }) {
  if (at < 0.38 || at > 0.82) return null;
  const u = Math.min(1, (at - 0.38) / 0.12) ** 2;
  const px = from.x + (x - from.x) * u - camera, py = ground - (from.y + (y - from.y) * u);
  // the art points up from the grip: turned to point along its fall, then leaning where it stuck
  const turn = u < 1 ? (Math.atan2(x - from.x, y - from.y) * 180) / Math.PI : 180 - dir * 12;
  return (
    <g transform={`translate(${px} ${py}) rotate(${turn}) scale(1.5)`} opacity={Math.min(1, (0.82 - at) / 0.08)}>
      {/* stuck in the earth it is held further back, so that the point is under it */}
      <g transform={`translate(0 ${u < 1 ? 0 : 150})`}>
        <ellipse cy="-90" rx="13" ry="125" fill="#bfe3ff" opacity="0.55" />
        <LongSpear />
      </g>
    </g>
  );
}

// The fire that wraps him in the comet charge. Drawn at his chest, facing right.
export function CometFlame({ time }) {
  const a = Math.sin(time * 40) * 9, b = Math.sin(time * 31 + 2) * 12;
  return (
    <g strokeLinejoin="round">
      <path d={`M95 0 Q55 -92 -40 -78 L-210 ${-52 + a} L-95 -30 L-290 ${-4 + b} L-105 18 L-230 ${58 - a} L-45 74 Q55 90 95 0 Z`} fill="#ff5a1f" opacity="0.55" />
      <path d={`M82 0 Q50 -60 -30 -50 L-140 ${-28 - a} L-62 -10 L-190 ${8 + a} L-60 24 L-135 ${44 + b / 2} L-20 48 Q50 58 82 0 Z`} fill="#ffc94a" opacity="0.6" />
      <path d="M92 0 Q70 -70 12 -84 M92 0 Q70 70 12 84" fill="none" stroke="#fff1bd" strokeWidth="8" strokeLinecap="round" />
    </g>
  );
}
