"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { SectionBand, SectionHeader } from "@/components/GridFrame";
import ProjectTile from "@/components/ProjectTile";
import TitleTransition from "@/components/TitleTransition";
import { ProjectData, type Project } from "@/data/projects";

const CATEGORIES = ["All", "Systems", "Full-Stack", "Mobile", "Machine Learning", "Algorithms"];

export default function ProjectsExplorer() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [query, setQuery] = useState<string>("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ProjectData.filter((project) => {
      const matchesCategory =
        selectedCategory === "All" || project.category === selectedCategory;
      const matchesQuery =
        !q ||
        project.title.toLowerCase().includes(q) ||
        project.tagline.toLowerCase().includes(q) ||
        project.techStack.some((t) => t.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, query]);

  const flagship = filtered.filter((p) => p.tier === "flagship");
  const archive = filtered.filter((p) => p.tier === "archive");

  return (
    <div className="flex flex-col">
      {/* Filter Controls */}
      <SectionBand>
        <div className="flex flex-col gap-4 bg-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter projects by category">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`relative rounded-[3px] border px-2.5 py-1 font-mono text-xs transition-colors cursor-pointer ${
                    active
                      ? "border-transparent text-foreground"
                      : "border-border bg-background text-muted hover:border-foreground/30 hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="projects-category-pill"
                      transition={{ type: "spring", stiffness: 450, damping: 35 }}
                      className="absolute inset-0 rounded-[3px] border border-accent bg-accent-soft"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-subtle" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by stack or keyword..."
              aria-label="Filter projects"
              className="h-8 w-full rounded-[3px] border border-border bg-background pr-3 pl-8 font-mono text-xs text-foreground placeholder:text-subtle focus:border-accent focus:outline-none"
            />
          </div>
        </div>
      </SectionBand>

      {filtered.length === 0 ? (
        <SectionBand withCrosshairs={false}>
          <div className="bg-surface px-5 py-14 text-center font-mono text-xs text-subtle sm:px-7">
            No projects match the current filter.
          </div>
        </SectionBand>
      ) : (
        <>
          {flagship.length > 0 && (
            <SectionBand withCrosshairs={archive.length > 0}>
              <SectionHeader index="01" title="Flagship Builds" />
              <div className="grid grid-cols-1 gap-px bg-border md:grid-cols-2">
                {flagship.map((project: Project, idx: number) => (
                  <ProjectTile key={project.slug} project={project} index={idx} />
                ))}
              </div>
            </SectionBand>
          )}

          {archive.length > 0 && (
            <SectionBand withCrosshairs={false}>
              <SectionHeader
                index={flagship.length > 0 ? "02" : "01"}
                title="Earlier Builds & Experiments"
              />
              <div className="divide-y divide-border bg-surface">
                {archive.map((project) => (
                  <div
                    key={project.slug}
                    className="group grid grid-cols-1 items-center gap-3 px-5 py-4 transition-colors hover:bg-surface-subtle/60 sm:grid-cols-12 sm:px-7"
                  >
                    <div className="sm:col-span-4">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="text-sm font-medium text-foreground transition-colors group-hover:text-accent"
                      >
                        <TitleTransition name={`project-title-${project.slug}`}>
                          <span className="inline-block">{project.title}</span>
                        </TitleTransition>
                      </Link>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-subtle">
                        {project.category}
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-muted sm:col-span-5">
                      {project.tagline}
                    </p>

                    <div className="flex items-center justify-between gap-3 sm:col-span-3 sm:justify-end">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-1 font-mono text-xs text-foreground transition-colors hover:text-accent"
                      >
                        <span>Details</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                      {project.links[0] && (
                        <a
                          href={project.links[0].url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-xs text-muted transition-colors hover:text-foreground"
                        >
                          <span>{project.links[0].label}</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </SectionBand>
          )}
        </>
      )}
    </div>
  );
}
