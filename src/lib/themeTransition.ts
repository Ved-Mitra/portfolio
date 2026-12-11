export const BOX_SIZE_PX = 1000;
export const SWEEP_DURATION_MS = 2000;

export type ThemeMode = "light" | "dark";

interface GridBox {
  cx: number;
  cy: number;
  tStart: number;
}

let sweeping = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

export function subscribeThemeSweep(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getIsThemeSweeping(): boolean {
  return sweeping;
}

function buildCenteredBoxes(width: number, height: number): GridBox[] {
  const centerX = width / 2;
  const centerY = height / 2;
  const half = BOX_SIZE_PX / 2;

  const minCol = Math.floor((0 - (centerX - half)) / BOX_SIZE_PX);
  const maxCol = Math.floor((width - (centerX - half)) / BOX_SIZE_PX);
  const minRow = Math.floor((0 - (centerY - half)) / BOX_SIZE_PX);
  const maxRow = Math.floor((height - (centerY - half)) / BOX_SIZE_PX);

  const raw: { cx: number; cy: number; dist: number }[] = [];
  let maxDist = 0;

  for (let row = minRow; row <= maxRow; row++) {
    for (let col = minCol; col <= maxCol; col++) {
      const cx = centerX + col * BOX_SIZE_PX;
      const cy = centerY + row * BOX_SIZE_PX;
      const dist = Math.hypot(cx - centerX, cy - centerY);
      if (dist > maxDist) maxDist = dist;
      raw.push({ cx, cy, dist });
    }
  }

  const denom = maxDist > 0 ? maxDist : 1;
  return raw.map((box) => ({
    cx: box.cx,
    cy: box.cy,
    tStart: (box.dist / denom) * 0.72,
  }));
}

function createMaskSvgDataUrl(
  width: number,
  height: number,
  boxes: GridBox[],
  progress: number
): string {
  const localWindow = 0.28;
  let rects = "";

  for (const box of boxes) {
    if (progress <= box.tStart) continue;
    const rawLocal = Math.min(1, (progress - box.tStart) / localWindow);
    // Cubic ease-out per box
    const eased = 1 - Math.pow(1 - rawLocal, 3);
    const size = Math.round(BOX_SIZE_PX * eased * 10) / 10;
    if (size <= 0) continue;

    const x = Math.round((box.cx - size / 2) * 10) / 10;
    const y = Math.round((box.cy - size / 2) * 10) / 10;
    rects += `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="white"/>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">${rects}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

function applyThemeSynchronously(
  nextTheme: ThemeMode,
  setTheme: (theme: string) => void
) {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(nextTheme);
  root.style.colorScheme = nextTheme;
  setTheme(nextTheme);
}

export async function switchThemeWithSweep(
  nextTheme: ThemeMode,
  setTheme: (theme: string) => void
): Promise<void> {
  if (sweeping) return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const startViewTransition = (
    document as Document & {
      startViewTransition?: (cb: () => void) => {
        ready: Promise<void>;
        finished: Promise<void>;
      };
    }
  ).startViewTransition?.bind(document);

  if (prefersReducedMotion || !startViewTransition) {
    applyThemeSynchronously(nextTheme, setTheme);
    return;
  }

  sweeping = true;
  notify();

  const root = document.documentElement;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const boxes = buildCenteredBoxes(width, height);

  const styleEl = document.createElement("style");
  styleEl.id = "vt-theme-sweep-style";
  styleEl.textContent = `
    ::view-transition-old(root),
    ::view-transition-new(root) {
      animation: none !important;
      mix-blend-mode: normal !important;
    }
    ::view-transition-old(root) {
      z-index: 1;
    }
    ::view-transition-new(root) {
      z-index: 2;
      -webkit-mask-image: var(--vt-mask);
      mask-image: var(--vt-mask);
      -webkit-mask-repeat: no-repeat;
      mask-repeat: no-repeat;
      -webkit-mask-size: 100% 100%;
      mask-size: 100% 100%;
    }
  `;

  root.style.setProperty("--vt-mask", createMaskSvgDataUrl(width, height, boxes, 0));
  document.head.appendChild(styleEl);

  try {
    const transition = startViewTransition(() => {
      applyThemeSynchronously(nextTheme, setTheme);
    });

    await transition.ready;

    await new Promise<void>((resolve) => {
      const startTime = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / SWEEP_DURATION_MS);
        root.style.setProperty(
          "--vt-mask",
          createMaskSvgDataUrl(width, height, boxes, progress)
        );

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          resolve();
        }
      };

      requestAnimationFrame(tick);
    });

    await transition.finished.catch(() => undefined);
  } catch {
    applyThemeSynchronously(nextTheme, setTheme);
  } finally {
    root.style.removeProperty("--vt-mask");
    styleEl.remove();
    sweeping = false;
    notify();
  }
}
