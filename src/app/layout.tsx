import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SideNav from "@/components/SideNav";
import CursorGlow from "@/components/CursorGlow";
import OuterGridTrail from "@/components/OuterGridTrail";
import { SWISS_FRAME_ROW } from "@/components/GridFrame";
import { ThemeProvider } from "@/components/ThemeProvider";
import CommandMenu from "@/components/CommandMenu";
import TerminalModal from "@/components/TerminalModal";
import { ProjectData } from "@/data/projects";
import { getTechStack } from "@/helpers/techSkills";
import { getAllPosts } from "@/lib/blogs";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Ved Mitra Verma — Systems, GPU & Full-Stack",
    template: "%s · Ved Mitra Verma",
  },
  description:
    "CS student at IIT Jodhpur building operating systems, autograd engines, and full-stack software from first principles.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const allPosts = getAllPosts();

  const commandProjects = ProjectData.map((p) => ({
    slug: p.slug,
    title: p.title,
    category: p.category,
  }));

  const commandPosts = allPosts.map((post) => ({
    slug: post.slug,
    title: post.title,
    date: post.date,
  }));

  const terminalProjects = ProjectData.map((p) => ({
    slug: p.slug,
    title: p.title,
    tagline: p.tagline,
    category: p.category,
    status: p.status,
    techStack: p.techStack,
    githubUrl: p.links.find((l) => l.label === "GitHub")?.url,
  }));

  const terminalPosts = allPosts.map((post) => ({
    slug: post.slug,
    title: post.title,
    date: post.date,
    readingTime: post.readingTime,
    summary: post.summary,
  }));

  const terminalSkills = getTechStack().map((category) => ({
    categoryName: category.categoryName,
    code: category.code,
    items: category.items.map((item) => item.name),
  }));

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground selection:bg-accent/20 selection:text-foreground">
        <ThemeProvider>
          <OuterGridTrail />
          <CursorGlow />
          <Navbar />
          <div className={`${SWISS_FRAME_ROW} flex-1`}>
            <SideNav />
            <main
              data-main-grid
              className="relative z-10 w-full min-w-0 border-x border-border bg-background"
            >
              {children}
            </main>
            <div className="hidden min-[1140px]:block" aria-hidden="true" />
          </div>
          <Footer />
          <CommandMenu projects={commandProjects} posts={commandPosts} />
          <TerminalModal
            projects={terminalProjects}
            posts={terminalPosts}
            skills={terminalSkills}
          />
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
