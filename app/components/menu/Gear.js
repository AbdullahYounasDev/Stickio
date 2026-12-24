// The settings cog.
export default function Gear() {
  return (
    <svg viewBox="-12 -12 24 24" aria-hidden="true">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <rect key={a} x="-2" y="-11" width="4" height="6" rx="1" transform={`rotate(${a})`} />)}
      <circle r="5.5" fill="none" stroke="currentColor" strokeWidth="4" />
    </svg>
  );
}
