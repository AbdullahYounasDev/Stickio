// Shown when he has been beaten.
import { useState } from "react";
import { readBest } from "./records";

export default function FallenScreen({ level, kills, seconds, before, onRise, onQuit }) {
  const [best] = useState(readBest);
  return (
    <div className="fallen">
      <h2>You have fallen</h2>
      <p>Level {level} · Enemies defeated: {kills} · {Math.floor(seconds)} s</p>
      <p className="best">{kills > before.kills ? "New best!" : `Best: level ${best.level} · ${best.kills} defeated`}</p>
      <div>
        <button autoFocus onClick={onRise}>Rise again</button>
        <button className="quiet" onClick={onQuit}>Main menu</button>
      </div>
    </div>
  );
}
