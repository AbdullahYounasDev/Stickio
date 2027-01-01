// Draws the blood, and the heads and swords that have been knocked loose. Rules in gore.js.
import { STAIN_LASTS } from "./gore";
import { gore } from "../goreSetting";
import { Axe, ChampionHead } from "./ChampionLooks";
import { Spear, SPEAR_OUTFIT, SpearmanHead, WickerShield } from "./SpearmanLooks";
import { Blade, Head, INK, LEATHER, outfitOf, SKIN, SKIN_FAR, WOUND } from "./Looks";
import { FOREARM, Stuck, UPPER_ARM } from "./Swordsman";

export function Stains({ stains, camera, ground }) {
  return gore.blood && stains.map((s, i) => (
    <ellipse key={i} cx={s.x - camera} cy={ground - s.y + 2} rx={s.r * 2.4} ry={s.r * 0.8} fill="#7a0d10" opacity={0.75 * Math.min(1, (STAIN_LASTS - s.t) / 3)} />
  ));
}

// With Blood off, a few of the drops of a hit are small gold sparks instead.
function Sparks({ drops, camera, ground }) {
  const soft = gore.calm;
  return drops.filter((d) => d.spark).map((d, i) => {
    const x = d.x - camera, y = ground - d.y, long = soft ? 0.018 : 0.045;
    return <line key={i} x1={x} y1={y} x2={x - d.vx * long} y2={y + d.vy * long} stroke={soft ? "#d9b25a" : i % 3 ? "#ffd35a" : "#fff1b8"} strokeWidth={soft ? d.r * 0.75 : d.r * 1.15} strokeLinecap="round" opacity={soft ? 0.6 : 1} />;
  });
}

// A severed arm, or just the forearm, still crooked at the elbow.
function Arm({ whole, near, seed, who }) {
  const skin = near ? SKIN : SKIN_FAR;
  const cloth = (who === "spearman" ? SPEAR_OUTFIT : outfitOf(seed))[near ? "tunic" : "far"];
  const path = whole ? `M0 ${-UPPER_ARM} L0 0 L14 ${FOREARM - 4}` : `M0 ${-FOREARM / 2} L0 ${FOREARM / 2}`;
  const end = whole ? [14, FOREARM - 4] : [0, FOREARM / 2];
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} stroke={INK} strokeWidth="16" />
      <path d={path} stroke={skin} strokeWidth="11" />
      <path d={whole ? `M0 ${-UPPER_ARM} L0 ${-UPPER_ARM / 2}` : `M0 ${-4} L0 ${14}`} stroke={whole ? cloth : LEATHER} strokeWidth="13" />
      <circle cx={end[0]} cy={end[1]} r="8" fill={skin} stroke={INK} strokeWidth="2.5" />
      <circle cy={whole ? -UPPER_ARM : -FOREARM / 2} r="6" fill={WOUND} />
    </g>
  );
}

// bright: to be seen in the dark of a finishing scene.
export function Loose({ debris, blood, camera, ground, bright = false }) {
  return (
    <g>
      {/* with Blood off nothing cut off is shown; what they drop still flies */}
      {debris.filter((d) => gore.blood || (d.kind !== "head" && d.kind !== "arm")).map((d) => (
        <g key={d.id} transform={`translate(${d.x - camera} ${ground - d.y}) rotate(${d.turn}) scale(${d.boss ? 1.03 : 0.75})`} opacity={Math.min(1, 9 - d.t)}>
          {d.kind === "head" && (
            <g transform={`scale(${-d.dir} 1)`}>
              <ellipse cy="20" rx="10" ry="5" fill={WOUND} stroke={INK} strokeWidth="1.5" />
              {d.boss ? <ChampionHead dead /> : d.who === "spearman" ? <SpearmanHead dead bare={d.bare} /> : <Head dead seed={d.seed} bare={d.bare} />}
              {d.spear !== undefined && <Stuck tilt={d.spear} />}
            </g>
          )}
          {d.kind === "arm" && <Arm whole={d.whole} near={d.near} seed={d.seed} who={d.who} />}
          {d.kind === "sword" && (d.boss ? <Axe /> : <Blade />)}
          {d.kind === "spear" && <Spear />}
          {d.kind === "hat" && (d.who === "spearman" ? <SpearmanHead hatOnly /> : <Head hatOnly seed={d.seed} />)}
          {d.kind === "wicker" && <WickerShield />}
        </g>
      ))}
      {!gore.blood && <Sparks drops={blood} camera={camera} ground={ground} />}
      {gore.blood && blood.map((d, i) => (
        // drawn as a short streak along the way it is flying
        <line key={i} x1={d.x - camera} y1={ground - d.y} x2={d.x - camera - d.vx * 0.018} y2={ground - d.y + d.vy * 0.018} stroke={bright ? "#ff2a2a" : "#a4161a"} strokeWidth={d.r * (bright ? 2.2 : 1.5)} strokeLinecap="round" />
      ))}
    </g>
  );
}
