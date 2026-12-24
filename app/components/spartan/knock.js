// What a great blow does to him. Unguarded, he is thrown and goes over backwards in a roll;
// behind the shield he keeps his feet and is driven back, heels scraping.
export const KNOCK = {
  roll: { time: 0.85, speed: 420 },
  slide: { time: 0.45, speed: 250 },
};

const mix = (a, b, t) => a + (b - a) * t;
const ramp = (t, a, b) => {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

// pose: how he stands. Returns how he is instead: the pose, the degrees he has turned over,
// and how far his hips have sunk.
export function knockPose(knock, pose) {
  const t = knock.t / KNOCK[knock.kind].time;
  const spine = pose.spine;
  // arm and leg angles are set in the world, so they hold whatever the body does
  const set = (k, back, legs, amount) => {
    const bent = spine + back * amount;
    const arm = (side, shoulder, elbow) => ({
      [`${side}Shoulder`]: mix(pose[`${side}Shoulder`] + spine, shoulder, amount) - bent,
      [`${side}Elbow`]: mix(pose[`${side}Elbow`], elbow, amount),
    });
    const leg = (side, hip, knee) => ({
      [`${side}Hip`]: mix(pose[`${side}Hip`], hip, amount),
      [`${side}Knee`]: mix(pose[`${side}Knee`], knee, amount),
      [`${side}Ankle`]: mix(pose[`${side}Ankle`], -90 - hip - knee, amount),
    });
    return { ...pose, spine: bent, ...arm("right", ...k.sword), ...arm("left", ...k.shield), ...leg("right", ...legs[0]), ...leg("left", ...legs[1]) };
  };

  if (knock.kind === "slide") {
    const amount = ramp(t, 0, 0.2) * (1 - ramp(t, 0.65, 1));
    return { pose: set({ sword: [34, -84], shield: [-78, -54] }, -12, [[-52, 40], [30, 46]], amount), roll: 0, sink: 16 * amount };
  }
  // thrown, curled up over backwards, and up onto his feet
  const amount = ramp(t, 0, 0.16) * (1 - ramp(t, 0.76, 1));
  return {
    pose: set({ sword: [-60, -110], shield: [-70, -96] }, 40, [[-104, 128], [-84, 122]], amount),
    roll: -360 * ramp(t, 0.08, 0.82),
    sink: 30 * amount,
  };
}
