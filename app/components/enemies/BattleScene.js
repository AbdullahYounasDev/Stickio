// Draws the battle: blood on the ground, enemies with their health bars and warnings,
// and the numbers that fly up.
import { Loose, Stains } from "./GoreScene";
import Swordsman from "./Swordsman";
import { Axe } from "./ChampionLooks";
import { ENEMIES } from "./types";

// A kneeling boss: his axe thrown into the earth beside him, and the time left to use it.
function Yield({ foe }) {
  const { yieldFor, size } = ENEMIES[foe.kind];
  const left = Math.max(0, 1 - foe.t / yieldFor);
  const u = Math.min(1, foe.t / 0.45); // it flies from his hands and bites into the earth
  return (
    <g>
      {!foe.picked && (
        <g transform={`translate(${foe.dir * (20 + 58 * u)} ${-140 * (1 - u) - Math.sin(Math.PI * u) * 60 - 88 * u}) rotate(${foe.dir * (196 * u + 720 * (1 - u))})`}>
          <Axe />
        </g>
      )}
      {!foe.doomed && (
        <g transform={`translate(0 ${-150 * size})`} fontFamily="Georgia, serif" fontWeight="bold" textAnchor="middle" paintOrder="stroke" stroke="#1c0704">
          <circle r="25" fill="#1c0b0a" stroke="none" opacity="0.85" />
          <circle r="25" fill="none" stroke="#ffd35a" strokeWidth="6" strokeDasharray={`${157 * left} 157`} transform="rotate(-90)" />
          <text y="10" fontSize="29" fill="#fff" strokeWidth="3">{Math.ceil(yieldFor * left)}</text>
          <text y="50" fontSize="19" fill="#ffd35a" strokeWidth="4">CLOSE IN + SWORD</text>
        </g>
      )}
    </g>
  );
}

// ground: screen height of world level 0.
export default function BattleScene({ war, camera, ground, time }) {
  // the fallen lie beneath those still on their feet
  const foes = [...war.foes].sort((a, b) => (b.state === "dead") - (a.state === "dead"));
  return (
    <g>
      <Stains stains={war.stains} camera={camera} ground={ground} />
      {/* the ground breaking as the Warlord's wave runs along it */}
      {war.waves.map((w) => (
        <g key={w.id} transform={`translate(${w.x - camera} ${ground - w.y}) scale(${w.dir} 1)`} opacity={Math.min(1, (1.5 - w.t) * 4)} strokeLinejoin="round">
          <path d="M-70 0 L-46 -18 L-36 -6 L-18 -40 L-6 -16 L12 -58 L22 -20 L40 0 Z" fill="#6b4226" stroke="#1c0b06" strokeWidth="3" />
          <path d="M-30 0 L-14 -22 L-4 -8 L12 -40 L20 -12 L28 0 Z" fill="#ff7a2a" />
        </g>
      ))}
      {foes.map((foe) => {
        const left = Math.max(0, foe.health) / foe.full;
        const { size, name } = ENEMIES[foe.kind];
        const boss = size > 1;
        const wide = boss ? 104 : 52;
        return (
          <g key={foe.id} transform={`translate(${foe.x - camera} ${ground - foe.y})`}>
            <Swordsman foe={foe} time={time} />
            {foe.state !== "dead" && (
              <g transform={`translate(0 ${-178 * size})`}>
                <rect x={-wide / 2 - 1} width={wide + 2} height={boss ? 11 : 7} rx="3" fill="#000" opacity="0.5" />
                <rect x={-wide / 2} y="1" width={wide * left} height={boss ? 9 : 5} rx="2" fill={boss ? "#e0342c" : left > 0.5 ? "#8fd35a" : left > 0.25 ? "#ffb84a" : "#ff5a4a"} />
                {boss && <text y="-7" textAnchor="middle" fontSize="17" fontWeight="bold" fontFamily="Georgia, serif" letterSpacing="3" fill="#ffd9a0" stroke="#1c0704" strokeWidth="4" paintOrder="stroke">{name.toUpperCase()}</text>}
              </g>
            )}
            {/* how much more his guard will take */}
            {boss && foe.state !== "dead" && [0, 1, 2].map((n) => (
              <rect key={n} x={-18 + n * 13} y={-178 * size + 14} width="11" height="5" rx="2" fill={n < 3 - foe.guard && foe.state !== "stunned" ? "#cfd8e6" : "#3a3f4a"} />
            ))}
            {foe.state === "yield" && <Yield foe={foe} />}
            {/* what a boss has to say */}
            {foe.say && (
              <g transform={`translate(0 ${-188 * size - 56})`} opacity={Math.min(1, foe.say.t * 8, (2.4 - foe.say.t) * 3)}>
                <rect x={-foe.say.text.length * 4.9 - 14} y="-21" width={foe.say.text.length * 9.8 + 28} height="32" rx="12" fill="#1c0b0a" opacity="0.85" stroke="#d9a441" strokeWidth="1.5" />
                <path d="M-7 10 L0 22 L7 10 Z" fill="#1c0b0a" opacity="0.85" />
                <text textAnchor="middle" y="1" fontSize="18" fontStyle="italic" fontFamily="Georgia, serif" fill="#ffe7bf">{foe.say.text}</text>
              </g>
            )}
            {/* the warning that a blow is coming; two marks for a crushing one */}
            {foe.state === "windup" && (
              <text y={-188 * size - (boss ? 22 : 0)} textAnchor="middle" fontSize={foe.crush || foe.attack === "leap" ? 40 : 28} fontWeight="bold" fontFamily="Georgia, serif" fill="#ff4a3a" stroke="#fff" strokeWidth="4" paintOrder="stroke">{foe.attack === "wave" ? "JUMP!" : foe.crush || foe.attack === "leap" ? "!!" : "!"}</text>
            )}
          </g>
        );
      })}
      {/* his own axe, whirling out through whoever is left */}
      {war.reaper && (
        <g transform={`translate(${war.reaper.x - camera} ${ground - war.reaper.y})`}>
          <ellipse rx="62" ry="62" fill="none" stroke="#ffd35a" strokeWidth="5" opacity="0.5" />
          <g transform={`rotate(${war.reaper.turn}) translate(0 40)`}><Axe /></g>
        </g>
      )}
      <Loose debris={war.debris} blood={war.blood} camera={camera} ground={ground} />
      {war.marks.map((m) => (
        <text key={m.id} x={m.x - camera} y={ground - m.y - m.t * 46} opacity={Math.min(1, (0.9 - m.t) * 3)} textAnchor="middle" fontSize="20" fontWeight="bold" fontFamily="Georgia, serif" fill={m.color} stroke="#1c120c" strokeWidth="4" paintOrder="stroke">
          {m.text}
        </text>
      ))}
    </g>
  );
}
