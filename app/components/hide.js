// The B key: the game is gone at once behind a plain page of notes, and B again brings back
// all of it as it was. A journey comes back paused (Game listens for "stickio:hide").
import { music, hushMusic } from "./music";
import { sfx } from "./sfx";

export const veil = { on: false };

// a picture of nothing, for the tab
const BLANK = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
let kept = null;

const icons = () => [...document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"], meta[name="theme-color"]')];
const read = (el) => el.getAttribute(el.tagName === "META" ? "content" : "href");
const write = (el, value) => el.setAttribute(el.tagName === "META" ? "content" : "href", value);

function hide() {
  veil.on = true;
  // (what is moving on the screen stops where it is, and goes on from there later)
  const moving = document.getAnimations?.().filter((a) => a.playState === "running") ?? [];
  kept = { title: document.title, marks: icons().map((el) => [el, read(el)]), focus: document.activeElement, moving };
  moving.forEach((a) => a.pause());
  document.documentElement.classList.add("away");
  document.title = "Notes";
  for (const [el] of kept.marks) write(el, el.tagName === "META" ? "#ffffff" : BLANK);
  kept.focus?.blur?.();
  sfx.hush();
  hushMusic();
  if (document.fullscreenElement ?? document.webkitFullscreenElement) (document.exitFullscreen ?? document.webkitExitFullscreen)?.call(document)?.catch?.(() => {});
  window.dispatchEvent(new Event("stickio:hide"));
}

function show() {
  veil.on = false;
  document.documentElement.classList.remove("away");
  document.title = kept.title;
  for (const [el, value] of kept.marks) write(el, value);
  kept.moving.forEach((a) => a.play());
  // the button that had the keyboard has it again; a menu that opened meanwhile gets it
  const back = kept.focus && kept.focus !== document.body && kept.focus.isConnected ? kept.focus : document.querySelector(".overlay button[autofocus], .overlay button");
  back?.focus?.({ preventScroll: true });
  sfx.wake();
  window.dispatchEvent(new Event("stickio:show"));
}

const isB = ({ key, code }) => key === "b" || key === "B" || (code === "KeyB" && !/^[a-z]$/i.test(key));

// Listens ahead of everything else, so that while hidden no key reaches the game.
export function listenForHide() {
  const onKey = (e) => {
    const held = e.ctrlKey || e.altKey || e.metaKey;
    const b = !held && isB(e);
    if (!b && !veil.on) return;
    e.stopImmediatePropagation();
    // (the browser's own keys, such as reload, are left to it)
    if (!held && !/^F\d+$/.test(e.key)) e.preventDefault();
    if (b && e.type === "keydown" && !e.repeat) veil.on ? show() : hide();
  };
  const types = ["keydown", "keyup", "keypress"];
  types.forEach((type) => window.addEventListener(type, onKey, true));
  return () => types.forEach((type) => window.removeEventListener(type, onKey, true));
}
