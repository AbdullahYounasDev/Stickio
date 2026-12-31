// Sound, buttons and full screen.
import { useEffect, useState } from "react";
import { enterFullscreen } from "../Controls";
import { sfx } from "../sfx";
import Overlay from "./Overlay";
import { showHintsAgain } from "./records";

const fullElement = () => document.fullscreenElement ?? document.webkitFullscreenElement;
const exitFullscreen = () => (document.exitFullscreen ?? document.webkitExitFullscreen).call(document);

// Whether the page fills the screen, and whether this browser can do it at all.
function useFullscreen() {
  const [full, setFull] = useState(false);
  const [canFull, setCanFull] = useState(true);
  useEffect(() => {
    const page = document.documentElement;
    setCanFull(Boolean(page.requestFullscreen ?? page.webkitRequestFullscreen));
    const update = () => setFull(Boolean(fullElement()));
    update();
    document.addEventListener("fullscreenchange", update);
    document.addEventListener("webkitfullscreenchange", update);
    return () => {
      document.removeEventListener("fullscreenchange", update);
      document.removeEventListener("webkitfullscreenchange", update);
    };
  }, []);
  return [full, canFull];
}

// A tick box to switch a sound on or off, with its own low-to-high slider under it.
function Sound({ name, on, onSwitch, level, onLevel, onDone }) {
  return (
    <div>
      <label>
        <input type="checkbox" checked={on} onChange={(e) => onSwitch(e.target.checked)} />
        {name}
      </label>
      <div className="volume">
        <span>Low</span>
        <input
          type="range" min="0" max="100" step="5" value={level} disabled={!on}
          aria-label={`${name} volume`}
          onChange={(e) => onLevel(Number(e.target.value))}
          onPointerUp={onDone}
          onKeyUp={onDone}
        />
        <span>High</span>
        <output>{level}</output>
      </div>
    </div>
  );
}

export default function SettingsPanel({ settings, onBack }) {
  const [full, canFull] = useFullscreen();
  const s = settings;
  const [asked, setAsked] = useState(false); // for the hints to be shown again
  return (
    <Overlay title="Settings">
      <label>
        <input type="checkbox" checked={s.actions} onChange={(e) => s.setActions(e.target.checked)} />
        Show action buttons
      </label>
      <Sound name="Music" on={s.music} onSwitch={s.setMusic} level={s.musicLevel} onLevel={s.setMusicLevel} />
      <label>
        Songs
        <select value={s.calmOnly ? "calm" : "both"} disabled={!s.music} onChange={(e) => s.setMusicKind(e.target.value)}>
          <option value="both">Calm and war</option>
          <option value="calm">Calm only</option>
        </select>
      </label>
      {/* letting go of the slider plays a sword swing, so you can hear the level */}
      <Sound name="Sound effects" on={s.sound} onSwitch={s.setSound} level={s.soundLevel} onLevel={s.setSoundLevel} onDone={() => sfx.play("swing")} />
      <label>
        <input type="checkbox" checked={full} disabled={!canFull} onChange={() => (full ? exitFullscreen() : enterFullscreen())} />
        Full screen
      </label>
      {!canFull && <p>This browser has no full screen. Use Share → Add to Home Screen, then open Stickio from there.</p>}
      <label>
        Graphics
        <select value={s.quality} onChange={(e) => s.setQuality(e.target.value)}>
          <option value="low">Low (smoothest)</option>
          <option value="auto">Auto</option>
          <option value="high">High</option>
        </select>
      </label>
      <label>
        <input type="checkbox" checked={s.calm} onChange={(e) => s.setCalm(e.target.checked)} />
        Less flashing
      </label>
      <label>
        <input type="checkbox" checked={s.blood} onChange={(e) => s.setBlood(e.target.checked)} />
        Blood
      </label>
      <label>
        <input type="checkbox" checked={s.meter} onChange={(e) => s.setMeter(e.target.checked)} />
        Show speed (fps)
      </label>
      <button onClick={() => { showHintsAgain(); setAsked(true); }}>Show hints again</button>
      {asked && <p role="status">Your next journey will show them.</p>}
      <button autoFocus onClick={onBack}>Back</button>
    </Overlay>
  );
}
