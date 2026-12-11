"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Command, Menu, Terminal, X } from "lucide-react";
import { useState } from "react";
import ThemeToggle from "./ThemeToggle";
import { Crosshair } from "./GridFrame";

const NAV_LINKS = [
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
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/85 backdrop-blur-md">
      <div className="relative mx-auto flex h-14 max-w-5xl items-center justify-between border-x border-border px-5 sm:px-7">
        <Crosshair className="absolute -bottom-[6.5px] -left-[6.5px]" />
        <Crosshair className="absolute -bottom-[6.5px] -right-[6.5px]" />

        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="group flex items-center gap-2.5 font-mono text-sm font-semibold tracking-tight text-foreground"
        >
          <span className="grid h-5 w-5 place-items-center rounded-[3px] border border-border bg-surface text-[10px] font-bold text-accent transition-colors group-hover:border-accent">
            V
          </span>
          <span>ved-mitra</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map(({ href, label }) => {
            const isActive = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={`inline-flex items-center gap-1.5 rounded-[3px] px-3 py-1.5 font-mono text-xs transition-colors ${
                  isActive
                    ? "bg-surface-subtle text-foreground border border-border"
                    : "text-muted border border-transparent hover:text-foreground"
                }`}
              >
                {isActive && (
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                )}
                <span>~/{label}</span>
              </Link>
            );
          })}
        </nav>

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
            className="hidden h-8 items-center gap-2 rounded-[3px] border border-border bg-surface px-2.5 font-mono text-[11px] text-muted transition-colors hover:border-foreground/30 hover:text-foreground sm:inline-flex cursor-pointer"
          >
            <Command className="h-3 w-3" />
            <span>K</span>
          </button>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-border bg-surface text-muted transition-colors hover:text-foreground md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-background md:hidden">
          <div className="mx-auto flex max-w-5xl flex-col divide-y divide-border border-x border-border">
            {NAV_LINKS.map(({ href, label }) => {
              const isActive = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between px-5 py-3 font-mono text-xs ${
                    isActive ? "bg-surface-subtle text-foreground" : "text-muted"
                  }`}
                >
                  <span>~/{label}</span>
                  {isActive && <span className="h-1.5 w-1.5 rounded-full bg-accent" />}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openTerminal();
              }}
              className="flex items-center justify-between px-5 py-3 text-left font-mono text-xs text-muted hover:text-foreground cursor-pointer"
            >
              <span>Terminal Shell</span>
              <span className="rounded-[2px] border border-border px-1.5 py-0.5 text-[10px]">
                Ctrl+`
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openCommandMenu();
              }}
              className="flex items-center justify-between px-5 py-3 text-left font-mono text-xs text-muted hover:text-foreground cursor-pointer"
            >
              <span>Command Palette</span>
              <span className="rounded-[2px] border border-border px-1.5 py-0.5 text-[10px]">
                ⌘K / /
              </span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
