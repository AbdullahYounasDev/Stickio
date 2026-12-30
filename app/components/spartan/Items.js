// How the loose things look lying about, and the stones that knocked them off.
import { CaseBody } from "./equipment/JavelinCase";
import Hammer from "./equipment/Hammer";
import Helmet from "./equipment/Helmet";
import LongSpear from "./equipment/LongSpear";
import { RETURN_AFTER } from "./equipment";
import { BrokenShield, ShieldFront } from "./equipment/Shield";
import Sword from "./equipment/Sword";
import TwinBlade from "./equipment/TwinBlade";
import ZeusAxe from "./equipment/ZeusAxe";
import { INK } from "./palette";
import { STONE_LOOKS } from "./StoneLooks";
import { stonesBetween } from "./stones";

const LOOK = {
  shield: ({ suit }) => <ShieldFront suit={suit} turn={13} />,
  sword: ({ weapon }) => (weapon === "zeus" ? <g transform="translate(0 36)"><ZeusAxe /></g>
    : weapon === "hammer" ? <g transform="translate(0 34)"><Hammer /></g>
    : weapon === "spear" ? <g transform="translate(0 46)"><LongSpear /></g>
    : weapon === "twins" ? <g transform="translate(0 28)"><g transform="rotate(-34)"><TwinBlade /></g><g transform="rotate(34) scale(-1 1)"><TwinBlade /></g></g>
    : <g transform="translate(0 36)"><Sword /></g>),
  helmet: ({ suit }) => <Helmet suit={suit} />,
  case: ({ javelins }) => <CaseBody count={javelins} />,
};

// ground: screen height of world level 0. A ring round each thing drains until it returns.
export function DroppedItems({ dropped, javelins, camera, ground, time, suit }) {
  return dropped.map((item) => {
    const Look = item.broken ? BrokenShield : LOOK[item.kind];
    const x = item.x - camera;
    const y = ground - item.y;
    const left = 1 - item.age / RETURN_AFTER;
    const bob = Math.sin(time * 6) * 3;
    return (
      <g key={item.id}>
        <g transform={`translate(${x} ${y}) scale(0.75) rotate(${item.angle})`} strokeLinecap="round">
          <Look javelins={javelins} weapon={item.weapon} suit={suit} />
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

export function Stones({ camera, width, ground, broken }) {
  return stonesBetween(camera - 40, camera + width + 40).filter((s) => !broken.some((b) => b.id === s.id)).map((s) => (
    <g key={s.id} transform={`translate(${s.x - camera} ${ground - s.y})`} stroke={INK} strokeWidth="2" strokeLinejoin="round">
      {STONE_LOOKS[(((s.id * 7) % STONE_LOOKS.length) + STONE_LOOKS.length) % STONE_LOOKS.length]}
    </g>
  ));
}
