"use client";

// The settings menu, full screen, music and the on-screen action buttons.
import { useEffect, useRef, useState } from "react";
import { music, setMusicVolume } from "./music";
import { FURY_NEEDS } from "./spartan/combos";
import Joystick from "./Joystick";
import { sfx } from "./sfx";
import { useClaimTouch } from "./useClaimTouch";
import { NORMAL } from "./volume";

const fullElement = () => document.fullscreenElement ?? document.webkitFullscreenElement;

// Fills the screen and, where the browser allows it (Android), holds it in landscape.
export async function enterFullscreen() {
  const page = document.documentElement;
  const request = page.requestFullscreen ?? page.webkitRequestFullscreen;
  if (!request) return;
  try {
    await request.call(page, { navigationUI: "hide" });
    await screen.orientation?.lock?.("landscape");
  } catch {
    // Not allowed here; the "turn your phone" screen still covers portrait.
  }
}

const exitFullscreen = () => (document.exitFullscreen ?? document.webkitExitFullscreen).call(document);

export function Settings({ actions, onActions, music: musicOn, onMusic, musicLevel, onMusicLevel, sound, onSound, soundLevel, onSoundLevel, open, onOpen, onMenu }) {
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

  // A tap anywhere else closes the menu.
  useEffect(() => {
    if (!open) return;
    const outside = (e) => !e.target.closest(".settings") && onOpen(false);
    window.addEventListener("pointerdown", outside);
    return () => window.removeEventListener("pointerdown", outside);
  }, [open, onOpen]);

  return (
    <div className="settings">
      <button className="gear" aria-label="Settings" aria-expanded={open} onClick={(e) => { onOpen(!open); e.currentTarget.blur(); }}>
        <svg viewBox="-12 -12 24 24" aria-hidden="true">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <rect key={a} x="-2" y="-11" width="4" height="6" rx="1" transform={`rotate(${a})`} />)}
          <circle r="5.5" fill="none" stroke="currentColor" strokeWidth="4" />
        </svg>
      </button>
      {open && (
        <div className="menu">
          <label>
            <input type="checkbox" checked={actions} onChange={(e) => { onActions(e.target.checked); e.target.blur(); }} />
            Show action buttons
          </label>
          <Sound name="Music" on={musicOn} onSwitch={onMusic} level={musicLevel} onLevel={onMusicLevel} />
          {onSound && (
            // letting go of the slider plays a sword swing, so you can hear the level
            <Sound name="Sound effects" on={sound} onSwitch={onSound} level={soundLevel} onLevel={onSoundLevel} onDone={() => sfx.play("swing")} />
          )}
          <label>
            <input type="checkbox" checked={full} disabled={!canFull} onChange={(e) => { full ? exitFullscreen() : enterFullscreen(); e.target.blur(); }} />
            Full screen
          </label>
          <button className="change" onClick={onMenu}>Choose another mod</button>
          {!canFull && <p>This browser has no full screen. Use Share → Add to Home Screen, then open Stickio from there.</p>}
        </div>
      )}
    </div>
  );
}

// A switch that remembers the player's choice. `fallback` decides until they make one.
function useSaved(key, fallback) {
  const [value, setValue] = useState(false);
  useEffect(() => {
    let saved = null;
    try { saved = localStorage.getItem(key); } catch {}
    setValue(saved === null ? fallback() : saved === "on");
  }, []);
  const choose = (on) => {
    setValue(on);
    try { localStorage.setItem(key, on ? "on" : "off"); } catch {}
  };
  return [value, choose];
}

// Buttons start on for phones and tablets, off for computers. Music starts on.
export const useActions = () => useSaved("stickio-actions", () => matchMedia("(pointer: coarse)").matches);
export const useMusicSetting = () => useSaved("stickio-music", () => true);
export const useSoundSetting = () => useSaved("stickio-sound", () => true);

// Keeps the sound effects switched as chosen, and wakes them on the first input.
export function useSound(on) {
  sfx.on = on;
  useEffect(() => {
    if (!on) sfx.hush();
  }, [on]);
  useEffect(() => {
    const unlock = () => sfx.unlock();
    const events = ["pointerdown", "pointerup", "touchend", "keydown"];
    events.forEach((name) => window.addEventListener(name, unlock));
    const hidden = () => document.hidden && sfx.hush();
    document.addEventListener("visibilitychange", hidden);
    return () => {
      events.forEach((name) => window.removeEventListener(name, unlock));
      document.removeEventListener("visibilitychange", hidden);
      sfx.hush();
    };
  }, []);
}

// A level from 0 to 100 that is remembered, and passed on to whatever plays it.
function useLevel(key, apply) {
  const [value, setValue] = useState(NORMAL);
  useEffect(() => {
    let saved = null;
    try { saved = localStorage.getItem(key); } catch {}
    const level = saved === null ? NORMAL : Number(saved);
    setValue(level);
    apply(level);
  }, []);
  const choose = (level) => {
    setValue(level);
    apply(level);
    try { localStorage.setItem(key, level); } catch {}
  };
  return [value, choose];
}

export const useMusicVolume = () => useLevel("stickio-music-volume", setMusicVolume);
export const useSoundVolume = () => useLevel("stickio-sound-volume", (level) => sfx.setVolume(level));

// A tick box to switch a sound on or off, with its own low-to-high slider under it.
function Sound({ name, on, onSwitch, level, onLevel, onDone }) {
  return (
    <div>
      <label>
        <input type="checkbox" checked={on} onChange={(e) => { onSwitch(e.target.checked); e.target.blur(); }} />
        {name}
      </label>
      <div className="volume">
        <span>Low</span>
        <input
          type="range" min="0" max="100" step="5" value={level} disabled={!on}
          aria-label={`${name} volume`}
          onChange={(e) => onLevel(Number(e.target.value))}
          onPointerUp={(e) => { e.target.blur(); onDone?.(); }}
          onKeyUp={onDone}
        />
        <span>High</span>
        <output>{level}</output>
      </div>
    </div>
  );
}

// Plays `song` while `playing`. `age` tells the Overall piece which key to use.
export function useMusic(playing, song, age) {
  const now = useRef({});
  now.current = { playing, song, age };

  const sync = () => {
    const { playing, song, age } = now.current;
    const player = playing ? music() : null;
    if (!player) return;
    player.set(song, age);
    if (!document.hidden) player.play();
  };

  useEffect(() => {
    const events = ["pointerup", "touchend", "keydown", "click"];
    const hidden = () => (document.hidden ? music()?.hold() : sync());
    events.forEach((name) => window.addEventListener(name, sync));
    document.addEventListener("visibilitychange", hidden);
    return () => {
      events.forEach((name) => window.removeEventListener(name, sync));
      document.removeEventListener("visibilitychange", hidden);
      music()?.hold();
    };
  }, []);

  useEffect(() => {
    if (playing) sync();
    else music()?.hold();
  });
}

// The picture on each button, pointing or drawn around (0, 0).
const chevron = (turn) => <path d="M-8 4 L0 -6 L8 4" transform={`rotate(${turn})`} />;
const ICONS = {
  ArrowLeft: chevron(-90), ArrowRight: chevron(90), ArrowUp: chevron(0), ArrowDown: chevron(180),
  Power: <path d="M2 -10 L-6 2 H0 L-2 10 L7 -2 H1 Z" />,
  Strike: <path d="M-8 8 L7 -7 L9 -9 M-7 1 L-1 7" />,
  Throw: <path d="M-9 9 L8 -8 M2 -9 H9 V-2" />,
  Block: <path d="M0 -10 L8 -6 Q8 6 0 10 Q-8 6 -8 -6 Z" />,
};
const NAMES = { ArrowLeft: "Left", ArrowRight: "Right", ArrowUp: "Jump", ArrowDown: "Sit", Power: "Power", Strike: "Sword", Throw: "Javelin", Block: "Shield" };

// Holding a button is the same as holding that arrow key. Several can be held at once.
// badge: a small count on the button. state: "ready" makes it glow, "broken" dims it.
function Key({ code, keys, badge, state }) {
  const [held, setHeld] = useState(false);
  const button = useRef(null);
  useClaimTouch(button);
  const press = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    keys.add(code);
    setHeld(true);
  };
  const release = () => {
    keys.delete(code);
    setHeld(false);
  };
  useEffect(() => () => { keys.delete(code); }, [code, keys]);

  return (
    <button
      ref={button} className={["key", code.toLowerCase(), held && "held", state].filter(Boolean).join(" ")} aria-label={NAMES[code]}
      onPointerDown={press} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
      onContextMenu={(e) => e.preventDefault()}
    >
      <svg viewBox="-12 -12 24 24" aria-hidden="true">
        {ICONS[code]}
      </svg>
      {badge !== undefined && <b>{badge}</b>}
    </button>
  );
}

// A warrior gets a movement wheel under the left thumb and his equipment under the right.
// The other heroes have walk buttons on the left, jump and sit on the right.
export const Pad = ({ keys, warrior }) =>
  warrior ? (
    <>
      <Joystick keys={keys} />
      <div className="pad arms">
        <Key code="Strike" keys={keys} state={warrior.fury >= FURY_NEEDS ? "ready" : undefined} />
        <Key code="Throw" keys={keys} badge={warrior.javelins} state={warrior.javelins ? undefined : "broken"} />
        <Key code="Block" keys={keys} state={warrior.dropped.some((d) => d.kind === "shield") ? "broken" : undefined} />
      </div>
    </>
  ) : (
    <>
      <div className="pad move">
        <Key code="ArrowLeft" keys={keys} />
        <Key code="ArrowRight" keys={keys} />
      </div>
      <div className="pad act">
        <Key code="ArrowUp" keys={keys} />
        <Key code="ArrowDown" keys={keys} />
      </div>
    </>
  );
