import { useEffect } from "react";

// Holding a finger down makes many phones buzz (their long-press). Claiming the touch
// stops that. It has to be added by hand: React's touch listeners cannot cancel.
export function useClaimTouch(ref) {
  useEffect(() => {
    const element = ref.current;
    const claim = (e) => e.preventDefault();
    element.addEventListener("touchstart", claim, { passive: false });
    return () => element.removeEventListener("touchstart", claim);
  }, [ref]);
}
