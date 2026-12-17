"use client";

import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import DitherNameWater from "./DitherNameWater";
import { Crosshair, SWISS_FRAME_ROW } from "./GridFrame";

const EMAIL = "vermavedmitra@gmail.com";

export default function Footer() {
  const [copied, setCopied] = useState(false);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  }

  return (
    <footer className="relative z-10 mt-auto w-full border-t border-border bg-background">
      <div className={SWISS_FRAME_ROW}>
        <div className="hidden md:block" aria-hidden="true" />
        <div className="relative border-x border-border">
          <Crosshair className="absolute -top-[6.5px] -left-[6.5px]" />
          <Crosshair className="absolute -top-[6.5px] -right-[6.5px]" />

        <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <div className="flex flex-col justify-between gap-3 px-5 py-5 sm:px-7">
            <div className="flex items-center gap-2 font-mono text-xs text-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              <span>Ved Mitra Verma</span>
            </div>
            <p className="font-mono text-[11px] text-subtle">
              © {new Date().getFullYear()} · Built with Next.js &amp; Swiss Grid Precision · Press{" "}
              <kbd className="rounded-[2px] border border-border bg-surface px-1 py-0.5 text-[10px] text-foreground">
                ⌘K
              </kbd>{" "}
              or{" "}
              <kbd className="rounded-[2px] border border-border bg-surface px-1 py-0.5 text-[10px] text-foreground">
                /
              </kbd>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:justify-end sm:px-7">
            <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-muted">
              <Link href="/projects" className="transition-colors hover:text-foreground">
                Projects
              </Link>
              <Link href="/blogs" className="transition-colors hover:text-foreground">
                Blogs
              </Link>
              <Link href="/resume" className="transition-colors hover:text-foreground">
                Resume
              </Link>
              <a
                href="https://github.com/Ved-Mitra"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-foreground"
              >
                GitHub
              </a>
              <a
                href="https://linkedin.com/in/ved-mitra-verma-64a753313"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-foreground"
              >
                LinkedIn
              </a>
              <a
                href="https://x.com/MitraVedxyz"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-foreground"
              >
                X
              </a>
            </div>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1.5 rounded-[3px] border border-border bg-surface px-2.5 py-1.5 font-mono text-[11px] text-foreground transition-colors hover:border-foreground/30 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-accent" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3 text-muted" />
                  <span>{EMAIL}</span>
                </>
              )}
            </button>
          </div>
        </div>
        </div>
        <div className="hidden min-[1140px]:block" aria-hidden="true" />
      </div>

      <div className="w-full border-t border-border pb-20">
        <DitherNameWater />
      </div>
    </footer>
  );
}
