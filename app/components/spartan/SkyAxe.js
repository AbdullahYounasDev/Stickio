// The Axe of Zeus while it is out of his hand in the finisher: falling, then standing in
// the Warlord's chest. ground: screen height of world level 0.
import ZeusAxe from "./equipment/ZeusAxe";
import { ZEUS_LENGTH } from "./weapons";
import { axeInFoe, depthOf, ZEUS } from "./zeus";

const TILT = 62; // degrees from upright: the head down into him, the haft up towards the hero

export default function SkyAxe({ action, camera, ground }) {
  const { t, dir, mark, floor, stand } = action;
  const flying = t >= ZEUS.hurl && t < ZEUS.hit;
  if (!flying && !axeInFoe(t)) return null;
  // where its head ends up, and the way it points
  const deep = depthOf(t);
  const lean = (TILT * Math.PI) / 180;
  const length = (ZEUS_LENGTH + 4) * 0.75;
  const head = { x: mark - dir * 8 + dir * deep, y: floor + 104 - deep * 0.5 };
  // the grip is back along the haft from the head
  let x = head.x - dir * Math.sin(lean) * length, y = head.y + Math.cos(lean) * length;
  let turn = dir * (180 - TILT);
  if (flying) {
    const u = (t - ZEUS.hurl) / (ZEUS.hit - ZEUS.hurl);
    const from = { x: stand - dir * 20, y: floor + ZEUS.high * 0.75 };
    x = from.x + (x - from.x) * u;
    y = from.y + (y - from.y) * u;
    turn += dir * (1 - u) * -300;
  }
  return (
    <g transform={`translate(${x - camera} ${ground - y}) rotate(${turn}) scale(0.75)`} strokeLinecap="round">
      <ZeusAxe />
    </g>
  );
}
