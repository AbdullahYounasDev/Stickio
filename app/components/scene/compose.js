// Everything that stands on the land at one moment, as SVG elements for scene/paintTree.js.
import RoadObstacles from "../backdrop/Obstacles";
import { GROUND } from "../backdrop/paint";
import { viewOf } from "../camera/zoom";
import BattleScene from "../enemies/BattleScene";
import Spears from "../enemies/Spears";
import { makePose } from "../pose";
import { Weather } from "../Scenery";
import { SWORD } from "../spartan/combos";
import { ThrownJavelins } from "../spartan/Effects";
import { DroppedItems, Stones } from "../spartan/Items";
import { knockPose } from "../spartan/knock";
import { spartanPose, STANCE } from "../spartan/moves";
import Spartan from "../spartan/Spartan";
import FoundScene, { FoundNames } from "../spartan/FoundScene";
import ThrownWeapon from "../spartan/Thrown";
import { handOf } from "../spartan/catch";
import SkyAxe from "../spartan/SkyAxe";
import { SCALE } from "../spartan/zeus";
import { unseen, ZEUS, zeusFigure } from "../spartan/zeus";
import ZeusCharge, { ZeusLight } from "../spartan/ZeusCharge";
import ZeusBlood from "../spartan/ZeusBlood";
import { Loose } from "../enemies/GoreScene";
import { SCENES } from "../spartan/combos";
import { CometFlame, Phalanx, SkySword, ThrownSpear } from "../spartan/Ultimates";

export { SCALE };

// man: the game's state. width: how wide the scene is at zoom 1.
export function composeScene(man, width) {
  // Each foot rests on the ground beneath it.
  const forward = Math.sign(man.facing || 1);
  const { pose: stance, height } = makePose({ ...man, spread: STANCE }, {
    right: (man.feet.right - man.drawY) / SCALE,
    left: (man.feet.left - man.drawY) / SCALE,
  });
  const stood = spartanPose(stance, { ...man, height });
  // the Axe of Zeus's finisher places him itself, wherever in the sky that is
  const sky = man.warrior.action?.name === "zeus" && man.warrior.action.t >= ZEUS.sky ? zeusFigure(man.warrior.action, stance, stood.gear, height) : null;
  const gear = sky?.gear ?? stood.gear;
  const thrown = man.warrior.knock && !man.warrior.dead ? knockPose(man.warrior.knock, stood.pose) : null;
  const pose = sky?.pose ?? thrown?.pose ?? stood.pose;

  const view = viewOf(man.zoom ?? 1, width, GROUND);
  const camera = man.camera ?? man.x - view.width / 2;
  const ground = GROUND + man.lift;
  const x = (sky?.x ?? man.x) + (gear?.slide ?? 0) - camera; // where the man is on screen
  const pelvisY = sky ? ground - sky.y : ground - man.drawY - (height + 6 + (gear?.hop ?? 0) - (thrown?.sink ?? 0) - (gear?.sink ?? 0)) * SCALE;
  let turn = forward * Math.max(0.85, Math.abs(man.facing)); // turning, without going paper thin
  turn *= 1 - 0.16 * (gear?.twist ?? 0); // shoulders turned away as he coils
  // A spinning slash turns him right round.
  const spin = gear?.spin ?? 1;
  if (spin !== 1) turn *= (spin < 0 ? -1 : 1) * Math.max(0.55, Math.abs(spin));

  // The ground shakes under a slam, and the Warlord shakes it too.
  const impact = man.warrior.impact;
  const slam = impact?.big && impact.t < 0.45 ? (1 - impact.t / 0.45) * 9 : 0;
  const shake = Math.max(slam, man.war.quake * 16);
  const jolt = shake ? [Math.sin(man.time * 95) * shake, Math.cos(man.time * 80) * shake] : [0, 0];

  // where his hammer hand is, in the world: the hammer comes to it, and nowhere else
  const [hx, hy] = handOf(pose);
  const hand = { x: camera + x + SCALE * turn * hx, y: ground - pelvisY - SCALE * hy, angle: gear?.angle ?? 0, dir: Math.sign(turn) };
  const flash = gear?.catching && gear.catching.u < 0.22 ? 1 - gear.catching.u / 0.22 : 0;

  const move = man.warrior.action?.name === "sword" ? man.warrior.action.move : null;
  const through = move ? man.warrior.action.t / SWORD[move].time : 0;
  const charging = move === "comet" && through > 0.16 && through < 0.66;
  // the wheel and the comet leave copies of him hanging in the air behind
  // the twins leave fading copies of him too: fewer on a phone
  const storm = man.warrior.weapon === "twins" && ["slice", "cross", "flurry", "rush"].includes(move) && through > 0.1 && through < 0.85;
  // Thousand Cuts: he flashes from one to the next, leaving himself behind
  const cuts = man.war.cuts;
  const flashes = cuts && cuts.at < 0.66 && Math.abs(cuts.to - cuts.from) > 1 ? cuts : null;
  const echoes = flashes ? [] : storm ? (man.lite ? [1.4] : [2.6, 1.7, 0.8]) : !man.lite && (charging || (move === "wheel" && through > 0.12 && through < 0.8)) ? [4, 3, 2, 1] : [];

  const hero = (
    <g transform={`translate(${x} ${pelvisY}) scale(${SCALE * turn} ${SCALE}) rotate(${thrown ? thrown.roll : gear?.roll ?? 0} 0 -30)`}>
      <Spartan pose={pose} gear={gear} time={man.time} wind={spin === 1 ? Math.max(man.pace * (0.45 + 0.55 * man.run), gear?.snap ?? 0) : 1} facingLeft={turn < 0} />
    </g>
  );

  // gone in a flash, until he comes down again
  const gone = man.warrior.action?.name === "zeus" && unseen(man.warrior.action.t);

  // In the sky finisher the world goes dark; he, his axe and the blood do not.
  const scene = man.warrior.action?.name === "zeus" ? man.warrior.action : null;
  const night = scene ? (man.calm ? 0.42 * Math.min(1, scene.t / 0.8, (ZEUS.time - scene.t) / 0.8) : 0.62 * Math.min(1, scene.t / 0.2, (ZEUS.time - scene.t) / 0.4)) : 0;

  const art = (
    <g>
      <RoadObstacles camera={camera} width={view.width} lift={man.lift} />
      <FoundScene gear={man.war.gear} camera={camera} width={view.width} ground={ground} time={man.time} />
      <BattleScene war={man.war} camera={camera} width={view.width} ground={ground} time={man.time} quiet={Boolean(scene)} />
      {man.war.charge && <Phalanx suit={man.warrior.suit} charge={man.war.charge} camera={camera} ground={ground} time={man.time} scale={SCALE} lite={man.lite} />}
      {echoes.map((n) => <g key={n} transform={`translate(${-forward * n * (charging ? 85 : storm ? 24 : 40)} 0)`} opacity={storm ? 0.34 - n * 0.09 : 0.5 - n * 0.09}>{hero}</g>)}
      {/* the world goes dark around him; he does not */}
      {cuts && <rect x="-200" y={view.top - 200} width={view.width + 400} height="2400" fill="#14061c" opacity={0.68 * Math.max(0, Math.min(1, (cuts.at - 0.11) * 12, (1 - cuts.at) * 7))} />}
      {flashes && (man.lite ? [1] : [1, 2, 3]).map((n) => <g key={`f${n}`} transform={`translate(${flashes.offset - Math.sign(flashes.to - flashes.from) * Math.min(n * 48, Math.abs(flashes.offset - flashes.from))} 0)`} opacity={0.45 - n * 0.1}>{hero}</g>)}
      {night > 0 && <rect x="-200" y={view.top - 200} width={view.width + 400} height="2400" fill="#0c0516" opacity={night} />}
      {scene && <ZeusLight action={scene} camera={camera} ground={ground} top={view.top} time={man.time} calm={man.calm} />}
      {charging && <g transform={`translate(${x} ${pelvisY - 40}) scale(${forward} 1)`}><CometFlame time={man.time} /></g>}
      {gone ? null : cuts ? <g transform={`translate(${cuts.offset} 0)`}>{hero}</g> : hero}
      {sky && <SkyAxe action={man.warrior.action} camera={camera} ground={ground} />}
      {sky?.gear.charged && <ZeusCharge figure={sky} x={x} y={pelvisY} turn={turn} time={man.time} calm={man.calm} />}
      {scene && <Loose debris={[]} blood={man.war.blood} camera={camera} ground={ground} bright />}
      {scene && <ZeusBlood action={scene} camera={camera} ground={ground} lite={man.lite} calm={man.calm} />}
      {man.warrior.annoyed > 0 && !man.warrior.dead && (
        <g transform={`translate(${x + forward * 26} ${pelvisY - 98}) scale(${1 + Math.sin(man.time * 20) * 0.14})`} fill="none" strokeLinecap="round">
          <path d="M-10 -3 Q-3 -3 -3 -10 M3 -10 Q3 -3 10 -3 M10 3 Q3 3 3 10 M-3 10 Q-3 3 -10 3" stroke="#3a0a08" strokeWidth="6" />
          <path d="M-10 -3 Q-3 -3 -3 -10 M3 -10 Q3 -3 10 -3 M10 3 Q3 3 3 10 M-3 10 Q-3 3 -10 3" stroke="#ff4a3a" strokeWidth="3" />
        </g>
      )}
      {/* those that have found him are drawn over him */}
      <Spears spears={man.war.spears.filter((s) => s.in)} camera={camera} ground={ground} />
      <Stones broken={man.war.broken} camera={camera} width={view.width} ground={ground} />
      <DroppedItems suit={man.warrior.suit} dropped={man.warrior.dropped} javelins={man.warrior.javelins} camera={camera} ground={ground} time={man.time} />
      {!SCENES.has(man.warrior.action?.name) && !man.warrior.dead && <FoundNames at={man.x} gear={man.war.gear} taking={man.warrior.taking} camera={camera} width={view.width} ground={ground} lesson={man.lesson} time={man.time} />}
      {man.war.wrath && <ThrownSpear wrath={man.war.wrath} camera={camera} ground={ground} />}
      {man.war.sky && <SkySword sky={man.war.sky} camera={camera} ground={ground} />}
      <ThrownWeapon thrown={man.warrior.thrown} camera={camera} ground={ground} time={man.time} hand={hand} />
      {/* his open hand glows as he calls it, and flashes as it lands there */}
      {(gear?.calling > 0 || flash > 0) && (
        <g transform={`translate(${hand.x - camera} ${ground - hand.y})`}>
          {gear.calling > 0 && (
            <>
              <circle r={15 + Math.sin(man.time * 22) * 2.5} fill="#ffb03a" opacity={0.4 * gear.calling} />
              <circle r="7" fill="#ffe9a8" opacity={0.75 * gear.calling} />
            </>
          )}
          {flash > 0 && (
            <>
              <circle r={(gear.catching.great ? 52 : 30) * (1.4 - flash * 0.4)} fill="#ffd35a" opacity={(man.calm ? 0.2 : 0.55) * flash} />
              <circle r={gear.catching.great ? 20 : 12} fill="#fff6d8" opacity={(man.calm ? 0.35 : 0.9) * flash} />
            </>
          )}
        </g>
      )}
      <ThrownJavelins flying={man.warrior.flying} camera={camera} ground={ground} />
      <Weather lite={man.lite} width={view.width} top={view.top} time={man.time} camera={camera} />
    </g>
  );

  return { view, camera, art, jolt };
}
