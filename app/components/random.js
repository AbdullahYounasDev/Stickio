// The world's randomness. A new seed is picked on every visit, and the same seed
// always builds the same world, so walking back shows what you already passed.
export const world = { seed: 1, mod: "OVERALL" };

export const noise = (i) => {
  const v = Math.sin(i * 127.1 + world.seed * 13.73) * 43758.5453;
  return v - Math.floor(v);
};

export const mod = (n, m) => ((n % m) + m) % m;

// The items in a random order. `key` picks which order.
export function shuffled(items, key) {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(noise(key * 31 + i + 0.5) * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Deals items in shuffled rounds: everything appears once per round,
// and the same item never comes twice in a row.
const dealt = new Map();
export function deal(items, n, salt) {
  const size = items.length;
  const round = Math.floor(n / size);
  const id = `${world.seed}:${salt}:${round}`;
  if (!dealt.has(id)) {
    const list = shuffled(items, round + salt);
    const before = shuffled(items, round - 1 + salt)[size - 1];
    if (list[0] === before) [list[0], list[1]] = [list[1], list[0]];
    dealt.set(id, list);
  }
  return dealt.get(id)[mod(n, size)];
}
