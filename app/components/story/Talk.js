// The words of a story, and whose they are. A tap, Space or Enter moves it on.
export default function Talk({ story, keys }) {
  const { talk, allow, title, fade } = story;
  const watching = allow && !allow.length;
  return (
    <>
      {watching && <div className="bars" aria-hidden="true" />}
      <div className={`blackout${fade ? " on" : ""}`} aria-hidden="true" />
      {title && <div className="story-title">{title}</div>}
      {talk && (
        <div className={`talk ${talk.who.toLowerCase()}`} role="status" onPointerDown={() => keys.add("Next")}>
          <b>{talk.who}</b>
          <p>{talk.text}</p>
          <small>tap to continue</small>
        </div>
      )}
      {watching && !title && <button className="skip" onClick={(e) => { keys.add("Skip"); e.currentTarget.blur(); }}>Skip ▸▸</button>}
    </>
  );
}
