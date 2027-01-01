// The whole warrior, put together from his parts. Drawn around the pelvis at (0, 0), facing right.
// The game mirrors him to face left; then the shield arm is the near one, as it would be.
import Cape from "./armour/Cape";
import Cuirass, { Pteruges } from "./armour/Cuirass";
import Helmet, { BareHead } from "./equipment/Helmet";
import JavelinCase from "./equipment/JavelinCase";
import { Scabbard } from "./equipment/Sword";
import { Leg, ShieldArm, SwordArm } from "./Limbs";
import { Breath, Eyes, Shine, Sparks } from "./armour/Extras";
import { ShieldFront } from "./equipment/Shield";
import { kit } from "./suits";
import SwordTrail from "./SwordTrail";

// gear: what is in the sword hand, where it points, javelins left, the path of a
// strike and how far the shield is raised.
export default function Spartan({ pose, gear, time = 0, wind = 0, facingLeft = false }) {
  const { weapon = "sword", angle = 55, javelins = 3, trail = null, block = 0, glow = 0, ready = false, wear = 0, front = false, arm = "sword", short = 1, off = null, heat = 0, aegis = false, suit, lite = false, calm = false } = gear ?? {};
  const { ink: INK, near: NEAR, far: FAR, eyes, breath, spark, shine } = kit(suit);
  const worn = gear?.worn ?? { sword: true, shield: true, helmet: true, case: true };
  const skin = (near) => (near ? NEAR : FAR);
  // A raised shield comes right round in front of him, face to the enemy.
  const guarding = block > 0.5 || front;
  const sword = <SwordArm suit={suit} arm={arm} pose={pose} color={skin(!facingLeft)} weapon={weapon} angle={angle} ready={ready} time={time} heat={heat} short={short} />;
  const shield = <ShieldArm suit={suit} pose={pose} color={skin(facingLeft || guarding)} outside={facingLeft || guarding} raised={block} armed={worn.shield} wear={wear} off={off} heat={heat} time={time} aegis={aegis} ready={ready} />;
  const leg = (side, near) => <Leg suit={suit} side={side} pose={pose} color={skin(near)} />;
  const torso = "translate(0 64) rotate(180)"; // neck at (0, 0), y towards the hips
  const arms = (part) => <g transform={`rotate(${pose.spine})`}><g transform="translate(0 64)">{part}</g></g>;
  const swing = Math.sin((pose.rightHip * Math.PI) / 180);

  return (
    <g strokeLinecap="round">
      {leg(facingLeft ? "right" : "left", false)}
      <g transform={`rotate(${pose.spine})`}>
        <g transform={torso}>
          <Cape suit={suit} time={time} wind={wind} />
          {worn.case && <JavelinCase count={javelins} />}
          {worn.slung && <g transform="translate(-24 24) rotate(-10) scale(0.9)"><ShieldFront suit={suit} turn={14} /></g>}
        </g>
        {!guarding && <g transform="translate(0 64)">{facingLeft ? sword : shield}</g>}
        {guarding && facingLeft && <g transform="translate(0 64)">{sword}</g>}
        <line y2="64" stroke={INK} strokeWidth="30" />
        <line y2="64" stroke={NEAR} strokeWidth="25" />
        <g transform={torso}>
          <Cuirass suit={suit} />
          {spark && <Sparks color={spark} time={time} lite={lite} calm={calm} />}
          {shine && !lite && <Shine color={shine} time={time} x={-4} y={12} />}
          <Scabbard full={worn.sword && weapon !== "sword" && arm === "sword"} />
        </g>
        <g id="neck" color={NEAR} transform={`translate(0 64) rotate(${pose.neck})`}>
          <line y2="14" stroke="currentColor" strokeWidth="14" />
          <g id="head" transform={`translate(0 14) rotate(${pose.head})`}>
            <circle cy="22" r="22" fill="currentColor" stroke={INK} strokeWidth="2.5" />
            <g transform="translate(0 22) rotate(180)">{worn.helmet ? <Helmet suit={suit} time={time} wind={wind} /> : <BareHead suit={suit} />}</g>
            {(eyes || breath || (shine && !lite)) && (
              <g transform="translate(0 22) rotate(180)">
                {eyes && <Eyes color={eyes} lite={lite} />}
                {breath && <Breath color={breath} time={time} lite={lite} />}
                {shine && !lite && worn.helmet && <Shine color={shine} time={time} x={-8} y={-24} />}
              </g>
            )}
          </g>
        </g>
      </g>
      {leg(facingLeft ? "left" : "right", true)}
      <g transform={`rotate(${pose.spine})`}>
        <g transform={torso}><Pteruges suit={suit} swing={swing} /></g>
      </g>
      {trail && <SwordTrail {...trail} />}
      {trail?.second && <SwordTrail {...trail.second} strength={trail.strength} />}
      {(!facingLeft || !guarding) && arms(facingLeft ? shield : sword)}
      {guarding && arms(shield)}
      {/* a golden ring as something lost returns to him */}
      {glow > 0 && <circle cy="-20" r={50 + (0.6 - glow) * 170} fill="none" stroke="#ffd978" strokeWidth="5" opacity={glow} />}
    </g>
  );
}
