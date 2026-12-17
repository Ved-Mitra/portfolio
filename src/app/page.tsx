import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import { FaLinkedin } from "react-icons/fa";
import { SiGithub } from "react-icons/si";
import { SectionBand, SectionHeader } from "@/components/GridFrame";
import ActivitySection from "@/components/ActivitySection";
import LiveClock from "@/components/LiveClock";
import ProjectTile from "@/components/ProjectTile";
import TitleTransition from "@/components/TitleTransition";
import { getFeaturedProjects } from "@/data/projects";
import { getTechStack } from "@/helpers/techSkills";
import { fetchGitHubActivity, fetchLeetCodeActivity } from "@/lib/activity";
import { getAllPosts } from "@/lib/blogs";

export const revalidate = 300;

export default async function Home() {
  const featuredProjects = getFeaturedProjects();
  const techStack = getTechStack();
  const recentPosts = getAllPosts().slice(0, 3);
  const [githubActivity, leetcodeActivity] = await Promise.all([
    fetchGitHubActivity("Ved-Mitra"),
    fetchLeetCodeActivity("Ved_Mitra_Verma"),
  ]);

  return (
    <div className="flex flex-col">
      {/* 01 // HERO */}
      <SectionBand className="bg-swiss-dots">
        <div className="grid grid-cols-1 divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="flex flex-col justify-between gap-8 bg-background/90 p-6 sm:p-8 md:col-span-2">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 rounded-[3px] border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                <span>CS @ IIT Jodhpur · Systems &amp; Full-Stack</span>
              </div>

              <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
                Ved Mitra Verma
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-muted sm:text-base">
                I build things from scratch to understand how software works from first principles —
                operating systems, reverse-mode autograd engines, GPU pipelines, and real-time
                web &amp; mobile applications.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-2 rounded-[3px] bg-foreground px-4 py-2 font-mono text-xs font-medium text-background transition-opacity hover:opacity-90"
                >
                  <span>Explore Projects</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/blogs"
                  className="inline-flex items-center gap-2 rounded-[3px] border border-border bg-surface px-4 py-2 font-mono text-xs font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-surface-subtle"
                >
                  <span>Read Writing</span>
                </Link>
                <Link
                  href="/resume"
                  className="inline-flex items-center gap-1.5 rounded-[3px] border border-border bg-surface px-3.5 py-2 font-mono text-xs text-muted transition-colors hover:border-foreground/30 hover:text-foreground"
                >
                  <span>Resume</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="https://github.com/Ved-Mitra"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-border bg-surface text-muted transition-colors hover:border-foreground/30 hover:text-foreground"
                >
                  <SiGithub className="h-3.5 w-3.5" />
                </a>
                <a
                  href="https://linkedin.com/in/ved-mitra-verma-64a753313"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-border bg-surface text-muted transition-colors hover:border-foreground/30 hover:text-foreground"
                >
                  <FaLinkedin className="h-3.5 w-3.5" />
                </a>
                <a
                  href="https://x.com/MitraVedxyz"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X (Twitter)"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-border bg-surface font-mono text-xs text-muted transition-colors hover:border-foreground/30 hover:text-foreground"
                >
                  𝕏
                </a>
                <a
                  href="mailto:vermavedmitra@gmail.com"
                  aria-label="Email"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-border bg-surface text-muted transition-colors hover:border-foreground/30 hover:text-foreground"
                >
                  <Mail className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          <aside className="flex flex-col divide-y divide-border bg-surface">
            <div className="flex items-center justify-between px-5 py-3">
              <span className="font-mono text-[11px] uppercase tracking-widest text-subtle">
                Jodhpur, IN
              </span>
              <LiveClock />
            </div>

            <div className="flex flex-1 items-center justify-center p-6">
              <div className="relative aspect-square w-44 overflow-hidden rounded-[4px] border border-border bg-surface-subtle sm:w-48">
                <Image
                  src="/my-image.jpeg"
                  alt="Ved Mitra Verma"
                  fill
                  priority
                  sizes="192px"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="space-y-2 px-5 py-4">
              <div className="font-mono text-[10px] uppercase tracking-widest text-subtle">
                Currently Building
              </div>
              <div className="space-y-1.5 font-mono text-xs">
                <Link
                  href="/projects/autotype"
                  className="flex items-center justify-between text-foreground transition-colors hover:text-accent"
                >
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    <span>Autotype</span>
                  </span>
                  <span className="text-[11px] text-subtle">Rust</span>
                </Link>
                <Link
                  href="/projects/speakify"
                  className="flex items-center justify-between text-foreground transition-colors hover:text-accent"
                >
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    <span>Speakify</span>
                  </span>
                  <span className="text-[11px] text-subtle">Flutter</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </SectionBand>

      {/* 02 // SELECTED PROJECTS */}
      <SectionBand>
        <SectionHeader
          index="02"
          title="Selected Projects"
          href="/projects"
          linkLabel="All projects"
        />
        <div className="grid grid-cols-1 gap-px bg-border md:grid-cols-2">
          {featuredProjects.map((project, idx) => (
            <ProjectTile key={project.slug} project={project} index={idx} />
          ))}
        </div>
      </SectionBand>

      {/* 03 // TECHNICAL STACK */}
      <SectionBand>
        <SectionHeader index="03" title="Technical Stack" />
        <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2">
          {techStack.map((category) => (
            <div key={category.categoryName} className="flex flex-col gap-4 bg-surface p-6">
              <div className="flex items-center justify-between border-b border-border pb-2.5">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
                  {category.categoryName}
                </h3>
                <span className="font-mono text-[10px] text-accent">{category.code}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {category.items.map((skill) => (
                  <div
                    key={skill.name}
                    className="inline-flex items-center gap-2 rounded-[3px] border border-border bg-background px-2.5 py-1.5 text-xs text-foreground transition-colors hover:border-foreground/30"
                  >
                    <span className="flex items-center justify-center">{skill.icon}</span>
                    <span className="font-mono text-[11px]">{skill.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </SectionBand>

      {/* 04 // ACTIVITY */}
      <SectionBand>
        <SectionHeader index="04" title="Activity" />
        <ActivitySection github={githubActivity} leetcode={leetcodeActivity} />
      </SectionBand>

      {/* 05 // RECENT WRITING */}
      <SectionBand withCrosshairs={false}>
        <SectionHeader
          index="05"
          title="Recent Writing"
          href="/blogs"
          linkLabel="All posts"
        />
        {recentPosts.length > 0 ? (
          <div className="divide-y divide-border bg-surface">
            {recentPosts.map((post) => (
              <Link
                key={post.slug}
                href={`/blogs/${post.slug}`}
                className="group flex flex-col justify-between gap-2 px-5 py-4 transition-colors hover:bg-surface-subtle sm:flex-row sm:items-center sm:px-7"
              >
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-5">
                  <time
                    dateTime={post.date}
                    className="shrink-0 font-mono text-xs text-subtle tabular-nums"
                  >
                    {post.date}
                  </time>
                  <TitleTransition name={`blog-title-${post.slug}`}>
                    <span className="inline-block text-sm font-medium text-foreground transition-colors group-hover:text-accent sm:text-base">
                      {post.title}
                    </span>
                  </TitleTransition>
                </div>
                <div className="flex items-center gap-3 font-mono text-[11px] text-subtle">
                  <span>{post.readingTime}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-surface px-5 py-8 font-mono text-xs text-subtle sm:px-7">
            Engineering notes coming soon.
          </div>
        )}
      </SectionBand>
    </div>
  );
}
