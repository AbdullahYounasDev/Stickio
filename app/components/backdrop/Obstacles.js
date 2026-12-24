// The things on the road. They are redrawn only when a new one comes near; between times the
// whole group is slid along.
import { memo } from "react";
import { CLEARANCE, feature, land, SECTION } from "../level";
import { Barrier, Block } from "../Obstacles";
import { GROUND } from "./paint";

const Stretch = memo(function Stretch({ first, count }) {
  return Array.from({ length: count }, (_, n) => {
    const i = first + n;
    const f = feature(i);
    if (!f) return null;
    const base = GROUND - land(f.centre);
    return (
      <g key={i}>
        {f.blocks.map((b, k) => <Block key={k} look={b.look} x={f.centre + b.from} y={base + 2} width={b.to - b.from} height={b.height + 2} />)}
        {f.low && <Barrier x={f.centre + f.low.from} y={base - CLEARANCE} width={f.low.to - f.low.from} />}
      </g>
    );
  });
});

export default function RoadObstacles({ camera, width, lift }) {
  return (
    <g transform={`translate(${-camera} ${lift})`}>
      <Stretch first={Math.floor(camera / SECTION) - 1} count={Math.ceil(width / SECTION) + 2} />
    </g>
  );
}
