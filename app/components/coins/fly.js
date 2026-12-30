// A few small coins that fly from where he earned them up to the counter.
// layer: an empty box over the game. from: [x, y] on the screen. to: the counter's element.
export function flyCoins(layer, from, to, count) {
  const box = to?.getBoundingClientRect();
  if (!layer || !box) return;
  const end = [box.left + 9, box.top + box.height / 2];
  const start = [Math.max(12, Math.min(window.innerWidth - 12, from[0])), Math.max(12, Math.min(window.innerHeight - 12, from[1]))];
  for (let n = 0; n < count; n++) {
    const coin = document.createElement("i");
    layer.appendChild(coin);
    const aside = [(n - (count - 1) / 2) * 26, -30 - (n % 2) * 22];
    const at = (x, y, scale) => ({ transform: `translate(${x}px, ${y}px) scale(${scale})` });
    coin.animate([at(...start, 0.4), { ...at(start[0] + aside[0], start[1] + aside[1], 1.1), offset: 0.3 }, at(...end, 0.7)], { duration: 620, delay: n * 60, easing: "ease-in", fill: "both" })
      .finished.catch(() => {}).then(() => coin.remove());
  }
}
