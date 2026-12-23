// What the Spartan adds to the screen beyond himself: thrown javelins and his gauges.
import { FURY_NEEDS } from "./combos";
import Javelin from "./equipment/Javelin";
import { EQUIPMENT, LOOSE } from "./equipment";

// Javelins flying or standing where they struck. ground: screen height of world level 0.
export function ThrownJavelins({ flying, camera, ground }) {
  return flying.map((j) => (
    <g
      key={j.id} opacity={Math.min(1, 6 - j.stuck)}
      transform={`translate(${j.x - camera} ${ground - j.y}) rotate(${(Math.atan2(-j.vy, j.vx) * 180) / Math.PI}) scale(0.75)`}
    >
      <Javelin />
    </g>
  ));
}

export function PowerGauge({ warrior }) {
  return (
    <div className="gauge">
      <div className="bar" role="meter" aria-label="Power" aria-valuenow={Math.round(warrior.power * 100)}>
        <i style={{ width: `${warrior.power * 100}%` }} />
      </div>
      <span>{warrior.run > 0.5 ? "RUN" : "WALK"}</span>
      <span aria-label={`${warrior.javelins} javelins`}>
        {Array.from({ length: EQUIPMENT.javelin.carry }, (_, n) => <b key={n} className={n < warrior.javelins ? "full" : ""} />)}
      </span>
      <span className={warrior.fury >= FURY_NEEDS ? "fury ready" : "fury"} aria-label={`Fury ${warrior.fury} of ${FURY_NEEDS}`}>
        {Array.from({ length: FURY_NEEDS }, (_, n) => <s key={n} className={n < warrior.fury ? "full" : ""} />)}
        {warrior.fury >= FURY_NEEDS && " FURY!"}
      </span>
      {warrior.dropped.length > 0 && <em>Lost: {warrior.dropped.map((d) => LOOSE[d.kind].name).join(", ")}</em>}
    </div>
  );
}
