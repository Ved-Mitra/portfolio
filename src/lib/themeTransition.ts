export const SWEEP_DURATION_MS = 1000;

export type ThemeMode = "light" | "dark";

export interface SweepOrigin {
  x: number;
  y: number;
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

function resolveOrigin(origin?: SweepOrigin): SweepOrigin {
  if (origin) return origin;

  const toggleEl = document.querySelector<HTMLElement>("[data-theme-toggle]");
  if (toggleEl) {
    const rect = toggleEl.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }
  }

  return {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  };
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
  setTheme: (theme: string) => void,
  origin?: SweepOrigin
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

  const { x, y } = resolveOrigin(origin);
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const styleEl = document.createElement("style");
  styleEl.id = "vt-theme-sweep-style";
  styleEl.textContent = `
    ::view-transition-old(root),
    ::view-transition-new(root) {
      animation: none;
      mix-blend-mode: normal;
    }
    ::view-transition-old(root) {
      z-index: 1;
    }
    ::view-transition-new(root) {
      z-index: 2;
    }
  `;
  document.head.appendChild(styleEl);

  try {
    const transition = startViewTransition(() => {
      applyThemeSynchronously(nextTheme, setTheme);
    });

    await transition.ready;

    const clipAnimation = document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${endRadius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: SWEEP_DURATION_MS,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        pseudoElement: "::view-transition-new(root)",
        fill: "forwards",
      }
    );

    await Promise.allSettled([clipAnimation.finished, transition.finished]);
  } catch {
    applyThemeSynchronously(nextTheme, setTheme);
  } finally {
    styleEl.remove();
    sweeping = false;
    notify();
  }
}
