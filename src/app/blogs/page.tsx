import type { Metadata } from "next";
import BlogExplorer from "@/components/BlogExplorer";
import { SectionBand } from "@/components/GridFrame";
import { getAllPosts } from "@/lib/blogs";

export const metadata: Metadata = {
  title: "Blogs",
  description:
    "Technical notes and deep dives on operating systems, C++ internals, compilers, and systems design.",
};

export default function BlogsPage() {
  const posts = getAllPosts();

  return (
    <div className="flex flex-col">
      <SectionBand className="bg-swiss-dots">
        <div className="bg-background/90 px-5 py-10 sm:px-7 sm:py-12">
          <div className="mb-3 font-mono text-xs uppercase tracking-widest text-accent tabular-nums">
            Writing / {String(posts.length).padStart(2, "0")} Posts
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Technical Writing
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Notes from building systems from scratch — kernel memory management, automatic
            differentiation, and debugging under the hood.
          </p>
        </div>
      </SectionBand>

      <BlogExplorer posts={posts} />
    </div>
  );
}
