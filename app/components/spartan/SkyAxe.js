// The Axe of Zeus while it is out of his hands in the finisher: spinning down from the
// corner, then standing in the Warlord's chest. ground: screen height of world level 0.
import ZeusAxe from "./equipment/ZeusAxe";
import { SCALE, sceneAt } from "./zeus";

export default function SkyAxe({ action, camera, ground }) {
  const { axe } = sceneAt(action);
  if (!axe) return null;
  return (
    <g transform={`translate(${axe.x - camera} ${ground - axe.y}) scale(${SCALE * action.dir} ${SCALE}) rotate(${axe.angle})`} strokeLinecap="round">
      <ZeusAxe />
    </g>
  );
}
