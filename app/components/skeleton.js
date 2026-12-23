// The stick man's body as a tree of joints.
//
// Each entry is a joint and the bone that hangs from it:
//   angle  - rotation in degrees, relative to the parent bone (0 = same direction)
//   length - length of the bone
//   width  - thickness of the bone
//   behind - draw this limb behind its parent
// Rotating a joint moves everything below it, e.g. a shoulder carries the elbow and hand.
// Facing right, the "right" limbs are the near ones and the "left" limbs the far ones.

// The far arm and leg are shaded, which gives depth.
const FAR = { behind: true, color: "#9aa3c7" };

const arm = (side, extra) => ({
  ...extra,
  name: `${side}Shoulder`, angle: 180, length: 42, width: 13,
  children: [{
    name: `${side}Elbow`, angle: -14, length: 40, width: 11,
    children: [{ name: `${side}Wrist`, angle: 0, length: 6, width: 15 }],
  }],
});

// The legs start from the pelvis, which points down (angle 0).
const leg = (side, extra) => ({
  ...extra,
  name: `${side}Hip`, angle: 0, length: 56, width: 16,
  children: [{
    name: `${side}Knee`, angle: 0, length: 54, width: 13,
    children: [{ name: `${side}Ankle`, angle: -90, length: 16, width: 11 }],
  }],
});

// Listed back to front.
export const SKELETON = [
  leg("left", FAR),
  {
    name: "spine", angle: 180, length: 64, width: 22,
    children: [
      arm("left", FAR),
      {
        name: "neck", angle: 0, length: 14, width: 13,
        children: [{ name: "head", angle: 0, length: 22, radius: 23 }],
      },
      arm("right"),
    ],
  },
  leg("right"),
];
