"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Command, Terminal } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { Crosshair, SWISS_FRAME_ROW } from "./GridFrame";

const MOBILE_LINKS = [
  { href: "/projects", label: "projects" },
  { href: "/blogs", label: "blogs" },
  { href: "/resume", label: "resume" },
];

export function openCommandMenu() {
  window.dispatchEvent(new Event("open-command-menu"));
}

export function openTerminal() {
  window.dispatchEvent(new Event("open-terminal"));
}

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/85 backdrop-blur-md">
      <div className={SWISS_FRAME_ROW}>
        <div className="hidden md:block" aria-hidden="true" />

        <div className="relative flex h-14 items-center justify-between border-x border-border px-5 sm:px-7">
          <Crosshair className="absolute -bottom-[6.5px] -left-[6.5px]" />
          <Crosshair className="absolute -bottom-[6.5px] -right-[6.5px]" />

          <Link
            href="/"
            className="group flex items-center gap-2.5 font-mono text-sm font-semibold tracking-tight text-foreground"
          >
            <span className="grid h-5 w-5 place-items-center rounded-[3px] border border-border bg-surface text-[10px] font-bold text-accent transition-colors group-hover:border-accent">
              V
            </span>
            <span>ved-mitra</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openTerminal}
              aria-label="Open interactive terminal"
              title="Open terminal (Ctrl+`)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-border bg-surface text-muted transition-colors hover:border-foreground/30 hover:text-foreground cursor-pointer"
            >
              <Terminal className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={openCommandMenu}
              aria-label="Open command menu"
              className="inline-flex h-8 items-center gap-2 rounded-[3px] border border-border bg-surface px-2.5 font-mono text-[11px] text-muted transition-colors hover:border-foreground/30 hover:text-foreground cursor-pointer"
            >
              <Command className="h-3 w-3" />
              <span className="hidden sm:inline">K</span>
            </button>

            <ThemeToggle />
          </div>
        </div>

        <div className="hidden min-[1140px]:block" aria-hidden="true" />
      </div>

      {/* Compact sub-navigation visible on mobile (< 768px) */}
      <nav
        aria-label="Mobile section navigation"
        className="border-t border-border bg-background/95 md:hidden"
      >
        <div className="mx-auto w-full px-3 sm:px-4">
          <div className="flex items-center gap-1 border-x border-border px-4 py-1.5">
            {MOBILE_LINKS.map(({ href, label }) => {
              const isActive = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`relative rounded-[3px] px-2.5 py-1 font-mono text-xs transition-colors ${
                    isActive ? "text-foreground" : "text-muted hover:text-foreground"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="mobile-nav-pill"
                      transition={{ type: "spring", stiffness: 440, damping: 34 }}
                      className="absolute inset-0 rounded-[3px] border border-border bg-surface-subtle"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </header>
  );
}
