"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { BlogHeading } from "@/lib/blogs";

export default function TableOfContents({
  headings,
}: {
  headings: BlogHeading[];
}) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");

  useEffect(() => {
    if (headings.length === 0) return;

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
          );
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-80px 0px -65% 0px",
        threshold: 0.1,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <nav aria-label="Table of contents" className="lg:sticky lg:top-20">
      <div className="mb-3 font-mono text-[10px] uppercase tracking-widest text-subtle">
        On This Page
      </div>
      <ul className="space-y-1 border-l border-border">
        {headings.map((heading) => {
          const isActive = activeId === heading.id;
          return (
            <li key={heading.id} className="relative">
              {isActive && (
                <motion.span
                  layoutId="toc-active-bar"
                  transition={{ type: "spring", stiffness: 450, damping: 35 }}
                  className="absolute top-1 -left-px bottom-1 w-[2px] bg-accent"
                  aria-hidden="true"
                />
              )}
              <a
                href={`#${heading.id}`}
                onClick={() => setActiveId(heading.id)}
                className={`block py-1 pr-2 font-mono text-[11px] leading-snug transition-colors ${
                  heading.level === 3 ? "pl-5" : "pl-3"
                } ${
                  isActive
                    ? "text-foreground"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {heading.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
