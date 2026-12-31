// Shown when he has been beaten.
import { useEffect, useState } from "react";
import { has, nextSuit, readPurse } from "../coins/purse";
import { PRIZE_SUIT } from "../coins/prices";
import { readBest } from "./records";
import { veil } from "../hide";

const COUNTS = 900; // ms for what he earned to count up

// What this life brought him, and the next thing to want. It never holds up the buttons.
function Earned({ coins }) {
  const [shown, setShown] = useState(0);
  const [next] = useState(nextSuit);
  // every suit for sale is his: what is left is the one to be won
  const [prize] = useState(() => {
    const purse = readPurse();
    return nextSuit(purse) || has(PRIZE_SUIT.id, purse) ? null : `Beat the Warlord: ${purse.warlords} of ${PRIZE_SUIT.warlords} for ${PRIZE_SUIT.name}`;
  });
  useEffect(() => {
    let frame, last, ran = 0;
    const step = (now) => {
      if (last !== undefined && !veil.on) ran += now - last;
      last = now;
      const u = Math.min(1, ran / COUNTS);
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
      {prize && <span>{prize}</span>}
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
