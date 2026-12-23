// How the loose things look lying about, and the stones that knocked them off.
import { CaseBody } from "./equipment/JavelinCase";
import Helmet from "./equipment/Helmet";
import { RETURN_AFTER } from "./equipment";
import { BrokenShield, ShieldFront } from "./equipment/Shield";
import Sword from "./equipment/Sword";
import { INK } from "./palette";
import { stonesBetween } from "./stones";

const LOOK = {
  shield: () => <ShieldFront turn={13} />,
  sword: () => <g transform="translate(0 36)"><Sword /></g>,
  helmet: () => <Helmet />,
  case: ({ javelins }) => <CaseBody count={javelins} />,
};

// ground: screen height of world level 0. A ring round each thing drains until it returns.
export function DroppedItems({ dropped, javelins, camera, ground, time }) {
  return dropped.map((item) => {
    const Look = item.broken ? BrokenShield : LOOK[item.kind];
    const x = item.x - camera;
    const y = ground - item.y;
    const left = 1 - item.age / RETURN_AFTER;
    const bob = Math.sin(time * 6) * 3;
    return (
      <g key={item.id}>
        <g transform={`translate(${x} ${y}) scale(0.75) rotate(${item.angle})`} strokeLinecap="round">
          <Look javelins={javelins} />
        </g>
        {item.age > 0.8 && !item.broken && (
          <g transform={`translate(${x} ${y - 66 + bob})`} fill="none" strokeLinecap="round">
            <circle r="11" stroke="#000" strokeOpacity="0.35" strokeWidth="5" />
            <circle r="11" stroke="#ffd978" strokeWidth="3" pathLength="1" strokeDasharray={`${left} 1`} transform="rotate(-90)" />
            <path d="M-4 -2 L0 3 L4 -2" stroke="#fff" strokeWidth="2.5" />
          </g>
        )}
      </g>
    );
  });
}

export function Stones({ camera, width, ground }) {
  return stonesBetween(camera - 40, camera + width + 40).map((s) => (
    <g key={s.id} transform={`translate(${s.x - camera} ${ground - s.y})`} stroke={INK} strokeWidth="2" strokeLinejoin="round">
      <path d="M-13 1 L-10 -8 L-2 -13 L8 -9 L13 1 Z" fill="#8f877a" />
      <path d="M-10 -8 L-2 -13 L8 -9 L-1 -6 Z" fill="#b9b1a2" stroke="none" />
      <path d="M12 1 L15 -4 L20 -3 L22 1 Z" fill="#7a7266" />
    </g>
  ));
}
