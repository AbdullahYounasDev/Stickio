// One short lesson at a time, with the key or the button that does it. It never stops the game.
import { ICONS } from "../Controls";

const WORDS = {
  move: { say: "MOVE", keys: ["←", "→"], icon: "Wheel" },
  attack: { say: "ATTACK", keys: ["A"], icon: "Strike" },
  block: { say: "HOLD TO BLOCK", keys: ["D"], icon: "Block" },
  step: { say: "SHIELD = STEP BACK", keys: ["D"], icon: "Step" },
};

// buttons: the on-screen buttons are showing, so point at those instead of the keyboard.
export default function Hint({ kind, buttons }) {
  const { say, keys, icon } = WORDS[kind];
  return (
    <div className={`hint ${kind}`} role="status">
      <span>{say}</span>
      {buttons ? <i><svg viewBox="-12 -12 24 24" aria-hidden="true">{ICONS[icon]}</svg></i> : keys.map((key) => <kbd key={key}>{key}</kbd>)}
    </div>
  );
}
