import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

export const SWISS_FRAME_ROW =
  "mx-auto w-full max-w-[1034px] px-3 sm:px-4 md:grid md:grid-cols-[106px_minmax(0,1fr)] min-[1140px]:max-w-[1140px] min-[1140px]:grid-cols-[106px_minmax(0,896px)_106px]";

export function Crosshair({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      className={`pointer-events-none h-3 w-3 text-subtle select-none ${className}`}
      fill="none"
    >
      <path d="M6 0V12M0 6H12" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function SectionBand({
  children,
  className = "",
  withCrosshairs = true,
  id,
}: {
  children: ReactNode;
  className?: string;
  withCrosshairs?: boolean;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={`relative border-b border-border ${className}`}
    >
      {withCrosshairs && (
        <>
          <Crosshair className="absolute -bottom-[6.5px] -left-[6.5px] z-20" />
          <Crosshair className="absolute -bottom-[6.5px] -right-[6.5px] z-20" />
        </>
      )}
      {children}
    </section>
  );
}

export function SectionHeader({
  index,
  title,
  href,
  linkLabel,
}: {
  index: string;
  title: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-border bg-surface-subtle/60 px-5 py-3 sm:px-7">
      <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-widest">
        <span className="text-accent tabular-nums">{index}</span>
        <span className="text-subtle">/</span>
        <h2 className="font-semibold text-foreground">{title}</h2>
      </div>
      {href && linkLabel && (
        <Link
          href={href}
          className="group inline-flex items-center gap-1 font-mono text-xs text-muted transition-colors hover:text-foreground"
        >
          <span>{linkLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      )}
    </div>
  );
}
