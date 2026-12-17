"use client";

import { Command } from "cmdk";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  FileText,
  FolderGit2,
  Home,
  Mail,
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

const SUGGESTIONS = [
  "projects",
  "blogs",
  "home",
  "resume",
  "minios",
  "autograd",
  "switch theme",
];

function isInputFocused(e: KeyboardEvent) {
  const target = e.target as HTMLElement | null;
  if (!target) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable;
}

function useTypewriter(active: boolean) {
  const [wordIndex, setWordIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!active) return;

    const currentWord = SUGGESTIONS[wordIndex % SUGGESTIONS.length];

    let delay = 75;
    if (!deleting && charCount === currentWord.length) {
      delay = 1500;
    } else if (deleting && charCount === 0) {
      delay = 220;
    } else if (deleting) {
      delay = 40;
    }

    const timer = setTimeout(() => {
      if (!deleting) {
        if (charCount < currentWord.length) {
          setCharCount((c) => c + 1);
        } else {
          setDeleting(true);
        }
      } else if (charCount > 0) {
        setCharCount((c) => c - 1);
      } else {
        setDeleting(false);
        setWordIndex((idx) => (idx + 1) % SUGGESTIONS.length);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [active, wordIndex, charCount, deleting]);

  if (!active) return "";
  const word = SUGGESTIONS[wordIndex % SUGGESTIONS.length];
  return word.slice(0, charCount);
}

export default function CommandMenu({
  projects,
  posts,
}: {
  projects: CommandProjectItem[];
  posts: CommandBlogItem[];
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const isDark = (resolvedTheme ?? theme ?? "dark") === "dark";

  const typewriterText = useTypewriter(!open && query.length === 0);

  function closePalette() {
    setOpen(false);
    setQuery("");
  }

  function openPalette() {
    setOpen(true);
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !isInputFocused(e))) {
        e.preventDefault();
        setOpen((prev) => {
          if (prev) setQuery("");
          return !prev;
        });
      } else if (e.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    };

    const onCustomOpen = () => setOpen(true);
    const onOpenTerminal = () => {
      setOpen(false);
      setQuery("");
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-command-menu", onCustomOpen);
    window.addEventListener("open-terminal", onOpenTerminal);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-command-menu", onCustomOpen);
      window.removeEventListener("open-terminal", onOpenTerminal);
    };
  }, []);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  function navigate(href: string) {
    closePalette();
    router.push(href);
  }

  async function copyEmail(closeAfter = true) {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        if (closeAfter) closePalette();
      }, 900);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
      if (closeAfter) closePalette();
    }
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="cmd-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={closePalette}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px]"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2">
        <motion.div
          layout
          initial={false}
          animate={{
            width: open
              ? "min(520px, calc(100vw - 2rem))"
              : "min(400px, calc(100vw - 2rem))",
          }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden rounded-2xl border border-black/10 bg-white/90 shadow-2xl backdrop-blur-md dark:border-white/10 dark:bg-[#0d0d0d]/85"
          role={open ? "dialog" : undefined}
          aria-modal={open ? true : undefined}
          aria-label={open ? "Command menu" : undefined}
        >
          <Command className="w-full" label="Global Command Menu">
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  key="cmd-results"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden border-b border-black/10 dark:border-white/10"
                >
                  <Command.List className="max-h-[320px] overflow-y-auto p-2">
                    <Command.Empty className="py-8 text-center font-mono text-xs text-subtle">
                      No matching commands found.
                    </Command.Empty>

                    <Command.Group
                      heading="Navigation"
                      className="px-1.5 py-1 font-mono text-[10px] uppercase tracking-widest text-subtle"
                    >
                      <Command.Item
                        onSelect={() => navigate("/")}
                        className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 font-mono text-xs text-muted aria-selected:bg-surface-subtle aria-selected:text-foreground"
                      >
                        <span className="flex items-center gap-2">
                          <Home className="h-3.5 w-3.5" />
                          <span>Home</span>
                        </span>
                        <span className="text-[10px] text-subtle">/</span>
                      </Command.Item>
                      <Command.Item
                        onSelect={() => navigate("/projects")}
                        className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 font-mono text-xs text-muted aria-selected:bg-surface-subtle aria-selected:text-foreground"
                      >
                        <span className="flex items-center gap-2">
                          <FolderGit2 className="h-3.5 w-3.5" />
                          <span>Projects</span>
                        </span>
                        <span className="text-[10px] text-subtle">/projects</span>
                      </Command.Item>
                      <Command.Item
                        onSelect={() => navigate("/blogs")}
                        className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 font-mono text-xs text-muted aria-selected:bg-surface-subtle aria-selected:text-foreground"
                      >
                        <span className="flex items-center gap-2">
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>Blogs</span>
                        </span>
                        <span className="text-[10px] text-subtle">/blogs</span>
                      </Command.Item>
                      <Command.Item
                        onSelect={() => navigate("/resume")}
                        className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 font-mono text-xs text-muted aria-selected:bg-surface-subtle aria-selected:text-foreground"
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
                            className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 font-mono text-xs text-muted aria-selected:bg-surface-subtle aria-selected:text-foreground"
                          >
                            <span className="truncate">{p.title}</span>
                            <span className="ml-3 shrink-0 text-[10px] text-subtle">
                              {p.category}
                            </span>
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
                            className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 font-mono text-xs text-muted aria-selected:bg-surface-subtle aria-selected:text-foreground"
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
                        value="switch theme toggle light dark"
                        onSelect={() => {
                          closePalette();
                          void switchThemeWithSweep(isDark ? "light" : "dark", setTheme);
                        }}
                        className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 font-mono text-xs text-muted aria-selected:bg-surface-subtle aria-selected:text-foreground"
                      >
                        <span className="flex items-center gap-2">
                          {isDark ? (
                            <Sun className="h-3.5 w-3.5" />
                          ) : (
                            <Moon className="h-3.5 w-3.5" />
                          )}
                          <span>Switch to {isDark ? "Light" : "Dark"} Theme</span>
                        </span>
                      </Command.Item>
                      <Command.Item
                        onSelect={() => {
                          closePalette();
                          window.dispatchEvent(new Event("open-terminal"));
                        }}
                        className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 font-mono text-xs text-muted aria-selected:bg-surface-subtle aria-selected:text-foreground"
                      >
                        <span className="flex items-center gap-2">
                          <Terminal className="h-3.5 w-3.5" />
                          <span>Open Interactive Terminal</span>
                        </span>
                      </Command.Item>
                      <Command.Item
                        onSelect={() => void copyEmail(true)}
                        className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 font-mono text-xs text-muted aria-selected:bg-surface-subtle aria-selected:text-foreground"
                      >
                        <span className="flex items-center gap-2">
                          <Copy className="h-3.5 w-3.5" />
                          <span>{copied ? "Copied email!" : `Copy email (${EMAIL})`}</span>
                        </span>
                      </Command.Item>
                      <Command.Item
                        onSelect={() => {
                          window.open(
                            "https://github.com/Ved-Mitra",
                            "_blank",
                            "noopener,noreferrer"
                          );
                          closePalette();
                        }}
                        className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 font-mono text-xs text-muted aria-selected:bg-surface-subtle aria-selected:text-foreground"
                      >
                        <span className="flex items-center gap-2">
                          <ArrowUpRight className="h-3.5 w-3.5" />
                          <span>Open GitHub Profile</span>
                        </span>
                      </Command.Item>
                    </Command.Group>
                  </Command.List>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bottom-anchored input / collapsed floating pill */}
            {open ? (
              <div className="flex h-11 items-center gap-2.5 px-3.5">
                <Search className="h-3.5 w-3.5 shrink-0 text-accent" />
                <Command.Input
                  ref={inputRef}
                  value={query}
                  onValueChange={setQuery}
                  placeholder="Type a command or search..."
                  className="h-full w-full bg-transparent font-mono text-xs text-foreground placeholder:text-subtle focus:outline-none"
                />
                <button
                  type="button"
                  onClick={closePalette}
                  className="shrink-0 rounded-md border border-black/10 bg-surface-subtle px-1.5 py-0.5 font-mono text-[10px] text-subtle hover:text-foreground dark:border-white/10 cursor-pointer"
                >
                  ESC
                </button>
              </div>
            ) : (
              <div className="flex h-[50px] items-center justify-between gap-2 px-3.5 select-none">
                <button
                  type="button"
                  onClick={openPalette}
                  aria-label="Open command bar"
                  className="flex h-full min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer focus:outline-none"
                >
                  <Search className="h-3.5 w-3.5 shrink-0 text-muted" />
                  <span className="truncate font-mono text-xs text-muted">
                    {typewriterText}
                    <span
                      aria-hidden="true"
                      className="ml-0.5 inline-block h-3.5 w-[1.5px] animate-pulse bg-accent align-middle"
                    />
                  </span>
                </button>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new Event("open-terminal"))}
                    aria-label="Open interactive terminal"
                    title="Terminal (Ctrl+`)"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-black/10 bg-surface-subtle/70 text-muted transition-colors hover:text-foreground dark:border-white/10 cursor-pointer"
                  >
                    <Terminal className="h-3 w-3" />
                  </button>

                  <button
                    type="button"
                    onClick={() => void copyEmail(false)}
                    aria-label="Copy contact email"
                    title={copied ? "Copied!" : `Copy ${EMAIL}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-black/10 bg-surface-subtle/70 text-muted transition-colors hover:text-foreground dark:border-white/10 cursor-pointer"
                  >
                    {copied ? (
                      <Check className="h-3 w-3 text-accent" />
                    ) : (
                      <Mail className="h-3 w-3" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={openPalette}
                    aria-label="Open command menu with slash"
                    className="rounded-md border border-black/10 bg-surface-subtle px-1.5 py-0.5 font-mono text-[10px] text-subtle hover:text-foreground dark:border-white/10 cursor-pointer"
                  >
                    /
                  </button>
                </div>
              </div>
            )}
          </Command>
        </motion.div>
      </div>
    </>
  );
}
