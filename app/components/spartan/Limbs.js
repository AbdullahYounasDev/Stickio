// The Spartan's arms and legs: the stick man's bones, with armour and equipment on them.
// Each limb is drawn twice: first as a dark outline, then filled, so that the near and
// far limbs stay clearly apart.
import { Axe } from "../enemies/ChampionLooks";
import Trophy from "../enemies/Trophy";
import { Bracer, Greave, Pauldron, Sandal } from "./armour/Guards";
import Javelin from "./equipment/Javelin";
import { AegisArm } from "./equipment/Aegis";
import Hammer from "./equipment/Hammer";
import LongSpear from "./equipment/LongSpear";
import { ArmStrap, Cracks, ShieldFront, ShieldInside } from "./equipment/Shield";
import Sword from "./equipment/Sword";
import TwinBlade from "./equipment/TwinBlade";
import ZeusAxe from "./equipment/ZeusAxe";
import { kit } from "./suits";

const EDGE = 2.5;

const Bone = ({ ink, length, width, from = 0, suit }) => <line y1={from} y2={length} stroke={ink ? kit(suit).ink : "currentColor"} strokeWidth={ink ? width + EDGE * 2 : width} />;

// A closed hand: what it holds is drawn first, so the fingers wrap over the grip.
const Fist = ({ ink, suit }) =>
  ink ? (
    <circle r={9 + EDGE} fill={kit(suit).ink} />
  ) : (
    <g>
      <circle r="9" fill="currentColor" />
      <path d="M-6 -3 H6 M-7 1.5 H7 M-5 6 H5" stroke={kit(suit).ink} strokeWidth="1.2" opacity="0.55" />
    </g>
  );

// The angle that turns an arm's frame back upright, so equipment can be aimed in the world.
const uprightAt = (pose, side) => -(pose.spine + pose[`${side}Shoulder`] + pose[`${side}Elbow`]);

function LegShape({ side, pose, ink, suit }) {
  return (
    <g transform={`rotate(${pose[`${side}Hip`]})`}>
      <Bone suit={suit} ink={ink} length={56} width={18} />
      <g transform={`translate(0 56) rotate(${pose[`${side}Knee`]})`}>
        <Bone suit={suit} ink={ink} length={54} width={14} />
        {!ink && <Greave suit={suit} />}
        <g transform={`translate(0 54) rotate(${pose[`${side}Ankle`]})`}>
          <Bone suit={suit} ink={ink} length={17} width={12} />
          {!ink && <g transform="rotate(90)"><Sandal suit={suit} /></g>}
        </g>
      </g>
    </g>
  );
}

export function Leg({ side, pose, color, suit }) {
  return (
    <g id={`${side}Hip`} color={color}>
      <LegShape suit={suit} side={side} pose={pose} ink />
      <LegShape suit={suit} side={side} pose={pose} />
    </g>
  );
}

function ArmShape({ side, pose, ink, behindForearm, onForearm, held, overHand, suit }) {
  return (
    <g transform={`rotate(${pose[`${side}Shoulder`]})`}>
      <Bone suit={suit} ink={ink} length={42} width={15} />
      {!ink && <Pauldron suit={suit} />}
      <g transform={`translate(0 42) rotate(${pose[`${side}Elbow`]})`}>
        {!ink && behindForearm}
        {/* redraw the outline where the shield has covered it */}
        {!ink && behindForearm && <Bone suit={suit} ink from={10} length={42} width={12.5} />}
        <Bone suit={suit} ink={ink} length={42} width={12.5} />
        {!ink && <Bracer suit={suit} />}
        {!ink && onForearm}
        <g transform="translate(0 44)">
          {!ink && held && <g transform={`rotate(${uprightAt(pose, side)})`}>{held}</g>}
          <Fist suit={suit} ink={ink} />
        </g>
        {!ink && overHand}
      </g>
    </g>
  );
}

function Arm({ color, ...props }) {
  return (
    <g id={`${props.side}Shoulder`} color={color}>
      <ArmShape {...props} ink />
      <ArmShape {...props} />
    </g>
  );
}

// Blade Storm: each step of it burns brighter, from pale to orange to white hot.
const HEATS = ["#fff3c4", "#ffdf8a", "#ffb04a", "#ff7a2a", "#ff5a1f"];

function Hot({ heat, time }) {
  const flicker = 1 + Math.sin(time * 26) * 0.08;
  const wide = (9 + heat * 3) * flicker;
  return (
    <g>
      <TwinBlade />
      {heat > 0 && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M0 -14 Q-4 -40 6 -60 L20 -80" stroke={HEATS[heat - 1]} strokeWidth={wide} opacity={0.24 + heat * 0.06} />
          <path d="M0 -16 Q-4 -40 7 -60 L20 -78" stroke={heat > 4 ? "#ffffff" : HEATS[heat - 1]} strokeWidth={3 + heat * 0.9} opacity={0.4 + heat * 0.11} />
        </g>
      )}
    </g>
  );
}

// angle: where the weapon points in the world, in degrees from straight up, towards the front.
// weapon "sword": whatever he fights with is in his hand; arm says which that is.
export function SwordArm({ pose, color, weapon, angle, ready, time = 0, arm, heat = 0, short = 1, suit }) {
  const held =
    weapon === "sword" && arm === "aegis" ? null // (it is on his other arm)
    : weapon === "sword" ? (
      // (short: less of it is seen, as it sweeps round towards us)
      <g transform={`rotate(${angle}) scale(1 ${short})`}>
        {/* the blade burns gold when Spartan Fury is ready */}
        {ready && arm === "spear" && <ellipse cy="-178" rx={13 + Math.sin(time * 12) * 3} ry="34" fill="#ffd35a" opacity="0.6" />}
        {ready && arm === "twins" && <ellipse cx="6" cy="-50" rx={15 + Math.sin(time * 12) * 3} ry="42" fill="#ffd35a" opacity="0.6" />}
        {ready && arm === "sword" && <path d="M-6 -14 C-6 -30 -14 -46 -11 -64 Q-8 -78 0 -93 Q8 -78 11 -64 C14 -46 6 -30 6 -14 Z" fill="#ffd35a" stroke="#ffd35a" strokeWidth={15 + Math.sin(time * 12) * 5} opacity="0.75" strokeLinejoin="round" />}
        {ready && arm === "hammer" && <circle cy="-74" r={30 + Math.sin(time * 12) * 4} fill="#ffb03a" opacity="0.6" />}
        {ready && arm === "zeus" && <circle cy="-78" r={38 + Math.sin(time * 12) * 4} fill="#7fd4ff" opacity="0.55" />}
        {arm === "zeus" ? <ZeusAxe /> : arm === "hammer" ? <Hammer /> : arm === "spear" ? <LongSpear /> : arm === "twins" ? <Hot heat={heat} time={time} /> : <Sword />}
      </g>
    )
    : weapon === "trophy" ? <Trophy angle={angle} />
    : weapon === "axe" ? <g transform={`rotate(${angle}) scale(1.15)`}><Axe /></g>
    : weapon === "javelin" ? <g transform={`rotate(${angle - 90})`}><Javelin /></g>
    : null;
  return <Arm suit={suit} side="right" pose={pose} color={color} held={held} />;
}

// outside: the shield is on the near side of his arm. raised: 0..1 as it comes up to block.
export function ShieldArm({ pose, color, outside, raised = 0, armed = true, wear = 0, off = null, heat = 0, time = 0, aegis = false, ready = false, suit }) {
  // no shield: the hand is empty, or holds the second blade
  if (!armed) return <Arm suit={suit} side="left" pose={pose} color={color} held={off !== null && <g transform={`rotate(${off})`}><Hot heat={heat} time={time} /></g>} />;
  const upright = uprightAt(pose, "left");
  // The Aegis shows its face whichever arm of his is the nearer to us.
  if (aegis) {
    const at = 26 + raised * 12;
    return (
      <Arm
        suit={suit} side="left" pose={pose} color={color}
        overHand={
          <g transform={`translate(0 ${at}) rotate(${upright})`}>
            <g transform={`translate(6 0) rotate(${-6 * (1 - raised)}) scale(${1 + raised * 0.12})`}>
              {/* it burns gold when Spartan Fury is ready */}
              {ready && <ellipse cx="3" rx={32 + Math.sin(time * 12) * 3} ry="52" fill="#ffd35a" opacity="0.55" />}
              <AegisArm />
            </g>
          </g>
        }
      />
    );
  }
  // along: how far down the forearm the middle of the shield sits.
  const place = (part, along) => (
    <g transform={`translate(0 ${along}) rotate(${upright})`}>
      <g transform={`translate(6 0) rotate(${-6 * (1 - raised)}) scale(${1 + raised * 0.18})`}>{part}</g>
    </g>
  );
  return (
    <Arm
      suit={suit} side="left" pose={pose} color={color}
      behindForearm={!outside && place(<g><ShieldInside suit={suit} /><Cracks suit={suit} wear={wear} /></g>, 26)}
      onForearm={!outside && <g transform="translate(0 20)"><ArmStrap suit={suit} /></g>}
      // Held to the enemy it covers his hand. Turned a little more towards us when only carried.
      overHand={outside && place(<g><ShieldFront suit={suit} turn={15 - 5 * raised} /><Cracks suit={suit} wear={wear} /></g>, 26 + raised * 12)}
    />
  );
}
