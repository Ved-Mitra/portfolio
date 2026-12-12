"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import {
  getIsThemeSweeping,
  subscribeThemeSweep,
  switchThemeWithSweep,
} from "@/lib/themeTransition";

const emptySubscribe = () => () => {};

export default function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const isSweeping = useSyncExternalStore(
    subscribeThemeSweep,
    getIsThemeSweeping,
    () => false
  );

  const activeTheme = resolvedTheme ?? theme ?? "dark";
  const isDark = activeTheme === "dark";

  return (
    <button
      type="button"
      data-theme-toggle
      disabled={isSweeping}
      aria-busy={isSweeping}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        void switchThemeWithSweep(isDark ? "light" : "dark", setTheme, {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        });
      }}
      aria-label={mounted ? `Switch to ${isDark ? "light" : "dark"} mode` : "Toggle color theme"}
      title={
        isSweeping
          ? "Theme transition in progress..."
          : mounted
            ? `Switch to ${isDark ? "light" : "dark"} mode`
            : "Toggle theme"
      }
      className="inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-border bg-surface text-muted transition-colors hover:border-foreground/30 hover:text-foreground disabled:cursor-wait disabled:opacity-50 cursor-pointer"
    >
      {mounted ? (
        isDark ? (
          <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
        ) : (
          <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
        )
      ) : (
        <span className="h-3.5 w-3.5" aria-hidden="true" />
      )}
    </button>
  );
}
