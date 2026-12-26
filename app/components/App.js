"use client";

// The start screen, then the journey.
import { useEffect, useState } from "react";
import { enterFullscreen } from "./Controls";
import Game from "./Game";
import Guide from "./menu/guide/Guide";
import InstallButton from "./menu/InstallButton";
import PracticePicker from "./menu/PracticePicker";
import { readBest } from "./menu/records";
import { useSettings } from "./menu/settings";
import SettingsPanel from "./menu/SettingsPanel";
import { music } from "./music";
import StoryMap from "./story/StoryMap";
import { makePose } from "./pose";
import { world } from "./random";
import { sfx } from "./sfx";
import { LAND } from "./sparta";
import { WARRIOR } from "./spartan/controller";
import { spartanPose, STANCE } from "./spartan/moves";
import Spartan from "./spartan/Spartan";

const still = { walk: 0, crouch: 0, air: 0, cycle: 0, time: 0 };
const guard = spartanPose(makePose({ ...still, spread: STANCE }).pose, { ...still, warrior: WARRIOR });

export default function App() {
  const [playing, setPlaying] = useState(false);
  const [journey, setJourney] = useState(0); // a new number starts the game afresh
  const [practice, setPractice] = useState(null); // whom they are practising against, if anyone
  const [picking, setPicking] = useState(false);
  const [story, setStory] = useState(false); // the story's map is open (and is where a mission returns)
  const [mission, setMission] = useState(null);
  const [learning, setLearning] = useState(false); // the guide is open
  const [options, setOptions] = useState(false);
  const [best, setBest] = useState(null);
  const settings = useSettings();

  useEffect(() => {
    if (!playing) setBest(readBest());
  }, [playing]);
  useEffect(() => {
    if (!options) return;
    const close = (e) => e.key === "Escape" && setOptions(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [options]);

  const start = (against = null, task = null) => {
    setPractice(against);
    setMission(task);
    // a new world every journey; a mission is always fought on its own road
    world.seed = task?.seed ?? 1 + Math.floor(Math.random() * 9973);
    world.flat = Boolean(task?.flat);
    music()?.play(); // this tap is what lets the browser play sound
    sfx.unlock();
    setJourney((n) => n + 1);
    setLearning(false);
    setPlaying(true);
  };

  return (
    <>
      {playing ? (
        <Game key={journey} practice={practice} mission={mission} settings={settings} onRestart={() => start(practice, mission)} onNext={(task) => start(null, task)} onMenu={() => setPlaying(false)} />
      ) : story ? (
        <StoryMap onPlay={(task) => start(null, task)} onBack={() => setStory(false)} />
      ) : learning ? (
        <Guide onPractise={start} onBack={() => setLearning(false)} />
      ) : picking ? (
        <PracticePicker onPick={start} onBack={() => setPicking(false)} />
      ) : (
        <div className="select">
          <h1>STICKIO · SPARTA</h1>
          <button className="card" onClick={() => start()}>
            <svg viewBox="-90 -168 180 290" preserveAspectRatio="xMidYMid meet" aria-hidden="true" style={{ background: `linear-gradient(${LAND.sky.join(", ")})` }}>
              <rect x="-600" y="106" width="1200" height="40" fill={LAND.soil} />
              <Spartan {...guard} wind={0.25} />
            </svg>
            <b>Begin the journey</b>
            <span>The Hoplite</span>
          </button>
          {best?.kills > 0 && <p>Best: level {best.level} · {best.kills} enemies defeated</p>}
          <div className="row">
            <button className="options story-start" onClick={() => setStory(true)}>Story: The Last Shield</button>
            <button className="options" onClick={() => setPicking(true)}>Practice</button>
            <button className="options" onClick={() => setLearning(true)}>How to beat them</button>
            <button className="options" onClick={() => setOptions(true)}>Settings</button>
            <InstallButton />
          </div>
          {options && <SettingsPanel settings={settings} onBack={() => setOptions(false)} />}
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
