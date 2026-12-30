// Shown when he has been beaten.
import { useEffect, useState } from "react";
import { nextSuit } from "../coins/purse";
import { readBest } from "./records";

const COUNTS = 900; // ms for what he earned to count up

// What this life brought him, and the next thing to want. It never holds up the buttons.
function Earned({ coins }) {
  const [shown, setShown] = useState(0);
  const [next] = useState(nextSuit);
  useEffect(() => {
    let frame, began;
    const step = (now) => {
      began ??= now;
      const u = Math.min(1, (now - began) / COUNTS);
      setShown(Math.round(coins * u));
      if (u < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [coins]);
  return (
    <p className="earned">
      <b><i />+{shown} coins</b>
      {next && <span>{next.short ? `${next.short} more for ${next.name}` : `Enough for ${next.name}`}</span>}
    </p>
  );
}

export default function FallenScreen({ level, kills, seconds, before, coins, onRise, onQuit }) {
  const [best] = useState(readBest);
  return (
    <div className="fallen">
      <h2>You have fallen</h2>
      <p>Level {level} · Enemies defeated: {kills} · {Math.floor(seconds)} s</p>
      <p className="best">{kills > before.kills ? "New best!" : `Best: level ${best.level} · ${best.kills} defeated`}</p>
      {coins !== null && <Earned coins={coins} />}
      <div>
        <button autoFocus onClick={onRise}>Rise again</button>
        <button className="quiet" onClick={onQuit}>Main menu</button>
      </div>
    </div>
  );
}
