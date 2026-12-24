// Choose whom to practise against. That one comes alone, and neither of you can fall.
import Swordsman from "../enemies/Swordsman";
import { ENEMIES } from "../enemies/types";
import { LAND } from "../sparta";

const CHOICES = [
  { kind: "swordsman", name: "Swordsman", tip: "Block, then cut" },
  { kind: "spearman", name: "Spearman", tip: "Shield and throws" },
  { kind: "champion", name: "Warlord", tip: "The big one" },
];

const figure = (kind) => ({
  id: 1, kind, x: 0, y: 0, dir: 1, health: 1, full: 1, state: "stand", t: 1, push: 0, walk: 0, cycle: 0, swings: 0, stuck: [], lost: {}, headHits: 0, snap: 0, seed: 1, attack: "cleave", guard: 0, lasts: 1, power: ENEMIES[kind],
});

export default function PracticePicker({ onPick, onBack }) {
  return (
    <div className="select">
      <h1>PRACTICE</h1>
      <p>One enemy, and no one dies. Learn their moves calmly.</p>
      <div className="choices">
        {CHOICES.map(({ kind, name, tip }) => (
          <button key={kind} className="card" onClick={() => onPick(kind)}>
            <svg viewBox="-130 -275 260 295" preserveAspectRatio="xMidYMax meet" aria-hidden="true" style={{ background: `linear-gradient(${LAND.sky.join(", ")})` }}>
              <rect x="-600" y="0" width="1200" height="40" fill={LAND.soil} />
              <Swordsman foe={figure(kind)} time={0} />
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
