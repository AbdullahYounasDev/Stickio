// A weapon out of his hand: spinning through the air, or lying where he fell.
import Hammer from "./equipment/Hammer";

// ground: screen height of world level 0.
export default function ThrownWeapon({ thrown, camera, ground, time }) {
  if (!thrown) return null;
  const lying = thrown.phase === "drop" && thrown.landed;
  const turn = lying ? 90 : time * 1500 * thrown.dir;
  return (
    <g transform={`translate(${thrown.x - camera} ${ground - thrown.y - (lying ? 14 : 0)})`}>
      {!lying && <circle r="34" fill="none" stroke="#ff8a2a" strokeWidth="9" opacity="0.28" />}
      <g transform={`rotate(${turn}) scale(0.75) translate(0 45)`} strokeLinecap="round"><Hammer /></g>
    </g>
  );
}
