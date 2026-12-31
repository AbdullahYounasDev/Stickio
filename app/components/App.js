"use client";

// The start screen, then the journey.
import { useEffect, useState } from "react";
import { enterFullscreen, useMusic } from "./Controls";
import { listenForHide } from "./hide";
import Game from "./Game";
import Guide from "./menu/guide/Guide";
import InstallButton from "./menu/InstallButton";
import PracticePicker from "./menu/PracticePicker";
import { isFirstJourney, readBest } from "./menu/records";
import { useSettings } from "./menu/settings";
import SuitShop from "./menu/SuitShop";
import { axeUnlocked, canBuy, newPrize, worn } from "./coins/purse";
import SettingsPanel from "./menu/SettingsPanel";
import { setMood, wakeMusic } from "./music";
import { makePose } from "./pose";
import { world } from "./random";
import { sfx } from "./sfx";
import { LAND } from "./sparta";
import { WARRIOR } from "./spartan/controller";
import { spartanPose, STANCE } from "./spartan/moves";
import { SUITS } from "./spartan/suits";
import Spartan from "./spartan/Spartan";

const still = { walk: 0, crouch: 0, air: 0, cycle: 0, time: 0 };
const guard = spartanPose(makePose({ ...still, spread: STANCE }).pose, { ...still, warrior: WARRIOR });

export default function App() {
  const [playing, setPlaying] = useState(false);
  const [journey, setJourney] = useState(0); // a new number starts the game afresh
  const [practice, setPractice] = useState(null); // whom they are practising against, if anyone
  const [weapon, setWeapon] = useState("sword"); // what they practise with
  const [first, setFirst] = useState(false); // this journey teaches
  const [picking, setPicking] = useState(false);
  const [learning, setLearning] = useState(false); // the guide is open
  const [options, setOptions] = useState(false);
  const [shopping, setShopping] = useState(false);
  const [purse, setPurse] = useState({ suit: "hoplite", canBuy: false });
  const [best, setBest] = useState(null);
  const settings = useSettings();
  useEffect(listenForHide, []);
  useMusic(settings.music);
  // every screen outside the journey is a calm one
  useEffect(() => {
    if (!playing) setMood("calm", { start: !shopping && !picking && !learning });
  }, [playing, shopping, picking, learning]);

  useEffect(() => {
    if (playing) return;
    setBest(readBest());
    setPurse({ suit: worn(), canBuy: canBuy(), prize: newPrize() });
  }, [playing, shopping]);
  useEffect(() => {
    if (!options) return;
    const close = (e) => e.key === "Escape" && setOptions(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [options]);

  const start = (against = null) => {
    setPractice(against);
    if (weapon === "zeus" && !axeUnlocked()) setWeapon("sword");
    setFirst(!against && isFirstJourney());
    world.seed = 1 + Math.floor(Math.random() * 9973); // a new world every journey
    wakeMusic(); // this tap is what lets the browser play sound
    sfx.unlock();
    setJourney((n) => n + 1);
    setLearning(false);
    setPlaying(true);
  };

  return (
    <>
      {playing ? (
        <Game key={journey} first={first} practice={practice} weapon={practice ? weapon : "sword"} settings={settings} onRestart={() => start(practice)} onMenu={() => setPlaying(false)} />
      ) : learning ? (
        <Guide onPractise={start} onBack={() => setLearning(false)} />
      ) : picking ? (
        <PracticePicker weapon={weapon} onWeapon={setWeapon} onPick={start} onBack={() => setPicking(false)} />
      ) : shopping ? (
        <SuitShop calm={settings.calm} onBack={() => setShopping(false)} />
      ) : (
        <div className="select">
          <h1>STICKIO · SPARTA</h1>
          <button className="card" onClick={() => start()}>
            <svg viewBox="-90 -168 180 290" preserveAspectRatio="xMidYMid meet" aria-hidden="true" style={{ background: `linear-gradient(${LAND.sky.join(", ")})` }}>
              <rect x="-600" y="106" width="1200" height="40" fill={LAND.soil} />
              <Spartan pose={guard.pose} gear={{ ...guard.gear, suit: purse.suit }} wind={0.25} />
            </svg>
            <b>Begin the journey</b>
            <span>The {SUITS[purse.suit].name}</span>
          </button>
          {best?.kills > 0 && <p>Best: level {best.level} · {best.kills} enemies defeated</p>}
          <div className="row">
            <button className="options suits" onClick={() => setShopping(true)}>Suits{(purse.canBuy || purse.prize) && <i className="dot" aria-label="there is something new" />}</button>
            <button className="options" onClick={() => setPicking(true)}>Practice</button>
            <button className="options" onClick={() => setLearning(true)}>How to beat them</button>
            <button className="options" onClick={() => setOptions(true)}>Settings</button>
            <InstallButton />
          </div>
          <p className="hide-tip">Press B to hide the game</p>
          {options && <SettingsPanel settings={settings} onBack={() => setOptions(false)} />}
        </div>
      )}
      {/* what is seen while the game is hidden (hide.js) */}
      <div className="notes">
        <p>Notes</p>
        <p>Call the plumber on Monday.</p>
        <p>Buy milk, bread and rice.</p>
        <p>Team meeting moved to 3 pm.</p>
        <p>Send the report by Friday.</p>
      </div>
      <div className="rotate">
        <div className="phone" />
        <p>Turn your phone sideways to play</p>
        <button onClick={enterFullscreen}>Play in full screen</button>
      </div>
    </>
  );
}
