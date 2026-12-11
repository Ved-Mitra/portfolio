"use client";

import { Check, Copy } from "lucide-react";
import { type ComponentPropsWithoutRef, useRef, useState } from "react";

export default function MdxPre({
  children,
  className = "",
  ...props
}: ComponentPropsWithoutRef<"pre">) {
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const text = preRef.current?.innerText ?? "";
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard write unavailable
    }
  }

  return (
    <div className="group relative my-6">
      <button
        type="button"
        onClick={handleCopy}
        aria-label="Copy code snippet"
        className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-[3px] border border-border bg-surface-subtle px-2 py-1 font-mono text-[10px] text-muted opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100 hover:text-foreground cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="h-3 w-3 text-accent" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" />
            <span>Copy</span>
          </>
        )}
      </button>
      <pre ref={preRef} className={className} {...props}>
        {children}
      </pre>
    </div>
  );
}
