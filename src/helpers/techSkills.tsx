import React from "react";
import {
  SiC,
  SiCplusplus,
  SiPython,
  SiJavascript,
  SiTypescript,
  SiDart,
  SiKotlin,
  SiSolidity,
  SiHtml5,
  SiCss,
  SiTailwindcss,
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiMongodb,
  SiFlutter,
  SiAndroid,
  SiOpencv,
  SiNvidia,
  SiNumpy,
  SiPandas,
  SiGit,
  SiGithub,
  SiArduino,
  SiCmake,
  SiRender,
  SiVercel,
} from "react-icons/si";
import { FaJava } from "react-icons/fa";

export interface TechItem {
  name: string;
  icon: React.ReactNode;
}

export interface TechCategory {
  categoryName: string;
  code: string;
  items: TechItem[];
}

export function getTechStack(): TechCategory[] {
  return [
    {
      categoryName: "Systems & Languages",
      code: "SYS",
      items: [
        { name: "C", icon: <SiC className="h-4 w-4 text-[#00599C]" /> },
        { name: "C++", icon: <SiCplusplus className="h-4 w-4 text-[#00599C]" /> },
        { name: "Python", icon: <SiPython className="h-4 w-4 text-[#3776AB]" /> },
        { name: "Java", icon: <FaJava className="h-4 w-4 text-[#007396]" /> },
        { name: "TypeScript", icon: <SiTypescript className="h-4 w-4 text-[#3178C6]" /> },
        { name: "JavaScript", icon: <SiJavascript className="h-4 w-4 text-[#EAB308]" /> },
        { name: "CMake", icon: <SiCmake className="h-4 w-4 text-[#064F8C]" /> },
        { name: "Solidity", icon: <SiSolidity className="h-4 w-4 text-muted" /> },
      ],
    },
    {
      categoryName: "GPU & ML",
      code: "GPU",
      items: [
        { name: "CUDA", icon: <SiNvidia className="h-4 w-4 text-[#76B900]" /> },
        { name: "OpenCV", icon: <SiOpencv className="h-4 w-4 text-[#5C3EE8]" /> },
        { name: "NumPy", icon: <SiNumpy className="h-4 w-4 text-[#4DABCF]" /> },
        { name: "Pandas", icon: <SiPandas className="h-4 w-4 text-[#8B5CF6]" /> },
      ],
    },
    {
      categoryName: "Web & Mobile",
      code: "APP",
      items: [
        { name: "Next.js", icon: <SiNextdotjs className="h-4 w-4 text-foreground" /> },
        { name: "React", icon: <SiReact className="h-4 w-4 text-[#61DAFB]" /> },
        { name: "Node.js", icon: <SiNodedotjs className="h-4 w-4 text-[#339933]" /> },
        { name: "TailwindCSS", icon: <SiTailwindcss className="h-4 w-4 text-[#38BDF8]" /> },
        { name: "MongoDB", icon: <SiMongodb className="h-4 w-4 text-[#47A248]" /> },
        { name: "Flutter", icon: <SiFlutter className="h-4 w-4 text-[#02569B]" /> },
        { name: "Dart", icon: <SiDart className="h-4 w-4 text-[#0175C2]" /> },
        { name: "Kotlin", icon: <SiKotlin className="h-4 w-4 text-[#7F52FF]" /> },
        { name: "Android", icon: <SiAndroid className="h-4 w-4 text-[#3DDC84]" /> },
        { name: "HTML5", icon: <SiHtml5 className="h-4 w-4 text-[#E34F26]" /> },
        { name: "CSS3", icon: <SiCss className="h-4 w-4 text-[#1572B6]" /> },
      ],
    },
    {
      categoryName: "Tooling & Hardware",
      code: "DEV",
      items: [
        { name: "Git", icon: <SiGit className="h-4 w-4 text-[#F05032]" /> },
        { name: "GitHub", icon: <SiGithub className="h-4 w-4 text-foreground" /> },
        { name: "Vercel", icon: <SiVercel className="h-4 w-4 text-foreground" /> },
        { name: "Render", icon: <SiRender className="h-4 w-4 text-[#46E3B7]" /> },
        { name: "Arduino", icon: <SiArduino className="h-4 w-4 text-[#00979D]" /> },
      ],
    },
  ];
}
