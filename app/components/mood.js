// What kind of music the moment calls for. A fight stays a fight for a while, so that the
// music does not jump back and forth between one enemy and the next.
const STAYS = 15; // seconds of war music at the least
const QUIET = 8; // and this long with no one near before it gives way
const AFTER = 8; // calm after the Warlord falls, whoever is still about

export const createMood = () => ({ mood: "calm", began: 0, seen: 0, time: 0, rest: 0, boss: false });

// near: an enemy is close. boss: the Warlord has come and stands. fallen: the hero is down.
export function moodOf(state, dt, { near, boss, fallen }) {
  state.time += dt;
  if (near) state.seen = state.time;
  const bossFell = state.boss && !boss && !fallen;
  state.boss = boss && !fallen;
  if (fallen) [state.mood, state.rest] = ["calm", 0];
  else if (boss) state.mood = "warlord";
  else if (bossFell) [state.mood, state.rest] = ["calm", state.time + AFTER];
  else if (state.mood === "war") {
    if (state.time - state.began >= STAYS && state.time - state.seen >= QUIET) state.mood = "calm";
  } else if (near && state.time >= state.rest) [state.mood, state.began] = ["war", state.time];
  else state.mood = "calm";
  return state.mood;
}
