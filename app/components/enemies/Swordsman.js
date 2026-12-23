// The enemy swordsman: a plain stick man with working joints and a curved blade.
// Each limb is drawn as a dark outline and then filled, so it bends as one piece.
// An arm that has been cut off leaves only its stump.
import Javelin from "../spartan/equipment/Javelin";
import { swordsmanPose } from "./animation";
import { Blade, BLOOD, BODY, FAR, Head, INK, JOINT, WOUND } from "./Looks";

const SCALE = 0.75;
const EDGE = 2.5;
export const UPPER_ARM = 42, FOREARM = 42;

const Bone = ({ ink, color, length, width }) => <line y2={length} stroke={ink ? INK : color} strokeWidth={ink ? width + EDGE * 2 : width} />;
const Pivot = () => <circle r="3.4" fill={JOINT} />;

function Leg({ side, pose, color }) {
  const shape = (ink) => (
    <g transform={`rotate(${pose[`${side}Hip`]})`}>
      <Bone ink={ink} color={color} length={56} width={14} />
      <g transform={`translate(0 56) rotate(${pose[`${side}Knee`]})`}>
        <Bone ink={ink} color={color} length={54} width={12} />
        {!ink && <Pivot />}
        <g transform={`translate(0 54) rotate(${pose[`${side}Ankle`]})`}>
          <Bone ink={ink} color={color} length={17} width={10} />
          {!ink && <Pivot />}
        </g>
      </g>
    </g>
  );
  return <g>{shape(true)}{shape(false)}</g>;
}

const Stump = ({ at }) => (
  <g transform={`translate(0 ${at})`}>
    <circle r="7" fill={WOUND} stroke={INK} strokeWidth="1.5" />
    <path d="M-2 1 q-3 8 0 13 M3 2 q2 6 0 9" fill="none" stroke={BLOOD} strokeWidth="3" />
  </g>
);

// lost: undefined, "elbow" (the forearm is gone) or "shoulder" (the whole arm is gone).
function Arm({ side, pose, color, held, lost }) {
  if (lost === "shoulder") return <g transform={`rotate(${pose[`${side}Shoulder`]})`}><Stump at={6} /></g>;
  const upright = -(pose.spine + pose[`${side}Shoulder`] + pose[`${side}Elbow`]);
  const shape = (ink) => (
    <g transform={`rotate(${pose[`${side}Shoulder`]})`}>
      <Bone ink={ink} color={color} length={UPPER_ARM} width={12} />
      {!ink && <Pivot />}
      {lost ? (
        !ink && <Stump at={UPPER_ARM} />
      ) : (
        <g transform={`translate(0 ${UPPER_ARM}) rotate(${pose[`${side}Elbow`]})`}>
          <Bone ink={ink} color={color} length={FOREARM} width={10} />
          {!ink && <Pivot />}
          <g transform={`translate(0 ${FOREARM + 2})`}>
            {!ink && held && <g transform={`rotate(${upright})`}>{held}</g>}
            <circle r={ink ? 7 + EDGE : 7} fill={ink ? INK : color} />
          </g>
        </g>
      )}
    </g>
  );
  return <g>{shape(true)}{shape(false)}</g>;
}

// A javelin that went in from the front and stayed, with blood running from the wound.
export function Stuck({ tilt }) {
  return (
    <g>
      <g transform={`rotate(${180 + tilt}) scale(0.8) translate(-70 0)`}><Javelin /></g>
      <ellipse cx="6" rx="6" ry="7" fill={WOUND} />
      <path d="M6 4 q3 10 0 20 q-3 8 0 14" fill="none" stroke={BLOOD} strokeWidth="3.5" strokeLinecap="round" />
    </g>
  );
}

export default function Swordsman({ foe, time }) {
  const { pose, height, blade = 40 } = swordsmanPose(foe, time);
  const dead = foe.state === "dead";
  const armed = !dead && !foe.lost.right && <g transform={`rotate(${blade})`}><Blade /></g>;
  // the shoulders sit at the top of the back
  const shoulders = `rotate(${pose.spine}) translate(0 64)`;

  return (
    <g transform={`translate(0 ${-(height + 6) * SCALE}) scale(${SCALE * foe.dir} ${SCALE})`} opacity={dead ? Math.min(1, (5 - foe.t) * 1.5) : 1} strokeLinecap="round">
      <g transform={shoulders}>
        <Arm side="left" pose={pose} color={FAR} lost={foe.lost.left} />
      </g>
      <Leg side="left" pose={pose} color={FAR} />
      <Leg side="right" pose={pose} color={BODY} />
      <g transform={`rotate(${pose.spine})`}>
        <line y2="64" stroke={INK} strokeWidth="20" />
        <line y2="64" stroke={BODY} strokeWidth="15" />
        <circle r="3.4" fill={JOINT} />
        {foe.stuck.filter((s) => s.at === "body").map((s, n) => (
          <g key={n} transform={`translate(0 64) rotate(180) translate(0 ${64 - s.depth})`}><Stuck tilt={s.tilt} /></g>
        ))}
        <g transform={`translate(0 64) rotate(${pose.neck})`}>
          <line y2="16" stroke={INK} strokeWidth="16" />
          <line y2="16" stroke={BODY} strokeWidth="11" />
          {foe.beheaded ? (
            <Stump at={16} />
          ) : (
            <g transform={`translate(0 14) rotate(${pose.head}) translate(0 22) rotate(180)`}>
              <Head dead={dead} />
              {foe.stuck.filter((s) => s.at === "head").map((s, n) => <Stuck key={n} tilt={s.tilt} />)}
            </g>
          )}
        </g>
      </g>
      <g transform={shoulders}>
        <Arm side="right" pose={pose} color={BODY} held={armed} lost={foe.lost.right} />
      </g>
    </g>
  );
}
