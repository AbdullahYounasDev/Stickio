// Paints on a canvas the same SVG elements the artwork is written in, so that no artwork has
// to be drawn a second time. It knows only what the figures use.
// (A component given to it must use no hooks: it is simply called.)
import { Fragment } from "react";

const paths = new Map();
function pathOf(d) {
  let path = paths.get(d);
  if (!path) {
    if (paths.size > 800) paths.clear();
    paths.set(d, (path = new Path2D(d)));
  }
  return path;
}

function transform(ctx, text) {
  for (const [, kind, inside] of text.matchAll(/(translate|rotate|scale)\(([^)]*)\)/g)) {
    const [a, b, c] = inside.trim().split(/[\s,]+/).map(Number);
    if (kind === "translate") ctx.translate(a, b || 0);
    else if (kind === "scale") ctx.scale(a, b ?? a);
    else {
      if (b !== undefined) ctx.translate(b, c);
      ctx.rotate((a * Math.PI) / 180);
      if (b !== undefined) ctx.translate(-b, -c);
    }
  }
}

// what a child takes from its parent unless it says otherwise
const INHERITED = ["fill", "stroke", "color", "strokeWidth", "strokeLinecap", "strokeLinejoin", "strokeOpacity", "strokeDasharray", "paintOrder", "fontSize", "fontFamily", "fontWeight", "fontStyle", "textAnchor", "letterSpacing"];
const START = { fill: "#000", stroke: "none", color: "#000", strokeWidth: 1, strokeLinecap: "butt", strokeLinejoin: "miter", strokeOpacity: 1, paintOrder: "", fontSize: 16, fontFamily: "serif", fontWeight: "normal", fontStyle: "normal", textAnchor: "start", letterSpacing: 0 };

function shape(type, p) {
  if (type === "path") return pathOf(p.d);
  const path = new Path2D();
  const n = (v) => +(v ?? 0);
  if (type === "circle") path.arc(n(p.cx), n(p.cy), n(p.r), 0, Math.PI * 2);
  else if (type === "ellipse") path.ellipse(n(p.cx), n(p.cy), n(p.rx), n(p.ry), 0, 0, Math.PI * 2);
  else if (type === "rect") path.roundRect(n(p.x), n(p.y), n(p.width), n(p.height), Math.min(n(p.rx), n(p.width) / 2, n(p.height) / 2));
  else if (type === "line") {
    path.moveTo(n(p.x1), n(p.y1));
    path.lineTo(n(p.x2), n(p.y2));
  }
  return path;
}

function draw(ctx, type, p, look, alpha) {
  const ink = (value) => (value === "currentColor" ? look.color : value);
  const words = type === "text" ? [p.children].flat().join("") : null;
  const path = words === null ? shape(type, p) : null;
  if (words !== null) {
    ctx.font = `${look.fontStyle} ${look.fontWeight} ${look.fontSize}px ${look.fontFamily}`;
    ctx.textAlign = { start: "left", middle: "center", end: "right" }[look.textAnchor];
    ctx.letterSpacing = `${look.letterSpacing}px`;
  }
  const fill = () => {
    if (look.fill === "none" || type === "line") return;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = ink(look.fill);
    words === null ? ctx.fill(path) : ctx.fillText(words, +(p.x ?? 0), +(p.y ?? 0));
  };
  const stroke = () => {
    if (look.stroke === "none" || !+look.strokeWidth) return;
    ctx.globalAlpha = alpha * look.strokeOpacity;
    ctx.strokeStyle = ink(look.stroke);
    ctx.lineWidth = +look.strokeWidth;
    ctx.lineCap = look.strokeLinecap;
    ctx.lineJoin = look.strokeLinejoin;
    const scale = p.pathLength ? (2 * Math.PI * p.r) / p.pathLength : 1;
    ctx.setLineDash(look.strokeDasharray ? String(look.strokeDasharray).split(/[\s,]+/).map((v) => v * scale) : []);
    words === null ? ctx.stroke(path) : ctx.strokeText(words, +(p.x ?? 0), +(p.y ?? 0));
  };
  if (look.paintOrder === "stroke") stroke(), fill();
  else fill(), stroke();
}

// Something drawn once and then copied many times (<defs> and <use>): it is painted on a
// small canvas of its own, tinted there if asked, and that picture is copied.
const BOX = { x: -190, y: -230, width: 380, height: 420 };
let sheet = null;

function stampOf(ctx, stamps, id, filter) {
  const made = stamps.made.get(id);
  if (made) return made;
  const { a, b } = ctx.getTransform();
  const scale = Math.hypot(a, b);
  sheet ??= document.createElement("canvas");
  Object.assign(sheet, { width: Math.ceil(BOX.width * scale), height: Math.ceil(BOX.height * scale) }); // also clears it
  const own = sheet.getContext("2d");
  own.miterLimit = 4;
  own.setTransform(scale, 0, 0, scale, -BOX.x * scale, -BOX.y * scale);
  paintTree(own, stamps.art.get(id), START, 1, stamps);
  let picture = sheet;
  if (filter) {
    picture = Object.assign(document.createElement("canvas"), { width: sheet.width, height: sheet.height });
    const tinted = picture.getContext("2d");
    tinted.filter = filter;
    tinted.drawImage(sheet, 0, 0);
  }
  stamps.made.set(id, picture);
  return picture;
}

// Pieces that do not change shape (helmet, shield, sword...) are marked `still`: drawn once,
// then stamped as a picture wherever and however they are turned. A piece that changes only a
// little gives `still` as a function, which says which of its looks this is.
const pieces = new Map(); // by piece, look and size
const REACH = 230; // no piece goes further than this from its own middle
let studio = null;

const PROBE = 0.4; // the size at which a piece is first tried, to find how far it reaches

function picture(type, props, look, scale) {
  const art = type(props);
  const size = Math.ceil(REACH * 2 * PROBE);
  studio ??= document.createElement("canvas");
  studio.width = studio.height = size; // also clears it
  const probe = studio.getContext("2d", { willReadFrequently: true });
  probe.miterLimit = 4;
  probe.setTransform(PROBE, 0, 0, PROBE, REACH * PROBE, REACH * PROBE);
  paintTree(probe, art, look);
  const data = new Uint32Array(probe.getImageData(0, 0, size, size).data.buffer);
  let left = size, top = size, right = -1, bottom = -1;
  for (let n = 0; n < data.length; n++) {
    if (!data[n]) continue;
    const x = n % size, y = (n - x) / size;
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = y;
  }
  if (right < 0) return { canvas: null };
  // then drawn at full size, on a canvas just big enough
  const x = (left - 1) / PROBE - REACH, y = (top - 1) / PROBE - REACH;
  const width = (right - left + 3) / PROBE, height = (bottom - top + 3) / PROBE;
  const canvas = Object.assign(document.createElement("canvas"), { width: Math.ceil(width * scale), height: Math.ceil(height * scale) });
  const own = canvas.getContext("2d");
  own.miterLimit = 4;
  own.setTransform(scale, 0, 0, scale, -x * scale, -y * scale);
  paintTree(own, art, look);
  return { canvas, x, y, width: canvas.width / scale, height: canvas.height / scale };
}

const names = new WeakMap();
let named = 0;
function stampPiece(ctx, type, props, look, alpha) {
  const { a, b } = ctx.getTransform();
  const scale = Math.ceil(Math.hypot(a, b) * 2) / 2 || 1; // in half steps, so the camera moving rebuilds little
  let name = names.get(type);
  if (!name) names.set(type, (name = ++named));
  const kind = typeof type.still === "function" ? type.still(props) : JSON.stringify(props);
  const key = `${name}|${kind}|${scale}|${look.fill}|${look.stroke}|${look.color}|${look.strokeWidth}|${look.strokeLinecap}|${look.strokeLinejoin}`;
  let piece = pieces.get(key);
  if (!piece) {
    if (pieces.size > 300) pieces.delete(pieces.keys().next().value); // the oldest
    pieces.set(key, (piece = picture(type, props, look, scale)));
  }
  if (!piece.canvas) return;
  ctx.globalAlpha = alpha;
  ctx.drawImage(piece.canvas, piece.x, piece.y, piece.width, piece.height);
}

export function paintTree(ctx, node, look = START, alpha = 1, stamps = { art: new Map(), made: new Map(), filter: null }) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) return node.forEach((child) => paintTree(ctx, child, look, alpha, stamps));
  let { type, props } = node;
  if (type === Fragment) return paintTree(ctx, props.children, look, alpha, stamps);
  if (typeof type === "object") type = type.type; // memo
  if (typeof type === "function") {
    return type.still ? stampPiece(ctx, type, props, look, alpha) : paintTree(ctx, type(props), look, alpha, stamps);
  }
  if (type === "defs") {
    for (const child of [props.children].flat()) stamps.art.set(child.props.id, child.props.children);
    return;
  }

  let own = look;
  for (const key of INHERITED) {
    if (props[key] === undefined) continue;
    if (own === look) own = { ...look };
    own[key] = props[key];
  }
  const opacity = alpha * (props.opacity ?? 1);
  if (opacity <= 0) return;
  if (props.transform) {
    ctx.save();
    transform(ctx, props.transform);
  }
  if (type === "g") {
    const outer = stamps.filter;
    stamps.filter = props.style?.filter ?? outer;
    paintTree(ctx, props.children, own, opacity, stamps);
    stamps.filter = outer;
  } else if (type === "use") {
    ctx.globalAlpha = opacity;
    ctx.drawImage(stampOf(ctx, stamps, props.href.slice(1), stamps.filter), BOX.x, BOX.y, BOX.width, BOX.height);
  } else draw(ctx, type, props, own, opacity);
  if (props.transform) ctx.restore();
}
