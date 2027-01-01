// A weapon out of his hand: spinning through the air, or lying where he fell.
import { AegisFace } from "./equipment/Aegis";
import Hammer from "./equipment/Hammer";
import { homing } from "./catch";

// glow: its light in flight. spin: degrees a second. lie: how high it rests.
const LOOKS = {
  hammer: { glow: "#ff8a2a", spin: 1500, lie: 14, turn: 90, art: <g transform="scale(0.75) translate(0 45)" strokeLinecap="round"><Hammer /></g> },
  aegis: { glow: "#ffe08a", spin: 1900, lie: 8, turn: 0, art: <g transform="scale(0.75)"><AegisFace /></g> },
};

// How near his hand a hammer coming home is: 0 still far off, 1 as good as in it.
export function nearHand(thrown, hand) {
  if (!hand || !homing(thrown)) return 0;
  return Math.max(0, Math.min(1, (260 - Math.hypot(thrown.x - hand.x, thrown.y - hand.y)) / 150));
}

// Coming home: it spins faster the faster it comes, its path bends into his hand, and the
// haft turns so that the grip arrives there, lying as he will hold it. hand: { x, y, angle, dir }.
function Homing({ thrown, camera, ground, hand }) {
  const near = nearHand(thrown, hand);
  const x = thrown.x + (hand.x - thrown.x) * near, y = thrown.y + (hand.y - thrown.y) * near;
  const far = Math.hypot(x - hand.x, y - hand.y);
  return (
    <g transform={`translate(${x - camera} ${ground - y})`}>
      <circle r="34" fill="none" stroke={LOOKS.hammer.glow} strokeWidth="9" opacity={0.28 * (1 - near)} />
      <g transform={`scale(${hand.dir} 1) rotate(${hand.angle - far * 3.2}) scale(0.75) translate(0 ${45 * (1 - near)})`} strokeLinecap="round"><Hammer /></g>
    </g>
  );
}

// ground: screen height of world level 0.
export default function ThrownWeapon({ thrown, camera, ground, time, hand }) {
  if (!thrown) return null;
  if (hand && homing(thrown) && thrown.phase !== "drop") return <Homing thrown={thrown} camera={camera} ground={ground} hand={hand} />;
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
