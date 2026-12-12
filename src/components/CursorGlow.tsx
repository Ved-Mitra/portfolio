"use client";

import { useEffect, useRef } from "react";

export default function CursorGlow() {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) {
      return;
    }

    let rafId = 0;
    let latestX = -999;
    let latestY = -999;
    let visible = false;

    const update = () => {
      rafId = 0;
      const el = overlayRef.current;
      if (!el) return;
      el.style.setProperty("--cursor-x", `${latestX}px`);
      el.style.setProperty("--cursor-y", `${latestY}px`);
      el.style.opacity = visible ? "1" : "0";
    };

    const schedule = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      latestX = e.clientX;
      latestY = e.clientY;
      visible = true;
      schedule();
    };

    const onMouseLeave = () => {
      visible = false;
      schedule();
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
    };
  }, []);

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="cursor-surface-glow pointer-events-none fixed inset-0 z-30 opacity-0 transition-opacity duration-300"
    />
  );
}
