// Draws the battle: enemies with their health bars and warnings, and the numbers that fly up.
import Swordsman from "./Swordsman";
import { ENEMIES } from "./types";

// ground: screen height of world level 0.
export default function BattleScene({ war, camera, ground, time }) {
  return (
    <g>
      {war.foes.map((foe) => {
        const full = ENEMIES[foe.kind].health;
        const left = Math.max(0, foe.health) / full;
        return (
          <g key={foe.id} transform={`translate(${foe.x - camera} ${ground - foe.y})`}>
            <Swordsman foe={foe} time={time} />
            {foe.state !== "dead" && (
              <g transform="translate(0 -168)">
                <rect x="-27" width="54" height="7" rx="3" fill="#000" opacity="0.5" />
                <rect x="-26" y="1" width={52 * left} height="5" rx="2" fill={left > 0.5 ? "#8fd35a" : left > 0.25 ? "#ffb84a" : "#ff5a4a"} />
              </g>
            )}
            {/* the warning that a blow is coming */}
            {foe.state === "windup" && (
              <text y="-178" textAnchor="middle" fontSize="28" fontWeight="bold" fontFamily="Georgia, serif" fill="#ff4a3a" stroke="#fff" strokeWidth="4" paintOrder="stroke">!</text>
            )}
          </g>
        );
      })}
      {war.marks.map((m) => (
        <text key={m.id} x={m.x - camera} y={ground - m.y - m.t * 46} opacity={Math.min(1, (0.9 - m.t) * 3)} textAnchor="middle" fontSize="20" fontWeight="bold" fontFamily="Georgia, serif" fill={m.color} stroke="#1c120c" strokeWidth="4" paintOrder="stroke">
          {m.text}
        </text>
      ))}
    </g>
  );
}
