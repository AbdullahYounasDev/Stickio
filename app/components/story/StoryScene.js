// What a mission puts in the world besides the fighters: houses alight, tents, the prisoner
// cart, the bridge, Lyra and their arrows, and what guards can see.
import { GOLD, INK, LEATHER, SKIN } from "../enemies/Looks";
import { surface } from "../level";
import { CART_HITS } from "./mission";

const Flame = ({ x, y, size, time, n }) => {
  const sway = Math.sin(time * 9 + n * 2) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${size * (1 + Math.sin(time * 13 + n) * 0.12)})`}>
      <path d={`M-16 0 Q-22 -22 ${sway} -48 Q20 -22 16 0 Z`} fill="#ff7a1f" />
      <path d={`M-9 0 Q-11 -14 ${sway * 0.6} -28 Q12 -12 9 0 Z`} fill="#ffd35a" />
    </g>
  );
};

const ART = {
  hut: ({ time, n }) => (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
      <path d="M-80 0 V-90 H80 V0 Z" fill="#4a3526" />
      <path d="M-96 -86 L0 -160 L96 -86 Z" fill="#2e1d14" />
      <path d="M-18 0 V-52 H18 V0 Z M36 -66 H62 V-40 H36 Z" fill="#ff9a2a" />
      <g stroke="none">
        <Flame x={-50} y={-116} size={1.2} time={time} n={n} />
        <Flame x={12} y={-150} size={1.6} time={time} n={n + 1} />
        <Flame x={60} y={-108} size={1} time={time} n={n + 2} />
      </g>
    </g>
  ),
  road: () => (
    <g stroke={INK} strokeWidth="3" fill={LEATHER}>
      <path d="M-5 0 V-120 H5 V0 Z" />
      <path d="M-6 -116 H54 L70 -101 L54 -86 H-6 Z" fill={GOLD} />
    </g>
  ),
  wreck: () => (
    <g stroke={INK} strokeWidth="3" fill="#5c4330">
      <path d="M-50 0 L-34 -30 L40 -18 L52 0 Z" />
      <circle cx="30" cy="-16" r="16" fill="none" />
      <path d="M-20 -30 L-8 -58 L4 -30" fill="#8a6428" />
    </g>
  ),
  fire: ({ time }) => (
    <g>
      <path d="M-24 0 L20 -12 M24 0 L-20 -12" stroke={LEATHER} strokeWidth="9" strokeLinecap="round" />
      <circle cy="-20" r="52" fill="#ff9a2a" opacity={0.14 + Math.sin(time * 7) * 0.03} />
      <Flame x={0} y={-6} size={0.9} time={time} n={3} />
    </g>
  ),
  tent: () => (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
      <path d="M-90 0 L0 -118 L90 0 Z" fill="#7a5a3c" />
      <path d="M-22 0 L0 -66 L22 0 Z" fill="#1c120b" />
      <path d="M0 -118 V-136 L26 -128 L0 -120" fill="#8d1f22" />
    </g>
  ),
  map: ({ time }) => (
    <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round" transform="scale(1.4)">
      <path d="M-26 0 V-34 M26 0 V-34" stroke={LEATHER} strokeWidth="7" />
      <path d="M-34 -34 H34 V-42 H-34 Z" fill="#8a6428" />
      <path d="M-20 -44 L20 -52 L22 -42 L-18 -36 Z" fill="#f0e2b8" />
      {/* an arrow bobbing over it: this is what he came for */}
      <path d={`M-9 ${-84 + Math.sin(time * 5) * 6} h18 l-9 14 Z`} fill={GOLD} />
    </g>
  ),
  cart: ({ time, story }) => {
    const open = story.cart.hits >= CART_HITS;
    return (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <path d="M-70 -34 H70 V-20 H-70 Z" fill="#6b4a2a" />
        <circle cx="-45" cy="-18" r="18" fill="#3d2816" />
        <circle cx="45" cy="-18" r="18" fill="#3d2816" />
        {!open && (
          <g transform="translate(0 -36)">
            <Friend time={time} sitting />
          </g>
        )}
        <path d="M-64 -34 V-128 H64 V-34" fill="none" strokeWidth="6" />
        {!open && [-44, -22, 0, 22, 44].map((x) => <path key={x} d={`M${x} -34 V-128`} stroke="#59616e" strokeWidth="5" />)}
        {!open && <path d="M50 -84 H70 V-62 H50 Z" fill={GOLD} transform={`rotate(${story.cart.hits * 14} 60 -73)`} />}
        {open && (
          <g transform="translate(-110 0)">
            <Friend time={time} />
          </g>
        )}
      </g>
    );
  },
  bridge: () => (
    <g stroke={INK} strokeWidth="3" fill="#6b4a2a">
      {[-260, -130, 0, 130, 260].map((x) => <path key={x} d={`M${x - 7} 0 V-78 H${x + 7} V0 Z`} />)}
      <path d="M-270 -68 Q-195 -46 -130 -68 Q-65 -46 0 -68 Q65 -46 130 -68 Q195 -46 270 -68" fill="none" stroke={LEATHER} strokeWidth="5" />
      <path d="M-280 -2 H280 V10 H-280 Z" />
    </g>
  ),
  lyra: ({ time }) => <Friend time={time} />,
};

// Lyra, the archer: a plain figure with a braid and a bow.
function Friend({ time, sitting }) {
  const drop = sitting ? 26 : 0;
  const breath = Math.sin(time * 3) * 1.5;
  return (
    <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={sitting ? "M0 -26 L20 -26 L22 0 M0 -26 L14 -20 L12 0" : "M0 -58 L-12 -30 L-14 0 M0 -58 L12 -30 L14 0"} stroke="#3d5236" strokeWidth="9" />
      <g transform={`translate(0 ${drop + breath})`}>
        <path d="M-10 -58 L-7 -102 H9 L11 -58 Z" fill="#4f6b3f" />
        <circle cx="2" cy="-117" r="13" fill={SKIN} />
        <path d="M-10 -122 Q2 -136 14 -122 M-10 -122 Q-20 -102 -14 -82" stroke="#5a2e14" strokeWidth="6" />
        <circle cx="8" cy="-118" r="1.6" fill={INK} />
        {!sitting && (
          <g>
            <path d="M2 -96 L22 -88 L34 -94" stroke={SKIN} strokeWidth="7" />
            <path d="M32 -130 Q54 -94 32 -58" stroke="#8a6428" strokeWidth="5" />
            <path d="M32 -130 L32 -58" stroke="#f0e2b8" strokeWidth="1.5" />
          </g>
        )}
      </g>
    </g>
  );
}

// Drawn behind the fighters.
export default function StoryScene({ story, foes, camera, ground, time }) {
  return (
    <g>
      {story.props.map((p) => {
        const Art = ART[p.type];
        return (
          <g key={`${p.type}${p.x}`} transform={`translate(${p.x - camera} ${ground - surface(p.x)})`}>
            <Art time={time} n={p.n ?? 0} story={story} />
          </g>
        );
      })}
      {/* where a watcher is looking */}
      {foes.filter((f) => f.idle === "watch" && f.state !== "dead").map((f) => (
        <path key={f.id} transform={`translate(${f.x - camera} ${ground - f.y}) scale(${f.dir} 1)`} d="M14 -105 L270 -150 L270 0 Z" fill={f.seenFor ? "#ff5a3a" : "#ffe9a0"} opacity={f.seenFor ? 0.3 : 0.16} />
      ))}
      {story.arrows?.map((a) => (
        <g key={a.id} transform={`translate(${a.x - camera} ${ground - a.y})`} stroke={LEATHER} strokeWidth="3" strokeLinecap="round">
          <path d="M-30 0 H14" />
          <path d="M14 0 l-9 -5 M14 0 l-9 5 M-30 0 l-7 -6 M-30 0 l-7 6" stroke="#f0e2b8" />
        </g>
      ))}
    </g>
  );
}

// Over their heads: asleep, or growing suspicious.
export function StoryMarks({ foes, camera, ground, time }) {
  return (
    <g fontFamily="Georgia, serif" fontWeight="bold" textAnchor="middle" paintOrder="stroke" stroke="#1c0704" strokeWidth="5">
      {foes.filter((f) => f.idle && f.state !== "dead").map((f) => (
        <g key={f.id} transform={`translate(${f.x - camera} ${ground - f.y})`}>
          {f.idle === "sleep" ? (
            <text y={-56 - Math.sin(time * 2) * 6} fontSize="26" fill="#cfe4ff">z z z</text>
          ) : (
            <g transform="translate(0 -168)">
              {f.seenFor > 0 ? (
                <g>
                  <text fontSize="34" fill="#ffb02a">?</text>
                  <rect x="-24" y="8" width={48 * Math.min(1, f.seenFor / 0.8)} height="6" rx="3" fill="#ff5a3a" stroke="none" />
                </g>
              ) : (
                <path d={f.dir > 0 ? "M-8 -10 L12 0 L-8 10 Z" : "M8 -10 L-12 0 L8 10 Z"} fill="#ffe9a0" />
              )}
            </g>
          )}
        </g>
      ))}
    </g>
  );
}
