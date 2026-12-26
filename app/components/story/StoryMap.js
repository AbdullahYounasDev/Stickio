// The road of Chapter 1: five missions, each opened by winning the one before.
import { useEffect, useState } from "react";
import { CHAPTER, MISSIONS } from "./chapter1";
import { readStars } from "./progress";

const LATER = ["The Forest Fort", "The Desert City", "The Frozen Pass", "The Sea Fortress", "The Black Castle"];

export const Stars = ({ won }) => (
  <span className="stars" role="img" aria-label={`${won} of 3 stars`}>
    {[0, 1, 2].map((n) => <i key={n} className={n < won ? "won" : ""}>★</i>)}
  </span>
);

export default function StoryMap({ onPlay, onBack }) {
  const [stars, setStars] = useState({});
  const [chosen, setChosen] = useState(null);
  useEffect(() => setStars(readStars()), []);
  useEffect(() => {
    const close = (e) => e.key === "Escape" && (chosen ? setChosen(null) : onBack());
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [chosen, onBack]);

  return (
    <div className="select story">
      <h1>THE LAST SHIELD</h1>
      <p>Chapter {CHAPTER.number}: {CHAPTER.title}</p>
      <ol className="road">
        {MISSIONS.map((mission, n) => {
          const open = n === 0 || stars[MISSIONS[n - 1].id] > 0;
          return (
            <li key={mission.id}>
              <button disabled={!open} onClick={() => setChosen(mission)}>
                <b>{open ? n + 1 : "🔒"}</b>
                <span>{mission.name}</span>
                <Stars won={stars[mission.id] ?? 0} />
              </button>
            </li>
          );
        })}
      </ol>
      <p className="later">Still to come: {LATER.join(" · ")}</p>
      <button className="options" onClick={onBack}>Back</button>
      {chosen && (
        <div className="overlay">
          <div className="panel tale" role="dialog" aria-modal="true" aria-label={chosen.name}>
            <h2>{chosen.name}</h2>
            {chosen.story.map((line) => <p key={line}>{line}</p>)}
            <p className="goal">{chosen.goal}</p>
            <button autoFocus onClick={() => onPlay(chosen)}>Start</button>
            <button onClick={() => setChosen(null)}>Back</button>
          </div>
        </div>
      )}
    </div>
  );
}
