// The whole warrior, put together from his parts. Drawn around the pelvis at (0, 0), facing right.
// The game mirrors him to face left; then the shield arm is the near one, as it would be.
import Cape from "./armour/Cape";
import Cuirass, { Pteruges } from "./armour/Cuirass";
import Helmet from "./armour/Helmet";
import JavelinCase from "./equipment/JavelinCase";
import { Scabbard } from "./equipment/Sword";
import { Leg, ShieldArm, SwordArm } from "./Limbs";

const NEAR = "#f2bd85", FAR = "#a9774f";

// gear: what is in the sword hand, where it points, javelins left, and the slash of a strike.
export default function Spartan({ pose, gear, time = 0, wind = 0, facingLeft = false }) {
  const { weapon = "sword", angle = 55, javelins = 3, slash = 0 } = gear ?? {};
  const skin = (near) => (near ? NEAR : FAR);
  const sword = <SwordArm pose={pose} color={skin(!facingLeft)} weapon={weapon} angle={angle} />;
  const shield = <ShieldArm pose={pose} color={skin(facingLeft)} outside={facingLeft} />;
  const leg = (side, near) => <Leg side={side} pose={pose} color={skin(near)} />;
  const torso = "translate(0 64) rotate(180)"; // neck at (0, 0), y towards the hips
  const swing = Math.sin((pose.rightHip * Math.PI) / 180);

  return (
    <g strokeLinecap="round">
      {leg(facingLeft ? "right" : "left", false)}
      <g transform={`rotate(${pose.spine})`}>
        <g transform={torso}>
          <Cape time={time} wind={wind} />
          <JavelinCase count={javelins} />
        </g>
        {facingLeft ? sword : shield}
        <line y2="64" stroke={NEAR} strokeWidth="25" />
        <g transform={torso}>
          <Cuirass />
          <Scabbard full={weapon !== "sword"} />
        </g>
        <g id="neck" color={NEAR} transform={`translate(0 64) rotate(${pose.neck})`}>
          <line y2="14" stroke="currentColor" strokeWidth="14" />
          <g id="head" transform={`translate(0 14) rotate(${pose.head})`}>
            <circle cy="22" r="22" fill="currentColor" />
            <g transform="translate(0 22) rotate(180)"><Helmet time={time} wind={wind} /></g>
          </g>
        </g>
      </g>
      {leg(facingLeft ? "left" : "right", true)}
      <g transform={`rotate(${pose.spine})`}>
        <g transform={torso}><Pteruges swing={swing} /></g>
        <g transform="translate(0 64)">{facingLeft ? shield : sword}</g>
      </g>
      {/* the shine that follows the blade through a strike */}
      {slash > 0 && (
        <g fill="none" stroke="#fff" opacity={slash}>
          <path d="M30 -150 Q128 -120 104 -26" strokeWidth="9" opacity="0.5" />
          <path d="M44 -146 Q120 -114 104 -44" strokeWidth="3" />
        </g>
      )}
    </g>
  );
}
