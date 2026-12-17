"use client";

import { useEffect, useRef } from "react";

type Vec3 = readonly [number, number, number];
type Edge = readonly [number, number];

const PHI = (1 + Math.sqrt(5)) / 2;

// 12 vertices of a regular icosahedron normalized onto the unit sphere
const RAW_VERTICES: Vec3[] = [
  [-1, PHI, 0],
  [1, PHI, 0],
  [-1, -PHI, 0],
  [1, -PHI, 0],
  [0, -1, PHI],
  [0, 1, PHI],
  [0, -1, -PHI],
  [0, 1, -PHI],
  [PHI, 0, -1],
  [PHI, 0, 1],
  [-PHI, 0, -1],
  [-PHI, 0, 1],
];

const NORM = Math.hypot(1, PHI);

const VERTICES: Vec3[] = RAW_VERTICES.map(([x, y, z]) => [
  x / NORM,
  y / NORM,
  z / NORM,
]);

// Derive the 30 edges of the icosahedron from nearest-neighbor edge length
const EDGE_LEN = 2 / NORM;
const EDGES: Edge[] = (() => {
  const edges: Edge[] = [];
  for (let i = 0; i < VERTICES.length; i++) {
    for (let j = i + 1; j < VERTICES.length; j++) {
      const dx = VERTICES[i][0] - VERTICES[j][0];
      const dy = VERTICES[i][1] - VERTICES[j][1];
      const dz = VERTICES[i][2] - VERTICES[j][2];
      if (Math.abs(Math.hypot(dx, dy, dz) - EDGE_LEN) < 0.01) {
        edges.push([i, j]);
      }
    }
  }
  return edges;
})();

function rotatePoint([x, y, z]: Vec3, rx: number, ry: number): Vec3 {
  // Rotate around X
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y1 = y * cosX - z * sinX;
  const z1 = y * sinX + z * cosX;

  // Rotate around Y
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x2 = x * cosY + z1 * sinY;
  const z2 = -x * sinY + z1 * cosY;

  return [x2, y1, z2];
}

export default function WireframePolyhedron() {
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

    let width = container.clientWidth;
    let height = container.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const syncCanvasSize = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncCanvasSize();

    let baseAngleX = 0.45;
    let baseAngleY = 0.65;
    let offsetX = 0;
    let offsetY = 0;
    let targetOffsetX = 0;
    let targetOffsetY = 0;

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);
      if (width <= 0 || height <= 0) return;

      const isDark = document.documentElement.classList.contains("dark");
      const cx = width / 2;
      const cy = height / 2;
      const radiusScale = Math.min(width, height) * 0.28;
      const camDistance = 3.2;
      const focalLength = radiusScale * 2.4;

      const rx = baseAngleX + offsetX;
      const ry = baseAngleY + offsetY;

      const projected = VERTICES.map((v) => {
        const [x, y, z] = rotatePoint(v, rx, ry);
        const perspective = focalLength / (camDistance - z);
        return {
          px: cx + x * perspective,
          py: cy + y * perspective,
          z,
        };
      });

      // Sort edges back-to-front for crisp depth layering
      const sortedEdges = EDGES.map(([a, b]) => ({
        a,
        b,
        avgZ: (projected[a].z + projected[b].z) / 2,
      })).sort((e1, e2) => e1.avgZ - e2.avgZ);

      ctx.lineWidth = 1;
      for (const edge of sortedEdges) {
        const p1 = projected[edge.a];
        const p2 = projected[edge.b];
        const depthT = Math.max(0, Math.min(1, (edge.avgZ + 1) / 2));
        const alpha = 0.08 + depthT * 0.47;

        ctx.strokeStyle = isDark
          ? `rgba(255, 255, 255, ${alpha.toFixed(3)})`
          : `rgba(9, 9, 11, ${(alpha * 0.95).toFixed(3)})`;

        ctx.beginPath();
        ctx.moveTo(p1.px, p1.py);
        ctx.lineTo(p2.px, p2.py);
        ctx.stroke();
      }

      // Draw vertices back-to-front with subtle cyan glow on front points
      const sortedVertices = [...projected].sort((v1, v2) => v1.z - v2.z);
      for (const v of sortedVertices) {
        const depthT = Math.max(0, Math.min(1, (v.z + 1) / 2));
        const radius = 1.4 + depthT * 0.7;

        ctx.save();
        if (depthT > 0.55) {
          ctx.shadowBlur = 8;
          ctx.shadowColor = isDark
            ? "rgba(56, 189, 248, 0.75)"
            : "rgba(8, 145, 178, 0.45)";
          ctx.fillStyle = isDark
            ? `rgba(56, 189, 248, ${(0.55 + depthT * 0.35).toFixed(3)})`
            : `rgba(8, 145, 178, ${(0.6 + depthT * 0.35).toFixed(3)})`;
        } else {
          ctx.fillStyle = isDark
            ? `rgba(255, 255, 255, ${(0.12 + depthT * 0.35).toFixed(3)})`
            : `rgba(9, 9, 11, ${(0.14 + depthT * 0.32).toFixed(3)})`;
        }

        ctx.beginPath();
        ctx.arc(v.px, v.py, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      syncCanvasSize();
      if (prefersReducedMotion) renderFrame();
    });
    resizeObserver.observe(container);

    const themeObserver = new MutationObserver(() => {
      if (prefersReducedMotion) renderFrame();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    if (prefersReducedMotion) {
      renderFrame();
      return () => {
        resizeObserver.disconnect();
        themeObserver.disconnect();
      };
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetOffsetY = nx * 0.65;
      targetOffsetX = -ny * 0.65;
    };

    const onPointerLeave = () => {
      targetOffsetX = 0;
      targetOffsetY = 0;
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Smooth autonomous rotation
      baseAngleX += dt * 0.18;
      baseAngleY += dt * 0.28;

      // Smooth exponential lerp toward cursor tilt (and back to 0 on leave)
      const ease = 1 - Math.exp(-dt * 6);
      offsetX += (targetOffsetX - offsetX) * ease;
      offsetY += (targetOffsetY - offsetY) * ease;

      renderFrame();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative flex min-h-[240px] w-full flex-1 items-center justify-center overflow-hidden"
      aria-label="Interactive 3D wireframe icosahedron"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
