"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Terminal, X } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { switchThemeWithSweep } from "@/lib/themeTransition";

export interface TerminalProjectItem {
  slug: string;
  title: string;
  tagline: string;
  category: string;
  status: string;
  techStack: string[];
  githubUrl?: string;
}

export interface TerminalBlogItem {
  slug: string;
  title: string;
  date: string;
  readingTime: string;
  summary: string;
}

export interface TerminalSkillCategory {
  categoryName: string;
  code: string;
  items: string[];
}

interface TerminalEntry {
  id: number;
  command?: string;
  output: ReactNode;
}

const COMMANDS = [
  "help",
  "projects",
  "blogs",
  "resume",
  "contact",
  "skills",
  "about",
  "whoami",
  "cat",
  "open",
  "cd",
  "theme",
  "clear",
  "exit",
  "quit",
];

function buildInitialGreeting(): TerminalEntry {
  return {
    id: 0,
    output: (
      <div className="text-muted">
        Type <span className="text-accent">help</span> to list available
        commands, or use <span className="text-foreground">↑ / ↓</span> for
        command history.
      </div>
    ),
  };
}

export default function TerminalModal({
  projects,
  posts,
  skills,
}: {
  projects: TerminalProjectItem[];
  posts: TerminalBlogItem[];
  skills: TerminalSkillCategory[];
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [entries, setEntries] = useState<TerminalEntry[]>(() => [
    buildInitialGreeting(),
  ]);
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [draftInput, setDraftInput] = useState<string>("");
  const [loadingResume, setLoadingResume] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(1);
  const router = useRouter();
  const { theme, resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    const onOpenTerminal = () => setOpen(true);
    const onOpenCommandMenu = () => setOpen(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "`" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        setOpen(false);
      }
    };

    window.addEventListener("open-terminal", onOpenTerminal);
    window.addEventListener("open-command-menu", onOpenCommandMenu);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("open-terminal", onOpenTerminal);
      window.removeEventListener("open-command-menu", onOpenCommandMenu);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries, loadingResume]);

  function appendEntry(command: string, output: ReactNode) {
    const id = nextIdRef.current++;
    setEntries((prev) => [...prev, { id, command, output }]);
  }

  function closeAndNavigate(href: string) {
    setOpen(false);
    router.push(href);
  }

  async function runCommand(rawInput: string) {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      appendEntry("", null);
      return;
    }

    setCmdHistory((prev) => [...prev, trimmed]);
    setHistoryIndex(-1);
    setDraftInput("");

    const [cmdRaw, ...rest] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = rest.join(" ").trim();

    switch (cmd) {
      case "help": {
        appendEntry(
          trimmed,
          <div className="space-y-1.5">
            <div className="text-foreground">Available commands:</div>
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              <div>
                <span className="text-accent">projects</span> — list all project names
              </div>
              <div>
                <span className="text-accent">blogs</span> — list latest 5 blog posts
              </div>
              <div>
                <span className="text-accent">resume</span> — extract plain-text resume
              </div>
              <div>
                <span className="text-accent">skills</span> — list skills by category
              </div>
              <div>
                <span className="text-accent">contact</span> — show contact details
              </div>
              <div>
                <span className="text-accent">about</span> — short bio &amp; focus
              </div>
              <div>
                <span className="text-accent">cat &lt;slug&gt;</span> — inspect project/blog
              </div>
              <div>
                <span className="text-accent">open &lt;target&gt;</span> — navigate to route
              </div>
              <div>
                <span className="text-accent">theme [light|dark]</span> — switch theme
              </div>
              <div>
                <span className="text-accent">clear</span> / <span className="text-accent">exit</span> — clear or close
              </div>
            </div>
          </div>
        );
        return;
      }

      case "projects": {
        appendEntry(
          trimmed,
          <div className="space-y-1">
            {projects.map((p, idx) => (
              <div key={p.slug} className="flex flex-wrap items-baseline justify-between gap-2">
                <button
                  type="button"
                  onClick={() => closeAndNavigate(`/projects/${p.slug}`)}
                  className="text-left text-foreground underline-offset-2 hover:text-accent hover:underline cursor-pointer"
                >
                  {String(idx + 1).padStart(2, "0")}. {p.title}
                </button>
                <span className="text-[11px] text-subtle">
                  [{p.slug}] · {p.category}
                </span>
              </div>
            ))}
          </div>
        );
        return;
      }

      case "blogs": {
        const latestFive = posts.slice(0, 5);
        appendEntry(
          trimmed,
          latestFive.length === 0 ? (
            <div className="text-subtle">No published blog posts found.</div>
          ) : (
            <div className="space-y-1.5">
              {latestFive.map((post) => (
                <div key={post.slug} className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="text-[11px] text-subtle tabular-nums">{post.date}</span>
                    <button
                      type="button"
                      onClick={() => closeAndNavigate(`/blogs/${post.slug}`)}
                      className="text-left text-foreground underline-offset-2 hover:text-accent hover:underline cursor-pointer"
                    >
                      {post.title}
                    </button>
                  </div>
                  <span className="text-[11px] text-subtle">{post.readingTime}</span>
                </div>
              ))}
            </div>
          )
        );
        return;
      }

      case "skills": {
        appendEntry(
          trimmed,
          <div className="space-y-2.5">
            {skills.map((cat) => (
              <div key={cat.categoryName} className="space-y-0.5">
                <div className="text-foreground">
                  <span className="text-accent">[{cat.code}]</span> {cat.categoryName}
                </div>
                <div className="pl-2 text-muted">{cat.items.join(" · ")}</div>
              </div>
            ))}
          </div>
        );
        return;
      }

      case "contact": {
        appendEntry(
          trimmed,
          <div className="space-y-1">
            <div>
              Email:{" "}
              <a
                href="mailto:vermavedmitra@gmail.com"
                className="text-accent underline underline-offset-2"
              >
                vermavedmitra@gmail.com
              </a>
            </div>
            <div>
              GitHub:{" "}
              <a
                href="https://github.com/Ved-Mitra"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline underline-offset-2 hover:text-accent"
              >
                github.com/Ved-Mitra
              </a>
            </div>
            <div>
              LinkedIn:{" "}
              <a
                href="https://linkedin.com/in/ved-mitra-verma-64a753313"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline underline-offset-2 hover:text-accent"
              >
                linkedin.com/in/ved-mitra-verma-64a753313
              </a>
            </div>
            <div>
              X:{" "}
              <a
                href="https://x.com/MitraVedxyz"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline underline-offset-2 hover:text-accent"
              >
                x.com/MitraVedxyz
              </a>
            </div>
          </div>
        );
        return;
      }

      case "about":
      case "whoami": {
        appendEntry(
          trimmed,
          <div className="space-y-1 text-muted">
            <div className="text-foreground">Ved Mitra Verma</div>
            <div>CS Student at IIT Jodhpur · Systems, GPU Programming &amp; Full-Stack</div>
            <div>
              Building things from scratch to understand software from first principles.
            </div>
          </div>
        );
        return;
      }

      case "resume": {
        const entryId = nextIdRef.current++;
        setLoadingResume(true);
        setEntries((prev) => [
          ...prev,
          {
            id: entryId,
            command: trimmed,
            output: <div className="text-subtle">Extracting text from /resume-main.pdf...</div>,
          },
        ]);

        try {
          const res = await fetch("/api/resume-text", { cache: "no-store" });
          const data = (await res.json()) as { text?: string };
          const text = data.text?.trim() || "No extractable text found in /resume-main.pdf.";
          setEntries((prev) =>
            prev.map((entry) =>
              entry.id === entryId
                ? {
                    ...entry,
                    output: (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-subtle">
                          <span>Source: /public/resume-main.pdf</span>
                          <Link
                            href="/resume"
                            onClick={() => setOpen(false)}
                            className="text-accent underline underline-offset-2"
                          >
                            Open PDF view →
                          </Link>
                        </div>
                        <pre className="whitespace-pre-wrap break-words rounded-[3px] border border-border bg-background p-3 text-[11px] leading-relaxed text-foreground">
                          {text}
                        </pre>
                      </div>
                    ),
                  }
                : entry
            )
          );
        } catch {
          setEntries((prev) =>
            prev.map((entry) =>
              entry.id === entryId
                ? {
                    ...entry,
                    output: (
                      <div className="text-red-400">
                        Failed to extract text from /resume-main.pdf.
                      </div>
                    ),
                  }
                : entry
            )
          );
        } finally {
          setLoadingResume(false);
        }
        return;
      }

      case "cat": {
        if (!arg) {
          appendEntry(trimmed, <div className="text-muted">Usage: cat &lt;project-or-blog-slug&gt;</div>);
          return;
        }
        const project = projects.find(
          (p) => p.slug === arg || p.title.toLowerCase() === arg.toLowerCase()
        );
        if (project) {
          appendEntry(
            trimmed,
            <div className="space-y-1.5">
              <div className="text-foreground">
                {project.title}{" "}
                <span className="text-subtle">
                  ({project.category} · {project.status})
                </span>
              </div>
              <div className="text-muted">{project.tagline}</div>
              <div className="text-[11px] text-subtle">
                Stack: {project.techStack.join(", ")}
              </div>
              <div className="flex gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => closeAndNavigate(`/projects/${project.slug}`)}
                  className="text-accent underline underline-offset-2 cursor-pointer"
                >
                  Open case study →
                </button>
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground underline underline-offset-2 hover:text-accent"
                  >
                    GitHub ↗
                  </a>
                )}
              </div>
            </div>
          );
          return;
        }

        const post = posts.find((b) => b.slug === arg);
        if (post) {
          appendEntry(
            trimmed,
            <div className="space-y-1.5">
              <div className="text-foreground">{post.title}</div>
              <div className="text-[11px] text-subtle">
                {post.date} · {post.readingTime}
              </div>
              {post.summary && <div className="text-muted">{post.summary}</div>}
              <button
                type="button"
                onClick={() => closeAndNavigate(`/blogs/${post.slug}`)}
                className="text-accent underline underline-offset-2 cursor-pointer"
              >
                Read post →
              </button>
            </div>
          );
          return;
        }

        appendEntry(
          trimmed,
          <div className="text-muted">No project or blog found matching &quot;{arg}&quot;.</div>
        );
        return;
      }

      case "open":
      case "cd": {
        const target = arg.replace(/^~?\/?/, "").toLowerCase();
        const routeMap: Record<string, string> = {
          "": "/",
          home: "/",
          projects: "/projects",
          blogs: "/blogs",
          resume: "/resume",
        };
        if (target in routeMap) {
          closeAndNavigate(routeMap[target]);
          return;
        }
        const matchedProject = projects.find((p) => p.slug === target);
        if (matchedProject) {
          closeAndNavigate(`/projects/${matchedProject.slug}`);
          return;
        }
        const matchedPost = posts.find((b) => b.slug === target);
        if (matchedPost) {
          closeAndNavigate(`/blogs/${matchedPost.slug}`);
          return;
        }
        appendEntry(
          trimmed,
          <div className="text-muted">
            Unknown destination &quot;{arg}&quot;. Try: home, projects, blogs, resume, or a slug.
          </div>
        );
        return;
      }

      case "theme": {
        const current = resolvedTheme ?? theme ?? "dark";
        const target =
          arg === "light" || arg === "dark" ? arg : current === "dark" ? "light" : "dark";
        appendEntry(trimmed, <div className="text-muted">Switching theme to {target}...</div>);
        void switchThemeWithSweep(target, setTheme);
        return;
      }

      case "clear": {
        setEntries([]);
        return;
      }

      case "exit":
      case "quit": {
        setOpen(false);
        return;
      }

      default: {
        appendEntry(
          trimmed,
          <div className="text-muted">
            Command not found: <span className="text-foreground">{cmd}</span>. Type{" "}
            <span className="text-accent">help</span> for available commands.
          </div>
        );
      }
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      if (historyIndex === -1) {
        setDraftInput(input);
        const nextIdx = cmdHistory.length - 1;
        setHistoryIndex(nextIdx);
        setInput(cmdHistory[nextIdx]);
      } else if (historyIndex > 0) {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex === -1) return;
      if (historyIndex < cmdHistory.length - 1) {
        const nextIdx = historyIndex + 1;
        setHistoryIndex(nextIdx);
        setInput(cmdHistory[nextIdx]);
      } else {
        setHistoryIndex(-1);
        setInput(draftInput);
      }
      return;
    }

    if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setEntries([]);
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      const parts = input.split(/\s+/);
      if (parts.length <= 1) {
        const prefix = parts[0]?.toLowerCase() ?? "";
        const match = COMMANDS.find((c) => c.startsWith(prefix));
        if (match) setInput(match + " ");
      } else if (parts[0] === "cat" || parts[0] === "open" || parts[0] === "cd") {
        const prefix = parts[1]?.toLowerCase() ?? "";
        const slugs = [
          "projects",
          "blogs",
          "resume",
          ...projects.map((p) => p.slug),
          ...posts.map((b) => b.slug),
        ];
        const match = slugs.find((s) => s.startsWith(prefix));
        if (match) setInput(`${parts[0]} ${match}`);
      }
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="terminal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[55] bg-black/40 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />

          <div className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2">
            <motion.div
              key="terminal-panel"
              initial={{
                width: "min(400px, calc(100vw - 2rem))",
                height: 50,
                opacity: 0.9,
              }}
              animate={{
                width: "min(600px, calc(100vw - 2rem))",
                height: "min(400px, calc(100vh - 3rem))",
                opacity: 1,
              }}
              exit={{
                width: "min(400px, calc(100vw - 2rem))",
                height: 50,
                opacity: 0,
              }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label="Interactive portfolio terminal"
              className="flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white/90 shadow-2xl backdrop-blur-md dark:border-white/10 dark:bg-[#0d0d0d]/85"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Swiss Terminal Header Bar */}
              <div className="flex shrink-0 items-center justify-between border-b border-black/10 bg-surface-subtle/60 px-4 py-2.5 dark:border-white/10">
                <div className="flex items-center gap-2 font-mono text-xs text-foreground">
                  <Terminal className="h-3.5 w-3.5 text-accent" />
                  <span>ved@portfolio:~$</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="hidden font-mono text-[10px] uppercase tracking-widest text-subtle sm:inline">
                    Swiss Shell · Ctrl+`
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close terminal"
                    className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-black/10 bg-surface-subtle text-muted transition-colors hover:text-foreground dark:border-white/10 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Scrollable Terminal Buffer with Inline Prompt */}
              <div
                ref={scrollRef}
                onClick={() => {
                  const selection = window.getSelection()?.toString();
                  if (!selection) inputRef.current?.focus();
                }}
                className="flex-1 cursor-text space-y-3 overflow-y-auto p-4 font-mono text-xs leading-relaxed sm:p-5"
              >
                {entries.map((entry) => (
                  <div key={entry.id} className="space-y-1.5">
                    {entry.command !== undefined && (
                      <div className="flex items-center gap-2 text-foreground">
                        <span className="shrink-0 text-accent select-none">
                          ved@portfolio:~$
                        </span>
                        <span>{entry.command}</span>
                      </div>
                    )}
                    {entry.output && <div>{entry.output}</div>}
                  </div>
                ))}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (loadingResume) return;
                    const current = input;
                    setInput("");
                    void runCommand(current);
                  }}
                  className="flex items-center gap-2"
                >
                  <span className="shrink-0 text-accent select-none">
                    ved@portfolio:~$
                  </span>
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => {
                      setInput(e.target.value);
                      if (historyIndex !== -1) setHistoryIndex(-1);
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder={
                      entries.length <= 1 && cmdHistory.length === 0
                        ? "type a command (help, projects, blogs, resume, skills, contact)..."
                        : ""
                    }
                    aria-label="Terminal command input"
                    autoComplete="off"
                    spellCheck={false}
                    className="w-full bg-transparent text-foreground placeholder:text-subtle focus:outline-none"
                  />
                </form>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
