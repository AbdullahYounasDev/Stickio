// A javelin with a great man's head on its point. Drawn upright about the hand's grip.
import { gore } from "../goreSetting";
import Javelin from "../spartan/equipment/Javelin";
import { ChampionHead } from "./ChampionLooks";

// angle: how far the shaft leans, in degrees; the head stays nearly upright on it.
export default function Trophy({ angle = 0 }) {
  return (
    <g transform={`rotate(${angle})`}>
      <g transform="rotate(-90)"><Javelin /></g>
      {gore.blood && <g transform={`translate(0 -94) rotate(${-angle * 0.6}) scale(1.35)`}>
        <ChampionHead dead />
        <path d="M-6 20 q-2 14 1 22 M2 22 q3 10 0 17 M8 18 q4 12 2 24" fill="none" stroke="#8e1010" strokeWidth="2.6" strokeLinecap="round" />
      </g>}
    </g>
  );
}
