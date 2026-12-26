"use client";

import { useEffect, useRef, useState } from "react";
import { railPosition, railScrollTarget } from "@/lib/rtl-scroll";

export function useProductRail(active: boolean, resultCount: number) {
  const ref = useRef<HTMLUListElement>(null);
  const [controls, setControls] = useState({ previous: false, next: false });

  function scroll(step: "next" | "previous") {
    const rail = ref.current;
    if (!rail || !active) return;
    const left = railScrollTarget({
      direction: getComputedStyle(rail).direction,
      scrollLeft: rail.scrollLeft,
      scrollWidth: rail.scrollWidth,
      clientWidth: rail.clientWidth,
    }, step);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.scrollTo({ left, behavior: reducedMotion ? "instant" : "smooth" });
  }

  useEffect(() => {
    const rail = ref.current;
    if (!rail || !active || resultCount < 2) return;
    function update() {
      if (!rail) return;
      const { position, max } = railPosition({
        direction: getComputedStyle(rail).direction,
        scrollLeft: rail.scrollLeft,
        scrollWidth: rail.scrollWidth,
        clientWidth: rail.clientWidth,
      });
      const next = { previous: position > 1, next: position < max - 1 };
      setControls(current => current.previous === next.previous && current.next === next.next ? current : next);
    }
    const observer = new ResizeObserver(update);
    observer.observe(rail);
    rail.addEventListener("scroll", update, { passive: true });
    const frame = requestAnimationFrame(update);
    return () => {
      observer.disconnect();
      rail.removeEventListener("scroll", update);
      cancelAnimationFrame(frame);
    };
  }, [active, resultCount]);

  function reset() {
    ref.current?.scrollTo({ left: 0, behavior: "instant" });
  }

  return { ref, controls, scroll, reset };
}
