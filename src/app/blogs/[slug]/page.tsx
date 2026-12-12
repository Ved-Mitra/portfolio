import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FolderGit2 } from "lucide-react";
import { SectionBand, SectionHeader } from "@/components/GridFrame";
import MdxRenderer from "@/components/MdxRenderer";
import TableOfContents from "@/components/TableOfContents";
import TitleTransition from "@/components/TitleTransition";
import { getProjectBySlug } from "@/data/projects";
import { getAllPosts, getPostBySlug } from "@/lib/blogs";

export async function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: "Post Not Found" };

  return {
    title: post.title,
    description: post.summary,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const relatedProject = post.relatedProjectSlug
    ? getProjectBySlug(post.relatedProjectSlug)
    : null;

  return (
    <article className="flex flex-col">
      <div
        aria-hidden="true"
        className="reading-progress-bar fixed top-14 right-0 left-0 z-40 h-[2px] bg-accent"
      />

      <SectionBand className="bg-swiss-dots">
        <div className="bg-background/90 px-5 py-8 sm:px-7 sm:py-10">
          <Link
            href="/blogs"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to all posts</span>
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3 font-mono text-xs text-subtle">
            <time dateTime={post.date} className="tabular-nums text-accent">
              {post.date}
            </time>
            <span>·</span>
            <span>{post.readingTime}</span>
          </div>

          <h1 className="mt-3 max-w-3xl text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
            <TitleTransition name={`blog-title-${post.slug}`}>
              <span className="inline-block">{post.title}</span>
            </TitleTransition>
          </h1>

          {post.summary && (
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
              {post.summary}
            </p>
          )}

          {post.tags.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-[2px] border border-border bg-surface px-2 py-0.5 font-mono text-[11px] text-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </SectionBand>

      <SectionBand withCrosshairs={Boolean(relatedProject)}>
        <div
          className={
            post.headings.length > 0
              ? "grid grid-cols-1 divide-y divide-border bg-surface lg:grid-cols-[minmax(0,1fr)_220px] lg:divide-x lg:divide-y-0"
              : "bg-surface"
          }
        >
          <div className="px-5 py-8 sm:px-8 sm:py-10">
            <MdxRenderer source={post.content} />
          </div>

          {post.headings.length > 0 && (
            <aside className="bg-background/40 px-5 py-6 sm:px-6 lg:py-10">
              <TableOfContents headings={post.headings} />
            </aside>
          )}
        </div>
      </SectionBand>

      {relatedProject && (
        <SectionBand withCrosshairs={false}>
          <SectionHeader index="02" title="Related Project" />
          <Link
            href={`/projects/${relatedProject.slug}`}
            className="group flex flex-col justify-between gap-3 bg-surface p-6 transition-colors hover:bg-surface-subtle sm:flex-row sm:items-center sm:px-7"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-mono text-xs text-accent">
                <FolderGit2 className="h-3.5 w-3.5" />
                <span>{relatedProject.category}</span>
              </div>
              <div className="text-base font-medium text-foreground group-hover:text-accent">
                {relatedProject.title}
              </div>
            </div>
            <span className="font-mono text-xs text-muted group-hover:text-foreground">
              View case study →
            </span>
          </Link>
        </SectionBand>
      )}
    </article>
  );
}
