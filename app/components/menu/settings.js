// The player's choices, held in one place so that the start screen and the game agree.
import { useEffect, useState } from "react";
import { gore } from "../goreSetting";
import { setCalmOnly } from "../music";
import { sfx } from "../sfx";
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
  const [quality, setQuality] = useChoice("stickio-graphics", "low");
  const [meter, setMeter] = useChoice("stickio-meter", "off");
  const [calm, setCalm] = useChoice("stickio-calm", "off"); // less flashing
  const [blood, setBlood] = useChoice("stickio-blood", "on");
  [gore.blood, gore.calm] = [blood !== "off", calm === "on"];
  const [actions, setActions] = useActions();
  const [music, setMusic] = useMusicSetting();
  const [sound, setSound] = useSoundSetting();
  const [musicLevel, setMusicLevel] = useMusicVolume();
  const [soundLevel, setSoundLevel] = useSoundVolume();
  useSound(sound);
  const [kind, setKind] = useChoice("stickio-music-kind", "both"); // "calm": no war songs
  useEffect(() => setCalmOnly(kind === "calm"), [kind]);
  useEffect(() => sfx.setMusicOn(music), [music]); // with no music, the effects may have its room
  return { blood: blood !== "off", setBlood: (on) => setBlood(on ? "on" : "off"), calm: calm === "on", setCalm: (on) => setCalm(on ? "on" : "off"), quality, setQuality, meter: meter === "on", setMeter: (on) => setMeter(on ? "on" : "off"), actions, setActions, music, setMusic, sound, setSound, musicLevel, setMusicLevel, soundLevel, setSoundLevel, calmOnly: kind === "calm", setMusicKind: setKind };
}
