import { HERO } from "./characters";
import { SKELETON } from "./skeleton";

// One joint: rotate here, draw the bone, then place the child joints at its end.
// Because the groups are nested, children follow their parent automatically.
function Joint({ joint, pose, worn, look }) {
  const { name, angle, length, width, radius, behind, children = [] } = joint;
  const rotation = pose[name] ?? angle;

  const place = (list) => (
    <g transform={`translate(0 ${length})`}>
      {list.map((child) => (
        <Joint key={child.name} joint={child} pose={pose} worn={worn} look={look} />
      ))}
    </g>
  );

  return (
    <g id={name} transform={`rotate(${rotation})`} color={behind ? look.far : undefined}>
      {place(children.filter((child) => child.behind))}
      {name === "spine" && worn.back}
      {radius ? (
        <circle cy={length} r={radius} fill="currentColor" stroke="none" />
      ) : (
        <line y2={length} stroke="currentColor" strokeWidth={width * look.bulk} />
      )}
      {name === "head" && worn.head}
      {name === "spine" && worn.torso}
      {name === "spine" && worn.neck}
      {place(children.filter((child) => !child.behind))}
      {name === "rightWrist" && worn.hand}
      {name === "leftWrist" && worn.shield}
    </g>
  );
}

// Drawn around the pelvis at (0, 0), so it can be placed anywhere inside an SVG.
// pose: angles that override the defaults, e.g. { leftElbow: -90 }
// worn: gear for the head, torso, neck, back, front hand and far arm
// look: the colours and build of the hero
export default function StickMan({ pose = {}, worn = {}, look = HERO, id }) {
  return (
    <g id={id} color={look.body} strokeLinecap="round">
      {SKELETON.map((joint) => (
        <Joint key={joint.name} joint={joint} pose={pose} worn={worn} look={look} />
      ))}
    </g>
  );
}
