// Easing between poses, each a plain list of angles.
export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (t) => Math.min(1, Math.max(0, t));
export const ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
export const blend = (a, b, t) => a.map((v, n) => mix(v, b[n], ease(t)));

// Keys are [moment, ...values]; returns the values at time t.
export function track(keys, t) {
  const i = keys.findIndex(([at]) => at >= t);
  if (i === 0) return keys[0].slice(1);
  if (i < 0) return keys[keys.length - 1].slice(1);
  const [a, b] = [keys[i - 1], keys[i]];
  return blend(a.slice(1), b.slice(1), (t - a[0]) / (b[0] - a[0]));
}
