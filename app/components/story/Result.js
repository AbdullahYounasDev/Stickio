// A mission won: what was earned, and what happens next.
import Overlay from "../menu/Overlay";
import { Stars } from "./StoryMap";

export default function Result({ mission, earned, last, onNext, onAgain, onMap }) {
  return (
    <Overlay title={last ? "Chapter 1 complete" : "Mission complete"}>
      <Stars won={earned.filter(Boolean).length} />
      <ul className="earned">
        {mission.stars.map((text, n) => <li key={text} className={earned[n] ? "won" : ""}>{earned[n] ? "★" : "☆"} {text}</li>)}
      </ul>
      <p>{mission.outro}</p>
      {!last && <button autoFocus onClick={onNext}>Next mission</button>}
      <button autoFocus={last} onClick={onMap}>Map</button>
      <button onClick={onAgain}>Play again</button>
    </Overlay>
  );
}
