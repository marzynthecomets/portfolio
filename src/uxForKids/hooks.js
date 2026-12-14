// Small shared hooks for the UX for Kids page.

import { useEffect, useRef, useState } from "react";

// useInView: tells you when an element scrolls onto the screen.
//   const [ref, seen] = useInView();   <div ref={ref}>…</div>
//   once = true  → stays true after the first time it's seen (good for entrances)
//   once = false → flips back to false when it scrolls away (good for pausing loops)
//   rootMargin   → shrink the "screen" used for the check, e.g. "-35% 0px -35% 0px"
//                  only counts it once it reaches the middle band of the screen
export function useInView({ threshold = 0.35, once = true, rootMargin = "0px" } = {}) {
  const ref = useRef(null); // The element we're watching
  const [inView, setInView] = useState(false); // Whether it's on screen right now

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined; // Nothing to watch yet
    // Old browsers without IntersectionObserver: just show everything.
    if (typeof IntersectionObserver === "undefined") { setInView(true); return undefined; }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true); // It's on screen
          if (once) io.disconnect(); // Stop watching; we only needed the first time
        } else if (!once) {
          setInView(false); // Scrolled away, and we care about that
        }
      },
      { threshold, rootMargin } // How much of it must be visible (0–1) to count, and where
    );
    io.observe(el);
    return () => io.disconnect(); // Clean up when the component goes away
  }, [threshold, once, rootMargin]);

  return [ref, inView];
}

// useReducedMotion: true when the visitor's system asks for less animation.
// Every animated widget checks this and shows a calm, still version instead.
export function useReducedMotion() {
  const query = "(prefers-reduced-motion: reduce)";
  const get = () => typeof window !== "undefined" && window.matchMedia?.(query).matches;
  const [reduced, setReduced] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return undefined;
    const on = () => setReduced(mq.matches); // Update if they change the setting mid-visit
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return reduced;
}
