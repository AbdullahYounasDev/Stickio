// Paints the effects on a canvas laid over the scene. Glows are painted once as small
// pictures and then stamped, which is far cheaper than blurring on every frame.
const glows = new Map();

function glow(color) {
  if (!glows.has(color)) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const fill = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    fill.addColorStop(0, "#fff");
    fill.addColorStop(0.25, color);
    fill.addColorStop(1, color + "00");
    g.fillStyle = fill;
    g.fillRect(0, 0, 64, 64);
    glows.set(color, c);
  }
  return glows.get(color);
}

const stamp = (ctx, color, x, y, w, h = w) => ctx.drawImage(glow(color), x - w / 2, y - h / 2, w, h);
const wobble = (n) => Math.sin(n * 127.1) * 0.5 + Math.sin(n * 311.7) * 0.5;

// view: { at(x, y) -> screen point, s: screen pixels per world unit, width, height }
export function drawFx(ctx, fx, view) {
  const { at, s, width, height } = view;
  ctx.clearRect(0, 0, width, height);
  ctx.globalCompositeOperation = "source-over";

  if (fx.dark > 0) {
    // the sky darkens so the lightning stands out
    // (with less flashing, the sky darkens slowly and not so far)
    ctx.globalAlpha = fx.calm ? Math.min(1, fx.dark * 0.8, (fx.darkLasts - fx.dark) * 0.6) * 0.35 : Math.min(1, fx.dark * 3, (fx.darkLasts - fx.dark) * 5) * 0.5;
    ctx.fillStyle = "#14061c";
    ctx.fillRect(0, 0, width, height);
  }

  for (const c of fx.cracks) {
    const [x, y] = at(c.x, c.y);
    ctx.globalAlpha = 1 - (c.t / c.life) ** 3;
    ctx.strokeStyle = "#1c0d06";
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    for (let i = 0; i < 7; i++) {
      const side = i % 2 ? 1 : -1;
      ctx.moveTo(x, y + 2);
      for (let n = 1; n <= 3; n++) ctx.lineTo(x + side * n * (16 + i * 5) * s * c.size, y + (n * (i % 4) * 2 + wobble(i * 7 + n) * 6) * s);
    }
    ctx.stroke();
  }

  ctx.globalCompositeOperation = "lighter"; // light adds to light
  for (const p of fx.pillars) {
    if (p.t < 0) continue;
    const [x, y] = at(p.x, p.y);
    const u = p.t / p.life;
    const tall = p.height * s * Math.sin(Math.PI * Math.min(1, u * 1.2 + 0.1));
    ctx.globalAlpha = (1 - u) * (fx.calm ? 0.35 : 1);
    stamp(ctx, p.color, x, y - tall / 2, 32 * s * (1 - u * 0.5), Math.max(1, tall * 1.5));
    stamp(ctx, "#ffd35a", x, y - tall / 3, 22 * s, Math.max(1, tall));
  }

  for (const r of fx.rings) {
    if (r.t < 0) continue;
    const [x, y] = at(r.x, r.y);
    const u = r.t / r.life;
    const size = r.radius * s * (1 - (1 - u) ** 3);
    ctx.globalAlpha = 1 - u;
    ctx.strokeStyle = r.color;
    ctx.lineWidth = Math.max(1, r.width * s * (1 - u));
    ctx.beginPath();
    ctx.ellipse(x, y, size, size * r.flat, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (const a of fx.arcs) {
    const [x, y] = at(a.x, a.y);
    const u = a.t / a.life;
    const head = a.from + (a.to - a.from) * Math.min(1, u * 1.8);
    const tail = a.from + (a.to - a.from) * Math.max(0, u * 1.8 - 0.8);
    const angle = (v) => (a.dir > 0 ? v : Math.PI - v);
    for (const [spread, color, alpha] of [[1, a.color, 0.45], [0.55, a.color, 0.8], [0.18, "#ffffff", 1]]) {
      ctx.globalAlpha = alpha * (1 - u * u);
      ctx.strokeStyle = color;
      ctx.lineWidth = a.width * spread * s;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(x, y, a.radius * s, angle(tail), angle(head), a.dir < 0 ? a.to > a.from : a.to < a.from);
      ctx.stroke();
    }
  }

  // the great cross: each stroke a long blade of light, drawn out fast and fading
  for (const c of fx.crosses) {
    const [x, y] = at(c.x, c.y);
    const u = c.t / c.life;
    const long = c.size * s * Math.min(1, 0.35 + u * 3);
    for (const tilt of [-0.75, 0.75]) {
      const [dx, dy] = [Math.cos(tilt) * long, Math.sin(tilt) * long];
      for (const [wide, color, alpha] of [[24, c.color, 0.5], [11, c.color, 0.85], [4, "#ffffff", 1]]) {
        // thickest in the middle, a point at each end
        const [nx, ny] = [(-Math.sin(tilt) * wide * s * (1 - u)) / 2, (Math.cos(tilt) * wide * s * (1 - u)) / 2];
        ctx.globalAlpha = alpha * (1 - u * u);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x - dx, y - dy);
        ctx.lineTo(x + nx, y + ny);
        ctx.lineTo(x + dx, y + dy);
        ctx.lineTo(x - nx, y - ny);
        ctx.fill();
      }
    }
  }

  for (const b of fx.bolts) {
    if (b.t < 0) continue;
    const [x1, y1] = at(...b.from);
    const [x2, y2] = at(...b.to);
    const flicker = fx.calm ? 0 : Math.floor(b.t * 30); // it jumps to a new shape as it burns
    const length = Math.hypot(x2 - x1, y2 - y1) || 1;
    const [nx, ny] = [(y1 - y2) / length, (x2 - x1) / length];
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let n = 1; n < 7; n++) {
      const off = wobble(b.seed + flicker * 13 + n) * length * 0.13;
      ctx.lineTo(x1 + ((x2 - x1) * n) / 7 + nx * off, y1 + ((y2 - y1) * n) / 7 + ny * off);
    }
    ctx.lineTo(x2, y2);
    const fade = 1 - b.t / b.life;
    ctx.strokeStyle = b.color;
    // with less flashing: a thin soft line in its own colour, and hardly a glow
    ctx.globalAlpha = (fx.calm ? 0.14 : 0.45) * fade;
    ctx.lineWidth = b.width * (fx.calm ? 2 : 4) * s;
    ctx.stroke();
    ctx.strokeStyle = fx.calm ? b.color : "#fff";
    ctx.globalAlpha = (fx.calm ? 0.5 : 1) * fade;
    ctx.lineWidth = b.width * (fx.calm ? 0.55 : 1) * s;
    ctx.stroke();
  }

  for (const p of fx.parts) {
    const [x, y] = at(p.x, p.y);
    const left = 1 - p.t / p.life;
    ctx.globalAlpha = Math.min(1, left * 1.6);
    const size = p.size * s * (0.4 + left * 0.6);
    if (p.streak) {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = size * 0.7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - p.vx * 0.035 * s, y + p.vy * 0.035 * s);
      ctx.stroke();
    } else stamp(ctx, p.color, x, y, size * 4);
  }

  if (fx.flash > 0) {
    ctx.globalAlpha = Math.min(0.4, fx.flash * 0.6);
    ctx.fillStyle = fx.flashColor;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.globalCompositeOperation = "source-over";
  if (fx.title) {
    const { text, color, t } = fx.title;
    const grow = 1 + Math.max(0, 0.18 - t) * 4; // slams in
    const size = Math.min(width / 19, height / 12) * grow;
    ctx.globalAlpha = Math.min(1, t * 12, (1.3 - t) * 3);
    ctx.font = `bold ${size}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.lineJoin = "round";
    ctx.lineWidth = size / 8;
    ctx.strokeStyle = "#1c0704";
    ctx.strokeText(text, width / 2, height * 0.2);
    ctx.fillStyle = color;
    ctx.fillText(text, width / 2, height * 0.2);
  }
  ctx.globalAlpha = 1;
}
