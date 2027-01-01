import type { ComponentType } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight, Download } from "lucide-react";
import Gallery from "@/components/Gallery";
import ProjectVideo from "@/components/ProjectVideo";
import VideoFrame from "@/components/VideoFrame";
import DocPage from "@/components/docs/DocPage";
import { H2, P, Prop, Props } from "@/components/docs/ui";
import FirstlightShowcase from "@/components/showcase/FirstlightShowcase";
import IsleShowcase from "@/components/showcase/IsleShowcase";
import MathGame from "@/components/showcase/MathGame";
import { CATEGORIES, PROJECTS } from "@/content/projects";

type Params = { params: Promise<{ slug: string }> };

// Projects with something to play with at the top. All others only need their entry in the panel.
const SHOWCASES: Record<string, { Part: ComponentType; toc: { id: string; label: string }[]; ad?: string }> = {
  firstlight: { Part: FirstlightShowcase, toc: [{ id: "flags", label: "FastFlags" }], ad: "firstlight-ad" },
  isle: {
    Part: IsleShowcase,
    toc: [
      { id: "tour", label: "Tour" },
      { id: "shortcuts", label: "Shortcuts" },
    ],
    ad: "isle-ad",
  },
  "orions-math": { Part: MathGame, toc: [] },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECTS.find((item) => item.slug === slug);
  return project ? { title: project.title, description: project.summary } : {};
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const project = PROJECTS.find((item) => item.slug === slug);
  const category = CATEGORIES.find((item) => item.name === project?.category);
  if (!project || !category) notFound();

  const showcase = SHOWCASES[project.slug];
  const ad = PROJECTS.find((item) => item.slug === showcase?.ad);
  const video = showcase ? null : project.embed ? (
    <VideoFrame embed={project.embed} title={project.title} />
  ) : project.videoFile ? (
    <ProjectVideo src={project.videoFile} poster={project.poster} title={project.title} portrait={project.portrait} />
  ) : null;
  const facts = [
    { label: "Type", value: project.type },
    { label: "My role", value: project.role },
    { label: "Year", value: project.year },
    { label: "Song", value: project.song },
    { label: "Status", value: project.status },
  ].filter((fact) => fact.value);

  // Previous and next stay inside the category.
  const place = category.projects.indexOf(project);
  const link = (item?: (typeof PROJECTS)[number]) =>
    item && { href: `/projects/${item.slug}`, label: item.title };

  const text = (
    <>
      {project.body.length > 0 && (
        <>
          <H2 id="about">About</H2>
          {project.body.map((paragraph) => (
            <P key={paragraph}>{paragraph}</P>
          ))}
        </>
      )}

      {project.images.length > 0 && (
        <>
          <H2 id="screenshots">Screenshots</H2>
          <Gallery images={project.images} title={project.title} />
        </>
      )}

      {ad?.videoFile && (
        <>
          <H2 id="ad">The ad</H2>
          <div className={ad.portrait ? "max-w-[240px]" : undefined}>
            <ProjectVideo src={ad.videoFile} poster={ad.poster} title={ad.title} portrait={ad.portrait} />
          </div>
        </>
      )}

      <H2 id="details">Details</H2>
      <Props>
        {facts.map((fact) => (
          <Prop key={fact.label} label={fact.label}>
            {fact.value}
          </Prop>
        ))}
      </Props>
    </>
  );

  return (
    <DocPage
      title={project.title}
      lede={project.summary}
      up={[
        { href: "/projects", label: "Projects" },
        { href: `/projects?category=${category.slug}`, label: category.name },
      ]}
      actions={
        project.links.length > 0 || (project.videoLink && !project.embed) ? (
          <>
            {project.links.map((item, index) => {
              const download = item.label.startsWith("Download");
              const Icon = download ? Download : ArrowUpRight;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  target={download ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  className={`btn ${index === 0 ? "btn-solid" : "btn-line"}`}
                >
                  {item.label}
                  <Icon size={15} aria-hidden />
                </a>
              );
            })}
            {project.videoLink && !project.embed && (
              <a href={project.videoLink} target="_blank" rel="noopener noreferrer" className="btn btn-line">
                Watch the video
              </a>
            )}
          </>
        ) : undefined
      }
      toc={[
        ...(showcase?.toc ?? []),
        ...(project.body.length ? [{ id: "about", label: "About" }] : []),
        ...(project.images.length ? [{ id: "screenshots", label: "Screenshots" }] : []),
        ...(ad?.videoFile ? [{ id: "ad", label: "The ad" }] : []),
        { id: "details", label: "Details" },
      ]}
      prev={link(category.projects[place - 1])}
      next={link(category.projects[place + 1])}
    >
      {showcase && <showcase.Part />}
      {video && project.portrait ? (
        // A tall video stands beside the text instead of pushing it off the screen.
        <div className="grid items-start gap-x-8 sm:grid-cols-[270px_minmax(0,1fr)]">
          <div className="mx-auto w-full max-w-[300px]">{video}</div>
          <div className="sm:[&>h2:first-child]:mt-0">{text}</div>
        </div>
      ) : (
        <>
          {video}
          {text}
        </>
      )}
    </DocPage>
  );
}
