import { ReactNode } from "react";

export interface ProjectLink {
  label: "GitHub" | "Live Demo" | "Documentation" | "Video" | string;
  url: string;
}

export type ProjectTier = "flagship" | "archive";

export type ProjectStatus = "Active" | "v1 Complete" | "Completed";

export interface Project {
  slug: string;
  title: string;
  tagline: string;
  description: ReactNode;
  category: "Systems" | "Full-Stack" | "Mobile" | "Machine Learning" | "Algorithms";
  tier: ProjectTier;
  techStack: string[];
  features: ReactNode;
  links: ProjectLink[];
  featured: boolean;
  status: ProjectStatus;
  relatedBlogSlug?: string;
}

export const ProjectData: Project[] = [
  {
    slug: "minios",
    title: "MiniOS",
    tagline:
      "Pedagogical UNIX-like OS built on MIT xv6 with dynamic priority aging, Copy-On-Write fork, and memory compaction.",
    description: (
      <>
        MiniOS is a pedagogical operating system built as an advanced extension of the{" "}
        <a
          href="https://pdos.csail.mit.edu/6.1810/"
          className="text-accent underline underline-offset-3"
          target="_blank"
          rel="noopener noreferrer"
        >
          MIT xv6
        </a>{" "}
        UNIX-like teaching OS. It introduces modern operating system concepts including{" "}
        <strong className="text-foreground font-medium">dynamic priority scheduling</strong>,{" "}
        <strong className="text-foreground font-medium">Copy-On-Write memory management</strong>,
        idle-state garbage collection, and specialized user-space utilities.
      </>
    ),
    category: "Systems",
    tier: "flagship",
    techStack: ["C", "Assembly", "Makefile", "Qemu"],
    features: (
      <ul className="space-y-3 list-disc pl-5 text-muted leading-relaxed">
        <li>
          <strong className="text-foreground">Dynamic Priority Scheduling:</strong> Preemptive
          scheduling algorithm featuring aging to prevent starvation. Dynamically adjusts process
          priorities based on CPU usage (applying a penalty for CPU-bound processes) and waiting
          time (applying an aging increment).
        </li>
        <li>
          <strong className="text-foreground">Copy-On-Write (COW) Fork:</strong> Optimized process
          creation where parent and child share physical memory pages upon{" "}
          <code className="font-mono text-xs bg-surface-subtle px-1.5 py-0.5 border border-border rounded-[3px]">
            fork()
          </code>
          . Pages are duplicated lazily on write faults, managed via reference counting.
        </li>
        <li>
          <strong className="text-foreground">Advanced File Management System:</strong> Dynamic file
          storage handling creation, reading, writing, and deletion of files in dynamically
          allocated memory blocks.
        </li>
        <li>
          <strong className="text-foreground">Garbage Collection:</strong> Automatic memory
          reclamation subsystem that detects unused file blocks and cleans up memory during idle
          periods to minimize performance impact.
        </li>
        <li>
          <strong className="text-foreground">Dynamic Memory Compaction:</strong> Eliminates
          external fragmentation caused by file deletions by reorganizing physical memory and
          updating internal file references dynamically.
        </li>
        <li>
          <strong className="text-foreground">Log Keeper:</strong> Robust logging mechanism (
          <code className="font-mono text-xs bg-surface-subtle px-1.5 py-0.5 border border-border rounded-[3px]">
            logkeeper
          </code>
          ) to reliably record system events, track operations, and assist in stress testing across
          the OS.
        </li>
      </ul>
    ),
    links: [{ label: "GitHub", url: "https://github.com/Ved-Mitra/miniOS-Design" }],
    featured: true,
    status: "Completed",
    relatedBlogSlug: "minios-cow-fork",
  },
  {
    slug: "cpp-autograd-cnn",
    title: "C++ Autograd & CNN from Scratch",
    tagline:
      "PyTorch-style reverse-mode automatic differentiation engine, custom N-dim Tensor library, and CNN written in C++.",
    description: (
      <>
        A Convolutional Neural Network (CNN) built entirely from scratch in C++. Instead of
        hardcoding backward passes for specific layers, this project features a custom-built{" "}
        <strong className="text-foreground font-medium">Autograd Engine</strong> that dynamically
        constructs a computation graph during the forward pass and automatically computes gradients
        via{" "}
        <strong className="text-foreground font-medium">
          reverse-mode automatic differentiation
        </strong>
        .
      </>
    ),
    category: "Systems",
    tier: "flagship",
    techStack: ["C++", "CMake"],
    features: (
      <ul className="space-y-3 list-disc pl-5 text-muted leading-relaxed">
        <li>
          <strong className="text-foreground">Custom Tensor Library:</strong> N-dimensional array
          processing built from the ground up using C++ smart pointers.
        </li>
        <li>
          <strong className="text-foreground">Automatic Differentiation:</strong> A PyTorch-style
          dynamic computation graph that tracks mathematical operations and computes gradients using
          topological sorting and the Chain Rule.
        </li>
        <li>
          <strong className="text-foreground">Neural Network Modules:</strong> Fully Connected
          (Dense) layers, Convolutional layers, Max Pooling, and Activation functions (ReLU,
          Softmax) built purely on top of Autograd tensor operations.
        </li>
      </ul>
    ),
    links: [{ label: "GitHub", url: "https://github.com/Ved-Mitra/CNN-Scratch" }],
    featured: true,
    status: "v1 Complete",
    relatedBlogSlug: "cpp-autograd-engine",
  },
  {
    slug: "snie",
    title: "Social Network Intelligence Engine (SNIE)",
    tagline:
      "C++ graph analytics framework performing community detection, centrality scoring, and cross-community bridge optimization.",
    description: (
      <>
        The Social Network Intelligence Engine (SNIE) is a C++-based analytics framework that models
        a social network as a graph and performs deep structural intelligence. It detects
        communities, identifies influential nodes, generates personalized recommendations, and
        suggests cross-community bridge connections using{" "}
        <strong className="text-foreground font-medium">Graph Theory</strong>,{" "}
        <strong className="text-foreground font-medium">Shortest Paths</strong>,{" "}
        <strong className="text-foreground font-medium">Centrality Algorithms</strong>, and{" "}
        <strong className="text-foreground font-medium">Semantic Scoring</strong>.
      </>
    ),
    category: "Algorithms",
    tier: "flagship",
    techStack: ["C++", "Python"],
    features: (
      <ul className="space-y-3 list-disc pl-5 text-muted leading-relaxed">
        <li>
          <strong className="text-foreground">Offline Structural Intelligence:</strong> Community
          detection and Betweenness Centrality computation.
        </li>
        <li>
          <strong className="text-foreground">Real-Time Local Intelligence:</strong> Weighted
          Dijkstra shortest paths and semantic scoring for node recommendations.
        </li>
        <li>
          <strong className="text-foreground">Global Optimization:</strong> Cross-community bridge
          recommendations to improve global network connectivity.
        </li>
        <li>
          <strong className="text-foreground">Visualization &amp; Simulation:</strong> Visualizes
          communities, node influence, weighted ties, and simulated information spread.
        </li>
      </ul>
    ),
    links: [
      {
        label: "GitHub",
        url: "https://github.com/Ved-Mitra/Social-Network-Intelligence-Engine-SNIE-DSA-Project-",
      },
    ],
    featured: true,
    status: "Completed",
  },
  {
    slug: "autotype",
    title: "Autotype",
    tagline:
      "Cross-platform system-wide autocomplete and autocorrect daemon written in Rust for Linux and Windows.",
    description: (
      <>
        An autocorrect and autocomplete engine for Linux and Windows. It runs efficiently in the
        background as a lightweight system service and provides intelligent, real-time text
        suggestions across all desktop applications.
      </>
    ),
    category: "Systems",
    tier: "flagship",
    techStack: ["Rust"],
    features: (
      <p className="text-muted italic">
        Currently in active development — building system-wide input hooks and low-latency
        dictionary lookup in Rust.
      </p>
    ),
    links: [],
    featured: true,
    status: "Active",
  },
  {
    slug: "speakify",
    title: "Speakify",
    tagline:
      "Decentralized multi-device audio syncing app turning clustered smartphones into a synchronized speaker array.",
    description: (
      <>
        A decentralized, multi-device audio syncing app that transforms a cluster of smartphones
        into a unified, synchronized speaker system for your TV, console, or media player—without
        expensive transmitters or proprietary hardware lock-in.
      </>
    ),
    category: "Mobile",
    tier: "flagship",
    techStack: ["Flutter", "Dart"],
    features: (
      <ul className="space-y-3 list-disc pl-5 text-muted leading-relaxed">
        <li>
          <strong className="text-foreground">The Master Device:</strong> Connects directly to the
          source media player (TV, Console, PC) via Bluetooth or auxiliary input.
        </li>
        <li>
          <strong className="text-foreground">The Slave Devices:</strong> Up to 10 smartphones
          connect seamlessly to the Master device.
        </li>
        <li>
          <strong className="text-foreground">Synchronized Broadcast:</strong> The Master captures
          the audio stream and broadcasts it to connected phones in low-latency synchronization.
        </li>
      </ul>
    ),
    links: [{ label: "GitHub", url: "https://github.com/Ved-Mitra/speakify" }],
    featured: false,
    status: "Active",
  },
  {
    slug: "attensync",
    title: "AttenSync",
    tagline:
      "Android attention management platform with foreground focus tracking, offline leaderboards, and Socket.io chat.",
    description: (
      <>
        AttenSync is an Android-based productivity and focus-tracking application designed to help
        students monitor screen time, manage app usage through a rewards-based leaderboard, and
        engage in real-time community discussions.
      </>
    ),
    category: "Full-Stack",
    tier: "flagship",
    techStack: ["Kotlin", "Socket.io", "Node.js", "REST API"],
    features: (
      <ul className="space-y-3 list-disc pl-5 text-muted leading-relaxed">
        <li>
          <strong className="text-foreground">Screen Time Dashboard:</strong> Aggregate screen time
          for monitored apps with detailed per-app breakdowns.
        </li>
        <li>
          <strong className="text-foreground">Focus Tracking Service:</strong> Dedicated Android
          foreground service monitoring app usage and focus sessions in real time.
        </li>
        <li>
          <strong className="text-foreground">Gamified Leaderboard:</strong> Earn points based on
          usage stats with local caching for offline access.
        </li>
        <li>
          <strong className="text-foreground">Community Discussion &amp; Auth:</strong> Real-time
          chat via Socket.io and onboarding using Google Sign-In and Firebase Authentication.
        </li>
      </ul>
    ),
    links: [{ label: "GitHub", url: "https://github.com/Ved-Mitra/AttenSync" }],
    featured: false,
    status: "v1 Complete",
  },
  {
    slug: "portfolio",
    title: "Portfolio Website",
    tagline:
      "Swiss Technical Grid personal website built with Next.js App Router, Tailwind v4, MDX blogs, and ⌘K navigation.",
    description: (
      <>
        Personal engineering portfolio built with Next.js App Router, TypeScript, and Tailwind CSS
        v4. Features a Swiss Technical Grid layout, dual light/dark themes, MDX technical writing
        with Shiki highlighting, and keyboard-first navigation.
      </>
    ),
    category: "Full-Stack",
    tier: "archive",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "MDX"],
    features: (
      <ul className="space-y-3 list-disc pl-5 text-muted leading-relaxed">
        <li>
          <strong className="text-foreground">Swiss Technical Grid:</strong> Structural 1px rails,
          tabular indices, and clean typographic hierarchy.
        </li>
        <li>
          <strong className="text-foreground">MDX Technical Blog:</strong> Server-rendered articles
          with Shiki dual-theme syntax highlighting.
        </li>
        <li>
          <strong className="text-foreground">Command Palette:</strong> Instant keyboard navigation
          via{" "}
          <code className="font-mono text-xs bg-surface-subtle px-1.5 py-0.5 border border-border rounded-[3px]">
            ⌘K
          </code>{" "}
          or{" "}
          <code className="font-mono text-xs bg-surface-subtle px-1.5 py-0.5 border border-border rounded-[3px]">
            /
          </code>
          .
        </li>
      </ul>
    ),
    links: [{ label: "GitHub", url: "https://github.com/Ved-Mitra/portfolio" }],
    featured: false,
    status: "Completed",
  },
  {
    slug: "credit-score-assessment",
    title: "Credit Score Assessment",
    tagline:
      "Comparative ML pipeline evaluating 7 linear and non-linear classifiers for credit risk prediction.",
    description: (
      <>
        Builds, evaluates, and compares linear and non-linear classification models to determine the
        most effective predictive pipeline for credit risk scoring.
      </>
    ),
    category: "Machine Learning",
    tier: "archive",
    techStack: ["Python", "Scikit-Learn", "Google Colab"],
    features: (
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 list-disc pl-5 text-muted leading-relaxed">
        <li>Logistic Regression</li>
        <li>Decision Tree</li>
        <li>Random Forest</li>
        <li>Support Vector Machine (SVM)</li>
        <li>K-Nearest Neighbors (KNN)</li>
        <li>Naive Bayes</li>
        <li className="text-accent font-medium">Gradient Boosting (Best Model)</li>
      </ul>
    ),
    links: [{ label: "GitHub", url: "https://github.com/Ved-Mitra/Credit-Score-Assessment" }],
    featured: false,
    status: "Completed",
  },
  {
    slug: "document-scanner",
    title: "Document Scanner",
    tagline:
      "OpenCV computer vision tool performing edge detection and perspective warps for clean top-down scans.",
    description: (
      <>
        Uses Python and OpenCV to detect a document in raw photos, identify its corners, and perform
        a perspective transform with adaptive thresholding to create a clean top-down digital scan.
      </>
    ),
    category: "Machine Learning",
    tier: "archive",
    techStack: ["Python", "OpenCV"],
    features: (
      <ul className="space-y-3 list-disc pl-5 text-muted leading-relaxed">
        <li>
          <strong className="text-foreground">Edge &amp; Contour Detection:</strong> Isolates the
          largest quadrilateral document boundary in the frame.
        </li>
        <li>
          <strong className="text-foreground">Perspective Transform:</strong> Warps detected corners
          into a flat, top-down document image.
        </li>
        <li>
          <strong className="text-foreground">Image Thresholding:</strong> Applies adaptive black
          and white thresholding for crisp readability.
        </li>
      </ul>
    ),
    links: [{ label: "GitHub", url: "https://github.com/Ved-Mitra/Document-Scanner" }],
    featured: false,
    status: "Completed",
  },
  {
    slug: "authentication-app",
    title: "Authentication App",
    tagline: "End-to-end authentication flow built with Next.js, TypeScript, MongoDB, and JWT.",
    description: (
      <>
        A focused authentication system implementing end-to-end user signup, login, and session
        verification using MongoDB and JSON Web Tokens (JWT).
      </>
    ),
    category: "Full-Stack",
    tier: "archive",
    techStack: ["Next.js", "TypeScript", "MongoDB", "JWT"],
    features: (
      <ul className="space-y-3 list-disc pl-5 text-muted leading-relaxed">
        <li>
          <strong className="text-foreground">Secure Authentication:</strong> Implements an
          end-to-end user authentication and token verification flow.
        </li>
      </ul>
    ),
    links: [{ label: "GitHub", url: "https://github.com/Ved-Mitra/authentication-app" }],
    featured: false,
    status: "Completed",
  },
  {
    slug: "automatic-quiz-system",
    title: "Automatic Quiz System",
    tagline:
      "C-based exam platform with instructor banks, multi-user storage, and score distribution histograms.",
    description: (
      <>
        A multipurpose C-based platform designed to ease the workflow of instructors and students—create
        quizzes from course banks, attempt exams, and render visual performance histograms comparing
        scores across peers.
      </>
    ),
    category: "Systems",
    tier: "archive",
    techStack: ["C"],
    features: (
      <ul className="space-y-3 list-disc pl-5 text-muted leading-relaxed">
        <li>
          <strong className="text-foreground">Dynamic Quiz Creation:</strong> Generate quizzes from
          predefined course banks or manual instructor input.
        </li>
        <li>
          <strong className="text-foreground">Multi-User Support:</strong> Persists individual
          student responses across sessions.
        </li>
        <li>
          <strong className="text-foreground">Performance Analytics:</strong> Generates statistical
          score histograms visualizing class performance.
        </li>
      </ul>
    ),
    links: [{ label: "GitHub", url: "https://github.com/Ved-Mitra/Automatic-Quiz-System" }],
    featured: false,
    status: "Completed",
  },
];

export function getFeaturedProjects(): Project[] {
  return ProjectData.filter((project) => project.featured);
}

export function getProjectBySlug(slug: string): Project | undefined {
  return ProjectData.find((project) => project.slug === slug);
}
