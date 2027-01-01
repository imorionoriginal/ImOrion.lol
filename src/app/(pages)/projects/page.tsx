import type { Metadata } from "next";
import { Suspense } from "react";
import Building from "@/components/Building";
import ProjectBrowser, { ProjectRows } from "@/components/ProjectBrowser";
import DocPage from "@/components/docs/DocPage";
import { H2 } from "@/components/docs/ui";
import { PROJECTS } from "@/content/projects";
import { BUILDING } from "@/content/site";

export const metadata: Metadata = {
  title: "Projects",
  description: "Apps, games and edits ImOrion has built or helped build.",
};

export default function ProjectsPage() {
  return (
    <DocPage
      title="Projects"
      lede="Things I've built or helped build, mostly because they seemed fun to make."
    >
      {/* Shown until the filters have read the address. Also what search engines see. */}
      <Suspense fallback={<ProjectRows projects={PROJECTS.slice(0, 20)} />}>
        <ProjectBrowser />
      </Suspense>
      {BUILDING.length > 0 && (
        <>
          <H2 id="building">In the works</H2>
          <Building />
        </>
      )}
    </DocPage>
  );
}
