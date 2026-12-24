// Puts the game on the phone, and keeps it there for playing without a connection.
import { useEffect, useState } from "react";

export default function InstallButton() {
  const [offer, setOffer] = useState(null); // the browser's own "install" question, held for the tap
  const [apple, setApple] = useState(false); // an iPhone has none: it must be told how

  useEffect(() => {
    // not while developing, where a kept copy would hide every change
    if (process.env.NODE_ENV === "production") navigator.serviceWorker?.register("/sw.js").catch(() => {});
    const installed = matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches || navigator.standalone;
    setApple(!installed && /iPad|iPhone|iPod/.test(navigator.userAgent));
    const hold = (event) => {
      event.preventDefault();
      setOffer(event);
    };
    const done = () => setOffer(null);
    // it may have been offered before this screen was shown
    if (window.installOffer) setOffer(window.installOffer);
    const keep = (event) => hold((window.installOffer = event));
    window.addEventListener("beforeinstallprompt", keep);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("beforeinstallprompt", keep);
      window.removeEventListener("appinstalled", done);
    };
  }, []);

  const install = async () => {
    await offer.prompt();
    window.installOffer = null;
    setOffer(null);
  };

  if (offer) return <button className="options" onClick={install}>Install the game</button>;
  if (apple) return <p>To install: tap Share, then “Add to Home Screen”.</p>;
  return null;
}
