// Watches how fast the device really is and decides how much to draw.
// quality: "auto", "high" or "low", as chosen in settings.

const SLOW = 1 / 45, QUICK = 1 / 56, STRUGGLING = 1 / 33; // seconds a frame

export function createGovernor(startLow) {
  let spf = 1 / 60, low = startLow, half = false, held = 0, fails = 0;

  // frame: the time since the last one. Returns how to draw.
  return (frame, quality) => {
    const time = Math.min(frame, 0.2); // a pause or a hidden tab says nothing about speed
    spf += (time - spf) * 0.05;
    held += time;
    if (quality === "high") [low, half] = [false, false];
    else if (quality === "low") low = true;

    // Each change is given time to show what it does before another is made.
    if (quality !== "high" && held > 2) {
      if (!low && spf > SLOW) [low, held, fails] = [true, 0, fails + 1];
      // still too slow: draw every other frame, as a steady 30 beats a stuttering 60
      else if (low && !half && spf > STRUGGLING) [half, held] = [true, 0];
      else if (half && spf < QUICK && held > 8) [half, held] = [false, 0];
      // fine for a long while: try the full picture again, but not for ever
      else if (quality === "auto" && low && !half && spf < QUICK && held > 12 && fails < 2) [low, held] = [false, 0];
    }
    if (quality === "low" && spf < QUICK && half && held > 8) half = false;
    return { low, half };
  };
}
