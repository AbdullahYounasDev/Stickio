// The suits: him standing large, a card for each, and one button. A tap on a card tries it
// on at once, bought or not.
import { useEffect, useState } from "react";
import { PRIZE_SUIT, SUIT_PRICES } from "../coins/prices";
import { buy, has, readPurse, seenShop, wear, worn } from "../coins/purse";
import { makePose } from "../pose";
import { sfx } from "../sfx";
import { veil } from "../hide";
import { LAND } from "../sparta";
import { WARRIOR } from "../spartan/controller";
import { spartanPose, STANCE } from "../spartan/moves";
import Spartan from "../spartan/Spartan";
import { SUITS } from "../spartan/suits";

const RAISE = 1.3; // seconds he holds his weapon up after buying

// Him in one suit, at a moment. raise: seconds of the salute still to run.
function Hero({ suit, time = 0, raise = 0, calm = false, small = false }) {
  const still = { walk: 0, crouch: 0, air: 0, cycle: 0, time };
  const man = { ...still, calm, lite: small, warrior: { ...WARRIOR, suit, raise } };
  const { pose, gear } = spartanPose(makePose({ ...still, spread: STANCE }).pose, man);
  return (
    <svg viewBox={small ? "-85 -190 170 310" : "-110 -275 220 405"} /* (room for the raised sword) */ preserveAspectRatio="xMidYMax meet" aria-hidden="true" style={{ background: `linear-gradient(${LAND.sky.join(", ")})` }}>
      <rect x="-600" y="106" width="1200" height="60" fill={LAND.soil} />
      <Spartan pose={pose} gear={gear} time={time} wind={0.25} />
    </svg>
  );
}

export default function SuitShop({ calm, onBack }) {
  const [purse, setPurse] = useState(readPurse);
  const [shown, setShown] = useState(() => worn()); // the one tried on
  const [time, setTime] = useState(0);
  const [bought, setBought] = useState(null); // when, for the flash and the salute

  useEffect(() => void seenShop(), []); // the dot for a prize suit goes once he has looked
  // he breathes, and his cape stirs
  useEffect(() => {
    let frame, shown = 0, ran = 0, last = performance.now();
    const tick = (now) => {
      if (!veil.on) ran += Math.max(0, Math.min(100, now - last)); // (hidden time does not count)
      last = now;
      if (now - shown > 50) {
        shown = now;
        setTime(ran / 1000);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    const close = (e) => e.key === "Escape" && onBack();
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [onBack]);

  const price = (id) => SUIT_PRICES.find((s) => s.id === id)?.price;
  const progress = `${Math.min(purse.warlords, PRIZE_SUIT.warlords)} of ${PRIZE_SUIT.warlords}`;
  const status = (id) => (worn(purse) === id ? "Wearing" : has(id, purse) ? "Yours" : id === PRIZE_SUIT.id ? `Warlord ${progress}` : `${price(id)} coins`);

  const act = () => {
    if (has(shown, readPurse())) wear(shown);
    else if (buy(shown)) {
      setBought(time);
      sfx.unlock();
      sfx.play("levelUp");
    }
    setPurse(readPurse());
  };
  const label = worn(purse) === shown ? "Wearing" : has(shown, purse) ? "Wear"
    : shown === PRIZE_SUIT.id ? `Beat the Warlord: ${progress}`
    : purse.coins >= price(shown) ? `Buy ${price(shown)}` : `Need ${price(shown) - purse.coins} more`;
  const ready = worn(purse) !== shown && (has(shown, purse) || purse.coins >= price(shown));
  const raise = bought === null ? 0 : Math.max(0, RAISE - (time - bought));

  return (
    <div className="shop">
      <header>
        <button className="options" onClick={onBack}>Back</button>
        <h1>SUITS</h1>
        <span className="coins" aria-label={`${purse.coins} coins`}><i />{purse.coins}</span>
      </header>
      <div className="stall">
        <figure>
          <Hero suit={shown} time={time} raise={raise} calm={calm} />
          <figcaption><b>{SUITS[shown].name}</b> {SUITS[shown].about}</figcaption>
          <button className="deal" disabled={!ready} onClick={act}>{label}</button>
        </figure>
        <div className="rack">
          {Object.entries(SUITS).map(([id, { name }]) => (
            <button key={id} className={`card${shown === id ? " chosen" : ""}`} aria-pressed={shown === id} onClick={() => setShown(id)}>
              <Hero suit={id} small calm={calm} />
              <b>{name}</b>
              <span>{status(id)}</span>
            </button>
          ))}
        </div>
      </div>
      {raise > 0 && <div key={bought} className={`bought${calm ? " calm" : ""}`} />}
    </div>
  );
}
