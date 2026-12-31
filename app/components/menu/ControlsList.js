// What every key and button does.
import Overlay from "./Overlay";

const CONTROLS = [
  ["Walk", "← →", "Wheel sideways"],
  ["Run", "Shift", "Wheel to the edge"],
  ["Jump", "↑", "Wheel up"],
  ["Sit", "↓", "Wheel down"],
  ["Sword", "A", "Sword button"],
  ["Javelin", "S", "Javelin button"],
  ["Shield", "D", "Shield button"],
  ["Kick", "F", "Boot button"],
  ["Step back (Twin Blades)", "D", "Shield button"],
  ["Take a weapon", "Hold ↓ over it", "Wheel down over it"],
  ["Pause", "P or Esc", "Pause button"],
  ["Hide the game", "B", "—"],
];

export default function ControlsList({ onBack }) {
  return (
    <Overlay title="Controls">
      <table>
        <thead><tr><th /><th>Keyboard</th><th>Touch</th></tr></thead>
        <tbody>
          {CONTROLS.map(([name, key, touch]) => <tr key={name}><th>{name}</th><td>{key}</td><td>{touch}</td></tr>)}
        </tbody>
      </table>
      <button autoFocus onClick={onBack}>Back</button>
    </Overlay>
  );
}
