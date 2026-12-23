// How close the camera stands. 1 is the old view; smaller shows more of the world.
//
// For battles to come: the view pulls back as troops gather against him, and moves
// in close when a single giant arrives. Pass what is in front of him to zoomFor.
export const ZOOM = { journey: 0.82, army: 0.66, giant: 1.12 };

const FULL_ARMY = 8; // this many enemies pull the camera all the way back

export function zoomFor({ troops = 0, giant = false } = {}) {
  if (giant) return ZOOM.giant;
  return ZOOM.journey + (ZOOM.army - ZOOM.journey) * Math.min(1, troops / FULL_ARMY);
}

// The part of the world to show, keeping the ground at the same height on screen.
// width: how wide the scene is at zoom 1. ground: where the ground is drawn.
export function viewOf(zoom, width, ground) {
  return { top: ground - ground / zoom, height: 600 / zoom, width: width / zoom };
}
