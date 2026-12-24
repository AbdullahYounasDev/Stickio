// The player's choices, held in one place so that the start screen and the game agree.
import { useActions, useMusicSetting, useMusicVolume, useSound, useSoundSetting, useSoundVolume } from "../Controls";

export function useSettings() {
  const [actions, setActions] = useActions();
  const [music, setMusic] = useMusicSetting();
  const [sound, setSound] = useSoundSetting();
  const [musicLevel, setMusicLevel] = useMusicVolume();
  const [soundLevel, setSoundLevel] = useSoundVolume();
  useSound(sound);
  return { actions, setActions, music, setMusic, sound, setSound, musicLevel, setMusicLevel, soundLevel, setSoundLevel };
}
