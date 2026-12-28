// A thumb wheel, as in shooting games. It stands in for the arrow keys: sideways walks,
// pushed right to the edge runs, up jumps, down sits. It appears where the thumb lands.
import { useEffect, useRef, useState } from "react";
import { useClaimTouch } from "./useClaimTouch";

const KEYS = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Power"];
const WALK = 0.28, JUMP = -0.55, SIT = 0.62, RUN = 0.9; // how far to push, as a share of the reach

export default function Joystick({ keys, hinted }) {
  const zone = useRef(null);
  const base = useRef(null);
  const thumb = useRef(null); // the finger working the wheel, and where its centre is
  const [stick, setStick] = useState({ x: 0, y: 0, at: null, run: false });
  useClaimTouch(zone);

  const hold = (on) => KEYS.forEach((key) => (on.includes(key) ? keys.add(key) : keys.delete(key)));

  const move = (e) => {
    if (e.pointerId !== thumb.current?.id) return;
    const { cx, cy, reach } = thumb.current;
    let x = (e.clientX - cx) / reach, y = (e.clientY - cy) / reach;
    const far = Math.hypot(x, y);
    if (far > 1) [x, y] = [x / far, y / far];
    const run = Math.abs(x) > RUN;
    hold([x < -WALK && "ArrowLeft", x > WALK && "ArrowRight", y < JUMP && "ArrowUp", y > SIT && "ArrowDown", run && "Power"]);
    setStick((s) => ({ ...s, x: x * reach, y: y * reach, run }));
  };

  const press = (e) => {
    if (thumb.current) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const half = base.current.offsetWidth / 2;
    const area = zone.current.getBoundingClientRect();
    // the wheel comes to the thumb, but stays whole on the screen
    const cx = Math.max(area.left + half + 8, Math.min(area.right - half, e.clientX));
    const cy = Math.max(area.top + half, Math.min(area.bottom - half - 8, e.clientY));
    thumb.current = { id: e.pointerId, cx, cy, reach: half * 0.72 };
    setStick({ x: 0, y: 0, run: false, at: { left: cx - area.left - half, top: cy - area.top - half } });
    move(e);
  };

  const release = (e) => {
    if (e.pointerId !== thumb.current?.id) return;
    thumb.current = null;
    hold([]);
    setStick({ x: 0, y: 0, at: null, run: false });
  };

  useEffect(() => () => { KEYS.forEach((key) => keys.delete(key)); }, [keys]);

  return (
    <div
      ref={zone} className={hinted ? "stick-zone hinted" : "stick-zone"} aria-label="Movement wheel"
      onPointerDown={press} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div ref={base} className={`stick${stick.at ? " held" : ""}${stick.run ? " run" : ""}`} style={stick.at ? { left: stick.at.left, top: stick.at.top, bottom: "auto" } : undefined}>
        <svg viewBox="-50 -50 100 100" aria-hidden="true">
          <path d="M-7 -38 L0 -45 L7 -38 M-7 38 L0 45 L7 38 M-38 -7 L-45 0 L-38 7 M38 -7 L45 0 L38 7" />
        </svg>
        <i style={{ transform: `translate(${stick.x}px, ${stick.y}px)` }}>{stick.run ? "RUN" : ""}</i>
      </div>
    </div>
  );
}
