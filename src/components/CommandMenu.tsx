"use client";

import { Command } from "cmdk";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Copy,
  FileText,
  FolderGit2,
  Home,
  Moon,
  Search,
  Sun,
  Terminal,
} from "lucide-react";
import { switchThemeWithSweep } from "@/lib/themeTransition";

export interface CommandProjectItem {
  slug: string;
  title: string;
  category: string;
}

export interface CommandBlogItem {
  slug: string;
  title: string;
  date: string;
}

const EMAIL = "vermavedmitra@gmail.com";

function isInputFocused(e: KeyboardEvent) {
  const target = e.target as HTMLElement | null;
  if (!target) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable;
}

export default function CommandMenu({
  projects,
  posts,
}: {
  projects: CommandProjectItem[];
  posts: CommandBlogItem[];
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const router = useRouter();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const isDark = (resolvedTheme ?? theme ?? "dark") === "dark";

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !isInputFocused(e))) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    const onCustomOpen = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-command-menu", onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-command-menu", onCustomOpen);
    };
  }, []);

  function navigate(href: string) {
    setOpen(false);
    router.push(href);
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        setOpen(false);
      }, 800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
      setOpen(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[14vh] backdrop-blur-xs"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Command menu"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-lg overflow-hidden rounded-[4px] border border-border bg-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
        <Command className="w-full" label="Global Command Menu">
          <div className="flex items-center gap-2 border-b border-border px-3.5">
            <Search className="h-4 w-4 shrink-0 text-subtle" />
            <Command.Input
              autoFocus
              placeholder="Jump to page, project, blog, or action..."
              className="h-11 w-full bg-transparent font-mono text-xs text-foreground placeholder:text-subtle focus:outline-none"
            />
            <kbd className="rounded-[2px] border border-border bg-surface-subtle px-1.5 py-0.5 font-mono text-[10px] text-subtle">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-[340px] overflow-y-auto p-2">
            <Command.Empty className="py-8 text-center font-mono text-xs text-subtle">
              No matching commands found.
            </Command.Empty>

            <Command.Group
              heading="Navigation"
              className="px-1.5 py-1 font-mono text-[10px] uppercase tracking-widest text-subtle"
            >
              <Command.Item
                onSelect={() => navigate("/")}
                className="flex cursor-pointer items-center justify-between rounded-[3px] px-2.5 py-2 font-mono text-xs text-muted aria-selected:bg-surface-subtle aria-selected:text-foreground"
              >
                <span className="flex items-center gap-2">
                  <Home className="h-3.5 w-3.5" />
                  <span>Home</span>
                </span>
                <span className="text-[10px] text-subtle">/</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate("/projects")}
                className="flex cursor-pointer items-center justify-between rounded-[3px] px-2.5 py-2 font-mono text-xs text-muted aria-selected:bg-surface-subtle aria-selected:text-foreground"
              >
                <span className="flex items-center gap-2">
                  <FolderGit2 className="h-3.5 w-3.5" />
                  <span>Projects</span>
                </span>
                <span className="text-[10px] text-subtle">/projects</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate("/blogs")}
                className="flex cursor-pointer items-center justify-between rounded-[3px] px-2.5 py-2 font-mono text-xs text-muted aria-selected:bg-surface-subtle aria-selected:text-foreground"
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Blogs</span>
                </span>
                <span className="text-[10px] text-subtle">/blogs</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate("/resume")}
                className="flex cursor-pointer items-center justify-between rounded-[3px] px-2.5 py-2 font-mono text-xs text-muted aria-selected:bg-surface-subtle aria-selected:text-foreground"
              >
                <span className="flex items-center gap-2">
                  <FileText className="h-3.5 w-3.5" />
                  <span>Resume (PDF)</span>
                </span>
                <span className="text-[10px] text-subtle">/resume</span>
              </Command.Item>
            </Command.Group>

            {projects.length > 0 && (
              <Command.Group
                heading="Projects"
                className="mt-1 px-1.5 py-1 font-mono text-[10px] uppercase tracking-widest text-subtle"
              >
                {projects.map((p) => (
                  <Command.Item
                    key={p.slug}
                    value={`project ${p.title} ${p.category}`}
                    onSelect={() => navigate(`/projects/${p.slug}`)}
                    className="flex cursor-pointer items-center justify-between rounded-[3px] px-2.5 py-2 font-mono text-xs text-muted aria-selected:bg-surface-subtle aria-selected:text-foreground"
                  >
                    <span className="truncate">{p.title}</span>
                    <span className="ml-3 shrink-0 text-[10px] text-subtle">{p.category}</span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {posts.length > 0 && (
              <Command.Group
                heading="Writing"
                className="mt-1 px-1.5 py-1 font-mono text-[10px] uppercase tracking-widest text-subtle"
              >
                {posts.map((post) => (
                  <Command.Item
                    key={post.slug}
                    value={`blog ${post.title}`}
                    onSelect={() => navigate(`/blogs/${post.slug}`)}
                    className="flex cursor-pointer items-center justify-between rounded-[3px] px-2.5 py-2 font-mono text-xs text-muted aria-selected:bg-surface-subtle aria-selected:text-foreground"
                  >
                    <span className="truncate">{post.title}</span>
                    <span className="ml-3 shrink-0 text-[10px] text-subtle tabular-nums">
                      {post.date}
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            <Command.Group
              heading="Actions"
              className="mt-1 px-1.5 py-1 font-mono text-[10px] uppercase tracking-widest text-subtle"
            >
              <Command.Item
                onSelect={() => {
                  setOpen(false);
                  void switchThemeWithSweep(isDark ? "light" : "dark", setTheme);
                }}
                className="flex cursor-pointer items-center justify-between rounded-[3px] px-2.5 py-2 font-mono text-xs text-muted aria-selected:bg-surface-subtle aria-selected:text-foreground"
              >
                <span className="flex items-center gap-2">
                  {isDark ? (
                    <Sun className="h-3.5 w-3.5" />
                  ) : (
                    <Moon className="h-3.5 w-3.5" />
                  )}
                  <span>Toggle {isDark ? "Light" : "Dark"} Theme</span>
                </span>
              </Command.Item>
              <Command.Item
                onSelect={() => {
                  setOpen(false);
                  window.dispatchEvent(new Event("open-terminal"));
                }}
                className="flex cursor-pointer items-center justify-between rounded-[3px] px-2.5 py-2 font-mono text-xs text-muted aria-selected:bg-surface-subtle aria-selected:text-foreground"
              >
                <span className="flex items-center gap-2">
                  <Terminal className="h-3.5 w-3.5" />
                  <span>Open Interactive Terminal</span>
                </span>
              </Command.Item>
              <Command.Item
                onSelect={copyEmail}
                className="flex cursor-pointer items-center justify-between rounded-[3px] px-2.5 py-2 font-mono text-xs text-muted aria-selected:bg-surface-subtle aria-selected:text-foreground"
              >
                <span className="flex items-center gap-2">
                  <Copy className="h-3.5 w-3.5" />
                  <span>{copied ? "Copied email!" : `Copy email (${EMAIL})`}</span>
                </span>
              </Command.Item>
              <Command.Item
                onSelect={() => {
                  window.open("https://github.com/Ved-Mitra", "_blank", "noopener,noreferrer");
                  setOpen(false);
                }}
                className="flex cursor-pointer items-center justify-between rounded-[3px] px-2.5 py-2 font-mono text-xs text-muted aria-selected:bg-surface-subtle aria-selected:text-foreground"
              >
                <span className="flex items-center gap-2">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                  <span>Open GitHub Profile</span>
                </span>
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
