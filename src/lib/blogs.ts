import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { cache } from "react";

const BLOGS_DIR = path.join(process.cwd(), "src", "content", "blogs");

export interface BlogPostMeta {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  readingTime: string;
  published: boolean;
  relatedProjectSlug?: string;
}

export interface BlogHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface BlogPost extends BlogPostMeta {
  content: string;
  headings: BlogHeading[];
}

export function createSlugger() {
  const counts = new Map<string, number>();
  return (text: string): string => {
    const base = text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-");
    const safeBase = base || "section";
    const count = counts.get(safeBase) ?? 0;
    counts.set(safeBase, count + 1);
    return count === 0 ? safeBase : `${safeBase}-${count}`;
  };
}

function cleanHeadingMarkdown(raw: string): string {
  return raw
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .trim();
}

export function extractHeadings(markdown: string): BlogHeading[] {
  const slugify = createSlugger();
  const headings: BlogHeading[] = [];
  let inFence = false;

  for (const line of markdown.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = /^(#{2,3})\s+(.+)$/.exec(trimmed);
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const text = cleanHeadingMarkdown(match[2]);
    if (!text) continue;
    headings.push({
      id: slugify(text),
      text,
      level,
    });
  }

  return headings;
}

function estimateReadingTime(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 210));
  return `${minutes} min read`;
}

export const getAllPosts = cache((): BlogPostMeta[] => {
  if (!fs.existsSync(BLOGS_DIR)) {
    return [];
  }

  const files = fs
    .readdirSync(BLOGS_DIR)
    .filter((file) => file.endsWith(".mdx") || file.endsWith(".md"));

  const posts = files
    .map((file): BlogPostMeta | null => {
      const slug = file.replace(/\.(mdx|md)$/, "");
      const raw = fs.readFileSync(path.join(BLOGS_DIR, file), "utf8");
      const { data, content } = matter(raw);

      if (data.published === false) return null;

      return {
        slug,
        title: String(data.title ?? slug),
        date: String(data.date ?? "2026-01-01"),
        summary: String(data.summary ?? ""),
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        readingTime: estimateReadingTime(content),
        published: data.published !== false,
        relatedProjectSlug: data.relatedProjectSlug
          ? String(data.relatedProjectSlug)
          : undefined,
      };
    })
    .filter((post): post is BlogPostMeta => post !== null);

  return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
});

export function getPostBySlug(slug: string): BlogPost | null {
  if (!fs.existsSync(BLOGS_DIR)) return null;

  const candidates = [`${slug}.mdx`, `${slug}.md`];
  const fileName = candidates.find((name) => fs.existsSync(path.join(BLOGS_DIR, name)));
  if (!fileName) return null;

  const raw = fs.readFileSync(path.join(BLOGS_DIR, fileName), "utf8");
  const { data, content } = matter(raw);

  if (data.published === false) return null;

  return {
    slug,
    title: String(data.title ?? slug),
    date: String(data.date ?? "2026-01-01"),
    summary: String(data.summary ?? ""),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    readingTime: estimateReadingTime(content),
    published: true,
    relatedProjectSlug: data.relatedProjectSlug ? String(data.relatedProjectSlug) : undefined,
    content,
    headings: extractHeadings(content),
  };
}
