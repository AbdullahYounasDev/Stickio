"use client";

// First you choose a mod, then the journey starts.
import { useEffect, useState } from "react";
import { BIOMES } from "./biomes";
import { MODS, OVERALL } from "./characters";
import { enterFullscreen } from "./Controls";
import Game from "./Game";
import { music } from "./music";
import { sfx } from "./sfx";
import { dress } from "./Outfit";
import { makePose } from "./pose";
import { world } from "./random";
import { spartanPose, STANCE } from "./spartan/moves";
import Spartan from "./spartan/Spartan";
import { WARRIOR } from "./spartan/controller";
import StickMan from "./StickMan";

const { pose } = makePose({ walk: 0, crouch: 0, air: 0, cycle: 0, time: 0 });
const guard = spartanPose(makePose({ walk: 0, crouch: 0, air: 0, cycle: 0, time: 0, spread: STANCE }).pose, { walk: 0, crouch: 0, air: 0, cycle: 0, time: 0, warrior: WARRIOR });

// The hero of a mod, standing in its own sky. Overall tries on every age in turn.
function Portrait({ mod }) {
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (mod.id !== OVERALL) return;
    const timer = setInterval(() => setTurn((n) => n + 1), 1400);
    return () => clearInterval(timer);
  }, [mod.id]);

  const age = BIOMES.find((b) => b.name === mod.id) ?? BIOMES[turn % BIOMES.length];
  const worn = dress(age.name, { pose, time: 1, wind: 0.25, pop: 1, crouch: 0 });
  return (
    <svg viewBox="-90 -168 180 290" preserveAspectRatio="xMidYMid meet" aria-hidden="true" style={{ background: `linear-gradient(${age.sky.join(", ")})` }}>
      <rect x="-600" y="106" width="1200" height="40" fill={age.soil} />
      {mod.id === "SPARTA" ? <Spartan {...guard} wind={0.25} /> : <StickMan pose={pose} worn={worn} look={mod} />}
    </svg>
  );
}

export default function App() {
  const [mod, setMod] = useState(null);

  const start = (id) => {
    world.mod = id;
    world.seed = 1 + Math.floor(Math.random() * 9973); // a new world every journey
    music()?.play(); // this tap is what lets the browser play sound
    sfx.unlock();
    setMod(id);
  };

  return (
    <>
      {mod ? (
        <Game key={mod} mod={mod} onMenu={() => setMod(null)} />
      ) : (
        <div className="select">
          <h1>CHOOSE YOUR JOURNEY</h1>
          <div className="cards">
            {MODS.map((m) => (
              <button key={m.id} className="card" onClick={() => start(m.id)}>
                <Portrait mod={m} />
                <b>{m.title}</b>
                <span>{m.id === OVERALL ? m.line : m.hero}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="rotate">
        <div className="phone" />
        <p>Turn your phone sideways to play</p>
        <button onClick={enterFullscreen}>Play in full screen</button>
      </div>
    </>
  );
}
