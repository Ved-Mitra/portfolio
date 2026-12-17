"use client";

import { useEffect, useRef } from "react";

export default function SpotlightGrid() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) {
      return;
    }

    let rafId = 0;
    let pointerX = -999;
    let pointerY = -999;
    let visible = false;

    const flush = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el) return;
      el.style.setProperty("--x", `${pointerX}px`);
      el.style.setProperty("--y", `${pointerY}px`);
      el.style.opacity = visible ? "1" : "0";
    };

    const scheduleFlush = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(flush);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      visible = true;
      scheduleFlush();
    };

    const onMouseLeave = () => {
      visible = false;
      scheduleFlush();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onMouseLeave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-0 transition-opacity duration-300"
    >
      <div className="spotlight-grid-tint absolute inset-0" />
      <div className="spotlight-grid-lines absolute inset-0" />
    </div>
  );
}
