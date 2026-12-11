import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ThemeProvider } from "@/components/ThemeProvider";
import CommandMenu from "@/components/CommandMenu";
import { ProjectData } from "@/data/projects";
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
  const commandProjects = ProjectData.map((p) => ({
    slug: p.slug,
    title: p.title,
    category: p.category,
  }));

  const commandPosts = getAllPosts().map((post) => ({
    slug: post.slug,
    title: post.title,
    date: post.date,
  }));

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground selection:bg-accent/20 selection:text-foreground">
        <ThemeProvider>
          <Navbar />
          <main className="mx-auto w-full max-w-5xl flex-1 border-x border-border">
            {children}
          </main>
          <Footer />
          <CommandMenu projects={commandProjects} posts={commandPosts} />
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
