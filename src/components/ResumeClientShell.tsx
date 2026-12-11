"use client";

import dynamic from "next/dynamic";

const ResumeViewer = dynamic(() => import("@/components/ResumeViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[600px] items-center justify-center bg-surface font-mono text-xs text-subtle">
      Initializing PDF viewer...
    </div>
  ),
});

export default function ResumeClientShell() {
  return <ResumeViewer />;
}
