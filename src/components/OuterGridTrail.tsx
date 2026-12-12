"use client";

import { useEffect, useRef } from "react";

interface EchoCell {
  col: number;
  row: number;
  bornAt: number;
}

const CELL_SIZE = 24;
const FADE_MS = 650;

export default function OuterGridTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cells = new Map<string, EchoCell>();
    let rafId = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const draw = (now: number) => {
      rafId = 0;
      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains("dark");
      const mainRect = document
        .querySelector<HTMLElement>("[data-main-grid]")
        ?.getBoundingClientRect();

      for (const [key, cell] of cells.entries()) {
        const age = now - cell.bornAt;
        if (age >= FADE_MS) {
          cells.delete(key);
          continue;
        }

        const t = 1 - age / FADE_MS;
        const alpha = t * t;
        const x = cell.col * CELL_SIZE;
        const y = cell.row * CELL_SIZE;

        ctx.fillStyle = isDark
          ? `rgba(255, 255, 255, ${(alpha * 0.055).toFixed(3)})`
          : `rgba(9, 9, 11, ${(alpha * 0.055).toFixed(3)})`;
        ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);

        ctx.strokeStyle = isDark
          ? `rgba(6, 182, 212, ${(alpha * 0.45).toFixed(3)})`
          : `rgba(8, 145, 178, ${(alpha * 0.45).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, CELL_SIZE - 1, CELL_SIZE - 1);
      }

      if (mainRect) {
        ctx.clearRect(mainRect.left, 0, mainRect.width, height);
      }

      if (cells.size > 0) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const scheduleDraw = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      const mainRect = document
        .querySelector<HTMLElement>("[data-main-grid]")
        ?.getBoundingClientRect();

      if (mainRect && e.clientX >= mainRect.left && e.clientX <= mainRect.right) {
        return;
      }

      const col = Math.floor(e.clientX / CELL_SIZE);
      const row = Math.floor(e.clientY / CELL_SIZE);
      const key = `${col}:${row}`;
      cells.set(key, { col, row, bornAt: performance.now() });
      scheduleDraw();
    };

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
