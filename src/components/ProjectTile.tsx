import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import TitleTransition from "@/components/TitleTransition";
import type { Project, ProjectStatus } from "@/data/projects";

function StatusBadge({ status }: { status: ProjectStatus }) {
  const dotColor =
    status === "Active"
      ? "bg-amber-400"
      : status === "v1 Complete"
        ? "bg-accent"
        : "bg-emerald-500";

  return (
    <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted">
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} aria-hidden="true" />
      {status}
    </span>
  );
}

export default function ProjectTile({
  project,
  index,
}: {
  project: Project;
  index?: number;
}) {
  const idxLabel =
    typeof index === "number" ? String(index + 1).padStart(2, "0") : null;

  return (
    <article className="group flex h-full flex-col justify-between bg-surface p-6 transition-colors hover:bg-surface-subtle/50 sm:p-7">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-subtle">
            {idxLabel && <span className="text-accent tabular-nums">{idxLabel}</span>}
            {idxLabel && <span>·</span>}
            <span>{project.category}</span>
          </div>
          <StatusBadge status={project.status} />
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            <Link
              href={`/projects/${project.slug}`}
              className="transition-colors hover:text-accent"
            >
              <TitleTransition name={`project-title-${project.slug}`}>
                <span className="inline-block">{project.title}</span>
              </TitleTransition>
            </Link>
          </h3>
          <p className="text-sm leading-relaxed text-muted">{project.tagline}</p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-4 border-t border-border pt-4">
        <div className="flex flex-wrap gap-1.5">
          {project.techStack.map((tech) => (
            <span
              key={tech}
              className="rounded-[2px] border border-border bg-background px-2 py-0.5 font-mono text-[11px] text-muted"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between gap-4">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-foreground transition-colors hover:text-accent"
          >
            <span>Case study</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>

          {project.links.length > 0 && (
            <div className="flex items-center gap-3">
              {project.links.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-xs text-muted transition-colors hover:text-foreground"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
