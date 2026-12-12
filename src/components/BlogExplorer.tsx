"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useMemo, useState } from "react";
import { SectionBand } from "@/components/GridFrame";
import TitleTransition from "@/components/TitleTransition";
import type { BlogPostMeta } from "@/lib/blogs";

export default function BlogExplorer({ posts }: { posts: BlogPostMeta[] }) {
  const [selectedTag, setSelectedTag] = useState<string>("All");

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    for (const post of posts) {
      for (const tag of post.tags) tags.add(tag);
    }
    return ["All", ...Array.from(tags)];
  }, [posts]);

  const filtered = useMemo(() => {
    if (selectedTag === "All") return posts;
    return posts.filter((post) => post.tags.includes(selectedTag));
  }, [posts, selectedTag]);

  return (
    <div className="flex flex-col">
      {allTags.length > 1 && (
        <SectionBand>
          <div className="flex flex-wrap items-center gap-1.5 bg-surface px-5 py-4 sm:px-7">
            {allTags.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`relative rounded-[3px] border px-2.5 py-1 font-mono text-xs transition-colors cursor-pointer ${
                    active
                      ? "border-transparent text-foreground"
                      : "border-border bg-background text-muted hover:border-foreground/30 hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="blog-tag-pill"
                      transition={{ type: "spring", stiffness: 450, damping: 35 }}
                      className="absolute inset-0 rounded-[3px] border border-accent bg-accent-soft"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{tag}</span>
                </button>
              );
            })}
          </div>
        </SectionBand>
      )}

      <SectionBand withCrosshairs={false}>
        {filtered.length === 0 ? (
          <div className="bg-surface px-5 py-14 text-center font-mono text-xs text-subtle sm:px-7">
            No articles found for this tag.
          </div>
        ) : (
          <div className="divide-y divide-border bg-surface">
            {filtered.map((post) => (
              <Link
                key={post.slug}
                href={`/blogs/${post.slug}`}
                className="group flex flex-col justify-between gap-4 px-5 py-6 transition-colors hover:bg-surface-subtle/60 sm:flex-row sm:items-center sm:px-7"
              >
                <div className="max-w-2xl space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] text-subtle">
                    <time dateTime={post.date} className="tabular-nums">
                      {post.date}
                    </time>
                    <span>·</span>
                    <span>{post.readingTime}</span>
                  </div>

                  <h2 className="text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-accent sm:text-xl">
                    <TitleTransition name={`blog-title-${post.slug}`}>
                      <span className="inline-block">{post.title}</span>
                    </TitleTransition>
                  </h2>

                  {post.summary && (
                    <p className="text-sm leading-relaxed text-muted">{post.summary}</p>
                  )}

                  {post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-[2px] border border-border bg-background px-2 py-0.5 font-mono text-[10px] text-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1.5 font-mono text-xs text-muted transition-colors group-hover:text-foreground">
                  <span>Read</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </SectionBand>
    </div>
  );
}
