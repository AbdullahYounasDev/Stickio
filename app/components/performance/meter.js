// The small readout of speed, shown if asked for in settings. It writes straight into its
// element twice a second, so that measuring does not itself cost anything.
export function createMeter() {
  let frames = 0, time = 0, worst = 0;
  return (element, frame, counts) => {
    frames++;
    time += frame;
    worst = Math.max(worst, frame);
    if (time < 0.5) return;
    if (element) element.textContent = `${Math.round(frames / time)} fps · slowest ${Math.round(worst * 1000)} ms · ${counts()}`;
    frames = time = worst = 0;
  };
}
