// The enemy swordsman: lean and unarmoured, in a tunic and wraps, with a curved blade.
// Each limb is drawn as a dark outline and then filled, so its joints bend as one piece.
import Javelin from "../spartan/equipment/Javelin";
import { swordsmanPose } from "./animation";
import { Blade, CLOTH, CLOTH_DARK, Head, INK, SKIN, SKIN_FAR, WRAP } from "./Looks";

const SCALE = 0.75;
const EDGE = 2.5;

const Bone = ({ ink, color, length, width }) => <line y2={length} stroke={ink ? INK : color} strokeWidth={ink ? width + EDGE * 2 : width} />;
const Wrap = ({ from, to, width }) => <path d={Array.from({ length: Math.ceil((to - from) / 6) }, (_, n) => `M${-width / 2} ${from + n * 6} L${width / 2} ${from + 3 + n * 6}`).join(" ")} stroke={WRAP} strokeWidth="3" />;

function Leg({ side, pose, color }) {
  const shape = (ink) => (
    <g transform={`rotate(${pose[`${side}Hip`]})`}>
      <Bone ink={ink} color={color} length={56} width={16} />
      <g transform={`translate(0 56) rotate(${pose[`${side}Knee`]})`}>
        <Bone ink={ink} color={color} length={54} width={12} />
        {!ink && <Wrap from={22} to={48} width={12} />}
        <g transform={`translate(0 54) rotate(${pose[`${side}Ankle`]})`}>
          <Bone ink={ink} color="#4a2e19" length={17} width={10} />
        </g>
      </g>
    </g>
  );
  return <g>{shape(true)}{shape(false)}</g>;
}

function Arm({ side, pose, color, held }) {
  const upright = -(pose.spine + pose[`${side}Shoulder`] + pose[`${side}Elbow`]);
  const shape = (ink) => (
    <g transform={`rotate(${pose[`${side}Shoulder`]})`}>
      <Bone ink={ink} color={color} length={42} width={13} />
      <g transform={`translate(0 42) rotate(${pose[`${side}Elbow`]})`}>
        <Bone ink={ink} color={color} length={42} width={10.5} />
        {!ink && <Wrap from={20} to={38} width={10.5} />}
        <g transform="translate(0 44)">
          {!ink && held && <g transform={`rotate(${upright})`}>{held}</g>}
          <circle r={ink ? 8 + EDGE : 8} fill={ink ? INK : color} />
        </g>
      </g>
    </g>
  );
  return <g>{shape(true)}{shape(false)}</g>;
}

// A javelin that went in from the front and stayed, with blood running from the wound.
function Stuck({ tilt }) {
  return (
    <g>
      <g transform={`rotate(${180 + tilt}) scale(0.8) translate(-70 0)`}><Javelin /></g>
      <ellipse cx="6" rx="6" ry="7" fill="#7a0d10" />
      <path d="M6 4 q3 10 0 20 q-3 8 0 14" fill="none" stroke="#a4161a" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  );
}

export default function Swordsman({ foe, time }) {
  const { pose, height, blade = 40 } = swordsmanPose(foe, time);
  const dead = foe.state === "dead";
  const hands = !dead && <g transform={`rotate(${blade})`}><Blade /></g>; // a beaten man lets go

  return (
    <g transform={`translate(0 ${-(height + 6) * SCALE}) scale(${SCALE * foe.dir} ${SCALE})`} opacity={dead ? Math.min(1, (5 - foe.t) * 1.5) : 1} strokeLinecap="round">
      <Leg side="left" pose={pose} color={SKIN_FAR} />
      <g transform={`rotate(${pose.spine})`}>
        <Arm side="left" pose={pose} color={SKIN_FAR} />
      </g>
      <Leg side="right" pose={pose} color={SKIN} />
      <g transform={`rotate(${pose.spine})`}>
        {/* chest, drawn from the shoulders down */}
        <g transform="translate(0 64) rotate(180)">
          <path d="M-13 0 Q0 -6 13 0 L11 34 L13 60 L-13 60 L-11 34 Z" fill={SKIN} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M-13 1 L-4 -3 L12 36 L13 60 L-13 60 L-11 34 Z" fill={CLOTH} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M-13 58 L13 58 L17 86 L8 78 L2 92 L-6 78 L-16 86 Z" fill={CLOTH_DARK} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M-13 56 Q0 61 13 56" fill="none" stroke="#d0932f" strokeWidth="7" />
          <path d="M6 60 l7 18 M3 61 l1 16" stroke="#d0932f" strokeWidth="3" />
          {foe.stuck.filter((s) => s.at === "body").map((s, n) => (
            <g key={n} transform={`translate(0 ${64 - s.depth})`}><Stuck tilt={s.tilt} /></g>
          ))}
        </g>
        <g transform={`translate(0 64) rotate(${pose.neck})`}>
          <line y2="16" stroke={INK} strokeWidth="17" />
          <line y2="16" stroke={SKIN} strokeWidth="12" />
          {foe.beheaded ? (
            <g>
              <ellipse cy="16" rx="8" ry="5" fill="#7a0d10" stroke={INK} strokeWidth="1.5" />
              <path d="M-4 17 q-3 -9 1 -15 M5 17 q2 -8 -1 -12" fill="none" stroke="#a4161a" strokeWidth="3" />
            </g>
          ) : (
            <g transform={`translate(0 14) rotate(${pose.head}) translate(0 22) rotate(180)`}>
              <Head dead={dead} roar={foe.state === "windup" || foe.state === "strike" || foe.state === "hurt"} />
              {foe.stuck.filter((s) => s.at === "head").map((s, n) => <Stuck key={n} tilt={s.tilt} />)}
            </g>
          )}
        </g>
        <Arm side="right" pose={pose} color={SKIN} held={hands} />
      </g>
    </g>
  );
}
