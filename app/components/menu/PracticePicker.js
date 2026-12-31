// Choose whom to practise against. That one comes alone, and neither of you can fall.
import Swordsman from "../enemies/Swordsman";
import { ENEMIES } from "../enemies/types";
import { LAND } from "../sparta";
import { WEAPONS } from "../spartan/weapons";
import ZeusAxe from "../spartan/equipment/ZeusAxe";
import { axeUnlocked } from "../coins/purse";
import { useState } from "react";

// Each stands ready, framed so that nothing of them is cut off.
const CHOICES = [
  { kind: "swordsman", name: "Swordsman", tip: "Block, then cut", frame: "-95 -222 210 238", pose: { state: "stand", t: 1 } },
  { kind: "spearman", name: "Spearman", tip: "Shield, spear and charge", frame: "-112 -240 250 256", pose: { state: "stand", t: 1 } },
  { kind: "champion", name: "Warlord", tip: "Charge, grab and slam", frame: "-130 -325 300 342", pose: { state: "stand", t: 1 } },
];

const figure = (kind, pose) => ({
  id: 1, kind, x: 0, y: 0, dir: 1, health: 1, full: 1, push: 0, walk: 0, cycle: 0, swings: 0, stuck: [], lost: {}, headHits: 0, snap: 0, seed: 1, attack: "cleave", guard: 0, lasts: 1, power: ENEMIES[kind], ...pose,
});

// The axe before it is won: only its dark shape, under a lock. A disabled button takes no
// key, click or touch.
function LockedAxe() {
  return (
    <button className="options locked" disabled aria-label="Axe of Zeus, locked. Beat the Warlord to unlock">
      <svg viewBox="-52 -122 104 152" aria-hidden="true">
        <g className="shade"><ZeusAxe /></g>
        <g transform="translate(0 -44)">
          <path d="M-13 2 V-10 C-13 -28 13 -28 13 -10 V2" fill="none" stroke="#ffd35a" strokeWidth="7" />
          <rect x="-22" y="0" width="44" height="34" rx="6" fill="#ffd35a" />
          <path d="M0 10 v13" stroke="#160d05" strokeWidth="7" strokeLinecap="round" />
        </g>
      </svg>
      <span>
        <b>Axe of Zeus</b>
        <br />
        Beat the Warlord to unlock
      </span>
    </button>
  );
}

export default function PracticePicker({ weapon, onWeapon, onPick, onBack }) {
  const [axe] = useState(() => axeUnlocked());
  return (
    <div className="select">
      <h1>PRACTICE</h1>
      <p>One enemy, and no one dies. Learn their moves calmly.</p>
      <div className="row" role="group" aria-label="Your weapon">
        {Object.entries(WEAPONS).map(([kind, { name }]) => (kind === "zeus" && !axe ? <LockedAxe key={kind} /> : (
          <button key={kind} className={`options${weapon === kind ? " chosen" : ""}`} aria-pressed={weapon === kind} onClick={() => onWeapon(kind)}>{name}</button>
        )))}
      </div>
      <div className="choices">
        {CHOICES.map(({ kind, name, tip, frame, pose }) => (
          <button key={kind} className="card" onClick={() => onPick(kind)}>
            <svg viewBox={frame} preserveAspectRatio="xMidYMax meet" aria-hidden="true" style={{ background: `linear-gradient(${LAND.sky.join(", ")})` }}>
              <rect x="-600" y="0" width="1200" height="40" fill={LAND.soil} />
              <path d="M-90 2 Q0 -6 90 2 Q0 12 -90 2Z" fill="rgba(0,0,0,0.25)" />
              <Swordsman foe={figure(kind, pose)} time={0} />
            </svg>
            <b>{name}</b>
            <span>{tip}</span>
          </button>
        ))}
      </div>
      <button className="options" onClick={onBack}>Back</button>
    </div>
  );
}
