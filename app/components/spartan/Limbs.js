// The Spartan's arms and legs: the stick man's bones, with armour and equipment on them.
import { Bracer, Greave, Pauldron, Sandal } from "./armour/Guards";
import Javelin from "./equipment/Javelin";
import { ArmStrap, ShieldFace, ShieldInside } from "./equipment/Shield";
import Sword from "./equipment/Sword";
import { INK } from "./palette";

const Bone = ({ length, width }) => <line y2={length} stroke="currentColor" strokeWidth={width} />;

// A closed hand: what it holds is drawn first, so the fingers wrap over the grip.
const Fist = () => (
  <g>
    <circle r="8.5" fill="currentColor" />
    <path d="M-6 -3 H6 M-7 1.5 H7 M-5 6 H5" stroke={INK} strokeWidth="1.2" opacity="0.55" />
  </g>
);

// The angle that turns an arm's frame back upright, so equipment can be aimed in the world.
const uprightAt = (pose, side) => -(pose.spine + pose[`${side}Shoulder`] + pose[`${side}Elbow`]);

export function Leg({ side, pose, color }) {
  return (
    <g id={`${side}Hip`} color={color} transform={`rotate(${pose[`${side}Hip`]})`}>
      <Bone length={56} width={18} />
      <g transform={`translate(0 56) rotate(${pose[`${side}Knee`]})`}>
        <Bone length={54} width={14} />
        <Greave />
        <g transform={`translate(0 54) rotate(${pose[`${side}Ankle`]})`}>
          <Bone length={16} width={12} />
          <g transform="rotate(90)"><Sandal /></g>
        </g>
      </g>
    </g>
  );
}

function Arm({ side, pose, color, behindForearm, onForearm, held, overHand }) {
  return (
    <g id={`${side}Shoulder`} color={color} transform={`rotate(${pose[`${side}Shoulder`]})`}>
      <Bone length={42} width={15} />
      <Pauldron />
      <g transform={`translate(0 42) rotate(${pose[`${side}Elbow`]})`}>
        {behindForearm}
        <Bone length={40} width={12.5} />
        <Bracer />
        {onForearm}
        <g transform="translate(0 44)">
          {held && <g transform={`rotate(${uprightAt(pose, side)})`}>{held}</g>}
          <Fist />
        </g>
        {overHand}
      </g>
    </g>
  );
}

// angle: where the weapon points in the world, in degrees from straight up, towards the front.
export function SwordArm({ pose, color, weapon, angle }) {
  const held =
    weapon === "sword" ? <g transform={`rotate(${angle})`}><Sword /></g>
    : weapon === "javelin" ? <g transform={`rotate(${angle - 90})`}><Javelin /></g>
    : null;
  return <Arm side="right" pose={pose} color={color} held={held} />;
}

// outside: the shield arm is nearest to us, so we see the painted face.
export function ShieldArm({ pose, color, outside }) {
  const upright = uprightAt(pose, "left");
  const place = (part) => <g transform={`translate(0 26) rotate(${upright})`}><g transform="translate(6 0)">{part}</g></g>;
  return (
    <Arm
      side="left" pose={pose} color={color}
      behindForearm={!outside && place(<ShieldInside />)}
      onForearm={!outside && <g transform="translate(0 20)"><ArmStrap /></g>}
      overHand={outside && place(<ShieldFace />)}
    />
  );
}
