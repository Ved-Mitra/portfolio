import type { Metadata } from "next";
import { SectionBand } from "@/components/GridFrame";
import ResumeClientShell from "@/components/ResumeClientShell";

export const metadata: Metadata = {
  title: "Resume",
  description: "Curriculum vitae and technical resume of Ved Mitra Verma.",
};

export default function ResumePage() {
  return (
    <div className="flex flex-col">
      <SectionBand className="bg-swiss-dots">
        <div className="bg-background/90 px-5 py-10 sm:px-7 sm:py-12">
          <div className="mb-3 font-mono text-xs uppercase tracking-widest text-accent">
            Document / PDF
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Resume
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Rendered directly from the latest PDF artifact. View inline, zoom, or download a copy.
          </p>
        </div>
      </SectionBand>

      <SectionBand withCrosshairs={false}>
        <ResumeClientShell />
      </SectionBand>
    </div>
  );
}
