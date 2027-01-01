import type { Metadata } from "next";
import Link from "next/link";
import AnkaraClock from "@/components/AnkaraClock";
import CopyButton from "@/components/CopyButton";
import Building from "@/components/Building";
import DocPage from "@/components/docs/DocPage";
import { H2, P, Prop, Props } from "@/components/docs/ui";
import { PROJECTS } from "@/content/projects";
import { BUILDING, DISCORD_USERNAME, LINKS, SITE } from "@/content/site";

export const metadata: Metadata = {
  title: "Bio",
  description: SITE.description,
};

const MAIN_LANGUAGES = ["Luau", "Rust"];
const OTHER_LANGUAGES = ["C++", "Java", "Assembly (NASM)", "C#", "Python", "JavaScript", "PHP", "HTML/CSS"];

// Falls back to the project list if a project gets renamed or removed in the panel.
const projectLink = (slug: string) =>
  PROJECTS.some((project) => project.slug === slug) ? `/projects/${slug}` : "/projects";

const WORK: { title: string; text: string; href?: string }[] = [
  { title: "Games", text: "Mostly Roblox, written in Luau.", href: projectLink("momentum") },
  { title: "Apps", text: "Tools I end up wanting for myself.", href: projectLink("isle") },
  { title: "Websites", text: "You're looking at one." },
  { title: "Video edits", text: "The ones I enjoy making.", href: projectLink("redliner-edit") },
  { title: "Bots", text: "Discord bots, mostly." },
  { title: "VFX design", text: "For fun, more coming soon." },
];

const APPS = [
  { group: "Development", apps: ["Git/GitHub", "Antigravity IDE", "VS Code"] },
  {
    group: "Workflow",
    apps: ["Obsidian", "The Infinite Table (my app)", "Bloom (Windows dock)", "Noxed (window manager)"],
  },
  { group: "SysAdmin", apps: ["MobaXterm (server connection)"] },
];

const TOC = [
  { id: "who", label: "Who is Orion?" },
  { id: "facts", label: "Quick facts" },
  { id: "skills", label: "Skills" },
  { id: "work", label: "What I can do" },
  { id: "apps", label: "Apps I use" },
  { id: "links", label: "Links" },
];

export default function BioPage() {
  return (
    <DocPage title="Who is Orion?" lede={SITE.joke} toc={TOC}>
      <section id="who">
        <P>
          Jokes aside, I&apos;m a <strong className="font-semibold text-fg">self-taught developer</strong> who loves
          building things that actually work. I enjoy creating. In other words, I do it for fun.
        </P>
        <P>No fancy corporate buzzwords...</P>
        {BUILDING.length > 0 && (
          <div className="mt-6">
            <p className="mb-1 text-[14px] text-fg-3">Right now I&apos;m building</p>
            <Building />
          </div>
        )}
      </section>

      <H2 id="facts">Quick facts</H2>
      <Props>
        <Prop label="Location">Ankara, Türkiye</Prop>
        <Prop label="Timezone">
          UTC+3, it&apos;s <AnkaraClock /> here
        </Prop>
        <Prop label="Learned from">Myself, mostly by breaking things</Prop>
        <Prop label="Languages">~11 software languages</Prop>
      </Props>

      <H2 id="skills">Skills</H2>
      <Props>
        <Prop label="Main">
          {MAIN_LANGUAGES.join(", ")} <span className="text-fg-3">(still learning Rust)</span>
        </Prop>
        <Prop label="Experienced with">{OTHER_LANGUAGES.join(", ")}</Prop>
      </Props>

      <H2 id="work">What I can do</H2>
      <Props>
        {WORK.map((item) => (
          <Prop
            key={item.title}
            label={item.title}
          >
            {item.text}{" "}
            {item.href && (
              <Link href={item.href} className="link text-fg-2">
                See one
              </Link>
            )}
          </Prop>
        ))}
      </Props>

      <H2 id="apps">Apps I use</H2>
      <Props>
        {APPS.map((row) => (
          <Prop key={row.group} label={row.group}>
            {row.apps.join(", ")}
          </Prop>
        ))}
      </Props>

      <H2 id="links">Links</H2>
      <P>Got something fun to build, or just want to say hi? Discord is the best way to reach me.</P>
      <div className="mb-5">
        <CopyButton value={DISCORD_USERNAME} label="Copy my Discord username" />
      </div>
      <Props>
        {LINKS.map((link) => (
          <Prop key={link.id} label={link.label}>
            <a
              href={link.href}
              target={link.id === "email" ? undefined : "_blank"}
              rel="noopener noreferrer"
              className="link break-words"
            >
              {link.handle}
            </a>
          </Prop>
        ))}
      </Props>
    </DocPage>
  );
}
