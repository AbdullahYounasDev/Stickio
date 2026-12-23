// The enemy swordsman: the same stick man, dressed in iron and purple, with a curved blade.
import { makePose } from "../pose";
import StickMan from "../StickMan";
import { ENEMIES } from "./types";

const INK = "#140c14", IRON = "#5d6470", PURPLE = "#5a2f6e";
const LOOK = { body: "#8d7596", far: "#5f4d69", bulk: 1.05 };

const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => Math.min(1, Math.max(0, t)) ** 2 * (3 - 2 * Math.min(1, Math.max(0, t)));

// [shoulder, elbow, sword angle] in the world, as for the Spartan.
function swordArm(foe) {
  const kind = ENEMIES[foe.kind];
  const ready = [-30 + 14 * Math.cos(foe.cycle * Math.PI * 2) * foe.walk, -60, 46];
  const high = [-186, -52, -54];
  const down = [-44, -10, 134];
  const blend = (a, b, t) => a.map((v, n) => mix(v, b[n], ease(t)));
  if (foe.state === "windup") return blend(ready, high, foe.t / (kind.windup * 0.55));
  if (foe.state === "strike") return blend(high, down, foe.t / 0.12);
  if (foe.state === "recover") return blend(down, ready, (foe.t - 0.3) / 0.5);
  return ready;
}

export default function Swordsman({ foe, time }) {
  const { pose, height } = makePose({ walk: foe.walk, crouch: 0, air: 0, cycle: foe.cycle, time: time + foe.id, spread: 10 });
  const [shoulder, elbow, angle] = swordArm(foe);
  const hurt = foe.state === "hurt" ? Math.sin((Math.PI * foe.t) / 0.35) : 0;
  const spine = pose.spine - 24 * hurt + (foe.state === "windup" ? -6 : foe.state === "strike" ? 14 : 0);
  const posed = { ...pose, spine, rightShoulder: shoulder - spine, rightElbow: elbow };

  const torso = "translate(0 64) rotate(180)";
  const worn = {
    head: (
      <g transform="translate(0 22) rotate(180)" stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <path d="M-27 -6 Q-28 -40 0 -44 Q28 -40 27 -8 L-27 -6 Z" fill={IRON} />
        <path d="M0 -44 L-3 -62 L6 -44 Z" fill={PURPLE} />
        <path d="M-28 -8 H28" stroke={PURPLE} strokeWidth="7" />
        <path d="M-24 -4 Q-30 16 -20 24 L-6 10 Z" fill={PURPLE} />
        <path d="M2 4 Q14 12 26 2 L22 18 Q8 24 2 4 Z" fill={PURPLE} />
      </g>
    ),
    torso: (
      <g transform={torso} stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <path d="M-13 1 H14 L18 66 Q0 74 -16 66 Z" fill={PURPLE} />
        <path d="M-12 14 H13 M-12 26 H13" fill="none" stroke={IRON} strokeWidth="5" />
        <path d="M-14 42 H15" stroke="#c89a4a" strokeWidth="6" />
      </g>
    ),
    hand: (
      <g transform={`translate(0 6) rotate(${-(spine + posed.rightShoulder + elbow)})`}>
        <g transform={`rotate(${angle})`} stroke={INK} strokeWidth="2" strokeLinejoin="round">
          <path d="M-4 -6 C-8 -34 -2 -58 18 -74 C12 -52 10 -30 5 -6 Z" fill="#cfd6de" />
          <path d="M-11 -5 H12" stroke="#c89a4a" strokeWidth="6" strokeLinecap="round" />
          <path d="M0 -3 V14" stroke="#4a2e19" strokeWidth="7" strokeLinecap="round" />
        </g>
      </g>
    ),
  };

  // Beaten, he topples backwards and fades.
  const fallen = foe.state === "dead" ? ease(foe.t / 0.45) : 0;
  const scale = 0.75;
  return (
    <g transform={`translate(0 ${-(height + 6) * scale * (1 - fallen * 0.9)}) scale(${scale * foe.dir} ${scale}) rotate(${-86 * fallen})`} opacity={foe.state === "dead" ? Math.min(1, (1.3 - foe.t) * 2.5) : 1}>
      <StickMan pose={posed} worn={worn} look={LOOK} id={`foe-${foe.id}`} />
    </g>
  );
}
