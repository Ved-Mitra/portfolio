"use client";

import { useEffect, useRef } from "react";

type Vec3 = readonly [number, number, number];
type Edge = readonly [number, number];
type Quad = readonly [number, number, number, number];

const OUTER_VERTICES: Vec3[] = [
  [-1, -1, -1],
  [1, -1, -1],
  [1, 1, -1],
  [-1, 1, -1],
  [-1, -1, 1],
  [1, -1, 1],
  [1, 1, 1],
  [-1, 1, 1],
];

const INNER_SCALE = 0.46;
const INNER_VERTICES: Vec3[] = OUTER_VERTICES.map(([x, y, z]) => [
  x * INNER_SCALE,
  y * INNER_SCALE,
  z * INNER_SCALE,
]);

const CUBE_EDGES: Edge[] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 4],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
];

const CUBE_FACES: Quad[] = [
  [0, 1, 2, 3], // back
  [4, 5, 6, 7], // front
  [0, 1, 5, 4], // top
  [2, 3, 7, 6], // bottom
  [0, 3, 7, 4], // left
  [1, 2, 6, 5], // right
];

interface EnergyMote {
  baseX: number;
  baseY: number;
  baseZ: number;
  speed: number;
  phase: number;
  radius: number;
}

// 22 deterministic motes trapped inside the cube's inner volume
const ENERGY_MOTES: EnergyMote[] = Array.from({ length: 22 }, (_, i) => {
  const s1 = Math.sin((i + 1) * 12.9898) * 43758.5453;
  const s2 = Math.sin((i + 1) * 78.233) * 24634.6345;
  const s3 = Math.sin((i + 1) * 39.425) * 19283.4712;
  const frac = (n: number) => n - Math.floor(n);

  return {
    baseX: (frac(s1) * 2 - 1) * 0.72,
    baseY: (frac(s2) * 2 - 1) * 0.72,
    baseZ: (frac(s3) * 2 - 1) * 0.72,
    speed: 0.65 + frac(s1 + s2) * 0.9,
    phase: frac(s2 + s3) * Math.PI * 2,
    radius: 0.9 + frac(s3) * 1.1,
  };
});

function rotate3D([x, y, z]: Vec3, rx: number, ry: number, rz: number): Vec3 {
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y1 = y * cosX - z * sinX;
  const z1 = y * sinX + z * cosX;

  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x2 = x * cosY + z1 * sinY;
  const z2 = -x * sinY + z1 * cosY;

  const cosZ = Math.cos(rz);
  const sinZ = Math.sin(rz);
  const x3 = x2 * cosZ - y1 * sinZ;
  const y3 = x2 * sinZ + y1 * cosZ;

  return [x3, y3, z2];
}

export default function TesseractCanvas() {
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

    let angleX = 0.52;
    let angleY = 0.68;
    const angleZ = 0.16;
    let tiltX = 0;
    let tiltY = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let hoverEnergy = 0;
    let targetHoverEnergy = 0;
    let elapsedTime = 0;

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);
      if (width <= 0 || height <= 0) return;

      const isDark = document.documentElement.classList.contains("dark");
      const pulse = 0.5 + 0.5 * Math.sin(elapsedTime * 2.1);
      const bobY = prefersReducedMotion
        ? 0
        : Math.sin(elapsedTime * 1.35) * Math.min(width, height) * 0.018;

      const cx = width / 2;
      const cy = height / 2 + bobY;
      const cubeScale = Math.min(width, height) * 0.19;
      const camDist = 4.2;
      const focal = cubeScale * 3.1;

      const rx = angleX + tiltX;
      const ry = angleY + tiltY;

      const project = (v: Vec3) => {
        const [x, y, z] = rotate3D(v, rx, ry, angleZ);
        const factor = focal / (camDist - z);
        return {
          px: cx + x * factor,
          py: cy + y * factor,
          z,
        };
      };

      const outerProj = OUTER_VERTICES.map(project);
      const innerProj = INNER_VERTICES.map(project);

      // 1. Soft multi-layered ambient cosmic blue aura behind the cube
      const auraRadius = cubeScale * (2.05 + pulse * 0.22 + hoverEnergy * 0.22);
      const auraGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, auraRadius);
      if (isDark) {
        auraGrad.addColorStop(
          0,
          `rgba(186, 230, 253, ${(0.22 + hoverEnergy * 0.08).toFixed(3)})`
        );
        auraGrad.addColorStop(
          0.26,
          `rgba(56, 189, 248, ${(0.28 + pulse * 0.05 + hoverEnergy * 0.08).toFixed(3)})`
        );
        auraGrad.addColorStop(
          0.62,
          `rgba(29, 78, 216, ${(0.12 + hoverEnergy * 0.04).toFixed(3)})`
        );
        auraGrad.addColorStop(1, "rgba(29, 78, 216, 0)");
      } else {
        auraGrad.addColorStop(0, "rgba(56, 189, 248, 0.22)");
        auraGrad.addColorStop(0.45, "rgba(14, 165, 233, 0.10)");
        auraGrad.addColorStop(1, "rgba(14, 165, 233, 0)");
      }
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, auraRadius, 0, Math.PI * 2);
      ctx.fill();

      // 2. Inner white-hot energy core + trapped drifting energy motes
      ctx.save();
      ctx.globalCompositeOperation = isDark ? "lighter" : "source-over";

      const coreRadius = cubeScale * (0.42 + pulse * 0.08 + hoverEnergy * 0.08);
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreRadius);
      coreGrad.addColorStop(
        0,
        `rgba(255, 255, 255, ${(0.88 + pulse * 0.12).toFixed(3)})`
      );
      coreGrad.addColorStop(
        0.24,
        `rgba(224, 242, 254, ${(0.72 + hoverEnergy * 0.15).toFixed(3)})`
      );
      coreGrad.addColorStop(
        0.55,
        `rgba(56, 189, 248, ${(0.32 + pulse * 0.08).toFixed(3)})`
      );
      coreGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreRadius, 0, Math.PI * 2);
      ctx.fill();

      for (const mote of ENERGY_MOTES) {
        const t = elapsedTime * mote.speed + mote.phase;
        const mx = mote.baseX + Math.sin(t) * 0.14;
        const my = mote.baseY + Math.cos(t * 1.17) * 0.14;
        const mz = mote.baseZ + Math.sin(t * 0.83) * 0.14;
        const mp = project([mx, my, mz]);
        const depthT = Math.max(0, Math.min(1, (mp.z + 1) / 2));
        const twinkle = 0.55 + 0.45 * Math.sin(t * 2.3);
        const alpha = (0.3 + depthT * 0.6) * twinkle;

        ctx.shadowBlur = 6;
        ctx.shadowColor = "#38bdf8";
        ctx.fillStyle = isDark
          ? `rgba(224, 242, 254, ${alpha.toFixed(3)})`
          : `rgba(2, 132, 199, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mp.px, mp.py, mote.radius * (0.75 + depthT * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 3. Translucent crystalline outer faces (painter's algorithm + additive glass)
      const sortedFaces = CUBE_FACES.map((face) => {
        const avgZ =
          (outerProj[face[0]].z +
            outerProj[face[1]].z +
            outerProj[face[2]].z +
            outerProj[face[3]].z) /
          4;
        return { face, avgZ };
      }).sort((a, b) => a.avgZ - b.avgZ);

      ctx.save();
      ctx.globalCompositeOperation = isDark ? "lighter" : "source-over";
      for (const { face, avgZ } of sortedFaces) {
        const pts = face.map((idx) => outerProj[idx]);
        const depthT = Math.max(0, Math.min(1, (avgZ + 1.2) / 2.4));

        const grad = ctx.createLinearGradient(
          pts[0].px,
          pts[0].py,
          pts[2].px,
          pts[2].py
        );
        if (isDark) {
          const lowA = 0.06 + depthT * 0.05 + hoverEnergy * 0.03;
          const highA = 0.14 + depthT * 0.08 + hoverEnergy * 0.05;
          grad.addColorStop(0, `rgba(56, 189, 248, ${lowA.toFixed(3)})`);
          grad.addColorStop(1, `rgba(14, 165, 233, ${highA.toFixed(3)})`);
        } else {
          const lowA = 0.06 + depthT * 0.05;
          const highA = 0.14 + depthT * 0.08;
          grad.addColorStop(0, `rgba(14, 165, 233, ${lowA.toFixed(3)})`);
          grad.addColorStop(1, `rgba(2, 132, 199, ${highA.toFixed(3)})`);
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(pts[0].px, pts[0].py);
        ctx.lineTo(pts[1].px, pts[1].py);
        ctx.lineTo(pts[2].px, pts[2].py);
        ctx.lineTo(pts[3].px, pts[3].py);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 4. Nested inner cube + 8 faint energy struts connecting inner to outer vertices
      ctx.save();
      ctx.lineWidth = 1;
      for (let i = 0; i < 8; i++) {
        const pIn = innerProj[i];
        const pOut = outerProj[i];
        const avgZ = (pIn.z + pOut.z) / 2;
        const depthT = Math.max(0, Math.min(1, (avgZ + 1.2) / 2.4));
        const strutAlpha = 0.12 + depthT * 0.22 + hoverEnergy * 0.08;

        ctx.strokeStyle = isDark
          ? `rgba(125, 211, 252, ${strutAlpha.toFixed(3)})`
          : `rgba(8, 145, 178, ${(strutAlpha * 1.1).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(pIn.px, pIn.py);
        ctx.lineTo(pOut.px, pOut.py);
        ctx.stroke();
      }

      for (const [a, b] of CUBE_EDGES) {
        const p1 = innerProj[a];
        const p2 = innerProj[b];
        const depthT = Math.max(0, Math.min(1, ((p1.z + p2.z) / 2 + 0.8) / 1.6));

        ctx.shadowBlur = 6;
        ctx.shadowColor = "#38bdf8";
        ctx.strokeStyle = isDark
          ? `rgba(186, 230, 253, ${(0.28 + depthT * 0.42).toFixed(3)})`
          : `rgba(2, 132, 199, ${(0.3 + depthT * 0.4).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(p1.px, p1.py);
        ctx.lineTo(p2.px, p2.py);
        ctx.stroke();
      }
      ctx.restore();

      // 5. Outer cube glowing edges (Pass 1: soft cyan glow, Pass 2: crisp 1px ice-white core)
      const sortedOuterEdges = CUBE_EDGES.map(([a, b]) => ({
        a,
        b,
        avgZ: (outerProj[a].z + outerProj[b].z) / 2,
      })).sort((e1, e2) => e1.avgZ - e2.avgZ);

      for (const { a, b, avgZ } of sortedOuterEdges) {
        const p1 = outerProj[a];
        const p2 = outerProj[b];
        const depthT = Math.max(0, Math.min(1, (avgZ + 1.2) / 2.4));

        // Pass 1: Wider soft cyan glow
        ctx.save();
        ctx.lineWidth = 3.2;
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#38bdf8";
        ctx.strokeStyle = isDark
          ? `rgba(56, 189, 248, ${(0.2 + depthT * 0.38 + hoverEnergy * 0.12).toFixed(3)})`
          : `rgba(14, 165, 233, ${(0.18 + depthT * 0.32).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(p1.px, p1.py);
        ctx.lineTo(p2.px, p2.py);
        ctx.stroke();
        ctx.restore();

        // Pass 2: Razor-sharp 1px ice-white/cyan core
        ctx.save();
        ctx.lineWidth = 1;
        ctx.strokeStyle = isDark
          ? `rgba(224, 242, 254, ${(0.45 + depthT * 0.45).toFixed(3)})`
          : `rgba(7, 89, 133, ${(0.45 + depthT * 0.45).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(p1.px, p1.py);
        ctx.lineTo(p2.px, p2.py);
        ctx.stroke();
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
      targetTiltY = nx * 0.65;
      targetTiltX = -ny * 0.65;
      targetHoverEnergy = 1;
    };

    const onPointerLeave = () => {
      targetTiltX = 0;
      targetTiltY = 0;
      targetHoverEnergy = 0;
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsedTime += dt;

      const ease = 1 - Math.exp(-dt * 5.5);
      hoverEnergy += (targetHoverEnergy - hoverEnergy) * ease;
      tiltX += (targetTiltX - tiltX) * ease;
      tiltY += (targetTiltY - tiltY) * ease;

      const speedMul = 1 + hoverEnergy * 0.65;
      angleX += dt * 0.16 * speedMul;
      angleY += dt * 0.25 * speedMul;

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
      className="relative flex min-h-[260px] w-full flex-1 items-center justify-center overflow-hidden"
      aria-label="Interactive 3D glowing Tesseract"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
