"use client";

import { useEffect } from "react";
import Lenis from "lenis";

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | undefined;

    function syncMotion() {
      lenis?.destroy();
      lenis = reducedMotion.matches ? undefined : new Lenis({
        autoRaf: true,
        duration: 1.2,
        autoToggle: true,
        allowNestedScroll: true,
        stopInertiaOnNavigate: true,
      });
    }

    // Let native anchor navigation reveal collapsed content and use its final position.
    function stopMomentum(event: MouseEvent) {
      if (lenis?.isScrolling === "smooth" && event.target instanceof Element && event.target.closest('a[href^="#"]')) {
        lenis.scrollTo(lenis.actualScroll, { immediate: true });
      }
    }

    syncMotion();
    reducedMotion.addEventListener("change", syncMotion);
    window.addEventListener("click", stopMomentum);

    return () => {
      reducedMotion.removeEventListener("change", syncMotion);
      window.removeEventListener("click", stopMomentum);
      lenis?.destroy();
    };
  }, []);

  return <>{children}</>;
}
