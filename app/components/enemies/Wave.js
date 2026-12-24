// The Warlord's ground wave: first a glowing crack shows where it will run, then a wall of
// broken rock and fire comes along it.
import { land } from "../level";
import Warning from "./Warning";
import { WAVE } from "./warlord";

export function Crack({ foe, camera, ground, time }) {
  const length = WAVE.speed * WAVE.lasts;
  const grown = Math.min(1, foe.t / 0.5);
  const points = Array.from({ length: 17 }, (_, n) => {
    const x = foe.x + foe.dir * (50 + (n / 16) * length * grown);
    return `${(x - camera).toFixed(1)} ${(ground - land(x) + (n % 2 ? 3 : 12)).toFixed(1)}`;
  }).join(" L");
  const pulse = 0.7 + 0.3 * Math.sin(time * 22);
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={pulse}>
      <path d={`M${points}`} stroke="#ff5a1f" strokeWidth="20" opacity="0.55" />
      <path d={`M${points}`} stroke="#1c0b06" strokeWidth="10" />
      <path d={`M${points}`} stroke="#ffd35a" strokeWidth="4.5" />
    </g>
  );
}

export default function Wave({ wave, camera, ground, time }) {
  const flick = Math.sin(time * 34 + wave.id) * 7;
  return (
    <g transform={`translate(${wave.x - camera} ${ground - wave.y})`} opacity={Math.min(1, (WAVE.lasts - wave.t) * 4)}>
      <g transform={`scale(${wave.dir * 1.12} 1.12)`} strokeLinejoin="round">
        {/* dust left behind */}
        {[0, 1, 2].map((n) => <circle key={n} cx={-78 - n * 30} cy={-10 - n * 3} r={20 - n * 4} fill="#d8b483" opacity={0.55 - n * 0.14} />)}
        {/* fire behind the rock */}
        <path d={`M-72 0 Q-62 ${-52 - flick} -44 -36 Q-36 ${-86 + flick} -12 -52 Q0 ${-112 - flick} 16 -62 Q34 ${-82 + flick} 34 -34 L52 0 Z`} fill="#ff5a1f" stroke="#ffd35a" strokeWidth="4" />
        <path d={`M-46 0 Q-34 ${-48 + flick} -18 -34 Q-4 ${-80 - flick} 12 -38 Q24 ${-50 + flick} 30 0 Z`} fill="#ffd35a" />
        {/* the broken earth itself, dark with a bright edge so it stands out from anything */}
        <path d="M-60 0 L-46 -26 L-34 -12 L-20 -52 L-4 -22 L16 -72 L30 -30 L40 -44 L58 0 Z" fill="#4a2a17" stroke="#fff3c4" strokeWidth="5" />
        <path d="M-60 0 L-46 -26 L-34 -12 L-20 -52 L-4 -22 L16 -72 L30 -30 L40 -44 L58 0 Z" fill="none" stroke="#1c0b06" strokeWidth="2" />
      </g>
      {!wave.spent && <Warning cue="jump" y={-128} time={time} word />}
    </g>
  );
}
