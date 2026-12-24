// Spears in the air, standing in the ground or in wood, and stuck in the man or his shield.
import { Spear } from "./SpearmanLooks";

const SIZE = 0.75;

export default function Spears({ spears, camera, ground }) {
  return spears.map((s) => {
    const lodged = s.in || s.stuck;
    const fade = lodged ? Math.min(1, ((s.in ? 3.5 : 8) - s.t) * 1.5) : 1;
    return (
      <g key={s.id} opacity={fade}>
        {/* broken earth where it went into the ground */}
        {s.stuck && <path d={`M${s.x - camera - 12} ${ground - s.y} l6 -5 5 3 6 -6 7 8 Z`} fill="#a5763f" stroke="#3d2816" strokeWidth="1.5" />}
        <g transform={`translate(${s.x - camera} ${ground - s.y}) rotate(${s.angle ?? 90}) scale(${SIZE}) translate(0 ${lodged ? 106 : 160})`}>
          <Spear buried={Boolean(lodged)} />
        </g>
      </g>
    );
  });
}
