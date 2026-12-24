// Spoken lines, in the device's own voice made as deep and slow as it will go. Nothing is
// downloaded or paid for; which voices exist depends on the device.
const speech = () => (typeof window === "undefined" ? null : window.speechSynthesis);
const MANLY = /\b(male|david|mark|george|daniel|james|ryan|guy|fred|alex|ravi|arthur)\b/i;

// An English man's voice if there is one, preferably one that lives on the device.
function pick() {
  const english = speech().getVoices().filter((v) => v.lang.startsWith("en"));
  const local = english.filter((v) => v.localService);
  return [...local, ...english].find((v) => MANLY.test(v.name)) ?? local[0] ?? english[0];
}

let opened = false;

export const voice = {
  // Phones only speak after a tap has spoken once; this says nothing, silently.
  unlock() {
    if (opened || !speech()) return;
    opened = true;
    speech().getVoices(); // starts them loading
    const nothing = new SpeechSynthesisUtterance(" ");
    nothing.volume = 0;
    speech().speak(nothing);
  },
  // loud: 0..1
  say(text, loud) {
    if (!speech() || loud <= 0) return;
    const line = new SpeechSynthesisUtterance(text);
    const chosen = pick();
    if (chosen) [line.voice, line.lang] = [chosen, chosen.lang];
    [line.pitch, line.rate, line.volume] = [0.1, 0.78, Math.min(1, loud)];
    speech().cancel(); // one line at a time
    speech().speak(line);
  },
  hush() {
    speech()?.cancel();
  },
};
