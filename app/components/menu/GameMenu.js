// The menus that stop the game. screen: "pause", "settings", "controls", "restart" or "quit".
import ControlsList from "./ControlsList";
import Overlay, { Confirm } from "./Overlay";
import SettingsPanel from "./SettingsPanel";

export default function GameMenu({ screen, settings, onScreen, onBack, onRestart, onQuit }) {
  if (screen === "settings") return <SettingsPanel settings={settings} onBack={onBack} />;
  if (screen === "controls") return <ControlsList onBack={onBack} />;
  if (screen === "restart") return <Confirm title="Restart?" text="This journey's progress will be lost." yes="Restart" onYes={onRestart} onNo={onBack} />;
  if (screen === "quit") return <Confirm title="Leave the battle?" text="This journey's progress will be lost." yes="Main menu" onYes={onQuit} onNo={onBack} />;
  return (
    <Overlay title="Paused">
      <button autoFocus onClick={() => onScreen(null)}>Resume</button>
      <button onClick={() => onScreen("restart")}>Restart</button>
      <button onClick={() => onScreen("settings")}>Settings</button>
      <button onClick={() => onScreen("controls")}>Controls</button>
      <button onClick={() => onScreen("quit")}>Main menu</button>
    </Overlay>
  );
}
