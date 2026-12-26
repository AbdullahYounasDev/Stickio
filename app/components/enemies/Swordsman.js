// The enemy swordsman: a stick man dressed for war in a headscarf and veil, tunic, sash,
// loose trousers, boots and bracers, with a curved sabre.
// Each limb is drawn as a dark outline and then filled, so it bends as one piece.
// An arm that has been cut off leaves only its stump.
import Javelin from "../spartan/equipment/Javelin";
import { swordsmanPose } from "./animation";
import { Axe, Breastplate, CHAMPION_OUTFIT, ChampionHead, Cloak, Pauldron } from "./ChampionLooks";
import { Blade, BLOOD, GOLD, Head, INK, LEATHER, outfitOf, SKIN, SKIN_FAR, WOUND } from "./Looks";
import { Coat, Spear, SPEAR_OUTFIT, SpearmanHead, WickerShield } from "./SpearmanLooks";
import { ENEMIES } from "./types";

const SCALE = 0.75;
const EDGE = 2.5;
export const UPPER_ARM = 42, FOREARM = 42;

// A bone, or the cloth on it, as a rounded stroke; `ink` draws the outline underneath.
const Limb = ({ ink, color, from = 0, to, width }) => <line y1={from} y2={to} stroke={ink ? INK : color} strokeWidth={ink ? width + EDGE * 2 : width} />;

function Leg({ side, pose, outfit, far }) {
  const cloth = far ? outfit.far : outfit.tunic;
  const shape = (ink) => (
    <g transform={`rotate(${pose[`${side}Hip`]})`}>
      {/* loose trousers, gathered into the boot */}
      <Limb ink={ink} color={cloth} to={56} width={19} />
      <g transform={`translate(0 56) rotate(${pose[`${side}Knee`]})`}>
        <Limb ink={ink} color={cloth} to={30} width={16} />
        <Limb ink={ink} color={LEATHER} from={28} to={54} width={14} />
        {!ink && <path d="M-8 28 H8" stroke={GOLD} strokeWidth="4" />}
        <g transform={`translate(0 54) rotate(${pose[`${side}Ankle`]})`}>
          <Limb ink={ink} color={LEATHER} to={18} width={11} />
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
function Arm({ side, pose, outfit, far, held, lost, armour }) {
  const skin = far ? SKIN_FAR : SKIN;
  const cloth = far ? outfit.far : outfit.tunic;
  if (lost === "shoulder") return <g transform={`rotate(${pose[`${side}Shoulder`]})`}><Stump at={6} /></g>;
  const upright = -(pose.spine + pose[`${side}Shoulder`] + pose[`${side}Elbow`]);
  const shape = (ink) => (
    <g transform={`rotate(${pose[`${side}Shoulder`]})`}>
      <Limb ink={ink} color={skin} to={UPPER_ARM} width={11} />
      <Limb ink={ink} color={cloth} to={22} width={15} />
      {!ink && <path d="M-7.5 22 H7.5" stroke={GOLD} strokeWidth="3.5" />}
      {!ink && armour && <Pauldron />}
      {lost ? (
        !ink && <Stump at={UPPER_ARM} />
      ) : (
        <g transform={`translate(0 ${UPPER_ARM}) rotate(${pose[`${side}Elbow`]})`}>
          <Limb ink={ink} color={skin} to={FOREARM} width={10} />
          <Limb ink={ink} color={LEATHER} from={15} to={36} width={12} />
          {!ink && <path d="M-6 19 H6 M-6 31 H6" stroke={GOLD} strokeWidth="2.5" />}
          <g transform={`translate(0 ${FOREARM + 2})`}>
            {!ink && held && <g transform={`rotate(${upright})`}>{held}</g>}
            <circle r={ink ? 7 + EDGE : 7} fill={ink ? INK : skin} />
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
  const boss = foe.kind === "champion";
  const spearman = foe.kind === "spearman";
  const outfit = boss ? CHAMPION_OUTFIT : spearman ? SPEAR_OUTFIT : outfitOf(foe.seed);
  const size = SCALE * (ENEMIES[foe.kind]?.size ?? 1);
  // whirling: his shoulders come round, narrowing as he passes side on
  const turn = foe.state === "whirl" ? Math.cos((foe.t / 0.55) * Math.PI * 2) : 1;
  const facing = foe.dir * (turn < 0 ? -1 : 1) * Math.max(0.3, Math.abs(turn));
  const dead = foe.state === "dead";
  const armed = !dead && !foe.unarmed && foe.state !== "yield" && !foe.lost.right && !(spearman && foe.bare) && <g transform={`rotate(${blade})`}>{boss ? <Axe /> : spearman ? <Spear /> : <Blade />}</g>;
  // the spearman's shield arm is drawn over the body, so that the shield is plainly before them
  const shield = spearman && !dead && !foe.lost.left && !foe.unarmed;
  // the shoulders sit at the top of the back
  const shoulders = `rotate(${pose.spine}) translate(0 64)`;

  // drawing back to throw, the spear passes behind the head
  const behind = spearman && foe.attack === "throw" && (foe.state === "windup" || (foe.state === "hurl" && foe.t < 0.05));
  const weaponArm = (
    <g transform={shoulders}>
      <Arm side="right" pose={pose} outfit={outfit} held={armed} lost={foe.lost.right} armour={boss} />
    </g>
  );

  return (
    <g transform={`translate(0 ${-(height + 6) * size}) scale(${size * facing} ${size})`} opacity={dead ? Math.min(1, (5 - foe.t) * 1.5) : 1} strokeLinecap="round">
      {boss && (
        <g transform={`rotate(${pose.spine})`}>
          <g transform="translate(0 64) rotate(180)"><Cloak time={time} lift={dead ? 0 : Math.max(foe.walk, foe.state === "taunt" ? 0.8 : 0)} /></g>
        </g>
      )}
      {behind && weaponArm}
      {!shield && (
        <g transform={shoulders}>
          <Arm side="left" pose={pose} outfit={outfit} far lost={foe.lost.left} armour={boss} />
        </g>
      )}
      <Leg side="left" pose={pose} outfit={outfit} far />
      <Leg side="right" pose={pose} outfit={outfit} />
      <g transform={`rotate(${pose.spine})`}>
        {/* tunic, drawn from the shoulders down to its hem */}
        <g transform="translate(0 64) rotate(180)" strokeLinejoin="round" stroke={INK}>
          {spearman ? <Coat /> : (
            <g>
              <path d="M-15 -1 Q0 -8 15 -1 L12 36 L14 60 L-14 60 L-12 36 Z" fill={outfit.tunic} strokeWidth="2.5" />
              <path d="M-5 -4 L8 30 L12 -3" fill={SKIN} strokeWidth="1.8" />
              <path d="M-6 -4 L11 40 M14 -1 L6 24" fill="none" stroke={GOLD} strokeWidth="2.5" />
              <path d="M-14 6 L13 46" fill="none" stroke={LEATHER} strokeWidth="6" />
              <circle cx="1" cy="28" r="4" fill={GOLD} strokeWidth="1.5" />
              {/* skirts of the tunic */}
              <path d="M-14 58 L14 58 L20 92 L9 86 L2 96 L-4 86 L-19 92 Z" fill={outfit.tunic} strokeWidth="2.2" />
              <path d="M-18 88 L-9 83 M19 88 L10 83" fill="none" stroke={GOLD} strokeWidth="2.5" />
              {/* sash and its hanging end */}
              <path d="M-14 50 Q0 55 14 50 L14 62 Q0 68 -14 62 Z" fill={outfit.sash} strokeWidth="2" />
              <path d="M-10 62 L-17 86 L-9 89 L-4 66 Z" fill={outfit.sash} strokeWidth="1.8" />
              {boss && <Breastplate />}
            </g>
          )}
          {foe.stuck.filter((s) => s.at === "body").map((s, n) => (
            <g key={n} transform={`translate(0 ${64 - s.depth})`}><Stuck tilt={s.tilt} /></g>
          ))}
        </g>
        <g transform={`translate(0 64) rotate(${pose.neck})`}>
          <line y2="16" stroke={INK} strokeWidth="15" />
          <line y2="16" stroke={SKIN} strokeWidth="10" />
          {foe.beheaded ? (
            <Stump at={16} />
          ) : (
            <g transform={`translate(0 14) rotate(${pose.head}) translate(0 22) rotate(180)`}>
              {boss ? <ChampionHead dead={dead} time={time} /> : spearman ? <SpearmanHead dead={dead} time={time} bare={foe.bareheaded} /> : <Head dead={dead} seed={foe.seed} time={time} bare={foe.bareheaded} />}
              {foe.stuck.filter((s) => s.at === "head").map((s, n) => <Stuck key={n} tilt={s.tilt} />)}
            </g>
          )}
        </g>
      </g>
      {shield && (
        <g transform={shoulders}>
          <Arm side="left" pose={pose} outfit={outfit} far held={<WickerShield />} />
        </g>
      )}
      {!behind && weaponArm}
    </g>
  );
}
