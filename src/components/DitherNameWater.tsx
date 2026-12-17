"use client";

import { useEffect, useRef } from "react";

// Standard 8x8 Bayer ordered dithering matrix (values 0..63)
const BAYER_8X8: readonly number[][] = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

const BAND_HEIGHT_PX = 340;
const DAMPING = 0.97;
const FPS_INTERVAL_MS = 1000 / 30;
const REVEAL_DURATION_MS = 1100;

function resolveTextColorRgb(el: HTMLElement): { r: number; g: number; b: number } {
  const computed = getComputedStyle(el).color;
  const match = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(computed);
  if (match) {
    return {
      r: Number(match[1]),
      g: Number(match[2]),
      b: Number(match[3]),
    };
  }
  const isDark = document.documentElement.classList.contains("dark");
  return isDark ? { r: 250, g: 250, b: 250 } : { r: 9, g: 9, b: 11 };
}

function getMonoFontFamily(el: HTMLElement): string {
  const computed = getComputedStyle(el).fontFamily.trim();
  return computed || "ui-monospace, SFMono-Regular, Menlo, monospace";
}

export default function DitherNameWater() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = BAND_HEIGHT_PX;
    let cellSize = 4;
    let dotSize = 3;
    let cols = 0;
    let rows = 0;
    let dpr = 1;

    let ink = new Float32Array(0);
    let waveCurr = new Float32Array(0);
    let wavePrev = new Float32Array(0);
    let textRgb = resolveTextColorRgb(container);

    let hasEnteredView = prefersReducedMotion;
    let revealStartTime = 0;
    let revealProgress = prefersReducedMotion ? 1 : 0;
    let isInViewport = false;
    let isTabVisible = document.visibilityState === "visible";

    let rafId = 0;
    let lastRenderTime = 0;
    let simTime = 0;
    let nextAutoDropAt = performance.now() + 2600;
    let lastPointerCell: { col: number; row: number } | null = null;

    const offscreen = document.createElement("canvas");
    const offCtx = offscreen.getContext("2d", { willReadFrequently: true });

    const buildInkBuffer = () => {
      if (!offCtx || cols <= 0 || rows <= 0) return;

      // 2x supersampling per cell for smooth ordered-dither glyph edges
      const sampleScale = 2;
      const offW = cols * sampleScale;
      const offH = rows * sampleScale;
      offscreen.width = offW;
      offscreen.height = offH;
      offCtx.clearRect(0, 0, offW, offH);

      const fontFamily = getMonoFontFamily(container);
      const label = "Ved Mitra";
      const targetWidth = offW * 0.92;

      // Binary search bold mono font size so name spans across the page width
      let lo = 8;
      let hi = offH * 1.4;
      for (let i = 0; i < 14; i++) {
        const mid = (lo + hi) / 2;
        offCtx.font = `800 ${mid}px ${fontFamily}`;
        const measured = offCtx.measureText(label).width;
        if (measured < targetWidth) {
          lo = mid;
        } else {
          hi = mid;
        }
      }

      const fittedSize = Math.min(lo, offH * 0.86);
      offCtx.font = `800 ${fittedSize}px ${fontFamily}`;
      offCtx.textAlign = "center";
      offCtx.textBaseline = "middle";
      offCtx.fillStyle = "#ffffff";
      // Position slightly below midpoint to leave room for the top dither fade-in
      offCtx.fillText(label, offW / 2, offH * 0.56);

      const img = offCtx.getImageData(0, 0, offW, offH).data;
      ink = new Float32Array(cols * rows);

      for (let r = 0; r < rows; r++) {
        const sy = r * sampleScale;
        for (let c = 0; c < cols; c++) {
          const sx = c * sampleScale;
          let sum = 0;
          for (let dy = 0; dy < sampleScale; dy++) {
            for (let dx = 0; dx < sampleScale; dx++) {
              const pIdx = ((sy + dy) * offW + (sx + dx)) * 4 + 3;
              sum += img[pIdx];
            }
          }
          ink[r * cols + c] = sum / (255 * sampleScale * sampleScale);
        }
      }
    };

    const rebuildGrid = () => {
      width = container.clientWidth;
      height = container.clientHeight || BAND_HEIGHT_PX;
      if (width <= 0 || height <= 0) return;

      cellSize = window.innerWidth < 640 ? 3 : 4;
      dotSize = cellSize - 1;
      cols = Math.max(1, Math.floor(width / cellSize));
      rows = Math.max(1, Math.floor(height / cellSize));

      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const prevCols = waveCurr.length > 0 ? cols : 0;
      if (waveCurr.length !== cols * rows || prevCols === 0) {
        waveCurr = new Float32Array(cols * rows);
        wavePrev = new Float32Array(cols * rows);
      }

      textRgb = resolveTextColorRgb(container);
      buildInkBuffer();
    };

    const dropRipple = (cx: number, cy: number, radius: number, strength: number) => {
      if (cols <= 2 || rows <= 2) return;
      const rSq = radius * radius;
      const minX = Math.max(1, Math.floor(cx - radius));
      const maxX = Math.min(cols - 2, Math.ceil(cx + radius));
      const minY = Math.max(1, Math.floor(cy - radius));
      const maxY = Math.min(rows - 2, Math.ceil(cy + radius));

      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const dx = x - cx;
          const dy = y - cy;
          const dSq = dx * dx + dy * dy;
          if (dSq <= rSq) {
            const falloff = 1 - Math.sqrt(dSq) / (radius + 0.001);
            const idx = y * cols + x;
            waveCurr[idx] = Math.max(-1.6, Math.min(1.6, waveCurr[idx] + strength * falloff));
          }
        }
      }
    };

    const stepWater = () => {
      if (cols < 3 || rows < 3) return;
      for (let y = 1; y < rows - 1; y++) {
        const rowOffset = y * cols;
        for (let x = 1; x < cols - 1; x++) {
          const i = rowOffset + x;
          const next =
            ((waveCurr[i - 1] +
              waveCurr[i + 1] +
              waveCurr[i - cols] +
              waveCurr[i + cols]) *
              0.5 -
              wavePrev[i]) *
            DAMPING;
          wavePrev[i] = next < -1.5 ? -1.5 : next > 1.5 ? 1.5 : next;
        }
      }
      const temp = waveCurr;
      waveCurr = wavePrev;
      wavePrev = temp;
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      if (cols <= 0 || rows <= 0 || ink.length !== cols * rows) return;

      const xPad = Math.floor((width - cols * cellSize) / 2);
      const baseColor = `rgba(${textRgb.r}, ${textRgb.g}, ${textRgb.b}, 0.5)`;
      const crestColor = `rgba(${textRgb.r}, ${textRgb.g}, ${textRgb.b}, 1)`;

      // Batch into two flat single-color passes: base (~50%) and ripple crests (100%)
      const crestX: number[] = [];
      const crestY: number[] = [];

      ctx.fillStyle = baseColor;

      const fadeRows = Math.max(1, rows * 0.34);

      for (let r = 0; r < rows; r++) {
        // Vertical fade-in from top through the ordered dither itself
        const topRatio = r < fadeRows ? r / fadeRows : 1;
        const topFade = topRatio * topRatio * (3 - 2 * topRatio);
        if (topFade <= 0.01) continue;

        const bayerRow = BAYER_8X8[r & 7];
        const yPx = r * cellSize;
        const rowOffset = r * cols;

        for (let c = 0; c < cols; c++) {
          const threshold = (bayerRow[c & 7] + 0.5) / 64;
          if (revealProgress < threshold) continue;

          const idx = rowOffset + c;
          const letterInk = ink[idx];
          const wHeight = waveCurr[idx];

          // Slow layered sine wind drift across the water surface
          const wind =
            0.09 +
            0.045 * Math.sin(c * 0.055 + simTime * 0.9 + r * 0.04) +
            0.035 * Math.sin(r * 0.14 - simTime * 0.65 + c * 0.02) +
            0.02 * Math.sin((c + r) * 0.09 + simTime * 1.3);

          const brightness = topFade * (letterInk * 0.68 + wind + wHeight * 0.52);

          if (brightness > threshold) {
            const xPx = xPad + c * cellSize;
            if (wHeight > 0.22) {
              crestX.push(xPx);
              crestY.push(yPx);
            } else {
              ctx.fillRect(xPx, yPx, dotSize, dotSize);
            }
          }
        }
      }

      if (crestX.length > 0) {
        ctx.fillStyle = crestColor;
        for (let i = 0; i < crestX.length; i++) {
          ctx.fillRect(crestX[i], crestY[i], dotSize, dotSize);
        }
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      if (!isInViewport || !isTabVisible) {
        rafId = 0;
        return;
      }

      rafId = requestAnimationFrame(tick);

      if (now - lastRenderTime < FPS_INTERVAL_MS) {
        return;
      }
      const dt = lastRenderTime > 0 ? Math.min(0.1, (now - lastRenderTime) / 1000) : 1 / 30;
      lastRenderTime = now;
      simTime += dt;

      if (revealProgress < 1 && hasEnteredView) {
        revealProgress = Math.min(1, (now - revealStartTime) / REVEAL_DURATION_MS);
      }

      if (now >= nextAutoDropAt && cols > 6 && rows > 6) {
        const dropC = 3 + Math.floor(Math.random() * (cols - 6));
        const dropR = Math.floor(rows * 0.35 + Math.random() * (rows * 0.58));
        dropRipple(dropC, dropR, 2.5, 0.75);
        nextAutoDropAt = now + 2600 + Math.random() * 1800;
      }

      stepWater();
      drawFrame();
    };

    const startLoop = () => {
      if (prefersReducedMotion || !isInViewport || !isTabVisible || rafId) return;
      lastRenderTime = 0;
      rafId = requestAnimationFrame(tick);
    };

    rebuildGrid();

    if (prefersReducedMotion) {
      drawFrame();
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInViewport = entry.isIntersecting;
        if (isInViewport) {
          if (!hasEnteredView) {
            hasEnteredView = true;
            revealStartTime = performance.now();
            revealProgress = 0;
          }
          if (prefersReducedMotion) {
            drawFrame();
          } else {
            startLoop();
          }
        } else {
          stopLoop();
        }
      },
      { threshold: 0.08 }
    );
    intersectionObserver.observe(container);

    const resizeObserver = new ResizeObserver(() => {
      rebuildGrid();
      if (prefersReducedMotion || !isInViewport) {
        drawFrame();
      }
    });
    resizeObserver.observe(container);

    const themeObserver = new MutationObserver(() => {
      textRgb = resolveTextColorRgb(container);
      if (prefersReducedMotion) {
        drawFrame();
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const onVisibilityChange = () => {
      isTabVisible = document.visibilityState === "visible";
      if (isTabVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    let fontsCancelled = false;
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (fontsCancelled) return;
        buildInkBuffer();
        if (prefersReducedMotion) {
          drawFrame();
        }
      });
    }

    const clientToCell = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const xPad = Math.floor((width - cols * cellSize) / 2);
      const col = Math.floor((clientX - rect.left - xPad) / cellSize);
      const row = Math.floor((clientY - rect.top) / cellSize);
      return {
        col: Math.max(1, Math.min(cols - 2, col)),
        row: Math.max(1, Math.min(rows - 2, row)),
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion || e.pointerType === "touch") return;
      const cell = clientToCell(e.clientX, e.clientY);
      if (lastPointerCell) {
        const steps = Math.max(
          1,
          Math.max(
            Math.abs(cell.col - lastPointerCell.col),
            Math.abs(cell.row - lastPointerCell.row)
          )
        );
        const clampedSteps = Math.min(steps, 12);
        for (let s = 1; s <= clampedSteps; s++) {
          const ic = Math.round(
            lastPointerCell.col + ((cell.col - lastPointerCell.col) * s) / clampedSteps
          );
          const ir = Math.round(
            lastPointerCell.row + ((cell.row - lastPointerCell.row) * s) / clampedSteps
          );
          dropRipple(ic, ir, 2.2, 0.42);
        }
      } else {
        dropRipple(cell.col, cell.row, 2.2, 0.42);
      }
      lastPointerCell = cell;
    };

    const onPointerLeave = () => {
      lastPointerCell = null;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const cell = clientToCell(e.clientX, e.clientY);
      dropRipple(cell.col, cell.row, 4.5, 1.35);
    };

    canvas.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("pointerdown", onPointerDown);

    return () => {
      fontsCancelled = true;
      stopLoop();
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-[340px] w-full overflow-hidden font-mono text-foreground select-none"
      aria-label="Interactive dithered Ved Mitra water ripple banner"
    >
      <canvas ref={canvasRef} className="block h-full w-full cursor-crosshair" />
    </div>
  );
}
