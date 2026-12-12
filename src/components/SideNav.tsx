"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const SIDE_LINKS = [
  { href: "/projects", label: "projects" },
  { href: "/blogs", label: "blogs" },
  { href: "/resume", label: "resume" },
];

export default function SideNav() {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Document navigation"
      className="pointer-events-none absolute top-0 right-full hidden h-full pr-[10px] min-[1140px]:block"
    >
      <nav className="pointer-events-auto sticky top-20 flex w-28 flex-col gap-1 py-4">
        <div className="mb-1.5 px-2.5 font-mono text-[10px] uppercase tracking-widest text-subtle">
          Outline
        </div>

        {SIDE_LINKS.map(({ href, label }) => {
          const isActive = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={`relative flex items-center justify-between rounded-[3px] px-2.5 py-1.5 font-mono text-xs transition-colors ${
                isActive ? "text-foreground" : "text-muted hover:text-foreground"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="side-nav-pill"
                  transition={{ type: "spring", stiffness: 440, damping: 34 }}
                  className="absolute inset-0 rounded-[3px] border border-border bg-surface-subtle"
                  aria-hidden="true"
                />
              )}
              {isActive && (
                <motion.span
                  layoutId="side-nav-bar"
                  transition={{ type: "spring", stiffness: 440, damping: 34 }}
                  className="absolute top-1.5 right-0 bottom-1.5 w-[2px] rounded-full bg-accent"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">/{label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
