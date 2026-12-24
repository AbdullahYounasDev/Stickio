// The player's choices, held in one place so that the start screen and the game agree.
import { useEffect, useState } from "react";
import { useActions, useMusicSetting, useMusicVolume, useSound, useSoundSetting, useSoundVolume } from "../Controls";

// One of a few words, remembered.
function useChoice(key, first) {
  const [value, setValue] = useState(first);
  useEffect(() => {
    try { setValue(localStorage.getItem(key) ?? first); } catch {}
  }, []);
  const choose = (next) => {
    setValue(next);
    try { localStorage.setItem(key, next); } catch {}
  };
  return [value, choose];
}

export function useSettings() {
  const [quality, setQuality] = useChoice("stickio-quality", "auto");
  const [meter, setMeter] = useChoice("stickio-meter", "off");
  const [actions, setActions] = useActions();
  const [music, setMusic] = useMusicSetting();
  const [sound, setSound] = useSoundSetting();
  const [musicLevel, setMusicLevel] = useMusicVolume();
  const [soundLevel, setSoundLevel] = useSoundVolume();
  useSound(sound);
  return { quality, setQuality, meter: meter === "on", setMeter: (on) => setMeter(on ? "on" : "off"), actions, setActions, music, setMusic, sound, setSound, musicLevel, setMusicLevel, soundLevel, setSoundLevel };
}
