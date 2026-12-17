import type { Metadata } from "next";
import NotFoundExperience from "@/components/NotFoundExperience";

export const metadata: Metadata = {
  title: "404 — Spatial Jump",
  description: "Requested coordinate not found.",
};

export default function NotFound() {
  return <NotFoundExperience />;
}
