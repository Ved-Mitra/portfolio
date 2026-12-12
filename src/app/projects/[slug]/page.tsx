import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, BookOpen } from "lucide-react";
import { SectionBand, SectionHeader } from "@/components/GridFrame";
import TitleTransition from "@/components/TitleTransition";
import { ProjectData, getProjectBySlug } from "@/data/projects";
import { getPostBySlug } from "@/lib/blogs";

export async function generateStaticParams() {
  return ProjectData.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };

  return {
    title: project.title,
    description: project.tagline,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const relatedPost = project.relatedBlogSlug
    ? getPostBySlug(project.relatedBlogSlug)
    : null;

  return (
    <div className="flex flex-col">
      <SectionBand className="bg-swiss-dots">
        <div className="bg-background/90 px-5 py-8 sm:px-7 sm:py-10">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to projects</span>
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-widest text-subtle">
            <span className="text-accent">{project.category}</span>
            <span>·</span>
            <span>{project.status}</span>
          </div>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            <TitleTransition name={`project-title-${project.slug}`}>
              <span className="inline-block">{project.title}</span>
            </TitleTransition>
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            {project.tagline}
          </p>

          {project.links.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2.5">
              {project.links.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[3px] border border-border bg-surface px-3.5 py-2 font-mono text-xs font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-surface-subtle"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          )}
        </div>
      </SectionBand>

      <SectionBand withCrosshairs={Boolean(relatedPost)}>
        <div className="grid grid-cols-1 divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="space-y-8 bg-surface p-6 sm:p-8 md:col-span-2">
            <section className="space-y-3">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
                Overview
              </h2>
              <div className="text-sm leading-relaxed text-muted sm:text-base">
                {project.description}
              </div>
            </section>

            <section className="space-y-3 border-t border-border pt-6">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
                Architecture &amp; Implementation
              </h2>
              <div className="text-sm leading-relaxed sm:text-base">{project.features}</div>
            </section>
          </div>

          <aside className="flex flex-col divide-y divide-border bg-background">
            <div className="p-6">
              <div className="font-mono text-[10px] uppercase tracking-widest text-subtle">
                Tech Stack
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-[2px] border border-border bg-surface px-2.5 py-1 font-mono text-xs text-foreground"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-6">
              <div className="font-mono text-[10px] uppercase tracking-widest text-subtle">
                Metadata
              </div>
              <dl className="mt-3 space-y-2.5 font-mono text-xs">
                <div className="flex items-center justify-between">
                  <dt className="text-subtle">Category</dt>
                  <dd className="text-foreground">{project.category}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-subtle">Tier</dt>
                  <dd className="uppercase text-foreground">{project.tier}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-subtle">Status</dt>
                  <dd className="text-foreground">{project.status}</dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </SectionBand>

      {relatedPost && (
        <SectionBand withCrosshairs={false}>
          <SectionHeader index="02" title="Related Deep Dive" />
          <Link
            href={`/blogs/${relatedPost.slug}`}
            className="group flex flex-col justify-between gap-3 bg-surface p-6 transition-colors hover:bg-surface-subtle sm:flex-row sm:items-center sm:px-7"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-mono text-xs text-accent">
                <BookOpen className="h-3.5 w-3.5" />
                <span>Technical Article · {relatedPost.readingTime}</span>
              </div>
              <div className="text-base font-medium text-foreground group-hover:text-accent">
                {relatedPost.title}
              </div>
            </div>
            <span className="font-mono text-xs text-muted group-hover:text-foreground">
              Read article →
            </span>
          </Link>
        </SectionBand>
      )}
    </div>
  );
}
