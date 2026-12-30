// A weapon out of his hand: spinning through the air, or lying where he fell.
import { AegisFace } from "./equipment/Aegis";
import Hammer from "./equipment/Hammer";

// glow: its light in flight. spin: degrees a second. lie: how high it rests.
const LOOKS = {
  hammer: { glow: "#ff8a2a", spin: 1500, lie: 14, turn: 90, art: <g transform="scale(0.75) translate(0 45)" strokeLinecap="round"><Hammer /></g> },
  aegis: { glow: "#ffe08a", spin: 1900, lie: 8, turn: 0, art: <g transform="scale(0.75)"><AegisFace /></g> },
};

// ground: screen height of world level 0.
export default function ThrownWeapon({ thrown, camera, ground, time }) {
  if (!thrown) return null;
  const look = LOOKS[thrown.kind];
  const lying = thrown.phase === "drop" && thrown.landed;
  const turn = lying ? look.turn : time * look.spin * thrown.dir;
  return (
    <g transform={`translate(${thrown.x - camera} ${ground - thrown.y - (lying ? look.lie : 0)})`}>
      {!lying && <circle r="34" fill="none" stroke={look.glow} strokeWidth="9" opacity="0.28" />}
      {/* a shield lying flat is seen edge on */}
      <g transform={`${lying && thrown.kind === "aegis" ? "scale(1 0.35) " : ""}rotate(${turn})`}>{look.art}</g>
    </g>
  );
}
