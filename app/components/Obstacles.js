// Things on the path; the sizes match what the man bumps into.
import { LAND } from "./sparta";

const bricks = (l, t, w, h, a, b, line) => {
  const rows = Math.max(2, Math.round(h / 18));
  return (
    <g stroke={line} strokeWidth="2">
      {Array.from({ length: rows }, (_, n) => (
        <g key={n}>
          <rect x={l} y={t + (n * h) / rows} width={w} height={h / rows} fill={n % 2 ? b : a} />
          <path d={`M${l + w * (n % 2 ? 0.33 : 0.62)} ${t + (n * h) / rows} v${h / rows}`} />
        </g>
      ))}
    </g>
  );
};

// Each drawing fills the box: left l, top t, width w, height h.
const LOOKS = {
  // a fallen drum of a column
  small: (l, t, w, h) => (
    <g stroke="#8d816a" strokeWidth="2">
      <rect x={l} y={t} width={w} height={h} rx="6" fill="#e8e0cf" />
      {[0.2, 0.4, 0.6, 0.8].map((at) => <path key={at} d={`M${l + w * at} ${t + 3} v${h - 6}`} />)}
      <rect x={l - 3} y={t} width="8" height={h} fill="#d3c8b2" />
    </g>
  ),
  // a great oil jar
  medium: (l, t, w, h) => (
    <g fill="#c0653a" stroke="#52250f" strokeWidth="2">
      <path d={`M${l + w * 0.3} ${t + 6} C${l - 10} ${t + h * 0.3} ${l} ${t + h * 0.8} ${l + w * 0.34} ${t + h} H${l + w * 0.66} C${l + w} ${t + h * 0.8} ${l + w + 10} ${t + h * 0.3} ${l + w * 0.7} ${t + 6} Z`} />
      <path d={`M${l + w * 0.3} ${t + 8} q-18 0 -10 18 M${l + w * 0.7} ${t + 8} q18 0 10 18`} fill="none" strokeWidth="4" />
      <rect x={l + w * 0.22} y={t} width={w * 0.56} height="8" rx="3" />
      <path d={`M${l + 4} ${t + h * 0.48} H${l + w - 4}`} stroke="#2a1006" strokeWidth="7" />
    </g>
  ),
  // a wall with shields hung on it
  big: (l, t, w, h) => (
    <g>
      <rect x={l} y={t} width={w} height={h} fill="#6d5a44" />
      <path d={`M${l} ${t + 2} H${l + w}`} stroke="#c89a4a" strokeWidth="5" />
      {[0.24, 0.76].map((at) => (
        <g key={at}>
          <circle cx={l + w * at} cy={t + h / 2 + 2} r={h * 0.42} fill="#c89a4a" stroke="#5e431c" strokeWidth="3" />
          <path d={`M${l + w * at - 9} ${t + h * 0.72} L${l + w * at} ${t + h * 0.3} L${l + w * at + 9} ${t + h * 0.72}`} fill="none" stroke="#9c2a22" strokeWidth="5" />
        </g>
      ))}
    </g>
  ),
};

// Something to stand on. (x, y) is the left end of its base.
export function Block({ look, x, y, width, height }) {
  if (look === "step") return bricks(x, y - height, width, height, ...LAND.stone);
  return LOOKS[look](x, y - height, width, height);
}

// A row of spears hanging from a bar, to crouch under. (x, y) is the left end of its underside.
export function Barrier({ x, y, width }) {
  const bar = "#7a4b2c";
  const dots = Array.from({ length: Math.floor((width - 12) / 19) + 1 }, (_, n) => x + 8 + n * 19);
  return (
    <g>
      <path d={`M${x + 14} ${y - 30} V-500 M${x + width - 14} ${y - 30} V-500`} stroke="#4a3524" strokeWidth="4" />
      <rect x={x} y={y - 46} width={width} height="14" fill={bar} stroke="#14100c" strokeWidth="2" />
      {dots.map((at) => (
        <g key={at}>
          <path d={`M${at + 2} ${y - 32} V${y - 14}`} stroke={bar} strokeWidth="5" />
          <path d={`M${at - 4} ${y - 15} L${at + 2} ${y} L${at + 8} ${y - 15} Z`} fill="#e0b45a" stroke="#14100c" />
        </g>
      ))}
    </g>
  );
}
