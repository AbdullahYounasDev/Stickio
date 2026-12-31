// "How to beat them": pick a move and watch it played out, with the button that answers it
// lighting up at the moment it is pressed.
import { useEffect, useState } from "react";
import { GROUND } from "../../backdrop/paint";
import Warning from "../../enemies/Warning";
import { composeScene } from "../../scene/compose";
import { veil } from "../../hide";
import { LAND } from "../../sparta";
import { createDemo } from "./demo";
import { FOES } from "./lessons";

const LEAD = 0.7; // a moment to look before it begins
const BUTTONS = { Block: ["Shield", "D"], Strike: ["Sword", "A"], Throw: ["Javelin", "S"], Kick: ["Kick", "F"], ArrowDown: ["Sit", "↓"], jump: ["Jump", "↑"], away: ["Step away", "←"], toward: ["Step in", "→"] };
const DOING = { block: "Block it", jump: "Avoid it", duck: "Get under it", move: "Avoid it" };

// The stage: the lesson playing, over and over.
function Stage({ foe, lesson, slow }) {
  const [frame, setFrame] = useState(null);

  useEffect(() => {
    let demo, wait, pressed, camera, raf, last = performance.now(), owed = 0;
    const width = lesson.wide ? 900 : 660;
    const show = () => {
      // the camera stays between the two of them, gliding after
      const { x, war } = demo.man;
      const between = (x + (war.foes[0]?.x ?? x)) / 2 - width / 2;
      camera = camera === null ? between : camera + (between - camera) * 0.12;
      const { art, jolt } = composeScene(demo.scene(camera), width);
      setFrame({ art, jolt, width, ground: GROUND - demo.ground, pressed: [...pressed.keys()] });
    };
    const begin = () => {
      demo = createDemo(foe.kind, lesson);
      [wait, pressed, camera] = [LEAD, new Map(), null];
      demo.step(1 / 240); // stand them up, ready to be seen
      show();
    };
    const tick = (now) => {
      const real = Math.min((now - last) / 1000, 1 / 15);
      last = now;
      if (veil.on) {
        raf = requestAnimationFrame(tick);
        return;
      }
      if (wait > 0) wait -= real;
      else {
        // in small even steps, whatever the screen's rate
        owed += real * (slow ? 0.4 : 1);
        while (owed >= 1 / 60) {
          owed -= 1 / 60;
          const { keys, move, jumping } = demo.step(1 / 60);
          // a tap is kept lit long enough to be seen
          for (const [name, left] of pressed) left > 1 / 60 ? pressed.set(name, left - 1 / 60) : pressed.delete(name);
          for (const name of [...keys, jumping && "jump", move < 0 && "away", move > 0 && "toward"]) if (name) pressed.set(name, 0.25);
        }
        show();
        if (demo.time >= lesson.lasts) begin();
      }
      raf = requestAnimationFrame(tick);
    };
    begin();
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [foe, lesson, slow]);

  if (!frame) return <div className="stage" />;
  // how much is shown from the ground up: more when someone leaps high
  const high = lesson.tall ? 470 : 365;
  const top = frame.ground - high + 45;
  return (
    <div className="stage">
      <svg viewBox={`0 ${top} ${frame.width} ${high}`} preserveAspectRatio="xMidYMax meet" role="img" aria-label={`${lesson.name}: ${lesson.answer}`} style={{ background: `linear-gradient(${LAND.sky.join(", ")})` }}>
        <g transform={`translate(${frame.jolt[0]} ${frame.jolt[1]})`}>
          <rect x="-2000" y={frame.ground} width="6000" height="120" fill={LAND.soil} />
          <path d={`M-2000 ${frame.ground} H4000`} stroke={LAND.edge} strokeWidth="4" />
          {frame.art}
        </g>
      </svg>
      <div className="pressed" aria-hidden="true">
        {frame.pressed.map((name) => <span key={name}><kbd>{BUTTONS[name][1]}</kbd>{BUTTONS[name][0]}</span>)}
      </div>
    </div>
  );
}

export default function Guide({ onPractise, onBack }) {
  const [foe, setFoe] = useState(FOES[0]);
  const [lesson, setLesson] = useState(FOES[0].lessons[0]);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const close = (e) => e.key === "Escape" && onBack();
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [onBack]);

  const choose = (next) => {
    setFoe(next);
    setLesson(next.lessons[0]);
  };

  return (
    <div className="guide">
      <header>
        <button className="options" onClick={onBack}>Back</button>
        <nav aria-label="Enemy">
          {FOES.map((f) => <button key={f.kind} className="options" aria-pressed={f === foe} onClick={() => choose(f)}>{f.name}</button>)}
        </nav>
        <button className="options" aria-pressed={slow} onClick={() => setSlow(!slow)}>Slow</button>
      </header>
      <nav className="moves" aria-label="Move">
        {foe.lessons.map((l) => (
          <button key={l.id} aria-pressed={l === lesson} onClick={() => setLesson(l)}>
            {l.cue && <svg viewBox="-24 -24 48 48" aria-hidden="true"><Warning cue={l.cue} y={0} time={0} /></svg>}
            {l.name}
          </button>
        ))}
      </nav>
      <main>
        <Stage key={`${foe.kind}-${lesson.id}`} foe={foe} lesson={lesson} slow={slow} />
        <div className="lesson">
          <p><small>Watch for</small> {lesson.watch}</p>
          <p><small>{DOING[lesson.cue] ?? "Do this"}</small> <b>{lesson.answer}</b></p>
          <button className="options" onClick={() => onPractise(foe.kind)}>Practise against the {foe.name}</button>
        </div>
      </main>
    </div>
  );
}
