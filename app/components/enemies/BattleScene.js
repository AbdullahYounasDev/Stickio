// Draws the battle: blood on the ground, enemies with their health bars and warnings,
// and the spears in flight.
import { Loose, Stains } from "./GoreScene";
import Swordsman from "./Swordsman";
import { land } from "../level";
import Trophy from "./Trophy";
import { Axe } from "./ChampionLooks";
import Spears from "./Spears";
import { ENEMIES } from "./types";
import { cueOf } from "./cues";
import { spearable } from "./warlord";
import Warning from "./Warning";
import Wave, { Crack } from "./Wave";

// Ground broken in by something very heavy: a hollow that follows the lie of the land, broken
// earth thrown up at its edges and cracks running down from it.
function Dent({ dent: { x, width: w }, camera, ground }) {
  const at = (u) => [x + u * w - camera, ground - land(x + u * w)];
  const steps = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1];
  const rim = steps.map((u) => at(u));
  // the floor of the hollow, a little ragged
  const floor = steps.map((u, i) => {
    const [px, py] = at(u);
    return [px, py + (1 - u * u) * w * 0.2 * (i % 2 ? 1 : 0.8)];
  });
  const line = (points) => points.map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`).join(" L");
  const clod = (u, size) => {
    const [px, py] = at(u);
    return `M${px - size} ${py + 1} L${px - size * 0.3} ${py - size * 0.9} L${px + size * 0.7} ${py - size * 0.4} L${px + size} ${py + 1} Z`;
  };
  return (
    <g strokeLinejoin="round" strokeLinecap="round" fill="none">
      <path d={`M${line(rim.map(([px, py]) => [px, py - 3]))} L${line([...floor].reverse())} Z`} fill="#3d2816" />
      <path d={`M${line(floor)}`} stroke="#c79a5e" strokeWidth="3" />
      <path d={`${clod(-1.12, 8)} ${clod(-0.94, 5)} ${clod(0.98, 7)} ${clod(1.17, 5)}`} fill="#a5763f" stroke="#3d2816" strokeWidth="1.5" />
      <path d={`M${line([floor[2], [floor[2][0] - 8, floor[2][1] + 14]])} M${line([floor[4], [floor[4][0] + 5, floor[4][1] + 17]])} M${line([floor[6], [floor[6][0] + 11, floor[6][1] + 12]])}`} stroke="#3d2816" strokeWidth="2.5" />
    </g>
  );
}

// A kneeling boss: his axe thrown into the earth beside him, and the time left to use it.
function Yield({ foe }) {
  const { yieldFor, size } = ENEMIES[foe.kind];
  const left = Math.max(0, 1 - foe.t / yieldFor);
  const u = Math.min(1, foe.t / 0.45); // it flies from his hands and bites into the earth
  return (
    <g>
      {!foe.picked && (
        <g transform={`translate(${foe.dir * (20 + 130 * u)} ${-140 * (1 - u) - Math.sin(Math.PI * u) * 60 - 88 * u}) rotate(${foe.dir * (196 * u + 720 * (1 - u))})`}>
          <Axe />
        </g>
      )}
      {!foe.doomed && !foe.skyward && (
        <g transform={`translate(0 ${-150 * size})`} fontFamily="Georgia, serif" fontWeight="bold" textAnchor="middle" paintOrder="stroke" stroke="#1c0704">
          <circle r="25" fill="#1c0b0a" stroke="none" opacity="0.85" />
          <circle r="25" fill="none" stroke="#ffd35a" strokeWidth="6" strokeDasharray={`${157 * left} 157`} transform="rotate(-90)" />
          <text y="10" fontSize="29" fill="#fff" strokeWidth="3">{Math.ceil(yieldFor * left)}</text>
          <text y="50" fontSize="19" fill="#ffd35a" strokeWidth="4">{foe.yieldBy === "javelin" ? "CLOSE IN + SWORD OR JAVELIN" : "CLOSE IN + SWORD"}</text>
        </g>
      )}
    </g>
  );
}

// Stars going round the head of one who is stunned.
function Dizzy({ y, size, time }) {
  return [0, 1, 2].map((n) => {
    const turn = time * 5 + (n * Math.PI * 2) / 3;
    const near = 1.15 + Math.sin(turn) * 0.3; // larger as it passes in front
    return <path key={n} transform={`translate(${Math.cos(turn) * 36 * size} ${y + Math.sin(turn) * 9}) scale(${near * size})`} d="M0 -10 L3 -3 L10 -3 L4.5 2 L6.5 9 L0 5 L-6.5 9 L-4.5 2 L-10 -3 L-3 -3 Z" fill="#ffd35a" stroke="#1c0704" strokeWidth="2" strokeLinejoin="round" />;
  });
}

const warningAt = ({ kind, state }) => -188 * ENEMIES[kind].size - (state === "leap" || ENEMIES[kind].size > 1 ? 34 : 4);

// What to do about the blows coming, by itself: painted again over the effects.
export function Warnings({ war, camera, ground, time }) {
  return (
    <g>
      {war.foes.filter((f) => f.state === "windup" || f.state === "leap").map((foe) => (
        <g key={foe.id} transform={`translate(${foe.x - camera} ${ground - foe.y})`}>
          <Warning cue={foe.state === "leap" ? "move" : cueOf(foe)} y={warningAt(foe)} time={time} />
        </g>
      ))}
    </g>
  );
}

// ground: screen height of world level 0.
// quiet: a finishing scene is playing, so no names or gauges, and it draws the blood itself.
export default function BattleScene({ war, camera, width, ground, time, quiet = false }) {
  const seen = (thing) => thing.x > camera - 220 && thing.x < camera + width + 220;
  // the fallen lie beneath those still on their feet
  const foes = war.foes.filter(seen).sort((a, b) => (b.state === "dead") - (a.state === "dead"));
  return (
    <g>
      <Stains stains={war.stains.filter(seen)} camera={camera} ground={ground} />
      {war.dents.filter(seen).map((d) => <Dent key={d.id} dent={d} camera={camera} ground={ground} />)}
      {/* the javelin planted with its trophy */}
      {war.trophy && (
        <g transform={`translate(${war.trophy.x - camera} ${ground - war.trophy.y - 45}) scale(0.82)`} opacity={Math.min(1, (25 - war.trophy.t) / 2)}>
          <Trophy />
        </g>
      )}
      {war.flung && (
        <g transform={`translate(${war.flung.x - camera} ${ground - war.flung.y}) scale(0.82)`}>
          <Trophy angle={war.flung.angle} />
        </g>
      )}
      {/* the hurled axe, standing where it struck */}
      {war.planted && (
        <g transform={`translate(${war.planted.x - camera} ${ground - war.planted.y - 88}) rotate(${war.planted.dir * 196})`} opacity={Math.min(1, (20 - war.planted.t) / 2)}>
          <Axe />
        </g>
      )}
      {war.foes.filter((f) => f.attack === "wave" && f.state === "windup").map((f) => <Crack key={f.id} foe={f} camera={camera} ground={ground} time={time} />)}
      {foes.map((foe) => {
        const left = Math.max(0, foe.health) / foe.full;
        const { size, name } = ENEMIES[foe.kind];
        const boss = size > 1;
        const wide = boss ? 104 : 52;
        return (
          <g key={foe.id} transform={`translate(${foe.x - camera} ${ground - foe.y})`}>
            <Swordsman foe={foe} time={time} />
            {foe.state !== "dead" && !quiet && (
              <g transform={`translate(0 ${-178 * size})`}>
                <rect x={-wide / 2 - 1} width={wide + 2} height={boss ? 11 : 7} rx="3" fill="#000" opacity="0.5" />
                <rect x={-wide / 2} y="1" width={wide * left} height={boss ? 9 : 5} rx="2" fill={boss ? "#e0342c" : left > 0.5 ? "#8fd35a" : left > 0.25 ? "#ffb84a" : "#ff5a4a"} />
                {boss && <text y="-7" textAnchor="middle" fontSize="17" fontWeight="bold" fontFamily="Georgia, serif" letterSpacing="3" fill="#ffd9a0" stroke="#1c0704" strokeWidth="4" paintOrder="stroke">{name.toUpperCase()}</text>}
              </g>
            )}
            {/* how much more his guard will take */}
            {boss && foe.state !== "dead" && !quiet && [0, 1, 2].map((n) => (
              <rect key={n} x={-18 + n * 13} y={-178 * size + 14} width="11" height="5" rx="2" fill={n < 3 - foe.guard && foe.state !== "stunned" ? "#cfd8e6" : "#3a3f4a"} />
            ))}
            {foe.state === "stunned" && <Dizzy y={boss ? -160 * size : -204} size={size} time={time} />}
            {foe.state === "yield" && <Yield foe={foe} />}
            {boss && !quiet && foe.state !== "yield" && foe.state !== "dead" && !foe.skyward && spearable(foe) && (
              <text y={-178 * size + 36} textAnchor="middle" fontSize="15" fontWeight="bold" fontFamily="Georgia, serif" letterSpacing="1" fill="#ffd35a" stroke="#1c0704" strokeWidth="4" paintOrder="stroke">WEAK: SPEAR HIM!</text>
            )}
            {/* what to do about the blow that is coming */}
            {foe.state === "windup" && <Warning cue={cueOf(foe)} y={warningAt(foe)} time={time} />}
            {foe.state === "leap" && <Warning cue="move" y={warningAt(foe)} time={time} />}
          </g>
        );
      })}
      {war.waves.map((w) => <Wave key={w.id} wave={w} camera={camera} ground={ground} time={time} />)}
      {/* thrown at you, and coming back */}
      {war.axe && (
        <g transform={`translate(${war.axe.x - camera} ${ground - war.axe.y}) rotate(${war.axe.turn}) translate(0 40)`}>
          <Axe />
        </g>
      )}
      {/* his own axe, whirling out through whoever is left */}
      {war.reaper && (
        <g transform={`translate(${war.reaper.x - camera} ${ground - war.reaper.y})`}>
          <ellipse rx="62" ry="62" fill="none" stroke="#ffd35a" strokeWidth="5" opacity="0.5" />
          <g transform={`rotate(${war.reaper.turn}) translate(0 40)`}><Axe /></g>
        </g>
      )}
      <Spears spears={war.spears.filter((s) => !s.in && seen(s))} camera={camera} ground={ground} />
      <Loose debris={war.debris.filter(seen)} blood={quiet ? [] : war.blood.filter(seen)} camera={camera} ground={ground} />
    </g>
  );
}
