import { slugify } from "@/lib/slug";
import { parseVideoLink, type VideoEmbed } from "@/lib/video";
import data from "./projects.json";

// projects.json is written by the /admin panel. Keep these fields in sync with public/admin/config.yml.
type ProjectEntry = {
  title: string;
  category?: string;
  featured?: boolean;
  type: string;
  role: string;
  year: string | number;
  summary: string;
  about?: string;
  images?: string[];
  videoLink?: string;
  videoFile?: string;
  portrait?: boolean;
  poster?: string;
  song?: string;
  status?: string;
  linkLabel?: string;
  linkUrl?: string;
  link2Label?: string;
  link2Url?: string;
};

export type Project = {
  slug: string;
  title: string;
  category: string;
  featured: boolean;
  type: string;
  role: string;
  year: string;
  status?: string;
  song?: string;
  summary: string;
  body: string[];
  images: string[];
  videoLink?: string;
  videoFile?: string;
  /** The video is taller than wide. */
  portrait: boolean;
  embed?: VideoEmbed;
  poster?: string;
  thumbnail?: string;
  links: { label: string; href: string }[];
};

export const PROJECTS: Project[] = (data as ProjectEntry[]).map((entry, index) => {
  const images = entry.images ?? [];
  const embed = parseVideoLink(entry.videoLink);
  return {
    slug: slugify(entry.title) || `project-${index + 1}`,
    title: entry.title,
    category: entry.category || "Other",
    featured: Boolean(entry.featured),
    type: entry.type,
    role: entry.role,
    year: String(entry.year),
    status: entry.status || undefined,
    song: entry.song || undefined,
    summary: entry.summary,
    body: (entry.about ?? "").split(/\n\s*\n/).map((text) => text.trim()).filter(Boolean),
    images,
    videoLink: entry.videoLink || undefined,
    videoFile: entry.videoFile || undefined,
    portrait: entry.portrait || embed?.portrait || false,
    embed,
    poster: entry.poster || undefined,
    thumbnail: entry.poster || images[0] || embed?.thumbnail,
    links: [
      { label: entry.linkLabel || "Open link", href: entry.linkUrl },
      { label: entry.link2Label || "Open link", href: entry.link2Url },
    ].filter((link): link is { label: string; href: string } => Boolean(link.href)),
  };
});

export const CATEGORIES = [...new Set(PROJECTS.map((project) => project.category))].map((name) => ({
  name,
  slug: slugify(name),
  projects: PROJECTS.filter((project) => project.category === name),
}));

// Every page except the home page, for the sitemap.
export const PAGES = [
  { href: "/bio", title: "Bio" },
  { href: "/projects", title: "Projects" },
  ...PROJECTS.map((project) => ({
    href: `/projects/${project.slug}`,
    title: project.title,
  })),
  { href: "/reviews", title: "Reviews" },
];
