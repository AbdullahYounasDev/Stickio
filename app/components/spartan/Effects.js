// What the Spartan adds to the screen beyond himself: thrown javelins and his gauges.
import { WEAPONS, weaponOf } from "./weapons";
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

// filling: it is coming back by itself, and glows to show it.
function Bar({ name, value, kind, filling }) {
  return (
    <span className="meter">
      <small>{name}</small>
      <span className={`bar ${kind}${filling ? " filling" : ""}`} role="meter" aria-label={name} aria-valuenow={Math.round(value)}>
        <i style={{ width: `${value}%` }} />
      </span>
    </span>
  );
}

export function PowerGauge({ warrior, kills, level }) {
  const broken = warrior.dropped.some((d) => d.broken);
  const lostName = (d) => (d.kind === "sword" ? (WEAPONS[d.weapon] ?? WEAPONS.sword).lost : LOOSE[d.kind].name);
  return (
    <div className="gauge">
      {/* on a line of its own at the top, so that it never wraps into the others */}
      <span className="weapon">{weaponOf(warrior).name}</span>
      <Bar name="Health" kind="health" value={warrior.health} filling={warrior.mending} />
      <Bar name="Shield" kind={weaponOf(warrior).noShield ? "guard away" : "guard"} value={weaponOf(warrior).aegis ? (warrior.thrown ? 0 : 100) : broken ? 0 : warrior.shield} />
      <Bar name="Stamina" kind="stamina" value={warrior.power * 100} />
      <span>{warrior.run > 0.5 ? "RUN" : "WALK"}</span>
      <span aria-label={`${warrior.javelins} javelins`}>
        {Array.from({ length: EQUIPMENT.javelin.carry }, (_, n) => <b key={n} className={n < warrior.javelins ? "full" : ""} />)}
      </span>
      <span className={warrior.fury >= FURY_NEEDS ? "fury ready" : "fury"} aria-label={`Fury ${warrior.fury} of ${FURY_NEEDS}`}>
        {Array.from({ length: FURY_NEEDS }, (_, n) => <s key={n} className={n < warrior.fury ? "full" : ""} />)}
        {warrior.fury >= FURY_NEEDS && " FURY!"}
      </span>
      <span>Level {level} · Defeated {kills}</span>
      {warrior.dropped.length > 0 && <em>{warrior.dropped.map((d) => (d.broken ? "shield broken" : `lost ${lostName(d)}`)).join(", ")}</em>}
    </div>
  );
}
