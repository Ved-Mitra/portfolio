import fs from "fs";
import path from "path";
import matter from "gray-matter";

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

export interface BlogPost extends BlogPostMeta {
  content: string;
}

function estimateReadingTime(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 210));
  return `${minutes} min read`;
}

export function getAllPosts(): BlogPostMeta[] {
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
}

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
  };
}
