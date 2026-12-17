"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

type Vec4 = readonly [number, number, number, number];
type Edge = readonly [number, number];

// 16 vertices of a 4D hypercube (tesseract) at [±1, ±1, ±1, ±1]
const TESSERACT_VERTICES: Vec4[] = Array.from({ length: 16 }, (_, i) => [
  i & 1 ? 1 : -1,
  i & 2 ? 1 : -1,
  i & 4 ? 1 : -1,
  i & 8 ? 1 : -1,
]);

// 32 edges connecting vertices that differ in exactly 1 coordinate bit
const TESSERACT_EDGES: Edge[] = (() => {
  const edges: Edge[] = [];
  for (let i = 0; i < 16; i++) {
    for (let j = i + 1; j < 16; j++) {
      const xor = i ^ j;
      if (xor !== 0 && (xor & (xor - 1)) === 0) {
        edges.push([i, j]);
      }
    }
  }
  return edges;
})();

const JUMP_POINTS = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/blogs", label: "Blogs" },
  { href: "/resume", label: "Resume" },
];

const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/\\#*_";
const SPAWN_INTERVAL_S = 0.2; // 5 shooting stars per second
const emptySubscribe = () => () => {};

interface AmbientStar {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  vx: number;
  vy: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
}

function computeTrajectoryProgress(elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  if (elapsedMs >= 2000) return 100;

  if (elapsedMs < 1350) {
    const t = elapsedMs / 1350;
    const eased = 1 - Math.pow(1 - t, 3);
    return eased * 94;
  }

  if (elapsedMs < 1780) {
    const t = (elapsedMs - 1350) / (1780 - 1350);
    return 94 + t * 4.5;
  }

  const t = (elapsedMs - 1780) / (2000 - 1780);
  return 98.5 + t * 1.5;
}

function rotate4D(
  [x, y, z, w]: Vec4,
  axw: number,
  ayw: number,
  axz: number,
  ayz: number
): Vec4 {
  const cxw = Math.cos(axw);
  const sxw = Math.sin(axw);
  const x1 = x * cxw - w * sxw;
  const w1 = x * sxw + w * cxw;

  const cyw = Math.cos(ayw);
  const syw = Math.sin(ayw);
  const y1 = y * cyw - w1 * syw;
  const w2 = y * syw + w1 * cyw;

  const cxz = Math.cos(axz);
  const sxz = Math.sin(axz);
  const x2 = x1 * cxz - z * sxz;
  const z1 = x1 * sxz + z * cxz;

  const cyz = Math.cos(ayz);
  const syz = Math.sin(ayz);
  const y2 = y1 * cyz - z1 * syz;
  const z2 = y1 * syz + z1 * cyz;

  return [x2, y2, z2, w2];
}

export default function NotFoundExperience() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [arrived, setArrived] = useState<boolean>(false);
  const [targetWord, setTargetWord] = useState<"destination" | "nowhere">("destination");
  const [displayWord, setDisplayWord] = useState<string>("destination");

  const arrivedRef = useRef<boolean>(false);
  const reducedMotionRef = useRef<boolean>(false);
  const starsCanvasRef = useRef<HTMLCanvasElement>(null);
  const tesseractContainerRef = useRef<HTMLDivElement>(null);
  const tesseractCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    arrivedRef.current = arrived;
  }, [arrived]);

  // Lock body scroll while standalone 404 is mounted
  useEffect(() => {
    if (!mounted) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mounted]);

  // 2.0s trajectory loading phase (skips straight to final state under reduced motion)
  useEffect(() => {
    if (arrived) return;

    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    reducedMotionRef.current = isReduced;

    let rafId = 0;
    let doneTimer = 0;
    const start = performance.now();

    const step = (now: number) => {
      if (isReduced) {
        setReducedMotion(true);
        setProgress(100);
        setTargetWord("nowhere");
        setDisplayWord("nowhere");
        setArrived(true);
        return;
      }

      const elapsed = now - start;
      const pct = computeTrajectoryProgress(elapsed);
      setProgress(Math.round(pct));

      if (elapsed < 2000) {
        rafId = requestAnimationFrame(step);
      } else {
        setProgress(100);
        doneTimer = window.setTimeout(() => {
          setArrived(true);
        }, 120);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      if (doneTimer) clearTimeout(doneTimer);
    };
  }, [arrived]);

  // Toggle destination <-> nowhere every 2s after arrival
  useEffect(() => {
    if (!arrived || reducedMotion) return;

    const interval = window.setInterval(() => {
      setTargetWord((prev) => (prev === "destination" ? "nowhere" : "destination"));
    }, 2000);

    return () => clearInterval(interval);
  }, [arrived, reducedMotion]);

  // Fast ~180ms monochrome text-scramble decode on word swap
  useEffect(() => {
    if (!arrived || reducedMotion) return;

    const duration = 180;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const resolvedCount = Math.floor(t * targetWord.length);
      let next = "";

      for (let i = 0; i < targetWord.length; i++) {
        if (i < resolvedCount || t >= 1) {
          next += targetWord[i];
        } else {
          next += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        }
      }

      setDisplayWord(next);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayWord(targetWord);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [targetWord, arrived, reducedMotion]);

  // Full-viewport falling stars + 5/sec shooting stars background canvas
  useEffect(() => {
    if (!mounted) return;
    const canvas = starsCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const STAR_COUNT = 80;
    const ambientStars: AmbientStar[] = Array.from({ length: STAR_COUNT }, () => {
      const depth = 0.35 + Math.random() * 0.65;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.5 + depth * 1.0,
        alpha: 0.15 + depth * 0.3,
        vx: -8 * depth,
        vy: 14 * depth + 6,
      };
    });

    const shootingStars: ShootingStar[] = [];

    const spawnShootingStar = () => {
      if (shootingStars.length >= 40) return;
      const speed = 620 + Math.random() * 340;
      const angle = (126 + Math.random() * 16) * (Math.PI / 180); // top-right -> bottom-left
      shootingStars.push({
        x: width * (0.15 + Math.random() * 0.95),
        y: -24 + Math.random() * (height * 0.45),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 75 + Math.random() * 85,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.45,
      });
    };

    const syncSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();

    const drawStars = () => {
      ctx.clearRect(0, 0, width, height);

      for (const s of ambientStars) {
        ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const st of shootingStars) {
        const progressRatio = st.life / st.maxLife;
        const fade = Math.sin(progressRatio * Math.PI);
        const speedMag = Math.hypot(st.vx, st.vy) || 1;
        const tailX = st.x - (st.vx / speedMag) * st.length;
        const tailY = st.y - (st.vy / speedMag) * st.length;

        const grad = ctx.createLinearGradient(tailX, tailY, st.x, st.y);
        grad.addColorStop(0, "rgba(56, 189, 248, 0)");
        grad.addColorStop(0.55, `rgba(56, 189, 248, ${(0.35 * fade).toFixed(3)})`);
        grad.addColorStop(1, `rgba(255, 255, 255, ${(0.9 * fade).toFixed(3)})`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(st.x, st.y);
        ctx.stroke();

        ctx.fillStyle = `rgba(224, 242, 254, ${(0.95 * fade).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const onResize = () => {
      syncSize();
      if (isReduced) drawStars();
    };
    window.addEventListener("resize", onResize);

    if (isReduced) {
      drawStars();
      return () => {
        window.removeEventListener("resize", onResize);
      };
    }

    // Seed two initial streaks so the night sky is alive immediately
    spawnShootingStar();
    spawnShootingStar();

    let rafId = 0;
    let lastTime = performance.now();
    let spawnAccumulator = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      for (const s of ambientStars) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        if (s.x < -4) s.x = width + 4;
        if (s.x > width + 4) s.x = -4;
        if (s.y > height + 4) {
          s.y = -4;
          s.x = Math.random() * width;
        }
      }

      spawnAccumulator += dt;
      while (spawnAccumulator >= SPAWN_INTERVAL_S) {
        spawnAccumulator -= SPAWN_INTERVAL_S;
        spawnShootingStar();
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx * dt;
        st.y += st.vy * dt;
        st.life += dt;
        if (st.life >= st.maxLife) {
          shootingStars.splice(i, 1);
        }
      }

      drawStars();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, [mounted]);

  // 4D Tesseract HTML5 Canvas renderer
  useEffect(() => {
    if (!mounted) return;
    const container = tesseractContainerRef.current;
    const canvas = tesseractCanvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    reducedMotionRef.current = isReduced;

    let size = 220;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const syncSize = () => {
      const w = container.clientWidth || 220;
      const h = container.clientHeight || 220;
      size = Math.min(w, h);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();

    let axw = 0.55;
    let ayw = 0.35;
    let axz = 0.6;
    const ayz = 0.42;
    let energyMul = arrivedRef.current ? 1 : 2.3;

    const draw = () => {
      const w = container.clientWidth || 220;
      const h = container.clientHeight || 220;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const scale = size * 0.25;

      const coreR = scale * 0.72;
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR);
      coreGrad.addColorStop(0, "rgba(56, 189, 248, 0.24)");
      coreGrad.addColorStop(0.55, "rgba(56, 189, 248, 0.06)");
      coreGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx.fill();

      const jitter =
        !arrivedRef.current && !reducedMotionRef.current ? (Math.random() - 0.5) * 0.03 : 0;

      const projected = TESSERACT_VERTICES.map((v) => {
        const [rx, ry, rz, rw] = rotate4D(v, axw + jitter, ayw, axz, ayz);
        const wDist = 2.85;
        const wFactor = 1.65 / (wDist - rw);
        const x3 = rx * wFactor;
        const y3 = ry * wFactor;
        const z3 = rz * wFactor;

        const zDist = 4.2;
        const zFactor = (scale * 3.1) / (zDist - z3);
        return {
          px: cx + x3 * zFactor,
          py: cy + y3 * zFactor,
          depth: z3 + rw * 0.35,
        };
      });

      const sortedEdges = TESSERACT_EDGES.map(([a, b]) => ({
        a,
        b,
        avgDepth: (projected[a].depth + projected[b].depth) / 2,
      })).sort((e1, e2) => e1.avgDepth - e2.avgDepth);

      ctx.lineWidth = 1;
      for (const edge of sortedEdges) {
        const p1 = projected[edge.a];
        const p2 = projected[edge.b];
        const t = Math.max(0, Math.min(1, (edge.avgDepth + 1.4) / 2.8));
        const alpha = 0.12 + t * 0.7;

        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(p1.px, p1.py);
        ctx.lineTo(p2.px, p2.py);
        ctx.stroke();
      }

      for (const p of projected) {
        const t = Math.max(0, Math.min(1, (p.depth + 1.4) / 2.8));
        ctx.fillStyle =
          t > 0.65
            ? `rgba(186, 230, 253, ${(0.55 + t * 0.4).toFixed(3)})`
            : `rgba(255, 255, 255, ${(0.18 + t * 0.45).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.px, p.py, 1.1 + t * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      syncSize();
      if (reducedMotionRef.current) draw();
    });
    resizeObserver.observe(container);

    if (isReduced) {
      draw();
      return () => {
        resizeObserver.disconnect();
      };
    }

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const targetMul = arrivedRef.current ? 1 : 2.35;
      energyMul += (targetMul - energyMul) * Math.min(1, dt * 4);

      axw += dt * 0.36 * energyMul;
      ayw += dt * 0.22 * energyMul;
      axz += dt * 0.14 * energyMul;

      draw();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [mounted]);

  const isNowhere = targetWord === "nowhere";

  const overlay = (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#050505] text-white">
      {/* Full-viewport falling & shooting stars canvas */}
      <canvas
        ref={starsCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />

      {/* Centered borderless 404 experience */}
      <div className="relative z-10 flex w-full flex-col items-center justify-center px-5 py-8 text-center">
        <div className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">
          ERR 404 <span className="text-sky-400">{"//"}</span> SPATIAL JUMP
        </div>

        <div
          ref={tesseractContainerRef}
          className="my-6 h-[200px] w-[200px] sm:h-[220px] sm:w-[220px]"
          aria-label="Rotating 4D Tesseract hypercube"
        >
          <canvas ref={tesseractCanvasRef} className="block h-full w-full" />
        </div>

        <div className="flex min-h-[156px] w-full max-w-xl flex-col items-center justify-start">
          <AnimatePresence mode="wait">
            {!arrived ? (
              <motion.div
                key="trajectory-loading"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22 }}
                className="flex w-64 flex-col gap-2 pt-2 sm:w-72"
              >
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  <span>Calculating trajectory...</span>
                  <span className="tabular-nums text-white">{progress}%</span>
                </div>
                <div className="h-[2px] w-full overflow-hidden bg-white/10">
                  <div
                    className="h-full bg-sky-400 transition-[width] duration-75 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="trajectory-arrived"
                initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center gap-6"
              >
                <div className="space-y-2">
                  <h1 className="font-mono text-base font-medium tracking-tight text-white sm:text-lg">
                    You have arrived at your{" "}
                    <span className="inline-flex min-w-[11.5ch] justify-start">
                      <span
                        className={`inline-block px-1.5 py-0.5 font-mono transition-colors duration-150 ${
                          isNowhere
                            ? "bg-white text-black"
                            : "border border-white/20 bg-white/[0.04] text-white"
                        }`}
                      >
                        {displayWord}
                      </span>
                    </span>
                  </h1>
                  <p className="font-mono text-xs text-zinc-500">
                    Please select a jump point
                  </p>
                </div>

                <nav
                  aria-label="404 jump points"
                  className="flex flex-wrap items-center justify-center gap-2.5"
                >
                  {JUMP_POINTS.map((item, idx) => (
                    <motion.div
                      key={item.href}
                      initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.22,
                        delay: reducedMotion ? 0 : 0.06 * idx,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      <Link
                        href={item.href}
                        className="inline-flex items-center rounded-[3px] border border-white/15 bg-white/[0.03] px-3.5 py-2 font-mono text-xs text-white transition-colors hover:border-white/35 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-400"
                      >
                        {item.label}
                      </Link>
                    </motion.div>
                  ))}
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );

  if (mounted) {
    return createPortal(overlay, document.body);
  }

  return overlay;
}
