"use client";

// Full screen, the remembered choices, music and the on-screen action buttons.
import { useEffect, useRef, useState } from "react";
import { music, setMusicVolume } from "./music";
import { FURY_NEEDS } from "./spartan/combos";
import { weaponOf } from "./spartan/weapons";
import Joystick from "./Joystick";
import { sfx } from "./sfx";
import { useClaimTouch } from "./useClaimTouch";
import { NORMAL } from "./volume";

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
    const unlock = () => sfx.unlock();
    const events = ["pointerdown", "pointerup", "touchend", "keydown"];
    events.forEach((name) => window.addEventListener(name, unlock));
    return () => {
      events.forEach((name) => window.removeEventListener(name, unlock));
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

export const useMusicVolume = () => useLevel("stickio-music-volume", (level) => {
  setMusicVolume(level);
  sfx.setMusicVolume(level); // the effects leave room for it
});
export const useSoundVolume = () => useLevel("stickio-sound-volume", (level) => sfx.setVolume(level));

// Plays the war songs while `playing`.
export function useMusic(playing) {
  const now = useRef(playing);
  now.current = playing;

  const sync = () => {
    const player = now.current ? music() : null;
    if (player && !document.hidden) player.play();
  };

  useEffect(() => {
    const events = ["pointerup", "touchend", "keydown", "click"];
    const hidden = () => (document.hidden ? music()?.hold() : sync());
    events.forEach((name) => window.addEventListener(name, sync));
    window.addEventListener("stickio:show", sync); // back from hiding
    document.addEventListener("visibilitychange", hidden);
    return () => {
      events.forEach((name) => window.removeEventListener(name, sync));
      window.removeEventListener("stickio:show", sync);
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
export const ICONS = {
  ArrowLeft: chevron(-90), ArrowRight: chevron(90), ArrowUp: chevron(0), ArrowDown: chevron(180),
  Power: <path d="M2 -10 L-6 2 H0 L-2 10 L7 -2 H1 Z" />,
  Strike: <path d="M-8 8 L7 -7 L9 -9 M-7 1 L-1 7" />,
  Kick: <path d="M-7 -10 V2 L-2 4 L8 4 Q11 9 6 10 H-9 V-10 Z" />,
  Throw: <path d="M-9 9 L8 -8 M2 -9 H9 V-2" />,
  Hammer: <path d="M-10 -9 H5 V-2 H-10 Z M-3 -2 L6 10" />,
  Aegis: <path d="M0 -10 A10 10 0 1 0 0.1 -10 M0 -4 A4 4 0 1 0 0.1 -4 M0 -10 V-4 M0 4 V10 M-10 0 H-4 M4 0 H10" />,
  Block: <path d="M0 -10 L8 -6 Q8 6 0 10 Q-8 6 -8 -6 Z" />,
  Wheel: <path d="M-3 -8 L0 -11 L3 -8 M-3 8 L0 11 L3 8 M-8 -3 L-11 0 L-8 3 M8 -3 L11 0 L8 3 M-4 0 A4 4 0 1 0 4 0 A4 4 0 1 0 -4 0" />,
  Step: <path d="M1 -7 L-6 0 L1 7 M9 -7 L2 0 L9 7" />, // Shield, with no shield
};
const NAMES = { ArrowLeft: "Left", ArrowRight: "Right", ArrowUp: "Jump", ArrowDown: "Sit", Power: "Power", Strike: "Sword", Throw: "Javelin", Block: "Shield", Kick: "Kick" };

// Holding a button is the same as holding that arrow key. Several can be held at once.
// badge: a small count on the button. state: "ready" makes it glow, "broken" dims it.
function Key({ code, keys, badge, state, icon = code, name = NAMES[code] }) {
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
      ref={button} className={["key", code.toLowerCase(), held && "held", state].filter(Boolean).join(" ")} aria-label={name}
      onPointerDown={press} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
      onContextMenu={(e) => e.preventDefault()}
    >
      <svg viewBox="-12 -12 24 24" aria-hidden="true">
        {ICONS[icon]}
      </svg>
      {badge !== undefined && <b>{badge}</b>}
    </button>
  );
}

// A warrior gets a movement wheel under the left thumb and his equipment under the right.
// The other heroes have walk buttons on the left, jump and sit on the right.
// hint: what is being taught just now, so that its button can call attention to itself.
export const Pad = ({ keys, warrior, hint }) =>
  warrior ? (
    <>
      <Joystick keys={keys} hinted={["move", "run", "take"].includes(hint)} />
      <div className="pad arms">
        <Key code="Strike" keys={keys} state={["attack", "run", "keep", "finish"].includes(hint) ? "hinted" : warrior.fury >= FURY_NEEDS ? "ready" : undefined} />
        {weaponOf(warrior).throws
          ? <Key code="Throw" icon={weaponOf(warrior).throws.icon} name={weaponOf(warrior).throws.say} keys={keys} state={hint === "hurl" || hint === "bounce" ? "hinted" : warrior.thrown || warrior.throwWait ? "broken" : undefined} />
          : <Key code="Throw" keys={keys} badge={warrior.javelins} state={warrior.javelins ? undefined : "broken"} />}
        <Key code="Kick" keys={keys} />
        {weaponOf(warrior).noShield
          ? <Key code="Block" icon="Step" name="Step back" keys={keys} state={hint === "step" ? "hinted" : warrior.stepWait ? "broken" : undefined} />
          : <Key code="Block" keys={keys} state={hint === "block" || hint === "guard" ? "hinted" : (weaponOf(warrior).aegis ? warrior.thrown : warrior.dropped.some((d) => d.kind === "shield")) ? "broken" : undefined} />}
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
