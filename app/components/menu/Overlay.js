// A panel over everything, with a title. The base of every menu.
export default function Overlay({ title, children }) {
  return (
    <div className="overlay">
      <div className="panel" role="dialog" aria-modal="true" aria-label={title}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

// "Are you sure?", with the safe answer already chosen.
export const Confirm = ({ title, text, yes, onYes, onNo }) => (
  <Overlay title={title}>
    <p>{text}</p>
    <button autoFocus onClick={onNo}>Keep playing</button>
    <button className="danger" onClick={onYes}>{yes}</button>
  </Overlay>
);
