import type { Metadata } from "next";
import { SectionBand } from "@/components/GridFrame";
import ProjectsExplorer from "@/components/ProjectsExplorer";
import { ProjectData } from "@/data/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Systems, full-stack, mobile, and machine learning projects built from first principles.",
};

export default function ProjectsPage() {
  return (
    <div className="flex flex-col">
      <SectionBand className="bg-swiss-dots">
        <div className="bg-background/90 px-5 py-10 sm:px-7 sm:py-12">
          <div className="mb-3 font-mono text-xs uppercase tracking-widest text-accent tabular-nums">
            Index / {String(ProjectData.length).padStart(2, "0")} Projects
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Projects
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Engineering builds spanning operating systems, C++ automatic differentiation, graph
            analytics, mobile audio sync, and full-stack software.
          </p>
        </div>
      </SectionBand>

      <ProjectsExplorer />
    </div>
  );
}
